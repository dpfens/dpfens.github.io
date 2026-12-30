---
layout: post
title:  "Network Science - Node Strength, Centrality and Communicability"
description: An introduction to Hirsch index-based metrics for measuring node importance in weighted graphs based on degrees and node strengths, and a centrality for measuring communication ability of a node in a network.
keywords: python,graph,network,science,h-degree,lobby-index,communication,random,walk,strength,centrality
tags: graph-theory math python
---

{% include components/heading.html heading='Overview' level=2 %}

H-degrees are a fast, edge-based distribution measure in weighted networks that capture more of it's structural properties than node degree or edge weights, and can make distinctions that node degrees and edge weights individually cannot.  H-degrees have applications in any discipline and can be applied to any weighted network.  H-degree is also used to create the communication centrality, which, unlike many other network centralities, can be applied to networks that do not have geodesic flows.

This post will also cover methods based on the H-degree that can be used to measure and compare networks by their distribution of edges and edge weights.

In this post I will cover the following measures:


*  **Lobby Index**   
    *  w-Lobby Index
    *  Lobby Gain
    *  l-core   
*  G-index
*  **H-degree**
    *  In-H-degree
    *  Out-H-degree
    *  H-degree centrality
    *  H-centralization
    *  H-ratio index
*  **Communication Centrality** 
    *  $$ C_c $$ -centrality
    *  c-core nodes
    *  c-centralization

{% include components/heading.html heading='Lobby Index' level=2 %}

The first measure of node strength was the [Hirsch Index](https://en.wikipedia.org/wiki/H-index) for measuring the output of an academic scholar in terms of publications and citations.  This metric inspires all of the metrics that are in this post and their calculations are based on those of the Hirsch Index.

<blockquote markdown="1" cite="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1283832/">

A scientist has index $$ h $$ if $$ h $$ of his or her  $$ N $$ papers have at least $$ h $$ citations each and the other $$ N - h $$ papers have $$ h $$ or fewer citations each

<footer>
<cite><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1283832/">An index to quantify an individual's scientific research output</a></cite>
</footer>
</blockquote>

The following `_h_index_helper` function is a function that computes the h-index on a given iterable of values, and will be used throughout this post to significantly shorten implementations of h-index-like metrics.

{% highlight python %}{% raw %}def _h_index_helper(iterable, sorted=False):
    if not isinstance(iterable, list):
        iterable = list(iterable)
    if not sorted:
        iterable.sort()

    value_count = len(iterable)
    for index, value in enumerate(iterable):
        result = value_count - index
        if result <= value:
            return result

    return 0
{% endraw %}{% endhighlight %}

{% raw %}
<div class="card my-4" id="widget-find-h" style="--w-blue:#2a78d6;--w-orange:#eb6834">
  <div class="card-header fw-semibold">Try it: find the h</div>
  <div class="card-body">
    <p class="small text-body-secondary mb-3">Each bar is a paper, and its height is its citations. Sorted from most cited to least, h is the largest square that fits under the bars: h papers wide and h citations tall. Drag a bar up or down (arrow keys work too).</p>
    <div class="d-flex flex-wrap gap-2 align-items-center mb-2">
      <div class="btn-group btn-group-sm" role="group" aria-label="Index">
        <input type="radio" class="btn-check" name="find-h-index" id="find-h-h" value="h" checked autocomplete="off"><label class="btn btn-outline-primary" for="find-h-h">h-index</label>
        <input type="radio" class="btn-check" name="find-h-index" id="find-h-g" value="g" autocomplete="off"><label class="btn btn-outline-primary" for="find-h-g">g-index</label>
      </div>
      <button type="button" class="btn btn-sm btn-outline-secondary" data-action="hit">Give the top paper a huge hit</button>
      <button type="button" class="btn btn-sm btn-outline-secondary" data-action="reset">Reset</button>
    </div>
    <div data-chart></div>
    <p class="mb-0" data-out="message" aria-live="polite"></p>
  </div>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-find-h');
  const message = root.querySelector('[data-out="message"]');
  const chart = root.querySelector('[data-chart]');
  const START = [10, 8, 5, 4, 3, 2, 2, 1];
  const MAX = 30;
  const SLOTS = 9;
  let papers;

  /* The largest h such that at least h of the values are h or more. */
  const hIndex = (values) => d3.sort(values, d3.descending).filter((value, i) => value >= i + 1).length;
  /* The largest g such that the top g values add up to at least g squared. */
  const gIndex = (values) => {
    const totals = d3.cumsum(d3.sort(values, d3.descending));
    const total = totals[totals.length - 1];
    let g = 0;
    while ((totals[g] ?? total) >= (g + 1) ** 2) g += 1;
    return g;
  };

  const margin = { top: 16, right: 10, bottom: 36, left: 40 };
  const height = 330;
  const svg = d3.select(chart).append('svg').attr('width', '100%').attr('height', height).attr('role', 'group').attr('aria-label', 'Citations for each paper, most cited first');
  const xAxis = svg.append('g').attr('color', 'var(--bs-secondary-color)');
  const yAxis = svg.append('g').attr('color', 'var(--bs-secondary-color)');
  const bars = svg.append('g');
  const square = svg.append('rect').attr('fill', 'none').attr('stroke', 'var(--w-orange)').attr('stroke-width', 3).attr('pointer-events', 'none');
  const squareLabel = svg.append('text').attr('font-weight', 600).attr('fill', 'var(--bs-body-color)').attr('pointer-events', 'none')
    .attr('stroke', 'var(--bs-body-bg)').attr('stroke-width', 4).attr('paint-order', 'stroke');
  const xTitle = svg.append('text').attr('font-size', 12).attr('fill', 'var(--bs-secondary-color)').attr('text-anchor', 'middle').attr('y', height - 3).text('Papers, most cited first');
  let width = 0;

  const draw = () => {
    const mode = root.querySelector('input[name="find-h-index"]:checked').value;
    d3.sort(papers, (p) => -p.citations, (p) => p.id).forEach((p, i) => { p.rank = i; });
    const values = papers.map((p) => p.citations);
    const result = mode === 'h' ? hIndex(values) : gIndex(values);
    const slots = Math.max(SLOTS, result + 2);
    const x = d3.scaleLinear([0, slots], [margin.left, width - margin.right]);
    const y = d3.scaleLinear([0, Math.max(12, d3.max(values) + 1)], [height - margin.bottom, margin.top]);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const slot = x(1) - x(0);

    xAxis.attr('transform', `translate(0,${height - margin.bottom})`).call(d3.axisBottom(x).tickValues(d3.range(1, slots + 1)).tickFormat(d3.format('d')).tickSizeOuter(0)).style('font-size', '12px');
    yAxis.attr('transform', `translate(${margin.left},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(d3.format('d'))).style('font-size', '12px');
    xTitle.attr('x', (margin.left + width - margin.right) / 2);

    const bar = bars.selectAll('g').data(papers, (p) => p.id).join((enter) => {
      const g = enter.append('g').attr('tabindex', 0).attr('role', 'slider').attr('aria-valuemin', 0).attr('aria-valuemax', MAX).style('cursor', 'ns-resize').style('touch-action', 'none')
        .attr('transform', (p) => `translate(${x(p.rank)},0)`);
      g.append('rect').attr('class', 'grab').attr('fill', 'transparent');
      g.append('rect').attr('class', 'bar').attr('rx', 3);
      g.append('text').attr('text-anchor', 'middle').attr('font-size', 12).attr('fill', 'var(--bs-body-color)');
      g.on('keydown', (event, p) => {
        const step = { ArrowUp: 1, ArrowDown: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        change(p, p.citations + step);
      });
      /* The scale is frozen for the length of a drag so the bar tracks the pointer. */
      g.call(d3.drag().container(svg.node()).subject((event) => ({ x: event.x, y: event.y }))
        .on('start', function (event, p) { p.from = { y: event.y, citations: p.citations, unit: Math.abs(currentY(1) - currentY(0)) }; })
        .on('drag', (event, p) => change(p, p.from.citations + (p.from.y - event.y) / p.from.unit)));
      return g;
    });
    currentY = y;
    bar.attr('aria-label', (p) => `Paper ${p.rank + 1}`).attr('aria-valuenow', (p) => p.citations);
    bar.select('.grab').attr('width', slot).attr('y', margin.top).attr('height', height - margin.top - margin.bottom);
    bar.select('.bar').attr('x', 3).attr('width', Math.max(4, slot - 6)).attr('y', (p) => y(p.citations)).attr('height', (p) => y(0) - y(p.citations))
      .attr('fill', (p) => (p.rank < result ? 'var(--w-blue)' : '#8a929a')).attr('fill-opacity', (p) => (p.rank < result ? 0.75 : 0.45));
    bar.select('text').attr('x', slot / 2).attr('y', (p) => y(p.citations) - 4).text((p) => p.citations);
    bar.transition().duration(calm ? 0 : 250).attr('transform', (p) => `translate(${x(p.rank)},0)`);

    square.attr('x', x(0)).attr('width', x(result) - x(0)).attr('y', y(result)).attr('height', y(0) - y(result)).attr('visibility', result ? 'visible' : 'hidden');
    squareLabel.attr('x', x(result) + 6).attr('y', Math.max(margin.top, y(result) - 18)).text(result ? `${mode} = ${result}` : '');

    const top = d3.sum(d3.sort(values, d3.descending).slice(0, result));
    if (!result) message.textContent = 'With no citations, the index is 0.';
    else if (mode === 'h') message.innerHTML = `<strong>h = ${result}</strong>: ${result} paper${result === 1 ? ' has' : 's have'} at least ${result} citation${result === 1 ? '' : 's'}. Extra height above the square counts for nothing.`;
    else message.innerHTML = `<strong>g = ${result}</strong>: ${result > papers.length ? `all ${papers.length} papers have` : `the top ${result} paper${result === 1 ? ' has' : 's have'}`} ${top} citations together, enough to fill a ${result} × ${result} square (${result ** 2}). Extra height on one bar can fill gaps in the others.`;
  };
  let currentY;
  const change = (paper, citations) => { paper.citations = Math.max(0, Math.min(MAX, Math.round(citations))); draw(); };
  const reset = () => { papers = START.map((citations, id) => ({ id, citations })); if (width) draw(); };

  root.querySelectorAll('input[name="find-h-index"]').forEach((input) => input.addEventListener('change', draw));
  root.querySelector('[data-action="hit"]').addEventListener('click', () => change(papers.find((p) => p.rank === 0), MAX));
  root.querySelector('[data-action="reset"]').addEventListener('click', reset);
  reset();
  new ResizeObserver(() => {
    if (chart.clientWidth && chart.clientWidth !== width) { width = chart.clientWidth; draw(); }
  }).observe(chart);
});
</script>
{% endraw %}

Here is an implementation of the H-index:

{% highlight python %}{% raw %}def h_index(G, node):
    """
    The Hirsch Index
    Parameters
    ----------
    G: graph
        A networkx Graph
    node: object
        A node in the networkx graph

    Returns
    -------
    int:  the H-index of the given node
    """
    neighbors = list(G.neighbors(node))
    degrees = list(degree for n, degree in G.degree(neighbors))
    return _h_index_helper(degrees){% endraw %}{% endhighlight %}

This measure was later the inspiration for the [lobby index](https://arxiv.org/abs/0809.0514), which is a generalization of the Hirsch index to be applied to any weighted or unweighted network.  Formally, the lobby index is defined as 

<blockquote markdown="1" cite="https://arxiv.org/abs/0809.0514">

The l-index or **lobby index** of a node $$ n $$ is the largest integer $$ k $$ such that $$ n $$ has at least $$ k $$ neighbors with a degree of at least $$ k $$...

$$ l(n) = \max{\{ k: deg(y_k) \geq k  \}} $$

such that all $$ y_k $$ are neighbors of node $$ n $$

<footer>
<cite><a href="https://arxiv.org/pdf/0809.0514.pdf#page=3">Lobby index in networks</a></cite>
</footer>
</blockquote>

The **lobby index** is called a lobby index because it is a quantified  indicator for how strong a node's lobbying/influence is in a network both in terms of number of neighbors a node has and how highly connected their neighbors are.  So, to put it simply, the lobby index is based on the degree distribution of a node's direct neighbors.  This makes the lobby index useful for identifying strong/weak nodes based on the degree distribution of it's neighbors, such as in communication networks and social networks, or political influence networks.

<blockquote markdown="1">

It is clear that a person has strong lobby power, the ability to influence people’s opinions, if he or she has many highly connected neighbors. This is exactly the aim of a lobbyist or a diplomat. The diplomat’s goal is to have strong influence on the community while keeping the number of his connections (which have a cost) low. If $$ x $$ has a high lobby index, then the l-core  $$ L(x) $$ (those neighbors which provide the index) has high connectivity.

<footer>
<cite><a href="https://arxiv.org/pdf/0809.0514.pdf#page=3">Lobby index in networks</a></cite>
</footer>
</blockquote>

**l-core** nodes are the neighbor nodes that contribute to the lobby index of a node.  The author also provides a metric called **lobby gain** which <q cite="https://arxiv.org/pdf/0809.0514.pdf#page=4">shows how the access to the network is multiplied using a link to the l-core nodes</q>. The lobby gain can be determined using the following equation:

$$  \Gamma_l(x) =  \Large{deg_2^L(x) \over l(x) }  $$

where $$ deg_2^L(x) $$  is the number of second neighbors reachable via the l-core nodes of $$ x $$.  These formulas quantify the effects of a neighborhood's degree distribution on a node's ability to access the rest of the network.  The lobby gain quantifies a node's accessibility to the network through it's most important connections and makes the connections of different nodes comparable in terms of connectivity. Between the lobby index and the lobby gain, developers can identify the high-degree neighbors of a node and quantify the access that they provide to the network.

The lobby-index has a moderate correlation with closeness, betweenness and eigenvector centrality.  The distribution of the lobby index can be approximated to be the following in a scale-free network:

$$ P( l(x) \geq k) \eqsim k^{-\alpha(\alpha + 1)} $$


where $$ \alpha $$ is the tail exponent of the degree distribution.  If a node has many neighbors with high-degree it has a high lobby index.  But how so we know if a given lobby-index is <i>good</i>? The author of the original paper gives the reader the following equation to evaluate a lobby index in a scale-free network:

$$ l(x) \approx c deg(x)^{1 \over{\alpha + 1}} $$


where $$ c $$ is a constant.

An alternative to the lobby index in weighted graphs is the weighted lobby index, or w-lobby index.  The **w-lobby index** accounts for the number of connections a node has, and the strength of relationships that those neighbors have via their edge weights.  The strength of relationships a node has with it's neighbors is called it's node strength. **Node strength** is the sum of the weights of edges to/from a node.

<blockquote markdown="1">
the w-lobby index (weighted network lobby index) of node $$ n $$, is defined as the largest integer  $$ k $$ such that node $$ n $$ has at least $$ k $$ neighbors with node strength at least $$ k $$.

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S1751157711000691">h-Degree as a basic measure in weighted networks</a></cite>
</footer>
</blockquote>

I have been able to find remarkably little research on the w-lobby index, so I won't dedicate anymore time/space to this measure.

The following code implements the `node_strength`, `lobby index`, and `l-core` calculations.

{% highlight python %}{% raw %}def node_strength(G, node, attribute):
    """
    Node strength is defined as the sum of the strengths (or weights) of all
    of the nodes edges.

    Parameters
    ----------
    G: graph
       A networkx graph
    node: object
       A node in the networkx graph
    attribute: object
       The edge attribute used to quantify node strength

    Returns
    -------
    node strength: (int, float)
    """
    output = 0.0
    for edge in G.edges(node):
        output += G.get_edge_data(*edge)[attribute]
    return output


def l_core(G, node, attribute=None, l_index=None):
    """
    Parameters
    ----------
    G: graph
       A networkx graph
    node: object
        Node to calculate the C-core nodes of
    attribute: object
        The edge attribute used to determine strength of a node
    l_index: int
        The lobby index of the given node

    Returns:
        set: L-core nodes of the given node in the given graph

    References
    ----------
    .. [1]  A. Korn, A. Schubert, A. Telcs, Lobby index in networks,
       Physica A 388 (11) (2009) 2221–2226.
       https://arxiv.org/abs/0809.0514
    """
    if not l_index:
        l_index = lobby_index(G, node, attribute)
    output = set()
    for neighbor in G.neighbors(node):
        if attribute:
            value = node_strength(G, neighbor, attribute)
        else:
            value = G.degree(neighbor)
        if value >= l_index:
            output.add(neighbor)

    return output


def lobby_index(G, node, attribute=None):
    """
    Parameters
    ----------
    G: graph
       A networkx graph
    node: object
       A node in the networkx graph
    attribute: object
       The edge attribute used to determine node strength for a weighted lobby
       index, defaults to None to use node degree to compute the unweighted
       lobby index

    Returns
    -------
    lobby index: int
    """
    if attribute:
        """
        w-lobby index:
        largest integer k such as the node has at least k neighbors with node
        strength at least k
        """
        values = [node_strength(G, n, attribute) for n in G.neighbors(node)]
    else:
        """
        The lobby index of a node in an unweighted graph is defined as the
        largest integer k such that the node has at least k neighbors with a
        degree of at least k
        """
        values = [value for n, value in G.degree(G.neighbors(node))]
    return _h_index_helper(values){% endraw %}{% endhighlight %}

Here is an example of how to use the `lobby_index` function

{% highlight python %}{% raw %}import networkx as nx


data = (
    ('A', 'B', 3),
    ('A', 'C', 5),
    ('A', 'D', 1),
    ('A', 'E', 3),
    ('B', 'F', 1),
    ('C', 'F', 2),
)
nodes = 'ABCDEF'
G = nx.Graph()
G.add_nodes_from(nodes)
for source, target, weight in data:
    G.add_edge(source, target, weight=weight)
    
for node in nodes:
     l_index = lobby_index(G, node)
     w_lobby_index = lobby_index(G, node, 'weight')
     l_core_val = l_core(G, node)
     print('Node: %r, lobby-index: %r, l-core: %r, W-lobby index: %r' % (node, l_index, l_core_val, w_lobby_index)){% endraw %}{% endhighlight %}

{% include components/heading.html heading='Update: C-index and G-index' level=2 %}

In 2006, Leo Egghe proposed the [G-index](https://en.wikipedia.org/wiki/G-index) as an improvement to the h-index was proposed which makes highly connected neighbors of a node benefit increase the index of the node.  This makes it a more fair approach than the h-index.  However, the g-index becomes saturated when the average number of edges for all nodes exceeds the total number of nodes, which makes it unsuitable for situations where that can occur.

{% highlight python %}{% raw %}def _g_index_helper(values):
    # The largest g such that the top g values add up to at least g squared
    values = sorted(values, reverse=True)
    index = 0
    total = 0
    while True:
        if index < len(values):
            total += values[index]
        if total < (index + 1) ** 2:
            return index
        index += 1


def cg_index(G, node, attribute):
    """
    A g-index based metric evaluating the importance of a node based on the
    product of the strength of neighbor nodes and the strength of the
    connecting edge.
    Parameters
    ----------
    G: graph
       A networkx graph
    node: object
       A node in the networkx graph
    attribute: object
       The edge attribute used to determine node strength for a weighted lobby
       index, defaults to None to use node degree to compute the unweighted
       lobby index
    Returns
    -------
    cg-index: int
    Notes
    -----
    According to [1]_, the :math:`c_g`-index is sourced from the g-index and is
    defined as:
    :math:`c_g` is the highest rank such that the sum of the products of the
    edge strength of the top :math:`c_g` node and the strength of corresponding
    neighbor node is at least :math:`c_g^2`, noted by :math:`c_g(x)`, namely
    :math:`c_g(x) = c_g`.
    :math:`c_g`-index preferentially stresses the importance of edges with
    high strength and neighbor nodes with high node strength, which is fairer
    for low degree nodes and with larger edge strengths or the neighbor
    nodes with large node strengths.
    References
    ----------
    .. [1]  Yan, Xiangbin, Zhaia, Li, Fan., W., 2013. C-index: a weighted
       network node centrality measure for collaboration competence. J.
       Informetr. 7, 223–239.
       https://www.sciencedirect.com/science/article/abs/pii/S1751157712000946
    """
    weights = []
    for neighbor in G.neighbors(node):
        neighbor_strength = node_strength(G, neighbor, attribute)
        weight = G.get_edge_data(node, neighbor)[attribute]
        value = neighbor_strength * weight
        weights.append(value)
    return _g_index_helper(weights)


def g_index(G, node, attribute):
    """
    An index for evaluating the importance of a node based on the strength of
    it's neighbor nodes, with no degree-based limit.
    Removes the node degree limit on the index value to more fairly evaluate
    low degree nodes with high edge strength or having important neighbors.
    Parameters
    ----------
    G: graph
       A networkx graph
    node: object
       A node in the networkx graph
    attribute: object
       The edge attribute used to determine node strength for a weighted lobby
       index.
    Returns
    -------
    g-index: int
    Notes
    -----
    According to [1]_, g-index is defined as:
    A set of papers has a g-index :math:`g` if :math:`g` is the highest rank
    such that the top :math:`g` papers have, together, at least :math:`g^2`
    citations. This also means that the top :math:`(g + 1)` papers have less
    than :math:`(g + 1)^2` papers.
    References
    ----------
    .. [1]  Egghe, L. (2006). Theory and practise of the g-index.
       Scientometrics, 69(1), 131-152.
       https://link.springer.com/article/10.1007/s11192-006-0144-7
    """
    weights = []
    for neighbor in G.neighbors(node):
        if G.is_directed():
            value = 0.0
            for edge in G.in_edges(neighbor):
                value += G.get_edge_data(*edge)[attribute]
        else:
            value = node_strength(G, neighbor, attribute)
        weights.append(value)
    return _g_index_helper(weights){% endraw %}{% endhighlight %}

{% include components/heading.html heading='H-Degree' level=2 %}

The H-index and lobby index inspired the creation of the H-degree in 2011, which is based on the relationships of a node with its neighbors rather than on the relationships of the node's neighbors. The **H-degree** is a measure based on the distribution of edge weights of a given node with it's neighbors and can be applied to both undirected and directed graphs.  The h-degree of a node increases as the node's degree increases and as the weights of the node's edges increase.

<blockquote markdown="1" cite="https://www.sciencedirect.com/science/article/pii/S1751157711000691">

The h-degree ($$ d_h $$) of node $$ n $$ in a weighted network is equal to $$ d_h(n) $$ if $$ d_h(n) $$ is the largest natural number such that $$ n $$ has at least $$ d_h(n) $$ links each with strength at least equal to $$ d_h(n) $$

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S1751157711000691">h-Degree as a basic measure in weighted networks</a></cite>
</footer>
</blockquote>

<figure class="col-12 col-md-8 col-lg-6 mx-auto">
    <img class="lazy-load img-fluid d-block w-100" src="https://res.cloudinary.com/ddf6a1kku/image/upload/v1604357858/communication_centrality_undirected_hdegree_yzo7ht.png">
    <figcaption>The H-degree is correlated with the node degree, but differs to the role of edge weights in the H-degree.  Also pictures are the Lobby Index, and w-Lobby Index, and Communication centrality of each node.  This graph originally appeared in <a href="https://www.sciencedirect.com/science/article/pii/S1751157711000691">h-Degree as a basic measure in weighted networks</a></figcaption>
</figure>

The H-degree can be used in communications network to measure the strength and breadth of a node's relationships with it's direct neighbors based purely on the strength of their connecting edges.

{% include components/heading.html heading='Directed H-Degree' level=3 %}
In a directed graph, the H-degree can computed for in/out degrees, and is called the In-h-Degree and Out-h-Degree.

<blockquote markdown="1" cite="https://www.sciencedirect.com/science/article/pii/S1751157712000508">

**Definition 1**. In a directed weighted network, the In-h-degree ($$ h_I $$) of Node $$ n $$ is equal to $$ h_I(n) $$ if $$ h_I(n) $$ is the largest natural number such that $$ n $$ has at least $$ h_I(n) $$ In-links each with strength at least equal to $$ h_I(n) $$.

**Definition 2**. In a directed weighted network, the Out-h-degree ($$ h_O $$) of Node $$ n $$ is equal to $$ h_O(n) $$ if $$ h_O(n) $$ is the largest natural number such that $$ n $$ has at least $$ h_O(n) $$ Out-links each with strength at least equal to $$ h_O(n) $$.

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S1751157712000508">Exploring the directed h-degree in directed weighted networks</a></cite>
</footer>
</blockquote>

{% highlight python %}{% raw %}def hdegree(G, node, attribute, in_edges=False, out_edges=False):
    """
    Parameters
    ----------
    G: graph
       A networkx graph
    node: object
       A node in the networkx graph
    attribute: object
       The edge attribute used to determine strength of a node
    in_edges: boolean
       Indicates if in edges should be considered for a node in a directed
       graph.  If both in_edges and out_edges are the same, both will be
       considered.
    out_edges: boolean
       Indicates if out edges should be considered for a node in a directed
       graph.  If both in_edges and out_edges are the same, both will be
       considered.  In that case, the weights to and from each neighbor
       are added together, as if the graph were undirected.

    Returns
    -------
    h-degree: int

    References
    ----------
    .. [1]  Zhao, S. X., Rousseau, R., & Ye, F. Y. (2011). H-Degree as a basic
       measure in weighted networks. Journal of Informetrics, 5(4), 668–677.
       https://www.sciencedirect.com/science/article/abs/pii/S1751157711000691

    .. [2]  S.X. Zhao, F.Y. Ye, Exploring the directed h-degree in directed
       weighted networks, Journal of Informetics 6 (2012) 619–630.
       https://www.sciencedirect.com/science/article/pii/S1751157712000508
    """
    directed = in_edges ^ out_edges
    if not G.is_directed() and directed:
        raise ValueError("Undirected graphs do not have in/out edges")

    if not G.is_directed():
        edges = list(G.edges(node))
    elif directed:
        edges = list(G.in_edges(node) if in_edges else G.out_edges(node))
    else:
        edges = list(G.in_edges(node)) + list(G.out_edges(node))

    weights = dict()
    for source, target in edges:
        neighbor = target if source == node else source
        weight = G.get_edge_data(source, target)[attribute]
        weights[neighbor] = weights.get(neighbor, 0) + weight

    return _h_index_helper(weights.values()){% endraw %}{% endhighlight %}

Here is an example of how to use the `hdegree` function

{% highlight python %}{% raw %}import networkx as nx


data = (
    ('A', 'B', 3),
    ('A', 'C', 5),
    ('A', 'D', 1),
    ('A', 'E', 3),
    ('B', 'F', 1),
    ('C', 'F', 2),
)
nodes = 'ABCDEF'
G = nx.Graph()
G.add_nodes_from(nodes)
for source, target, weight in data:
    G.add_edge(source, target, weight=weight)

for node in nodes:
    hdeg = hdegree(G, node, 'weight')
    print('Node: %r, H-degree: %r' % (node, hdeg)){% endraw %}{% endhighlight %}

{% raw %}
<div class="card my-4" id="widget-five-measures">
  <div class="card-header fw-semibold">Try it: one graph, five measures</div>
  <div class="card-body">
    <p class="small text-body-secondary mb-3">This is the graph from the example above. Tap a node to score it, or tap an edge to change its weight. The neighbors that earn the chosen score are highlighted. Communication centrality is covered later in this post.</p>
    <div data-graph style="height:300px" role="img" aria-label="Weighted graph with nodes A to F"></div>
    <div class="row g-3 align-items-end mb-3">
      <div class="col-5 col-sm-3"><label class="form-label small mb-1" for="five-edge">Edge</label><select class="form-select form-select-sm" id="five-edge"></select></div>
      <div class="col-7 col-sm-4"><label class="form-label small mb-0" for="five-weight">Weight: <strong data-out="weight"></strong></label><input type="range" class="form-range" id="five-weight" min="1" max="10" step="1"></div>
      <div class="col-sm-5 d-flex flex-wrap gap-2 justify-content-sm-end align-items-center">
        <div class="form-check form-switch small mb-0"><input class="form-check-input" type="checkbox" role="switch" id="five-units"><label class="form-check-label" for="five-units">Change units (× 10)</label></div>
        <button type="button" class="btn btn-sm btn-outline-secondary" data-action="reset">Reset</button>
      </div>
    </div>
    <div class="table-responsive">
      <table class="table table-sm small align-middle mb-2">
        <thead><tr><th scope="col">Measure</th><th scope="col">What it compares</th><th scope="col" class="text-end">Node <select class="form-select form-select-sm d-inline-block w-auto" id="five-node" aria-label="Node"></select></th></tr></thead>
        <tbody data-out="table"></tbody>
      </table>
    </div>
    <p class="small mb-0" data-out="message" aria-live="polite"></p>
  </div>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-five-measures');
  const out = (name) => root.querySelector(`[data-out="${name}"]`);
  const container = root.querySelector('[data-graph]');
  const nodeSelect = root.querySelector('#five-node');
  const edgeSelect = root.querySelector('#five-edge');
  const weightInput = root.querySelector('#five-weight');
  const units = root.querySelector('#five-units');
  const nodes = [
    { name: 'A', x: 0.45, y: 0.5 }, { name: 'B', x: 0.75, y: 0 }, { name: 'C', x: 0.75, y: 1 },
    { name: 'D', x: 0.05, y: 0 }, { name: 'E', x: 0.05, y: 1 }, { name: 'F', x: 1, y: 0.5 }
  ];
  const START = [[0, 1, 3], [0, 2, 5], [0, 3, 1], [0, 4, 3], [1, 5, 1], [2, 5, 2]];
  let edges;
  let measure = 'hdegree';

  /* The largest h such that at least h of the values are h or more. */
  const hIndex = (values) => d3.sort(values, d3.descending).filter((value, i) => value >= i + 1).length;

  const scaled = (weight) => weight * (units.checked ? 10 : 1);
  const linksOf = (n) => edges.filter(([a, b]) => a === n || b === n).map(([a, b, w]) => ({ id: a === n ? b : a, weight: scaled(w) }));
  const strength = (n) => d3.sum(linksOf(n), (l) => l.weight);
  const hDegree = (n) => hIndex(linksOf(n).map((l) => l.weight));
  /* What each measure looks at for one link. The score is the h-index of these values. */
  const MEASURES = {
    degree: { label: 'Degree', about: 'number of neighbors' },
    lobby: { label: 'Lobby index', about: 'each neighbor’s degree', value: (l) => linksOf(l.id).length },
    wlobby: { label: 'w-lobby index', about: 'each neighbor’s node strength', value: (l) => strength(l.id) },
    hdegree: { label: 'H-degree', about: 'weight of each edge', value: (l) => l.weight },
    communication: { label: 'Communication centrality', about: 'edge weight × neighbor’s h-degree', value: (l) => l.weight * hDegree(l.id) }
  };
  const score = (key, n) => (MEASURES[key].value ? hIndex(linksOf(n).map(MEASURES[key].value)) : linksOf(n).length);

  const cy = cytoscape({
    container,
    elements: [
      ...nodes.map((n, i) => ({ data: { id: `n${i}`, index: i, label: n.name, size: 30 } })),
      ...START.map(([a, b], i) => ({ data: { id: `e${i}`, index: i, source: `n${a}`, target: `n${b}`, label: '', width: 2 } }))
    ],
    layout: { name: 'preset', fit: false },
    userZoomingEnabled: false, userPanningEnabled: false, boxSelectionEnabled: false, autoungrabify: true
  });
  /* Positions are fractions of the space available. */
  const place = () => {
    cy.resize();
    const fitX = d3.scaleLinear([0, 1], [40, cy.width() - 40]);
    const fitY = d3.scaleLinear([0, 1], [34, cy.height() - 58]);
    cy.batch(() => nodes.forEach((n, i) => cy.getElementById(`n${i}`).position({ x: fitX(n.x), y: fitY(n.y) })));
    cy.viewport({ zoom: 1, pan: { x: 0, y: 0 } });
  };
  const applyTheme = () => {
    const css = getComputedStyle(root);
    const ink = css.getPropertyValue('--bs-body-color').trim() || '#212529';
    const surface = css.getPropertyValue('--bs-body-bg').trim() || '#ffffff';
    cy.style([
      { selector: 'node', style: { width: 'data(size)', height: 'data(size)', 'background-color': '#8a929a', label: 'data(label)', color: ink, 'font-size': 14, 'text-wrap': 'wrap', 'text-valign': 'bottom', 'text-margin-y': 4, 'text-outline-width': 2, 'text-outline-color': surface, 'transition-property': 'width, height', 'transition-duration': window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 400 } },
      { selector: 'edge', style: { width: 'data(width)', 'line-color': '#8a929a', 'target-arrow-color': '#8a929a', 'curve-style': 'bezier', opacity: 0.6, label: 'data(label)', color: ink, 'font-size': 14, 'text-outline-width': 3, 'text-outline-color': surface, 'text-opacity': 1 } },
      { selector: 'edge.counts', style: { 'line-color': '#2a78d6', opacity: 1 } },
      { selector: 'node.counts', style: { 'background-color': '#2a78d6' } },
      { selector: 'node.chosen', style: { shape: 'diamond', 'background-color': '#eb6834' } },
      { selector: 'edge.chosen', style: { 'line-style': 'dashed' } }
    ]);
  };

  Object.entries(MEASURES).forEach(([key, m]) => {
    const row = document.createElement('tr');
    row.innerHTML = `<td><div class="form-check mb-0"><input class="form-check-input" type="radio" name="five-measure" id="five-${key}" value="${key}"><label class="form-check-label" for="five-${key}">${m.label}</label></div></td><td class="text-body-secondary">${m.about}</td><td class="text-end fw-semibold" data-score="${key}"></td>`;
    row.querySelector('input').checked = key === measure;
    row.querySelector('input').addEventListener('change', () => { measure = key; update(); });
    out('table').append(row);
  });
  nodes.forEach((n, i) => nodeSelect.add(new Option(n.name, i)));
  START.forEach(([a, b], i) => edgeSelect.add(new Option(`${nodes[a].name} – ${nodes[b].name}`, i)));

  const update = () => {
    const chosen = +nodeSelect.value;
    const edge = +edgeSelect.value;
    weightInput.value = edges[edge][2];
    out('weight').textContent = scaled(edges[edge][2]);
    Object.keys(MEASURES).forEach((key) => { root.querySelector(`[data-score="${key}"]`).textContent = score(key, chosen); });

    const { value, label } = MEASURES[measure];
    const result = score(measure, chosen);
    const links = linksOf(chosen).map((l) => ({ ...l, value: value ? value(l) : null }));
    const counting = new Set(links.filter((l) => !value || l.value >= result).map((l) => l.id));
    cy.batch(() => {
      nodes.forEach((n, i) => {
        const node = cy.getElementById(`n${i}`);
        node.data({ label: `${n.name}: ${score(measure, i)}` });
        node.toggleClass('chosen', i === chosen).toggleClass('counts', counting.has(i));
      });
      edges.forEach(([a, b, w], i) => {
        const other = a === chosen ? b : b === chosen ? a : null;
        cy.getElementById(`e${i}`).data({ label: `${scaled(w)}`, width: 1.5 + w * 0.6 }).toggleClass('counts', other !== null && counting.has(other)).toggleClass('chosen', i === edge);
      });
    });
    const name = nodes[chosen].name;
    out('message').textContent = value
      ? `${name}’s ${label[0].toLowerCase()}${label.slice(1)} is ${result}: its neighbors score ${d3.sort(links, (l) => -l.value).map((l) => `${nodes[l.id].name} ${l.value}`).join(', ')}, and ${counting.size} of them reach${counting.size === 1 ? 'es' : ''} ${result}.`
      : `${name} has ${result} neighbor${result === 1 ? '' : 's'}. Degree ignores the weights completely.`;
    if (units.checked) out('message').textContent += ' The relationships are the same as before; only the units changed, for example from hours to six-minute blocks. Scores that use weights can still change, so only compare networks measured in the same units.';
  };
  const reset = () => { edges = START.map((e) => e.slice()); units.checked = false; nodeSelect.value = 0; edgeSelect.value = 0; update(); };

  cy.on('tap', 'node', (event) => { nodeSelect.value = event.target.data('index'); update(); });
  cy.on('tap', 'edge', (event) => { edgeSelect.value = event.target.data('index'); update(); });
  nodeSelect.addEventListener('change', update);
  edgeSelect.addEventListener('change', update);
  units.addEventListener('change', update);
  weightInput.addEventListener('input', () => { edges[+edgeSelect.value][2] = +weightInput.value; update(); });
  root.querySelector('[data-action="reset"]').addEventListener('click', reset);
  new ResizeObserver(place).observe(container);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-bs-theme'] });

  applyTheme();
  place();
  reset();
});
</script>
{% endraw %}

These directed H-degree measures adds a directional component to the H-degree and opens the door to comparing the in/out H-degree measures using the $$ H_{dif} $$.

<blockquote markdown="1" cite="https://www.sciencedirect.com/science/article/pii/S1751157712000508">

**Definition 5.** In a directed weighted network with $$ N  $$ nodes ( $$ N > 1 $$ ), the h-difference $$ (h_{dif}(n) ) $$ of node $$ n $$ is defined as:

$$ h_{dif}(n) = h_I(n) − h_O(n) $$

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S1751157712000508">Exploring the directed h-degree in directed weighted networks</a></cite>
</footer>
</blockquote>

<figure class="col-12 col-md-8 col-lg-6 mx-auto">
    <img class="lazy-load img-fluid d-block w-100" src="https://res.cloudinary.com/ddf6a1kku/image/upload/v1604357858/communication_centrality_directed_hdegree_jozhfi.png">
    <figcaption></figcaption>
</figure>

The H-difference can be used to measure the difference between the input to a node, and the output from a node.  In a communications network, where nodes represent users and edges represent communications from one user to another, and the edge weight represents the frequency with which they communicate with them.   The users who have sent messages to the given user are the input nodes, and the output nodes are those users who the given user has sent messages to.  If a user has a high in-H-degree and a low out-H-degree, or a positive h-difference, then the user is an information consumer, receiving more communications from more users, and sending fewer emails to fewer users.  If a user has a low in-H-degree and a high out-H-degree, or a negative h-difference, then they are an information producer, receiving fewer communications from less people, and sending more communications to more users.

{% raw %}
<div class="card my-4" id="widget-producers" style="--w-blue:#2a78d6;--w-orange:#eb6834">
  <div class="card-header fw-semibold">Try it: producer or consumer?</div>
  <div class="card-body">
    <p class="small text-body-secondary mb-3">Seven people emailing each other. Thicker arrows are more emails. Send some, and watch people move along the scale below.</p>
    <div class="row g-2 align-items-end">
      <div class="col-6 col-sm-3"><label class="form-label small mb-1" for="producers-from">From (or tap)</label><select class="form-select form-select-sm" id="producers-from"></select></div>
      <div class="col-6 col-sm-3"><label class="form-label small mb-1" for="producers-to">To</label><select class="form-select form-select-sm" id="producers-to"></select></div>
      <div class="col-sm-6 d-flex flex-wrap gap-2">
        <button type="button" class="btn btn-sm btn-primary" data-action="send">Send 1 email</button>
        <button type="button" class="btn btn-sm btn-outline-secondary" data-action="reset">Reset</button>
      </div>
    </div>
    <div data-graph style="height:330px" role="img" aria-label="Email network"></div>
    <div data-chart></div>
    <p class="small mb-0" data-out="message" aria-live="polite"></p>
  </div>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-producers');
  const message = root.querySelector('[data-out="message"]');
  const container = root.querySelector('[data-graph]');
  const chart = root.querySelector('[data-chart]');
  const from = root.querySelector('#producers-from');
  const to = root.querySelector('#producers-to');
  const nodes = [
    { name: 'Ana', x: 0.5, y: 0 }, { name: 'Ben', x: 0.92, y: 0.2 }, { name: 'Cleo', x: 1, y: 0.62 }, { name: 'Dev', x: 0.7, y: 1 },
    { name: 'Edie', x: 0.3, y: 1 }, { name: 'Finn', x: 0, y: 0.62 }, { name: 'Gita', x: 0.08, y: 0.2 }
  ];
  /* [sender, recipient, emails]. Ana writes to everyone, and everyone writes to Dev. */
  const START = [
    [0, 1, 4], [0, 2, 4], [0, 3, 5], [0, 4, 4], [0, 5, 2], [0, 6, 1], [1, 3, 3], [2, 3, 4], [4, 3, 3], [5, 3, 1],
    [1, 2, 2], [2, 1, 2], [4, 5, 2], [5, 4, 2], [6, 5, 1], [3, 0, 1]
  ];
  let emails;

  /* The largest h such that at least h of the values are h or more. */
  const hIndex = (values) => d3.sort(values, d3.descending).filter((value, i) => value >= i + 1).length;
  const inDegree = (n) => hIndex(emails.filter((e) => e[1] === n).map((e) => e[2]));
  const outDegree = (n) => hIndex(emails.filter((e) => e[0] === n).map((e) => e[2]));
  const role = (difference) => (difference > 0 ? 'consumer' : difference < 0 ? 'producer' : 'balanced');

  const cy = cytoscape({
    container,
    elements: nodes.map((n, i) => ({ data: { id: `n${i}`, index: i, label: n.name, size: 28 } })),
    layout: { name: 'preset', fit: false },
    userZoomingEnabled: false, userPanningEnabled: false, boxSelectionEnabled: false, autoungrabify: true
  });
  /* Positions are fractions of the space available. */
  const place = () => {
    cy.resize();
    const fitX = d3.scaleLinear([0, 1], [40, cy.width() - 40]);
    const fitY = d3.scaleLinear([0, 1], [24, cy.height() - 44]);
    cy.batch(() => nodes.forEach((n, i) => cy.getElementById(`n${i}`).position({ x: fitX(n.x), y: fitY(n.y) })));
    cy.viewport({ zoom: 1, pan: { x: 0, y: 0 } });
  };
  const applyTheme = () => {
    const css = getComputedStyle(root);
    const ink = css.getPropertyValue('--bs-body-color').trim() || '#212529';
    const surface = css.getPropertyValue('--bs-body-bg').trim() || '#ffffff';
    cy.style([
      { selector: 'node', style: { width: 'data(size)', height: 'data(size)', 'background-color': '#8a929a', label: 'data(label)', color: ink, 'font-size': 14, 'text-wrap': 'wrap', 'text-valign': 'bottom', 'text-margin-y': 4, 'text-outline-width': 2, 'text-outline-color': surface } },
      { selector: 'edge', style: { width: 'data(width)', 'line-color': '#8a929a', 'target-arrow-color': '#8a929a', 'curve-style': 'bezier', opacity: 0.6, 'target-arrow-shape': 'triangle' } },
      { selector: 'node.producer', style: { 'background-color': '#2a78d6' } },
      { selector: 'node.consumer', style: { 'background-color': '#eb6834' } },
      { selector: 'node.chosen', style: { 'border-width': 4, 'border-color': ink } },
      { selector: 'edge.chosen', style: { 'line-color': ink, 'target-arrow-color': ink, opacity: 1 } }
    ]);
  };

  const LIMIT = nodes.length - 1;
  const signed = (value) => (value ? d3.format('+d')(value) : '0');
  const height = 176;
  const svg = d3.select(chart).append('svg').attr('width', '100%').attr('height', height).attr('role', 'img').attr('aria-label', 'H-difference of each person');
  const axis = svg.append('g').attr('color', 'var(--bs-secondary-color)');
  const ends = svg.append('g').attr('font-size', 12).attr('fill', 'var(--bs-secondary-color)');
  const marks = svg.append('g').attr('font-size', 12).attr('fill', 'var(--bs-body-color)').attr('text-anchor', 'middle');
  let width = 0;

  const draw = () => {
    if (!width) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const x = d3.scaleLinear([-LIMIT, LIMIT], [22, width - 22]);
    const people = nodes.map((n, i) => ({ i, name: n.name, difference: inDegree(i) - outDegree(i) }));
    d3.groups(people, (p) => p.difference).forEach(([, group]) => group.forEach((p, level) => { p.level = level; }));
    axis.attr('transform', `translate(0,${height - 40})`).call(d3.axisBottom(x).ticks(LIMIT * 2).tickFormat(signed).tickSizeOuter(0)).style('font-size', '12px');
    ends.selectAll('text').data([['← Producers', 0, 'start'], ['h-difference (in − out)', width / 2, 'middle'], ['Consumers →', width, 'end']]).join('text')
      .attr('x', (d) => d[1]).attr('y', height - 4).attr('text-anchor', (d) => d[2]).text((d) => d[0]);
    const mark = marks.selectAll('g').data(people, (p) => p.i).join((enter) => {
      const g = enter.append('g');
      g.append('circle').attr('r', 5).attr('cy', 4);
      g.append('text').attr('y', -4);
      return g;
    });
    mark.select('text').text((p) => (width < 480 ? p.name[0] : p.name)); /* initials, where names would overlap */
    mark.select('circle').attr('fill', (p) => ({ producer: 'var(--w-blue)', consumer: 'var(--w-orange)', balanced: '#8a929a' }[role(p.difference)]));
    /* Seven people can share one value, so columns wrap sideways after four. */
    mark.transition().duration(calm ? 0 : 400).attr('transform', (p) => `translate(${x(p.difference) + (p.level > 3 ? 34 : 0)},${height - 52 - (p.level % 4) * 27})`);
  };

  const update = () => {
    const sender = +from.value;
    if (to.value === from.value) to.value = sender ? 0 : 1;
    cy.batch(() => {
      cy.edges().remove();
      cy.add(emails.map(([a, b, count]) => ({ group: 'edges', data: { source: `n${a}`, target: `n${b}`, width: 0.75 + count * 0.75 }, classes: a === sender && b === +to.value ? 'chosen' : '' })));
      nodes.forEach((n, i) => {
        const kind = role(inDegree(i) - outDegree(i));
        cy.getElementById(`n${i}`).classes([kind, i === sender ? 'chosen' : '']);
      });
    });
    const [received, sent] = [inDegree(sender), outDegree(sender)];
    const kind = role(received - sent);
    message.textContent = `${nodes[sender].name}: in-h-degree ${received}, out-h-degree ${sent}, difference ${signed(received - sent)}. ` +
      { producer: 'A producer: sends more than they receive.', consumer: 'A consumer: receives more than they send.', balanced: 'Balanced.' }[kind];
    draw();
  };
  const reset = () => { emails = START.map((e) => e.slice()); from.value = 0; to.value = 1; update(); };

  nodes.forEach((n, i) => { from.add(new Option(n.name, i)); to.add(new Option(n.name, i)); });
  root.querySelector('[data-action="send"]').addEventListener('click', () => {
    const existing = emails.find(([a, b]) => a === +from.value && b === +to.value);
    if (existing) existing[2] = Math.min(8, existing[2] + 1);
    else emails.push([+from.value, +to.value, 1]);
    update();
  });
  root.querySelector('[data-action="reset"]').addEventListener('click', reset);
  from.addEventListener('change', update);
  to.addEventListener('change', update);
  cy.on('tap', 'node', (event) => { from.value = event.target.data('index'); update(); });
  new ResizeObserver(place).observe(container);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-bs-theme'] });
  new ResizeObserver(() => {
    if (chart.clientWidth && chart.clientWidth !== width) { width = chart.clientWidth; draw(); }
  }).observe(chart);

  applyTheme();
  place();
  reset();
});
</script>
{% endraw %}

{% include components/heading.html heading='H-degree Centrality' level=3 %}
H-degree can be used to create a node centrality based on the total number of nodes in the graph:

<blockquote markdown="1">

**Definition 2**  In a weighted network with $$ N $$ nodes, the h-centrality, $$ C_h $$, of node $$ n $$ is defined as:

$$ C_h(n) = \Large{ d_h(n) \over N − 1} $$

where $$ d_h(n) $$ is the h-degree of node $$ n $$.  h-Centrality is just a normalized form of the h-degree.

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S1751157711000691">h-Degree as a basic measure in weighted networks</a></cite>
</footer>
</blockquote>

Directed forms of the H-degree centrality are also offered.

<blockquote markdown="1" cite="https://www.sciencedirect.com/science/article/pii/S1751157712000508">

**Definition 3**  In a directed weighted network with $$ N $$ nodes ( $$ N > 1 $$), the In-h-centrality ( $$C_{hI}(n) $$ ) of node $$ n $$ is defined as:

$$ C_{hI}(n) = \Large{  h_I(n) \over N - 1 }   $$

**Definition 4**  In a directed weighted network with $$ N $$ nodes ( $$ N > 1 $$), the Out-h-centrality ( $$C_{hO}(n) $$ ) of node $$ n $$ is defined as:

$$ C_{hO}(n) = \Large{  h_O(n) \over N - 1 }   $$

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S1751157712000508">Exploring the directed h-degree in directed weighted networks</a></cite>
</footer>
</blockquote>

Since both of the directed H-centralities are normalized by the number of nodes in the graph, the In/Out-H centralities of nodes in different graphs, or the same graph over time are comparable.  The directed H-degree centralities are subject to the following constraints, which can be used as minimum and maximum values:

<blockquote markdown="1" cite="https://www.sciencedirect.com/science/article/pii/S1751157712000508">

**Proposition 1.** In a directed weighted network with $$ N $$ nodes ($$ N > 1 $$), for a non-isolated node $$ n $$, the following inequalities always
hold:

$$ 0 \leq C_{hI}(n) \leq \Large{ N_I(n) \over N - 1 } \leq 1 $$


$$ 0 \leq C_{hO}(n) \leq \Large{ N_O(n) \over N - 1 } \le 1 $$

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S1751157712000508">Exploring the directed h-degree in directed weighted networks</a></cite>
</footer>
</blockquote>

where <q cite="https://www.sciencedirect.com/science/article/pii/S1751157712000508">$$ N_I(n) $$ denotes the numbers of node $$ n $$’s neighbor nodes which maintain In-links with node $$ n $$</q>.

<blockquote markdown="1" cite="https://www.sciencedirect.com/science/article/pii/S1751157712000508">

**Proposition 2.** In a directed weighted network with $$ N $$ nodes ($$ N > 1$$), for a non-isolated node $$ n $$, the following inequalities always
hold:

$$ C_{hI}(n) \leq \Large{ \sqrt{C_I(n)} \over N - 1 } $$


$$ C_{hO}(n) \leq \Large{ \sqrt{C_O(n)} \over N - 1 } $$

where the $$ C_I(n) $$ and $$ C_O(n) $$ denote the in-degree centrality and out-degree centrality, respectively.

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S1751157712000508">Exploring the directed h-degree in directed weighted networks</a></cite>
</footer>
</blockquote>


{% highlight python %}{% raw %}def hdegree_centrality(G, attribute, **kwargs):
    """Calculates the hdegree centrality for all nodes in a graph

    Parameters
    ----------
    G: graph
       A networkx graph
    node: object
       A node in the networkx graph
    attribute: object
       The edge attribute used to determine strength of a node

    Keyword Parameters
    ------------------
    in_edges: boolean
       Indicates if in edges should be considered for a node in a directed
       graph.  If both in_edges and out_edges are the same, both will be
       considered.
    out_edges: boolean
       Indicates if out edges should be considered for a node in a directed
       graph.  If both in_edges and out_edges are the same, both will be
       considered.

    Returns
    -------
    dict: H-degree centralities of the nodes in graph G

    References
    ----------
    .. [1]  Zhao, S. X., Rousseau, R., & Ye, F. Y. (2011). H-Degree as a basic
       measure in weighted networks. Journal of Informetrics, 5(4), 668–677.
       https://www.sciencedirect.com/science/article/abs/pii/S1751157711000691

    .. [2]  S.X. Zhao, F.Y. Ye, Exploring the directed h-degree in directed
       weighted networks, Journal of Informetics 6 (2012) 619–630.
       https://www.sciencedirect.com/science/article/pii/S1751157712000508
    """
    nodes = G.nodes()
    node_count = len(nodes)
    output = dict()
    denominator = node_count - 1.0
    for node in G.nodes:
        node_hdegree = hdegree(G, node, attribute, **kwargs)
        output[node] = node_hdegree / denominator
    return output{% endraw %}{% endhighlight %}

Here is an example of how to use the `hdegree_centrality` function

{% highlight python %}{% raw %}import networkx as nx


data = (
    ('A', 'B', 3),
    ('A', 'C', 5),
    ('A', 'D', 1),
    ('A', 'E', 3),
    ('B', 'F', 1),
    ('C', 'F', 2),
)
nodes = 'ABCDEF'
G = nx.Graph()
G.add_nodes_from(nodes)
for source, target, weight in data:
    G.add_edge(source, target, weight=weight)

hdeg_centrality = hdegree_centrality(G, 'weight')
print(hdeg_centrality){% endraw %}{% endhighlight %}

{% include components/heading.html heading='H-Centralization' level=3 %}
The H-degree allows for developers to quantify the edge weight distribution of network in graphs using the H-centralization $$ C_h $$.  If the H-centralization of a network is high, a subset of the nodes in the network have higher degree and higher edge weights than the rest of the network.  If the H-centralization is low, then the edges and edge weight are distributed more evenly between all the nodes in the network.

<blockquote markdown="1">

**Definition 3**  In a weighted network $$ G $$ with $$ N $$ nodes, the h-centralization, 
$$ C_h(G) $$ of this network is

$$ C_h(G) = \Large{ \sum_{i=1}^N [\text{MAX}(G) - d_h(n_i)] \over (N - 1)(N - 2) } $$


where $$ d_h(n) $$ is the h-degree of node $$ n $$.  h-Centrality is just a normalized form of the h-degree.

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S1751157711000691">h-Degree as a basic measure in weighted networks</a></cite>

</footer>
</blockquote>

The directed H-centralization measures for directed networks quantify the distribution of In/Out-edges and the edge-weights in In/Out edges.  The equations for calculating these measures are very similar to the undirected H-centralization and are quoted from the original paper below:

<blockquote markdown="1" cite="https://www.sciencedirect.com/science/article/pii/S1751157712000508">

**Definition 6.** In a directed weighted network with $$ N $$ nodes ($$ N > 1 $$), the In-h-centralization ($$ C_{hI}(G)  $$) of this network is defined as:

$$ C_{hI}(G) = \Large{ \sum_{i=1}^N [\text{MAX}_I(G) - d_{hI}(n_i)] \over (N - 1)^2 } $$


**Definition 7.** In a directed weighted network with $$ N $$ nodes ($$ N > 1 $$), the Out-h-centralization ($$ C_{hO}(G)  $$) of this network is defined as:

$$ C_{hO}(G) = \Large{ \sum_{i=1}^N [\text{MAX}_O(G) - d_{hO}(n_i)] \over (N - 1)^2 } $$

where the $$ C_I(n) $$ and $$ C_O(n) $$ denote the in-degree centrality and out-degree centrality, respectively.

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S1751157712000508">Exploring the directed h-degree in directed weighted networks</a></cite>
</footer>
</blockquote>

These H-centralization measures allow developers to quantify and compare the degree of total centralization, and quantify the in/out centralizations within networks as a method to quantify the differences in distributions of degrees and edge weights between the nodes in networks.

{% highlight python %}{% raw %}def hdegree_centralization(G, attribute, **kwargs):
    """
    Describes the distribution of edge weights in a network.

    Parameters
    ----------
    G: graph
       A networkx graph
    attribute: object
       The edge attribute used to determine strength of a node

    Keyword Parameters
    ------------------
    in_edges: boolean
       Indicates if in edges should be considered for a node in a directed
       graph.  If both in_edges and out_edges are the same, both will be
       considered.
    out_edges: boolean
       Indicates if out edges should be considered for a node in a directed
       graph.  If both in_edges and out_edges are the same, both will be
       considered.

    Returns
    -------
    float: h-degree centralization of the given graph

    References
    ----------
    .. [1]  Zhao, S. X., Rousseau, R., & Ye, F. Y. (2011). H-Degree as a basic
       measure in weighted networks. Journal of Informetrics, 5(4), 668–677.
       https://www.sciencedirect.com/science/article/abs/pii/S1751157711000691

    .. [2]  S.X. Zhao, F.Y. Ye, Exploring the directed h-degree in directed
       weighted networks, Journal of Informetics 6 (2012) 619–630.
       https://www.sciencedirect.com/science/article/pii/S1751157712000508
    """
    directed = kwargs.get("in_edges", False) ^ kwargs.get("out_edges", False)

    if not G.is_directed() and directed:
        raise ValueError(
            "Cannot determine directed h-centralization on a undirected graph"
        )
    hdegrees = [hdegree(G, node, attribute, **kwargs) for node in G.nodes()]
    node_count = G.number_of_nodes()
    n1 = node_count - 1
    max_value = max(hdegrees)
    if G.is_directed() and directed:
        denominator = n1 ** 2
    else:
        n2 = node_count - 2
        denominator = float(n1 * n2)

    numerator = sum(max_value - value for value in hdegrees)
    return numerator / denominator{% endraw %}{% endhighlight %}

The `hdegree_centralization` function can be used as follows:

{% highlight python %}{% raw %}import networkx as nx


data = (
    ('A', 'B', 5),
    ('A', 'C', 3),
    ('A', 'F', 1),
    ('A', 'G', 1),
    ('A', 'H', 3),
    ('B', 'D', 2),
    ('C', 'D', 1),
    ('D', 'E', 2),
)
nodes = 'ABCDEFGH'
G = nx.Graph()
G.add_nodes_from(nodes)
for source, target, weight in data:
    G.add_edge(source, target, weight=weight)

hdeg_centralization = hdegree_centralization(G, 'weight')
print(hdeg_centralization)  # 0.2857142857142857{% endraw %}{% endhighlight %}

{% raw %}
<div class="card my-4" id="widget-centralization" style="--w-blue:#2a78d6;--w-orange:#eb6834">
  <div class="card-header fw-semibold">Try it: how centralized is it?</div>
  <div class="card-body">
    <p class="small text-body-secondary mb-3">Centralization adds up how far every node falls short of the top node, then divides by the largest total possible. Change the shape of the network and the strength of its ties.</p>
    <div class="row g-3 align-items-end mb-2">
      <div class="col-sm-4"><label class="form-label small mb-1" for="centralization-shape">Network</label>
        <select class="form-select form-select-sm" id="centralization-shape"><option value="star">Star</option><option value="hubs">Two hubs</option><option value="ring">Ring</option><option value="complete">Everyone connected</option></select></div>
      <div class="col-sm-4"><label class="form-label small mb-0" for="centralization-weight">Weight of every tie: <strong data-out="weight"></strong></label><input type="range" class="form-range" id="centralization-weight" min="1" max="8" step="1" value="7"></div>
      <div class="col-sm-4"><label class="form-label small mb-1" for="centralization-measure">Based on</label>
        <select class="form-select form-select-sm" id="centralization-measure"><option value="h">H-degree</option><option value="c">Communication centrality</option></select></div>
    </div>
    <div class="row g-2 align-items-center">
      <div class="col-sm-6"><div data-graph style="height:290px" role="img" aria-label="Network with nodes sized by score"></div></div>
      <div class="col-sm-6">
        <div aria-live="polite"><span class="fs-2 fw-semibold" data-out="score"></span> <span class="small text-body-secondary" data-out="sum"></span></div>
        <div class="d-flex gap-3 small mb-1">
          <span><svg width="12" height="12" aria-hidden="true"><rect width="12" height="12" rx="2" fill="var(--w-blue)"></rect></svg> Score</span>
          <span><svg width="12" height="12" aria-hidden="true"><rect x="1" y="1" width="10" height="10" rx="2" fill="none" stroke="var(--w-orange)" stroke-width="2"></rect></svg> Gap to the top node</span>
        </div>
        <div data-chart></div>
      </div>
    </div>
    <p class="small mb-0 mt-2" data-out="message"></p>
  </div>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-centralization');
  const out = (name) => root.querySelector(`[data-out="${name}"]`);
  const container = root.querySelector('[data-graph]');
  const chart = root.querySelector('[data-chart]');
  const shape = root.querySelector('#centralization-shape');
  const weight = root.querySelector('#centralization-weight');
  const measure = root.querySelector('#centralization-measure');
  const N = 8;
  const circle = (i, count, cx = 0.5, cy = 0.5, r = 0.5, turn = 0) => {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2 + turn;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };
  const SHAPES = {
    star: { nodes: [{ x: 0.5, y: 0.5 }, ...d3.range(7).map((i) => circle(i, 7))], edges: d3.range(1, 8).map((i) => [0, i]) },
    hubs: { nodes: [{ x: 0.32, y: 0.5 }, { x: 0.68, y: 0.5 }, { x: 0.15, y: 0.05 }, { x: 0, y: 0.5 }, { x: 0.15, y: 0.95 }, { x: 0.85, y: 0.05 }, { x: 1, y: 0.5 }, { x: 0.85, y: 0.95 }], edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6], [1, 7]] },
    ring: { nodes: d3.range(N).map((i) => circle(i, N)), edges: d3.range(N).map((i) => [i, (i + 1) % N]) },
    complete: { nodes: d3.range(N).map((i) => circle(i, N)), edges: d3.cross(d3.range(N), d3.range(N)).filter(([a, b]) => a < b) }
  };
  let nodes = SHAPES.star.nodes;

  /* The largest h such that at least h of the values are h or more. */
  const hIndex = (values) => d3.sort(values, d3.descending).filter((value, i) => value >= i + 1).length;

  const cy = cytoscape({
    container,
    elements: d3.range(N).map((i) => ({ data: { id: `n${i}`, label: String.fromCharCode(65 + i), size: 24 } })),
    layout: { name: 'preset', fit: false },
    userZoomingEnabled: false, userPanningEnabled: false, boxSelectionEnabled: false, autoungrabify: true
  });
  /* Positions are fractions of the space available. */
  const place = () => {
    cy.resize();
    const fitX = d3.scaleLinear([0, 1], [30, cy.width() - 30]);
    const fitY = d3.scaleLinear([0, 1], [24, cy.height() - 44]);
    cy.batch(() => nodes.forEach((n, i) => cy.getElementById(`n${i}`).position({ x: fitX(n.x), y: fitY(n.y) })));
    cy.viewport({ zoom: 1, pan: { x: 0, y: 0 } });
  };
  const applyTheme = () => {
    const css = getComputedStyle(root);
    const ink = css.getPropertyValue('--bs-body-color').trim() || '#212529';
    const surface = css.getPropertyValue('--bs-body-bg').trim() || '#ffffff';
    cy.style([
      { selector: 'node', style: { width: 'data(size)', height: 'data(size)', 'background-color': '#8a929a', label: 'data(label)', color: ink, 'font-size': 14, 'text-wrap': 'wrap', 'text-valign': 'bottom', 'text-margin-y': 4, 'text-outline-width': 2, 'text-outline-color': surface, 'transition-property': 'width, height', 'transition-duration': window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 400 } },
      { selector: 'edge', style: { width: 'data(width)', 'line-color': '#8a929a', 'target-arrow-color': '#8a929a', 'curve-style': 'bezier', opacity: 0.6 } },
      { selector: 'node', style: { 'background-color': '#2a78d6' } }
    ]);
  };

  const height = 210;
  const svg = d3.select(chart).append('svg').attr('width', '100%').attr('height', height).attr('role', 'img').attr('aria-label', 'Score and gap for each node');
  const axis = svg.append('g').attr('color', 'var(--bs-secondary-color)');
  const rows = svg.append('g').attr('font-size', 12).attr('fill', 'var(--bs-body-color)');
  let width = 0;
  let scores = [];

  const draw = () => {
    if (!width) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const x = d3.scaleLinear([0, N - 1], [20, width - 12]);
    const y = d3.scaleBand(d3.range(N), [0, height - 22]).padding(0.25);
    const top = d3.max(scores);
    axis.attr('transform', `translate(0,${height - 20})`).call(d3.axisBottom(x).ticks(N - 1).tickFormat(d3.format('d')).tickSizeOuter(0)).style('font-size', '12px');
    const row = rows.selectAll('g').data(scores).join((enter) => {
      const g = enter.append('g');
      g.append('text').attr('x', 0).attr('dy', '0.35em');
      g.append('rect').attr('class', 'gap').attr('rx', 2).attr('fill', 'none').attr('stroke', 'var(--w-orange)').attr('stroke-width', 1.5);
      g.append('rect').attr('class', 'score').attr('rx', 2).attr('fill', 'var(--w-blue)');
      return g;
    });
    row.select('text').attr('y', (d, i) => y(i) + y.bandwidth() / 2).text((d, i) => String.fromCharCode(65 + i));
    row.select('.gap').attr('y', (d, i) => y(i) + 1).attr('height', y.bandwidth() - 2).attr('visibility', (d) => (d < top ? 'visible' : 'hidden'))
      .transition().duration(calm ? 0 : 400).attr('x', (d) => x(d) + 2).attr('width', (d) => Math.max(0, x(top) - x(d) - 3));
    row.select('.score').attr('x', x(0)).attr('y', (d, i) => y(i)).attr('height', y.bandwidth()).transition().duration(calm ? 0 : 400).attr('width', (d) => x(d) - x(0));
  };

  const update = () => {
    const { edges } = SHAPES[shape.value];
    const w = +weight.value;
    const neighbors = d3.range(N).map((n) => edges.filter((e) => e.includes(n)).map(([a, b]) => (a === n ? b : a)));
    const hDegrees = neighbors.map((list) => hIndex(list.map(() => w)));
    scores = measure.value === 'h' ? hDegrees : neighbors.map((list) => hIndex(list.map((n) => w * hDegrees[n])));
    const top = d3.max(scores);
    const gaps = d3.sum(scores, (s) => top - s);
    const most = (N - 1) * (N - 2);
    const result = gaps / most;

    cy.batch(() => {
      cy.edges().remove();
      cy.add(edges.map(([a, b]) => ({ group: 'edges', data: { source: `n${a}`, target: `n${b}`, width: 0.5 + w * 0.5 } })));
      scores.forEach((s, i) => cy.getElementById(`n${i}`).data('size', 14 + s * 4));
    });
    nodes = SHAPES[shape.value].nodes;
    place();
    out('weight').textContent = w;
    out('score').textContent = result.toFixed(2);
    out('sum').textContent = `= gaps of ${gaps} ÷ largest possible ${most}`;
    out('message').textContent = result === 0
      ? (shape.value === 'star' ? 'Zero, even though this is a star. The ties are too weak for the hub’s many connections to count.' : 'Zero: every node scores the same, so nobody stands out.')
      : result === 1 ? 'The most centralized a network this size can be: one strong hub, and everyone else depends on it.'
        : shape.value === 'star' ? 'The hub stands out, but stronger ties would make it stand out more.'
          : 'Some nodes stand out, but the importance is shared between two hubs.';
    draw();
  };
  [shape, measure].forEach((input) => input.addEventListener('change', update));
  weight.addEventListener('input', update);
  new ResizeObserver(place).observe(container);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-bs-theme'] });
  new ResizeObserver(() => {
    if (chart.clientWidth && chart.clientWidth !== width) { width = chart.clientWidth; draw(); }
  }).observe(chart);

  applyTheme();
  update();
});
</script>
{% endraw %}

{% include components/heading.html heading='Communication Centrality' level=2 %}

The H-degree eventually led to the development of the communication centrality , which bases the index of a node on the relationships of it's neighbors weighted by the node's relationship with it's neighbor.  Simply, this measure recognizes that having well-connected neighbors is not valuable to a node, unless they have strong relationships to those neighbors.

<blockquote markdown="1" cite="https://www.sciencedirect.com/science/article/pii/S0378437113006870">
**Definition 1** (<i>Communication Centrality</i>). The communication centrality $$ c(x) $$ of node $$ x $$ is the largest integer $$ k $$ such that the node $$ x $$ has at least $$ k $$ neighbor nodes satisfying the product of each node’s h-degree and the weight of the edge linked with
node $$ x $$ is no fewer than $$ k $$.

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S0378437113006870">A centrality measure for communication ability in weighted network</a></cite>
</footer>
</blockquote>

In the context of a communications network, weights can be thought of as an indicator of the ease of communication, or cheapness of communication costs between two nodes.  The degree of a node indicates how many communication channels a node has with other nodes in the network.  Together, these indicate the ease of which a information can flow to/from a node and it's neighbors in a network.

Communication centrality does not make assumptions about how information flows/diffuses through a graph.  This is an important attribute, as how information, goods, etc. flow throughout a graph is a key component to whether a centrality measure can be meaningfully applied.  For example, in a computer network, packets always take the shortest path between their source and destination and may not replicated, making closeness centrality and betweenness centrality optimal measures as they are calculated based on the shortest path between nodes. However, gossip, another valid form of communication, is spread randomly,  can be spread by multiple gossipers simultaneously and has no target destination, so closeness and betweenness centrality would not be effective as they do not accurately assume how information flows in a network of gossip. A directed, random-walk version of betweenness is in [Directed Random Walk Betweenness Centrality]({% link blog/_posts/2026-08-24-directed-random-walk-betweenness.md %}).

{% raw %}
<div class="card my-4" id="widget-flow">
  <div class="card-header fw-semibold">Try it: packets or gossip?</div>
  <div class="card-body">
    <p class="small text-body-secondary mb-3">Two groups are joined by Kim, and by a longer chain through Lee and Mo. Bigger means more important. Switch what is moving through the network, then strengthen the chain.</p>
    <div class="row g-3 align-items-end mb-2">
      <div class="col-md-7">
        <div class="btn-group btn-group-sm flex-wrap" role="group" aria-label="Measure">
          <input type="radio" class="btn-check" name="flow-measure" id="flow-packets" value="packets" checked autocomplete="off"><label class="btn btn-outline-primary" for="flow-packets">Packets</label>
          <input type="radio" class="btn-check" name="flow-measure" id="flow-gossip" value="gossip" autocomplete="off"><label class="btn btn-outline-primary" for="flow-gossip">Gossip</label>
          <input type="radio" class="btn-check" name="flow-measure" id="flow-communication" value="communication" autocomplete="off"><label class="btn btn-outline-primary" for="flow-communication">Communication centrality</label>
        </div>
      </div>
      <div class="col-md-5"><label class="form-label small mb-0" for="flow-chain">Strength of the Lee and Mo chain: <strong data-out="chain"></strong></label><input type="range" class="form-range" id="flow-chain" min="1" max="9" step="1" value="3"></div>
    </div>
    <div data-graph style="height:320px" role="img" aria-label="Two groups joined by two routes"></div>
    <p class="mb-1" data-out="top" aria-live="polite"></p>
    <p class="small text-body-secondary mb-0" data-out="message"></p>
  </div>
</div>
<script>
document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('widget-flow');
  const out = (name) => root.querySelector(`[data-out="${name}"]`);
  const container = root.querySelector('[data-graph]');
  const chain = root.querySelector('#flow-chain');

  let Petgraph;
  try {
    Petgraph = await PetgraphWasm.load();
  } catch (error) {
    console.error(error);
    out('top').textContent = 'This widget could not load its graph library.';
    return;
  }

  /* Array position doubles as the petgraph node index. */
  const nodes = [
    { name: 'Ana', x: 0, y: 0.05 }, { name: 'Ben', x: 0, y: 0.62 }, { name: 'Cleo', x: 0.24, y: 0.3 }, { name: 'Dev', x: 0.2, y: 0.95 },
    { name: 'Kim', x: 0.5, y: 0.12 }, { name: 'Lee', x: 0.4, y: 0.8 }, { name: 'Mo', x: 0.6, y: 0.8 },
    { name: 'Edie', x: 0.76, y: 0.3 }, { name: 'Finn', x: 1, y: 0.05 }, { name: 'Gita', x: 1, y: 0.62 }, { name: 'Hal', x: 0.8, y: 0.95 }
  ];
  const CHAIN = [[2, 5], [5, 6], [6, 7]];
  const ties = () => [
    [0, 1, 3], [0, 2, 5], [1, 2, 4], [1, 3, 3], [2, 3, 4],
    [7, 8, 5], [7, 9, 4], [8, 9, 3], [9, 10, 3], [7, 10, 4],
    [2, 4, 3], [4, 7, 3],
    ...CHAIN.map((e) => [...e, +chain.value])
  ];
  const graphOf = (edges, weights) => Petgraph.Ungraph.fromNodesAndEdges(
    new Float64Array(nodes.length),
    Uint32Array.from(edges, (e) => e[0]),
    Uint32Array.from(edges, (e) => e[1]),
    Float64Array.from(weights)
  );
  const inNodeOrder = (result) => {
    const values = Array(nodes.length).fill(0);
    const { nodes: ids, scores } = result;
    ids.forEach((id, i) => { values[id] = scores[i]; });
    return values;
  };
  /* The largest h such that at least h of the values are h or more. */
  const hIndex = (values) => d3.sort(values, d3.descending).filter((value, i) => value >= i + 1).length;

  const MEASURES = {
    /* betweennessCentrality reads weights as distances, so a strong tie has to become a short one. */
    packets: (edges) => inNodeOrder(graphOf(edges, edges.map((e) => 1 / e[2])).betweennessCentrality(true, true)),
    /* currentFlowBetweenness reads weights as ease of flow, so they can be used as they are. */
    gossip: (edges) => inNodeOrder(graphOf(edges, edges.map((e) => e[2])).currentFlowBetweenness(true, true)),
    communication: (edges) => {
      const links = nodes.map((n, i) => edges.filter((e) => e[0] === i || e[1] === i).map(([a, b, w]) => ({ id: a === i ? b : a, w })));
      const hDegrees = links.map((list) => hIndex(list.map((l) => l.w)));
      return links.map((list) => hIndex(list.map((l) => l.w * hDegrees[l.id])));
    }
  };

  const cy = cytoscape({
    container,
    elements: nodes.map((n, i) => ({ data: { id: `n${i}`, label: n.name, size: 20 } })),
    layout: { name: 'preset', fit: false },
    userZoomingEnabled: false, userPanningEnabled: false, boxSelectionEnabled: false, autoungrabify: true
  });
  /* Positions are fractions of the space available, turned on their side on narrow screens. */
  const place = () => {
    const narrow = container.clientWidth < 480;
    container.style.height = narrow ? '460px' : '320px';
    cy.resize();
    const fitX = d3.scaleLinear([0, 1], [40, cy.width() - 40]);
    const fitY = d3.scaleLinear([0, 1], [34, cy.height() - 58]);
    cy.batch(() => nodes.forEach((n, i) => cy.getElementById(`n${i}`).position({ x: fitX(narrow ? n.y : n.x), y: fitY(narrow ? n.x : n.y) })));
    cy.viewport({ zoom: 1, pan: { x: 0, y: 0 } });
  };
  const applyTheme = () => {
    const css = getComputedStyle(root);
    const ink = css.getPropertyValue('--bs-body-color').trim() || '#212529';
    const surface = css.getPropertyValue('--bs-body-bg').trim() || '#ffffff';
    cy.style([
      { selector: 'node', style: { width: 'data(size)', height: 'data(size)', 'background-color': '#8a929a', label: 'data(label)', color: ink, 'font-size': 14, 'text-wrap': 'wrap', 'text-valign': 'bottom', 'text-margin-y': 4, 'text-outline-width': 2, 'text-outline-color': surface, 'transition-property': 'width, height', 'transition-duration': window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 400 } },
      { selector: 'edge', style: { width: 'data(width)', 'line-color': '#8a929a', 'target-arrow-color': '#8a929a', 'curve-style': 'bezier', opacity: 0.6 } },
      { selector: 'node.route', style: { 'background-color': '#eb6834' } },
      { selector: 'node.group', style: { 'background-color': '#2a78d6' } }
    ]);
  };

  const update = () => {
    const kind = root.querySelector('input[name="flow-measure"]:checked').value;
    const edges = ties();
    const values = MEASURES[kind](edges);
    const highest = d3.max(values);
    const format = kind === 'communication' ? d3.format('d') : d3.format('.2f');
    cy.batch(() => {
      cy.edges().remove();
      cy.add(edges.map(([a, b, w]) => ({ group: 'edges', data: { source: `n${a}`, target: `n${b}`, width: 0.5 + w * 0.6 } })));
      nodes.forEach((n, i) => cy.getElementById(`n${i}`).data({ size: 10 + 40 * Math.sqrt(values[i] / highest), label: `${n.name}\n${format(values[i])}` }).classes(i >= 4 && i <= 6 ? 'route' : 'group'));
    });
    out('chain').textContent = chain.value;
    out('top').innerHTML = `Between the groups: <strong>Kim ${format(values[4])}</strong>, <strong>Lee ${format(values[5])}</strong>, <strong>Mo ${format(values[6])}</strong>.`;
    const crossing = values[4] > values[5];
    out('message').textContent = {
      packets: `Packets always take the shortest route, so ${crossing ? 'all traffic between the groups goes through Kim, and the chain only carries messages for Lee and Mo themselves' : 'all traffic between the groups goes through Lee and Mo, and Kim is left out'}. The switch is sudden. (Weighted betweenness centrality.)`,
      gossip: 'Gossip wanders, so both routes carry some of it, and strengthening the chain shifts it gradually. (Random-walk betweenness centrality.)',
      communication: 'Communication centrality only looks at each person’s ties and their neighbors’ h-degrees. It rewards well-connected members of the groups, and it does not notice that Kim or the chain hold the network together.'
    }[kind];
  };
  root.querySelectorAll('input[name="flow-measure"]').forEach((input) => input.addEventListener('change', update));
  chain.addEventListener('input', update);
  new ResizeObserver(place).observe(container);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-bs-theme'] });

  applyTheme();
  place();
  update();
});
</script>
{% endraw %}

Communication centrality of a node can be normalized based on the size of the network, making communication centrality comparable across networks.  The normalized form of communication centrality is denoted as $$ C_c $$-centrality.

<blockquote markdown="1" cite="https://www.sciencedirect.com/science/article/pii/S0378437113006870">
In a weighted network with $$ N $$ nodes, the $$ c_c $$-centrality, $$ C_c $$,  of node $$ x $$ is defined as: $$ C_c (x) =  \Large{ c(x) \over (N − 1) } $$, here $$ N − 1 $$ is the maximum value attained by communication centrality $$ c(x) $$.

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S0378437113006870">A centrality measure for communication ability in weighted network</a></cite>
</footer>
</blockquote>

{% highlight python %}{% raw %}def communication_centrality(G, attribute, normalize=True):
    """
    Calculates communication centrality of an undirected graph

    Parameters
    ----------
    G: graph
       A networkx graph
    attribute: object
       The edge attribute used to determine communication ability of a node
    normalize: boolean
       Indicates if the communication_centrality should be normalized

    Returns
    -------
    dict: communication centralities of the nodes in graph G

    References
    ----------
    .. [1] Zhai L, Yan X, Zhang G. 2013. A centrality measure for communication
       ability in weighted network. Physica A: Statistical Mechanics and its
       Applications, 392(23): 6107-6117
       https://www.sciencedirect.com/science/article/pii/S0378437113006870
    """
    if G.is_directed():
        raise ValueError(
            "Communication centrality is only defined for undirected graphs"
        )

    hdegrees = dict()
    values = dict()
    for node in G.nodes():
        hdegrees[node] = hdegree(G, node, attribute)
        values[node] = []

    for node, neighbor in G.edges:
        edge_value = G.get_edge_data(node, neighbor)[attribute]

        node_value = edge_value * hdegrees[neighbor]
        values[node].append(node_value)

        neighbor_value = edge_value * hdegrees[node]
        values[neighbor].append(neighbor_value)

    node_count = G.number_of_nodes()
    outputs = dict()
    for node in G.nodes():
        node_output = _h_index_helper(values[node])
        if normalize:
            outputs[node] = node_output / float(node_count - 1)
        else:
            outputs[node] = node_output
    return outputs{% endraw %}{% endhighlight %}

The `communication_centrality` function can be used as follows:

{% highlight python %}{% raw %}import networkx as nx


data = (
    ('A', 'B', 5),
    ('A', 'C', 3),
    ('A', 'F', 1),
    ('A', 'G', 1),
    ('A', 'H', 3),
    ('B', 'D', 2),
    ('C', 'D', 1),
    ('D', 'E', 2),
)
nodes = 'ABCDEFGH'
G = nx.Graph()
G.add_nodes_from(nodes)
for source, target, weight in data:
    G.add_edge(source, target, weight=weight)

comm_centrality = communication_centrality(G, 'weight', normalize=False)
comm_centrality_norm = communication_centrality(G, 'weight', normalize=True)
print(comm_centrality)
print(comm_centrality_norm){% endraw %}{% endhighlight %}

As with H-degree, communication centrality offers a method for measuring the overall distribution of communication ability/costs using a $$ C_c $$-centralization function.  As with H-centralization, a high $$ C_c $$-centralization value indicates that a subset of nodes are highly communicable with low communication costs in the network, and a low $$ C_c $$-centralization value indicates that most of the nodes are equally communicable and have similar communication costs.  You can see this by switching the widget in the H-Centralization section to communication centrality.

<blockquote markdown="1" cite="https://www.sciencedirect.com/science/article/pii/S0378437113006870">

**Definition 4**. In a weighted network $$ G $$ with $$ N $$ nodes, the $$ C_c $$ -centralization, $$ C_c( G ) $$ of this network is

$$ C_c(G) = \Large{ \sum_{i = 1}^N (\max(G) - c(x_i) \over (N - 1)(N - 2) } $$

Here $$ c( x_i ) $$ represents the communication centrality of node $$ x_i $$.  The denominator of Eq. (1) is obtained as follows. The largest possible value for $$ \max(G) $$ is $$ N − 1 $$, which can be reached in a star network. Then, there are $$ N − 1 $$ nodes with communication centrality equal to 1, and hence a difference with the largest value of $$ N − 2 $$, leading to a denominator equal to $$ ( N − 1 )( N − 2 ) $$.

<footer>
<cite><a href="https://www.sciencedirect.com/science/article/pii/S0378437113006870">A centrality measure for communication ability in weighted network</a></cite>
</footer>
</blockquote>

In the context of a telecommunications network, the $$ C_c(G) $$ indicates how dependent a network is on specific infrastructure nodes in the network.  In a network with a high $$ C_c(G) $$ value, the network has a subset of instrastructure nodes that have a high number of connection with other network components, and have a large volume of traffic.  If any of those susbset nodes were to fail, it would significantly damage the network and cause a significant impact on the service to customers.  So the $$ C_c(G) $$ metric could be used to as a metric for evaluating the reliability of the structure of a network based on the distribution of services.  While weighted betweenness centrality could also be used to identify bottlenecks, the $$ C_c(G) $$ metric is many orders of magnitude faster and is moderately correlated with betweenness centrality.

{% highlight python %}{% raw %}def c_centralization(G, attribute, **kwargs):
    """
    Calculates the C_c centrality of the whole network

    Parameters
    ----------
    G: graph
       A networkx graph
    attribute: object
       The edge attribute used to measure communication ability in the graph

    Returns
    -------
    float: C_c centralization of the given graph G

    References
    ----------
    .. [1] Zhai L, Yan X, Zhang G. 2013. A centrality measure for communication
       ability in weighted network. Physica A: Statistical Mechanics and its
       Applications, 392(23): 6107-6117
       https://www.sciencedirect.com/science/article/pii/S0378437113006870
    """
    comm_centrality = communication_centrality(G, attribute, normalize=False)
    node_count = G.number_of_nodes()

    max_g = max(comm_centrality.values())
    numerator = sum(max_g - comm_centrality[node] for node in G.nodes())
    denominator = (node_count - 1) * (node_count - 2)
    return numerator / denominator{% endraw %}{% endhighlight %}

The `c_centralization` function can be used as follows:

{% highlight python %}{% raw %}import networkx as nx


data = (
    ('A', 'B', 5),
    ('A', 'C', 3),
    ('A', 'F', 1),
    ('A', 'G', 1),
    ('A', 'H', 3),
    ('B', 'D', 2),
    ('C', 'D', 1),
    ('D', 'E', 2),
)
nodes = 'ABCDEFGH'
G = nx.Graph()
G.add_nodes_from(nodes)
for source, target, weight in data:
    G.add_edge(source, target, weight=weight)

g_c_centralization = c_centralization(G, 'weight')
print(g_c_centralization)  # 0.2619047619047619{% endraw %}{% endhighlight %}

{% include components/heading.html heading='Summary' level=2 %}

I've presented a couple measures for measuring the connectivity of a node and the distributions of edges and edge weights within a network.  

H-degree measures the connectivity of a node based on it's relationships (edges & edge weights) with it's neighbors.  Communication centrality measures connectivity of a node based on it's edge weight with it's neighbors and the H-degree of those neighbors.  These measures are moderately correlated as H-degree is used when calculating the communication centrality.

You may not be sure how to decide when to use H-degree or communication centrality.  If you are only concerned with thes edges/weights of a node, you should use the H-degree.  If you are concerned with the neighbors as well, you should use the communication centrality.

H-centralitization and communication centralization are graph level measures, that indicates the distribution of H-degree and communication centralities between the nodes in the graph.  If the centralization is higher, the distribution is more unequal, whereas if it is lower, the distribution is more equal.

{% raw %}
<div class="card my-4" id="widget-agree" style="--w-blue:#2a78d6">
  <div class="card-header fw-semibold">Try it: do the measures agree?</div>
  <div class="card-body">
    <p class="small text-body-secondary mb-3">A random network of 60 nodes with random edge weights. Each dot is a node, and a bigger dot is several nodes with the same scores. A rank correlation of 1 means two measures put the nodes in the same order, and 0 means they are unrelated.</p>
    <div class="row g-2 align-items-end mb-3">
      <div class="col-sm-4"><label class="form-label small mb-1" for="agree-network">Network</label><select class="form-select form-select-sm" id="agree-network"><option value="hubs">A few big hubs</option><option value="small">Small world, no big hubs</option></select></div>
      <div class="col-6 col-sm-4"><label class="form-label small mb-1" for="agree-x">Across</label><select class="form-select form-select-sm" id="agree-x"></select></div>
      <div class="col-6 col-sm-4"><label class="form-label small mb-1" for="agree-y">Up</label><select class="form-select form-select-sm" id="agree-y"></select></div>
    </div>
    <div data-chart></div>
    <div class="d-flex flex-wrap gap-3 align-items-center justify-content-between mt-2">
      <div aria-live="polite"><div>Rank correlation in this network: <strong class="fs-5" data-out="one"></strong></div><div class="small text-body-secondary" data-out="many"></div></div>
      <button type="button" class="btn btn-sm btn-primary" data-action="new">New network</button>
    </div>
    <p class="small text-body-secondary mb-0 mt-2">For the path-based measures, a stronger tie counts as a shorter distance.</p>
  </div>
</div>
<script>
document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('widget-agree');
  const out = (name) => root.querySelector(`[data-out="${name}"]`);
  const chart = root.querySelector('[data-chart]');
  const kind = root.querySelector('#agree-network');
  const xSelect = root.querySelector('#agree-x');
  const ySelect = root.querySelector('#agree-y');

  let Petgraph;
  try {
    Petgraph = await PetgraphWasm.load();
  } catch (error) {
    console.error(error);
    out('many').textContent = 'This widget could not load its graph library.';
    return;
  }

  const N = 60;
  const SAMPLES = 20;
  /* The largest h such that at least h of the values are h or more. */
  const hIndex = (values) => d3.sort(values, d3.descending).filter((value, i) => value >= i + 1).length;
  const LABELS = {
    degree: 'Degree', strength: 'Node strength', lobby: 'Lobby index', hdegree: 'H-degree', communication: 'Communication centrality',
    betweenness: 'Betweenness centrality', closeness: 'Closeness centrality', eigenvector: 'Eigenvector centrality'
  };
  const inNodeOrder = (result) => {
    const values = Array(N).fill(0);
    const { nodes: ids, scores } = result;
    ids.forEach((id, i) => { values[id] = scores[i]; });
    return values;
  };

  const cache = new Map();
  const measure = (type, seed) => {
    const key = `${type}-${seed}`;
    if (cache.has(key)) return cache.get(key);
    const graph = type === 'hubs' ? Petgraph.Ungraph.barabasiAlbert(N, 3, seed) : Petgraph.Ungraph.wattsStrogatz(N, 6, 0.2, seed);
    const { sources, targets } = graph.edgeEndpoints();
    const random = d3.randomLcg(seed);
    d3.range(5).forEach(random); /* neighboring seeds start out alike, so skip the first few values */
    /* Many weak ties and a few strong ones, from 1 to 10. */
    const weights = Float64Array.from(sources, () => 1 + Math.floor(10 * random() ** 2));
    const links = d3.range(N).map(() => []);
    sources.forEach((a, i) => { links[a].push({ id: targets[i], w: weights[i] }); links[targets[i]].push({ id: a, w: weights[i] }); });
    const degree = links.map((list) => list.length);
    const hdegree = links.map((list) => hIndex(list.map((l) => l.w)));

    graph.setEdgeWeights(weights);
    const eigenvector = inNodeOrder(graph.eigenvectorCentrality(true, true, 100000, 1e-8));
    graph.setEdgeWeights(weights.map((w) => 1 / w));
    const result = {
      degree,
      strength: links.map((list) => d3.sum(list, (l) => l.w)),
      lobby: links.map((list) => hIndex(list.map((l) => degree[l.id]))),
      hdegree,
      communication: links.map((list) => hIndex(list.map((l) => l.w * hdegree[l.id]))),
      betweenness: inNodeOrder(graph.betweennessCentrality(true, true)),
      closeness: inNodeOrder(graph.closenessCentrality(true, true)),
      eigenvector
    };
    graph.free();
    cache.set(key, result);
    return result;
  };

  /* Spearman: the correlation of the ranks, with tied nodes sharing their average rank. */
  const ranks = (values) => {
    const order = d3.sort(d3.range(values.length), (i) => values[i]);
    const result = Array(values.length);
    d3.groups(order.map((node, position) => ({ node, position })), (d) => values[d.node]).forEach(([, tied]) => {
      const rank = d3.mean(tied, (d) => d.position);
      tied.forEach((d) => { result[d.node] = rank; });
    });
    return result;
  };
  const spearman = (a, b) => {
    const [rankA, rankB] = [ranks(a), ranks(b)];
    const middle = (N - 1) / 2;
    const covariance = d3.sum(rankA, (r, i) => (r - middle) * (rankB[i] - middle));
    return covariance / Math.sqrt(d3.sum(rankA, (r) => (r - middle) ** 2) * d3.sum(rankB, (r) => (r - middle) ** 2));
  };

  const height = 320;
  const margin = { top: 10, right: 14, bottom: 42, left: 58 };
  const svg = d3.select(chart).append('svg').attr('width', '100%').attr('height', height).attr('role', 'img').attr('aria-label', 'Scatter plot of two measures');
  const xAxis = svg.append('g').attr('color', 'var(--bs-secondary-color)');
  const yAxis = svg.append('g').attr('color', 'var(--bs-secondary-color)');
  const dots = svg.append('g');
  const title = () => svg.append('text').attr('font-size', 12).attr('fill', 'var(--bs-secondary-color)').attr('text-anchor', 'middle');
  const xTitle = title();
  const yTitle = title();
  let width = 0;
  let seed = 1;

  const draw = () => {
    if (!width) return;
    const scores = measure(kind.value, seed);
    const [xs, ys] = [scores[xSelect.value], scores[ySelect.value]];
    const scale = (values, range) => {
      const [low, high] = d3.extent(values);
      const pad = (high - low) * 0.06 || 0.5;
      return d3.scaleLinear([low - pad, high + pad], range);
    };
    const x = scale(xs, [margin.left, width - margin.right]);
    const y = scale(ys, [height - margin.bottom, margin.top]);
    const ticks = (s, values, count) => (values.every(Number.isInteger) ? s.ticks(count).filter(Number.isInteger) : s.ticks(count));
    xAxis.attr('transform', `translate(0,${height - margin.bottom})`).call(d3.axisBottom(x).tickValues(ticks(x, xs, 5)).tickFormat(d3.format('~g'))).style('font-size', '12px');
    yAxis.attr('transform', `translate(${margin.left},0)`).call(d3.axisLeft(y).tickValues(ticks(y, ys, 5)).tickFormat(d3.format('~g'))).style('font-size', '12px');
    xTitle.attr('x', (margin.left + width - margin.right) / 2).attr('y', height - 4).text(LABELS[xSelect.value]);
    yTitle.attr('transform', `translate(12,${(margin.top + height - margin.bottom) / 2}) rotate(-90)`).text(LABELS[ySelect.value]);
    const spots = d3.groups(d3.range(N), (i) => `${xs[i]},${ys[i]}`).map(([, group]) => group);
    dots.selectAll('circle').data(spots).join((enter) => enter.append('circle').call((c) => c.append('title')))
      .attr('cx', (g) => x(xs[g[0]])).attr('cy', (g) => y(ys[g[0]])).attr('r', (g) => 4.5 * Math.sqrt(g.length))
      .attr('fill', 'var(--w-blue)').attr('fill-opacity', 0.7).attr('stroke', 'var(--bs-body-bg)')
      .select('title').text((g) => `${g.length} node${g.length === 1 ? '' : 's'}: ${LABELS[xSelect.value]} ${d3.format('.3~g')(xs[g[0]])}, ${LABELS[ySelect.value]} ${d3.format('.3~g')(ys[g[0]])}`);
  };
  const update = () => {
    const pair = (s) => { const m = measure(kind.value, s); return spearman(m[xSelect.value], m[ySelect.value]); };
    const samples = d3.range(1, SAMPLES + 1).map(pair);
    out('one').textContent = pair(seed).toFixed(2);
    out('many').textContent = `Across ${SAMPLES} networks of this kind: ${d3.mean(samples).toFixed(2)} on average, from ${d3.min(samples).toFixed(2)} to ${d3.max(samples).toFixed(2)}.`;
    draw();
  };

  Object.entries(LABELS).forEach(([key, label]) => { xSelect.add(new Option(label, key)); ySelect.add(new Option(label, key)); });
  xSelect.value = 'hdegree';
  ySelect.value = 'communication';
  [kind, xSelect, ySelect].forEach((input) => input.addEventListener('change', update));
  root.querySelector('[data-action="new"]').addEventListener('click', () => { seed = (seed % SAMPLES) + 1; update(); });
  new ResizeObserver(() => {
    if (chart.clientWidth && chart.clientWidth !== width) { width = chart.clientWidth; draw(); }
  }).observe(chart);
  update();
});
</script>
{% endraw %}

But sometimes more concrete examples can be more helpful, so here are some applications of the centrality and centralization measures:

*  **Communication Network** A directed graph where each node is an email address, and edges indicate emails sent/received by a user, and the edge weight indicated the frequency of emails.  Alternatives could be telecommunications (Zoom/Microsoft Teams calls), computer networks, etc.
       
    *  **H-degree** - Nodes with high H-degree are involved in communications with many other users and are communicated with often.
    *  **Directed H-degree** - Nodes with a high In-H-degree are users who are contacted by many users and are contacted by them often.  Nodes that have a high Out-H-Degree contact many other users on a very regular basis.
    *  **H-difference** - Users with a negative H-difference are producers, meaning that they initiate more communications than they receive.  Users with a positive H-difference are consumers, meaning they are contacted by more people and more often than they contact others.  The degree to which the H-difference is negative or positive indicates the magnitude of their role as a producer/consumer.
    *  **H-degree centrality** - A high H-degree centrality indicates that the user has sent/received more emails from a high proportion of the overall network.
    *  **H-centralization** - If the network has a high H-centralization, then a subset of the users are driving most of the communications, as consumers or producers of many communications.  If the H-degree is low, each user produces/receive a more equal amount of communications.
    *  **Communication Centrality** - A high communication centrality indicates that an email address sends/receives emails from other email addresses that 
also send/receive many emails from many email addresses in the network.
    *  **Communication centralization** - A high communication centralization in a trade network means that some email addresses in the network send/receive much more email from other email addresses from emails that are well-connected and have high volumes of emails.
*  **Trade Network** A directed graph where each node is a entity (person/organization), and edges indicate a transfer of goods sent/received by a entity, and the edge weight indicate the sum of the transaction values of goods that have been sent/received.
       
    *  **H-degree** - Nodes with a high H-degree trade with many other entities with large total transaction values.
    *  **Directed H-degree** - A high In-H-degree indicates that an entity receives goods from many entities and pays larger transaction costs.  A high Out-H-degree indicates that an entity sends goods to many entities with large transaction costs.
    *  **H-difference** - A negative H-difference indicates that an entity sends out more goods that it receives from other entities.  A positive H-difference indicates that the an entity receives more goods that it sends to other entities.  The magnitude of these relationships is determined by the distance of the H-difference from 0.
    *  **H-degree centrality** - A high H-degree centrality indicates that an entity has established high value trade with a high proportion of the entities in the overall network.
    *  **H-centralization** - A trade network with a high H-centralization indicates that a subset of the entities in the network dominate the trade network in terms of trading partners and in money sent/received.  If the H-centralization is low, then there are fewer/no dominant players in the trade network.
    *  **Communication Centrality** - A high communication centrality indicates that an entity trades heavily with many other entities with many trading partners and large transaction values.
    *  **Communication centralization** - A high communication centralization indicate that some entities have much better access to high quality trading partners (ex. many partners, high transaction values) throughout the network, as they have strong trading partners with access to other strong trading partners.
 *  **Web Page Network** A directed graph where nodes represent web pages/domains.  Edges represent links from one page/domain to another.  The edge weight indicates the number of links that exist.
       
    *  **H-degree** - Pages/domains with a high H-degree link to/are linked to by many other pages/domains in the network and are linked to many times by each page.
    *  **Directed H-degree** - Pages/domains with a high In-H-degree are linked to by many other pages/domains and each page/domain has many links to them.  A high Out-H-degree indicates that the page/domain links to many other web pages/domains and links to them often.
    *  **H-difference** - An H-difference of 0 indicates that the page/domain links to other sites about as often as they link to it.  A positive H-difference indicates that the page/domain is linked to more often than it links to other neighbors, which would imply that it has a strong reputation.  A negative H-difference indicates that the page/domain links to other sites more often than it is linked to by others.  This would imply that it does not have a strong reputation.
    *  **H-degree centrality** - A high H-degree centrality indicates that a page/domain has more links to/from a high proportion of the pages/domains in the overall network
    *  **H-centralization** - If the In-H-centralization is high, it means that a subset of pages/domains are linked to more than the rest of the pages/domains in the network.  A high Out-H-centralization indicates that a subset of pages are linking to more of the pages in the network than the rest of the pages/domains in the network.  A high H-centralization would  mean either the In-H-centralization is high or the Out-H-centralization is high.
    *  **Communication Centrality** - A high communication centrality indicates that a page/domain has more links to/from pages that also have more links to/from them.
    *  **Communication centralization** - A high communication centralization value in the network means that some pages/domains in the network are more accessible than others, as they have many links to/from other pages/domains that also have many links.   
 *  **Transportation Network** A direct graph where nodes represent physical locations.  Edges represent lanes of transportation directly connecting two physical locations and edge weights represent the volume of users of the transportation path.  For example, airports, roads, sea lanes, etc.
       
    *  **H-degree** - A high H-degree indicates that a location has many high traffic paths directly to/from it.
    *  **Directed H-degree** - A high In-H-degree indicates that the location has many direct routes to it with a high volume of traffic going to the location.  A high Out-H-degree indicates that the location has many routes with traffic leading away from the location.
    *  **H-difference** - A negative H-difference indicates that the location has more routes with a high volume leading away from it than towards it.  A positive H-difference indicates that the location has a more routes with a high volume of traffic leading towards it.  An H-difference near 0 indicates that the number of routes/traffic to/from the location is about the same, which may indicate that it is a way-point for travelers.
    *  **H-degree centrality** - A high H-degree centrality indicates that an locations has created many direct high volume routes with a high proportion of the locations in the overall network
    *  **H-centralization** - A high In-H-centralization indicates that the network has some locations that are more easily accessible and with higher volume of destination traffic.  A high Out-H-centralization indicates that the network has some locations that are more highly accessible and with high traffic heading away from it.
    *  **Communication Centrality** - A high communication centrality indicates a location has many high volume routes that also have many high-volume routes.
    *  **Communication centralization** - A high communication centrality indicates that the network has more locations that are more easily accessible than others in the network due to having established, high-volume routes with locations with many high volume routes.
 *  **Social Network** A directed graph where nodes represent user/organization profiles.  Edges represent the strength of a relationship, which is determined by the actions a user takes on another profile (comments, likes, etc.) and edge weights represent the frequency of the occurrences.
       
    *  **H-degree** - A high H-degree indicates that the user has a high number of users who they interact with often or who interact with them often.  
    *  **Directed H-degree** - A high In-H-degree indicates that the user is interacted with by many users and is interacted with often. A high Out-H-degree indicates that the user interacts with a large number of users and interacts with many of them very often.
    *  **H-difference** - A negative H-difference indicates that interacts with more people than they interact with.  A positive H-difference indicates that a user is interacted with more than they are interact with others.
    *  **H-degree centrality** - A high H-degree centrality indicates that a user has had more interactions with a higher proportion of the users in the overall network
    *  **H- centralization**  - A social network with a high In-H- centralization indicates that the network has some users that are interacted with more often than the majority of users.  These would be celebrity users.  A high Out-H- centralization indicates that a network has a subset of users that interact with more of the users significantly more than the rest of the users do.  A user with a high H-degree would likely be considered an automated profile
    *  **Communication Centrality** - A high communication centrality indicates that user has many interactions/has been interacted with many other users who have also interacted/been interacted with by many users.
    *  **Communication centralization** - A high communication centrality indicates that the network has many users that are more easily accessible in the network due to having established relationships (many interactions) with other users with many established relationships


The research below made me want to write up this blog post, and I can attribute all the mathematics I've presented to them.  I hope you get as much out of them as I did.

{% include components/heading.html heading='Recommended Reading' level=3 %}

 *  [H-degree as a Basic Measure in Directed Networks](https://www.researchgate.net/publication/220066058_H-Degree_as_a_basic_measure_in_weighted_networks)
 *  [Exploring the directed h-degree in directed weighted networks](https://www.sciencedirect.com/science/article/abs/pii/S1751157712000508)
 *  [**Centrality and Network Flow**](https://www.sciencedirect.com/science/article/abs/pii/S0378873304000693)  (I got a lot out of this one, as it as helped me to think much more critically about when a centrality is applicable and when it is not).
 *  [A centrality measure for communication ability in weighted network](https://www.sciencedirect.com/science/article/abs/pii/S0378437113006870)
 *  [The h-index](https://arxiv.org/abs/2112.02175)