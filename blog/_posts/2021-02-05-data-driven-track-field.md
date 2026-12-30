---
layout: post
title:  "Data-driven Track & Field/Cross Country"
description: Metrics for more mathematical approach to evaluating and quantifying track & field performances, the competition, and areas for improvement.
keywords: data,measurement,metric,speed,pace,rabbit,efficiency,track,field,jump,run,throw
tags: data math clustering python
---

{% include components/heading.html heading='Overview' level=2 %}

In the past 20 years the cost of storing data on a computer has plummeted and machine learning and data science have risen as methods for extracting more information from data.  Almost every aspect of track & field is measurable and can be recorded, making it primed to take advantage of these innovations and improve the sport.  But these innovations never happened in track & field, not because of failure, but because the implementations were never attempted.  The only significant development has been the <a href="https://www.tfrrs.org/">Track & Field Results Reporting System (TFRRS)</a> by <a href="https://www.directathletics.com/">Direct Athletics</a> as an authoritative data source for cross country and track & field results for United States university competitions backed by the USATF.  The TFRRS is a step in the right direction by making data publicly available for free, but the narrow scope of the system falls far short of what could have been delivered to the track & field community. For what is already available in race-result data, see [High Level Analysis of Race Results]({% link blog/_posts/2018-04-07-analysis-race-results.md %}) and [Web Analytics for Race Result Websites]({% link blog/_posts/2018-06-17-analytics-race-result-websites.md %}).

Track is primed for expanding this functionality to include large-scale analysis using statistics, data science and machine learning.  Performances from most venues are comparable due to the standardization of competition arenas.  This comparability allows statisticians (such as the <a href="https://more.arrs.run/">ARRS</a>) to analyze these performances.  But the main factor that would allow this analysis is the sentiment towards data analysis in recent years.  Since the mid-2000s data storage costs and plummetted, data analysis tools have become cheaper and more common, and data analysis skills and educational tools have become widely available.  This change in culture primes the athletics community for moving successfully towards an analytical approach.
Performance can contain information regarding how the athlete's performance was achieved, and/or the conditions under which the performance was achieved.  For example, long jump analysis could discover that my best long jumps tend to be on my latter attempts, or that I tend to run my faster 3000m times when I start slower and avoid leading the race from the start.  When gathered in large numbers, these recorded metrics may contain information regarding significant trends in athletes, teams, communities, or even the sport worldwide that have yet to be identified.  Analytical approaches such as data science and machine learning techniques can identify these trends, forecast results, and automate tasks.

To take advantage of these innovations, datasets need to contain many samples with many dimensions of data.  But track & field meets currently record only the minimal metrics needed to determine the outcome of the competitions.  Most high school meets only record the final times in running events, and only the final distances/heights in jumps and throws.  WorldAthletics is the leader in data collection for the sport, regularly recording reaction times off of the blocks for sprinting events, the splits of runners at periodic intervals in distance events, and the wind speed in throwing, jumping, and sprint events.  However, no analysis on that data is available, and the data is exclusively stored on the WorldAthletics website with no API access (that I know of) between WorldAthletics and any other organization.  Again, like TFRRS, the steps taken by WorldAthletics are in the right direction but there are many more performances to be collected and many more dimensions to be collected about those performances before data science and machine learning can make a significant impact.  Recording splits by hand is one place to start, which is why I built [Epochron]({% link project/_posts/2026-08-11-epochron-stopwatch.md %}).

By recording mathematical descriptions of performances through metrics instead of only the outcomes, track & field can establish itself as a pioneer of innovation and flagship sport in data-driven improvement.  Computers can be used to identify patterns, trends, and anomalies in performances for coaches to enhance their athletes by optimizing training and competitive strategies.  Coaches and athletes in the present and in the future can learn from the physical/technical/strategic successes and failures of their peers and predecessors.  Instead of forgetting the past successes/failures of track & field to history, present and future coaches/athletes can learn from them instead of repeating past failed experiments, and instead use the effective approaches that their predecessors invented, or invent new approaches that will surpass them and be made evident in the performances that use them.

By giving open, programmatic access of that data, track & field businesses can develop new applications for the community, innovative projects from enthusiastic software developers, and research from academia, and new insights from data enthusiasts.  Such applications could include a reputation management system based on the quality of performances by an athlete and their disciplinary records (or lack thereof), identifying suspected doping using network science and anomaly detection, or an early detection system for identifying potentially promising coaches/athletes for optimal allocation of coaching/training resources for those individuals.  I explore how to manage that kind of reputation in [Trustworthy Alternatives to Improving Performance Lists]({% link experiment/_posts/2021-07-12-trustworthy-alternatives-improving-performance-lists-track-field.md %}#accountability-through-formalized-trust), and how to detect anomalous performances in [Applications of Machine Learning for Running]({% link blog/_posts/2019-05-05-applications-machine-learning-racing.md %}#anomaly-detection).

Collecting more metrics regarding track & field events is the first step towards a data-driven sport.  First and foremost, recorded metrics should be simple to measure/calculate, easy to interpret, and yield meaningful information about a particular type of performance.  I have identified some technical metrics and strategic metrics that could provide more detail into athletic performances and would be useful in bringing track & field for the digital, data-driven world.  Technical metrics such as splits provide feedback to coaches and competitors regarding how behavior during the race results in better/worse absolute outcomes (ex. duration in a running event, distance in a throwing event, etc.).  Strategic metrics indicate if the competitor is improving relative to the other competitors (i.e. is the competitor any closer to winning the competition).

{% include components/heading.html heading='Rankings' level=2 %}

Track & field and cross country at all levels have rankings, but these rankings do not yield value for the athletes, or athletic community as they could.   Rankings are currently based on the best performance of the athlete's season into account, which makes the rankings good for comparing athletes based on their peak performances.  While these ranking are easy to calculate and easy to understand, these rankings do not give a complete picture of the athletes' skill and contributions.  We first need to define what qualities are valued in rankings.  Based on my assumptions, I will put forth the qualities that I see to be valuable:

*  Quality of performance.  What is the quality of the performances of the athlete?   To calculate this, this could be considered the average time/distance of performances from the world record in the  event, where the athlete with the closest average time/distance from the world record is considered the highest ranked.
*  Consistency of performance.  How consistent are the performances of the athlete?  How volatile is the quality of performances by the athlete?  This could be measured as the <a href="https://en.wikipedia.org/wiki/Standard_deviation">standard deviation</a>, or <a href="https://en.wikipedia.org/wiki/Standard_error">standard error</a> of all performances in an event during a given time period, where the athlete with the lowest standard deviation is considered the highest ranked.
*  Diversity of performance.  How widely across the range of events can the athlete perform?


We also need to define how to evaluate the athletes in the context of competition:

*  Performance maximization:  Maximizing the quality of performance in a single event.   This is the individualistic approach to athletics, where the athlete is focused on either winning (ex. <q>If you're not first you're last</q>) or performing their best in a single event.  This approach tends to be most important when evaluating the capability of an athlete to compete at a higher level of competition and tends to get the most publicity.
*  Point maximization: Maximizing the overall aggregate quality of performances over a set of events.  In track & field, a team does not necessarily need to have anyone win any event in order to win a meet overall.  An athlete can be a major contributor to their teams overall goal by being good at many events, but not the best in any single event.  This also applies to multi-events, where athletes to do not need to have the best performance in any event in order to win their overall mult-event, but need to performance consistently well across all the events so that the aggregate sum of the points they have earned is higher than their competitors.
The current approach to rankings focus solely on the performance maximization objective by using the best performance of the athlete. The consistency and diversity of performances are not taken into account, thus ignoring the value of point maximization.  By excluding the diversity of competition, multi-event athletes cannot be recognized for their aggregate contributions across multiple events. By excluding consistency, the dependable athletes who perform reasonably well (but never win) at meets cannot be recognized. Instead of replacing the existing approach to rankings, multiple approaches to rankings could be created for the athletics community to highlight the strengths of the athletes.  Being a good athlete

{% include components/heading.html heading='Distance Events' level=2 %}

Competitors in running races have ultimately have two metrics that measures the success/failure of their performance: final placement at the end of the completed, and the time in which the competition was completed.  Both of these metrics are outcome-based but determined by the competitor's behavior throughout the race.  But there are no metrics that quantify the performance throughout their race. 
 Such metrics could be used to differentiate between the behaviors of athletes.

Before we go on, we need to be able to make better use of what we already have: splits.  To do so, we need to be able to approximate distance/time/positions of competitors at any time thoughout a race based on known splits.  For example, if we have split data for a person at the 100m and 200m marks in a race, we should be able to approximate where they are at the 150m mark.  Here is some code which makes this possible:

{% highlight python %}{% raw %}class Race(object):
    __slots__ = ('entities', 'race_distance')

    def __init__(self, race_distance):
        self.entities = dict()
        self.race_distance = race_distance

    def add_split(self, distance, duration, entity, is_final=False):
        """
        Adds a split to a race for a given entity

        Parameters:
            distance (int|float):  The distance the entity has travelled
            duration (int|float):  The duration of the race
            entity (object):  A unique identifier of an entity

        Returns:
            None
        """
        if (distance <= 0 or distance >= self.race_distance):
            raise ValueError('distance must be between 0 and the race distance (%r)' % (self.race_distance, ))
        if duration <= 0:
            raise ValueError('duration must be > 0')

        distance = float(distance)
        duration = float(duration)
        if entity in self.entities and distance in self.entities[entity]:
            raise ValueError('entity %r already has a split for %r' % (entity, distance))

        self.entities.setdefault(entity, dict())
        self.entities[entity].setdefault(distance, duration)

    def has_split(self, distance, entity):
        """
        Adds a split to a race for a given entity

        Parameters:
            distance (int|float):  The distance the entity has travelled
            entity (object):  A unique identifier of an entity

        Returns:
            bool: indicates if the entity already has a split for the given distance
        """
        if (distance <= 0 or distance >= self.race_distance):
            raise ValueError('distance must be between 0 and the race distance (%r)' % (self.race_distance, ))
        return entity in self.entities and distance in self.entities[entity]

    def remove_split(self, distance, entity):
        """
        Removes a split from a given entity

        Parameters:
            distance (int|float):  The distance of the split to be removed
            entity (object):  A unique identifier of an entity

        Returns:
            None
        """
        if entity in self.entities and distance in self.entities[entity]:
            del self.entities[entity][distance]

    def duration(self, distance, entity):
        """
        Approximates the duration of the race when the given entity was at a
        given distance.

        Parameters:
            distance (int|float):  The distance of the split to be removed
            entity (object):  A unique identifier of an entity

        Returns:
            float: race duration when the given entity was at the given distance.
        """
        if (distance <= 0 or distance >= self.race_distance):
            raise ValueError('distance must be between 0 and the race distance (%r)' % (self.race_distance, ))
        if entity not in self.entities:
            raise ValueError('Entity %r not in race' % (entity, ))

        if distance in self.entities[entity]:
            return self.entities[entity][distance]

        # Use the splits on either side of the requested distance.  Beyond the
        # last split, carry on at the speed of the last segment.
        splits = [(0.0, 0.0)] + sorted(self.entities[entity].items())
        end = next((i for i, split in enumerate(splits) if split[0] >= distance), len(splits) - 1)
        (start_distance, start_duration), (end_distance, end_duration) = splits[end - 1], splits[end]
        split_speed = (end_distance - start_distance) / (end_duration - start_duration)
        return start_duration + (distance - start_distance) / split_speed

    def entity(self, duration, position):
        """
        Gives the entity at the given position at the given distance/duration

        Parameters:
            duration (int|float):  The duration of the race
            position (int):  The desired position

        Returns:
            object: unique identifier of the entity at the given position at the given race duration
        """
        if duration <= 0:
            raise ValueError('duration must be > 0')
        if 1 > position or position > len(self.entities):
            raise ValueError('Must specify a position between 1 and %i' % (len(self.entities), ))
        estimated_values = dict()
        for competitor in self.entities:
            estimated_distance = self.distance(duration, competitor)
            estimated_values[competitor] = estimated_distance
        sorted_entities = sorted(estimated_values.keys(), key=lambda e: estimated_values[e], reverse=True)
        return sorted_entities[position - 1]

    def position(self, entity, distance=None, duration=None):
        """
        Approximates the entity position at a given distance/duration.
        """
        if entity not in self.entities:
            raise ValueError('Entity %r not in race' % (entity, ))
        if bool(distance) == bool(duration):
            raise ValueError('Must specify either distance or duration')

        if duration and duration <= 0:
            raise ValueError('duration must be > 0')

        if distance and (distance <= 0 or distance >= self.race_distance):
            raise ValueError('distance must be between 0 and the race distance (%r)' % (self.race_distance, ))

        estimated_values = dict()
        if distance:
            for competitor in self.entities:
                estimated_duration = self.duration(distance, competitor)
                estimated_values[competitor] = estimated_duration
            sorted_entities = sorted(estimated_values.keys(), key=lambda e: estimated_values[e])
        else:
            for competitor in self.entities:
                estimated_distance = self.distance(duration, competitor)
                estimated_values[competitor] = estimated_distance
            sorted_entities = sorted(estimated_values.keys(), key=lambda e: estimated_values[e], reverse=True)
        return sorted_entities.index(entity) + 1

    def distance(self, duration, entity):
        """
        Approximates the distance of an entity at a given duration of the race

        Parameters:
            duration (int|float):  The duration of the race
            entity (object):  A unique identifier of an entity

        Returns:
            float: distance travelled by the given entity after the given race duration.
        """
        if duration <= 0:
            raise ValueError('duration must be > 0')
        if entity not in self.entities:
            raise ValueError('Entity %r not in race' % (entity, ))

        # Use the splits on either side of the requested duration.  Beyond the
        # last split, carry on at the speed of the last segment.
        splits = [(0.0, 0.0)] + sorted(self.entities[entity].items())
        end = next((i for i, split in enumerate(splits) if split[1] >= duration), len(splits) - 1)
        (start_distance, start_duration), (end_distance, end_duration) = splits[end - 1], splits[end]
        split_speed = (end_distance - start_distance) / (end_duration - start_duration)
        return min(start_distance + split_speed * (duration - start_duration), self.race_distance)


if __name__ == '__main__':
    race = Race(5000)
    race.add_split(1000, 163, "Doug")
    race.add_split(2000, 370, "Doug")
    race.add_split(1000, 161, "Joe")
    race.add_split(2000, 373, "Joe")
    print(race.duration(900, "Doug"))  # Doug will cross the 900m mark at approximately 146.7 seconds
    print(race.distance(375, "Doug"))  # At 375 seconds into the race, Doug will be at approximately 2024.15m 
    print(race.position("Doug", distance=2000))  # At the 2000m mark, Doug is in 1st place
    print(race.position("Joe", duration=200))  # 1  200 seconds into the race, Joe was in 1st place
    print(race.entity(200, 1))  # 200 seconds into the race, Joe was/is in 1st place{% endraw %}{% endhighlight %}

This `Race` class encapsulates functionality to determine where a competitor was in a course at a given time, when a competitor was at a given distance, and their position at a given time/distance all based on the available split data for the competitor.  As more split data becomes available, the approximations become more accurate.  This creates a baseline for further metrics.  This class can also be used to estimate splits for approximating <a href="{% link blog/_posts/2020-12-26-pack-behavior-classifications-competition.md %}">pack membership throughout a race</a>.

We could go about creating our own custom metrics for distance running, which would no doubt be valuable.  But I think we need to start with metrics that are universal to all races, and NASCAR and Formula One have plenty of them:

#### Competitor


<dl>
    <dt>Opening position</dt>
    <dd>The position obtained by a competitor in the opening of the race.  The race opening would be from when the starting gun goes of, to when the competitors have all reached the inside of the track.</dd>

    <dt>Early/middle/closing position improvement</dt>
    <dd>These 3 metrics number of positions a competitor improves  over the first/middle/last x% of a race.  If this number is negative, indicates that they their position worsened during that period.</dd>

    <dt>Mean Early/Middle/ Closing position improvement</dt>
    <dd>These 3 metrics are the number of positions a competitor improves  over the last x% of a race.  If this number is negative, indicates that they their position tends to worsen during that period of races.  A moving average could also be taken to avoid giving too much weight to outliers.</dd>

    <dt>Consecutive laps/segments without being passed</dt>
    <dd>number of consecutive laps/segments a competitor has gone while only maintaining/improving their position.</dd>

    <dt>Fastest n-meters</dt>
    <dd>Fastest time the competitor traverses n-meters throughout the race</dd>

    <dt>passes</dt>
    <dd>Total number of times the competitor passes other competitors over a given time/distance interval.</dd>

    <dt>passed</dt>
    <dd>Total number of times the competitor is passed by other competitors over a given time/distance interval.</dd>

    <dt>net position change</dt>
    <dd>Indicates the change in position at two points in distance/time during the race.  If a competitor is in 4th place at the start of the interval and in 6th place at the end of the interval, then the net position change is +2.  If they are in 4th place at the start of the interval and in 1st place at the end of the interval, the next position change is -3.  If they have the same position at the start and end of the interval, then it is 0.</dd>

    <dt>total position changes</dt>
    <dd>Indicates the total number of times the competitor's position changed in a time/distance interval during the race.  For example, if during an interval the competitor drops back 2 positions, then the total positions changes is two.  But, if the competitor loses 2 positions and then regains one of the positions, then the total position changes is 3.</dd>

    <dt>consecutive passes</dt>
    <dd>The maximum number of consecutive passes the competitor made without being passed themselves in a given time/distance interval.</dd>

    <dt>laps/segments where position was/was not improved</dt>
    <dd>The number of laps/segments where the competitor did/did not improve their position.</dd>

    <dt>mean finish position</dt>
    <dd>The average of the finish positions that the competitor over the course of multiple races.</dd>

    <dt>laps/segments led</dt>
    <dd>The number of laps/segments that the competitor led the race.</dd>

    <dt>laps/segments at position n</dt>
    <dd>The number of laps/segments that the competitor held position n.  This metrics can be recorded for as many position the competitor held through the race</dd>

    <dt>Margin of defeat</dt>
    <dd>The time/distance of the competitor to the first place finisher.  The margin of defeat for the victor would be 0.</dd>

    <dt>Normalized Split Ratio (NSR)</dt>
    <dd>NSR compares the effort expended in each mini-race relative to your overall effort. Divide each split time by your average split time, then subtract 1. Positive values indicate harder efforts, negative values signify easier ones. This lets you see an athlete's pacing strategy (even splits, negative splits, etc.) and identify potential fatigue points.</dd>

    <dt>Pace Variability Index (PVI)</dt>
    <dd>Quantifies how smoothly you navigate the race. Calculate the standard deviation of your split times relative to your average pace. A low PVI means consistent running, while a high PVI indicates significant fluctuations in effort. Think of it as a measure of an athlete's "cruise control" ability.</dd>

    <dt>Correlation between Splits</dt>
    <dd>Do strong performances in one segment tend to predict good times in others? This can reveal pacing patterns and identify key sections for success.  This can be applied to individual athletes level or to thousands of runners to identify trends.</dd>
</dl>

The metrics quantify a specific aspect of a competitor's performance, and describe their behavior throughout the race in terms of time and position.  For example, If a competitor has an opening position of 1, and a net position change of 0, and a total position change of 0, then the competitor was the leader of the entire race.  If the competitor had a high (worse) opening position and an above-zero early/middle/closing position improvement then the competitor had a bad start but made up for it throughout the race.  Competitors can be evaluated in terms of tactical behavior using these metrics, and further quantify the nature of racing.

<div id="race-replay" class="nw" data-widget="race_replay"></div>

<script>
document.addEventListener('DOMContentLoaded', () => {
  const { parseSplits, formatTime } = NormWidgets;
  const field = [
    ['Ana', '3:02, 3:08, 3:12, 3:10, 2:55'],
    ['Bea', '3:10, 3:09, 3:05, 3:03, 3:02'],
    ['Cat', '2:58, 3:05, 3:15, 3:20, 3:12'],
    ['Dee', '3:12, 3:11, 3:08, 3:00, 2:52'],
  ];
  const root = d3.select('#race-replay');
  root.append('div').attr('class', 'q').text('Who did the passing? A 5K replay from 1K splits');
  const inputs = field.map(([name, value]) => {
    const line = root.append('div').attr('class', 'row').append('div').attr('class', 'fields');
    line.append('span').text(name);
    return line.append('input').attr('type', 'text').property('value', value)
      .attr('aria-label', `${name} 1K splits`).attr('data-control', 'splits').on('input', () => load());
  });
  const controls = root.append('div').attr('class', 'row').append('div').attr('class', 'fields');
  const play = controls.append('button').attr('type', 'button').attr('data-control', 'playback').text('Play');
  const slider = controls.append('input').attr('type', 'range').attr('min', 0).attr('step', 1)
    .attr('aria-label', 'Race clock').attr('data-control', 'race_clock').on('input', () => { stop(); draw(); });
  const clock = controls.append('span');
  const track = root.append('svg').attr('viewBox', '0 0 600 100').attr('fill', 'currentColor')
    .style('width', '100%').style('max-width', '600px').style('display', 'block').style('font-size', '13px');
  const table = root.append('table').style('width', '100%').style('margin', '0.4rem 0 0');
  const note = root.append('p').attr('class', 'verdict').attr('aria-live', 'polite');
  let runners = [], timer = null;
  // Kilometres covered at time t, at even pace between splits.
  const distanceAt = (times, t) => {
    const k = times.findIndex((x) => x >= t);
    if (k === -1) return times.length - 1;
    return k === 0 ? 0 : k - 1 + (t - times[k - 1]) / (times[k] - times[k - 1]);
  };
  const stop = () => { if (timer) timer.stop(); timer = null; play.text('Play'); };
  const draw = () => {
    const t = +slider.property('value');
    clock.text(formatTime(t));
    const x = d3.scaleLinear([0, runners[0].times.length - 1], [45, 585]);
    track.selectAll('*').remove();
    d3.range(runners[0].times.length).forEach((km) => {
      track.append('line').attr('x1', x(km)).attr('x2', x(km)).attr('y1', 0).attr('y2', 84)
        .attr('stroke', 'currentColor').attr('opacity', 0.2);
      track.append('text').attr('x', x(km)).attr('y', 98).attr('text-anchor', 'middle').text(`${km}K`);
    });
    runners.forEach((r, i) => {
      const y = 12 + i * 20;
      track.append('text').attr('x', 0).attr('y', y + 4).text(r.name);
      track.append('circle').attr('cx', x(distanceAt(r.times, t))).attr('cy', y).attr('r', 7).attr('fill', d3.schemeTableau10[i]);
    });
  };
  const load = () => {
    stop();
    const splits = inputs.map((input) => parseSplits(input.property('value')));
    const valid = splits.every((s) => s && s.length === splits[0].length);
    table.style('display', valid ? null : 'none');
    note.text(valid ? 'Positions are compared at each 1K split.' : 'Give every runner the same number of splits (at least two), such as 3:05.');
    if (!valid) return;
    runners = splits.map((s, i) => ({ name: field[i][0], times: [0, ...d3.cumsum(s)] }));
    // Position of each runner at each split: 1 + the number who got there sooner.
    const places = runners.map((r) => r.times.map((time, k) => 1 + runners.filter((o) => o.times[k] < time - 0.001).length));
    const rows = runners.map((r, i) => {
      let passes = 0, passed = 0;
      for (let k = 2; k < r.times.length; k++) {
        runners.forEach((o) => {
          const was = o.times[k - 1] - r.times[k - 1], is = o.times[k] - r.times[k];
          if (was < 0 && is > 0) passes++;
          if (was > 0 && is < 0) passed++;
        });
      }
      return [r.name, places[i][1], passes, passed, places[i].slice(1).filter((p) => p === 1).length,
        places[i][r.times.length - 1], formatTime(r.times[r.times.length - 1])];
    });
    table.selectAll('*').remove();
    const head = ['Runner', 'At 1K', 'Passes', 'Passed', 'Splits led', 'Finish', 'Time'];
    [head, ...rows].forEach((cells, n) => {
      const tr = table.append('tr');
      cells.forEach((c) => tr.append(n ? 'td' : 'th').style('text-align', 'left').text(c));
    });
    const end = Math.ceil(d3.max(runners, (r) => r.times[r.times.length - 1]));
    slider.attr('max', end).property('value', Math.round(end / 2));
    draw();
  };
  play.on('click', () => {
    play.attr('data-control-value', timer ? 'pause' : 'play');
    if (timer) return stop();
    if (!inputs.every((input) => parseSplits(input.property('value')))) return;
    const end = +slider.attr('max');
    const from = +slider.property('value') >= end ? 0 : +slider.property('value');
    play.text('Pause');
    // A whole race plays in about 15 seconds.
    timer = d3.timer((elapsed) => {
      const t = Math.min(end, from + (elapsed * end) / 15000);
      slider.property('value', t);
      draw();
      if (t >= end) stop();
    });
  });
  load();
});
</script>

#### Race

For coaches, race-level metrics provide invaluable insights that can significantly enhance their training strategies and race preparations. These metrics offer a comprehensive view of how their athletes perform under various conditions and against different levels of competition. By analyzing data such as negative split ratios, pacing consistency, and performance variation across different course segments, coaches can identify areas for improvement in their athletes' race strategies and physical preparation. Moreover, metrics that account for course difficulty and weather conditions allow coaches to set more accurate performance goals and better evaluate their athletes' progress over time, leading to more effective and personalized training programs.

Race officials and organizers benefit greatly from these metrics as they strive to create fair, challenging, and enjoyable events. Course difficulty ratings, DNF rates, PB rates, and weather impact factors can help organizers assess and improve course designs, ensuring they find the right balance between challenge and accessibility. Metrics related to race competitiveness, such as finishing time spreads and elite participation rates, can be used to market events and attract a diverse field of participants.

For governing organizations like USATF, race-level metrics serve as crucial tools for maintaining the integrity and progression of the sport. These metrics enable fair comparisons between different events and venues, facilitating the creation of standardized qualifying times for championship events. Performance trends derived from these metrics can inform rule changes, such as adjusting age group categories or implementing new safety regulations. Moreover, comprehensive race data helps governing bodies track the sport's growth, identify emerging trends, and make informed decisions about resource allocation for athlete development programs. By analyzing metrics across multiple events and seasons, these organizations can also work towards reducing disparities in competition quality and ensuring a level playing field for athletes across different regions.

<dl>
    <dt>Elevation gain/loss</dt>
    <dd>Total elevation gain and loss throughout the course, indicating overall terrain difficulty.</dd>
    <dt>Depth of field index</dt>
    <dd>Percentage of runners finishing within a certain time (e.g., 10%) of the winner.</dd>
    <dt>Personal best (PB) percentage</dt>
    <dd>The proportion of runners who achieved a personal best time in the race. This can indicate how favorable the course and conditions were for fast times.</dd>
    <dt>Negative split ratio</dt>
    <dd>The percentage of race participants who ran negative splits (finishing faster in the second half). This metric indicates the prevalence of strong finishes and race strategies.  This can also be calculated for an individual across multiple races.</dd>
    <dt>Slowest race segment</dt>
    <dd>Cross country and road races have different terrain in different segments.  By identifying which segments/splits are consistently fastest or slowest, we can estimate a difficulty of the segments.  The splits for these segments cna also be compared to the splits of participants from other races to further refine the validity of the measure.</dd>
    <dt>Mean/Median race time/split</dt>
    <dd>Compare the mean and median race/split times to identify if the race/segment skewed faster or slower, in a simple measure for anyone to understand.</dd>
    <dt>Dropout rate</dt>
    <dd>The percentage of registered participants who did not finish the race. This can indicate course difficulty, weather conditions, or other factors affecting race completion.</dd>
    <dt>Pace variability</dt>
    <dd>A measure of how consistent runners' paces were throughout the race. This can be calculated as the standard deviation of split times for each runner, then averaged across all participants.</dd>
</dl>

##### Normalization

At its core, normalization is the process of adjusting values measured on different scales to a common scale, enabling meaningful comparisons. For runners and race analysts, this concept is particularly important when examining split times across various race distances, terrains, weather conditions, and competitor speeds.

Raw split times, while informative, can be misleading when comparing performances across different races or even within the same race. Factors such as elevation changes, weather conditions, and fatigue can significantly impact split times, making direct comparisons challenging. Normalization addresses these issues by creating a level playing field, allowing us to discern patterns, assess relative performance, and gain deeper insights into a runner's pacing strategy and overall effort.

Imagine trying to compare your 5K splits to your marathon splits, or your performance in a hilly trail race to a flat road race. Without normalization, these comparisons would be apples to oranges. Normalization allows us to account for factors such as distance, terrain, weather conditions, and even individual athletic ability. This enables runners and coaches to gain deeper insights into performance trends, make fair comparisons, and set realistic goals.
For example, normalizing data could help you understand if your pacing strategy in a 10K is relatively more consistent than in a half marathon, even though the absolute pace differences between splits might be smaller in the longer race.

###### Min-Max Scaling

Min-max scaling is perhaps the most straightforward normalization technique. It scales all values to a fixed range, typically between 0 and 1. This method is intuitive because it preserves the relative differences between data points.
For instance, if you're comparing split times across different races, min-max scaling would transform the slowest split to 0 and the fastest to 1, with all others falling in between. This allows you to easily see which portions of each race were relatively faster or slower, regardless of the absolute pace.  However, it's important to note that this method is sensitive to outliers and may not account for the overall distribution of split times unless explicitly done so.

<style>
  .nw { margin: 1rem 0; padding: 0.6rem 0.8rem; border: 1px solid rgba(127, 127, 127, 0.4); border-radius: 6px; font-size: 0.9rem; }
  .nw .q { font-weight: 600; }
  .nw .row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.75rem; margin-top: 0.3rem; }
  .nw .fields { flex: 1 1 15rem; display: flex; align-items: center; gap: 0.4rem; min-width: 0; }
  .nw input, .nw select { font: inherit; padding: 0 0.25rem; min-width: 0; }
  .nw input { flex: 1; width: 4rem; }
  .nw svg { flex: 0 1 260px; width: 260px; max-width: 100%; height: auto; font-size: 11px; }
  .nw .verdict { margin: 0.4rem 0 0; }
</style>

<div id="norm-minmax" class="nw" data-widget="min_max_normalization"></div>

<script>
// Shared by the normalization widgets in this post.  Requires D3 v7.
window.NormWidgets = (() => {
  // "45.2", "7:45" or "1:59:30" to seconds; NaN if it isn't a positive time.
  const parseTime = (text) => {
    if (!/^(\d+:){0,2}\d+(\.\d+)?$/.test(text.trim())) return NaN;
    const seconds = text.trim().split(':').reduce((total, part) => total * 60 + Number(part), 0);
    return seconds > 0 ? seconds : NaN;
  };
  // Comma separated splits; null unless there are at least two valid times.
  const parseSplits = (text) => {
    const seconds = text.split(',').map(parseTime);
    return seconds.length < 2 || seconds.some(Number.isNaN) ? null : seconds;
  };
  const formatTime = (seconds) => {
    const whole = Math.round(seconds * 10) / 10;
    const h = Math.floor(whole / 3600), m = Math.floor((whole % 3600) / 60);
    const s = +(whole % 60).toFixed(1);
    const ss = (s < 10 ? '0' : '') + s;
    return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
  };
  const stats = (s) => {
    const mean = d3.mean(s);
    return { mean, sd: Math.sqrt(d3.mean(s, (t) => (t - mean) ** 2)), range: d3.max(s) - d3.min(s) };
  };
  // Small vertical bars, one per split.  Both rows share a scale.
  const bars = (svg, values, [low, high], format) => {
    const y = d3.scaleLinear([low, high === low ? low + 1 : high], [44, 14]);
    const x = d3.scaleBand(d3.range(values.length), [0, 260]).padding(0.15);
    svg.attr('viewBox', '0 0 260 58');
    svg.append('line').attr('x2', 260).attr('y1', y(0)).attr('y2', y(0)).attr('stroke', 'currentColor').attr('opacity', 0.4);
    values.forEach((v, i) => {
      svg.append('rect').attr('x', x(i)).attr('width', x.bandwidth())
        .attr('y', Math.min(y(v), y(0))).attr('height', Math.max(1.5, Math.abs(y(v) - y(0))))
        .attr('fill', d3.schemeTableau10[v < 0 ? 1 : 0])
        .append('title').text(`split ${i + 1}: ${format(v)}`);
      if (values.length <= 6) {
        svg.append('text').attr('x', x(i) + x.bandwidth() / 2).attr('text-anchor', 'middle').attr('fill', 'currentColor')
          .attr('y', v < 0 ? y(v) + 11 : y(v) - 3).text(format(v));
      }
    });
  };
  // Two editable rows and a plain-language answer.  compute(rows) gets each row's
  // field texts and returns { draw: (svg, rowIndex), verdict } or null.
  const compare = (selector, { question, rows, compute }) => {
    const root = d3.select(selector);
    const head = root.append('div').attr('class', 'q');
    head.append('span').text(question + ' ');
    const lines = rows.map((row) => {
      const line = root.append('div').attr('class', 'row');
      const fields = line.append('div').attr('class', 'fields');
      fields.append('span').text(row.name);
      const inputs = row.fields.map((field) => {
        if (field.before) fields.append('span').text(field.before);
        return fields.append('input').attr('type', 'text').property('value', field.value)
          .attr('aria-label', `${row.name} ${field.label}`).attr('data-control', field.control).on('input', () => update());
      });
      return { inputs, svg: line.append('svg').attr('fill', 'currentColor') };
    });
    const verdict = root.append('p').attr('class', 'verdict').attr('aria-live', 'polite');
    function update() {
      const result = compute(lines.map((l) => l.inputs.map((i) => i.property('value'))));
      lines.forEach((l, i) => {
        l.svg.selectAll('*').remove();
        if (result && result.draw) result.draw(l.svg, i);
      });
      verdict.text(result ? result.verdict : 'Check the times: use a format like 7:45, and at least two splits per row.');
    }
    update();
    const setValues = (values) => {
      lines.forEach((l, i) => l.inputs.forEach((input, j) => input.property('value', values[i][j])));
      update();
    };
    return { head, setValues };
  };
  // compare() for two lists of splits.
  const splits = (selector, { question, initial, transform, domain, format, verdict }) => compare(selector, {
    question,
    rows: initial.map(([name, value]) => ({ name, fields: [{ value, label: 'splits, comma separated', control: 'splits' }] })),
    compute: (texts) => {
      const races = texts.map(([text]) => parseSplits(text));
      if (races.includes(null)) return null;
      const values = races.map(transform);
      const shared = domain || d3.extent([0, ...values.flat()]);
      return { draw: (svg, i) => bars(svg, values[i], shared, format), verdict: verdict(races, values) };
    },
  });
  return { parseTime, parseSplits, formatTime, stats, compare, splits };
})();
document.addEventListener('DOMContentLoaded', () => {
  const { formatTime, stats } = NormWidgets;
  // 1 = fastest split, 0 = slowest.  All-equal splits have no shape, so score 0.
  const score = (s) => s.map((t) => (stats(s).range ? (d3.max(s) - t) / stats(s).range : 0));
  NormWidgets.splits('#norm-minmax', {
    question: 'Do a faster and a slower runner pace the same way?',
    initial: [['A', '6:00, 6:09, 6:12, 6:03'], ['B', '9:00, 9:30, 9:40, 9:10']],
    transform: score,
    domain: [0, 1],
    format: (v) => v.toFixed(2),
    verdict: ([a, b], [x, y]) => {
      const same = x.length === y.length && x.every((v, i) => Math.abs(v - y[i]) < 0.05);
      const paces = `A averages ${formatTime(stats(a).mean)} per split and B ${formatTime(stats(b).mean)}`;
      return same
        ? `Yes. ${paces}, but with speed taken out their patterns match exactly. The raw times don't make that obvious.`
        : `Not quite. ${paces}; with speed taken out, the bars show where their patterns differ.`;
    },
  });
});
</script>

###### Age/Gender Normalization

Age/Gender/Regional Normalization involves adjusting raw running times based on established age-graded tables or world records for specific age groups and genders. These tables are typically derived from statistical analyses of top performances across various distances and demographics. For instance, a female runner's marathon time might be normalized against the women's world record, while a male runner's time would be normalized against the men's world record, allowing for a fair comparison of their relative achievements. When age or gender isn't recorded, it can be estimated from external data; see [Predicting Attributes/Demographics]({% link blog/_posts/2018-04-07-predicting-demographics-probability.md %}).

The mathematics behind normalization can vary, but a common approach is to calculate a percentage of the age/gender-group world record or to use a performance coefficient. This results in a score that represents how close a runner's performance is to the theoretical best for their age and gender. For example, a normalized score of 80% would indicate that the runner's performance is 80% as good as the world's best for their age and gender in that particular event. This approach not only facilitates fairer comparisons but also provides individual runners with a consistent metric to track their own progress over time, regardless of the natural effects of aging on raw performance.

<div id="norm-record" class="nw" data-widget="record_normalization"></div>

<script>
document.addEventListener('DOMContentLoaded', () => {
  const { parseTime, formatTime, compare } = NormWidgets;
  // Outdoor world records [men, women], checked December 2026.  The women's marathon is the mixed-race mark.
  const events = {
    '5000m': { records: ['12:35.36', '13:58.06'], times: ['16:00', '17:00'] },
    '1500m': { records: ['3:26.00', '3:48.68'], times: ['4:15', '4:30'] },
    '10,000m': { records: ['26:11.00', '28:54.14'], times: ['33:00', '35:00'] },
    'Marathon': { records: ['1:59:30', '2:09:56'], times: ['2:35:00', '2:45:00'] },
  };
  const names = ['Man', 'Woman'];
  const values = (event) => names.map((_, i) => [events[event].times[i], events[event].records[i]]);
  const widget = compare('#norm-record', {
    question: 'Who ran the better race?',
    rows: names.map((name, i) => ({ name, fields: [
      { value: events['5000m'].times[i], label: 'time', control: 'time' },
      { value: events['5000m'].records[i], label: 'record', before: 'record', control: 'record' },
    ] })),
    compute: (texts) => {
      const rows = texts.map(([time, record]) => ({ time: parseTime(time), record: parseTime(record) }));
      if (rows.some((r) => Number.isNaN(r.time) || Number.isNaN(r.record))) return null;
      const score = rows.map((r) => (r.record / r.time) * 100);
      const best = score[0] > score[1] ? 0 : 1;
      const gap = rows[1 - best].time - rows[best].time;
      const winner = names[best].toLowerCase();
      const clock = gap > 0 ? `The ${winner} was ${formatTime(gap)} faster and also ran the stronger race`
        : gap < 0 ? `The ${names[1 - best].toLowerCase()} was ${formatTime(-gap)} faster, but the ${winner} ran the stronger race`
        : `Same time on the clock, but the ${winner} ran the stronger race`;
      return {
        verdict: Math.abs(score[0] - score[1]) < 0.05 ? 'An even match: both reached the same share of their record.'
          : `${clock}: ${score[best].toFixed(1)}% of the record against ${score[1 - best].toFixed(1)}%.`,
        draw: (svg, i) => {
          const x = d3.scaleLinear([0, Math.max(100, ...score)], [0, 215]);
          svg.attr('viewBox', '0 0 260 18');
          svg.append('rect').attr('width', x(100)).attr('height', 18).attr('fill', 'currentColor').attr('opacity', 0.12);
          svg.append('rect').attr('width', x(score[i])).attr('height', 18).attr('fill', d3.schemeTableau10[0]);
          svg.append('text').attr('x', 220).attr('y', 13).text(`${score[i].toFixed(1)}%`);
        },
      };
    },
  });
  const select = widget.head.append('select').attr('aria-label', 'Event').attr('data-control', 'race_event')
    .on('change', function () { widget.setValues(values(this.value)); });
  select.selectAll('option').data(Object.keys(events)).join('option').text((d) => d);
});
</script>

###### Relative

Relative normalization is a particularly useful technique in this context. This method involves dividing each split time by the overall race time, resulting in a percentage or decimal representation of how much time was spent on each section of the race relative to the total. For instance, if a runner completes a 10K race in 40 minutes with 5K splits of 19:30 and 20:30, the normalized splits would be 0.4875 and 0.5125, respectively.  This method is particularly powerful for comparing pacing strategies across different race distances or between athletes. Each set of shares sums to one, so this is compositional data; see [Compositional Data Analysis]({% link blog/_posts/2021-01-05-compositional-data-analysis.md %}).

This relative normalization allows us to identify patterns in pacing strategies across different runners, races, or even an individual's performance over time. When the splits cover equal distances, we can easily see if a runner tends to start strong and fade (resulting in lower normalized values for earlier splits) or if they employ a negative split strategy (with lower normalized values for later splits). This information can be invaluable for coaches and athletes looking to optimize race strategies.

<div id="norm-relative" class="nw" data-widget="relative_normalization"></div>

<script>
document.addEventListener('DOMContentLoaded', () => {
  const { formatTime, stats, splits } = NormWidgets;
  splits('#norm-relative', {
    question: 'Who paced more evenly, over different distances?',
    initial: [['10K halves', '19:30, 20:30'], ['Marathon halves', '1:29:00, 1:31:00']],
    // Each split's share of the finish time, minus an even share.
    transform: (s) => s.map((t) => t / d3.sum(s) - 1 / s.length),
    format: (v) => (v > 0 ? '+' : '') + (v * 100).toFixed(2) + '%',
    verdict: (races) => {
      const [a, b] = races.map((s) => ({ gap: stats(s).range, share: (stats(s).range / d3.sum(s)) * 100 }));
      const gaps = `The raw gaps between fastest and slowest split are ${formatTime(a.gap)} and ${formatTime(b.gap)}. `;
      if (Math.abs(a.share - b.share) < 0.05) return gaps + 'As shares of finish time, the two were equally even.';
      const first = a.share < b.share;
      const names = ['first', 'second'];
      return gaps + `As shares of finish time they are ${a.share.toFixed(1)}% and ${b.share.toFixed(1)}%, so the ` +
        `${names[first ? 0 : 1]} row was paced more evenly. That comparison works across any distance.`;
    },
  });
});
</script>

###### Distance from Average Pace

For those focused on pacing strategy, normalizing splits based on their distance from the average pace can be illuminating. This approach highlights deviations from a steady pace and can reveal patterns such as positive or negative splits. Taking this a step further, calculating the standard deviation of speed or pace for each segment of the race provides a measure of consistency. A lower standard deviation indicates a more even pacing strategy, which is often associated with optimal performance in distance events. By combining these normalized measures, runners can gain a comprehensive understanding of their pacing dynamics and work towards refining their race strategy for peak performance.

For example, if your average pace in a marathon was 8:00/mile, and you ran the first mile in 7:45, it would be normalized to -0.25, indicating you ran 15 seconds faster than your average pace.

<div id="norm-average" class="nw" data-widget="average_pace_normalization"></div>

<script>
document.addEventListener('DOMContentLoaded', () => {
  const { stats, splits } = NormWidgets;
  splits('#norm-average', {
    question: 'Where did each runner lose time?',
    initial: [['A', '7:45, 7:55, 8:00, 8:05, 8:15'], ['B', '7:55, 8:20, 7:55, 7:55, 7:55']],
    // Seconds above (+) or below (-) the runner's own average split.
    transform: (s) => s.map((t) => t - stats(s).mean),
    format: (v) => (v > 0 ? '+' : '') + Math.round(v) + 's',
    verdict: (races, values) => {
      const worst = values.map((v) => `split ${d3.maxIndex(v) + 1} (+${Math.round(d3.max(v))}s)`);
      const [a, b] = races.map((s) => stats(s).sd.toFixed(1));
      return `Each runner is measured against their own average, so the problem spot stands out: ${worst[0]} for A, ` +
        `${worst[1]} for B.` + (a === b ? ` Both have a standard deviation of ${a}s, yet the bars show two different races to coach.` : '');
    },
  });
});
</script>

###### Z-Score Normalization

Z-score normalization takes this concept further by expressing each split as a number of standard deviations from the mean. This method is particularly useful when comparing splits across different races or runners, as it accounts for both the average pace and the variability of pace within each race. Z-scores allow us to identify which splits were truly exceptional relative to the runner's overall performance, rather than just fast or slow in absolute terms.

In the context of running splits, a z-score of 0 would represent the average split time, with positive scores indicating slower splits and negative scores faster ones. Z-score normalization is especially valuable when you want to understand how extreme a particular split is relative to the overall distribution of splits in a race or across multiple races.

<div id="norm-zscore" class="nw" data-widget="zscore_normalization"></div>

<script>
document.addEventListener('DOMContentLoaded', () => {
  const { formatTime, stats, splits } = NormWidgets;
  splits('#norm-zscore', {
    question: 'Is that last split unusual for this runner?',
    initial: [['Steady', '8:00, 8:01, 7:59, 8:00, 8:15'], ['Erratic', '7:40, 8:20, 7:45, 8:00, 8:15']],
    // Standard deviations from the runner's own average.
    transform: (s) => s.map((t) => (stats(s).sd ? (t - stats(s).mean) / stats(s).sd : 0)),
    format: (v) => (v > 0 ? '+' : '') + v.toFixed(1),
    verdict: (races, values) => {
      const [a, b] = races.map((s, i) => ({ time: formatTime(s[s.length - 1]), z: values[i][s.length - 1] }));
      const describe = ({ z }) => `${z > 0 ? '+' : ''}${z.toFixed(1)}, ${Math.abs(z) >= 1.5 ? 'unusual for them' : 'normal variation'}`;
      const lead = a.time === b.time ? `The same ${a.time} last split means different things. ` : '';
      return `${lead}First row: ${describe(a)}. Second row: ${describe(b)}. ` +
        'A z-score flags splits worth asking about, judged by how much that runner usually varies.';
    },
  });
});
</script>

##### Similarity



###### Strategy/Execution

As runners, we often discuss race strategies in qualitative terms - negative splits, even pacing, or the dreaded positive splits. But what if we could quantify these strategies and compare them objectively? Enter the Earth Mover's Distance (EMD), a powerful mathematical tool that's gaining traction in the world of running analytics.

The Earth Mover's Distance (EMD), originally developed for image processing, provides a way to measure the dissimilarity between two probability distributions. In the context of running, we can use it to compare different racing strategies by treating each runner's pace distribution over the course of a race as a probability distribution. This approach allows us to go beyond simple concepts like "negative" or "positive" splits and capture the nuances of how a runner distributes their effort throughout an entire race.

Consider a marathon where we break down a runner's race into segments, such as one for each mile (plus the final 0.2 miles). To transform this into a probability distribution, we divide the time spent in each segment by the finish time, so the values sum to 1. The result shows what proportion of the race was spent on each part of the course, independent of how fast the runner is overall.

Let's look at two hypothetical runners in the Chicago Marathon. Runner A maintains a steady 8:00 minute/mile pace for the first 20 miles, then slows to 8:30 for the final 6.2 miles - a classic "positive split" strategy. Runner B starts at 8:30 minute/mile pace for the first 20 miles, then speeds up to 7:30 pace for the final 6.2 miles - a "negative split" approach. When we turn these into distributions, Runner A's distribution is weighted towards the later miles, where more time was spent per mile, while Runner B's is weighted towards the earlier miles.

The EMD then quantifies how much "work" would be needed to transform Runner A's distribution into Runner B's, where work is the share of time moved multiplied by the distance along the course that it is moved. In this case, it would show a relatively large value, reflecting the substantial difference between their pacing strategies. This becomes particularly interesting when we consider that both runners might finish with the same overall time, despite taking markedly different approaches to distribute their effort throughout the race.

This quantitative approach allows us to move beyond simply labeling these as "positive" versus "negative" splits, and instead precisely measure the magnitude of difference between these contrasting strategies.

Why is this important? For one, it gives coaches and athletes a more precise way to analyze and compare race strategies. Instead of merely saying that two runners had different approaches, we can now quantify exactly how different those approaches were. This opens up new avenues for personalized training and race planning. For example, a coach could use EMD to track how closely an athlete adheres to their planned race strategy across multiple events, or to compare an athlete's typical strategy to those of top performers in their event.

Moreover, the EMD can reveal insights that might be missed by traditional metrics. Consider two runners who both run negative splits, but one does so with a dramatic surge in the final quarter, while the other gradually increases pace throughout the race. Traditional split analysis might treat these strategies as similar, but the EMD would reveal the substantial differences between them.

From a research perspective, the EMD could be used to study large datasets of race performances. Researchers could cluster runners based on their pacing strategies, potentially uncovering patterns that correlate with factors like event distance, athlete experience, or even physiological characteristics. This could lead to new insights about optimal pacing strategies for different types of runners or races.

It's important to note that while the EMD provides a powerful tool for quantifying and comparing race strategies, it doesn't inherently tell us which strategy is better. A large EMD between two runners' strategies doesn't necessarily mean one runner performed better than the other - it simply means their approaches were very different. The value of the EMD lies in its ability to objectively quantify these differences, providing a foundation for further analysis and decision-making.  When two performances have splits at different distances, Dynamic Time Warping is another option; see [Applications of Machine Learning for Running]({% link blog/_posts/2019-05-05-applications-machine-learning-racing.md %}#performance-similarity).

<div id="emd-strategy" class="nw" data-widget="strategy_distance"></div>

<script>
document.addEventListener('DOMContentLoaded', () => {
  const { parseSplits } = NormWidgets;
  const root = d3.select('#emd-strategy');
  root.append('div').attr('class', 'q').text('Both ran negative splits. Did they run the same race?');
  const colors = [d3.schemeTableau10[0], d3.schemeTableau10[1]];
  const inputs = [['Gradual', '10:15, 10:05, 9:55, 9:45'], ['Late surge', '10:10, 10:10, 10:10, 9:30']].map(([name, value], i) => {
    const line = root.append('div').attr('class', 'row').append('div').attr('class', 'fields');
    line.append('span').attr('aria-hidden', 'true').style('width', '0.8em').style('height', '0.8em')
      .style('flex', 'none').style('border-radius', '50%').style('background', colors[i]);
    line.append('span').text(name).style('min-width', '5.5em');
    return line.append('input').attr('type', 'text').property('value', value)
      .attr('aria-label', `${name} splits, comma separated`).attr('data-control', 'splits').on('input', () => draw());
  });
  const svg = root.append('svg').attr('fill', 'currentColor')
    .style('display', 'block').style('width', '100%').style('font-size', '12px');
  const verdict = root.append('p').attr('class', 'verdict').attr('aria-live', 'polite');
  // Running total of (share of finish time - even share) after each split.
  const curve = (s) => [0, ...d3.cumsum(s, (v) => v / d3.sum(s) - 1 / s.length)];
  // For equal segments along a line, EMD is the area between the two running totals.
  const emd = (a, b) => d3.sum(a, (v, i) => Math.abs(v - b[i])) / (a.length - 1);
  const percent = (v) => (v * 100).toFixed(2) + '%';
  function draw() {
    svg.selectAll('*').remove();
    const races = inputs.map((input) => parseSplits(input.property('value')));
    if (races.includes(null) || races[0].length !== races[1].length) {
      svg.attr('height', 0);
      verdict.text('Give both runners the same number of splits (at least two), such as 10:15.');
      return;
    }
    const curves = races.map(curve);
    const even = curves[0].map(() => 0);
    const W = root.node().clientWidth - 26, H = 240, m = { top: 26, right: 20, bottom: 34, left: 44 };
    svg.attr('viewBox', `0 0 ${W} ${H}`).attr('height', H);
    const x = d3.scaleLinear([0, even.length - 1], [m.left, W - m.right]);
    const y = d3.scaleLinear(d3.extent([0, ...curves.flat()]), [H - m.bottom, m.top]).nice();
    svg.append('path').attr('fill', 'currentColor').attr('opacity', 0.15)
      .attr('d', d3.area((v, k) => x(k), (v) => y(v), (v, k) => y(curves[1][k]))(curves[0]));
    svg.append('g').attr('transform', `translate(${m.left},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat((v) => +(v * 100).toFixed(2) + '%'));
    svg.append('g').attr('transform', `translate(0,${H - m.bottom})`)
      .call(d3.axisBottom(x.copy().domain([0, 100])).ticks(5).tickFormat((v) => v + '%'));
    svg.append('line').attr('x1', m.left).attr('x2', W - m.right).attr('y1', y(0)).attr('y2', y(0))
      .attr('stroke', 'currentColor').attr('stroke-dasharray', '4 3');
    svg.append('text').attr('x', 0).attr('y', 12).text('↑ behind even pace, % of finish time (0% = even)');
    svg.append('text').attr('x', (m.left + W) / 2).attr('y', H - 2).attr('text-anchor', 'middle').text('race distance covered');
    curves.forEach((c, i) => {
      svg.append('path').attr('d', d3.line((v, k) => x(k), (v) => y(v))(c))
        .attr('fill', 'none').attr('stroke', colors[i]).attr('stroke-width', 3);
      svg.append('g').selectAll('circle').data(c).join('circle')
        .attr('cx', (v, k) => x(k)).attr('cy', (v) => y(v)).attr('r', 3.5).attr('fill', colors[i]);
    });
    verdict.text(`Shaded area = Earth Mover's Distance: ${percent(emd(...curves))}. ` +
      `Each runner's distance from even pacing: ${percent(emd(curves[0], even))} and ${percent(emd(curves[1], even))}.`);
  }
  new ResizeObserver(draw).observe(root.node());
});
</script>

###### Quality
One particularly effective approach involves dividing a given performance by a relevant record - be it local, regional, national, or world record at the time the race took place. This method allows us to contextualize a performance within its specific temporal and geographical framework. For instance, a 10.00-second 100-meter dash in 1990 would be evaluated differently than the same time achieved in 2024, as the world record and overall competitive landscape have evolved.

By expressing performances as a percentage of the corresponding record, we create a normalized scale that accounts for the general progression of the sport. This normalization enables us to compare performances across different events, genders, and time periods with greater fairness. A performance that is 98% of a world record in the marathon can be meaningfully compared to one that is 97% of a world record in the long jump, despite the vastly different nature of these events.

Let's examine how this works with real performances. Consider three remarkable achievements from different eras: Paavo Nurmi's 14:28.2 5000m from 1924, Emil Zatopek's 13:57.2 from 1954, and Joshua Cheptegei's 12:35.36 from 2020. At first glance, Nurmi's time might appear modest by today's standards. However, when we normalize these performances against the world records of their respective eras (14:28.2 versus 14:28.2 in 1924, 13:57.2 versus 13:51.2 in 1954, and 12:35.36 versus 12:35.36 in 2020), we see that Nurmi's run was 100% of the world record, Zatopek's was 99.3%, and Cheptegei's was 100%. This normalization reveals that all three performances were extraordinarily close in relative quality, despite spanning nearly a century and differing by almost two minutes in absolute terms.

This becomes even more powerful when comparing across events. Take Eliud Kipchoge's 2:01:09 marathon from 2022 and Armand Duplantis's 6.23m pole vault from 2023. Each was the world record when it was set, so each scores 100% against the record of its time. Against later records, Kipchoge's run is approximately 98.6% (Sabastian Sawe's 1:59:30, April 2026) and Duplantis's vault is approximately 98.7% (his own 6.31m, March 2026). Despite these performances occurring in radically different disciplines - one endurance-based and one technical - our normalization method allows us to appreciate that both performances represent similar levels of excellence relative to their events. For times, the percentage is the record divided by the performance; for distances and heights, it is the performance divided by the record.

This approach has several advantages. First, it automatically accounts for the inherent differences in absolute times across distances. An 8:06 3000m and a 13:59 5000m might seem hard to compare directly, but if we know they're both about 90% of their respective men's world records (7:17.55 and 12:35.36), we can immediately grasp their similar levels of excellence. Second, by using records relevant to the time period when a race took place, we can make fairer historical comparisons, acknowledging that a 4:05 mile in 1950 is a very different achievement than the same time today.

To further refine our analysis, these normalized values can be used to create a similarity metric based on the contextual quality of the performances. For example, if Athlete A's performance is 0.96 of the relevant record, and Athlete B's is 0.94, the difference metric would be 0.02, translating to a 0.98 similarity metric. This number succinctly expresses how close or far apart these two performances are in terms of their relative quality.

Moreover, these quantified similarity metrics can be applied to analyze an athlete's consistency across different events or throughout their career. By comparing an athlete's performances in various disciplines to the respective records, we can gain insights into their versatility and specialization. This method can also help in identifying outlier performances or detecting potential doping cases by flagging unusually large improvements relative to the established records.

However, this method isn't without its limitations. World records in some events may be of varying quality - an exceptionally strong world record in one event might make performances in that event appear relatively weaker compared to events with "softer" records. Additionally, this approach doesn't account for the varying difficulty of improving as performances get closer to world-record level.  I use record-based scaling to cluster athletes across events in [Applications of Machine Learning for Running]({% link blog/_posts/2019-05-05-applications-machine-learning-racing.md %}#clustering).

#### Clusters/Packs
<b>EDIT</b>: I originally wrote extensively on how to pack detection based on density.  I decided to split that into its <a href="{% link blog/_posts/2020-12-26-pack-behavior-classifications-competition.md %}">own post</a>.  In short, pack membership can and should be tracked over time in races as well as the role competitors have in each pack.  Pack membership can be performed on a computer very cheaply and quickly, to the point that it can be done in real-time.  Below is a alluvial representing the creation and disbanding of packs over time, as well as the changes in membership.

<div class="flourish-embed" data-src="visualisation/559694"></div><script src="https://public.flourish.studio/resources/embed.js"></script>

By tracking packs, competitions can have another layer of analysis beyond the individual athlete or team.  Coaches and athletes could  look at trends of how their runners behave relative to their surrounding competitors over multiple competitions. They can ask questions such as "how does this runner tend to perform when they are the front/middle/back of a pack?", or "When in a competition does this runner tend to transition between packs?".

#### Rabbits
These metrics above cover all competitors within a distance running competition.  But there is one type of runner which these metrics do not apply to at all: rabbits.  Rabbits are an emergent product of distance running.  Unlike competitors, rabbits do not have the outcome-based goal of winning the race, but the behavioral objective ensuring the race progresses at a predefined pace up until a certain distance in a race.  These fundamental differences in the nature of their objectives, reflects that most metrics applied to competitors are not applicable to rabbits.  For example, if a rabbit hits the predefined pace in the race but other competitors do not follow, did the rabbit result in increasing the pace of the race?  By the conventional metrics used for evaluating rabbits (splits), the rabbit did their job perfectly, however, their performance did not have the behavioral outcome on the race that was intended by their running the predefined pace.  The competitors did not run faster due to the rabbit's efforts.  So, was the rabbit successful? I would argue that while they met their technical expectations of hitting the pace, they did not meet their strategic expectation of increasing the pace of the race.   Different metrics need to be used to mathematically determine the success/failure of a rabbit in a competition based on the actual need that caused the emergence of the role of rabbit in the first place:  did they make the race faster?

##### Difference between actual pace and predefined pace
This technical metric is simple:  the difference between the predefined pace and the rabbit's actual pace.

$$  \varDelta{p} = p_{predefined} - p_{actual} $$

##### Predefined pacing strategy vs. actual pacing strategy
This metric is a measure of how closely the rabbit's actual pacing strategy matches the predefined pacing strategy and is a more specific version of the above metric.  Typically predefined paces 
 are expected to be even, but in some cases a rabbit may be expected to run specific negative splits or positive splits.  This metric is useful for determining whether or not the rabbit is going hit the predefined splits when they are not even.

$$ 
\Large
{ {\sum_{i=1}^S{p_i - a_i} \over |S| }}
$$

where  $$ p_i $$ is the predetermined split and $$ a_i $$ is the actual split by the rabbit and $$ | S | $$ is the total number of splits.

##### Ability to hit predefined pace for given distance
This metric is an indicator of the capability of an athlete to meet the pace required for required distance.  This metric can be defined as how many times in a given time frame the athlete has exceeded the predefined pace, and by how much was the pace missed or exceeded.  For example, a slower runner is less likely to be able to to sustain a faster pace, and therefore may not be a reliable rabbit for races where the rabbit is expected to maintain a faster pace.

$$ \text{successful attempts}  \over \text{total attempts} $$

##### Distance to race leader/lead pack
This outcome-based metric tells us how far away the lead competitors are from the rabbit, and in what direction.  The rabbit is only effective if the lead competitors maintain or close the distance between themselves and the rabbit, indicating that the rabbit is influencing the pace.  If the distance is increasing, the rabbit is not influencing the pace.  This strategic metric can be used in combination with the technical metric of the distance of the rabbit's pace from the predefined pace to determine whether the success/failure of the rabbit to influence the pace of the race lies with the rabbit for not hitting the predefined pace, or if fault lies with the competitors for ignoring the rabbit altogether.

$$ \varDelta{d}_\text{rabbit\ leader} = d_\text{rabbit} - d_\text{leader} $$

This last metric raises a new question:  If the competitors are not responding to the rabbit when they are hitting the predefined pace, would the rabbit be right to deviate from the predefined place in effort to influence the competitors' pace?  If the rabbit continues at the predefined pace (their technical metric), they will likely continue to have no influence on the competitor's pace (their strategic metric).  If the rabbit changes their pace to deviate from their expected metric and allow the competitors to close the distance between them, they may have a chance at influencing the pace of the race.

##### Average position
This metric is used to assess whether the rabbit is generally successful in leading the pack during their required interval, and if not, how close to being the leader they were.  If the rabbit is being successful, their average position during their assigned pacing laps should approach (or be) 1.  This value can be calculated by summing the rabbit's position of each lap/segment of the race, divided by the total number of laps/segments in the race. 
 In the case where each lap is of the same length, the following formula can be used

$$ p_{avg} = { \displaystyle\sum_{i=1}^\text{laps} {p_i \over |\text{laps}|}  } $$

In the case where the segments are not of the same length, the following formula can be used

$$ p_{avg} = { \displaystyle\sum_{i=1}^\text{segments} {p_is_i} \over \displaystyle\sum_{i=1}^\text{segments} {s_i}  } $$

where $$ s_i $$ is the length of the segment.  This formula can be used in any race for any competitor as a method for assessing what position the competitor spent the majority of the race in relative to the other competitors.  This ensures that position changes that occur at the end of a race have minimal influence over the output position.  If a competitor's average position is lower than another, it indicates that the competitor spent the majority of the race behind the other.  If the difference between two average positions is small, then the two competitors were relatively near to each other position-wise for the majority of the race, if large, they were relatively far from each other position-wise.

#### Identifying important events
There are many important events in a race, such when a serious contender trips, or when competitors change position.  Ideally, these events would be recorded by spectators, officials or a timing system but that is not always possible.  Instead we can estimate when a competitor was passed by another using their splits immediately before and after they were passed.

{% highlight python %}{% raw %}def intersect_time(speed1, speed2, gap):
    """
    Calculates the time until two objects moving at constant speeds in the same direction 
    intersect, where one object must be catching up to the other.

    Parameters:
        speed1 (float): Speed of the first object (must be positive)
        speed2 (float): Speed of the second object (must be positive)
        gap (float): Initial distance between the objects (must be positive),
                     measured as (position of faster object - position of slower object)

    Returns:
        float: Time until intersection in the same units as used in the speed parameters
              (e.g., if speeds are in m/s, returns seconds)

    Raises:
        ValueError: If either speed is negative
        ValueError: If speeds are equal (parallel motion, never intersects)
        ValueError: If faster object is behind slower object (will never intersect)

    Notes:
        - Assumes motion in a single dimension (same direction)
        - Assumes constant speeds
        - The faster object must be ahead of the slower object for intersection to occur
        - Does not account for physical object dimensions (treats objects as points)
    """
    if speed1 < 0 or speed2 < 0:
        raise ValueError('Object speeds must be positive')
    if speed1 == speed2:
        raise ValueError('Objects will never intersect')
    speed_difference = abs(speed2 - speed1)
    closing_time = gap / speed_difference
    return closing_time


def intersection_distance(speed1, distance1, speed2, distance2):
    """
    Calculates the position where two objects moving at constant speeds in the same direction 
    will intersect, where one object must be catching up to the other.

    Parameters:
        speed1 (float): Speed of first object (must be positive)
        distance1 (float): Initial position of first object on the path
        speed2 (float): Speed of second object (must be positive)
        distance2 (float): Initial position of second object on the path

    Returns:
        float: Position along the path where intersection occurs, in same units as distance parameters

    Raises:
        ValueError: If either speed is negative
        ValueError: If speeds are equal (parallel motion, never intersects)
        ValueError: If object positions and speeds result in diverging paths (will never intersect)

    Notes:
        - Assumes motion in a single dimension (same direction)
        - Assumes constant speeds
        - Objects must be moving in a way that allows intersection 
          (faster object must be behind slower object)
        - Does not account for physical object dimensions (treats objects as points)
        - Uses the same coordinate system as the input distances
    """
    if speed1 < 0 or speed2 < 0:
        raise ValueError('Object speeds must be positive')
    if speed1 == speed2:
        raise ValueError('Objects will never intersect')
    gap = abs(distance2 - distance1)
    closing_time = intersect_time(speed1, speed2, gap)
    closing_distance = closing_time * speed1
    return distance1 + closing_distance{% endraw %}{% endhighlight %}

{% include components/heading.html heading='Sprints & Hurdles' level=2 %}

Sprints and distance events share many of the same qualities.  Sprints have a few unique qualities: 

*  Sprinters have more strategic value in the context of a team.  Sprinters tend to perform better when competing in multiple events, and thus tend to yield more points in team competitions.  This means that coaches correctly allocating sprinters to the optimal events can yield more benefits to the team. Choosing which sprinter runs which event is an assignment problem; see [Combinatorial Optimization](]({% link blog/_posts/2018-05-19-combinatorial-optimization.md %}#task-assignment)).
*  Sprint events are less strategic.  Most sprinting events do not have time for many mid-race events to occur that require conscious decision-making, so in-race strategic metrics will not likely lead to significant changes in the race outcome.
*  The act of sprinting/hurdling is more technical than distance events.  The sprint events require more tactical expertise such as coming out of blocks, maintaining sprinting form throughout the race, proper hurdle form, and dipping at the finish line.  Based on the importance of these technical skills, sprinters and sprint coaches could benefit by having more technical metrics to evaluate their performances.

Based on these qualities, we will be focusing more on technical metrics than strategic metrics for sprinting/hurdles.

##### Distance and Hurdle-based Splits
Sprinters can benefit from splits too.  Even in 100m races, splits can be beneficial for sprinters learning where they are slow, and where they are fast.  The more splits that are measured, the more fluctuations that can be identified throughout a race.

The most significant splits for hurdle events would be hurdle-based splits.   A hurdle-based split would be where a split is measured at every hurdle.  Hurdle-based splits would break hurdle events into the segments of the race between hurdles.  The slpits could let hurdlers and hurdle coaches evaluate when and how much hurdler's speed is effected by each hurdle in a given race.

##### Reaction Time
The reaction time has started to be measured by the IAAF.  The reaction time is the time it takes for a sprinter to exit their blocks.  The reaction is considered a major factor indicator regarding the relative and absolute performance of sprinters.

##### Distance from inside of the lane
Running lanes in track & field have a width that the runner can use.  Runners can use any part of the lane without disqualification.  Runners have a strong incentive to run in the inside of the lane when going around turns as running the inside of the lane allows the runner to run a shorter distance, thus gaining an advantage in the race.  By measuring how far from the inside of the lane an athlete is running, runners, coaches can determine how much less/more distance an athlete is running based on their position in their lane. 
 While this metric could be significant in all running events, sprinters have the most to gain from it due to the proportion of the small time differences between first and second place finishers.  There are scenarios where if a competitor had ran 6 inches closer to the inside of their lane, they would have beat their opponent, because they traveled less distance than than their adversary.


##### Time spent traversing each hurdle
For every moment that is not spent pushing off the ground, hurdlers are losing speed.  Therefore, hurdlers want to be in the air as little as possible, and running on the ground as much as possible.  By recording the time spent traversing each hurdle, hurdlers and hurdle coaches could accurately attribute bigger decreases in speed to the increased time traversing of the hurdle.  This will also help hurdlers and coaches to prioritize speed vs hurdle techniques in training.

##### If each hurdle was cleared/impacted
Recording whether a hurdler came in contact with a hurdle or not allows hurdlers and coaches to determine the role (or lack thereof) impacting a hurdle had their performance  Many hurdlers, both in grade school and elite, come into contact with hurdles regularly.  Running into a hurdle can take away momentum from the hurdler, requiring them to exert more energy to speed up (if they have enough energy left to do so), directly impacting the outcome of their race.

The sequence of ordered boolean (true/false) values indicating if the corresponding hurdle was cleared/impacted can be used to compare smilarities of the competitors clears/impacts, and compare a racers clears/impacts over time to identify long-term and emerging trends.

##### Hurdle technique used
Over the course of modern athletics, many techniques for traversing hurdles have existed.  While some have been determined to be superior to others, others have simply gone out of style. For example, <a href="https://en.wikipedia.org/wiki/Rod_Milburn">Rod Milburn</a> used the double-arm lead technique to go over hurdles to reduce his time in the air. 
 This technique was prominent and (to my knowledge), was never proven to inferior to modern techniques.  The technique lost popularity and fell into obscurity.  I learned of this because the sprinting coach at Virginia Tech while I was running there was <a href="https://en.wikipedia.org/wiki/Charles_Foster_(hurdler)">Charles Foster</a> raced against Milburn as an athlete, and went on to use the technique himself during his career.  Like the double-arm lead, it is very possible that some techniques that are not popularity may have merit as an effective technique.  Recording the technique used will allow the track & field community to evaluate old and new techniques more methodically, so, hopefully, superior techniques are chosen over the popular ones.  Such records of a hurdle technique can inform the decision of other coaches/athletes regarding whether or not to adopt the hurdling technique, or, in the case of the athlete who executed the performance, whether or not to continue with it.

## Jumps

#### Technical metrics

##### Lefts/Rights/Strides count
The total number of strides leading up to take-off, commonly referred to lefts/rights in pole vault, and determine how far a jumper has to accelerate before take-off.  Jumpers/vaulters are capable of different performances when using different numbers of strides.  Recording the number used for a jump allows all coaches/athletes to determine whether the strides contributed to the quality (or lack thereof) of a given jump.  Katie Nageotte excellently describes how the terms "lefts"/"rights" came about in her <a href="https://knageotte.wixsite.com/polevault/post/pole-vault-101">Pole Vault 101</a> post under the <strong>In the Jump/Technique</strong> section.

##### Speed at take-off
The speed at take-off directly correlates with the distance/height of the jump.  The number of lefts/rights/strides a jumper uses in a given jump serves as a limit on the distance the jumper has to accelerate before take-off.  But some athletes are able to accelerate faster than others, resulting in them running faster at take-off, making the number of lefts/rights/strides a tertiary predictor of the quality of a jump.

##### Individual distances of the hop, skip, and jump (triple jump)
The triple jump is normally measured as the cumulative distance of the hop, skip, and jump.  I would propose also measuring these individual components as a breakdown of how each component contributes towards the total distance of the triple jump.

 $$  d_{TJ} = d_\text{hop} + d_\text{skip} + d_\text{jump} $$

By considering each component of the jump as a percentage of the total attempt, we can use metrics such as the [Hellinger distance](https://en.wikipedia.org/wiki/Hellinger_distance) to measure how similar/different the component breakdown is between an athlete's attempts over the course of a competition, telling coaches & athletes how their sequential performances tend to change through the competition to inform where to focus their training regimen.

##### Take-off distance from measuring point
In the long jump and the triple jump there is a board in the lane that the athlete must jump before, which also serves as the point at which the start of the jump is measured.  The  further the athlete takes-off before that barrier, the more distance the athlete lose on their jump because their jump includes a larger distance that isn't measured.  Therefore, the shorter the distance between the take-off and measuring point, the better.  This metric tells us how much distance was lost on their recorded jump due to a premature take-off, and tells us how far the actual distance jumped was.

$$ d_\text{measured} = d_\text{actual} - d_\text{measuring\ point} $$

{% include components/heading.html heading='Throws' level=2 %}


To be quite honest, I know very little about throwing events.  I understand that it is a very strategic event in terms of team competition, but I know very little regarding the technical aspects of the event.  Unfortunately I can't think of any good metrics to add to throwing events.  But if/when I come up with them, I will add them here.

<dl>
    <dt>Variance</dt>
    <dd>A statistical measure of how consistent the throwers performances are.  Can be applied both intra-competition and inter-competition.</dd>

   <dt>Covariance</dt>
   <dd>A statistical measure of whether the thrower tends to improve, stay consistent, or decay throughout a competition.  Can also be applied inter-competition.</dd>

    <dt>Margin of defeat</dt>
    <dd>The distance of the competitor to the winner.  The margin of defeat for the victor would be 0.</dd>
</dl>

{% include components/heading.html heading='Update: Rendering results tables' level=2 %}

While visiting some race results,  I noticed that many of the table rows carry reduntant information.  An important part of a data-driven culture is ensuring that the data can be rendered simply for the viewer to understand. I think that race results tables could be made smaller and clearer using a minimal HMTL cell attribute: <a href="https://www.w3schools.com/tags/att_td_rowspan.asp">rowspan</a>.

When multiple athletes from the same team finish sequentially, the "Team" row could be merged together to reduce the amount of text in the table, and visually show that athletes from the same team finished together by adding color.  I've created the following results table from the <a href="https://www.tfrrs.org/results/xc/15281/Hokie_Open">2019 Womens' Hokie Open</a> to demonstrate this:


<style>
.liberty, .vt, .hollins {
    color: white;
}

.liberty {
    background: #990000;
}

.vt {
    background: #6A2C3E;
}

.hollins {
    background: #0a6649;
}

table.results-table {
    position: relative;
    vertical-align: top;
}

table.results-table td[rowspan] {
    position: relative;
    vertical-align: top;
}

table.results-table td[rowspan] span {
    position: sticky;
    top: 0;
}
</style>

<table class="table results-table">
   <caption>2019 Womens' Hokie Open - Rendering example</caption>
   <thead>
      <tr>
         <th>Place</th>
         <th>Name</th>
         <th>Team</th>
         <th>Time</th>
      </tr>
   </thead>
   <tbody>
      <tr>
         <td>1</td>
         <td>Pocratsky, Rachel</td>
         <td class="una" rowspan="2"><span>Unattached</span></td>
         <td>14:17.0</td>
      </tr>
      <tr>
         <td>2</td>
         <td>Wiemerslage, Julie</td>
         <td>14:39.2</td>
      </tr>
      <tr>
         <td>3</td>
         <td>Hassebrock, Ava</td>
         <td class="vt" rowspan="2"><span>Virginia Tech</span></td>
         <td>14:50.6</td>
      </tr>
      <tr>
         <td>4</td>
         <td>Breidenstine, Ella</td>
         <td>14:53.4</td>
      </tr>
      <tr>
         <td>5</td>
         <td>Sorg, Kyley</td>
         <td class="liberty">Liberty</td>
         <td>15:06.9</td>
      </tr>
      <tr>
         <td>6</td>
         <td>Schiesl, Emily</td>
         <td class="vt" rowspan="2"><span>Virginia Tech</span></td>
         <td>15:07.7</td>
      </tr>
      <tr>
         <td>7</td>
         <td>Zolkiewicz, Allison</td>
         <td>15:16.9</td>
      </tr>
      <tr>
         <td>8</td>
         <td>Stocki, Chelsea</td>
         <td class="liberty" rowspan="4"><span>Liberty</span></td>
         <td>15:23.4</td>
      </tr>
      <tr>
         <td>9</td>
         <td>Reed, Vivian</td>
         <td>15:38.8</td>
      </tr>
      <tr>
         <td>10</td>
         <td>Jantomaso, Sophia</td>
         <td>15:43.6</td>
      </tr>
      <tr>
         <td>11</td>
         <td>Zealand, Emma</td>
         <td>16:47.4</td>
      </tr>
      <tr>
         <td>12</td>
         <td>Re, Nicole</td>
         <td class="una">Unattached</td>
         <td>16:54.1</td>
      </tr>
      <tr>
         <td>13</td>
         <td>Stone, Cate</td>
         <td class="vt">Virginia Tech</td>
         <td>16:54.4</td>
      </tr>
      <tr>
         <td>14</td>
         <td>Reilly, Francesca</td>
         <td class="hollins" rowspan="4"><span>Hollins</span></td>
         <td>18:34.1</td>
      </tr>
      <tr>
         <td>15</td>
         <td>Shifflett, Kacie</td>
         <td>18:56.7</td>
      </tr>
      <tr>
         <td>16</td>
         <td>Contri, Olivia</td>
         <td>19:26.2</td>
      </tr>
      <tr>
         <td>17</td>
         <td>James, Carla</td>
         <td>23:39.5</td>
      </tr>
   </tbody>
</table>

These consecutive "Team" cells form the same team were merged using the <a href="https://www.w3schools.com/tags/att_td_rowspan.asp">rowspan</a> attribute for the cells that I wanted to merge.  By keeping the label <a href="https://developer.mozilla.org/en-US/docs/Web/CSS/position">sticky</a> to the top of the cells spanning multiple rows, a label will always be visible for 
 each cell.  This could easily be applied to larger races, and could result in significant less markup being sent to the user's browser, in addition to reducing the amount of text that users need to read.


But developers need to be able to automatically generate the markup to render these results, as its not practical to manually write/edit them for all past/future race results.   Calculating the number of spans would be calculated by the view logic, and used in rendering in the template.

{% highlight python %}{% raw %}from django.shortcuts import renderfrom django.shortcuts import render
from django.views.decorators.http import require_http_methods
from athletics import models


def calculate_spans(performances):
    output = []
    current_organization = None
    current_span = 0
    performance_count = len(performances)
    for performance in performances:
        if performance.organization != current_team or performance == performances[-1]:
            output.append(current_span)
            current_span = 0
            current_organization = performance.organization
        else:
            current_span += 1
    return output


@require_http_methods(["GET"])
def results(request, competition_id):
    competition_instance = models.Competition.objects.get(competition_id)
    performances = models.Performance.objects.filter(competition=competition_instance),order_by('place').all()
    spans = calculate_spans(performances)
    performance_iterable = zip(performances, spans)
    context = dict(competition=competition, performances=performance_iterable)
    return render(request, 'results_template.html', context)
{% endraw %}{% endhighlight %}

`calculate_spans` is used to determine how many rows each cell should span.  That information is passed into the `results_template.html` template for rendering:

{% highlight html %}{% raw %}
<table>
    <caption>
        {{ competition.name }} - {{ competition.event.name }}
    <thead>
        <tr>
            <th>Place</th>
            <th>Athlete</th>
            <th>Affiliate</th>
            <th>Time</th>
        </tr>
    </thead>

    <tbody>
        {% for performance, span in performance_iterable %}
            <tr>
                <td>{{ performance.place }}</td>
                <td>{{ performance.entity.name }}</td>
                {% if span %}
                    <td class="{{ performance.organization.slug }}" rowspan="{{ span }}"><span>{{ performance.organization.name }}</span></td>
                {% elif span == 1 %}
                    <td class="{{ performance.organization.slug }}">{{ performance.organization.name }}</td>
                {% endif %}
                <td>{{ performance.formatted_value }}</td>
            </tr>
        {% endfor %}
    </tbody>
</table>
{% endraw %}{% endhighlight %}

Calculating the variables needed for rendering can be done linearly, making it possible render results of very large results without causing significant latency due to rendering while reducing the amount of data that needs to be downloaded by the end user.  That makes this very simple approach to rendering results viable for use on production websites.

High jump and pole vault results can be simplified as well.  Typically, websites such as TFRRS itemize each jump as a P (for "Pass"), an X (for "Miss" or "Fail") and O (for "Success" or "Cleared") in a row below each of the competitors.  While this is allows them to use their preferred format without going off the side of the page, it is not efficient for the viewer.  The attempts at each height are separated by the data about the athlete and there is a lot of text that the viewer needs to mentally process.  By putting the attempt data against each other and by reducing the amount of text, we can convey the same information, and make it easier for the viewer to process quickly.

<style>
.fail {
  background: red;
}

.success {
  background: green;
}

.pass {
  background: rgba(127, 127, 127, 0.5);
}

.ineligible {
  opacity: 0;
}
</style>
<table style="border-collapse: initial; border-spacing: 0.1em;">
  <thead>
    <tr>
      <th>Place</th>
      <th>Name</th>
      <th>Affiliation</th>
      <th>Performance</th>
      <th colspan="24">Attempts</th>
    </tr>
    <tr>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th colspan="3">2.00m</th>
      <th colspan="3">2.05m</th>
      <th colspan="3">2.08m</th>
      <th colspan="3">2.11m</th>
      <th colspan="3">2.14m</th>
      <th colspan="3">2.17m</th>
      <th colspan="3">2.20m</th>
      <th colspan="3">2.23m</th>
      
      <th></th>
      <th></th>
    </tr>
  </thead>
  <tbody>
      <tr>
        <td>
          1<sup class="ordinal">st</sup>
        </td>
        <td>
          John Doe
        </td>
        <td>Example University</td>
        <td>2.20m</td>
        
        <td data-height="2.0" class="pass"></td>
        <td data-height="2.0" class="pass"></td>
        <td data-height="2.0" class="pass"></td>
     
        
        <td data-height="2.05" class="success"></td>
        <td data-height="2.05" class="pass"></td>
        <td data-height="2.05" class="pass"></td>
       
        <td data-height="2.08" class="success"></td>
        <td data-height="2.08" class="pass"></td>
        <td data-height="2.08" class="pass"></td>
        
        <td data-height="2.11" class="fail"></td>
        <td data-height="2.11" class="success"></td>
        <td data-height="2.11" class="pass"></td>
        
        <td data-height="2.14" class="fail"></td>
        <td data-height="2.14" class="success"></td>
        <td data-height="2.14" class="pass"></td>
        
        <td data-height="2.17" class="fail"></td>
        <td data-height="2.17" class="fail"></td>
        <td data-height="2.17" class="success"></td>
        
        <td data-height="2.20" class="fail"></td>
        <td data-height="2.20" class="success"></td>
        <td data-height="2.20" class="pass"></td>
        
        <td data-height="2.23" class="fail"></td>
        <td data-height="2.23" class="fail"></td>
        <td data-height="2.23" class="fail"></td>
  
      </tr>
    
    <tr>
        <td>
          2<sup class="ordinal">nd</sup>
        </td>
        <td>
          Jack Smith
        </td>
        <td>Rival University</td>
        <td>2.17m</td>
        
        <td data-height="2.0" class="pass"></td>
        <td data-height="2.0" class="pass"></td>
        <td data-height="2.0" class="pass"></td>
     
        
        <td data-height="2.05" class="pass"></td>
        <td data-height="2.05" class="pass"></td>
        <td data-height="2.05" class="pass"></td>
       
        <td data-height="2.08" class="success"></td>
        <td data-height="2.08" class="pass"></td>
        <td data-height="2.08" class="pass"></td>
        
        <td data-height="2.11" class="success"></td>
        <td data-height="2.11" class="pass"></td>
        <td data-height="2.11" class="pass"></td>
        
        <td data-height="2.14" class="fail"></td>
        <td data-height="2.14" class="success"></td>
        <td data-height="2.14" class="pass"></td>
        
        <td data-height="2.17" class="fail"></td>
        <td data-height="2.17" class="success"></td>
        <td data-height="2.17" class="pass"></td>
        
        <td data-height="2.20" class="fail"></td>
        <td data-height="2.20" class="fail"></td>
        <td data-height="2.20" class="fail"></td>
        
        <td data-height="2.23" class="ineligible" colspan="3"></td>
      </tr>
    
      <tr>
        <td>
          3<sup class="ordinal">rd</sup>
        </td>
        <td>
          Jack Johnson
        </td>
        <td>Rival University</td>
        <td>2.14m</td>
        
        <td data-height="2.0" class="pass"></td>
        <td data-height="2.0" class="pass"></td>
        <td data-height="2.0" class="pass"></td>
     
        
        <td data-height="2.05" class="pass"></td>
        <td data-height="2.05" class="pass"></td>
        <td data-height="2.05" class="pass"></td>
       
        <td data-height="2.08" class="fail"></td>
        <td data-height="2.08" class="success"></td>
        <td data-height="2.08" class="pass"></td>
        
        <td data-height="2.11" class="fail"></td>
        <td data-height="2.11" class="success"></td>
        <td data-height="2.11" class="pass"></td>
        
        <td data-height="2.14" class="success"></td>
        <td data-height="2.14" class="pass"></td>
        <td data-height="2.14" class="pass"></td>
        
        <td data-height="2.17" class="fail"></td>
        <td data-height="2.17" class="fail"></td>
        <td data-height="2.17" class="fail"></td>
        
        <td data-height="2.20" class="ineligible" colspan="6"></td>
      </tr>
    
  </tbody>
</table>

By using color instead of characters to denote the outcome of each attempt, we can show the outcomes of the attempts as a heatmap using less space and keep the attempts next to each other to make them easy to compare.  In my example, I have used grey to denote passes, red to denote failures, and green to denote clearances but any color scheme is valid.  Using this approach viewers can quickly tell the differences between attempts at each step in the progression of competition.  Tooltips can also be added to show additional information about each attempt.

{% include components/heading.html heading='Update: What-if scenarios' level=2 %}

Many competitive runners are not satisfied for long after a good race, even when they exceeded their own expectations.  They like to go through what-if scenarios to determine how well they would have done if they ran faster.  These calculations are very simple, and ought to be built-in to more tools so that users can go through these what-if scenarios without having to do the math themselves, or go to a different site.

There are a couple common what-if scenarios:

1. I wanted to beat runner x. What speed would I have needed to ran to beat them?
2. How much faster would I have needed to run to gain a place in the results?
3. If I sustained a given pace from a given distance onward, how many places would I have gained in the results if all else stayed the same?


<div id="what-if" class="nw" data-widget="what_if"></div>

<script>
document.addEventListener('DOMContentLoaded', () => {
  const { parseTime, formatTime } = NormWidgets;
  const root = d3.select('#what-if');
  root.append('div').attr('class', 'q').text('What would it have taken to move up?');
  const verdict = root.append('p').attr('class', 'verdict').attr('aria-live', 'polite');
  const svg = root.append('svg').attr('fill', 'currentColor')
    .style('display', 'block').style('width', '100%').style('font-size', '12px').style('user-select', 'none');
  // Typing stays available for exact times.
  const details = root.append('details');
  details.append('summary').text('Type exact times');
  const field = (label, value, control) => {
    const line = details.append('div').attr('class', 'row').append('div').attr('class', 'fields');
    line.append('span').text(label);
    return line.append('input').attr('type', 'text').property('value', value).attr('aria-label', label).attr('data-control', control)
      .on('input', () => read());
  };
  const othersField = field('Other finishers', '15:02, 15:05, 15:11, 15:14, 15:30', 'finisher_times');
  const mineField = field('Your time', '15:18', 'your_time');
  const lengthField = field('Race (m)', '5000', 'race_length');
  // start: share of the race run before the change.  pace: new seconds per km.
  let others, mine, metres, start = 0.6, pace = 180, times, paces;
  const ordinal = (n) => n + ([, 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th');
  const place = (time) => 1 + others.filter((o) => o < time).length;
  const kmLeft = (s) => (metres * (1 - s)) / 1000;
  const newTime = () => mine * start + pace * kmLeft(start);
  const clamp = (v, [a, b]) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), v));
  const layer = () => svg.append('g');
  const bands = layer(), axes = layer(), strip = layer(), handles = layer();
  const projected = strip.append('path').attr('d', 'M0,-9 L7,-21 L-7,-21 Z').attr('fill', d3.schemeTableau10[1]);
  const knob = handles.append('circle').attr('r', 11).attr('fill', d3.schemeTableau10[1])
    .attr('stroke', '#fff').attr('stroke-width', 2);
  const makeDraggable = (selection, drag, key) => selection.attr('tabindex', 0).style('cursor', 'grab')
    .style('touch-action', 'none').call(d3.drag().on('drag', drag)).on('keydown', key);
  let x, y, tx, W;
  makeDraggable(knob, (event) => move(x.invert(event.x), y.invert(event.y)), (event) => {
    const step = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] }[event.key];
    if (!step) return;
    event.preventDefault();
    move(start + step[0], pace + step[1]);
  }).attr('aria-label', 'Pace change. Left and right move where it starts, up and down change the pace.');
  function move(s, p) {
    start = clamp(s, x.domain());
    pace = clamp(p, y.domain());
    draw();
    root.dispatch('widget:control', { bubbles: true, detail: { name: 'pace_change' } });
  }
  // Index 0 is you, the rest are the other finishers.
  const setTime = (i, value) => {
    const v = Math.round(clamp(value, tx.domain()));
    if (i === 0) mine = v; else others[i - 1] = v;
    mineField.property('value', formatTime(mine));
    othersField.property('value', others.map(formatTime).join(', '));
    draw();
    root.dispatch('widget:control', { bubbles: true, detail: { name: i ? 'finisher_times' : 'your_time' } });
  };
  function read() {
    const o = othersField.property('value').split(',').map(parseTime);
    const m = parseTime(mineField.property('value')), d = Number(lengthField.property('value'));
    if ([...o, m].some(Number.isNaN) || !(d > 0)) {
      verdict.text('Check the values: times look like 15:18, and the race length is in metres.');
      return;
    }
    [others, mine, metres] = [o, m, d];
    const all = [mine, ...others];
    const pad = Math.max(4, (d3.max(all) - d3.min(all)) * 0.15);
    times = [d3.min(all) - pad, d3.max(all) + pad];
    const changes = o.map((other) => (other - mine * 0.6) / kmLeft(0.6));
    const margin = Math.max(3, (d3.max(changes) - d3.min(changes)) * 0.25);
    paces = [d3.min(changes) - margin, d3.max(changes) + margin];
    pace = clamp(pace, paces);
    draw();
  }
  function draw() {
    if (!times) return;
    W = root.node().clientWidth - 26;
    const H = 330, left = 40, right = W - 12, top = 112, bottom = H - 34;
    svg.attr('viewBox', `0 0 ${W} ${H}`).attr('height', H);
    x = d3.scaleLinear([0, 0.95], [left, right]);
    y = d3.scaleLinear(paces, [top, bottom]);
    tx = d3.scaleLinear(times, [left, right]);
    // Finish line strip: drag any dot to change a time.
    strip.attr('transform', 'translate(0,44)');
    strip.selectAll('.axis').data([0]).join('g').attr('class', 'axis')
      .call(d3.axisBottom(tx).ticks(Math.max(3, W / 90)).tickFormat(formatTime));
    strip.selectAll('.title').data([0]).join('text').attr('class', 'title').attr('y', -30)
      .text('Finish times (drag the dots). Blue is you, ▼ is your what-if.');
    strip.selectAll('circle').data([mine, ...others]).join((enter) => enter.append('circle').each(function (d, i) {
      makeDraggable(d3.select(this).datum(i), (event) => setTime(i, tx.invert(event.x)), (event) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!step) return;
        event.preventDefault();
        setTime(i, (i ? others[i - 1] : mine) + step);
      });
    }).datum((d, i) => (i ? others[i - 1] : mine)))
      .attr('r', (d, i) => (i ? 7 : 9)).attr('cx', (d, i) => tx(i ? others[i - 1] : mine))
      .attr('fill', (d, i) => (i ? '#888' : d3.schemeTableau10[0]))
      .attr('aria-label', (d, i) => `${i ? 'Finisher ' + i : 'You'}: ${formatTime(i ? others[i - 1] : mine)}`);
    projected.attr('transform', `translate(${tx(clamp(newTime(), times))},0)`).raise();
    // Bands: every (start, pace) pair that earns the same place.
    const sorted = [...others].sort(d3.ascending);
    const starts = d3.range(0, 96).map((i) => i / 100);
    const limit = (time, s) => clamp((time - mine * s) / kmLeft(s), paces);
    const areas = d3.range(sorted.length + 1).map((i) => ({
      place: i + 1,
      fast: (s) => (i === 0 ? paces[0] : limit(sorted[i - 1], s)),
      slow: (s) => (i === sorted.length ? paces[1] : limit(sorted[i], s)),
    }));
    bands.selectAll('path').data(areas).join('path')
      .attr('fill', d3.schemeTableau10[0]).attr('stroke', '#fff').attr('stroke-width', 1)
      .attr('opacity', (a) => (a.place === place(newTime()) ? 0.85 : 0.1 + 0.4 * (1 - (a.place - 1) / areas.length)))
      .attr('d', (a) => d3.area((s) => x(s), (s) => y(a.fast(s)), (s) => y(a.slow(s)))(starts));
    // Label each band where it is widest.
    const height = (a, s) => y(a.slow(s)) - y(a.fast(s));
    const widest = areas.map((a) => d3.greatest(d3.range(2, 19).map((i) => i / 20), (s) => height(a, s)));
    bands.selectAll('text').data(areas).join('text').attr('text-anchor', 'middle')
      .attr('x', (a, i) => x(widest[i]))
      .attr('y', (a, i) => (y(a.fast(widest[i])) + y(a.slow(widest[i]))) / 2 + 4)
      .text((a, i) => (height(a, widest[i]) > 11 ? ordinal(a.place) : ''));
    axes.selectAll('.px').data([0]).join('g').attr('class', 'px').attr('transform', `translate(0,${bottom})`)
      .call(d3.axisBottom(x).ticks(Math.max(3, W / 90)).tickFormat((s) => Math.round(s * metres) + 'm'));
    axes.selectAll('.py').data([0]).join('g').attr('class', 'py').attr('transform', `translate(${left},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat(formatTime));
    axes.selectAll('.title').data(['↑ faster pace per km', 'where you change pace →']).join('text').attr('class', 'title')
      .attr('x', (d, i) => (i ? right : 0)).attr('y', (d, i) => (i ? H - 2 : top - 10))
      .attr('text-anchor', (d, i) => (i ? 'end' : 'start')).text((d) => d);
    knob.attr('cx', x(start)).attr('cy', y(pace));
    const now = place(mine), then = place(newTime()), gained = now - then;
    verdict.text(`Run ${formatTime(pace)} per km from ${Math.round(start * metres)}m: ${formatTime(newTime())}, ` +
      `${ordinal(then)} instead of ${ordinal(now)}` +
      (gained ? ` (${Math.abs(gained)} ${Math.abs(gained) === 1 ? 'place' : 'places'} ${gained > 0 ? 'gained' : 'lost'}).` : '.'));
  }
  read();
  new ResizeObserver(draw).observe(root.node());
});
</script>

We can do all of these calculations of these calculationwithout using any advanced math:
{% highlight python %}{% raw %}def calc_speed(time, distance):
    """
    Calculates average speed from time and distance measurements.

    Parameters:
        time (float): Amount of time taken (must be positive, in any time unit)
        distance (float): Distance covered (must be positive, in any distance unit)

    Returns:
        float: Average speed in units of distance/time (e.g., if distance is meters 
              and time is seconds, returns meters/second)

    Raises:
        ZeroDivisionError: If time is zero
        ValueError: If time or distance is negative

    Notes:
        - Assumes constant speed over the given distance
        - Returns average speed if speed was not constant
        - Input units must be consistent (e.g., meters with meters, seconds with seconds)
    """
    return float(distance) / time


def calc_time(speed, distance):
    """
    Calculates time required to cover a given distance at a given speed.

    Parameters:
        speed (float): Speed of travel (must be positive, in distance/time units)
        distance (float): Distance to be covered (must be positive, in same distance 
                         units as used in speed)

    Returns:
        float: Time required in same time units as used in speed parameter
               (e.g., if speed is m/s, returns seconds)

    Raises:
        ZeroDivisionError: If speed is zero
        ValueError: If speed or distance is negative

    Notes:
        - Assumes constant speed over the entire distance
        - Input units must be consistent with each other
        - Does not account for acceleration/deceleration
    """
    return distance / float(speed)


def intercept_speed(distance_delta, speed, distance_remaining):
    """
    Calculates the constant speed needed to catch up to a competitor who is 
    ahead and moving at a constant speed.

    Parameters:
        distance_delta (float): Current distance between the pursuer and competitor 
                               (must be positive, measured as competitor's position 
                               minus pursuer's position)
        speed (float): Competitor's constant speed (must be positive)
        distance_remaining (float): Distance remaining for competitor to finish 
                                  (must be positive)

    Returns:
        float: Required constant speed for pursuer to catch competitor exactly at 
               the finish, in same units as competitor's speed

    Raises:
        ZeroDivisionError: If speed is zero
        ValueError: If any parameter is negative

    Notes:
        - Assumes both pursuer and competitor maintain constant speeds
        - Assumes straight-line pursuit (same path)
        - All distance units must be consistent (e.g., all meters)
        - Result may be unrealistically high if distance_delta is large compared 
          to distance_remaining
        - Does not account for physical limitations or maximum possible speeds
    """
    total_distance = distance_delta + distance_remaining
    time_to_beat = calc_time(speed, distance_remaining)
    return calc_speed(time_to_beat, total_distance)


def calc_pace(speed):
    """
    Converts speed to pace (time per unit distance).

    Parameters:
        speed (float): Speed (must be positive, in any distance/time units)

    Returns:
        float: Pace in time/distance units (inverse of input speed units)
               (e.g., if speed is in m/s, returns s/m)

    Raises:
        ZeroDivisionError: If speed is zero
        ValueError: If speed is negative

    Notes:
        - Commonly used in running where pace is often preferred over speed
          (e.g., minutes per mile instead of miles per hour)
        - Units of result are inverse of input units
        - For example:
          * If speed is m/s, returns seconds per meter
          * If speed is km/h, returns hours per kilometer
    """
    return 1.0 / speed{% endraw %}{% endhighlight %}

We can use the code above like so:

{% highlight python %}{% raw %}MILE_METERS = 1609.34
distance_behind = 200.0 / MILE_METERS
distance_remaining = 500.0 / MILE_METERS
total_distance = distance_behind + distance_remaining

speed = 1 / 6.0 # 6.0 minutes/mile
pace = calc_pace(speed)

print('Speed: %r mile/min (%r min/mile pace)' % (speed, pace))
required_speed = intercept_speed(distance_behind, speed, distance_remaining)
print('Required speed to catch up in %s miles: %r  mile/min (%r min/mile pace)' % (total_distance, required_speed, calc_pace(required_speed)))
# Speed: 0.16666666666666666 mile/min (6.0 min/mile pace)
# Required speed to catch up in 0.4349609156548647 miles: 0.23333333333333334  mile/min (4.285714285714286 min/mile pace){% endraw %}{% endhighlight %}

These calculations actually can be used as they are to answer the first two questions.  Also, thse calculations can be used to determine how much a competitor slow down and still not be passed by the person behind them.  This is relevant in championship races where only the finishing position is relevant, such as the medal/final races in the Olympics Games.

Moving on to the last question last question:  <q>If I sustained a given pace from a given distance onward, how many places would I have gained in the results if all else stayed the same?</q>  We can do most of the calculations needed to answer this question using the code we have written already:

{% highlight python %}{% raw %}def maximum_place_improvement(max_speed, competitor_speeds, competitor_distances, competitor_distances_remaining):
    """
    Calculates the maximum number of competitors that can be overtaken given a 
    maximum sustainable speed.

    Parameters:
        max_speed (float): Maximum sustainable speed of the pursuing athlete (must be positive)
        competitor_speeds (list|tuple): List of current speeds for each competitor ahead
                                      (must all be positive, in same units as max_speed)
        competitor_distances (list|tuple): List of distances between the pursuing athlete
                                         and each competitor (must all be positive, measured
                                         as competitor position minus pursuer position)
        competitor_distances_remaining (list|tuple): List of remaining race distances for
                                                   each competitor (must all be positive)

    Returns:
        int: Maximum number of places that can be gained by maintaining max_speed

    Raises:
        ValueError: If max_speed is negative or zero
        ValueError: If any competitor speed is negative or zero
        ValueError: If any distance is negative
        ValueError: If input lists have different lengths
        ValueError: If any input list is empty

    Notes:
        - All three lists must be aligned (index i in each list refers to the same competitor)
        - Lists should be sorted by increasing required intercept speed (typically this means
          sorting by current race position from back to front)
        - Assumes:
            * Pursuing athlete can immediately achieve and maintain max_speed
            * All competitors maintain their current speeds
            * No interference between competitors during overtaking
            * Straight-line pursuit (same racing line)
            * No tactical responses from competitors
        - Distance units must be consistent across all parameters
        - Speed units must be consistent across all parameters
        - Only counts competitors that can be caught before they finish
        - Stops counting at the first competitor that cannot be caught
        - Does not account for:
            * Race course features (turns, hills, etc.)
            * Fatigue effects
            * Tactical positioning
            * Pack dynamics
            * Energy conservation needs

    Example:
        >>> max_speed = 6.0  # m/s
        >>> competitor_speeds = [4.8, 4.9, 5.1]  # m/s
        >>> competitor_distances = [10, 20, 30]  # meters ahead
        >>> competitor_distances_remaining = [100, 100, 100]  # meters to finish
        >>> maximum_place_improvement(max_speed, competitor_speeds, 
                                   competitor_distances, competitor_distances_remaining)
        2  # Can catch first two competitors, but not the third
    """
    places = 0
    for speed, distance_delta, distance_remaining in zip(competitor_speeds, competitor_distances, competitor_distances_remaining):
        required_speed = intercept_speed(distance_delta, speed, distance_remaining)
        if required_speed > max_speed:
            break
        places += 1
    return places{% endraw %}{% endhighlight %}

This logic looks at each competitor until it finds one that the person in question cannot beat without exceeding the maximum speed that they provided.  In practice, that maximum speed would most likely be their personal best pace for the given distance, but could vary depending on how they are evaluating their performance.  Let's see an example

{% highlight python %}{% raw %}competitor_speeds = [1 / 6.0, 1 / 5.75, 1 / 5.5, 1 / 4.75]
distances_from_competitor = [50 / MILE_METERS, 125 / MILE_METERS, 250 / MILE_METERS]
competitor_distances_remaining = [(0.5 - distance) for distance in distances_from_competitor]

maximum_speed = 1 / 4.85 # 4.85 min/ mile pace
maximum_places_gained = maximum_place_improvement(maximum_speed, competitor_speeds, distances_from_competitor, competitor_distances_remaining)
print('Maximum places gained in scenario: %r' % maximum_places_gained) # Maximum places gained in scenario: 2{% endraw %}{% endhighlight %}

These scenarios are very simple to implement, have a very short execution time, and have direct applications to runners, competitors, coaches, and others.  As such, I believe that these calculations have a role in data-driven sport such as track & field, cross country, and road racing.

{% include components/heading.html heading='Conclusion' level=2 %}

A data-driven approach would make the sport among the most technologically advanced sports in the world, and be come a resource for developing new applications, developing training plans, discovering optimal competitive strategies, as well as a resource for other sports development through the distribution and application of the sport's data.

But, a data-driven sport is only the first step.  By becoming a data-driven sport, large parts of the administration of the sport can be automated through the development of new applications to minimize the costs of the administrative tasks while adding new abilities for the coaches, athletes and enthusiasts in the community.  With the recent rise of decentralized governance methods through <a href="https://en.wikipedia.org/wiki/Mechanism_design">mechanism design</a>, <a href="https://en.wikipedia.org/wiki/Decentralized_autonomous_organization"> Decentralized Autonous Organizations (DAOs)</a>, <a href="https://en.wikipedia.org/wiki/Quadratic_voting">quadratic voting</a> and other mechanisms, the governance of athletics can be re-structured to be governed by the participants of the sport at a fraction of the cost of a closed-door federation with little oversight or the best interests of the everyday athlete.  But, how that might work is a topic for another time.  I will be sure to link that post to this one as soon as it is complete.