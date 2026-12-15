---
title: About Me
layout: default
description: Doug Fenstermacher is a full stack web engineer from Lawrence Livermore National Laboratory and former Division 1 distance runner at Virginia Tech from Gloucester, Virginia.
schema_type: ProfilePage
last_modified_at: 2026-12-01
---

<div class="hero bg-orange-3 border-3 border-bottom border-black">
    <div class="hero-left hero-content hero-top d-flex flex-column justify-content-center border-lg-3 border-end-lg border-lg-black py-4 min-vh-50">
        <h1 class="headline">I'm Doug Fenstermacher.</h1>
        <p class="tagline">I am a full stack web engineer for Lawrence Livermore National Laboratory. I grew up in Gloucester, Virginia, and earned a B.S. from Virginia Tech in 2013, where I competed as a distance runner on the NCAA Cross Country and Track & Field teams. I work remotely from Gloucester, where I still run the roads I trained on.</p>
        <p></p>
    </div>
    <div class="hero-right hero-content hero-bottom px-0 pt-0 min-vh-50 h-lg-100 paper-texture maxh-100vh">
        <img class="w-100 h-100 object-fit-cover" src="/assets/img/me-tritone.webp" alt="Portrait of Doug, smiling, in a red and yellow tritone style.">
    </div>
</div>

<div class="hero bg-orange-3 border-3 border-bottom border-black">
    <div class="hero-left hero-content hero-bottom px-0 pt-0 min-vh-50 h-lg-100 paper-texture">
        <img class="w-100 h-100 object-fit-cover" src="/assets/img/1cdaab4b-605f-4c49-92fb-338f65ddf1b6.jpeg" alt="A multi-monitor workstation facing a window onto farmland.">
    </div>
    <div class="hero-right hero-content hero-top d-flex flex-column justify-content-center border-lg-3 border-end-lg border-lg-black py-4 min-vh-50">
        <h2 class="headline">Research Engineering: From Paper to Production</h2>
        <p class="tagline">My job titles have changed over the years, but the pattern hasn't: in every role, my biggest successes have come from taking new ideas and published research and turning them into software people can use. I'm a research software engineer at heart, and I come by it honestly. In a small town there's an implicit understanding that nobody is coming to build what you need, so you learn to do it yourself and move on to the next problem. When a paper or a short story describes an algorithm or an approach I want and nobody has made it usable, I build it myself. That's how I ended up writing the <a href="https://networkx.org/documentation/stable/reference/algorithms/summarization.html">graph summarization module in NetworkX</a> and contributing to Hugging Face's transformers.js and tokenizers.js.</p>
        <p class="tagline">People mostly see the interface, but it only works because of what's underneath, so I build both: an API that lets other developers (and future me) build on a firm foundation and, when the work calls for one, a visual interface that end users can pick up directly. I know I did it right when people are too busy using it to ask me anything.</p>
    </div>
</div>

<div class="hero bg-orange-3 border-3 border-bottom border-black">
    <div class="hero-left hero-top hero-content d-flex flex-column justify-content-center pt-3 min-vh-50">
        <h2 class="headline">Engineering for both corporate and customer budgets</h2>
        <p class="tagline">In the Tidewater region people are constantly on a budget, technical literacy varies dramatically, and broadband and cell phone service are not ubiquitous. This makes it more important for the software they use to be designed for backward compatibility & in-place upgrades, use a <a href="https://gordonbrander.com/notes/low-floor-wide-walls-high-ceiling/">low-floor, high ceiling & wide walls</a> approach, and be <a href="https://www.inkandswitch.com/essay/local-first/">local-first</a> when possible to avoid further compressing their margins .</p>
        <p class="tagline">It's why I <a href="{% link project/_posts/2026-10-05-petgraph-wasm.md %}">ported a Rust graph library to WebAssembly</a> to run graph algorithms 2x to 300x faster in the web browsers people already have, why <a href="{% link project/_posts/2026-07-27-dog-studio.md %}">DoG Studio</a> for sketchifying images runs on-device and gracefully degrades from WebGPU to WebGL to plain CPU instead of requiring a graphics card, and why <a href="{% link project/_posts/2026-08-11-epochron-stopwatch.md %}">Epochron multi-stopwatch</a> works regardless of cell reception and is upgradeable in-place.</p>
    </div>
    <div class="hero-right hero-bottom hero-content border-lg-3 border-end-lg border-lg-black px-0 pt-0 min-vh-50 h-lg-100 paper-texture">
        <img class="w-100 h-100 object-fit-cover" src="/assets/img/53c23ce7-7706-405d-a366-2a5e85e46749.jpg" alt="">
    </div>
</div>

<div class="row pt-5 border-3 border-bottom border-black" id="work">
    <div class="col-12 offset-md-1 col-md-10 offset-lg-2 col-lg-8">
        <h2 class="headline">Work history</h2>
        {% for job in site.data.work %}
        <section class="mb-5">
            <h3 class="h4 mb-0">{% if job.url %}<a href="{{ job.url }}">{{ job.org }}</a>{% else %}{{ job.org }}{% endif %}</h3>
            {% if job.location or job.profile %}
                <p class="fs-smaller mb-3">{{ job.location }}{% if job.location and job.profile %} &mdash; {% endif %}{% if job.profile %}<a href="{{ job.profile }}">Staff profile</a>{% endif %}</p>
            {% endif %}
            {% for role in job.roles %}
            <div class="mb-4">
                <h4 class="h6 mb-0">{{ role.title }}</h4>
                <p class="fs-smaller mb-2">{{ role.start }} – {{ role.end | default: 'present' }}</p>
                {% if role.summary %}<p>{{ role.summary }}</p>{% endif %}
                {% if role.highlights %}
                <ul class="mb-2">
                    {% for item in role.highlights %}<li>{{ item }}</li>
                    {% endfor %}
                </ul>
                {% endif %}
                {% if role.stack %}
                <div>
                {% for tool in role.stack %}{% include components/pill.html content=tool extraClassName="bg-white ms-1 mb-1" %}{% endfor %}
                </div>
                {% endif %}
            </div>
            {% endfor %}
        </section>
        {% endfor %}
        <p>The rest of the details are on <a href="https://www.linkedin.com/in/douglas-fenstermacher-499b5357/">LinkedIn</a>.</p>
    </div>
</div>

<div class="hero bg-blue-2 border-3 border-bottom border-black">
    <div class="hero-left hero-content hero-top border-lg-3 border-end-lg border-lg-black px-0 pt-0 min-vh-50 h-lg-100 paper-texture">
        <img class="w-100 h-100 object-fit-cover" src="/assets/img/3e7a9410-3454-4fbc-a75d-266be5048481.jpeg" alt="A child reading in bed while the window opens onto spaceships and fantastical worlds.">
    </div>
    <div class="hero-right hero-content hero-bottom d-flex flex-column justify-content-center pt-3 min-vh-50">
        <h2 class="headline">Compounding Interest of Reading</h2>
        <p class="tagline">I read a lot. Speculative fiction, mostly, alongside the papers, essays, and textbooks that interest me.
        In fact, I credit reading about topics I didn't understand, or that made me uncomfortable for most of my successes. That curiosity has compounded over decades of grappling with hard questions and built fluency with pluralistic reality. Growing up somewhere small means the available answers come from a narrow set of sources and perspectives, and reading revealed there were others. Once I accepted the world isn't organized the only way it could be, there's nothing left to stop me from holding multiple truths at once.</p>
        <p class="tagline">Le Guin taught me that every system embeds values, whether it admits them or not. Butler showed me how power structures replicate themselves, even in new technologies. Gibson's reminder that <q class="tagline">the future is already here, it's just not very evenly distributed</q> feels different when you live in the unevenly-distributed part.</p>
    </div>
</div>


<div class="hero bg-red-2 border-3 border-bottom border-black">
    <div class="hero-left hero-content hero-top d-flex flex-column justify-content-center border-lg-3 border-end-lg border-lg-black py-4 px-5 min-vh-50">
        <h2 class="headline">The Long Run</h2>
        <p class="tagline">I run the same routes I trained on in high school and on breaks while running Division I in college. Long-distance running and system architecture are not so different as they look. Each is built slowly, in long seasons, on foundations laid before the work is seen.</p>
        <p class="tagline">The night before a race I would feel pretty calm. The race was the culmination of the workouts and the recoveries of the weeks and months before. The same was true of everyone on the line. I (like everyone else) wanted to win, but the outcome had largely been decided already, in the choices and efforts we'd made. So there was nothing left to do but rest and run my race.</p>
        <p class="tagline">Software is similar. Whether a thing turns out to be easy or difficult is mostly decided by small choices made long ago. When a seemingly hard feature is quickly added, it's mostly because someone carefully laid foundation and designed components long before. When it fights you, you're paying for a carelessly-laid foundation.</p>
    </div>
    <div class="hero-right hero-content hero-bottom px-0 pt-0 min-vh-50 h-lg-100 paper-texture">
        <img class="w-100 h-100 object-fit-cover" src="/assets/img/e75eeaea-6eb8-4869-81c3-4444517da83d.jpeg" alt="A runner on a sunlit road between autumn trees and the shore.">
    </div>
</div>

<div class="row pt-5">
    <div class="col-12 offset-md-2 col-md-8">
        <h2 class="headline text-center">The View from Between</h2>
        <p class="tagline">Many people here trust what they've seen work, and when a mistake is expensive, that's a sound rule. I like being the one who builds the working example, then writes down how, so the next person can try it for themselves.</p>
        <p class="tagline">I don't think code replaces what a community builds together, like broadband, schools, and clinics. But a good tool, shared openly and explained well, can make those things reach further. So I build what I can, write down how it works, and leave the door open for the next person to build on it.</p>
    </div>
</div>