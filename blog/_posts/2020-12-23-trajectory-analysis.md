---
layout: post
title:  "Trajectory Analysis"
description: How to extract information from detail trajectory data, and compare trajectories.
keywords: trajectory,vector,distance,convoy,cluster,stop,segmentation
tags: trajectory math python
---

{% include components/heading.html heading='Overview' level=2 %}

For the last couple of years, I have been working with time series data.  As usual, it started with something I was trying to do that involved race results.  But I discovered for myself that trajectory analysis can be applied to many fields.  In fact, it can be applied to any temporal data that uses vector spaces.  Some of the applications include identifying segments of movement, trajectory clustering, convoy detection, pattern mining, and classification, anomaly detection, and predictions.  In this post, I will only cover segmentation, trajectory clustering, and convoy detection. Convoy and moving-cluster ideas also appear in [Pack Membership and Roles in Race Competitions]({% link blog/_posts/2020-12-26-pack-behavior-classifications-competition.md %}).

{% include components/heading.html heading='Segmentation' level=2 %}

{% include components/heading.html heading='Change Points' level=3 %}

Change point detection is a fundamental technique in time series analysis, particularly crucial in trajectory segmentation. This method aims to identify points in a time series where significant changes occur in the underlying statistical properties of the data. In the context of trajectory segmentation, change point detection helps divide complex paths or movements into distinct, meaningful segments, each potentially representing different behaviors, states, or environmental influences.

The primary goal of change point detection in trajectory analysis is to pinpoint moments where the characteristics of movement undergo substantial shifts. These shifts could manifest as changes in speed, direction, acceleration, or other relevant metrics. By identifying these critical points, analysts can break down complex trajectories into simpler, more homogeneous segments, facilitating deeper insights into the behavior of moving entities, be they vehicles, animals, or even particles in a physical system.

Applications of change point detection in trajectory segmentation span various fields. In transportation, it can help identify different phases of a vehicle's journey, such as stops, turns, or changes in traffic conditions. Wildlife researchers use this technique to analyze animal movements, segmenting paths into behaviors like foraging, resting, or migration. In sports analytics, change point detection can break down an athlete's performance into distinct phases, offering insights into strategy changes or fatigue onset.

The effectiveness of change point detection in trajectory segmentation largely depends on the choice of algorithm and its parameters. Some methods focus on detecting abrupt changes, while others are more sensitive to gradual transitions. The selection of an appropriate algorithm often involves balancing factors such as computational efficiency, sensitivity to different types of changes, and robustness to noise in the data. Common approaches include statistical methods like CUSUM (Cumulative Sum), Bayesian techniques, and machine learning-based algorithms.

One notable algorithm is the E-Divisive Means (EDM) method. EDM is a non-parametric approach to change point detection that excels in identifying multiple change points in multivariate time series data. It works by recursively segmenting the time series, maximizing the difference in multivariate means between adjacent segments. This method is particularly useful in trajectory analysis due to its ability to handle multidimensional data, making it suitable for complex trajectories that involve changes in multiple parameters simultaneously. EDM's strength lies in its flexibility and its capacity to detect both subtle and dramatic changes in trajectory characteristics, making it a valuable tool in diverse applications from urban mobility studies to complex system analysis.


{% highlight python linenos %}{% raw %}
from typing import List, Callable
import tomotopy as tp
import random
import math


class EDivisiveMeans:
    """
    Implements the E-Divisive Means algorithm for detecting change points in multivariate time 
    series data.  This algorithm identifies points in a time series where the statistical
    properties of the data change significantly. It's useful for detecting shifts in trends,
    sudden changes in behavior, or transitions between different states in your data.
    The E-Divisive Means algorithm is a non-parametric method that can detect multiple change
    points in multivariate time series. It works by recursively dividing the time series into
    segments and using an energy statistic to measure the difference between segments.
    Configuration:
    The algorithm can be fine-tuned using two main parameters:
    1. Significance Level (alpha):
       - Controls how strict the algorithm is in declaring a change point
       - Lower values make the algorithm more conservative, detecting only very strong changes
       - Higher values make it more sensitive, potentially detecting more subtle changes
       - Range: 0 < alpha < 1, typically set between 0.01 and 0.1
    2. Minimum Segment Size:
       - Defines the smallest number of data points that can be considered a separate segment
       - Helps prevent the algorithm from detecting changes in very short segments of data
       - Should be set based on the granularity of changes you're interested in and your data's 
         sampling rate
       - Example: If your data is sampled daily and you're not interested in changes that occur 
                  over less than a month, you might set this to 30
    Usage Tips:
    - Start with default values and adjust based on your specific needs and data characteristics
    - If you're getting too many change points, try decreasing alpha or increasing min_segment_size
    - If you're not detecting changes you believe are significant, try increasing alpha or 
      decreasing min_segment_size
    - Remember that the appropriate configuration can vary depending on your data and use case
    Detailed Algorithm Explanation:
    1. Initialization: Start with the entire time series as one segment.
    2. Divide and Compare:
       - For each possible splitting point in the current segment:
         a. Calculate the energy statistic between the two resulting sub-segments.
         b. The energy statistic measures the difference between the multivariate distributions
            of the two sub-segments.
       - Identify the splitting point that maximizes the energy statistic.
    3. Statistical Significance:
       - Perform a permutation test to determine if the best split is statistically significant.
       - This involves randomly shuffling the data many times and comparing the energy statistic
         of these shuffled versions to the original split.
    4. Recursion:
       - If the split is significant:
         a. Add this point to the list of change points.
         b. Recursively apply steps 2-4 to each of the two resulting segments.
    5. Termination:
       - Stop when no more significant change points are found, or when segments become too small
         to be further divided (as defined by min_segment_size).
    Key features:
    1. Non-parametric: Does not assume any specific distribution of the data.
    2. Multivariate: Can handle multidimensional data.
    3. Multiple change points: Can detect multiple change points in a single time series.
    4. Statistical significance: Uses permutation tests to ensure statistical significance of
    detected change points.
    Attributes:
        alpha (float): The significance level for the statistical tests (default: 0.05)
        min_segment_size (int): The minimum size of a segment to consider for splitting (default: 30)
        _energy_cache (dict): A cache to store computed energy statistics for efficiency.
    """

    def __init__(self, alpha=0.05, min_segment_size=30):
        """
        Initialize the E-Divisive Means detector.
        Args:
            alpha (float, optional): The significance level for detecting change points. 
                - Range: 0 < alpha < 1
                - Default: 0.05 (5% significance level)
                - Lower values (e.g., 0.01) make the detector more conservative
                - Higher values (e.g., 0.1) make it more sensitive to changes
            min_segment_size (int, optional): The minimum number of data points required in a segment.
                - Default: 30
                - Represents the smallest chunk of data that can be considered its own segment
                - Should be set based on the minimum timeframe over which you expect meaningful 
                  changes to occur in your data
                - Example: For hourly data, setting this to 24 would mean the smallest detectable 
                           change occurs over a day
        Example usage:
            # Default configuration
            detector = EDivisiveMeans()
            # Custom configuration: More sensitive to changes, allowing smaller segments
            sensitive_detector = EDivisiveMeans(alpha=0.1, min_segment_size=20)
            # Custom configuration: More conservative, requiring larger segments
            conservative_detector = EDivisiveMeans(alpha=0.01, min_segment_size=50)
        """
        self.alpha = alpha
        self.min_segment_size = min_segment_size
        self._energy_cache = {}

    def detect(self, data):
        """
        Detect change points in the given multivariate time series data.
        Args:
            data (list of list): The multivariate time series data. Each inner list represents a data point
                                 with multiple dimensions.
        Returns:
            list: Indices of detected change points.
        """
        self._energy_cache.clear()  # clear energy cache
        change_points = []
        self._recursive_segmentation(data, 0, len(data), change_points)
        self._energy_cache.clear()
        return change_points

    def _recursive_segmentation(self, data, start_index, end_index, change_points):
        """
        Recursively segment the data to find change points.
        Args:
            data (list of list): The multivariate time series data.
            start_index (int): The start index of the current segment.
            end_index (int): The end index of the current segment.
            change_points (list): List to store detected change points.
        """
        if end_index - start_index < 2 * self.min_segment_size:
            return

        max_energy = float('-inf')
        best_split = None

        for i in range(start_index + self.min_segment_size, end_index - self.min_segment_size + 1):
            energy = self._calculate_energy_statistic(data, start_index, i, end_index)
            if energy > max_energy:
                max_energy = energy
                best_split = i

        if best_split is not None and self._is_statistically_significant(data[start_index:end_index], max_energy):
            change_points.append(best_split)
            self._recursive_segmentation(data, start_index, best_split, change_points)
            self._recursive_segmentation(data, best_split, end_index, change_points)

    def _calculate_energy_statistic(self, data, start1, end1, end2):
        """
        Calculate the energy statistic between two segments of the data.
        The energy statistic measures the difference between two multivariate distributions.
        It is defined as:
        E = (2 * n1 * n2 / (n1 + n2)) * ||mean1 - mean2||^2
        where n1 and n2 are the sizes of the two segments, mean1 and mean2 are their respective
        multivariate means, and ||.||^2 is the squared Euclidean norm.
        Args:
            data (list of list): The multivariate time series data.
            start1 (int): Start index of the first segment.
            end1 (int): End index of the first segment (exclusive) / Start index of the second segment.
            end2 (int): End index of the second segment (exclusive).
        Returns:
            float: The calculated energy statistic.
        """
        cache_key = f"{start1},{end1},{end2}"

        # Check if the result is already in the cache
        if cache_key in self._energy_cache:
            return self._energy_cache[cache_key]

        n1 = end1 - start1
        n2 = end2 - end1
        mean1 = self._calculate_mean(data, start1, end1)
        mean2 = self._calculate_mean(data, end1, end2)
        diff = self._subtract_means(mean1, mean2)

        energy = (2 * n1 * n2 / (n1 + n2)) * self._dot_product(diff, diff)

        # Store the result in the cache
        self._energy_cache[cache_key] = energy
        return energy
    
    def _is_statistically_significant(self, segment_data, energy, num_permutations=1000):
        """
        Determine if a split is statistically significant using a permutation test.
        This method uses stratified sampling and adaptive importance sampling to improve
        efficiency while maintaining accuracy.
        Args:
            segment_data (list of list): The data segment to test.
            energy (float): The energy statistic of the proposed split.
            num_permutations (int): The number of permutations to use in the test.
        Returns:
            bool: True if the split is statistically significant, False otherwise.
        """
        segment_size = len(segment_data)
        num_strata = min(10, segment_size)
        strata_size = segment_size // num_strata
        strata = []

        # Create strata based on energy values
        for i in range(num_strata):
            start_index = i * strata_size
            end_index = segment_size if i == num_strata - 1 else (i + 1) * strata_size
            strata.append(segment_data[start_index:end_index])

        num_greater_or_equal = 0
        total_permutations = 0

        # Calculate the maximum number of permutations that could still lead to a significant result
        max_allowed_greater_or_equal = math.floor(self.alpha * num_permutations)

        for i in range(num_permutations):
            selected_stratum = random.choice(strata)
            shuffled_data = self._shuffle(selected_stratum[:])
            max_permuted_energy = float('-inf')

            for j in range(1, len(selected_stratum)):
                perm_energy = self._calculate_energy_statistic(shuffled_data, 0, j, len(selected_stratum))
                max_permuted_energy = max(max_permuted_energy, perm_energy)

            if max_permuted_energy >= energy:
                num_greater_or_equal += 1

            total_permutations += 1

            # Early stopping condition: if we've exceeded the maximum allowed number of greater-or-equal energies
            if num_greater_or_equal > max_allowed_greater_or_equal:
                return False

            # Early stopping condition: if it's impossible to reach significance
            if num_permutations - i + num_greater_or_equal <= max_allowed_greater_or_equal:
                return True

            # Adaptive importance sampling
            if max_permuted_energy >= energy:
                observed_significance = num_greater_or_equal / total_permutations
                additional_permutations = math.floor(num_permutations * max(0.1, observed_significance / self.alpha))
                for k in range(additional_permutations):
                    shuffled_data = self._shuffle(selected_stratum[:])
                    max_permuted_energy = float('-inf')

                    for j in range(1, len(selected_stratum)):
                        perm_energy = self._calculate_energy_statistic(shuffled_data, 0, j, len(selected_stratum))
                        max_permuted_energy = max(max_permuted_energy, perm_energy)

                    if max_permuted_energy >= energy:
                        num_greater_or_equal += 1

                    total_permutations += 1

                    # Check early stopping conditions after each additional permutation
                    if num_greater_or_equal > max_allowed_greater_or_equal:
                        return False
                    if num_permutations - i - k + num_greater_or_equal <= max_allowed_greater_or_equal:
                        return True

        p_value = num_greater_or_equal / total_permutations
        return p_value <= self.alpha

    def _shuffle(self, array):
        """
        Shuffle the given array in-place using the Fisher-Yates algorithm.
        Args:
            array (list): The array to shuffle.
        Returns:
            list: The shuffled array.
        """
        for i in range(len(array) - 1, 0, -1):
            j = random.randint(0, i)
            array[i], array[j] = array[j], array[i]
        return array
    
    def _calculate_mean(self, data, start_index, end_index):
        """
        Calculate the mean of a segment of multivariate data.
        Args:
            data (list of list): The multivariate time series data.
            start_index (int): The start index of the segment.
            end_index (int): The end index of the segment (exclusive).
        Returns:
            list: The mean vector of the segment.
        """
        dimensions = len(data[0])
        mean = [0] * dimensions

        for i in range(start_index, end_index):
            for j in range(dimensions):
                mean[j] += data[i][j]

        for j in range(dimensions):
            mean[j] /= (end_index - start_index)

        return mean
    
    def _subtract_means(self, mean1, mean2):
        """
        Subtract two mean vectors.
        Args:
            mean1 (list): The first mean vector.
            mean2 (list): The second mean vector.
        Returns:
            list: The difference between the two mean vectors.
        """
        return [val1 - val2 for val1, val2 in zip(mean1, mean2)]
    
    def _dot_product(self, v1, v2):
        """
        Calculate the dot product of two vectors.
        Args:
            v1 (list): The first vector.
            v2 (list): The second vector.
        Returns:
            float: The dot product of the two vectors.
        """
        return sum([val1 * val2 for val1, val2 in zip(v1, v2)])

{% endraw %}
{% endhighlight %}

{% include components/widget.html name='change-points' title='Try it: split a run into segments' %}
{% raw %}
<style>
#widget-change-points svg { display: block; width: 100%; }
#widget-change-points svg text { fill: var(--bs-secondary-color); font-size: 12px; pointer-events: none; }
#widget-change-points svg { touch-action: pan-y; cursor: crosshair; }
</style>
<p class="card-text">These are simulated speeds from a run with three real pace changes. Each step tests every possible split of one segment and keeps the best one only if it beats the shuffled data.</p>
<p class="card-text"><strong>Energy</strong> scores a split by how different its two sides are. It is high when the average speeds before and after are far apart and both sides have plenty of points. To rule out luck, the same speeds are shuffled into random order and scored again. Move across the chart to try any split yourself.</p>
<div class="row g-3 mb-2">
<div class="col-12 col-md-4"><label class="form-label mb-0" for="widget-change-points-size">Size of pace changes: <output data-out="size"></output></label><input type="range" class="form-range" id="widget-change-points-size" min="0" max="1.5" step="0.05" value="0.8"></div>
<div class="col-12 col-md-4"><label class="form-label mb-0" for="widget-change-points-alpha">Significance level (alpha): <output data-out="alpha"></output></label><input type="range" class="form-range" id="widget-change-points-alpha" min="0.01" max="0.2" step="0.01" value="0.05"></div>
<div class="col-12 col-md-4"><label class="form-label mb-0" for="widget-change-points-min">Minimum segment size: <output data-out="min"></output></label><input type="range" class="form-range" id="widget-change-points-min" min="5" max="40" step="1" value="8"></div>
</div>
<div class="d-flex flex-wrap gap-2 mb-2">
<button type="button" class="btn btn-sm btn-outline-primary" data-action="previous">Previous test</button>
<button type="button" class="btn btn-sm btn-primary" data-action="next">Next test</button>
<button type="button" class="btn btn-sm btn-outline-secondary" data-action="result">Skip to result</button>
</div>
<p class="mb-2" data-out="status" aria-live="polite"></p>
<div data-chart></div>
<p class="mt-2 mb-0" data-out="detail" style="min-height: 3em"></p>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-change-points');
  const chart = root.querySelector('[data-chart]');
  const status = root.querySelector('[data-out="status"]');
  const detail = root.querySelector('[data-out="detail"]');
  const inputs = { size: root.querySelector('#widget-change-points-size'), alpha: root.querySelector('#widget-change-points-alpha'), min: root.querySelector('#widget-change-points-min') };
  const N = 120;
  const PERMUTATIONS = 199;
  const svg = d3.select(chart).append('svg').attr('role', 'group').attr('tabindex', 0)
    .attr('aria-label', 'Speed over time with detected change points, above the energy of each possible split. Use the left and right arrow keys to try a split.');

  /* Fixed seeds, so the same settings always give the same picture */
  const randomFrom = (seed) => d3.randomLcg(seed);
  const noise = d3.range(N).map(d3.randomNormal.source(randomFrom(0.42))(0, 0.3));
  const levelAt = (i) => (i < 30 ? 0 : i < 62 ? 1 : i < 92 ? 0.2 : 1.6);

  /* Energy of every split of values, using running totals for the averages.
     Splits that leave a side shorter than min are scored but not allowed. */
  function energies(values, min) {
    const n = values.length;
    const total = d3.sum(values);
    const result = [];
    let left = 0;
    for (let i = 1; i < n; i++) {
      left += values[i - 1];
      const before = left / i;
      const after = (total - left) / (n - i);
      result.push({ split: i, before, after, allowed: i >= min && n - i >= min, energy: (2 * i * (n - i) / n) * (before - after) ** 2 });
    }
    return result;
  }
  const bestOf = (curve) => d3.greatest(curve.filter((d) => d.allowed), (d) => d.energy);

  /* The recursion, recorded one test at a time so it can be stepped through */
  function run(data, alpha, min) {
    const steps = [];
    const random = randomFrom(0.7);
    const shuffle = d3.shuffler(random);
    (function recurse(start, end) {
      if (end - start < 2 * min) return;
      const values = data.slice(start, end);
      const curve = energies(values, min);
      const best = bestOf(curve);
      const shuffled = d3.range(PERMUTATIONS)
        .map(() => bestOf(energies(shuffle(values.slice()), min)).energy)
        .sort(d3.descending);
      /* Beating this value means p is at or below alpha */
      const threshold = shuffled[Math.max(0, Math.floor(alpha * (PERMUTATIONS + 1) + 1e-9) - 1)];
      const accepted = best.energy > threshold;
      const split = start + best.split;
      /* Dividing by the threshold puts every segment on one scale, where 1 is the score to beat */
      steps.push({ start, end, split, accepted, curve: curve.map((d) => ({ ...d, x: start + d.split, y: d.energy / threshold })) });
      if (accepted) { recurse(start, split); recurse(split, end); }
    })(0, data.length);
    return steps;
  }

  let data = [];
  let steps = [];
  /* Which test is on screen. One past the last test shows the finished result. */
  let view = 0;
  /* The split the reader is pointing at, or null */
  let pointer = null;
  let x = d3.scaleLinear();

  function recompute() {
    const wasFinished = steps.length > 0 && view >= steps.length;
    const size = +inputs.size.value;
    data = noise.map((e, i) => 3.5 + size * levelAt(i) + e);
    steps = run(data, +inputs.alpha.value, +inputs.min.value);
    view = wasFinished ? steps.length : 0;
    pointer = null;
    draw();
  }

  function draw() {
    const alpha = +inputs.alpha.value;
    const min = +inputs.min.value;
    root.querySelector('[data-out="size"]').textContent = (+inputs.size.value).toFixed(2) + ' m/s';
    root.querySelector('[data-out="alpha"]').textContent = alpha.toFixed(2);
    root.querySelector('[data-out="min"]').textContent = min + ' points';
    const width = chart.clientWidth;
    if (!width) return;
    const m = { left: 44, right: 12 };
    const top = { y0: 24, y1: 180 };
    const bottom = { y0: 236, y1: 376 };
    const current = steps[view];
    const finished = !current;
    /* Earlier curves stay on screen, so the scale holds still and the winning splits remain visible */
    const tests = steps.slice(0, view + 1);
    const splits = steps.slice(0, view + 1).filter((s) => s.accepted).map((s) => s.split).sort(d3.ascending);
    const segments = d3.pairs([0, ...splits, N]);

    /* Look at the reader's split if there is one, otherwise the best split of the current test */
    const test = pointer === null ? current : tests.findLast((s) => pointer > s.start && pointer < s.end);
    let spot = null;
    if (test) spot = test.curve.find((d) => d.x === (pointer === null ? test.split : pointer));

    x = d3.scaleLinear([0, N], [m.left, width - m.right]);
    const y = d3.scaleLinear(d3.extent(data), [top.y1, top.y0]).nice();
    const highest = d3.max(tests, (s) => d3.max(s.curve, (d) => d.y)) || 1;
    const e = d3.scaleLinear([0, Math.max(1.3, highest * 1.08)], [bottom.y1, bottom.y0]);
    const muted = 'var(--bs-secondary-color)';
    const grid = 'var(--bs-border-color)';
    const halo = (t) => t.attr('paint-order', 'stroke').attr('stroke', 'var(--bs-body-bg)').attr('stroke-width', 4);
    const axis = (g) => g.call((s) => s.select('.domain').remove()).call((s) => s.selectAll('.tick line').attr('stroke', grid));

    svg.attr('height', 416).selectAll('*').remove();
    svg.append('rect').attr('width', width).attr('height', 416).attr('fill', 'transparent');

    /* Upper chart: the speeds */
    if (test) {
      svg.append('rect').attr('x', x(test.start)).attr('width', x(test.end) - x(test.start)).attr('y', top.y0).attr('height', top.y1 - top.y0)
        .attr('fill', 'var(--widget-1)').attr('fill-opacity', 0.09);
    }
    svg.append('g').attr('transform', `translate(${m.left},0)`).call(d3.axisLeft(y).ticks(4).tickSize(-(width - m.left - m.right))).call(axis);
    svg.append('text').attr('x', 0).attr('y', 12).text('Speed (m/s)');
    svg.selectAll('.point').data(data).join('circle').attr('class', 'point')
      .attr('cx', (d, i) => x(i + 0.5)).attr('cy', (d) => y(d)).attr('r', 2.5).attr('fill', muted).attr('fill-opacity', 0.65);
    const average = (a, b, value) => svg.append('line').attr('x1', x(a) + 1).attr('x2', x(b) - 1).attr('y1', y(value)).attr('y2', y(value)).attr('stroke', 'var(--widget-1)').attr('stroke-width', 3);
    segments.filter(([a, b]) => !test || b <= test.start || a >= test.end).forEach(([a, b]) => average(a, b, d3.mean(data.slice(a, b))));
    splits.forEach((s) => svg.append('line').attr('x1', x(s)).attr('x2', x(s)).attr('y1', top.y0).attr('y2', top.y1).attr('stroke', 'var(--widget-2)').attr('stroke-width', 2));
    if (spot) {
      /* The two averages being compared, joined by the gap that drives the energy */
      average(test.start, spot.x, spot.before);
      average(spot.x, test.end, spot.after);
      svg.append('line').attr('x1', x(spot.x)).attr('x2', x(spot.x)).attr('y1', top.y0).attr('y2', bottom.y1).attr('stroke', 'var(--bs-body-color)').attr('stroke-dasharray', '2 3');
      svg.append('line').attr('x1', x(spot.x)).attr('x2', x(spot.x)).attr('y1', y(spot.before)).attr('y2', y(spot.after)).attr('stroke', 'var(--bs-body-color)').attr('stroke-width', 5);
    }

    /* Lower chart: the energy of every split */
    svg.append('text').attr('x', 0).attr('y', bottom.y0 - 18).text('Energy: how different are the two sides?');
    svg.append('g').attr('transform', `translate(${m.left},0)`).call(d3.axisLeft(e).ticks(4).tickFormat((d) => d + '×').tickSize(-(width - m.left - m.right))).call(axis);
    svg.append('g').attr('transform', `translate(0,${bottom.y1})`).call(d3.axisBottom(x).ticks(6).tickSize(4)).call(axis);
    svg.append('text').attr('x', width - m.right).attr('y', bottom.y1 + 34).attr('text-anchor', 'end').text('Split at data point');
    splits.forEach((s) => svg.append('line').attr('x1', x(s)).attr('x2', x(s)).attr('y1', bottom.y0).attr('y2', bottom.y1).attr('stroke', 'var(--widget-2)').attr('stroke-opacity', 0.45));
    const line = d3.line((d) => x(d.x), (d) => e(d.y));
    tests.forEach((s) => {
      const strong = s === current || (finished && !s.accepted);
      const allowed = s.curve.filter((d) => d.allowed);
      const path = (points) => svg.append('path').attr('d', line(points)).attr('fill', 'none').attr('stroke', 'var(--widget-1)');
      if (strong) svg.append('path').attr('d', d3.area((d) => x(d.x), e(0), (d) => e(d.y))(allowed)).attr('fill', 'var(--widget-1)').attr('fill-opacity', 0.16);
      if (strong) path(s.curve).attr('stroke-width', 1).attr('stroke-opacity', 0.7).attr('stroke-dasharray', '2 3');
      path(allowed).attr('stroke-width', strong ? 2 : 1.5).attr('stroke-opacity', strong ? 1 : 0.4);
    });
    tests.filter((s) => s.accepted).forEach((s) => svg.append('circle').attr('cx', x(s.split)).attr('cy', e(s.curve.find((d) => d.x === s.split).y)).attr('r', 5)
      .attr('fill', 'var(--widget-2)').attr('stroke', 'var(--bs-body-bg)').attr('stroke-width', 1.5));
    svg.append('line').attr('x1', m.left).attr('x2', width - m.right).attr('y1', e(1)).attr('y2', e(1)).attr('stroke', 'var(--bs-body-color)').attr('stroke-dasharray', '5 4');
    svg.append('text').attr('x', width - m.right).attr('y', e(1) - 5).attr('text-anchor', 'end').call(halo).text(`Only ${Math.round(alpha * 100)}% of shuffles score this high`);
    if (spot) {
      const kept = pointer === null && test.accepted;
      svg.append('circle').attr('cx', x(spot.x)).attr('cy', e(spot.y)).attr('r', 5).attr('fill', kept ? 'var(--widget-2)' : 'var(--bs-body-bg)').attr('stroke', 'var(--widget-2)').attr('stroke-width', 2);
    }

    if (finished) {
      const count = splits.length;
      status.textContent = `Finished after ${steps.length} test${steps.length === 1 ? '' : 's'}: ${count} change point${count === 1 ? '' : 's'}. No remaining segment can be split again.`;
    } else {
      status.textContent = `Test ${view + 1} of ${steps.length}: points ${current.start} to ${current.end}. The best split is at ${current.split}. ` +
        (current.accepted ? 'It scores above the dashed line, so it becomes a change point.' : 'It does not score above the dashed line, so this segment stays whole.');
    }
    if (spot) {
      const reason = !spot.allowed ? ' This split is not allowed, because one side would be shorter than the minimum segment size.' : '';
      detail.textContent = `Split at ${spot.x}: average ${spot.before.toFixed(2)} m/s before and ${spot.after.toFixed(2)} m/s after, a gap of ${Math.abs(spot.before - spot.after).toFixed(2)} m/s. Energy is ${spot.y.toFixed(1)}× the score needed.${reason}`;
    } else {
      detail.textContent = splits.length ? 'Each orange dot is a split that won its test. The darker curves near the bottom are the segments left at the end. None of their splits reach the dashed line.' : 'No split reached the dashed line, so the run stays in one piece.';
    }
    const last = view === steps.length - 1;
    const next = root.querySelector('[data-action="next"]');
    next.textContent = last ? 'Show result' : 'Next test';
    next.disabled = finished;
    root.querySelector('[data-action="previous"]').disabled = view === 0;
    root.querySelector('[data-action="result"]').disabled = finished || last;
  }

  function pointAt(value) {
    const next = value === null ? null : Math.max(1, Math.min(N - 1, Math.round(value)));
    if (next === pointer) return;
    pointer = next;
    draw();
  }
  svg.on('pointermove pointerdown', (event) => pointAt(x.invert(d3.pointer(event, svg.node())[0])))
    .on('pointerleave blur', () => pointAt(null))
    .on('keydown', (event) => {
      const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!move) return;
      event.preventDefault();
      const from = pointer !== null ? pointer : steps[view] ? steps[view].split : N / 2;
      pointAt(from + move);
    });

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    if (button.dataset.action === 'next') view = Math.min(view + 1, steps.length);
    if (button.dataset.action === 'result') view = steps.length;
    if (button.dataset.action === 'previous') view = Math.max(view - 1, 0);
    pointer = null;
    draw();
  });
  Object.values(inputs).forEach((input) => input.addEventListener('input', recompute));
  recompute();
  new ResizeObserver(draw).observe(chart);
});
</script>
{% endraw %}
{% include components/widget-end.html %}

The E-Divisive Means (EDM) algorithm offers several distinct advantages over other change point detection methods, particularly in the context of trajectory segmentation. One of its primary strengths is its non-parametric nature, which allows it to operate effectively without making strong assumptions about the underlying distribution of the data. This flexibility makes EDM well-suited for real-world trajectory data, which often exhibits complex, non-Gaussian behaviors. Additionally, EDM's ability to handle multivariate time series is crucial for trajectory analysis, where multiple parameters (such as position, velocity, and acceleration) may change simultaneously. Unlike some traditional methods that struggle with high-dimensional data, EDM maintains its effectiveness as the number of variables increases. The algorithm's divisive approach, which recursively splits the time series, allows it to detect multiple change points with high accuracy, even when the number of change points is unknown a priori. This feature is particularly valuable in trajectory segmentation, where the number of behavioral changes or environmental transitions is often not known in advance. Furthermore, EDM has shown robustness to noise and outliers, a common challenge in real-world trajectory data. Its computational efficiency, especially when implemented with optimizations, makes it suitable for large-scale trajectory datasets, enabling practical applications in fields ranging from urban planning to wildlife ecology.

{% include components/heading.html heading='Movement' level=3 %}

While change point detection methods like E-Divisive Means offer powerful tools for trajectory segmentation, they represent just one approach in a diverse toolkit for analyzing movement data. As we shift our focus, it's important to recognize that different segmentation techniques can reveal various aspects of trajectory behavior, each offering unique insights. One such complementary method is stop point detection, which focuses specifically on identifying locations where a moving entity pauses or remains stationary for a significant period. This technique is particularly valuable in contexts where the cessation of movement is as informative as the movement itself, such as in urban mobility studies or logistics analysis. Stop point detection algorithms typically employ criteria like spatial and temporal thresholds to distinguish genuine stops from brief pauses or GPS inaccuracies. By combining change point detection with stop point analysis and other segmentation methods, researchers and analysts can build a more comprehensive understanding of trajectory behaviors. This multi-faceted approach allows for the extraction of richer insights, capturing both the dynamic changes in movement patterns and the significant stationary events that punctuate these movements. As we delve deeper into trajectory segmentation techniques, we'll explore how these various methods can be integrated to provide a holistic view of movement data across different domains and applications.

Movement segmentation is simple:  It identifies when an object is considers moving, and when it is considered not moving.  This is most commonly used in services like Google Maps to determine when someone is at a given store, restaurant, home, etc. and when they are just passing by.

Segmentation allows developers to reduce the number of uninformative data points in a trajectory by not storing many data points for when an object is not moving.  If used along with <a href="{% link blog/_posts/2021-05-18-simplification-summarization.md %}">trajectory simplification</a> methods, like Ramer-Douglas-Puecker or Visvalingham-Whyatt, trajectories can be greatly simplified without losing useful information.

Here is a definition of the <a href="https://online-journals.org/index.php/i-joe/article/viewFile/3881/3315">T-DBSCAN algorithm</a>, which is a fairly straightforward algorithm for identifying stops and movement segments in a given trajectory.  T-DBSCAN is a modified version of the DBSCAN density clustering algorithm, which required the following parameters for defining ho to segment the given trajectory points. `eps` is the maximum distance between two sequential points to be considered a neighbor, `c_eps` determines the furthest distance a point can be from another and still be considered at-rest. `min_points` is the minimum number of points needed to be within `eps` distance of a point to be considered at-rest.

In this implementation, all points in the trajectory are assumed to have been recorded at consistent intervals, and thus do not include timestamps.

{% highlight python linenos %}{% raw %}import math

def euclidean_distance(p1, p2):
    p1_length = len(p1)
    p2_length = len(p2)

    if p1_length != p2_length:
        raise ValueError('Points must have same number of dimensions (%r != %r)' % (p1_length, p2_length))

    distance = 0.0
    for i in range(p1_length):
        distance += math.pow(p2[i] - p1[i], 2)
    return math.sqrt(distance)


class TDBSCAN(object):
    """
    Trajectory DBSCAN (T-DBSCAN)
    Attributes:
        eps (float): The maximum distance between two sequential points to be
            considered a stop
        c_eps (float): The maximum distance to consider before considered a
            move
        min_points (int): The minimum number of neighbors to have before
            considered a cluster
    An algorithm for segmenting time-ordered location points in a trajectory,
    while identifying if the object was moving or not
    Originally published in T-DBSCAN: A Spatiotemporal Density Clustering for
    GPS Trajectory Segmentation
    See: https://online-journals.org/index.php/i-joe/article/viewFile/3881/3315
    """
    MOVING = -1
    STOP = 1

    def __init__(self, eps, c_eps, min_points=2, **kwargs):
        """
        Arguments:
            eps (float): The maximum distance between two sequential points to be considered a stop
            c_eps (float): The maximum distance to consider before considered a move
            min_points (int): The minimum number of neighbors to have before considered a cluster
        Keyword Arguments:
            distance_func (func): Calculates the distance between two points.
                defaults to Euclidean distance
        """
        if c_eps < eps:
            raise ValueError("eps(%r) must be lower than c_eps(%r)" % (eps, c_eps))
        self.eps = eps
        self.c_eps = c_eps
        self.min_points = min_points
        self.distance_func = kwargs.get('distance_func', euclidean_distance)

    def fit_predict(self, X, y=None, **kwargs):
        """
        Identifies segments in a trajectory where the object is likely not
        moving
        Arguments:
            X(list|tuple): A time-ordered list of trajectory points
        Returns:
            tuple:
                tuple: stop clusters for each data point
                tuple: state for each segment between data points
        """
        trajectory_point_count = len(X)

        cluster = 0
        max_id = 0
        clusters = [-1 for _ in range(trajectory_point_count)]
        while max_id < trajectory_point_count:
            neighbors = self._neighbors(max_id, X, self.eps, self.c_eps, self.distance_func)
            if len(neighbors) >= self.min_points:
                cluster += 1
                max_id = self._expand_cluster(X, max_id, neighbors, self.eps, self.c_eps, self.min_points, self.distance_func, clusters, cluster)
            max_id += 1

        cluster_intervals = []
        previous_index_cluster = clusters[0]
        cluster_start = cluster_stop = 0

        for i in range(1, trajectory_point_count):
            index_cluster = clusters[i]
            is_last_point = i == trajectory_point_count - 1
            if index_cluster != previous_index_cluster or is_last_point:
                cluster_intervals.append((cluster_start, cluster_stop))
                cluster_start = i
            cluster_stop = i
            previous_index_cluster = index_cluster

        self._merge(clusters, cluster_intervals)

        segment_types = [self.MOVING] * (trajectory_point_count - 1)
        for start_index, end_index in cluster_intervals:
            for i in range(start_index, end_index):
                segment_types[i] = self.STOP

        return clusters, segment_types

    @classmethod
    def _merge(cls, clusters, cluster_intervals):
        i = 0
        while i < len(cluster_intervals) - 1:
            i_cluster_interval = cluster_intervals[i]
            j = i + 1
            j_cluster_interval = cluster_intervals[j]
            is_overlapping = cls._is_temporally_overlapping(i_cluster_interval, j_cluster_interval)
            if not is_overlapping:
                cluster_intervals.pop(j)
                new_cluster_interval = i_cluster_interval[0], j_cluster_interval[-1]
                cluster_intervals[i] = new_cluster_interval

                cluster_id = clusters[i_cluster_interval[0]]
                for k in range(*j_cluster_interval):
                    clusters[k] = cluster_id
            else:
                i = i + 1

    @staticmethod
    def _is_temporally_overlapping(c1_interval, c2_interval):
        return max(c1_interval) <= min(c2_interval)

    @staticmethod
    def _neighbors(index, X, eps, c_eps, distance_func):
        output = set()
        trajectory_point_count = len(X)
        for neighbor_index in range(index + 1, trajectory_point_count):

            neighbor = X[neighbor_index]
            distance = distance_func(X[index], neighbor)
            if distance < eps:
                output.add(neighbor_index)
            elif distance > c_eps:
                break
        return output

    @classmethod
    def _expand_cluster(cls, X, point_index, neighbor_indices, eps, c_eps, min_points, distance_func, clusters, cluster):
        max_id = point_index
        clusters[point_index] = cluster
        neighbor_indices = list(neighbor_indices)
        while neighbor_indices:
            neighbor_indices.sort()
            index = neighbor_indices.pop(0)
            if index > max_id:
                max_id = index
            n_neighbors = cls._neighbors(index, X, eps, c_eps, distance_func)
            threshold_met = len(n_neighbors) >= min_points
            if clusters[index] < 0 or threshold_met:
                clusters[index] = cluster
                if threshold_met:
                    neighbor_indices += list(n_neighbors)

        return max_id{% endraw %}{% endhighlight %}

Here is an example of how to use this code:

{% highlight python linenos %}{% raw %}trajectory = [
    (1, 1),
    (1, 1.2),
    (1, 1.4),
    (22, 45),
    (22, 45.3),
    (5, 4.5),
    (5, 4.8),
    (5, 4.4),
    (5, 4.8),
    (5, 5.6),
    (8, 7),
    (6, 6),
    (8, 9)
]
eps = 0.8
c_eps = 2
min_points = 1
clf = TDBSCAN(eps, c_eps, min_points)
clusters, segment_types = clf.fit_predict(trajectory)
for start_index in range(len(trajectory) - 1):
    end_index = start_index + 1
    segment_type = segment_types[start_index]
    segment_type_description = 'STOP' if segment_type == TDBSCAN.STOP else 'MOVE'

    start_point = trajectory[start_index]
    end_point = trajectory[end_index]
    print('Start Index: %i%r, End Index: %i%r, segment type: %r' % (start_index, start_point, end_index, end_point, segment_type_description)){% endraw %}{% endhighlight %}

which produces the following output:

<pre>Start Index: 0(1, 1), End Index: 1(1, 1.2), segment type: 'STOP'
Start Index: 1(1, 1.2), End Index: 2(1, 1.4), segment type: 'STOP'
Start Index: 2(1, 1.4), End Index: 3(22, 45), segment type: 'MOVE'
Start Index: 3(22, 45), End Index: 4(22, 45.3), segment type: 'STOP'
Start Index: 4(22, 45.3), End Index: 5(5, 4.5), segment type: 'MOVE'
Start Index: 5(5, 4.5), End Index: 6(5, 4.8), segment type: 'STOP'
Start Index: 6(5, 4.8), End Index: 7(5, 4.4), segment type: 'STOP'
Start Index: 7(5, 4.4), End Index: 8(5, 4.8), segment type: 'STOP'
Start Index: 8(5, 4.8), End Index: 9(5, 5.6), segment type: 'STOP'
Start Index: 9(5, 5.6), End Index: 10(8, 7), segment type: 'MOVE'
Start Index: 10(8, 7), End Index: 11(6, 6), segment type: 'STOP'
Start Index: 11(6, 6), End Index: 12(8, 9), segment type: 'MOVE'</pre>

It appears that based on these points and configuration of the T-DBSCAN algorithm, there are a 3 duplicate points (number 6,7 and 8) where the object is at-rest, and can be deleted without losing any information.

{% include components/widget.html name='stop-detection' title='Try it: stopped or moving?' %}
{% raw %}
<style>
#widget-stop-detection svg { display: block; width: 100%; }
#widget-stop-detection svg text { fill: var(--bs-body-color); font-size: 12px; pointer-events: none; }
#widget-stop-detection .handle { cursor: grab; touch-action: none; }
#widget-stop-detection .handle:focus { outline: none; stroke: var(--bs-body-color); stroke-width: 3; }
#widget-stop-detection .key { display: inline-block; width: 1.25rem; height: .25rem; vertical-align: middle; }
</style>
<p class="card-text">Drag the points, or select one and use the arrow keys. The path passes back through the first stop near the end. Raise <code>c_eps</code> until both visits become one stop, and the stop in between disappears.</p>
<div class="row g-3 mb-2">
<div class="col-12 col-md-4"><label class="form-label mb-0" for="widget-stop-detection-eps"><code>eps</code>: <output data-out="eps"></output></label><input type="range" class="form-range" id="widget-stop-detection-eps" min="1" max="20" step="0.5" value="6"></div>
<div class="col-12 col-md-4"><label class="form-label mb-0" for="widget-stop-detection-ceps"><code>c_eps</code>: <output data-out="ceps"></output></label><input type="range" class="form-range" id="widget-stop-detection-ceps" min="1" max="80" step="1" value="15"></div>
<div class="col-12 col-md-4"><label class="form-label mb-0" for="widget-stop-detection-min"><code>min_points</code>: <output data-out="min"></output></label><input type="range" class="form-range" id="widget-stop-detection-min" min="1" max="5" step="1" value="2"></div>
</div>
<div class="d-flex flex-wrap align-items-center gap-3 small mb-2">
<span><span class="key" style="background:var(--widget-1)"></span> Moving</span>
<span><span class="key" style="background:var(--widget-2)"></span> Stopped</span>
<span>Circles around the selected point: solid <code>eps</code>, dashed <code>c_eps</code></span>
<button type="button" class="btn btn-sm btn-outline-secondary ms-md-auto" data-action="reset">Reset</button>
</div>
<div data-chart></div>
<p class="mt-2 mb-0" data-out="status" aria-live="polite"></p>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-stop-detection');
  const chart = root.querySelector('[data-chart]');
  const inputs = { eps: root.querySelector('#widget-stop-detection-eps'), ceps: root.querySelector('#widget-stop-detection-ceps'), min: root.querySelector('#widget-stop-detection-min') };
  const defaults = { eps: 6, ceps: 15, min: 2 };
  const W = 100;
  const H = 56;
  const START = [[17, 17], [20, 20], [16, 21], [19, 17], [30, 24], [42, 29], [54, 34], [66, 39], [77, 43], [80, 41], [78, 45], [81, 44], [77, 41], [66, 28], [52, 20], [37, 17], [21, 18], [9, 8]];
  const clip = 'widget-stop-detection-clip';
  let points = START.map((p) => p.slice());
  let active = 0;

  const svg = d3.select(chart).append('svg').attr('role', 'group').attr('aria-label', 'A path of recorded points, colored by whether the object is stopped or moving');
  svg.append('clipPath').attr('id', clip).append('rect');
  const back = svg.append('g').attr('clip-path', `url(#${clip})`);
  const front = svg.append('g');

  /* Same search as the Python: only look forward, and give up past c_eps */
  function neighbors(index, eps, ceps) {
    const found = [];
    for (let i = index + 1; i < points.length; i++) {
      const distance = Math.hypot(points[i][0] - points[index][0], points[i][1] - points[index][1]);
      if (distance < eps) found.push(i);
      else if (distance > ceps) break;
    }
    return found;
  }

  function tdbscan(eps, ceps, min) {
    const clusters = points.map(() => -1);
    let cluster = 0;
    for (let id = 0; id < points.length; id++) {
      let queue = neighbors(id, eps, ceps);
      if (queue.length < min) continue;
      cluster += 1;
      clusters[id] = cluster;
      const seen = new Set();
      while (queue.length) {
        queue.sort(d3.ascending);
        const index = queue.shift();
        if (seen.has(index)) continue;
        seen.add(index);
        id = Math.max(id, index);
        const next = neighbors(index, eps, ceps);
        if (clusters[index] < 0 || next.length >= min) clusters[index] = cluster;
        if (next.length >= min) queue = queue.concat(next);
      }
    }
    return clusters;
  }

  function draw() {
    const eps = +inputs.eps.value;
    const ceps = +inputs.ceps.value;
    const min = +inputs.min.value;
    root.querySelector('[data-out="eps"]').textContent = eps + ' m';
    root.querySelector('[data-out="ceps"]').textContent = ceps + ' m';
    root.querySelector('[data-out="min"]').textContent = min;
    const width = chart.clientWidth;
    if (!width) return;
    const k = width / W;
    const height = H * k;
    svg.attr('height', height);
    svg.select('clipPath rect').attr('width', width).attr('height', height);
    const X = (p) => p[0] * k;
    const Y = (p) => height - p[1] * k;

    const clusters = tdbscan(eps, ceps, min);
    /* A segment is a stop only when both of its ends belong to the same stop */
    const segments = d3.pairs(points).map(([a, b], i) => ({ a, b, stop: clusters[i] > 0 && clusters[i] === clusters[i + 1] }));

    back.selectAll('.frame').data([0]).join('rect').attr('class', 'frame').attr('x', 0.5).attr('y', 0.5).attr('width', width - 1).attr('height', height - 1).attr('rx', 4)
      .attr('fill', 'none').attr('stroke', 'var(--bs-border-color)');
    back.selectAll('.ring').data([[eps, null], [ceps, '4 4']]).join('circle').attr('class', 'ring')
      .attr('cx', X(points[active])).attr('cy', Y(points[active])).attr('r', (d) => d[0] * k)
      .attr('fill', 'none').attr('stroke', 'var(--bs-secondary-color)').attr('stroke-dasharray', (d) => d[1]);
    back.selectAll('.segment').data(segments).join('line').attr('class', 'segment')
      .attr('x1', (d) => X(d.a)).attr('y1', (d) => Y(d.a)).attr('x2', (d) => X(d.b)).attr('y2', (d) => Y(d.b))
      .attr('stroke', (d) => (d.stop ? 'var(--widget-2)' : 'var(--widget-1)')).attr('stroke-width', (d) => (d.stop ? 5 : 2)).attr('stroke-linecap', 'round');

    front.selectAll('.handle').data(points).join((enter) => enter.append('circle').attr('class', 'handle').attr('tabindex', 0).attr('role', 'button')
      .on('focus pointerenter', (event, d) => { active = points.indexOf(d); draw(); })
      .on('keydown', (event, d) => {
        const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
        if (!move) return;
        event.preventDefault();
        place(d, d[0] + move[0], d[1] + move[1]);
      })
      .call(d3.drag().container(() => svg.node()).subject((event, d) => ({ x: d[0] * chart.clientWidth / W, y: (H - d[1]) * chart.clientWidth / W }))
        .on('start', (event, d) => { active = points.indexOf(d); })
        .on('drag', (event, d) => place(d, event.x * W / chart.clientWidth, H - event.y * W / chart.clientWidth))))
      .attr('aria-label', (d, i) => `Point ${i + 1}, ${clusters[i] > 0 ? 'in stop ' + clusters[i] : 'moving'}`)
      .attr('cx', X).attr('cy', Y).attr('r', 7).attr('fill', (d, i) => (clusters[i] > 0 ? 'var(--widget-2)' : 'var(--widget-1)'))
      .attr('stroke', 'var(--bs-body-bg)').attr('stroke-width', 2);
    const ends = [{ p: points[0], text: 'Start' }, { p: points[points.length - 1], text: 'End' }];
    front.selectAll('.end').data(ends).join('text').attr('class', 'end').attr('x', (d) => X(d.p)).attr('y', (d) => Y(d.p) + 22).attr('text-anchor', 'middle').text((d) => d.text);

    const stops = new Set(clusters.filter((c) => c > 0)).size;
    const removable = clusters.filter((c, i) => c > 0 && clusters[i - 1] === c && clusters[i + 1] === c).length;
    root.querySelector('[data-out="status"]').textContent = `${stops} stop${stops === 1 ? '' : 's'} found. Keeping only the first and last point of each visit would store ${points.length - removable} of the ${points.length} points.`;
  }

  function place(point, px, py) {
    point[0] = Math.max(2, Math.min(W - 2, px));
    point[1] = Math.max(2, Math.min(H - 2, py));
    draw();
  }

  /* c_eps can never be smaller than eps, so moving one pushes the other */
  inputs.eps.addEventListener('input', () => { if (+inputs.ceps.value < +inputs.eps.value) inputs.ceps.value = Math.ceil(+inputs.eps.value); draw(); });
  inputs.ceps.addEventListener('input', () => { if (+inputs.eps.value > +inputs.ceps.value) inputs.eps.value = inputs.ceps.value; draw(); });
  inputs.min.addEventListener('input', draw);
  root.querySelector('[data-action="reset"]').addEventListener('click', () => {
    START.forEach((p, i) => { points[i][0] = p[0]; points[i][1] = p[1]; });
    Object.keys(defaults).forEach((key) => { inputs[key].value = defaults[key]; });
    active = 0;
    draw();
  });
  draw();
  new ResizeObserver(draw).observe(chart);
});
</script>
{% endraw %}
{% include components/widget-end.html %}

{% include components/heading.html heading='Clustering' level=2 %}

Clustering is a process by which data is partitioned into exclusive groups based on some metric. 
 Since trajectories can have many points over time, clustering can be applied in numerous ways to produce different meaningful clusterings:

*  **Which objects objects close together at a a given point in time?** This indicates if a given number of objects were close to each other at a given point in time
*  **Where are the interesting places?**.  Or, to put it more precisely, are there regions that are frequently visited by a given object or by many objects?
*  **Are the trajectories of these objects similar (at during a given time interval)?**  This identifies if objects were together and moved together, or if their relative movements were similar.
*  **Are the clusters at these two different points in time the same cluster?**   Over time objects can change membership of clusters, as in the case of animals in herds.  But even though a heard has lost and gained a few members, it is still the same pack.

While all distance-based metrics (ex. Euclidean distance, Great Circle Distance, etc) can be used to for clustering trajectories, there a handful of higher-level distance metrics that can be particularly effective for trajectories that use these distance metrics as an input parameter.  These metrics largely determine how similar trajectories are to each other, by comparing the segments in each trajectory for similarities in movements.  These metrics are:

<dl>
    <dt><a href="https://en.wikipedia.org/wiki/Hausdorff_distance">Hausdorff Distance</a></dt>
    <dd>Measures the similary of two trajectories by considering how close every point of one trajectory to some points of the other.  Scipy has an <a href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.spatial.distance.directed_hausdorff.html">implementation</a> of the directed Hausdorff distance for Euclidean distances.
    </dd>

    <dt><a href="https://en.wikipedia.org/wiki/Earth_mover%27s_distance">Earth Mover's Distance</a></dt>
    <dd>Earth Movers Distance (EMD) is an method for clustering trajectories, as it can account for different trajectory lengths, noisy trajectories, and trajectories with stops.
    </dd>

    <dt>Dynamic Time Warping Distance</dt>
    <dd>A sequence alignment method to find an optimal matching between two trajectories and measure the similarity without considering lengths and time ordering.  For a thorough synopsis I would recommend visiting the <a href="https://en.wikipedia.org/wiki/Dynamic_time_warping">wikipedia</a> page and using the <a href="https://github.com/slaypni/fastdtw">FastDTW</a> for production usage.
    </dd>

    <dt>Longest Common Subsequence</dt>
    <dd>LCSS aims at finding the longest common subsequence in all sequences, and the length of the longest subsequence could be the similarity between two arbitrary trajectories with different lengths (LCSS) aims at finding the longest common subsequence in all sequences, and the length of the longest subsequence could be the similarity between two trajectories with different lengths.
    </dd>
</dl>

{% include components/widget.html name='trajectory-distances' title='Try it: four ways to compare two trajectories' %}
{% raw %}
<style>
#widget-trajectory-distances svg { display: block; width: 100%; }
#widget-trajectory-distances svg text { fill: var(--bs-body-color); font-size: 12px; pointer-events: none; paint-order: stroke; stroke: var(--bs-body-bg); stroke-width: 3px; }
#widget-trajectory-distances .handle { cursor: grab; touch-action: none; }
#widget-trajectory-distances .handle:focus { outline: none; stroke: var(--bs-body-color); stroke-width: 3; }
</style>
<p class="card-text">Pick a metric to see which points it compares. Then reverse B: its shape stays the same, so only the metrics that care about order change. Drag any large point to reshape a path.</p>
<div class="btn-group btn-group-sm flex-wrap mb-2" role="group" aria-label="Distance metric">
<button type="button" class="btn btn-outline-primary active" aria-pressed="true" data-action="metric" data-value="hausdorff">Hausdorff</button>
<button type="button" class="btn btn-outline-primary" aria-pressed="false" data-action="metric" data-value="emd">Earth mover's</button>
<button type="button" class="btn btn-outline-primary" aria-pressed="false" data-action="metric" data-value="dtw">Time warping</button>
<button type="button" class="btn btn-outline-primary" aria-pressed="false" data-action="metric" data-value="lcss">Common subsequence</button>
</div>
<div class="d-flex flex-wrap gap-3 mb-2">
<div class="form-check form-switch mb-0"><input class="form-check-input" type="checkbox" role="switch" id="widget-trajectory-distances-reverse"><label class="form-check-label" for="widget-trajectory-distances-reverse">Reverse B</label></div>
<div class="form-check form-switch mb-0"><input class="form-check-input" type="checkbox" role="switch" id="widget-trajectory-distances-pause"><label class="form-check-label" for="widget-trajectory-distances-pause">Make B pause halfway</label></div>
<button type="button" class="btn btn-sm btn-outline-secondary ms-md-auto" data-action="reset">Reset</button>
</div>
<div data-chart></div>
<p class="my-2" data-out="status" aria-live="polite"></p>
<div data-for="lcss" hidden><label class="form-label mb-0" for="widget-trajectory-distances-match">Points match within: <output data-out="match"></output></label><input type="range" class="form-range" id="widget-trajectory-distances-match" min="1" max="30" step="1" value="13"></div>
<div class="table-responsive"><table class="table table-sm mb-0">
<thead><tr><th scope="col">Metric</th><th scope="col" class="text-end">B as drawn</th><th scope="col" class="text-end">B with changes</th></tr></thead>
<tbody data-out="rows"></tbody>
</table></div>
<script>
document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('widget-trajectory-distances');
  const chart = root.querySelector('[data-chart]');
  const reverse = root.querySelector('#widget-trajectory-distances-reverse');
  const pause = root.querySelector('#widget-trajectory-distances-pause');
  const match = root.querySelector('#widget-trajectory-distances-match');
  const W = 100;
  const H = 42;
  const START = {
    a: [[8, 12], [20, 24], [33, 32], [47, 34], [61, 28], [75, 25], [90, 34]],
    b: [[8, 4], [21, 13], [34, 21], [48, 24], [62, 17], [76, 14], [91, 22]]
  };
  const paths = { a: START.a.map((p) => p.slice()), b: START.b.map((p) => p.slice()) };
  const COLORS = { a: 'var(--widget-1)', b: 'var(--widget-2)' };
  let metric = 'hausdorff';
  let Petgraph = null;
  let petgraphState = 'loading';

  const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

  /* Every metric returns its value and the point pairs that produced it */
  const metrics = {
    hausdorff: {
      name: 'Hausdorff',
      format: (v) => v.toFixed(1) + ' m',
      describe: 'Each point looks for its nearest point on the other path. The longest of those gaps, drawn thick, is the distance.',
      compute(a, b) {
        const nearest = (from, to, flip) => from.map((p, i) => {
          const j = d3.minIndex(to, (q) => distance(p, q));
          return { i: flip ? j : i, j: flip ? i : j, d: distance(p, to[j]) };
        });
        const pairs = nearest(a, b, false).concat(nearest(b, a, true));
        const worst = d3.maxIndex(pairs, (p) => p.d);
        return { value: pairs[worst].d, pairs: pairs.map((p, n) => ({ ...p, weight: n === worst ? 4 : 1 })) };
      }
    },
    emd: {
      name: "Earth mover's",
      format: (v) => v.toFixed(1) + ' m',
      describe: 'Path A is treated as piles of earth to move onto the points of B. The value is the average distance moved on the cheapest plan, and order plays no part.',
      compute(a, b) {
        if (!Petgraph) return null;
        /* Source -> points of A -> points of B -> sink. Whole-number supplies let paths of different lengths balance. */
        const n = a.length;
        const m = b.length;
        const sink = n + m + 1;
        const from = [];
        const to = [];
        const capacity = [];
        const cost = [];
        const edge = (u, v, cap, c) => { from.push(u); to.push(v); capacity.push(cap); cost.push(c); };
        a.forEach((p, i) => edge(0, 1 + i, m, 0));
        b.forEach((q, j) => edge(1 + n + j, sink, n, 0));
        const first = from.length;
        a.forEach((p, i) => b.forEach((q, j) => edge(1 + i, 1 + n + j, Math.min(n, m), distance(p, q))));
        const graph = Petgraph.Digraph.fromEdges(new Uint32Array(from), new Uint32Array(to), new Float64Array(capacity));
        const plan = graph.minCostFlow(0, sink, undefined, new Float64Array(cost));
        const value = plan.cost / plan.flow;
        const ids = plan.edges;
        const flows = plan.edgeFlows;
        const pairs = [];
        ids.forEach((id, index) => {
          if (id < first || flows[index] < 1e-6) return;
          pairs.push({ i: Math.floor((id - first) / m), j: (id - first) % m, weight: 1 + 3 * flows[index] / Math.min(n, m) });
        });
        /* These objects live in WebAssembly memory, so release them by hand */
        plan.free();
        graph.free();
        return { value, pairs };
      }
    },
    dtw: {
      name: 'Dynamic time warping',
      format: (v) => v.toFixed(1) + ' m',
      describe: 'Both paths are walked from start to end. Either one may wait, but neither may go back. The value is the sum of all the gaps.',
      compute(a, b) {
        const total = a.map(() => new Array(b.length).fill(Infinity));
        const before = (i, j) => (i < 0 || j < 0 ? Infinity : total[i][j]);
        a.forEach((p, i) => b.forEach((q, j) => {
          const best = i === 0 && j === 0 ? 0 : Math.min(before(i - 1, j - 1), before(i - 1, j), before(i, j - 1));
          total[i][j] = distance(p, q) + best;
        }));
        const pairs = [];
        let i = a.length - 1;
        let j = b.length - 1;
        pairs.push({ i, j, weight: 1.5 });
        while (i > 0 || j > 0) {
          const options = [[i - 1, j - 1], [i - 1, j], [i, j - 1]];
          [i, j] = options[d3.minIndex(options, ([r, c]) => before(r, c))];
          pairs.push({ i, j, weight: 1.5 });
        }
        return { value: total[a.length - 1][b.length - 1], pairs };
      }
    },
    lcss: {
      name: 'Longest common subsequence',
      format: (v) => Math.round(v * 100) + '% matched',
      describe: 'Counts the points that match in the same order on both paths. Unlike the others, a higher number means more similar.',
      compute(a, b) {
        const limit = +match.value;
        const length = d3.range(a.length + 1).map(() => new Array(b.length + 1).fill(0));
        for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
          length[i][j] = distance(a[i - 1], b[j - 1]) <= limit ? length[i - 1][j - 1] + 1 : Math.max(length[i - 1][j], length[i][j - 1]);
        }
        const pairs = [];
        let i = a.length;
        let j = b.length;
        while (i > 0 && j > 0) {
          if (distance(a[i - 1], b[j - 1]) <= limit) { i -= 1; j -= 1; pairs.push({ i, j, weight: 1.5 }); }
          else if (length[i - 1][j] >= length[i][j - 1]) i -= 1;
          else j -= 1;
        }
        return { value: length[a.length][b.length] / Math.min(a.length, b.length), pairs };
      }
    }
  };

  /* B as the metrics see it: the drawn points, plus an optional pause, optionally reversed */
  function changedB() {
    let b = paths.b.slice();
    if (pause.checked) {
      const [px, py] = b[3];
      b.splice(4, 0, [px + 1.5, py + 1], [px - 1, py + 1.5], [px + 1, py - 1.5], [px - 1.5, py - 1]);
    }
    return reverse.checked ? b.reverse() : b;
  }

  const svg = d3.select(chart).append('svg').attr('role', 'group').attr('aria-label', 'Two trajectories, A and B, with lines joining the points the chosen metric compares');
  const layers = { links: svg.append('g'), paths: svg.append('g'), pauses: svg.append('g'), handles: svg.append('g'), labels: svg.append('g') };

  function draw() {
    const width = chart.clientWidth;
    if (!width) return;
    const k = width / W;
    const X = (p) => p[0] * k;
    const Y = (p) => (H - p[1]) * k;
    const a = paths.a;
    const b = changedB();
    svg.attr('height', H * k);

    const now = {};
    const rows = Object.entries(metrics).map(([key, spec]) => {
      const drawn = spec.compute(a, paths.b);
      now[key] = spec.compute(a, b);
      const missing = petgraphState === 'loading' ? 'Loading…' : 'Unavailable';
      return { key, name: spec.name, drawn: drawn ? spec.format(drawn.value) : missing, changed: now[key] ? spec.format(now[key].value) : missing };
    });
    const row = d3.select(root).select('[data-out="rows"]').selectAll('tr').data(rows, (d) => d.key).join('tr').classed('table-active', (d) => d.key === metric);
    row.selectAll('td').data((d) => [d.name, d.drawn, d.changed]).join('td').classed('text-end', (d, i) => i > 0).text((d) => d);

    const pairs = now[metric] ? now[metric].pairs : [];
    layers.links.selectAll('line').data(pairs).join('line')
      .attr('x1', (d) => X(a[d.i])).attr('y1', (d) => Y(a[d.i])).attr('x2', (d) => X(b[d.j])).attr('y2', (d) => Y(b[d.j]))
      .attr('stroke', 'var(--bs-secondary-color)').attr('stroke-width', (d) => d.weight).attr('stroke-opacity', 0.75);
    layers.paths.selectAll('path').data([['a', a], ['b', b]]).join('path').attr('d', (d) => d3.line(X, Y)(d[1]))
      .attr('fill', 'none').attr('stroke', (d) => COLORS[d[0]]).attr('stroke-width', 2);
    layers.pauses.selectAll('circle').data(b.filter((p) => !paths.b.includes(p))).join('circle').attr('cx', X).attr('cy', Y).attr('r', 3).attr('fill', 'var(--widget-2)');

    const handles = ['a', 'b'].flatMap((name) => paths[name].map((p, i) => ({ name, p, i })));
    layers.handles.selectAll('.handle').data(handles, (d) => d.name + d.i).join((enter) => enter.append('circle').attr('class', 'handle').attr('tabindex', 0).attr('role', 'button')
      .attr('aria-label', (d) => `Path ${d.name.toUpperCase()}, point ${d.i + 1}. Use the arrow keys to move it.`)
      .on('keydown', (event, d) => {
        const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
        if (!move) return;
        event.preventDefault();
        place(d.p, d.p[0] + move[0], d.p[1] + move[1]);
      })
      .call(d3.drag().container(() => svg.node()).subject((event, d) => ({ x: d.p[0] * chart.clientWidth / W, y: (H - d.p[1]) * chart.clientWidth / W }))
        .on('drag', (event, d) => place(d.p, event.x * W / chart.clientWidth, H - event.y * W / chart.clientWidth))))
      .attr('cx', (d) => X(d.p)).attr('cy', (d) => Y(d.p)).attr('r', 7).attr('fill', (d) => COLORS[d.name])
      .attr('stroke', 'var(--bs-body-bg)').attr('stroke-width', 2);
    layers.labels.selectAll('text').data([{ p: a[0], text: 'A starts', dy: -13 }, { p: b[0], text: 'B starts', dy: 23 }]).join('text')
      .attr('x', (d) => Math.max(26, Math.min(width - 26, X(d.p)))).attr('y', (d) => Math.max(12, Math.min(H * k - 3, Y(d.p) + d.dy))).attr('text-anchor', 'middle').text((d) => d.text);

    root.querySelector('[data-out="status"]').textContent = metrics[metric].describe;
    root.querySelector('[data-for="lcss"]').hidden = metric !== 'lcss';
    root.querySelector('[data-out="match"]').textContent = match.value + ' m';
  }

  function place(point, px, py) {
    point[0] = Math.max(2, Math.min(W - 2, px));
    point[1] = Math.max(3, Math.min(H - 3, py));
    draw();
  }

  root.querySelectorAll('[data-action="metric"]').forEach((button) => button.addEventListener('click', () => {
    metric = button.dataset.value;
    root.querySelectorAll('[data-action="metric"]').forEach((other) => {
      other.classList.toggle('active', other === button);
      other.setAttribute('aria-pressed', other === button);
    });
    draw();
  }));
  [reverse, pause, match].forEach((input) => input.addEventListener('input', draw));
  root.querySelector('[data-action="reset"]').addEventListener('click', () => {
    ['a', 'b'].forEach((name) => START[name].forEach((p, i) => { paths[name][i][0] = p[0]; paths[name][i][1] = p[1]; }));
    reverse.checked = pause.checked = false;
    match.value = 13;
    draw();
  });
  draw();
  new ResizeObserver(draw).observe(chart);

  /* Only the earth mover's distance needs petgraph, so the rest works while it loads */
  try {
    Petgraph = await PetgraphWasm.load();
    petgraphState = 'ready';
  } catch (error) {
    petgraphState = 'failed';
    console.error('petgraph-wasm did not load', error);
  }
  draw();
});
</script>
{% endraw %}
{% include components/widget-end.html %}

While these metrics are very effective for clustering trajectories, they do not yield any information about the relationships between clusters identified at snapshots throughout trajectories.  The following algorithm can be used to identify clusters over multiple snapshots and accounts for varying memberships of clusters over time.  When the algorithm identifies a cluster that is similar to a cluster in a previous timestamp, the cluster is assigned the same identifier as that previous cluster.

{% highlight python linenos %}{% raw %}import math


class MovingDBSCAN(object):
    """
    A density-based clustering algorithm used for moving clusters.
    Density-based clustering identifies clusters as groups of samples that
    are all grouped closer together in space.  In some applications, samples
    can move in space over time where they join/leave clusters.  This algorithm
    tracks clusters as they move through space and identifies them as the
    same cluster or as new cluster based on the membership of the clusters over
    time.
    This implementation keeps track of all past clusters and their memberships.
    Fo recurring clusters, membership of the most recent cluster is compared.
    So, this implementation will identify clusters that existed in the past
    but not necessarily in the immediate past snapshot
    Original paper: On Discovering Moving Clusters in Spatio-temporal Data
    https://link.springer.com/chapter/10.1007/11535331_21
    Examples:  Migrating animal herds, convoys of cars, etc.
    """
    __slots__ = ('clf', )

    def __init__(self, clf):
        self.clf = clf

    def fit_predict(self, X, y=None, sample_weight=None, integrity_threshold=0.5, only_current=True):
        columns = len(X[0])
        row_count = len(X)
        column_clusters = []

        if isinstance(integrity_threshold, (list, tuple)):
            if len(integrity_threshold) != columns:
                raise ValueError('Must provide the same number of integrity thresholds(%i) as columns(%i)' % (len(integrity_threshold), columns))
            elif not all(isinstance(value, float) and 0.0 <= value <= 1.0 for value in integrity_threshold):
                raise ValueError('All integrity thresholds (%r) must be floats between 0 and 1' % integrity_threshold)
        elif not isinstance(integrity_threshold, float) or 0.0 >= integrity_threshold or integrity_threshold > 1.0:
            raise ValueError('integrity_threshold (%r) must be provided as a float between 0 and 1' % integrity_threshold)
        else:
            integrity_threshold = [integrity_threshold for _ in range(columns)]
        column_iterator = range(columns)

        existing_clusters = dict()

        for column, threshold in zip(column_iterator, integrity_threshold):
            values = [row[column] if isinstance(row[column], (list, set)) else [row[column]] for row in X]
            clusters = self.clf.fit_predict(values, y=y, sample_weight=sample_weight)

            unique_clusters = set(clusters)
            unique_clusters.discard(-1)

            for cluster in unique_clusters:
                cluster_indices = set(index for index in range(row_count) if clusters[index] == cluster)

                similarities = dict()
                for existing_cluster_id in existing_clusters:
                    existing_cluster_indices = existing_clusters[existing_cluster_id]

                    intersection = existing_cluster_indices & cluster_indices
                    if not intersection:
                        continue

                    union = len(existing_cluster_indices) + len(cluster_indices) - len(intersection)
                    jaccard_similarity = float(len(intersection)) / union
                    similarities[existing_cluster_id] = jaccard_similarity

                # only check if the most similar cluster is above threshold
                if similarities:
                    max_existing_cluster = max(similarities, key=similarities.get)
                    if similarities[max_existing_cluster] >= threshold:
                        new_cluster_id = max_existing_cluster
                    else:
                        new_cluster_id = len(existing_clusters)
                else:
                    new_cluster_id = len(existing_clusters)

                existing_clusters[new_cluster_id] = cluster_indices

                for row in cluster_indices:
                    clusters[row] = new_cluster_id

            column_clusters.append(clusters)

        # convert from column-based to row-based
        row_clusters = []
        for index in range(row_count):
            row = []
            for column in range(columns):
                row.append(column_clusters[column][index])
            row_clusters.append(row)
        return row_clusters{% endraw %}{% endhighlight %}

This apprroach produces a list of cluster IDs for each point in each object's trajectorty.  These cluster IDs indicate which cluster the object was a member of at each point.  If the object is not a member of any cluster, they are assigned a cluster ID of -1.  for example, if the algorithm produced the following list of cluster IDs:

{% highlight json %}{% raw %}[0,0,0, 1, -1, 2]{% endraw %}{% endhighlight %}

Then it indicates that it was a part of the same cluster (Cluster #0) for the first 3 snapshots, then joined Cluster 1, then was not a member of any cluster, and lastly joined Cluster 2.

{% include components/heading.html heading='Convoys' level=2 %}

Sometimes we are only interested in identifying the objects that travel together.  Convoy detection is just that: identifying objects that stay together for a given period of time/distance.  While this information can be inferred from the results of the MovingDBSCAN algorithm, doing so is not very efficient, nor scale-able.  The following is a an algorithm which more efficiently determines which objects traveled together for a given time interval.  While there are more efficient algorithms, this one is fairly simple and easy to comprehend.

{% highlight python linenos %}{% raw %}class ConvoyCandidate(object):
    """
    Attributes:
        indices(set): The object indices assigned to the convoy
        is_assigned (bool):
        start_time (int):  The start index of the convoy
        end_time (int):  The last index of the convoy
    """
    __slots__ = ('indices', 'is_assigned', 'start_time', 'end_time')

    def __init__(self, indices, is_assigned, start_time, end_time):
        self.indices = indices
        self.is_assigned = is_assigned
        self.start_time = start_time
        self.end_time = end_time

    def __repr__(self):
        return '<%r %r indices=%r, is_assigned=%r, start_time=%r, end_time=%r>' % (self.__class__.__name__, id(self), self.indices, self.is_assigned, self.start_time, self.end_time)


class CMC(object):
    """
    An implementation of the Coherence Moving Cluster (CMC) algorithm

    Attributes:
        k (int):  Minimum number of consecutive timestamps to be considered a convoy
        m (int):  Minimum number of members to be considered a convoy

    Original paper: Discovery of Convoys in Trajectory Databases
    https://arxiv.org/pdf/1002.0963.pdf
    """
    def __init__(self, clf, k, m):
        self.clf = clf
        self.k = k
        self.m = m

    def fit_predict(self, X, y=None, sample_weight=None):
        convoy_candidates = set()
        columns = len(X[0])
        column_iterator = range(columns)
        output_convoys = []

        for column in column_iterator:
            current_convoy_candidates = set()
            values = [row[column] if isinstance(row[column], (list, set)) else [row[column]] for row in X]
            if len(values) < self.m:
                continue
            clusters = self.clf.fit_predict(values, y=y, sample_weight=sample_weight)
            unique_clusters = set(clusters)
            clusters_indices = dict((cluster, ConvoyCandidate(indices=set(), is_assigned=False, start_time=None, end_time=None)) for cluster in unique_clusters)

            for index, cluster_assignment in enumerate(clusters):
                clusters_indices[cluster_assignment].indices.add(index)

            # update existing convoys
            for convoy_candidate in convoy_candidates:
                convoy_candidate_indices = convoy_candidate.indices
                convoy_candidate.is_assigned = False
                for cluster in unique_clusters:
                    cluster_indices = clusters_indices[cluster].indices
                    cluster_candidate_intersection = cluster_indices & convoy_candidate_indices
                    if len(cluster_candidate_intersection) < self.m:
                        continue
                    convoy_candidate.indices = cluster_candidate_intersection
                    current_convoy_candidates.add(convoy_candidate)
                    convoy_candidate.end_time = column
                    clusters_indices[cluster].is_assigned = convoy_candidate.is_assigned = True

                # check if candidates qualify as convoys
                candidate_life_time = (convoy_candidate.end_time - convoy_candidate.start_time) + 1
                if (not convoy_candidate.is_assigned or column == column_iterator[-1]) and candidate_life_time >= self.k:
                    output_convoys.append(convoy_candidate)

            # create new candidates
            for cluster in unique_clusters:
                cluster_data = clusters_indices[cluster]
                if cluster_data.is_assigned:
                    continue
                cluster_data.start_time = cluster_data.end_time = column
                current_convoy_candidates.add(cluster_data)
            convoy_candidates = current_convoy_candidates
        return output_convoys{% endraw %}{% endhighlight %}

This algorithm produces a list of `ConvoyCandidate` instances, which indicates the `indices` of the objects in the convoy, the `start_time` which is the first index  the convoy is formed, and the `end_time` which is the last index of the convoy's existence.

{% highlight python %}{% raw %}from sklearn.cluster import DBSCAN

clustering_clf = DBSCAN(eps=5)
clf = CMC(clustering_clf, k=2, m=4)
data = (
    [[932.0], [1870.0], [2814.0], [3749.0], [4693.0], [5595.0], [6461.0], [7392.0]],
    [[938.0], [1873.0], [2820.0], [3750.0], [4695.0], [5612.0], [6552.0], [7499.0]],
    ...
)
convoys = clf.fit_predict(data)
for convoy in convoys:
    print('Convoy')
    for i in convoy.indices:
        print('%i: %r - Start Time: %r, End Time: %r' % (i, data[i], convoy.start_time, convoy.end_time){% endraw %}{% endhighlight %}

{% include components/widget.html name='convoys' title='Try it: moving cluster or convoy?' %}
{% raw %}
<style>
#widget-convoys svg { display: block; width: 100%; }
#widget-convoys svg text { fill: var(--bs-secondary-color); font-size: 12px; pointer-events: none; }
#widget-convoys svg .name { fill: var(--bs-body-color); font-weight: 600; paint-order: stroke; stroke: var(--bs-body-bg); stroke-width: 3px; }
#widget-convoys .handle { cursor: ns-resize; touch-action: none; }
#widget-convoys .handle:focus { outline: none; stroke: var(--bs-body-color); stroke-width: 3; }
#widget-convoys .key { display: inline-block; width: .75rem; height: .75rem; border-radius: 2px; }
</style>
<p class="card-text">Nine simulated runners, A to I, over ten snapshots. The upper group swaps members until nobody from the start is left. It is still one moving cluster, but is it a convoy? Drag any point up or down to change the race.</p>
<div class="btn-group btn-group-sm mb-2" role="group" aria-label="What to detect">
<button type="button" class="btn btn-outline-primary active" aria-pressed="true" data-action="mode" data-value="moving">Moving clusters</button>
<button type="button" class="btn btn-outline-primary" aria-pressed="false" data-action="mode" data-value="convoy">Convoys</button>
</div>
<div class="row g-3 mb-2">
<div class="col-12 col-md-4"><label class="form-label mb-0" for="widget-convoys-eps">Maximum gap (<code>eps</code>): <output data-out="eps"></output></label><input type="range" class="form-range" id="widget-convoys-eps" min="1" max="15" step="0.5" value="5"></div>
<div class="col-12 col-md-4"><label class="form-label mb-0" for="widget-convoys-m">Minimum members (<code>m</code>): <output data-out="m"></output></label><input type="range" class="form-range" id="widget-convoys-m" min="2" max="5" step="1" value="3"></div>
<div class="col-12 col-md-4" data-for="moving"><label class="form-label mb-0" for="widget-convoys-threshold"><code>integrity_threshold</code>: <output data-out="threshold"></output></label><input type="range" class="form-range" id="widget-convoys-threshold" min="0.1" max="1" step="0.05" value="0.5"></div>
<div class="col-12 col-md-4" data-for="convoy" hidden><label class="form-label mb-0" for="widget-convoys-k">Minimum snapshots (<code>k</code>): <output data-out="k"></output></label><input type="range" class="form-range" id="widget-convoys-k" min="2" max="10" step="1" value="4"></div>
</div>
<div data-chart></div>
<div class="d-flex align-items-start gap-3 mt-2">
<ul class="list-unstyled mb-0" data-out="list" aria-live="polite"></ul>
<button type="button" class="btn btn-sm btn-outline-secondary ms-auto" data-action="reset">Reset</button>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-convoys');
  const chart = root.querySelector('[data-chart]');
  const inputs = { eps: root.querySelector('#widget-convoys-eps'), m: root.querySelector('#widget-convoys-m'), k: root.querySelector('#widget-convoys-k'), threshold: root.querySelector('#widget-convoys-threshold') };
  const defaults = { eps: 5, m: 3, k: 4, threshold: 0.5 };
  const names = 'ABCDEFGHI'.split('');
  /* One row per runner: meters ahead of (or behind) the average pace at each snapshot */
  const START = [
    [28, 29, 28, 20, 13, 6, 0, -5, -9, -13],
    [31, 32, 31, 28, 28, 19, 12, 6, 1, -4],
    [34, 35, 34, 31, 31, 28, 28, 19, 13, 8],
    [44, 43, 41, 34, 34, 31, 31, 28, 29, 28],
    [52, 51, 49, 46, 42, 34, 34, 31, 32, 31],
    [60, 60, 58, 56, 52, 48, 42, 34, 35, 34],
    [-26, -27, -26, -28, -27, -29, -28, -27, -28, -29],
    [-29, -30, -30, -31, -30, -32, -31, -30, -31, -32],
    [-32, -33, -33, -34, -34, -35, -35, -34, -34, -35]
  ];
  const snapshots = START[0].length;
  const data = START.map((row) => row.slice());
  let mode = 'moving';
  const range = [-45, 70];
  const height = 360;
  const margin = { top: 26, right: 26, bottom: 40, left: 38 };
  const svg = d3.select(chart).append('svg').attr('role', 'group').attr('aria-label', 'Position of each runner at each snapshot, with detected groups shaded');
  const layers = { axes: svg.append('g'), bands: svg.append('g'), lines: svg.append('g'), handles: svg.append('g'), labels: svg.append('g') };

  /* DBSCAN for one snapshot. Returns a list of sets, leaving out noise. */
  function cluster(t, eps, min) {
    const near = data.map((row) => d3.range(data.length).filter((j) => Math.abs(row[t] - data[j][t]) <= eps));
    const label = data.map(() => -1);
    const groups = [];
    near.forEach((list, i) => {
      if (label[i] !== -1 || list.length < min) return;
      const members = new Set();
      const queue = [i];
      while (queue.length) {
        const j = queue.pop();
        if (label[j] !== -1) continue;
        label[j] = groups.length;
        members.add(j);
        if (near[j].length >= min) queue.push(...near[j]);
      }
      if (members.size >= min) groups.push(members);
    });
    return groups;
  }

  const overlap = (a, b) => new Set([...a].filter((v) => b.has(v)));

  /* A cluster keeps its ID while enough of its members carry over (Jaccard similarity) */
  function movingClusters(eps, m, threshold) {
    const latest = new Map();
    const found = [];
    d3.range(snapshots).forEach((t) => {
      const groups = cluster(t, eps, m);
      const candidates = [];
      groups.forEach((members, g) => latest.forEach((previous, id) => {
        const shared = overlap(members, previous).size;
        const jaccard = shared / (members.size + previous.size - shared);
        if (shared && jaccard >= threshold - 1e-9) candidates.push({ g, id, jaccard });
      }));
      const ids = new Map();
      const used = new Set();
      candidates.sort((p, q) => q.jaccard - p.jaccard || p.id - q.id).forEach(({ g, id }) => {
        if (ids.has(g) || used.has(id)) return;
        ids.set(g, id);
        used.add(id);
      });
      groups.forEach((members, g) => {
        const id = ids.has(g) ? ids.get(g) : latest.size;
        if (!found[id]) found[id] = [];
        latest.set(id, members);
        found[id].push({ t, members });
      });
    });
    return found;
  }

  /* Coherent Moving Cluster: a convoy keeps only the members who have stayed the whole time */
  function convoys(eps, m, k) {
    let candidates = [];
    const output = new Map();
    const finish = (c) => {
      if (c.end - c.start + 1 >= k) output.set([...c.members].sort(d3.ascending).join() + '@' + c.start + '-' + c.end, c);
    };
    d3.range(snapshots).forEach((t) => {
      const groups = cluster(t, eps, m);
      const taken = new Set();
      const next = new Map();
      const keep = (c) => next.set([...c.members].sort(d3.ascending).join() + '@' + c.start, c);
      candidates.forEach((candidate) => {
        let extended = false;
        groups.forEach((members, g) => {
          const shared = overlap(candidate.members, members);
          if (shared.size < m) return;
          extended = true;
          taken.add(g);
          keep({ members: shared, start: candidate.start, end: t });
        });
        if (!extended) finish(candidate);
      });
      groups.forEach((members, g) => { if (!taken.has(g)) keep({ members, start: t, end: t }); });
      candidates = [...next.values()];
    });
    candidates.forEach(finish);
    return [...output.values()].sort((p, q) => p.start - q.start)
      .map((c) => d3.range(c.start, c.end + 1).map((t) => ({ t, members: c.members })));
  }

  const list = (members) => [...members].sort(d3.ascending).map((i) => names[i]).join(', ');
  const color = (i) => (i < 8 ? `var(--widget-${i + 1})` : 'var(--bs-secondary-color)');

  function draw() {
    const eps = +inputs.eps.value;
    const m = +inputs.m.value;
    const k = +inputs.k.value;
    const threshold = +inputs.threshold.value;
    root.querySelector('[data-out="eps"]').textContent = eps + ' m';
    root.querySelector('[data-out="m"]').textContent = m;
    root.querySelector('[data-out="k"]').textContent = k;
    root.querySelector('[data-out="threshold"]').textContent = threshold.toFixed(2);
    root.querySelectorAll('[data-for]').forEach((node) => { node.hidden = node.dataset.for !== mode; });
    const width = chart.clientWidth;
    if (!width) return;
    const x = d3.scaleLinear([0, snapshots - 1], [margin.left + 10, width - margin.right]);
    const y = d3.scaleLinear(range, [height - margin.bottom, margin.top]);
    const groups = mode === 'moving' ? movingClusters(eps, m, threshold) : convoys(eps, m, k);

    svg.attr('height', height);
    layers.axes.selectAll('*').remove();
    layers.axes.append('g').attr('transform', `translate(${margin.left},0)`).call(d3.axisLeft(y).ticks(6).tickSize(-(width - margin.left - margin.right + 10)));
    layers.axes.append('g').attr('transform', `translate(0,${height - margin.bottom})`).call(d3.axisBottom(x).ticks(snapshots).tickFormat((d) => d + 1).tickSize(4));
    layers.axes.selectAll('.domain').remove();
    layers.axes.selectAll('.tick line').attr('stroke', 'var(--bs-border-color)');
    layers.axes.append('text').attr('x', 0).attr('y', 12).text('Meters ahead of average pace');
    layers.axes.append('text').attr('x', width - margin.right).attr('y', height - 5).attr('text-anchor', 'end').text('Snapshot');

    /* Shade each group from its rearmost to its front member, breaking where it disappears */
    const pad = 9;
    const edge = (d, pick) => y(pick([...d.members], (i) => data[i][d.t]));
    const area = d3.area().x((d) => x(d.t)).y0((d) => edge(d, d3.min) + pad).y1((d) => edge(d, d3.max) - pad);
    const pieces = groups.flatMap((group, i) => {
      const runs = [];
      group.forEach((d) => {
        const run = runs[runs.length - 1];
        if (run && run[run.length - 1].t === d.t - 1) run.push(d);
        else runs.push([d]);
      });
      return runs.map((run) => ({ i, run }));
    });
    layers.bands.selectAll('path').data(pieces).join('path').attr('d', (d) => area(d.run))
      .attr('fill', (d) => color(d.i)).attr('fill-opacity', 0.28).attr('stroke', (d) => color(d.i)).attr('stroke-width', (d) => (d.run.length === 1 ? 14 : 1.5)).attr('stroke-opacity', (d) => (d.run.length === 1 ? 0.28 : 1)).attr('stroke-linejoin', 'round');
    layers.labels.selectAll('.band').data(pieces).join('text').attr('class', 'band name').attr('text-anchor', 'middle')
      .attr('x', (d) => x(d.run[0].t)).attr('y', (d) => edge(d.run[0], d3.min) + pad + 13).text((d) => d.i + 1);

    layers.lines.selectAll('path').data(data).join('path').attr('d', (row) => d3.line((d, t) => x(t), (d) => y(d))(row))
      .attr('fill', 'none').attr('stroke', 'var(--bs-secondary-color)').attr('stroke-width', 1.5);
    const handles = data.flatMap((row, i) => row.map((value, t) => ({ i, t })));
    layers.handles.selectAll('.handle').data(handles, (d) => d.i + '-' + d.t).join((enter) => enter.append('circle').attr('class', 'handle').attr('tabindex', (d) => (d.t === 0 ? 0 : -1)).attr('role', 'button')
      .on('keydown', (event, d) => {
        const up = { ArrowUp: 1, ArrowDown: -1 }[event.key];
        const along = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!up && !along) return;
        event.preventDefault();
        if (up) return place(d, data[d.i][d.t] + up);
        const target = layers.handles.selectAll('.handle').filter((o) => o.i === d.i && o.t === d.t + along).node();
        if (target) target.focus();
      })
      .call(d3.drag().container(() => svg.node()).subject((event, d) => ({ x: event.x, y: scaleY(data[d.i][d.t]) })).on('drag', (event, d) => place(d, scaleY.invert(event.y)))))
      .attr('aria-label', (d) => `Runner ${names[d.i]}, snapshot ${d.t + 1}: ${Math.round(data[d.i][d.t])} meters. Up and down move it, left and right change snapshot.`)
      .attr('cx', (d) => x(d.t)).attr('cy', (d) => y(data[d.i][d.t])).attr('r', 5).attr('fill', 'var(--bs-body-color)').attr('stroke', 'var(--bs-body-bg)').attr('stroke-width', 1.5);
    /* Spread the end labels so close finishers stay readable */
    const labelY = [];
    let previous = -Infinity;
    d3.range(data.length).sort((p, q) => data[q][snapshots - 1] - data[p][snapshots - 1]).forEach((i) => {
      previous = Math.max(previous + 13, y(data[i][snapshots - 1]) + (Number.isFinite(previous) ? 4 : 0));
      labelY[i] = previous;
    });
    layers.labels.selectAll('.runner').data(data).join('text').attr('class', 'runner name').attr('x', width - margin.right + 10).attr('y', (row, i) => labelY[i]).text((row, i) => names[i]);

    const text = groups.map((group, i) => {
      const from = group[0].t + 1;
      const to = group[group.length - 1].t + 1;
      const when = from === to ? `snapshot ${from}` : `snapshots ${from} to ${to}`;
      if (mode === 'convoy') return `Convoy ${i + 1}: ${list(group[0].members)}, ${when}`;
      const first = list(group[0].members);
      const last = list(group[group.length - 1].members);
      return `Cluster ${i + 1}: ${first}${first === last ? '' : ' at first, ' + last + ' at the end'}, ${when}`;
    });
    const items = d3.select(root).select('[data-out="list"]').selectAll('li').data(text.length ? text : [mode === 'convoy' ? 'No convoys with these settings.' : 'No clusters with these settings.']).join('li');
    items.html('');
    if (text.length) items.append('span').attr('class', 'key me-2').style('background', (d, i) => color(i));
    items.append('span').text((d) => d);
  }

  const scaleY = d3.scaleLinear(range, [height - margin.bottom, margin.top]);
  function place(d, value) {
    data[d.i][d.t] = Math.max(range[0] + 2, Math.min(range[1] - 2, value));
    draw();
  }

  root.querySelectorAll('[data-action="mode"]').forEach((button) => button.addEventListener('click', () => {
    mode = button.dataset.value;
    root.querySelectorAll('[data-action="mode"]').forEach((other) => {
      other.classList.toggle('active', other === button);
      other.setAttribute('aria-pressed', other === button);
    });
    draw();
  }));
  Object.values(inputs).forEach((input) => input.addEventListener('input', draw));
  root.querySelector('[data-action="reset"]').addEventListener('click', () => {
    START.forEach((row, i) => row.forEach((value, t) => { data[i][t] = value; }));
    Object.keys(defaults).forEach((key) => { inputs[key].value = defaults[key]; });
    draw();
  });
  draw();
  new ResizeObserver(draw).observe(chart);
});
</script>
{% endraw %}
{% include components/widget-end.html %}

{% include components/heading.html heading='Other Applications of Trajectory Analysis' level=2 %}

As I said earlier, trajectory analysis can be applied to any object that changes positions in a vector space over time.  Based on this definition, trajectory analysis can be applied to many applications beyond geospatial trajectories.

Let's first consider the example of users on a website.  Users consume/read consume website content over time, based on what is being published by the website and as their short/long-term interests change over time.  By quantifying the consumed content into a point in vector space (using <a href="{% link experiment/_posts/2021-01-12-nlp-exploration-topic-models.md %}"> content topics</a>, content types, content authors, boolean vectors based on manually assigned tags, etc), the website can create a "trajectory" over time of their users.  Then these trajectories can be analyzed to inform content production, marketing, and recommendation systems:

*  Users can be clustered based on their trajectories and subtrajectories to create new marketing segments based on mutual interests/changing interests with other users, and to make  content recommendations based on the trajectories of user's peers in their assigned clusters.
*  Trajectories can be segmented and clustered to identify important/frequently visited "points" for guiding the production of future content
Using topic models, trajectory analysis can be used to analyze documents themselves.  Typical documents do not contain the same information in each sentence, each sentence builds on each other to convey a large idea.  By considering a document as a time-series of sentence-topic distributions, we can create a trajectory. 

<figure class="col-12 col-md-8 col-lg-6 mx-auto">
    <img class="lazy-load img-fluid d-block w-100" src="https://res.cloudinary.com/ddf6a1kku/image/upload/v1608680558/sentence_topic_trajectory_k6cezr.svg" alt="A visualization of mapping topics of sentences are used to create a vector space, where sentences are denoted by coordinates based on their topics.  In this example, the topics of  second paragraph/trajectory are similar in the first, second, and fourth sentence but differs significantly in the third sentence" />
    <figcaption>Here are two paragraphs which have been converted to a trajectory in a vector space. 
 The color of each sentence in each paragraph corresponds to a point in each respective trajectory.  The trajectories of the two paragraph are similar with the exception of the third point, in which the second trajectory differs significantly from the first trajectory.  Using convoy detectection, we could determine that the two paragraph approximately follow the same topic trajectory until the third paragraph.</figcaption>
</figure>

This trajectory can be used to:

*  Identify continuous sections of content that are about the same set of topics, using trajectory segmentation
*  Identify documents and subsections of documents that have similar progressions of topics through the documents, as well as common/uncommon progressions of topics, using trajectory clustering.

There are many more examples of applications of trajectory analysis on other types of data.  I will add those here as I come up with them, and supporting images/diagrams.

{% include components/heading.html heading='Conclusion and Further Reading' level=2 %}
Trajectory Analysis can be used to great advantage when used on geospatial trajectories, and has great applications on non-traditional trajectories as well.  

For more reading, see:

*  <a href="https://online-journals.org/index.php/i-joe/article/viewFile/3881/3315">T-DBSCAN: A Spatiotemporal Density Clustering for GPS Trajectory Segmentation</a>
*  <a href="https://www.researchgate.net/publication/314110266_An_Improved_DBSCAN_Algorithm_to_Detect_Stops_in_Individual_Trajectories">An Improved DBSCAN Algorithm to Detect Stops in Individual Trajectories</a>
*  <a href="https://ieeexplore.ieee.org/document/5548396">DB-SMoT: A Direction-Based Spatio-Temporal Clustering Method</a>
*  <a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7472055/pdf/sensors-20-04571.pdf">Big Trajectory Data Mining: A Survey of Methods, Applications, and Services</a>
*  <a href="https://link.springer.com/chapter/10.1007/11535331_21">On Discovering Moving Clusters in Spatio-temporal Data</a>
*  <a href="https://arxiv.org/pdf/1002.0963.pdf">Discovery of Convoys in Trajectory Databases</a>