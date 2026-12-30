---
layout: post
title: "Streamline Hatching: A Programmer's Attempt at Computational Drawing"
description: Sharing an attempt at computational hatching/sketching. Using structure tensors, edge tangent flow, and streamline integration to transform photographs into hand-drawn-looking illustrations.
keywords: computational drawing, hatching, cross-hatching, structure tensor, edge tangent flow, streamline integration, non-photorealistic rendering, NPR, image stylization, generative art, canvas, svg, computer-vision
tags: data math webgpu drawing svg

introduction: Streamline hatching turns a photo into something that looks hand-sketched, using structure tensors, edge tangent flow and streamline integration.
---

I've always wanted to be able to draw. I like the idea of taking an image in my head and making it visible to everyone else, and I like the freedom of it: drawing whatever I want, however I want. But I can't draw. Not yet, at least. I'm working on it. I doodle while I watch TV to build confidence, and I sketch things I'm bad at, like clothes, faces and people, to get better at proportions. What I struggle with most is style: knowing *how* an artist would render something, not just what it looks like.

One approach I kept seeing online was messy sketches, where people would capture the essence of a photo in less than a couple of minutes using seemingly scribbles, and capturing the overarching structure while losing all of the details.  I had done some basic sketchifying techniques back in 2009 when I first started using GIMP, but intentionally creating a messy sketch seemed like an interesting challenge. 

This post walks through one technique for that, *streamline hatching*, a pen-and-paper approach to shading where strokes follow the form of an object, spacing controls tone, and cross-hatching builds up the shadows. By the end you should understand *why* each stage of the pipeline exists and what happens when you change it.

{% include components/heading.html heading='What We\'re Building Toward' level=2 %}

Hatching uses parallel lines to create tone and texture. Two things make it work:

* **Direction follows form.** Strokes curve around a sphere, run along a cylinder, radiate from a corner. The direction of the lines tells your eye what shape it's looking at.
* **Spacing controls tone.** Closely spaced strokes read as dark, so they suit shadows. Widely spaced strokes read as light, so they suit highlights.

Cross-hatching adds a second layer of strokes at an angle to the first, which builds up the darkest tones.

Done well, hatching shows both *how dark* something is and *what shape* it is. My goal was to replicate that. Given an input image, I wanted to:

1. Work out the directional structure of the image: where the forms are, and which way they "flow".
2. Generate strokes that follow that structure.
3. Place strokes so dark areas get more of them than light areas.
4. Optionally add cross-hatching in the darkest regions.

The output should look like something a person might have sketched.

![A neon green running spike on a white carpet against a white door](/assets/img/posts/streamine-hatching/spike-original.png)
![A hastily sketched running spike](/assets/img/posts/streamine-hatching/spike-output.png)

{% include components/heading.html heading='The Pipeline at a Glance' level=2 %}

1. Input image
2. Grayscale conversion
3. Structure tensor computation (at multiple scales)
4. Orientation and coherence, with the best scale picked per pixel
5. Direction propagation (fill in the flat areas)
6. Edge tangent flow (ETF) refinement
7. Stroke generation (seeding, streamline integration, optional cross-hatching)
8. Rendering (canvas or SVG)

Propagation comes *before* ETF on purpose: ETF smooths a field, so it works best on a field that has no holes in it.

Here's the working implementation. Try the preset shapes or upload your own image, change the parameters, and watch how the output changes. The rest of this post explains what's happening under the hood.

<p class="codepen" data-height="900" data-default-tab="result" data-slug-hash="emzmzdd" data-pen-title="Hatching - WebGPU" data-user="dfens" style="height: 300px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border: 2px solid; margin: 1em 0; padding: 1em;">
  <span>See the Pen <a href="https://codepen.io/dfens/pen/emzmzdd">
  Hatching - WebGPU</a> by Douglas Fenstermacher (<a href="https://codepen.io/dfens">@dfens</a>)
  on <a href="https://codepen.io">CodePen</a>.</span>
</p>
<script async src="https://public.codepenassets.com/embed/index.js"></script>

*The demo uses WebGPU when your browser supports it and falls back to the CPU when it doesn't. The badge on the page shows which one is running. The images below show what it produces either way.*

{% include components/heading.html heading='Step by Step' level=2 %}

{% include components/heading.html heading='1. Finding structure: the structure tensor' level=3 %}

I wanted to draw strokes that follow a form, the computer first needs to know which way the form runs at every pixel but photos don't come with that information.

Hatching is one ink on paper, so only brightness matters. The image is converted to grayscale using the standard luma weights (0.299 red, 0.587 green, 0.114 blue), scaled to 0-1. Edges are where brightness changes quickly, and the gradient points straight across an edge, in the direction of fastest change. A stroke that follows the form should run *perpendicular* to the gradient, along the edge.

![The structural tensor of a running spike](/assets/img/posts/streamine-hatching/spike-structural-tensor.png)

Gradients alone are too noisy to use directly. Worse, you can't smooth them by averaging, because the gradient on one side of a thin line points opposite to the gradient on the other side, and the two cancel out. The structure tensor avoids this. At each pixel you build a small matrix from the squared and cross-multiplied gradient components:

```
J = [ Ix * Ix   Ix * Iy ]
    [ Ix * Iy   Iy * Iy ]
```

**In practice.** For each scale `sigma`, the image gets a light pre-blur (half of `sigma`, at least 1 pixel), then 3 * 3 Sobel filters give the gradients. Each of the three distinct entries of `J` is then blurred with a Gaussian of width `sigma`. Squaring removes the sign problem, so opposite gradients now reinforce each other. The eigenvalues of the blurred matrix have a closed form for a 2 * 2, so no iterative solver is needed. The gradient direction is `(1/2) * atan2(2 * Jxy, Jxx − Jyy)`, and adding 90° gives the stroke direction.

A small `sigma` picks up fine detail like hair, texture and thin lines. A large `sigma` picks up the broad form of the object. The default is four scales: 1, 2, 4 and 8 pixels.

{% include components/heading.html heading='2. Trusting the direction: coherence' level=3 %}

A direction is only meaningful where there's a clear edge or texture. In a flat patch of sky, the "dominant direction" is non-existant, and we want to avoid idavertently choosing a bit of noise as the direction.  I decided to compare eigenvalues. If one is much bigger than the other, the neighborhood has a strong, consistent direction. If they're similar, it doesn't:

```
coherence = (lambda_1 − lambda_2) / (lambda_1 + lambda_2)
```

Coherence runs from 0 (no preferred direction) to 1 (perfectly oriented).

{% include components/heading.html heading='3. Choosing a scale for each pixel' level=3 %}

Four scales give four different answers at every pixel. Fine scales are right at sharp edges, and coarse scales are right where the fine ones are just noise.  In the default `'eigenvalue'` mode, each scale gets a score at each pixel, and the highest score wins:

```
score = coherence * (0.3 + 0.7 * edge strength) * (1 + fineScaleBias * (1 − scale position))
```

Coherence below `minCoherenceThreshold` is first multiplied by 0.1, which makes that scale very unlikely to win. Edge strength is the scale's gradient magnitude divided by the strongest gradient anywhere in the image. Scale position runs from 0 for the finest `sigma` to 1 for the coarsest, so `fineScaleBias` gives finer scales a head start. Despite the name, `'eigenvalue'` mode is "pick the scale with the best coherence-weighted score." The alternative, `'gradient'`, skips all of this and just uses the finest scale.

After picking, any pixel where the winning scale still shows almost no gradient or almost no coherence (less than half of `lowGradientThreshold` or `minCoherenceThreshold`) is marked *unreliable*, and its direction is thrown away. Separately, a pixel counts as **background** if it is both bright (above `backgroundBrightnessThreshold`) and flat (below `lowGradientThreshold` of the strongest gradient). Background is where paper stays blank.

{% include components/heading.html heading='4. Filling the gaps: direction propagation' level=3 %}

Now there are holes: unreliable pixels with no direction. If one of them is in a dark, featureless area, like a shaded wall, it still needs strokes, and those strokes need *some* direction.

My idea was to grow direction in from the reliable pixels. On each pass, every unreliable pixel that touches a reliable one takes on a blend of its reliable neighbors' directions, weighted by their edge strength and coherence. Newly filled pixels count as reliable on the next pass. This is a fill, not a blur: a pixel is filled once and then stays as it is.

That makes `propagationIterations` a distance limit. With the default of 20, direction spreads at most about 20 pixels into a flat region. Pixels still unfilled after that get a random direction, which is why the number matters.

{% include components/heading.html heading='5. Cleaning up the flow: edge tangent flow' level=3 %}

Even with the holes filled, the field is a little ragged, and ragged directions give wobbly strokes that don't look intentional.  My thought here was that edge tangent flow (from Kang, Lee and Chui's "Coherent Line Drawing"), repeatedly replaces each pixel's direction with a weighted average of its neighbors'. A neighbor counts for more when:


* it's close (a Gaussian falloff over the window),
* its edge is stronger than yours (the ratio of its gradient magnitude to yours), and
* its direction already roughly agrees with yours (the absolute dot product).

My weights are a simplified version of the ones in the paper. One more detail matters: these directions are really *axes*. A line pointing at 10° and a line pointing at 190° are the same line, but as vectors they point opposite ways and would cancel. Before adding a neighbor in, I flip it if it points against the center pixel, which is the sign trick from the paper.

![The Edge Tangent Flow of a running spike](/assets/img/posts/streamine-hatching/spike-edge-tangent-flow.png)

Strong edges keep their direction while weak, noisy areas get pulled toward the structure around them. `etfIterations` is how many passes to run (default 3) and `etfKernelSize` is the window width (default 5). More of either gives smoother, more graceful flow, and if you push too far it starts to blur away real detail.

{% include components/heading.html heading='6. Drawing the strokes: streamline integration' level=3 %}

This is where the name comes from. A **streamline** is a curve that always points along a vector field, like a leaf drifting on a stream. Drop a point into the direction field and keep stepping where the field points, and you trace out a streamline. Each streamline becomes one stroke.

Then came the decision of picking seeds.  Candidate seed points sit on a grid every 3 pixels, whih slightly nudged by a random offset (`seedRandomness`). Each gets an importance score that blends darkness with a flat 0.5, weighted by `toneInfluence`:

```
importance = toneInfluence * darkness + (1 − toneInfluence) * 0.5
```

Candidates are sorted so the darkest come first. Each one is accepted with probability `importance * (1 − 0.8 * coverage)`, where `coverage` is how much existing strokes already cover the area around the seed. The size of that area is `minSpacing`, scaled up to 3 *  in light regions. So `minSpacing` is a soft preference rather than a hard rule, and light areas end up sparser than dark ones. Seeding stops when `strokeCount` strokes have been accepted, so `strokeCount` is a cap rather than a target.

From each seed I step both forward and backward along the field using fourth-order Runge-Kutta (four field samples per step, which keeps curves smooth) with a step of `stepSize` pixels (default 1.5). A stroke ends when it:

* reaches its length budget,
* enters a background pixel,
* reaches the edge of the image, or
* hits a spot where the field has no direction.

The length budget is a blend between `minLength` and `maxLength`. Darker seeds and seeds with higher coherence get longer strokes. Strokes don't check for collisions while they're being traced: overlap is controlled only at seeding time, which is why you sometimes see two strokes cross.

**Cross-hatching.** If `crossHatch` is on, I rotate the whole field by 90° and run a second pass. Only seeds darker than `crossHatchThreshold` take part, and the chance of acceptance ramps from 0 at the threshold up to 1 in the deepest shadow. The second pass has its own coverage map, its own spacing, a budget of 40% of `strokeCount`, and slightly shorter strokes, so it builds up shadow without overwriting the first layer.

{% include components/heading.html heading='7. Rendering' level=3 %}

Strokes are drawn to a canvas as near-black ink on an off-white background, with round caps and joins. Each stroke's opacity scales with the darkness of the pixel it started on, from 50% to 100% of `opacity`, and its width from 0.8 *  to 1.2 *  of `strokeWidth`. `widthVariation` is meant to taper each stroke toward its ends, and `strokeJitter` adds random sideways offsets to points along the stroke for a hand-drawn wobble.

The same strokes can be exported as an SVG of plain polylines (no paper background), which is useful if you want to print or plot them, or as a PNG of the canvas.

{% include components/heading.html heading='The Parameter Space' level=2 %}

The full system has a lot of parameters. Here they are, grouped by the part of the result they affect, with their defaults. The demo has sliders for most of them. The exceptions are `sigma`, `stepSize`, `minCoherenceThreshold`, `lowGradientThreshold` and `propagationIterations`, which are hard-coded because I couldn't seem to find any better parameters.

**Analysis** (how structure is perceived)

| Parameter | Default | What it does |
|---|---|---|
| `sigma` | `[1, 2, 4, 8]` | Scales for multi-scale analysis |
| `scaleCombination` | `'eigenvalue'` | Per-pixel scale selection, or `'gradient'` for finest scale only |
| `fineScaleBias` | 0.3 | Head start for finer scales |
| `minCoherenceThreshold` | 0.1 | Below this, a scale's direction is distrusted |

**Flow field** (smoothness and propagation)

| Parameter | Default | What it does |
|---|---|---|
| `propagationIterations` | 20 | How many pixels direction can spread into flat regions |
| `etfIterations` | 3 | Number of ETF smoothing passes |
| `etfKernelSize` | 5 | Width of the ETF neighborhood |

**Strokes** (individual strokes)

| Parameter | Default | What it does |
|---|---|---|
| `strokeCount` | 1500 | Maximum number of strokes |
| `minLength`, `maxLength` | 8, 35 | Stroke length range, in pixels |
| `stepSize` | 1.5 | Distance per integration step |
| `strokeWidth`, `widthVariation` | 1.0, 0.4 | Line width and taper |
| `opacity` | 0.85 | Base ink opacity |
| `strokeJitter` | 0 | Hand-drawn wobble |

**Placement** (overall coverage)

| Parameter | Default | What it does |
|---|---|---|
| `toneInfluence` | 0.8 | Darkness-weighted versus uniform coverage |
| `minSpacing` | 3 | Soft spacing between strokes |
| `seedRandomness` | 1.5 | Jitter in the seed grid |

**Tone** (light and dark handling)

| Parameter | Default | What it does |
|---|---|---|
| `backgroundBrightnessThreshold` | 0.85 | How bright a pixel must be to count as background |
| `lowGradientThreshold` | 0.008 | Fraction of the strongest gradient below which an area is "flat" |
| `avoidBackground` | true | Don't start strokes on background |
| `crossHatch` | false | Enable the perpendicular second pass |
| `crossHatchThreshold` | 0.4 | Darkness above which cross-hatching starts |

{% include components/heading.html heading='What Didn\'t Work' level=2 %}

The pipeline gets some things right (the hair flows nicely) and three things clearly wrong.

* Cross-hatching.  The final images always seems to have cross hatching that obfuscates the overarching structure of the image.  I think this because my cross-hatching is always at 90 degrees to the edge tangent flow and go outside of the bounds of the original structure in the image.  But this can be difficult to program because many artists do draw outside of the lines and make it work, which makes the rules fuzzy.  This can probably be substantially improved upon, but I wanted to move on to another experiment.
* There's no sense of tone in the images. The strokes are thin, and I limit how many get drawn.  The underlying issue is that the code ends up using all those lines in a handful of places rather than distributing those lines major forms of the image are captured, making this ultimately a resource allocation problem.
* Areas with constant/smooth tone tend to get really messy.  For example, on a smooth shape like a forehead or a cheek, those lines close into loops around the bright and dark spots, so you get rings like a topographic map. Freckles and pores add dozens of tiny spots, and each one becomes a small whorl, like a fingerprint. An artist hatches along the *surface* of a cheek, and a flat photo doesn't tell the computer what shape the surface is.

**What I tried to fix it**

* **Smoothing the angle field.** I blurred the direction field to calm the noise. It did calm the noise, but it blurred sharp edges too, and I couldn't make it leave the edges alone and smooth only the flat areas.
* **Using local contrast.** I measured how much brightness varied around each pixel and used that to decide between fine and coarse analysis. It's a good idea, but I needed one threshold for the whole image, and the right value depends on where you want detail. A face needs it, a wall doesn't.
* **Changing the window size.** I tried letting the neighborhood size for that measurement adapt. It depended on the contrast threshold, so when that didn't work, neither did this.

Hatching is two problems, *direction* and *tone*, and I had only really solved direction. Getting tone right means layering strokes, and getting form right means knowing the shape of the surface. The simplest thing that carried over was the outline, which needs neither.

{% include components/heading.html heading='Computational Considerations' level=3 %}

The implementation has CPU and WebGPU backends, and the algorithms are the same. On the GPU, the Gaussian blurs, gradients, tensor smoothing, eigenanalysis and ETF passes run as tensor operations. Scale selection, propagation, seeding, integration and rendering always run on the CPU.

Costs per stage (W * H pixels):

* **Structure tensor:** `O(W * H * scales * k)`, where `k` is the Gaussian kernel width (about 6 * `sigma`). The Gaussian is separable, so it's linear in `k`, not quadratic.
* **Propagation:** `O(W * H * iterations)`, with a fresh set of arrays allocated on each pass.
* **ETF:** `O(W * H * iterations * kernel_size^2)`. On the GPU, memory also grows with `kernel_size^2`, because every pixel's neighborhood is unrolled into its own column.
* **Strokes:** integration is `O(stroke_count * max_length / stepSize * 4)`, but the seed-candidate pass can cost more. Every candidate gets a coverage check over a disc of up to a few times `minSpacing`, even the ones that get rejected.

For a 500 * 500 image, processing takes 3-4 seconds on CPU and ~200ms on WebGPU. The library caches each stage (tensor, then ETF, then strokes), so changing only a stroke parameter shouldn't recompute the tensor.

The CPU path runs in plain JavaScript. For a browser-side image workload, my [WebAssembly K-means experiment]({% link experiment/_posts/2023-12-27-webassembly-emscripten-quantization.md %}) found that naive C++ compiled to WebAssembly was slower than JavaScript, and only became faster after switching to contiguous memory.

{% include components/heading.html heading='What I Learned' level=2 %}

While this isn't exactly going to win any awards, it wasn't a complete loss.  When you look a the image from a distance, it does seem to have a messy sketch style (albeit crude), which I don't see as often from computational sketching attempts.

Personally, it did help me really piece together what artists meant when they talked about following how an object's structure flows and how it can be used to determine the flow of the next stroke of your pen/brush.  It also helped me understand how some artists can quickly sketch a scene in a minute or so that broadly captures it's structure/essence while completely losing the details, which is good for me to avoid perfectionist tendancies.

I do like it for a first attempt though.  After this, I ended up reading much more on computational drawing which led to a more successful approach for fine-sketching which borrowed from some of the fundamental techniques from this attempt, and ultimately led to my turning it into a [reusable library](https://github.com/dpfens/dogpack) and [web app](https://dougfenstermacher.com/dogpack/). I wrote about the app in [DoG Studio]({% link project/_posts/2026-07-27-dog-studio.md %}). I wrote more about the app in [DoG Studio]({% link project/_posts/2026-07-27-dog-studio.md %}).

{% include components/heading.html heading='Further Reading' level=2 %}

* **Structure tensor:** Bigün, J., & Granlund, G. H. (1987). "Optimal orientation detection of linear symmetry." Förstner, W., & Gülch, E. (1987), "A fast operator for detection and precise location of distinct points, corners and centres of circular features," is a closely related interest-point operator.
* **Edge tangent flow:** Kang, H., Lee, S., & Chui, C. K. (2007). "Coherent Line Drawing." This is the paper that introduced the ETF refinement used here.
* **Streamline placement:** Jobard, B., & Lefer, W. (1997). "Creating evenly-spaced streamlines of arbitrary density." The standard reference for spacing streamlines in a flow field.
* **Pen-and-ink rendering:** Salisbury, M. P., et al. (1994). "Orientable textures for image-based pen-and-ink illustration."
* **Non-photorealistic rendering:** Gooch, B., & Gooch, A. (2001). *Non-Photorealistic Rendering.* A comprehensive introduction to the field.

*The complete implementation, including the interactive demo, is on [CodePen](https://codepen.io/dfens/full/emzmzdd). Try it with your own images. The best way to understand the system is to see how each setting changes the output.*