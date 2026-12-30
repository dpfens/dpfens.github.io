---
layout: post
title: "2 Trustworthy Alternatives to Improving Performance Lists in Track & Field"
description: Improving meet performance lists in track & field using the previous performances of the competitors
keywords: track,field,performance,running,sprinting,jumping,polevault
tags: data running forecasting math

introduction: This was originally a thought experiment on providing a system of accountability for coaches and meet directors in regards to seed times provided to meets.  Improving seed times would improve the quality of competitions and their outcomes for athletes
---

{% include components/heading.html heading='Compounding White Lies' level=2 %}

While I was watching an IAAF track & field meet, I began thinking about when I used to compete in track & field and the performance lists that we used.  In prestigous sanctioned meets like NCAA and IAAF meets, meet directors ensure that the competitions are fair by validating the submitted athletes and their seed performances.  These performances are then used to partition the submitted athletes into optimal heats/flights.  This makes for good competition for athletes and good show for spectators.  But only a very small, elite group of athletes will ever compete in such an environment where fair opportunity is so aggressively pursued and strictly ensured.  For the vast majority of track & field athletes the system of seeding and heat placement is easily manipulated by coaches to the advantage of their athletes and to the detriment of the event participants.

The high school and college meets I have competed in required coaches to register athletes for events with the meet host/director including a corresponding performance.   As in professional meets, these hosts/directors would then use these submitted performances to decide how to split the athletes into heats and flights.  Unlike the NCAA or IAAF, most track & field programs do not the budget, staffing, or even the information to check whether the submitted performances for their meet is accurate or even realistic for each athlete.  Most coaches know these performances are not validated and knowingly inflate the submitted performances of their athletes beyond what they have performed or are capable of performing,  to ensure their own athletes are grouped into heats/flights with superior athletes.  While their athletes are less likely to win their heat or even place highly, the likelihood of the athlete setting a new personal record (PR) increases because the athlete will want to stay with the other athletes to avoid the embarrassment of coming in last place or prove they deserve to be there.

While we could make the argument that if all the coaches are inflating their seeds, then the playing field has been effectively leveled, this is not the case.


*  Seed inflation puts honest coaches and athletes at a disadvantage, and also reduces the quality of competition for spectators, which are equally important to the sport.  These spectators expect to come and watch competitive races with athletes on equal footing which cannot happen when flights/heats are full of athletes who do not deserve to be in it.  This practice results in races with faster runners in slower heats where they will have less competition merely because their coach submitted an accurate seed time, and slower runners placed in faster heats where they may reduce the competitiveness and entertainment value of the heat.
*  Seed inflation provides incentives for seed performances to be further inflated, resulting in  poorly regulated feedback loop.  For coaches to give their athletes an opportunity to be in the heat their athletes deserve, they must also inflate their submitted seeds, or inflate them beyond those of the other coaches.  Those coaches then inflate their seeds further to give their athletes better opportunities.  The only regulator of this feedback look is the meet host/director's willingness to recognize/allow the submission of the seeds, which can vary widely based on the host/director, the coach, and the athlete in question.  This perpetual inflation of seeds makes performance lists reflect the seeds of competitors, which results in heat/flight assignments being made using inaccurate information, and ends with a perpetual decrease in the competitiveness of heats/flights due to the wrong heat/flight assignments being made.


Both of these scenarios result in sub-optimal races which directly diminish both the opportunities for athletes and the entertainment value for spectators.

{% include components/widget.html name='seed-inflation' title='Try it: inflate the seeds' %}
{% raw %}
<p class="card-text">24 coaches each enter one 1600m runner. Position shows how fast a runner really is; the row is the heat their submitted seed put them in. With honest seeds, each heat is a tight group.</p>
<div class="row g-3 align-items-end mb-2">
  <div class="col-sm-6">
    <label class="form-label small mb-0" for="widget-seed-inflation-count">Coaches who inflate: <strong data-out="count"></strong></label>
    <input type="range" class="form-range" id="widget-seed-inflation-count" min="0" max="24" step="1">
  </div>
  <div class="col-sm-6">
    <label class="form-label small mb-0" for="widget-seed-inflation-amount">Typical time shaved off: <strong data-out="amount"></strong></label>
    <input type="range" class="form-range" id="widget-seed-inflation-amount" min="0" max="30" step="1">
  </div>
</div>
<div class="d-flex flex-wrap gap-2 align-items-center mb-2">
  <button type="button" class="btn btn-sm btn-primary" data-action="next-season">Run another season</button>
  <button type="button" class="btn btn-sm btn-outline-secondary" data-action="reset">Reset</button>
  <span class="small" data-out="season" aria-live="polite"></span>
</div>
<div class="d-flex flex-wrap gap-3 small mb-1">
  <span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="var(--widget-1)"></circle></svg> Honest seed</span>
  <span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill="none" stroke="var(--bs-secondary-color)" stroke-width="2"></circle></svg> Inflated seed</span>
  <span><svg width="12" height="12" aria-hidden="true"><rect x="1" y="1" width="10" height="10" fill="var(--widget-2)"></rect></svg> Honest, but bumped to a slower heat</span>
</div>
<div data-chart></div>
<p class="small text-body-secondary mb-3" data-out="detail">Hover over or tap a runner for their times.</p>
<div class="row text-center g-2" aria-live="polite">
  <div class="col-4"><div class="fs-4 fw-semibold" data-out="bumped"></div><div class="small text-body-secondary">honest runners bumped</div></div>
  <div class="col-4"><div class="fs-4 fw-semibold" data-out="wrong"></div><div class="small text-body-secondary">runners in the wrong heat</div></div>
  <div class="col-4"><div class="fs-4 fw-semibold" data-out="spread"></div><div class="small text-body-secondary">average gap, first to last in a heat</div></div>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-seed-inflation');
  const out = (name) => root.querySelector(`[data-out="${name}"]`);
  const countInput = root.querySelector('#widget-seed-inflation-count');
  const amountInput = root.querySelector('#widget-seed-inflation-amount');
  const seasonButton = root.querySelector('[data-action="next-season"]');
  const chart = root.querySelector('[data-chart]');
  const HEAT_SIZE = 8;
  const HEATS = ['Fast heat', 'Middle heat', 'Slow heat'];
  const MAX_SHAVE = 30;
  const START = { count: 0, amount: 8 };
  const clock = (s) => {
    const tenths = Math.round(s * 10);
    return `${Math.floor(tenths / 600)}:${((tenths % 600) / 10).toFixed(1).padStart(4, '0')}`;
  };

  /* Fixed seed, so every reader starts from the same field of runners. */
  const random = d3.randomLcg(0.42);
  const runners = d3.range(24).map((i) => ({
    id: i,
    ability: 262 + i * 1.9 + random() * 1.2,
    boldness: 0.4 + random() * 1.2, /* some coaches push it further than others */
    inflates: false
  }));
  const recruitOrder = d3.shuffler(random)(d3.range(24));
  let amount = START.amount;
  let season = 1;

  const seedHeats = () => {
    runners.forEach((r) => { r.seed = r.ability - (r.inflates ? amount * r.boldness : 0); });
    d3.sort(runners, (r) => r.ability).forEach((r, i) => { r.fairHeat = Math.floor(i / HEAT_SIZE); });
    d3.sort(runners, (r) => r.seed).forEach((r, i) => {
      r.heat = Math.floor(i / HEAT_SIZE);
      r.lane = i % HEAT_SIZE;
    });
    runners.forEach((r) => { r.bumped = !r.inflates && r.heat > r.fairHeat; });
  };

  const height = 230;
  const margin = { top: 8, right: 14, bottom: 38, left: 14 };
  const svg = d3.select(chart).append('svg').attr('height', height).attr('width', '100%')
    .attr('role', 'img').attr('aria-label', 'Runners by true ability, grouped by the heat their seed put them in');
  const lanes = svg.append('g');
  const axis = svg.append('g').attr('color', 'var(--bs-secondary-color)');
  const axisTitle = svg.append('text').attr('text-anchor', 'middle').attr('font-size', 12)
    .attr('fill', 'var(--bs-secondary-color)').text('True 1600m ability (faster to the right)');
  const dots = svg.append('g');
  const band = d3.scaleBand().domain([0, 1, 2]).range([margin.top, height - margin.bottom]).padding(0.12);
  let width = 0;

  const describe = (r) => {
    out('detail').textContent = `True ability ${clock(r.ability)}, submitted ${clock(r.seed)}. ` +
      `Placed in the ${HEATS[r.heat].toLowerCase()}` +
      (r.heat === r.fairHeat ? ', where they belong.' : `, belongs in the ${HEATS[r.fairHeat].toLowerCase()}.`);
  };

  const draw = (animate) => {
    seedHeats();
    const calm = !animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const x = d3.scaleLinear().domain([310, 260]).range([margin.left, width - margin.right]);
    const radius = width < 480 ? 6 : 8;
    lanes.selectAll('rect').data(HEATS).join('rect').attr('x', 0).attr('width', width).attr('rx', 4)
      .attr('y', (d, i) => band(i)).attr('height', band.bandwidth()).attr('fill', 'var(--bs-tertiary-bg)');
    lanes.selectAll('text').data(HEATS).join('text').attr('x', 8).attr('y', (d, i) => band(i) + 14)
      .attr('font-size', 12).attr('fill', 'var(--bs-secondary-color)').text((d) => d);
    axis.attr('transform', `translate(0,${height - margin.bottom + 2})`)
      .call(d3.axisBottom(x).tickValues([310, 300, 290, 280, 270, 260].slice(width < 480 ? 1 : 0, -1)).tickFormat((s) => clock(s).slice(0, -2)).tickSizeOuter(0)).style('font-size', '12px');
    axisTitle.attr('x', width / 2).attr('y', height - 4);

    const symbol = d3.symbol().type((r) => (r.bumped ? d3.symbolSquare : d3.symbolCircle)).size(Math.PI * radius * radius);
    dots.selectAll('path').data(runners, (r) => r.id).join('path')
      .attr('d', symbol)
      .attr('fill', (r) => (r.bumped ? 'var(--widget-2)' : r.inflates ? 'var(--bs-body-bg)' : 'var(--widget-1)'))
      .attr('stroke', (r) => (r.inflates ? 'var(--bs-secondary-color)' : 'var(--bs-body-bg)'))
      .attr('stroke-width', (r) => (r.inflates ? 2 : 1))
      .on('pointerenter click', (event, r) => describe(r))
      .transition().duration(calm ? 0 : 600)
      .attr('transform', (r) => `translate(${x(r.ability)},${band(r.heat) + band.bandwidth() / 2 + 4 + ((r.lane % 3) - 1) * 10})`);

    const inflating = runners.filter((r) => r.inflates).length;
    countInput.value = inflating;
    amountInput.value = amount;
    out('count').textContent = `${inflating} of 24`;
    out('amount').textContent = `${amount} seconds`;
    out('bumped').textContent = runners.filter((r) => r.bumped).length;
    out('wrong').textContent = runners.filter((r) => r.heat !== r.fairHeat).length;
    out('spread').textContent = `${d3.mean(d3.groups(runners, (r) => r.heat), ([, heat]) => {
      const [fastest, slowest] = d3.extent(heat, (r) => r.ability);
      return slowest - fastest;
    }).toFixed(1)}s`;
    seasonButton.disabled = amount >= MAX_SHAVE && !runners.some((r) => r.bumped);
  };

  const recruit = (count) => {
    const chosen = new Set(recruitOrder.slice(0, count));
    runners.forEach((r) => { r.inflates = chosen.has(r.id); });
  };
  const restart = () => { season = 1; out('season').textContent = ''; };

  countInput.addEventListener('input', () => { restart(); recruit(+countInput.value); draw(true); });
  amountInput.addEventListener('input', () => { restart(); amount = +amountInput.value; draw(true); });
  seasonButton.addEventListener('click', () => {
    season += 1;
    const fedUp = runners.filter((r) => r.bumped);
    const hadInflators = runners.some((r) => r.inflates);
    if (!hadInflators) {
      out('season').textContent = `Season ${season}: everyone was honest, so nothing changed. Raise the first slider.`;
      return;
    }
    fedUp.forEach((r) => { r.inflates = true; });
    amount = Math.min(MAX_SHAVE, amount + 3);
    out('season').textContent = `Season ${season}: ` + (fedUp.length
      ? `${fedUp.length} bumped coach${fedUp.length === 1 ? '' : 'es'} started inflating, and everyone inflating went further.`
      : 'nobody new started inflating, but those already doing it went further.');
    draw(true);
  });
  root.querySelector('[data-action="reset"]').addEventListener('click', () => {
    restart(); amount = START.amount; recruit(START.count); draw(true);
  });

  recruit(START.count);
  new ResizeObserver(() => {
    if (chart.clientWidth && chart.clientWidth !== width) { width = chart.clientWidth; draw(false); }
  }).observe(chart);
});
</script>
{% endraw %}
{% include components/widget-end.html %}

Now that we have effectively covered what the problem is, what causes the problem, why the problem matters, and why the problem will persist/grow we can move onto covering how this problem might be solved:

1.  Automatic validation of meet submissions and flagging suspicious performance submissions
2.  Formalized coach/meet accountability
3.  Largely removing the concept of performance submissions in meet registration

{% include components/heading.html heading='A step towards accountability' level=2 %}

Given the small budget that many track & field programs have, the number of track & field meets each year, and the sheer number of athletes, a centralized service for validating athlete performances would be most effective, unbiased, and transparent.  A validation service would need to have a record of all athletes and their previous performances to validate submitted seed times for any existing entities.  Existing services like <a href="https://milesplit.com">Milesplit</a>, <a href="https://www.tfrrs.org/">TFRRS</a>, or <a href="https://www.iaaf.org">IAAF</a> who already have stored decades of performances are the most equipped to provide a scale-able validation services and, most importantly, have some degree of trust within the track & field community.  The validation services could be integrated into existing meet management software so that meet directors do not have to change their workflows.

These race result organizations could write API endpoints to their race results, which could sold be a subscription-based product to meet management software companies to use validate performances when seeds are submitted.  The service would provide an passive income stream to race result organizations from the meet management companies, while improving the quality of meet management software, providing a service to the track & field community.  The resulting data produced from track & field meets could then be loaded into the race result services and improve the quality of their validation services, resulting in a feedback loop, further reinforcing the quality, validity, and trust-worthiness of the service for athletic community.  This would produce a feedback loop with the validation service organizations, meet management software companies, and the track & field community.

{% include components/heading.html heading='Accountability through formalized trust' level=2 %}

In our daily lives we get many opportunities to establish trust and distrust between other people through repeated interactions.  If they live up their word and are honest then our trust in them increases, and if they do not and/or are dishonest, trust decreases. 
 These same interactions occur between meet directors and coaches.  If a coach continuously sends accurate seed performances, trust in the meet director increases. If they continuously inflate their performances, trust decreases.

But what about when a meet director receives seed performances from a new team or a new coach?  The meet director has never worked with them, and has no relationship on which to evaluate trust.  The meet director may not be able to interact with the coach/team enough to determine the degree of trust which they should have for them.  Well, what do you do when you hear from someone whom you don't know and need to know how much to trust them?  You find out if the people you know trust them.  Meet directors can do the same thing, using their existing network of relationships.  They can talk to coaches they trust and find out about if they trust this coach.  And if those coaches do not know if the coach in question is trustworthy they can reach out to the coaches they have worked with, and so on.  This allows coaches to get some idea of the trustworthiness of new coaches/teams without having to take the time to establish a relationship/reputation directly.  This concept of trusting people based on the trust someone else has for them is known as transitive trust.

The widget below finds who could vouch for a coach, using [petgraph-wasm]({% link project/_posts/2026-10-05-petgraph-wasm.md %}), a graph library I wrote.

{% include components/widget.html name='coach-vouching' title='Try it: who vouches for this coach?' %}
{% raw %}
<p class="card-text">You are the meet director. An arrow means one person trusts another, and by how much. Pick a coach to see who could vouch for them; trust is multiplied at each step, so it fades with distance.</p>
<div class="row g-3 align-items-end mb-2">
  <div class="col-sm-6">
    <label class="form-label small mb-1" for="widget-coach-vouching-target">Coach (or tap one below)</label>
    <select class="form-select form-select-sm" id="widget-coach-vouching-target"></select>
  </div>
  <div class="col-sm-6">
    <label class="form-label small mb-0" for="widget-coach-vouching-depth">People you will ask in a row: <strong data-out="depth"></strong></label>
    <input type="range" class="form-range" id="widget-coach-vouching-depth" min="0" max="4" step="1" value="3">
  </div>
</div>
<div data-chart style="height:340px" role="img" aria-label="Network of coaches and how much each trusts the others"></div>
<div aria-live="polite">
  <p class="mb-2" data-out="verdict"></p>
  <ol class="small mb-0" data-out="chains"></ol>
</div>
<script>
document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('widget-coach-vouching');
  const out = (name) => root.querySelector(`[data-out="${name}"]`);
  const select = root.querySelector('#widget-coach-vouching-target');
  const depthInput = root.querySelector('#widget-coach-vouching-depth');
  const container = root.querySelector('[data-chart]');
  const percent = d3.format('.0%');

  let Petgraph;
  try {
    Petgraph = await PetgraphWasm.load();
  } catch (error) {
    console.error(error);
    out('verdict').textContent = 'This widget could not load its graph library.';
    return;
  }

  /* Array position doubles as the petgraph node index. */
  const people = [
    { name: 'You', x: 0, y: 150 },
    { name: 'Alvarez', x: 130, y: 40 },
    { name: 'Brandt', x: 130, y: 150 },
    { name: 'Chen', x: 130, y: 260 },
    { name: 'Dawson', x: 270, y: 0 },
    { name: 'Ellis', x: 270, y: 105 },
    { name: 'Fofana', x: 270, y: 200 },
    { name: 'Grant', x: 270, y: 300 },
    { name: 'Haruki', x: 410, y: 50 },
    { name: 'Ibarra', x: 410, y: 160 },
    { name: 'Jensen', x: 410, y: 270 },
    { name: 'Kowalski', x: 540, y: 110 },
    { name: 'Lund', x: 540, y: 230 }
  ];
  const trust = [
    [0, 1, 0.95], [0, 2, 0.8], [0, 3, 0.6],
    [1, 4, 0.9], [1, 5, 0.7], [2, 5, 0.9], [2, 6, 0.85], [3, 6, 0.5], [3, 7, 0.9],
    [4, 8, 0.8], [5, 8, 0.6], [5, 9, 0.75], [6, 9, 0.9], [7, 10, 0.4], [6, 10, 0.7],
    [8, 11, 0.9], [9, 11, 0.6], [11, 9, 0.5],
    [12, 10, 0.9], [12, 11, 0.9] /* Lund trusts others, but nobody vouches for Lund */
  ];
  const weightOf = new Map(trust.map(([a, b, w]) => [`${a}-${b}`, w]));
  const graph = Petgraph.Digraph.fromNodesAndEdges(
    new Float64Array(people.length),
    Uint32Array.from(trust, (e) => e[0]),
    Uint32Array.from(trust, (e) => e[1]),
    Float64Array.from(trust, (e) => e[2])
  );

  people.slice(1).forEach((p, i) => select.add(new Option(p.name, i + 1)));

  const cy = cytoscape({
    container,
    elements: [
      ...people.map((p, i) => ({ data: { id: `n${i}`, index: i, label: p.name }, position: { x: p.x, y: p.y } })),
      ...trust.map(([a, b, w]) => ({ data: { id: `e${a}-${b}`, source: `n${a}`, target: `n${b}`, label: percent(w) } }))
    ],
    layout: { name: 'preset', fit: false },
    userZoomingEnabled: false, userPanningEnabled: false, boxSelectionEnabled: false, autoungrabify: true
  });

  /* Scale the layout to the space available, and turn it on its side on narrow screens. */
  const place = () => {
    const narrow = container.clientWidth < 480;
    container.style.height = narrow ? '440px' : '340px';
    cy.resize();
    const fitX = d3.scaleLinear([0, narrow ? 300 : 540], [36, cy.width() - 36]);
    const fitY = d3.scaleLinear([0, narrow ? 540 : 300], [22, cy.height() - 40]);
    cy.batch(() => people.forEach((p, i) => cy.getElementById(`n${i}`).position({ x: fitX(narrow ? p.y : p.x), y: fitY(narrow ? p.x : p.y) })));
    cy.viewport({ zoom: 1, pan: { x: 0, y: 0 } });
  };
  const applyTheme = () => {
    const css = getComputedStyle(root);
    const ink = css.getPropertyValue('--bs-body-color').trim();
    const surface = css.getPropertyValue('--bs-body-bg').trim();
    const color1 = css.getPropertyValue('--widget-1').trim();
    const color2 = css.getPropertyValue('--widget-2').trim();
    const gray = css.getPropertyValue('--widget-gray').trim();
    cy.style([
      { selector: 'node', style: { width: 26, height: 26, 'background-color': gray, label: 'data(label)', color: ink, 'font-size': 14, 'text-valign': 'bottom', 'text-margin-y': 4, 'text-outline-width': 2, 'text-outline-color': surface } },
      { selector: '#n0', style: { shape: 'round-rectangle', 'background-color': ink } },
      { selector: 'edge', style: { width: 1.5, 'line-color': gray, 'target-arrow-color': gray, 'target-arrow-shape': 'triangle', 'curve-style': 'bezier', opacity: 0.35 } },
      { selector: 'edge.chain', style: { 'line-color': color1, 'target-arrow-color': color1, width: 2, opacity: 0.6 } },
      { selector: 'node.chain', style: { 'background-color': color1 } },
      { selector: 'edge.best', style: { width: 5, opacity: 1, label: 'data(label)', color: ink, 'font-size': 13, 'text-outline-width': 3, 'text-outline-color': surface } },
      { selector: 'node.target', style: { shape: 'diamond', width: 34, height: 34, 'background-color': color2 } }
    ]);
  };

  const update = () => {
    const target = +select.value;
    const depth = +depthInput.value;
    out('depth').textContent = depth === 0 ? 'nobody' : depth;
    const chains = graph.allSimplePaths(0, target, 0, depth).map((list) => {
      const nodes = Array.from(list.nodes);
      const steps = d3.pairs(nodes);
      return { nodes, steps, score: d3.reduce(steps, (total, [a, b]) => total * weightOf.get(`${a}-${b}`), 1) };
    }).sort((a, b) => d3.descending(a.score, b.score));

    cy.elements().removeClass('chain best target');
    chains.forEach((chain, rank) => {
      chain.steps.forEach(([a, b]) => cy.getElementById(`e${a}-${b}`).addClass(rank ? 'chain' : 'chain best'));
      chain.nodes.slice(1).forEach((n) => cy.getElementById(`n${n}`).addClass('chain'));
    });
    cy.getElementById(`n${target}`).addClass('target');

    const name = people[target].name;
    const verdict = out('verdict');
    if (chains.length) {
      const [best] = chains;
      verdict.innerHTML = best.nodes.length === 2
        ? `You already know ${name}, and trust them <strong>${percent(best.score)}</strong>.`
        : `Your strongest link to ${name} is worth <strong>${percent(best.score)}</strong> trust.`;
    } else {
      /* Every coach can be reached within 11 people, if they can be reached at all. */
      verdict.textContent = graph.hasPathConnecting(0, target)
        ? `Nobody that close to you can vouch for ${name}. Ask further out.`
        : `Nobody vouches for ${name}, however far you ask. You would have to build that trust yourself.`;
    }
    out('chains').replaceChildren(...chains.slice(0, 4).map((chain) => {
      const item = document.createElement('li');
      item.textContent = `${chain.nodes.map((n) => people[n].name).join(' → ')}: ${percent(chain.score)}`;
      return item;
    }));
  };

  cy.on('tap', 'node', (event) => {
    const index = event.target.data('index');
    if (index) { select.value = index; update(); }
  });
  select.addEventListener('change', update);
  depthInput.addEventListener('input', update);
  new ResizeObserver(place).observe(container);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-bs-theme'] });

  applyTheme();
  place();
  select.value = 11;
  update();
});
</script>
{% endraw %}
{% include components/widget-end.html %}

In 2003, Stanford researchers published <a href="https://nlp.stanford.edu/pubs/eigentrust.pdf">The EigenTrust Algorithm for Reputation Management in P2P Networks</a>, which serves to manage reputation of large numbers of interconnected people in large networks.  The algorithm was built for usage in a peer-to-peer network, meaning that trust is based on the trustworthiness/quality of the assets exchanged between two peers in the network.  In our case, these assets, would be seed times.  The EigenTrust algorithm implements this idea of transitive trust by by having each member of the network provide a list of members of the network they trust.  These members are given high trust scores from their peer which listed them as trustworthy, forming the local trustworthy community around each peer in the network.  The algorithm then calculates a value of trust between all members of the network based on those pre-trusted members and the concept of trust transitivity.

A trust network would be made up of coaches and meet directors. Meets are almost always organized by other coaches, meaning that coaches attend meets held/hosted by other coaches.  This makes the host/meet director a consumer of seed performances from the attending coaches, and the coaches registering for the meet producers of seed performances.  This makes the track & field coaching community both the consumers and producers of seed performances, effectively creating a system which, as each coach submits more and more seed performances to other coaches, will converge upon accurate trust scores for all coaches.  As in the case of autovalidation, this results in a feedback loop by rewarding honest behaviors and punishing dishonest behavior.

But, EigenTrust has a couple of key issues which stem from the high trust that is initially given to pre-trusted peers:

*  Trustworthiness can change over time, so a pre-trusted peer is not prerequisite for trustworthiness into the indefinite future.  Trust is dynamic and can change over time, so a trustworthy peer at one point may not be trustworthy later.  EigenTrust does not account for such changes over time, potentially jeopardizing the reliability of the network
*  Some peers in the network may be trustworthy and provide honest performance seeds but still be given low trust.  Members of the network may overlook honest contributes of reliable members.  While they may be able to recover in the form of other peers identifying them as trustworthy, the lack of recorded trust by the forgetful peer may prevent them from achieving a high overall level of trust in the network
*  A dishonest performance seed from a highly trustworthy peer may result in a collapse of trust in the network.  In such a case, the member's trustworthiness could collapse and result in a significant drop in trust of their honest peers and potentially across the entire network due to the effects of trust transitivity.

{% include components/widget.html name='eigentrust' title='Try it: break the trust network' %}
{% raw %}
<p class="card-text">Bigger means more trusted. Coaches rate the seeds they receive, and those ratings are combined using the EigenTrust calculation. The three diamonds are dishonest coaches who rate each other highly.</p>
<div class="d-flex flex-wrap gap-3 small mb-2">
  <div class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" id="widget-eigentrust-pretrusted" checked><label class="form-check-label" for="widget-eigentrust-pretrusted">Alvarez is pre-trusted</label></div>
  <div class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" id="widget-eigentrust-ring" checked><label class="form-check-label" for="widget-eigentrust-ring">Include the dishonest ring</label></div>
  <div class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" id="widget-eigentrust-corrupt"><label class="form-check-label" for="widget-eigentrust-corrupt">Alvarez starts vouching for the ring</label></div>
</div>
<div class="d-flex flex-wrap gap-2 align-items-end">
  <div><label class="form-label small mb-1" for="widget-eigentrust-coach">Coach (or tap one)</label><select class="form-select form-select-sm" id="widget-eigentrust-coach"></select></div>
  <button type="button" class="btn btn-sm btn-primary" data-action="submit-honest-seeds">Submit honest seeds</button>
  <button type="button" class="btn btn-sm btn-outline-primary" data-action="submit-inflated-seeds">Submit inflated seeds</button>
  <button type="button" class="btn btn-sm btn-outline-secondary" data-action="reset">Reset</button>
</div>
<div data-chart style="height:380px" role="img" aria-label="Network of coaches, sized by their trust score"></div>
<div aria-live="polite">
  <p class="mb-1">Trust held by the dishonest ring: <strong class="fs-5" data-out="ring"></strong></p>
  <p class="small text-body-secondary mb-0" data-out="message"></p>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-eigentrust');
  const out = (name) => root.querySelector(`[data-out="${name}"]`);
  const pretrusted = root.querySelector('#widget-eigentrust-pretrusted');
  const ringSwitch = root.querySelector('#widget-eigentrust-ring');
  const corrupt = root.querySelector('#widget-eigentrust-corrupt');
  const select = root.querySelector('#widget-eigentrust-coach');
  const container = root.querySelector('[data-chart]');
  const percent = d3.format('.0%');
  const PULL = 0.15; /* how strongly scores are pulled back to the pre-trusted coaches */

  const coaches = [
    { name: 'Alvarez', x: 150, y: 150 }, { name: 'Brandt', x: 40, y: 50 }, { name: 'Chen', x: 230, y: 20 },
    { name: 'Dawson', x: 0, y: 200 }, { name: 'Ellis', x: 110, y: 300 }, { name: 'Fofana', x: 300, y: 130 },
    { name: 'Grant', x: 260, y: 270 },
    { name: 'Xavier', x: 440, y: 60, ring: true }, { name: 'Yates', x: 540, y: 170, ring: true }, { name: 'Zeller', x: 430, y: 270, ring: true }
  ];
  /* [rater, rated, good seeds minus bad seeds] */
  const START = [
    [0, 1, 5], [0, 2, 4], [0, 3, 4], [0, 4, 3], [1, 0, 6], [1, 2, 3], [2, 0, 5], [2, 5, 4], [3, 0, 5], [3, 4, 3],
    [4, 0, 4], [4, 6, 4], [5, 2, 4], [5, 6, 3], [6, 4, 3], [6, 0, 4], [5, 0, 3], [0, 5, 3], [0, 6, 3],
    [6, 9, 1], /* one honest coach has been fooled once */
    [7, 8, 9], [8, 7, 9], [8, 9, 9], [9, 8, 9], [7, 9, 9], [9, 7, 9]
  ];
  const BRIBE = [[0, 7, 8], [0, 8, 8], [0, 9, 8]];
  let ratings;

  const active = () => coaches.map((c, i) => i).filter((i) => ringSwitch.checked || !coaches[i].ring);
  const currentRatings = () => {
    const members = new Set(active());
    return [...ratings, ...(corrupt.checked ? BRIBE : [])].filter(([a, b, score]) => score > 0 && members.has(a) && members.has(b));
  };

  /* EigenTrust: repeatedly pass each coach's trust along to the coaches they rate well,
     returning a fixed share to the pre-trusted coaches every time. */
  const eigenTrust = () => {
    const members = active();
    const base = coaches.map((c, i) => (pretrusted.checked ? +(i === 0) : members.includes(i) ? 1 / members.length : 0));
    const edges = currentRatings();
    const given = d3.rollup(edges, (e) => d3.sum(e, (d) => d[2]), (e) => e[0]);
    let scores = base.slice();
    for (let step = 0; step < 100; step += 1) {
      const next = base.map((b) => b * PULL);
      edges.forEach(([a, b, score]) => { next[b] += (1 - PULL) * scores[a] * score / given.get(a); });
      members.filter((i) => !given.has(i)).forEach((i) => base.forEach((b, j) => { next[j] += (1 - PULL) * scores[i] * b; }));
      scores = next;
    }
    return scores;
  };

  const cy = cytoscape({
    container,
    elements: coaches.map((c, i) => ({ data: { id: `n${i}`, index: i, label: c.name, size: 30 }, position: { x: c.x, y: c.y }, classes: c.ring ? 'ring' : '' })),
    layout: { name: 'preset', fit: false },
    userZoomingEnabled: false, userPanningEnabled: false, boxSelectionEnabled: false, autoungrabify: true
  });
  /* Scale the layout to the space available, and turn it on its side on narrow screens. */
  const place = () => {
    const narrow = container.clientWidth < 480;
    container.style.height = narrow ? '500px' : '380px';
    cy.resize();
    const fitX = d3.scaleLinear([0, narrow ? 300 : 540], [44, cy.width() - 44]);
    const fitY = d3.scaleLinear([0, narrow ? 540 : 300], [36, cy.height() - 58]);
    cy.batch(() => coaches.forEach((p, i) => cy.getElementById(`n${i}`).position({ x: fitX(narrow ? p.y : p.x), y: fitY(narrow ? p.x : p.y) })));
    cy.viewport({ zoom: 1, pan: { x: 0, y: 0 } });
  };
  const applyTheme = () => {
    const css = getComputedStyle(root);
    const ink = css.getPropertyValue('--bs-body-color').trim();
    const surface = css.getPropertyValue('--bs-body-bg').trim();
    const color1 = css.getPropertyValue('--widget-1').trim();
    const color2 = css.getPropertyValue('--widget-2').trim();
    const color3 = css.getPropertyValue('--widget-3').trim();
    const gray = css.getPropertyValue('--widget-gray').trim();
    const speed = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 400;
    cy.style([
      { selector: 'node', style: { width: 'data(size)', height: 'data(size)', 'background-color': color1, label: 'data(label)', color: ink, 'font-size': 14, 'text-wrap': 'wrap', 'text-valign': 'bottom', 'text-margin-y': 4, 'text-outline-width': 2, 'text-outline-color': surface, 'transition-property': 'width, height', 'transition-duration': speed } },
      { selector: 'node.ring', style: { shape: 'diamond', 'background-color': color2 } },
      { selector: 'node.pretrusted', style: { shape: 'hexagon', 'background-color': color3 } },
      { selector: 'node.chosen', style: { 'border-width': 4, 'border-color': ink } },
      { selector: 'edge', style: { width: 'data(width)', 'line-color': gray, 'target-arrow-color': gray, 'target-arrow-shape': 'triangle', 'curve-style': 'bezier', opacity: 0.5 } }
    ]);
  };

  const update = (message) => {
    const members = active();
    const scores = eigenTrust();
    cy.batch(() => {
      cy.edges().remove();
      cy.add(currentRatings().map(([a, b, score]) => ({ group: 'edges', data: { source: `n${a}`, target: `n${b}`, width: 0.75 + score * 0.35 } })));
      coaches.forEach((c, i) => {
        const node = cy.getElementById(`n${i}`);
        node.style('display', members.includes(i) ? 'element' : 'none');
        node.data({ size: 14 + 85 * Math.sqrt(scores[i]), label: `${c.name}\n${percent(scores[i])}` });
        node.toggleClass('pretrusted', i === 0 && pretrusted.checked);
        node.toggleClass('chosen', i === +select.value);
      });
    });
    out('ring').textContent = ringSwitch.checked ? percent(d3.sum(coaches, (c, i) => (c.ring ? scores[i] : 0))) : 'not in the network';
    if (message) out('message').textContent = message;
    corrupt.disabled = !ringSwitch.checked;
  };

  const fillSelect = () => {
    const keep = select.value;
    select.replaceChildren(...active().map((i) => new Option(coaches[i].name, i)));
    select.value = active().includes(+keep) && keep !== '' ? keep : 1;
  };
  const reset = () => {
    ratings = START.map((r) => r.slice());
    pretrusted.checked = true; ringSwitch.checked = true; corrupt.checked = false;
    fillSelect(); select.value = 1;
    update('Turn off “Alvarez is pre-trusted” to see what the ring can do when everyone starts equal.');
  };

  root.querySelectorAll('[data-action^="submit"]').forEach((button) => button.addEventListener('click', () => {
    const coach = +select.value;
    const change = button.dataset.action === 'submit-honest-seeds' ? 1 : -1;
    const raters = ratings.filter(([a, b]) => b === coach && active().includes(a));
    raters.forEach((r) => { r[2] = Math.max(-5, Math.min(12, r[2] + change)); });
    const name = coaches[coach].name;
    const before = cy.getElementById(`n${coach}`).data('label').split('\n')[1];
    update();
    const after = cy.getElementById(`n${coach}`).data('label').split('\n')[1];
    const allies = coaches[coach].ring && raters.some(([a]) => coaches[a].ring);
    out('message').textContent = `${name} sent ${change > 0 ? 'honest' : 'inflated'} seeds to every coach who already rates them. Trust: ${before} before, ${after} after.` +
      (allies ? ' (Here even the ring rates honestly.)' : '');
  }));
  pretrusted.addEventListener('change', () => update(pretrusted.checked
    ? 'Trust now flows out from Alvarez, so the ring only gets what honest coaches pass to it.'
    : 'Everyone starts equal. Trust that enters the ring mostly circles inside it, so it piles up there.'));
  ringSwitch.addEventListener('change', () => { if (!ringSwitch.checked) corrupt.checked = false; fillSelect(); update(ringSwitch.checked ? 'The ring is back.' : 'Only the honest coaches remain.'); });
  corrupt.addEventListener('change', () => update(corrupt.checked
    ? 'One trusted coach going bad is enough to carry the ring to the top.'
    : 'Alvarez has stopped vouching for the ring.'));
  select.addEventListener('change', () => update());
  cy.on('tap', 'node', (event) => { select.value = event.target.data('index'); update(); });
  root.querySelector('[data-action="reset"]').addEventListener('click', reset);
  new ResizeObserver(place).observe(container);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-bs-theme'] });

  applyTheme();
  reset();
  place();
});
</script>
{% endraw %}
{% include components/widget-end.html %}


These flaws resulted in the development of a many other systems for automated trust management, such as <a href="https://www.sciencedirect.com/science/article/pii/S1319157815000440">HonestPeer</a>  which manages for changing trust and the corruption of previously trusted entites, or the <a href="https://pdfs.semanticscholar.org/4a6f/6dc3ddda1b301a776d74883ba9bfc686ef2b.pdf">Trust Network Analysis with Subjective Logic (TNASL)</a> approach for managing multiple aspects of trustworthiness between entities.

It should also be noted that the EigenTrust, HonestPeer, and TNASL systems can be applied to other aspects of athletics by altering who the members of the network are, and what the assets being exchanged are.  For example, in a competition context the members of a network could be other athletes, and the assets they provide to other athletes is their performance in a shared competition at a athletics meet.  An athlete's performance can be judged by the other participants in their shared competition based on the legitimacy of their performance, such as fairness, lack of doping, etc . which will be reflected in other athlete's trust of them.  But as with performance seeds, we must consider that behavior can change over time, in that athletes currently distrusted may exhibit trustworthy behavior at a later point and that currently trustworthy peers may be come untrustworthy.  In this example, HonestPeer would account for changes in behavior in the form of updated trustworthiness scores, which would be important in a cheating/doping context. We can create similar applications for other aspects as well, such as sportsmanship, etc.  Statistical methods can also flag suspicious performances, as in the anomaly detection section of [Applications of Machine Learning for Running]({% link blog/_posts/2019-05-05-applications-machine-learning-racing.md %}#anomaly-detection).

{% include components/heading.html heading='Automated performance lists' level=2 %}

This solution is the most radical solution, but I believe the technology to implement it exists and has a relatively low barrier to entry for organizations with a large database of race results.  The performance list has been necessary since the inception of track & field races.  However, the technology exists now to determine what an athlete is capable of based on their past performances. 
 Typically athletes do not make unpredictable significant leaps in their performances, but make small incremental improvements.  In fact, as athletes become better their performances tend to improve by smaller and smaller increments.  This makes estimating (with reasonable accuracy) what the expected performance of an athlete should be possible.

Let's say that we are a meet director for a large college meet and we received entries for 87 male competitors in the pole vault.  We had access to this season's performances for these athletes we could average their performances to get their average performance this season.  Using the averages for each athlete we would have an unbiased view of their capabilities to use to create the most competitive flights.  In running events a lower time is better, so <code>higher_is_better</code> needs to be set to <code>False</code> for those.

{% highlight python linenos %}{% raw %}import csv


if __name__ == '__main__':
    file_name = 'performance.csv'
    higher_is_better = True  # False for running events, where a lower time is better
    with open(file_name, newline='') as input_file:
        data = list(csv.DictReader(input_file))
    athlete_lookup = dict()
    for performance in data:
        entity_id = performance['entity_id']
        performance['value'] = float(performance['value'])
        if entity_id not in athlete_lookup:
            athlete_lookup[entity_id] = dict(entity_id=entity_id, performances=[])
        if performance['value']:
            athlete_lookup[entity_id]['performances'].append(performance)

    athletes = []
    for performance_data in athlete_lookup.values():
        raw_performances = [performance['value'] for performance in performance_data['performances']]
        if raw_performances:
            average = sum(raw_performances) / len(raw_performances)
        else:
            average = None
        performance_data['average'] = average
        athletes.append(performance_data)

    def seed_order(athlete):
        # Weakest first. Athletes without a mark go in the first (weakest) heat
        if athlete['average'] is None:
            return float('-inf')
        return athlete['average'] if higher_is_better else -athlete['average']

    heat_size = 10
    athletes = sorted(athletes, key=seed_order)
    heats = [athletes[i:i + heat_size] for i in range(0, len(athletes), heat_size)]

    for heat_index, heat in enumerate(heats):
        print('\nHeat #%s' % (heat_index + 1))
        for athlete_index, athlete in enumerate(heat[::-1]):
            print('Seed #%s: %s' % (athlete_index + 1, athlete['average'])){% endraw %}{% endhighlight %}

This solution works.  But athletes usually improve throughout the season, or they get injured and their performances get worse.  Either way, the more recent performances of an athlete are more indicative of their future performance, so we need a measure which gives higher weight to more recent performances.  In this case we will use an <a href="https://en.wikipedia.org/wiki/Moving_average#Exponential_moving_average">exponential moving average (EMA)</a>


{% highlight python linenos %}{% raw %}import csv
import math


def exponential_moving_average(iterable, **kwargs):
    iterable_size = len(iterable)
    alpha = kwargs.get('alpha', 2.0 / (iterable_size + 1))
    numerator = 0
    denominator = 0
    base_factor = 1 - alpha
    for i in range(iterable_size):
        if not i:
            numerator = iterable[i]
            denominator = 1.0
            continue
        factor = math.pow(base_factor, i)
        numerator += factor * iterable[i]
        denominator += factor
    return numerator / denominator


if __name__ == '__main__':
    file_name = 'performance.csv'
    higher_is_better = True  # False for running events, where a lower time is better
    with open(file_name, newline='') as input_file:
        data = list(csv.DictReader(input_file))
    athlete_lookup = dict()
    for performance in data:
        entity_id = performance['entity_id']
        performance['value'] = float(performance['value'])
        if entity_id not in athlete_lookup:
            athlete_lookup[entity_id] = dict(entity_id=entity_id, performances=[])
        if performance['value']:
            athlete_lookup[entity_id]['performances'].append(performance)

    athletes = []
    for performance_data in athlete_lookup.values():
        # The file lists performances oldest to newest, the average needs newest first
        raw_performances = [performance['value'] for performance in performance_data['performances'][::-1]]
        if raw_performances:
            ema = exponential_moving_average(raw_performances, alpha=0.5)
        else:
            ema = None
        performance_data['ema'] = ema
        athletes.append(performance_data)

    def seed_order(athlete):
        # Weakest first. Athletes without a mark go in the first (weakest) heat
        if athlete['ema'] is None:
            return float('-inf')
        return athlete['ema'] if higher_is_better else -athlete['ema']

    heat_size = 10
    athletes = sorted(athletes, key=seed_order)
    heats = [athletes[i:i + heat_size] for i in range(0, len(athletes), heat_size)]

    for heat_index, heat in enumerate(heats):
        print('\nHeat #%s' % (heat_index + 1))
        for athlete_index, athlete in enumerate(heat[::-1]):
            print('Seed #%s: %s' % (athlete_index + 1, athlete['ema'])){% endraw %}{% endhighlight %}

This is much better.  This approach gives the most recent performance of an athlete twice weight as their second most recent performance, and 4 times as much weight as their third most recent performance and so on.  The weight that is given to each performance is configurable using the <code>alpha</code> keyword argument in <code>exponential_moving_average</code>.  But we have one more issue:  What if they only started pole vaulting very recently?
 What if their second most recent performance was months ago at the beginning of the season?  The exponential moving average would still give it a fairly high weight.  An even better measure of the athlete's ability would be an exponential moving average that would take into account the time differences between performances.

This changes what <code>alpha</code> means.  In the previous script it was applied once per performance, but here it is applied once per day, so it needs to be much smaller.  With weekly meets, an <code>alpha</code> of 0.5 would give the latest performance over 99% of the weight and all but ignore the rest of the season.  An <code>alpha</code> of 0.03 gives the last five weekly performances roughly 31%, 24%, 19%, 15%, and 12% of the weight.  I also use an exponential moving average for trend analysis in [High Level Analysis of Race Results]({% link blog/_posts/2018-04-07-analysis-race-results.md %}#time-series-analysis).

{% highlight python linenos %}{% raw %}import csv
import datetime
import math


def time_series_exponential_moving_average(iterable, **kwargs):
    iterable_size = len(iterable)
    # alpha is applied per day, not per performance, so it needs to be small
    alpha = kwargs.get('alpha', 0.03)
    numerator = 0
    denominator = 0
    base_factor = 1.0 - alpha
    for i in range(iterable_size):
        date, value = iterable[i]
        if not i:
            numerator = value
            denominator = 1.0
            previous_date = date
            time_difference = 0.0
            continue
        time_difference = time_difference + (previous_date - date).days + kwargs.get('normalization', 1.0)
        factor = math.pow(base_factor, time_difference)
        numerator += factor * value
        denominator += factor
        previous_date = date
    return numerator / denominator


if __name__ == '__main__':
    file_name = 'performance.csv'
    higher_is_better = True  # False for running events, where a lower time is better
    with open(file_name, newline='') as input_file:
        data = list(csv.DictReader(input_file))
    athlete_lookup = dict()
    for performance in data:
        entity_id = performance['entity_id']
        performance['date'] = datetime.datetime.strptime(performance['date'], '%Y-%m-%d')
        performance['value'] = float(performance['value'])
        if entity_id not in athlete_lookup:
            athlete_lookup[entity_id] = dict(entity_id=entity_id, performances=[])
        if performance['value']:
            athlete_lookup[entity_id]['performances'].append(performance)

    athletes = []
    for performance_data in athlete_lookup.values():
        # The file lists performances oldest to newest, the average needs newest first
        dated_performances = [(performance['date'], performance['value']) for performance in performance_data['performances'][::-1]]
        if dated_performances:
            ts_ema = time_series_exponential_moving_average(dated_performances, alpha=0.03)
        else:
            ts_ema = None
        performance_data['ts_ema'] = ts_ema
        athletes.append(performance_data)

    def seed_order(athlete):
        # Weakest first. Athletes without a mark go in the first (weakest) heat
        if athlete['ts_ema'] is None:
            return float('-inf')
        return athlete['ts_ema'] if higher_is_better else -athlete['ts_ema']

    heat_size = 10
    athletes = sorted(athletes, key=seed_order)
    heats = [athletes[i:i + heat_size] for i in range(0, len(athletes), heat_size)]

    for heat_index, heat in enumerate(heats):
        print('\nHeat #%s' % (heat_index + 1))
        for athlete_index, athlete in enumerate(heat[::-1]):
            print('Seed #%s: %s' % (athlete_index + 1, athlete['ts_ema'])){% endraw %}{% endhighlight %}

{% include components/widget.html name='season-weights' title='Try it: weight a season' %}
{% raw %}
<p class="card-text">One vaulter's season. Drag a mark up or down to change the height, or sideways to change the date (arrow keys work too). The bars show how much each mark counts towards each estimate.</p>
<div class="row g-3 mb-2">
  <div class="col-sm-6">
    <label class="form-label small mb-0" for="widget-season-weights-ema">EMA alpha, per meet: <strong data-out="alpha-ema"></strong></label>
    <input type="range" class="form-range" id="widget-season-weights-ema" min="0.05" max="0.95" step="0.05" value="0.5">
  </div>
  <div class="col-sm-6">
    <label class="form-label small mb-0" for="widget-season-weights-time">Time-aware alpha, per day: <strong data-out="alpha-time"></strong></label>
    <input type="range" class="form-range" id="widget-season-weights-time" min="0.01" max="0.5" step="0.01" value="0.03">
  </div>
</div>
<div data-chart></div>
<div class="d-flex justify-content-between align-items-center">
  <span class="small text-body-secondary" data-out="detail" aria-live="polite"></span>
  <button type="button" class="btn btn-sm btn-outline-secondary" data-action="reset">Reset</button>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-season-weights');
  const out = (name) => root.querySelector(`[data-out="${name}"]`);
  const chart = root.querySelector('[data-chart]');
  const emaInput = root.querySelector('#widget-season-weights-ema');
  const timeInput = root.querySelector('#widget-season-weights-time');
  const MIN_GAP = 6;
  const START = [['2021-01-09', 4.45], ['2021-01-23', 4.55], ['2021-01-30', 4.60], ['2021-04-10', 4.95], ['2021-04-17', 5.00]];
  const seasonStart = new Date(2021, 0, 1);
  const formatDate = d3.timeFormat('%b %-d');
  const dateOf = (day) => d3.timeDay.offset(seasonStart, day);
  let marks;

  /* The same three weightings as the scripts above. Marks are ordered oldest to newest. */
  const plain = () => marks.map(() => 1);
  const ema = (alpha) => marks.map((m, i) => (1 - alpha) ** (marks.length - 1 - i));
  const timeAware = (alpha, normalization = 1) => {
    const newest = marks[marks.length - 1].day;
    return marks.map((m, i) => (1 - alpha) ** (newest - m.day + normalization * (marks.length - 1 - i)));
  };
  const estimate = (label, color, dash, raw) => {
    const total = d3.sum(raw);
    const shares = raw.map((w) => w / total);
    return { label, color, dash, shares, value: d3.sum(marks, (m, i) => m.height * shares[i]) };
  };

  const margin = { top: 12, right: 122, bottom: 24, left: 40 };
  const plotHeight = 210;
  const rowsTop = margin.top + plotHeight + 34;
  const svg = d3.select(chart).append('svg').attr('width', '100%')
    .attr('role', 'group').attr('aria-label', 'Season marks, three estimates of ability, and the weight of each mark');
  const grid = svg.append('g').attr('color', 'var(--bs-secondary-color)');
  const lines = svg.append('g');
  const rows = svg.append('g');
  const dots = svg.append('g');
  const weightsTitle = svg.append('text').attr('font-size', 12).attr('fill', 'var(--bs-secondary-color)').attr('x', 0).attr('y', rowsTop - 10).text('Share of the estimate, %');
  const axis = svg.append('g').attr('color', 'var(--bs-secondary-color)');
  const y = d3.scaleLinear().domain([4.2, 5.4]).range([margin.top + plotHeight, margin.top]);
  const x = d3.scaleLinear().domain([0, 120]);
  let width = 0;

  const describe = (m) => { out('detail').textContent = `${formatDate(dateOf(m.day))}: ${m.height.toFixed(2)}m`; };
  const move = (m, day, markHeight) => {
    const i = marks.indexOf(m);
    const low = i ? marks[i - 1].day + MIN_GAP : 0;
    const high = i < marks.length - 1 ? marks[i + 1].day - MIN_GAP : 120;
    m.day = Math.max(low, Math.min(high, Math.round(day)));
    m.height = Math.max(4.2, Math.min(5.4, Math.round(markHeight * 20) / 20));
    describe(m);
    draw();
  };

  const draw = () => {
    const narrow = width < 480;
    margin.right = narrow ? 8 : 122;
    /* Narrow screens have no room beside the plot, so each name goes above its bars instead. */
    const rowHeight = narrow ? 66 : 54;
    svg.attr('height', rowsTop + rowHeight * 3 + margin.bottom);
    x.range([margin.left + 12, width - margin.right - 10]);
    const alphaEma = +emaInput.value;
    const alphaTime = +timeInput.value;
    out('alpha-ema').textContent = alphaEma.toFixed(2);
    out('alpha-time').textContent = alphaTime.toFixed(2);
    const estimates = [
      estimate('Average', 'var(--widget-3)', '2 4', plain()),
      estimate('EMA', 'var(--widget-2)', '8 4', ema(alphaEma)),
      estimate('Time-aware', 'var(--widget-1)', null, timeAware(alphaTime))
    ];

    grid.attr('transform', `translate(${margin.left},0)`).call(d3.axisLeft(y).ticks(6).tickFormat((d) => `${d.toFixed(1)}m`).tickSize(-(width - margin.left - margin.right)))
      .call((g) => g.select('.domain').remove()).call((g) => g.selectAll('line').attr('stroke', 'var(--bs-border-color)')).style('font-size', '12px');
    axis.attr('transform', `translate(0,${rowsTop + rowHeight * 3 + 2})`)
      .call(d3.axisBottom(x).tickValues(d3.timeMonths(seasonStart, dateOf(120)).map((d) => d3.timeDay.count(seasonStart, d))).tickFormat((d) => d3.timeFormat('%b')(dateOf(d)))).style('font-size', '12px');

    /* Push the end labels apart so close estimates stay readable. */
    const placed = d3.sort(estimates, (e) => y(e.value));
    placed.forEach((e, i) => { e.labelY = Math.max(y(e.value), i ? placed[i - 1].labelY + 17 : margin.top + 6); });
    const overflow = placed[2].labelY - (margin.top + plotHeight);
    if (overflow > 0) placed.forEach((e) => { e.labelY -= overflow; });

    const line = lines.selectAll('g').data(estimates).join((enter) => {
      const g = enter.append('g');
      g.append('line').attr('stroke-width', 2);
      g.append('text').attr('font-size', 12).attr('fill', 'var(--bs-body-color)').attr('dy', '0.35em');
      return g;
    });
    line.select('line').attr('x1', margin.left).attr('x2', width - margin.right).attr('y1', (e) => y(e.value)).attr('y2', (e) => y(e.value))
      .attr('stroke', (e) => e.color).attr('stroke-dasharray', (e) => e.dash);
    line.select('text').attr('x', width - margin.right + 6).attr('y', (e) => e.labelY).text((e) => (narrow ? '' : `${e.label} ${e.value.toFixed(2)}m`));

    const barHeight = d3.scaleLinear().domain([0, d3.max(estimates, (e) => d3.max(e.shares))]).range([0, 32]);
    const row = rows.selectAll('g.weights-row').data(estimates).join((enter) => {
      const g = enter.append('g').attr('class', 'weights-row');
      g.append('line').attr('stroke', 'var(--bs-border-color)');
      g.append('text').attr('class', 'name').attr('font-size', 12).attr('fill', 'var(--bs-body-color)');
      return g;
    }).attr('transform', (e, i) => `translate(0,${rowsTop + rowHeight * (i + 1)})`);
    row.select('line').attr('x1', margin.left).attr('x2', width - margin.right);
    row.select('text.name').attr('x', narrow ? 0 : width - margin.right + 6).attr('y', narrow ? -50 : -2).text((e) => (narrow ? `${e.label}: ${e.value.toFixed(2)}m` : e.label));
    const barWidth = Math.min(16, x(MIN_GAP) - x(0) - 2);
    row.selectAll('rect').data((e) => e.shares.map((share) => ({ share, color: e.color }))).join('rect')
      .attr('x', (d, i) => x(marks[i].day) - barWidth / 2).attr('width', barWidth).attr('rx', 2)
      .attr('y', (d) => -barHeight(d.share)).attr('height', (d) => barHeight(d.share)).attr('fill', (d) => d.color);
    row.selectAll('text.share').data((e) => e.shares).join('text').attr('class', 'share').attr('text-anchor', 'middle')
      .attr('font-size', narrow ? 10 : 11).attr('fill', 'var(--bs-body-color)')
      .attr('x', (d, i) => x(marks[i].day)).attr('y', (d) => -barHeight(d) - 3).text((d) => (d < 0.005 ? '<1' : Math.round(d * 100)));

    const dot = dots.selectAll('g').data(marks).join((enter) => {
      const g = enter.append('g').attr('tabindex', 0).attr('role', 'button').style('cursor', 'grab').style('touch-action', 'none');
      g.append('circle').attr('r', 18).attr('fill', 'transparent');
      g.append('circle').attr('r', 7).attr('fill', 'var(--bs-body-color)').attr('stroke', 'var(--bs-body-bg)').attr('stroke-width', 2);
      g.on('pointerenter focus', (event, m) => describe(m));
      g.on('keydown', (event, m) => {
        const step = { ArrowUp: [0, 0.05], ArrowDown: [0, -0.05], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key];
        if (!step) return;
        event.preventDefault();
        move(m, m.day + step[0], m.height + step[1]);
      });
      g.call(d3.drag().container(svg.node()).subject((event, m) => ({ x: x(m.day), y: y(m.height) }))
        .on('drag', (event, m) => move(m, x.invert(event.x), y.invert(event.y))));
      return g;
    });
    dot.attr('transform', (m) => `translate(${x(m.day)},${y(m.height)})`)
      .attr('aria-label', (m) => `${formatDate(dateOf(m.day))}, ${m.height.toFixed(2)} metres. Use arrow keys to move.`);
  };

  const reset = () => {
    marks = START.map(([date, markHeight]) => ({ day: d3.timeDay.count(seasonStart, d3.timeParse('%Y-%m-%d')(date)), height: markHeight }));
    emaInput.value = 0.5; timeInput.value = 0.03;
    out('detail').textContent = '';
    if (width) draw();
  };
  emaInput.addEventListener('input', draw);
  timeInput.addEventListener('input', draw);
  root.querySelector('[data-action="reset"]').addEventListener('click', reset);
  reset();
  new ResizeObserver(() => {
    if (chart.clientWidth && chart.clientWidth !== width) { width = chart.clientWidth; draw(); }
  }).observe(chart);
});
</script>
{% endraw %}
{% include components/widget-end.html %}

Now we have a more optimal solution to our problem of generating an accurate measure of athlete capability at a given time.  Computing each of these averages takes linear time, and sorting the athletes adds little to that, so it should be scale-able to hundreds of thousands of athletes.  We could create a more detailed measure using exponential moving standard deviation, but I believe we have adequately shown that we can use moving averages to get a fairly accurate measure for seeding heats/flights.  This concept can be expanded upon by taking into account the specific attributes of a given competitions, such as topography, terrain, and the weather forecast for the given competition.  For metrics that account for course difficulty and weather, see [Data-driven Track & Field/Cross Country]({% link blog/_posts/2021-02-05-data-driven-track-field.md %}).

This solution would eliminate the practice of seed submission entirely, and could potentially result in an unbiased, transparent, and audit-able method for creating performance lists and heat/flight assignments. For the same kind of pace estimation during a live race, see my [Epochron stopwatch]({% link project/_posts/2026-08-11-epochron-stopwatch.md %}).

{% include components/widget.html name='flight-seeding' title='Try it: seed 87 pole vaulters' %}
{% raw %}
<p class="card-text">87 simulated vaulters, split into flights of ten the way the scripts do it, weakest flight first. Switch methods to see who moves compared with a plain average.</p>
<div class="btn-group btn-group-sm mb-2" role="group" aria-label="Seeding method">
  <input type="radio" class="btn-check" name="widget-flight-seeding-method" id="widget-flight-seeding-average" value="average" checked autocomplete="off"><label class="btn btn-outline-primary" for="widget-flight-seeding-average">Average</label>
  <input type="radio" class="btn-check" name="widget-flight-seeding-method" id="widget-flight-seeding-ema" value="ema" autocomplete="off"><label class="btn btn-outline-primary" for="widget-flight-seeding-ema">EMA</label>
  <input type="radio" class="btn-check" name="widget-flight-seeding-method" id="widget-flight-seeding-time" value="time" autocomplete="off"><label class="btn btn-outline-primary" for="widget-flight-seeding-time">Time-aware EMA</label>
</div>
<p class="mb-1" data-out="summary" aria-live="polite"></p>
<div class="d-flex flex-wrap gap-3 small mb-1">
  <span><svg width="12" height="12" aria-hidden="true"><path d="M6 1L11 11H1Z" fill="var(--widget-1)"></path></svg> Moved to a stronger flight</span>
  <span><svg width="12" height="12" aria-hidden="true"><path d="M6 11L11 1H1Z" fill="var(--widget-2)"></path></svg> Moved to a weaker flight</span>
  <span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="var(--widget-gray)"></circle></svg> Same flight</span>
</div>
<div data-chart></div>
<p class="small text-body-secondary mb-0" data-out="detail">Hover over or tap a vaulter to see their season.</p>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-flight-seeding');
  const out = (name) => root.querySelector(`[data-out="${name}"]`);
  const chart = root.querySelector('[data-chart]');
  const FLIGHT_SIZE = 10;
  const NAMES = { average: 'the plain average', ema: 'the EMA', time: 'the time-aware EMA' };

  /* Simulated seasons: some vaulters improve, some come back weaker after a layoff, most hold steady. */
  const random = d3.randomLcg(0.87);
  const normal = d3.randomNormal.source(random);
  const vaulters = d3.range(87).map((id) => {
    const kind = random();
    const start = normal(4.5, 0.25)();
    const count = 3 + Math.floor(random() * 5);
    const layoff = kind > 0.85 ? Math.ceil(count / 2) : -1;
    const weekly = kind < 0.4 ? 0.02 + random() * 0.05 : 0;
    let day = 0;
    const marks = d3.range(count).map((i) => {
      if (i) day += i === layoff ? 56 : 7 * (1 + Math.floor(random() * 2));
      const ability = start + weekly * (day / 7) - (layoff > 0 && i >= layoff ? 0.25 : 0);
      return { day, height: Math.round((ability + normal(0, 0.05)()) * 20) / 20 };
    });
    return { id, marks };
  });

  const weighted = (marks, weightOf) => {
    const newestFirst = marks.slice().reverse();
    const weights = newestFirst.map((m, i) => weightOf(newestFirst[0].day - m.day, i));
    return d3.sum(newestFirst, (m, i) => m.height * weights[i]) / d3.sum(weights);
  };
  const METHODS = {
    average: (marks) => weighted(marks, () => 1),
    ema: (marks) => weighted(marks, (days, i) => 0.5 ** i),
    time: (marks) => weighted(marks, (days, i) => 0.97 ** (days + i))
  };
  vaulters.forEach((v) => { v.estimates = {}; v.flights = {}; v.seeds = {}; });
  Object.entries(METHODS).forEach(([method, score]) => {
    vaulters.forEach((v) => { v.estimates[method] = score(v.marks); });
    const flights = d3.groups(d3.sort(vaulters, (v) => v.estimates[method]).map((v, i) => [v, i]), ([, i]) => Math.floor(i / FLIGHT_SIZE));
    flights.forEach(([flight, entries]) => entries.reverse().forEach(([v], seed) => { v.flights[method] = flight; v.seeds[method] = seed; }));
  });

  const flightCount = Math.ceil(vaulters.length / FLIGHT_SIZE);
  const height = 330;
  const svg = d3.select(chart).append('svg').attr('width', '100%').attr('height', height).attr('role', 'img').attr('aria-label', 'Vaulters arranged in nine flights by seed');
  const heads = svg.append('g');
  const dots = svg.append('g');
  const caption = svg.append('text').attr('font-size', 12).attr('fill', 'var(--bs-secondary-color)').attr('text-anchor', 'middle').attr('y', height - 4).text('Flight, weakest to strongest (top seed at the top)');
  const y = d3.scaleLinear().domain([0, FLIGHT_SIZE - 1]).range([14, height - 56]);
  let width = 0;

  const draw = (animate) => {
    const method = root.querySelector('input[name="widget-flight-seeding-method"]:checked').value;
    const calm = !animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const x = d3.scaleBand().domain(d3.range(flightCount)).range([0, width]).paddingInner(0.15);
    const change = (v) => Math.sign(v.flights[method] - v.flights.average);
    heads.selectAll('rect').data(d3.range(flightCount)).join('rect').attr('x', (f) => x(f)).attr('y', 0).attr('width', x.bandwidth()).attr('height', height - 40).attr('rx', 4).attr('fill', 'var(--bs-tertiary-bg)');
    heads.selectAll('text').data(d3.range(flightCount)).join('text').attr('x', (f) => x(f) + x.bandwidth() / 2).attr('y', height - 24).attr('text-anchor', 'middle').attr('font-size', 12).attr('fill', 'var(--bs-body-color)').text((f) => f + 1);
    caption.attr('x', width / 2);

    const shape = d3.symbol().size(200).type((v) => (change(v) ? d3.symbolTriangle : d3.symbolCircle));
    const vaulter = dots.selectAll('g').data(vaulters, (v) => v.id).join((enter) => {
      const g = enter.append('g').on('pointerenter click', (event, v) => {
        const now = root.querySelector('input[name="widget-flight-seeding-method"]:checked').value;
        out('detail').textContent = `Vaulter ${v.id + 1}: ${v.marks.map((m) => `${m.height.toFixed(2)}m (week ${m.day / 7 + 1})`).join(', ')}. ` +
          `Estimate ${v.estimates[now].toFixed(2)}m, flight ${v.flights[now] + 1}` + (v.flights[now] === v.flights.average ? '.' : `; flight ${v.flights.average + 1} by plain average.`);
      });
      g.append('rect').attr('x', -14).attr('y', -14).attr('width', 28).attr('height', 28).attr('fill', 'transparent');
      g.append('path');
      return g;
    });
    vaulter.select('path').attr('d', shape).attr('transform', (v) => (change(v) < 0 ? 'rotate(180)' : null))
      .attr('fill', (v) => (change(v) > 0 ? 'var(--widget-1)' : change(v) < 0 ? 'var(--widget-2)' : 'var(--widget-gray)'));
    vaulter.transition().duration(calm ? 0 : 700).attr('transform', (v) => `translate(${x(v.flights[method]) + x.bandwidth() / 2},${y(v.seeds[method])})`);

    const moved = vaulters.filter(change).length;
    out('summary').innerHTML = method === 'average'
      ? 'Seeded by <strong>the plain average</strong>. This is the baseline.'
      : `Seeded by ${NAMES[method]}, <strong>${moved} of ${vaulters.length}</strong> vaulters land in a different flight.`;
  };

  root.querySelectorAll('input[name="widget-flight-seeding-method"]').forEach((input) => input.addEventListener('change', () => draw(true)));
  new ResizeObserver(() => {
    if (chart.clientWidth && chart.clientWidth !== width) { width = chart.clientWidth; draw(false); }
  }).observe(chart);
});
</script>
{% endraw %}
{% include components/widget-end.html %}

But, it does come with a different set of potential issues.

*  If such a measure were used, it would still not address how to seed athletes that are new to the sport.  Meet directors would still need to rely on seed times from coaches to determine how these newcomers should be seeded in their heats/flights.
*  Implementation would require skilled mathematicians/statisticians, and software developers to implement the automated feedback system for determining how to change the prediction calculations based on the results of each competition.  As the system is in-place over time, the predictions would likely improve, and could yield information regarding athletes, competitions, and courses.
*  This system would cost money to calculate/predict the seed times for each competition.


{% include components/heading.html heading='Holding a new system accountable' level=2 %}

While the methods we discussed hold promise, we still need the capability of quantitatively evaluating the precision/accuracy of our performance lists.  Since the performance list is intended to estimate the performances of the respective athletes in the competition, we can use the actual performances from the competitions to evaluate the accuracy/precision of the generated performance lists.

If the automated trust management approach is used, the trust of the submitter of a performance can be updated according to the accuracy of the submitted performance.  For example, If Jane Doe were to submit the seed time for Jill Doe in the 1600m at 4:02.00, but she only ran 4:24 (my PR), then the trust for Jane Doe would decrease according to the magnitude of the inaccuracy of the seed.

If using the auto-generated approach, the model/equation used to estimate the performance for that individual would be updated.  In the case of distance running, specifically the Riegel model (which I implemented in [FitnessJS]({% link project/_posts/2021-06-21-fitnessjs.md %})), the exponent coefficient could be adjusted based on the magnitude of the inaccuracy of the current coefficient used for Jill.  I use the Riegel model to project race outcomes in [High Level Analysis of Race Results]({% link blog/_posts/2018-04-07-analysis-race-results.md %}#athletes).

{% include components/widget.html name='performance-list-score' title='Try it: score the performance list' %}
{% raw %}
<p class="card-text">30 simulated vaulters, many of them improving, and some coaches who inflate. Run the meet, then pick a method to compare its predictions with what happened. Dots on the diagonal were predicted exactly.</p>
<button type="button" class="btn btn-sm btn-primary mb-3" data-action="run">Run another meet</button>
<div class="row g-3">
  <div class="col-md-6"><div data-chart></div></div>
  <div class="col-md-6">
    <table class="table table-sm align-middle small mb-2">
      <thead><tr><th scope="col">Method</th><th scope="col" class="text-end">Average miss</th><th scope="col" class="text-end">Order match</th></tr></thead>
      <tbody data-out="table" aria-live="polite"></tbody>
    </table>
    <p class="small text-body-secondary mb-2">Order match is the Spearman rank correlation: 1 means the list had everyone in exactly the right order.</p>
    <p class="small mb-0" data-out="detail">Hover over or tap a dot for that vaulter.</p>
  </div>
</div>
<p class="small text-body-secondary mt-3 mb-0">These athletes are simulated, so this shows how the scoring works, not which method would win on real results.</p>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-performance-list-score');
  const out = (name) => root.querySelector(`[data-out="${name}"]`);
  const chart = root.querySelector('[data-chart]');
  const random = d3.randomLcg(0.1600);
  const normal = d3.randomNormal.source(random);

  const weighted = (marks, weightOf) => {
    const newestFirst = marks.slice().reverse();
    const weights = newestFirst.map((m, i) => weightOf(newestFirst[0].day - m.day, i));
    return d3.sum(newestFirst, (m, i) => m.height * weights[i]) / d3.sum(weights);
  };
  const vaulters = d3.range(30).map((id) => {
    const start = normal(4.5, 0.25)();
    const weekly = random() < 0.6 ? 0.02 + random() * 0.04 : 0;
    const marks = d3.range(6).map((i) => ({ day: i * 7, height: start + weekly * i + normal(0, 0.06)() }));
    const inflated = random() < 0.4 ? 0.15 + random() * 0.35 : 0;
    return {
      id,
      ability: start + weekly * 6,
      inflated,
      predictions: {
        submitted: d3.max(marks, (m) => m.height) + inflated,
        average: weighted(marks, () => 1),
        ema: weighted(marks, (days, i) => 0.5 ** i),
        time: weighted(marks, (days, i) => 0.97 ** (days + i))
      }
    };
  });
  const METHODS = [['submitted', 'Submitted by coaches'], ['average', 'Average'], ['ema', 'EMA'], ['time', 'Time-aware EMA']];
  let method = 'submitted';

  /* Spearman: the ordinary correlation of the two sets of ranks. */
  const correlation = (a, b) => {
    const [meanA, meanB] = [d3.mean(a), d3.mean(b)];
    return d3.sum(a, (v, i) => (v - meanA) * (b[i] - meanB)) / Math.sqrt(d3.sum(a, (v) => (v - meanA) ** 2) * d3.sum(b, (v) => (v - meanB) ** 2));
  };
  const spearman = (a, b) => correlation(d3.rank(a), d3.rank(b));

  const size = { height: 300, top: 8, right: 10, bottom: 38, left: 52 };
  const svg = d3.select(chart).append('svg').attr('width', '100%').attr('height', size.height).attr('role', 'img').attr('aria-label', 'Predicted height against actual height');
  const xAxis = svg.append('g').attr('color', 'var(--bs-secondary-color)');
  const yAxis = svg.append('g').attr('color', 'var(--bs-secondary-color)');
  const diagonal = svg.append('line').attr('stroke', 'var(--bs-secondary-color)').attr('stroke-dasharray', '4 4');
  const dots = svg.append('g');
  const label = (text) => svg.append('text').attr('font-size', 12).attr('fill', 'var(--bs-secondary-color)').attr('text-anchor', 'middle').text(text);
  const xLabel = label('Predicted height');
  const yLabel = label('Actual height');
  const domain = [3.7, 5.7];
  let width = 0;

  const drawTable = () => {
    const actual = vaulters.map((v) => v.actual);
    d3.select(out('table')).selectAll('tr').data(METHODS).join((enter) => {
      const row = enter.append('tr');
      const cell = row.append('td').append('div').attr('class', 'form-check mb-0');
      cell.append('input').attr('class', 'form-check-input').attr('type', 'radio').attr('value', ([key]) => key).attr('name', 'widget-performance-list-score-method').attr('id', ([key]) => `widget-performance-list-score-${key}`)
        .property('checked', ([key]) => key === method).on('change', (event, [key]) => { method = key; draw(true); });
      cell.append('label').attr('class', 'form-check-label').attr('for', ([key]) => `widget-performance-list-score-${key}`).text(([, name]) => name);
      row.append('td').attr('class', 'text-end miss');
      row.append('td').attr('class', 'text-end match');
      return row;
    }).each(function ([key]) {
      const predicted = vaulters.map((v) => v.predictions[key]);
      d3.select(this).select('.miss').text(`${(100 * d3.mean(predicted, (p, i) => Math.abs(p - actual[i]))).toFixed(1)}cm`);
      d3.select(this).select('.match').text(spearman(predicted, actual).toFixed(2));
    });
  };

  const draw = (animate) => {
    const calm = !animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const x = d3.scaleLinear(domain, [size.left, width - size.right]);
    const y = d3.scaleLinear(domain, [size.height - size.bottom, size.top]);
    const metres = (d) => `${d.toFixed(1)}m`;
    xAxis.attr('transform', `translate(0,${size.height - size.bottom})`).call(d3.axisBottom(x).ticks(4).tickFormat(metres)).style('font-size', '12px');
    yAxis.attr('transform', `translate(${size.left},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(metres)).style('font-size', '12px');
    diagonal.attr('x1', x(domain[0])).attr('y1', y(domain[0])).attr('x2', x(domain[1])).attr('y2', y(domain[1]));
    xLabel.attr('x', (size.left + width - size.right) / 2).attr('y', size.height - 4);
    yLabel.attr('transform', `translate(11,${(size.height - size.bottom) / 2}) rotate(-90)`);
    dots.selectAll('circle').data(vaulters, (v) => v.id).join((enter) => enter.append('circle').attr('r', 6).attr('cx', (v) => x(v.predictions[method])).attr('cy', (v) => y(v.actual)))
      .attr('fill', 'var(--widget-1)').attr('fill-opacity', 0.8).attr('stroke', 'var(--bs-body-bg)')
      .on('pointerenter click', (event, v) => {
        const miss = Math.round(100 * v.predictions[method]) - Math.round(100 * v.actual);
        out('detail').textContent = `Vaulter ${v.id + 1}: predicted ${v.predictions[method].toFixed(2)}m, cleared ${v.actual.toFixed(2)}m (${miss === 0 ? 'spot on' : `${Math.abs(miss)}cm too ${miss > 0 ? 'high' : 'low'}`}).` +
          (method === 'submitted' && v.inflated ? ' This coach inflated the seed.' : '');
      })
      .transition().duration(calm ? 0 : 600).attr('cx', (v) => x(v.predictions[method])).attr('cy', (v) => y(v.actual));
  };

  const runMeet = () => {
    vaulters.forEach((v) => { v.actual = v.ability + normal(0, 0.08)(); });
    out('detail').textContent = 'Hover over or tap a dot for that vaulter.';
    drawTable();
  };
  root.querySelector('[data-action="run"]').addEventListener('click', () => { runMeet(); draw(true); });
  runMeet();
  new ResizeObserver(() => {
    if (chart.clientWidth && chart.clientWidth !== width) { width = chart.clientWidth; draw(false); }
  }).observe(chart);
});
</script>
{% endraw %}
{% include components/widget-end.html %}

{% include components/heading.html heading='Conclusion' level=2 %}
This was a thought experiment that I came up with while watching the IAAF meet on the internet. 
 I understand that inflating seed performances is far from the biggest problem in track & field, as I have been following the news on WADA and the Russian doping stories.  Based on my reading during the meet and that evening, I think that the above approaches have applications in other sports, such as swimming and diving, as well as applications to other community-based problems (ex. doping, ) in sports.