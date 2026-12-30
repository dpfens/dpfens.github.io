---
layout: post
title:  "Data Simplification & Summarization"
description: Simplifying polylines and trajectories using the Ramer-Douglas-Peucker algorithm, and summarizing graphs/networks to speed up computations using grouping-based and compression-based algorithms.
keywords: simplification,simplify,line,polyline,trajectory,summary,summarize,graph,network
tags: data graph-theory math python
---

{% include components/heading.html heading='Why?' level=2 %}

Why would we want to simplify data?  We hear all about large technology companies that use "big data" to predict things previously thought to be impossible, such as training a computer to drive a car. 
 So why would we want to take data and simplify it?  Wouldn't that mean we are losing information that we should use?
Before we get to that we should probably answer some basic questions first. Like, what is a polyline?  <em>A polyline is a continuous line made up of many straight line segments</em>.  SVG even defines an element called a [polyline](https://www.w3.org/TR/SVG11/shapes.html#PolylineElement) which is exactly the same as the polylines I am talking about here.  A polyline can represent real-world data such as trajectories, topological lines, and even graphs.   <em>Simplifying a polyline means reducing the number of points in a polyline but still keeping the general shape of the original line.</em>

Polylines often want to be simplified for a few different reasons:

<ul>
    <li><b>Reduce cost of data storage.</b>  Storing many polylines with many points, reducing the number of points in each polyline can save lots of space on the machines hosting the database.  In a cloud-based scenario, this could result in a monthly saving of thousands of dollars by no longer needing to pay for storage space.</li>
    <li><b>Speed up computation of other processes.</b>- Some algorithms that run on polylines can take significantly longer when the polyline contains more points.  By reducing the the number of points, developers can execute these algorithms in less time, and using less memory.</li>
    <li><b>Denoising.</b>  In some cases, polylines may contain noise, or points that are not useful in their application.  For example, in a person's GPS trajectory, many points may be recorded when the person has stopped at a location. Detecting stops in trajectories is covered in <a href="{% link blog/_posts/2020-12-23-trajectory-analysis.md %}">Trajectory Analysis</a>.  Since only 2 points would be required to indicate when the person arrived and left the location, the other points could be considered noise and not worth storing/processing.</li>
</ul>

A graph is data structure used to represent networks such as social networks, road networks, supply chains, documents, etc.  These networks can be very large and thus difficult for a human to interpret.  Graph summarization focuses on facilitating <q cite="https://arxiv.org/abs/1612.04883">the identification of structure and meaning in data</q> so that humans can interpret the structure of a graph.

{% include components/heading.html heading='How?' level=2 %}

Polyline simplification has many different algorithms.  In fact, there were already many different algorithms in existence by 1990.  To this day, the most popular popular algorithms for polyline simplification are [Ramer-Douglas-Peucker](https://en.wikipedia.org/wiki/Ramer%E2%80%93Douglas%E2%80%93Peucker_algorithm), and [Visvalingam-Whyatt](https://www.semanticscholar.org/paper/The-Douglas-Peucker-Algorithm-for-Line-through-Visvalingam-Whyatt/571e05f74711277f769f8194c2c60d29c70ce749).  These approaches can be applied in any number of dimensions using any calculable distance metric. 

Ramer-Douglas-Peucker measures how different a point is from it's neighbors by measuring the perpendicular distances from the point, to a line between it's two neighbors.  If the point is within a user-specific distance of the line, the point is removed.

{% highlight python linenos %}{% raw %}import numpy as np
import math


def perpendicular_distance(point, a, b):
    """
    perpendicular distance between a 2D point and the line through a and b

    Arguments:
        point (tuple|list): The point
        a (tuple|list): The start point of the line segment
        b (tuple|list): The end point of the line segment

    Returns:
        float: perpendicular distance
    """
    point = np.array(point)
    a = np.array(a)
    b = np.array(b)
    ba = b - a
    bp = b - point
    # 2D cross product, written out because np.cross no longer accepts 2D vectors
    numerator = abs(ba[0] * bp[1] - ba[1] * bp[0])
    denominator = np.linalg.norm(ba)
    return numerator/denominator


def ramer_douglas_peucker(points, epsilon):
    """
    Algorithm that decimates a curve composed of line segments to a similar curve with fewer points

    Arguments:
        points(list): list of sequential points in the polyline
        epsilon (int|float): The maximum distance from the existing line to be considered an essential point

    Returns:
        list:  The simplified polyline
    """
    dmax = 0
    index = 0

    for i in range(1, len(points) - 1):
        d = perpendicular_distance(points[i], points[0], points[-1])
        if d > dmax:
            index = i
            dmax = d

    if dmax > epsilon:
        results1 = ramer_douglas_peucker(points[:index + 1], epsilon)[:-1]
        results2 = ramer_douglas_peucker(points[index:], epsilon)
        results = results1 + results2
    else:
        results = [points[0], points[-1]]
    return results


if __name__ == '__main__':
    points = [(0,0),(1,0.1),(2,-0.1),(3,5),(4,6),(5,7),(6,8.1),(7,9),(8,9),(9,9)]
    correct = [(0, 0), (2, -0.1), (3, 5), (6, 8.1), (9, 9)]
    epsilon = 1.0
    new_points = ramer_douglas_peucker(points, epsilon)
    print(new_points){% endraw %}{% endhighlight %}

{% include components/widget.html name='ramer-douglas-peucker' title='Try it: Ramer-Douglas-Peucker' %}
{% raw %}
<p class="card-text">Drag any point, or change the tolerance. The shaded band is the tolerance: a point is only kept when it is the farthest one from the dashed line and falls outside the band.</p>
<svg class="d-block w-100" height="320" role="group" aria-label="Polyline being simplified with Ramer-Douglas-Peucker"></svg>
<p class="small my-2" data-out="message" aria-live="polite" style="min-height: 3em"></p>
<label class="form-label small mb-0" for="widget-ramer-douglas-peucker-epsilon">Tolerance (epsilon): <strong data-out="epsilon"></strong></label>
<input type="range" class="form-range" id="widget-ramer-douglas-peucker-epsilon" min="0.1" max="4" step="0.1" value="1">
<div class="d-flex flex-wrap gap-2">
  <button type="button" class="btn btn-sm btn-outline-secondary" data-action="start">Step from start</button>
  <button type="button" class="btn btn-sm btn-outline-secondary" data-action="previous">Back</button>
  <button type="button" class="btn btn-sm btn-outline-secondary" data-action="next">Next</button>
  <button type="button" class="btn btn-sm btn-outline-secondary" data-action="result">Show result</button>
  <button type="button" class="btn btn-sm btn-link" data-action="reset">Reset points</button>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const EXAMPLE = [[0,0],[1,0.1],[2,-0.1],[3,5],[4,6],[5,7],[6,8.1],[7,9],[8,9],[9,9]];
  const COLOR = 'var(--widget-1)';
  const INK = 'var(--bs-body-color)';
  const MUTED = 'var(--bs-secondary-color)';
  const SURFACE = 'var(--bs-body-bg)';
  const HEIGHT = 320;

  const root = d3.select('#widget-ramer-douglas-peucker');
  const svg = root.select('svg');
  const message = root.select('[data-out=message]');
  const slider = root.select('input');
  const layers = ['band', 'original', 'result', 'baseline', 'offset', 'points'].map(() => svg.append('g'));
  const [bandLayer, originalLayer, resultLayer, baselineLayer, offsetLayer, pointLayer] = layers;

  let points = EXAMPLE.map(p => p.slice());
  let steps = [];
  let position = 0;

  /* Where the perpendicular from p meets the line through a and b */
  function foot(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const lengthSquared = dx * dx + dy * dy;
    if (lengthSquared === 0) return a;
    const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lengthSquared;
    return [a[0] + t * dx, a[1] + t * dy];
  }

  /* Same arithmetic as perpendicular_distance above, so ties fall the same way */
  function distanceToLine(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const length = Math.hypot(dx, dy);
    if (length === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
    return Math.abs(dx * (b[1] - p[1]) - dy * (b[0] - p[0])) / length;
  }

  /* Same recursion as the Python above, but recording each decision */
  function simplify(first, last, epsilon, out) {
    if (last - first < 2) return out;
    let index = first + 1, distance = -1;
    for (let i = first + 1; i < last; i++) {
      const d = distanceToLine(points[i], points[first], points[last]);
      if (d > distance) { distance = d; index = i; }
    }
    const keep = distance > epsilon;
    out.push({ first, last, index, distance, keep });
    if (keep) {
      simplify(first, index, epsilon, out);
      simplify(index, last, epsilon, out);
    }
    return out;
  }

  function recompute(goToResult) {
    steps = simplify(0, points.length - 1, +slider.property('value'), []);
    position = goToResult ? steps.length : Math.min(position, steps.length);
    render();
  }

  const label = p => '(' + p.map(v => +v.toFixed(1)).join(', ') + ')';

  function render() {
    const width = svg.node().clientWidth;
    if (!width) return;
    /* One scale for both axes, so that perpendicular lines look perpendicular */
    const k = Math.min(width / 10, HEIGHT / 11);
    const x = v => width / 2 + (v - 4.5) * k;
    const y = v => HEIGHT / 2 - (v - 4.5) * k;
    const line = d3.line(p => x(p[0]), p => y(p[1]));
    const epsilon = +slider.property('value');
    const step = steps[position];

    /* Everything decided before the current step */
    const kept = new Set([0, points.length - 1]);
    const removed = new Set();
    steps.slice(0, position).forEach(s => {
      if (s.keep) kept.add(s.index);
      else for (let i = s.first + 1; i < s.last; i++) removed.add(i);
    });
    const result = points.filter((p, i) => kept.has(i));

    originalLayer.selectAll('path').data([points]).join('path')
      .attr('d', line).attr('fill', 'none').style('stroke', MUTED).attr('stroke-width', 1.5).attr('opacity', 0.6);
    resultLayer.selectAll('path').data(step ? [] : [result]).join('path')
      .attr('d', line).attr('fill', 'none').attr('stroke', COLOR).attr('stroke-width', 2.5);

    const current = step ? [step] : [];
    const place = (selection, from, to) => selection
      .attr('x1', d => x(from(d)[0])).attr('y1', d => y(from(d)[1]))
      .attr('x2', d => x(to(d)[0])).attr('y2', d => y(to(d)[1]));
    place(bandLayer.selectAll('line').data(current).join('line'), d => points[d.first], d => points[d.last])
      .attr('stroke', COLOR).attr('stroke-width', 2 * epsilon * k).attr('opacity', 0.14);
    place(baselineLayer.selectAll('line').data(current).join('line'), d => points[d.first], d => points[d.last])
      .attr('stroke', COLOR).attr('stroke-width', 2).attr('stroke-dasharray', '6 4');
    place(offsetLayer.selectAll('line').data(current).join('line'), d => points[d.index],
      d => foot(points[d.index], points[d.first], points[d.last]))
      .style('stroke', INK).attr('stroke-width', 2);

    const groups = pointLayer.selectAll('g').data(points).join(enter => {
      const g = enter.append('g').attr('tabindex', 0).attr('role', 'button')
        .style('cursor', 'grab').style('touch-action', 'none');
      g.append('circle').attr('r', 14).attr('fill', 'transparent');
      g.append('circle').attr('class', 'dot').attr('stroke-width', 2);
      return g;
    });
    groups.attr('transform', p => 'translate(' + x(p[0]) + ',' + y(p[1]) + ')')
      .attr('aria-label', (p, i) => 'Point ' + (i + 1) + ' at ' + label(p) + (removed.has(i) ? ', removed' : kept.has(i) ? ', kept' : '') + '. Use the arrow keys to move it.')
      .on('keydown', (event, p) => {
        const move = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] }[event.key];
        if (!move) return;
        event.preventDefault();
        movePoint(p, p[0] + move[0], p[1] + move[1]);
      })
      .call(d3.drag()
        .subject((event, p) => ({ x: x(p[0]), y: y(p[1]) }))
        .on('drag', (event, p) => movePoint(p, 4.5 + (event.x - width / 2) / k, 4.5 - (event.y - HEIGHT / 2) / k)));
    groups.select('.dot')
      .attr('r', (p, i) => step && i === step.index ? 7 : removed.has(i) ? 3 : 5)
      .style('fill', (p, i) => kept.has(i) ? COLOR : SURFACE)
      .style('stroke', (p, i) => step && i === step.index ? INK : kept.has(i) ? COLOR : MUTED);

    root.select('[data-out=epsilon]').text(epsilon.toFixed(1));
    root.select('[data-action=previous]').property('disabled', position === 0);
    root.select('[data-action=next]').property('disabled', !step);
    root.select('[data-action=result]').property('disabled', !step);
    if (step) {
      message.text('Step ' + (position + 1) + ' of ' + steps.length + ': between ' + label(points[step.first]) + ' and ' + label(points[step.last]) +
        ', the farthest point is ' + label(points[step.index]) + ', ' + step.distance.toFixed(2) + ' away. ' +
        (step.keep ? 'That is outside the tolerance, so it is kept and the line splits there.' : 'That is within the tolerance, so every point in between is removed.'));
    } else {
      message.text('Result: ' + result.length + ' of ' + points.length + ' points kept. ' + result.map(label).join(', '));
    }
  }

  function movePoint(p, px, py) {
    p[0] = Math.max(0, Math.min(9, px));
    p[1] = Math.max(-0.5, Math.min(9.5, py));
    recompute(false);
  }

  slider.on('input', () => recompute(true));
  root.selectAll('[data-action]').on('click', event => {
    const action = event.currentTarget.dataset.action;
    if (action === 'reset') {
      points = EXAMPLE.map(p => p.slice());
      slider.property('value', 1);
      recompute(true);
      return;
    }
    position = { start: 0, previous: position - 1, next: position + 1, result: steps.length }[action];
    render();
  });
  recompute(true);
  new ResizeObserver(render).observe(svg.node());
});
</script>
{% endraw %}
{% include components/widget-end.html %}


Visvalingam-Whyatt has a fairly intuitive approach.  This approach finds the area of triangles made up between each point and its two neighbors.  The point with the smallest area triangle is removed, then the triangles of it's neighbors are re-calculated, and the point with the smallest area triangle is removed.  This process is performed repeatedly until a user-specified number of minimum points remain in the polyline, or until only the start and end point of the polyline remain.  Unlike Ramer-Douglas-Peucker this approach accounts for both the distance between the point and it's neighbors and the distance between the two neighbors themselves.  This ensures  that when two neighbors of a point are near to each other, the point is more likely to be removed, and less likely to be removed when they are far from each other. The implementation below runs in O(n<sup>2</sup>) time, because it searches every remaining triangle each time it removes a point.  Keeping the triangles in a priority queue would bring that down to O(n log n).

{% highlight python linenos %}{% raw %}import numpy as np
import math


def triangle_area(a, b, c):
    a = np.array(a)
    b = np.array(b)
    c = np.array(c)

    ab = a - b
    ab_dist = np.linalg.norm(ab)

    cb = c - b
    cb_dist = np.linalg.norm(cb)
    fraction = np.dot(ab, cb) / (ab_dist * cb_dist)
    theta = math.acos(fraction)
    return 0.5 * ab_dist * cb_dist * math.sin(theta)


def visvalingam_whyatt(points, **kwargs):
    """
    Visvalingam-Whyatt algorithm for polyline simplification

    Runs in quadratic O(n^2) time

    Parameters:
        points(list): list of sequential points in the polyline

    Keyword Arguments:
        min_points(int):  Minimum number of points in polyline, defaults to 2
        inplace (bool):  Indicates if the input polyline should remove points from the input list, defaults to False

    Returns:
        list: A list of min_points of the simplified polyline
    """
    point_count = len(points)
    if not kwargs.get('inplace', False):
        new_points = list(points)
    else:
        new_points = points
    areas = [float('inf')]
    point_indexes = list(range(point_count -1))
    for i in range(1, point_count - 1):
        area = triangle_area(points[i - 1], points[i], points[i + 1])
        areas.append(area)

    min_points = kwargs.get('min_points', 2)
    while len(new_points) > min_points:
        smallest_effective_index = min(point_indexes, key=lambda i: areas[i])
        new_points.pop(smallest_effective_index)
        areas.pop(smallest_effective_index)
        point_count = len(new_points)
        point_indexes = list(range(point_count -1))
        # recompute area for point after previous_smallest_effective_index
        if smallest_effective_index > 1:
            areas[smallest_effective_index - 1] = triangle_area(new_points[smallest_effective_index - 2], new_points[smallest_effective_index - 1], new_points[smallest_effective_index])
        # recompute area for point before previous smallest_effective_index
        if smallest_effective_index < point_count - 1:
            areas[smallest_effective_index] = triangle_area(new_points[smallest_effective_index - 1], new_points[smallest_effective_index], new_points[smallest_effective_index + 1])
    return new_points


if __name__ == '__main__':
    points = [(0,0),(1,0.1),(2,-0.1),(3,5),(4,6),(5,7),(6,8.1),(7,9),(8,9),(9,9)]

    point_count = len(points)
    new_points = visvalingam_whyatt(points, min_points=point_count - 2)
    print(points)
    print(new_points){% endraw %}{% endhighlight %}

{% include components/widget.html name='visvalingam-whyatt' title='Try it: Visvalingam-Whyatt' %}
{% raw %}
<p class="card-text">Each remaining point forms a triangle with its two neighbors. The solid orange triangle is the smallest, so its point goes next. Drag any point to change the triangles.</p>
<svg class="d-block w-100" height="320" role="group" aria-label="Polyline being simplified with Visvalingam-Whyatt"></svg>
<p class="small my-2" data-out="message" aria-live="polite" style="min-height: 3em"></p>
<label class="form-label small mb-0" for="widget-visvalingam-whyatt-kept">Points to keep: <strong data-out="kept"></strong></label>
<input type="range" class="form-range" id="widget-visvalingam-whyatt-kept" min="2" max="10" step="1" value="8">
<div class="d-flex flex-wrap gap-2">
  <button type="button" class="btn btn-sm btn-outline-secondary" data-action="previous">Put last point back</button>
  <button type="button" class="btn btn-sm btn-outline-secondary" data-action="next">Remove next point</button>
  <button type="button" class="btn btn-sm btn-link" data-action="reset">Reset points</button>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const EXAMPLE = [[0,0],[1,0.1],[2,-0.1],[3,5],[4,6],[5,7],[6,8.1],[7,9],[8,9],[9,9]];
  const COLOR = 'var(--widget-2)';
  const INK = 'var(--bs-body-color)';
  const MUTED = 'var(--bs-secondary-color)';
  const SURFACE = 'var(--bs-body-bg)';
  const HEIGHT = 320;

  const root = d3.select('#widget-visvalingam-whyatt');
  const svg = root.select('svg');
  const slider = root.select('input');
  const [originalLayer, triangleLayer, resultLayer, pointLayer] = [0, 1, 2, 3].map(() => svg.append('g'));
  let points = EXAMPLE.map(p => p.slice());

  const area = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
  const label = p => '(' + p.map(v => +v.toFixed(1)).join(', ') + ')';

  /* One triangle for every point that still has two neighbors */
  function trianglesOf(indexes) {
    return indexes.slice(1, -1).map((index, i) => {
      const corners = [indexes[i], index, indexes[i + 2]].map(j => points[j]);
      return { index, corners, area: area(...corners) };
    });
  }

  function render() {
    const width = svg.node().clientWidth;
    if (!width) return;
    const k = Math.min(width / 10, HEIGHT / 11);
    const x = v => width / 2 + (v - 4.5) * k;
    const y = v => HEIGHT / 2 - (v - 4.5) * k;
    const line = d3.line(p => x(p[0]), p => y(p[1]));
    const target = +slider.property('value');

    /* Remove the point with the smallest triangle until enough are gone */
    let kept = d3.range(points.length);
    let last = null;
    while (kept.length > target) {
      last = d3.least(trianglesOf(kept), t => t.area);
      kept = kept.filter(i => i !== last.index);
    }
    const triangles = trianglesOf(kept);
    const next = d3.least(triangles, t => t.area);
    const keptSet = new Set(kept);

    originalLayer.selectAll('path').data([points]).join('path')
      .attr('d', line).attr('fill', 'none').style('stroke', MUTED).attr('stroke-width', 1.5).attr('opacity', 0.6);
    triangleLayer.selectAll('path').data(triangles, t => t.index).join('path')
      .attr('d', t => line(t.corners) + 'Z').attr('fill', COLOR)
      .attr('fill-opacity', t => t === next ? 0.55 : 0.12)
      .attr('stroke', COLOR).attr('stroke-width', t => t === next ? 2 : 0);
    resultLayer.selectAll('path').data([kept.map(i => points[i])]).join('path')
      .attr('d', line).attr('fill', 'none').attr('stroke', COLOR).attr('stroke-width', 2.5);

    const groups = pointLayer.selectAll('g').data(points).join(enter => {
      const g = enter.append('g').attr('tabindex', 0).attr('role', 'button')
        .style('cursor', 'grab').style('touch-action', 'none');
      g.append('circle').attr('r', 14).attr('fill', 'transparent');
      g.append('circle').attr('class', 'dot').attr('stroke-width', 2);
      return g;
    });
    groups.attr('transform', p => 'translate(' + x(p[0]) + ',' + y(p[1]) + ')')
      .attr('aria-label', (p, i) => 'Point ' + (i + 1) + ' at ' + label(p) + (keptSet.has(i) ? ', kept' : ', removed') + '. Use the arrow keys to move it.')
      .on('keydown', (event, p) => {
        const move = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] }[event.key];
        if (!move) return;
        event.preventDefault();
        movePoint(p, p[0] + move[0], p[1] + move[1]);
      })
      .call(d3.drag()
        .subject((event, p) => ({ x: x(p[0]), y: y(p[1]) }))
        .on('drag', (event, p) => movePoint(p, 4.5 + (event.x - width / 2) / k, 4.5 - (event.y - HEIGHT / 2) / k)));
    groups.select('.dot')
      .attr('r', (p, i) => next && i === next.index ? 7 : keptSet.has(i) ? 5 : 3)
      .style('fill', (p, i) => keptSet.has(i) ? COLOR : SURFACE)
      .style('stroke', (p, i) => next && i === next.index ? INK : keptSet.has(i) ? COLOR : MUTED);

    root.select('[data-out=kept]').text(kept.length + ' of ' + points.length);
    root.select('[data-action=previous]').property('disabled', !last);
    root.select('[data-action=next]').property('disabled', !next);
    root.select('[data-out=message]').text(
      (last ? 'Just removed ' + label(points[last.index]) + ', with an area of ' + last.area.toFixed(2) + '. ' : 'Nothing removed yet. ') +
      (next ? 'Next to go is ' + label(points[next.index]) + ', with an area of ' + next.area.toFixed(2) + '.' : 'Only the start and end points are left.'));
  }

  function movePoint(p, px, py) {
    p[0] = Math.max(0, Math.min(9, px));
    p[1] = Math.max(-0.5, Math.min(9.5, py));
    render();
  }

  slider.on('input', render);
  root.selectAll('[data-action]').on('click', event => {
    const action = event.currentTarget.dataset.action;
    if (action === 'reset') {
      points = EXAMPLE.map(p => p.slice());
      slider.property('value', 8);
    } else {
      slider.property('value', +slider.property('value') + (action === 'previous' ? 1 : -1));
    }
    render();
  });
  render();
  new ResizeObserver(render).observe(svg.node());
});
</script>
{% endraw %}
{% include components/widget-end.html %}

{% include components/widget.html name='simplification-comparison' title='Compare them on your own line' %}
{% raw %}
<p class="card-text">Draw in either box. Both algorithms simplify the same line down to the same number of points. Then add a GPS glitch and see which one keeps it.</p>
<div class="row g-3">
  <div class="col-sm-6" data-method="rdp">
    <p class="small fw-bold mb-1">Ramer-Douglas-Peucker</p>
    <svg class="d-block w-100 border rounded" viewBox="0 0 300 200" role="img" aria-label="Line simplified with Ramer-Douglas-Peucker"></svg>
    <p class="small mb-0" data-out="gap"></p>
  </div>
  <div class="col-sm-6" data-method="vw">
    <p class="small fw-bold mb-1">Visvalingam-Whyatt</p>
    <svg class="d-block w-100 border rounded" viewBox="0 0 300 200" role="img" aria-label="Line simplified with Visvalingam-Whyatt"></svg>
    <p class="small mb-0" data-out="gap"></p>
  </div>
</div>
<label class="form-label small mt-3 mb-0" for="widget-simplification-comparison-kept">Points to keep: <strong data-out="kept"></strong></label>
<input type="range" class="form-range" id="widget-simplification-comparison-kept" min="2" max="60" step="1" value="10">
<div class="d-flex flex-wrap gap-2">
  <button type="button" class="btn btn-sm btn-outline-secondary" data-action="add-glitch">Add a GPS glitch</button>
  <button type="button" class="btn btn-sm btn-link" data-action="reset">Reset line</button>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const WIDTH = 300, HEIGHT = 200;
  const COLORS = { rdp: 'var(--widget-1)', vw: 'var(--widget-2)' };
  const root = d3.select('#widget-simplification-comparison');
  const slider = root.select('input');
  const svgs = root.selectAll('svg').style('cursor', 'crosshair').style('touch-action', 'none');
  svgs.append('path').attr('class', 'original').attr('fill', 'none')
    .style('stroke', 'var(--bs-secondary-color)').attr('stroke-width', 1).attr('opacity', 0.7);
  svgs.append('path').attr('class', 'simplified').attr('fill', 'none').attr('stroke-width', 2);

  /* A wandering track with a little jitter, the same on every visit */
  const example = () => d3.range(121).map(i => [
    15 + i * 2.25,
    100 + 45 * Math.sin(i / 14) + 18 * Math.sin(i / 5.3) + 2.5 * Math.sin(i * 2.4) + 1.5 * Math.cos(i * 5.1)
  ]);

  let points = example();
  let ranking = {};

  function distanceToLine(p, a, b) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
    return Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / length;
  }

  function distanceToSegment(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lengthSquared)) : 0;
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  }

  /* Order points by the tolerance at which RDP would drop them, most important first */
  function rankRdp() {
    const found = [];
    const stack = [[0, points.length - 1, Infinity, 0]];
    while (stack.length) {
      const [first, last, limit, depth] = stack.pop();
      if (last - first < 2) continue;
      let index = first + 1, distance = -1;
      for (let i = first + 1; i < last; i++) {
        const d = distanceToLine(points[i], points[first], points[last]);
        if (d > distance) { distance = d; index = i; }
      }
      /* A point is only reached if the split above it was kept */
      const tolerance = Math.min(distance, limit);
      found.push({ index, tolerance, depth });
      stack.push([first, index, tolerance, depth + 1], [index, last, tolerance, depth + 1]);
    }
    return found.sort((a, b) => b.tolerance - a.tolerance || a.depth - b.depth).map(d => d.index);
  }

  /* Order points by when Visvalingam-Whyatt removes them, last removed first */
  function rankVw() {
    const left = d3.range(points.length);
    const areaAt = i => {
      const [a, b, c] = [points[left[i - 1]], points[left[i]], points[left[i + 1]]];
      return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
    };
    const areas = left.map((_, i) => i === 0 || i === left.length - 1 ? Infinity : areaAt(i));
    const removed = [];
    while (left.length > 2) {
      const i = d3.minIndex(areas);
      removed.push(left[i]);
      left.splice(i, 1);
      areas.splice(i, 1);
      if (i > 1) areas[i - 1] = areaAt(i - 1);
      if (i < left.length - 1) areas[i] = areaAt(i);
    }
    return removed.reverse();
  }

  function setLine(newPoints) {
    points = newPoints;
    ranking = { rdp: rankRdp(), vw: rankVw() };
    slider.attr('max', Math.min(60, points.length));
    render();
  }

  function render() {
    const count = +slider.property('value');
    const line = d3.line();
    root.select('[data-out=kept]').text(count + ' of ' + points.length);
    root.selectAll('[data-method]').each(function () {
      const panel = d3.select(this);
      const method = this.dataset.method;
      const kept = [0, ...ranking[method].slice(0, count - 2), points.length - 1].sort((a, b) => a - b);
      /* How far the simplified line strays from the points it dropped */
      let gap = 0;
      for (let s = 0; s < kept.length - 1; s++) {
        for (let i = kept[s] + 1; i < kept[s + 1]; i++) {
          gap = Math.max(gap, distanceToSegment(points[i], points[kept[s]], points[kept[s + 1]]));
        }
      }
      panel.select('.original').attr('d', line(points));
      panel.select('.simplified').attr('d', line(kept.map(i => points[i]))).attr('stroke', COLORS[method]);
      panel.select('svg').selectAll('circle').data(kept).join('circle')
        .attr('cx', i => points[i][0]).attr('cy', i => points[i][1]).attr('r', 2.5).attr('fill', COLORS[method]);
      panel.select('[data-out=gap]').text('Largest gap from your line: ' + (100 * gap / WIDTH).toFixed(1) + '% of the box width');
    });
  }

  let drawing = null;
  svgs.on('pointerdown', function (event) {
    if (event.button !== 0) return;
    event.preventDefault();
    this.setPointerCapture(event.pointerId);
    drawing = [d3.pointer(event, this)];
  }).on('pointermove', function (event) {
    if (!drawing || drawing.length >= 600) return;
    const [px, py] = d3.pointer(event, this);
    const p = [Math.max(0, Math.min(WIDTH, px)), Math.max(0, Math.min(HEIGHT, py))];
    const previous = drawing[drawing.length - 1];
    if (Math.hypot(p[0] - previous[0], p[1] - previous[1]) < 2) return;
    drawing.push(p);
    svgs.select('.original').attr('d', d3.line()(drawing));
    svgs.select('.simplified').attr('d', null);
    svgs.selectAll('circle').remove();
  }).on('pointerup pointercancel', () => {
    if (!drawing) return;
    const drawn = drawing;
    drawing = null;
    if (drawn.length > 2) setLine(drawn);
    else render();
  });

  slider.on('input', render);
  root.select('[data-action=reset]').on('click', () => setLine(example()));
  root.select('[data-action=add-glitch]').on('click', () => {
    /* Knock one point out of place, as a bad GPS reading would */
    const index = 1 + Math.floor(Math.random() * (points.length - 2));
    const [px, py] = points[index];
    setLine(points.map((p, i) => i === index ? [px, py > HEIGHT / 2 ? py - 60 : py + 60] : p));
  });
  setLine(points);
});
</script>
{% endraw %}
{% include components/widget-end.html %}


Graph summarization has relatively few algorithms.  Graphs can contain many nodes, each of which can have one or more edge to any of the other nodes in the graph.   This greatly increases the amount of computation needed to process the graph, and the computational efficiency needed to reasonably process large graphs only became available in the last 20 years.  However, not all algorithms can be used on all types of graphs (static, attributed, temporal, etc.), and many algorithms have different summarization objectives (query time, pattern recognition, visualization, etc).

One approach to graph summarization is removing edges from a graph such that the overall structure of the original graph is preserved. Building graphs from real donor records is covered in [Structuring Donor Databases as Networks]({% link blog/_posts/2019-05-05-structuring-donor-databases-networks.md %}).  Dedensification is a process that does this by replacing edges around high-degree nodes and with a compressor node that shares edges between the original sources and targets of the original edges.  For example, let's say we have 10 low-degree nodes with edges to 10 high-degree nodes represented by 100 edges.  Dedensification would replace those 100 edges with a 10 edges connecting to a compressor node, and 10 edges connecting the compressor node to the original high-degree node.  This reduces the number of edges between those nodes by 80%, speeds up algorithm performance on the updated graph and make it easier for viewers to process the number of nodes in the updated graph. The compressor node works much like a hyperedge, joining a group of sources to a group of targets.

{% include components/widget.html name='dedensification' title='Try it: dedensification' %}
{% raw %}
<p class="card-text">Sources on the left point to targets on the right. A target with more incoming edges than the threshold counts as high-degree. Tap a source to trace what it reaches.</p>
<div class="d-flex flex-wrap gap-3 align-items-center mb-2">
  <div>
    <label class="visually-hidden" for="widget-dedensification-example">Example graph</label>
    <select class="form-select form-select-sm" id="widget-dedensification-example">
      <option value="dense">10 sources, 10 targets</option>
      <option value="mixed">A messier graph</option>
    </select>
  </div>
  <div class="form-check form-switch mb-0">
    <input class="form-check-input" type="checkbox" role="switch" id="widget-dedensification-toggle">
    <label class="form-check-label small" for="widget-dedensification-toggle">Dedensify</label>
  </div>
</div>
<div data-chart style="height: 340px" role="img" aria-label="Directed graph of sources and targets"></div>
<p class="small my-2"><span style="color: var(--widget-1)" aria-hidden="true">&#9679;</span> High-degree target &nbsp; <span style="color: var(--widget-2)" aria-hidden="true">&#9670;</span> Compressor node</p>
<p class="small my-2" data-out="message" aria-live="polite" style="min-height: 3em">Loading the graph&hellip;</p>
<label class="form-label small mb-0" for="widget-dedensification-threshold">High-degree threshold: more than <strong data-out="threshold"></strong> incoming edges</label>
<input type="range" class="form-range" id="widget-dedensification-threshold" min="0" max="10" step="1" value="5">
<script>
document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('widget-dedensification');
  const find = selector => root.querySelector(selector);
  const message = find('[data-out=message]');
  const container = find('[data-chart]');
  const example = find('#widget-dedensification-example');
  const toggle = find('#widget-dedensification-toggle');
  const slider = find('#widget-dedensification-threshold');

  let Petgraph;
  try {
    Petgraph = await PetgraphWasm.load();
  } catch (error) {
    message.textContent = 'This graph could not be loaded.';
    console.error(error);
    return;
  }

  /* targets[i] lists the targets that source i points to */
  const EXAMPLES = {
    dense: { targetCount: 10, targets: Array.from({ length: 10 }, () => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) },
    mixed: {
      targetCount: 8,
      targets: [[0, 1, 2, 5], [0, 1, 2], [0, 1, 2], [0, 1, 2, 6], [0, 1, 2], [0, 1, 2],
        [0, 1, 3], [0, 1, 3, 4], [0, 1, 3], [0, 1, 3, 7], [3, 4], [3, 4]]
    }
  };

  const toGraph = edges => Petgraph.Digraph.fromEdges(
    Uint32Array.from(edges, e => e[0]), Uint32Array.from(edges, e => e[1]));

  /* The same approach as networkx's dedensify */
  function dedensify(edges, nodeCount, isHigh) {
    /* Group sources that point to exactly the same high-degree targets */
    const groups = new Map();
    const hubsOf = new Map();
    edges.forEach(([source, target]) => {
      if (!isHigh(target)) return;
      if (!hubsOf.has(source)) hubsOf.set(source, []);
      hubsOf.get(source).push(target);
    });
    hubsOf.forEach((hubs, source) => {
      hubs.sort((a, b) => a - b);
      const key = hubs.join(',');
      if (!groups.has(key)) groups.set(key, { hubs, sources: [] });
      groups.get(key).sources.push(source);
    });

    let result = edges;
    const compressors = [];
    groups.forEach(({ hubs, sources }) => {
      /* Only worth it when it leaves fewer edges than before */
      if (hubs.length * sources.length <= hubs.length + sources.length) return;
      const id = nodeCount + compressors.length;
      compressors.push({ id, hubs, sources });
      result = result.filter(([s, t]) => !(sources.includes(s) && hubs.includes(t)))
        .concat(sources.map(s => [s, id]), hubs.map(t => [id, t]));
    });
    return { edges: result, compressors };
  }

  const cy = cytoscape({
    container,
    userZoomingEnabled: false,
    userPanningEnabled: false,
    boxSelectionEnabled: false,
    autoungrabify: true
  });

  function applyStyle() {
    const css = getComputedStyle(root);
    const ink = css.color;
    const color1 = css.getPropertyValue('--widget-1').trim();
    const color2 = css.getPropertyValue('--widget-2').trim();
    cy.style([
      { selector: 'node', style: { width: 16, height: 16, 'background-color': ink, 'background-opacity': 0.55, 'overlay-opacity': 0 } },
      { selector: 'node.high', style: { 'background-color': color1, 'background-opacity': 1 } },
      { selector: 'node.compressor', style: { shape: 'diamond', width: 24, height: 24, 'background-color': color2, 'background-opacity': 1 } },
      { selector: 'edge', style: { width: 1.5, 'line-color': ink, 'target-arrow-color': ink, 'target-arrow-shape': 'triangle', 'arrow-scale': 0.7, 'curve-style': 'straight', opacity: 0.3, 'overlay-opacity': 0 } },
      { selector: '.faded', style: { opacity: 0.08 } },
      { selector: 'edge.traced', style: { width: 2.5, opacity: 0.9 } }
    ]);
  }

  function render() {
    const { targetCount, targets } = EXAMPLES[example.value];
    const sourceCount = targets.length;
    const nodeCount = sourceCount + targetCount;
    const threshold = +slider.value;
    const edges = targets.flatMap((list, s) => list.map(t => [s, sourceCount + t]));

    const original = toGraph(edges);
    const inDegrees = original.degrees(Petgraph.Direction.Incoming);
    const isHigh = node => inDegrees[node] > threshold;
    const summary = dedensify(edges, nodeCount, isHigh);
    const compressed = toGraph(summary.edges);
    const before = original.edgeCount();
    const after = compressed.edgeCount();

    /* Every source should reach exactly the targets it pointed to before */
    let preserved = true;
    for (let s = 0; s < sourceCount; s++) {
      for (let t = sourceCount; t < nodeCount; t++) {
        if (original.hasEdge(s, t) !== compressed.hasPathConnecting(s, t)) preserved = false;
      }
    }
    /* These live in WASM memory, so release them by hand */
    original.free();
    compressed.free();

    const shown = toggle.checked ? summary : { edges, compressors: [] };
    const rowY = (i, count) => (i + 0.5) * 300 / count;
    const nodes = [];
    for (let i = 0; i < nodeCount; i++) {
      const isSource = i < sourceCount;
      nodes.push({
        data: { id: 'n' + i },
        classes: isSource ? 'source' : isHigh(i) ? 'high' : '',
        position: { x: isSource ? 0 : 400, y: isSource ? rowY(i, sourceCount) : rowY(i - sourceCount, targetCount) }
      });
    }
    shown.compressors.forEach(({ id }, i) => nodes.push({
      data: { id: 'n' + id }, classes: 'compressor',
      position: { x: 200, y: rowY(i, shown.compressors.length) }
    }));
    cy.elements().remove();
    cy.add(nodes.concat(shown.edges.map(([s, t]) => ({ data: { id: 'e' + s + '-' + t, source: 'n' + s, target: 'n' + t } }))));
    cy.fit(undefined, 16);

    find('[data-out=threshold]').textContent = threshold;
    if (!summary.compressors.length) {
      message.textContent = before + ' edges. At this threshold there is nothing worth compressing. ' +
        (inDegrees.some((d, i) => isHigh(i)) ? 'No group of sources shares enough high-degree targets to save any edges.' : 'No target counts as high-degree.');
    } else if (!toggle.checked) {
      message.textContent = before + ' edges. Switch on "Dedensify" to compress them.';
    } else {
      message.textContent = before + ' edges became ' + after + ', ' + Math.round(100 * (1 - after / before)) + '% fewer, using ' +
        summary.compressors.length + ' compressor node' + (summary.compressors.length === 1 ? '' : 's') + '. ' +
        (preserved ? 'Every source still reaches exactly the same targets.' : 'Some connections changed.');
    }
  }

  function clearTrace() {
    cy.elements().removeClass('faded traced');
  }
  cy.on('tap', event => {
    clearTrace();
    if (event.target === cy || !event.target.is('node.source')) return;
    const reached = event.target.successors();
    cy.elements().not(reached).not(event.target).addClass('faded');
    reached.edges().addClass('traced');
  });

  applyStyle();
  render();
  [example, toggle, slider].forEach(control => control.addEventListener('input', render));
  new ResizeObserver(() => { cy.resize(); cy.fit(undefined, 16); }).observe(container);
  new MutationObserver(applyStyle).observe(document.documentElement, { attributes: true, attributeFilter: ['data-bs-theme'] });
});
</script>
{% endraw %}
{% include components/widget-end.html %}


The [SNAP and KSNAP algorithms](http://pages.cs.wisc.edu/~jignesh/publ/summarization.pdf) make graphs easier to interpret by creating a summary graph of supernodes that represent sets of nodes with the same user-specified node attributes and have similar edge connectivity with other supernodes in the graph.  The SNAP algorithm creates a summary graph of supernodes that represent nodes that share node attribute values and share edges of the same type with the same other supernodes.  That way, viewers of the summary graph can assume that the supernodes in the summary graph represent the exact node attributes and edge types from the original graph.

In the case of large graphs, the compressed graph may contain many compressed-nodes that represent a small number of nodes, making the compressed graph still hard to interpret by a human.  KSNAP resolves this by allowing the user to specify the number of supernodes in the produced summary graph.  This allows users to get summaries with varying levels of detail.  For example, high-level summaries may only have a handful of nodes, while a detailed summary may have many nodes.  To achieve a summary graph with fewer nodes the KSNAP algorithm loosens the SNAP constraint of "all nodes in a supernode must have the node attributes and the same edge types with other supernodes" to "all nodes in a supernode must have the same node attributes and <em>similar connectivity</em> with other supernodes in the graph".  This way, the summary graph can still be a fairly accurate summary of the graph structure, and still produce an accurate summary.

To make these graph algorithms more generally available, I wrote the `summarization` module to the networkx Python library which is available in networkx 2.6.  Currently the `dedensify` function and `snap_aggregation` is included, with the `KSNAP` algorithms in [testing](https://github.com/dpfens/networkx/tree/ksnap).

{% include components/heading.html heading='Applications & Conclusion' level=2 %}

Polyline simplication can be applied to time series of data that is represented by a coordinate system.  This means that it could be applied to GPS trajectories, user behavior vectors, financial market positions, and more.  Graph summarization can also be applied to any graph where each node has meaningful attributes and the relationships need to be understood by a human.  To apply graph summarization to attributes of continuous data, you will need to convert the continuous attributes to ordinal categories, or implement [Discovery-driven Graph Summarization](https://ieeexplore.ieee.org/document/5447830) to create those ordinal categories automatically.

These approaches to removing noise from the data can be very useful for efficiently storing and intensive computing, as well as for human consumption.  I would highly recommend using these approaches in industry and personal projects when applicable.