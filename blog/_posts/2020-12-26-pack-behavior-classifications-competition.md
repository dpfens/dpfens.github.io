---
layout: post
title:  "Pack Membership and Roles in Race Competitions"
description: Using pack membership, roles, behavior, and changes to make explain race outcomes in running, cycling, speed skating, cross country skiing, etc
keywords: pack,behavior,role,classification,running.cycling,skiing,skating
tags: clustering math running
---

{% include components/heading.html heading='Introduction' level=2 %}

Integrating an understanding of pack patterns into our analysis can unveils different mechanisms affecting how races unfold.  Packs tend to effect athlete behavior in a simple way:  members of a pack tend to stay members of the pack.  This effect helps members of pace groups to keep pace and achieve their goal finish time.   This also means that competitors can use packs of a faster rival team members to their advantage by joining it. However, this effect also means that a pack member may stay with the pack, even when the pack’s pace is not in their self-interest (i.e. winning a race, getting a personal best, etc.).  A pack leader could intentionally increase/decrease the pace to give themselves a competitive advantage later in the race.  This is often seen in championship races where a fast field runs the majority of the race at a much slower pace, and then kicks at the very end.  This gives a competitive advantage to competitors who have the strongest kick at the end of the race.

{% include components/heading.html heading='What is a pack?' level=2 %}

Before we go further, we need to differentiate between a cluster and a pack of competitors.  A cluster of competitors is a group that has a minimum number of competitors within a given distance of each other.  In other words, they are all close to each other.  A pack is a group that has a minimum number of competitors within a given distance of each other, and is traveling at the same speed in the same direction.  In other words, they are all close to each other, and are all close to each other for a length of time.  Since a pack is simply a cluster with an added speed similarity constraint, we can know that if a group qualifies as a pack, then it also qualifies as a cluster.   We can also infer that a cluster can contain 0 or more packs, as the members of the cluster may contain multiple sets of people travelling at different speeds together.  As an example, when one pack is passing another, for a short time they both make up a single cluster since they both occupy the same space, but they are still 2 separate packs due to the differences in speed.

In a race, packs can be calculated based on splits that are recorded at specific distances throughout the race for all competitors. The race metrics built on the same splits are covered in [Data-driven Track & Field/Cross Country]({% link blog/_posts/2021-02-05-data-driven-track-field.md %}).  These splits give the analyst a discrete number of snapshots of when each competitor passed each specific distance.  For example, in a 1 mile track & field race, splits could be taken every 200 meters, which would give the analyst a view of the race at 200m, 400m, 600m 800m, 1000m, 1200m, 1400m, 1600m, and 1 miles.  Analysts tend to want many evenly distributed splits throughout a race, as they provide more unbiased views into the progression of a race both in terms of packs/clusters, and of each individual competitor.  Without official timing, splits for a handful of competitors can be recorded by hand with [Epochron]({% link project/_posts/2026-08-11-epochron-stopwatch.md %}).

<figure class="col-12 col-md-8 col-lg-6 mx-auto">
    <img  class="lazy-load img-fluid d-block w-100"
sizes="(min-width: 992px) 560px, (min-width: 768px) 66vw, 100vw"
srcset="
https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_300/pack_eps_membership_fmy5cl 300w, https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_500/pack_eps_membership_fmy5cl 500w, 
https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_800/pack_eps_membership_fmy5cl 800w, 
https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_1100/pack_eps_membership_fmy5cl 1100w" 
src="https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto/pack_eps_membership_fmy5cl"
alt="Clusters are identified by competitors having a minimum number of other competitors within a given distance of them.  Packs are also require the competitors to be travelling at the same speed as them.">
</figure>

Packs can be organized into 2 broad categories (with subcategories):

<dl>
    <dt>Predefined</dt>
    <dd>
        A pack whose members are defined prior to the competition.
        <dl>
            <dt>Public</dt>
            <dd>A pack that is defined publicly prior to the start of the competition with a specific purpose and behavior.  Anyone can freely join/leave this type of pack.  Ex. pace group, military charity group, lead pack in a rabbited race,  etc.</dd>
            <dt>Private</dt>
            <dd>A pack that is privately defined with specific purpose, behavior, and membership.  Ex. A group of people pacing their mutual friend, a coach telling specific team members to stay together in the race, a pack of family members, Eliud Kipchoge’s pace groups throughout the exhibition to break the 2 hour marathon, etc.</dd>
        </dl>
    </dd>
    <dt>Emergent</dt>
    <dd>A pack that is not defined or planned, but dynamically occurs based on the individual behaviors of the participants in the competition.  Most packs are of this type. Ex. A group of competitors who happen to be running same pace and happen to be near to each other, etc.</dd>
</dl>

All packs are fundamentally made up of competitors, but emergent packs can also contain predefined packs. For example, if one or more predefined packs joined together for a given period of time, they would be forming an emergent pack.  Or, if competitors randomly joined a predefined pack , they would form an emergent pack.   As predefined packs have predefined memberships, those predefined packs can still be identified within emergent packs  (assuming the predefined members are still in close proximity of each other in the emergent pack.)  This concept allows us to create a hierarchical visualization of pack membership & behaviors.

<figure class="col-12 col-md-8 col-lg-6 mx-auto">
    <img class="lazy-load img-fluid d-block w-100"
sizes="(min-width: 992px) 560px, (min-width: 768px) 66vw, 100vw"
srcset="
https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_200/packs_hmroph 200w,
https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_500/packs_hmroph 500w, 
https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_800/packs_hmroph 800w, https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_1100/packs_hmroph 1100w"
src="https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto/packs_hmroph"
alt="Emergent packs can have valid, predefined packs within them, making the predefined packs still exist even within another pack">
</figure>

Packs have different properties which define how the packs look and how they might behave:

<dl>
    <dt>Density</dt>
    <dd>How many competitors are within a given amount of space.   This metric tells us how tightly bound a pack is.</dd>
    <dt>Spread</dt>
    <dd>How much distance the pack is spread over, or time it takes for the group to pass a given point.</dd>
    <dt>Composition</dt>
    <dd>Proportional commonalities of pack members, such as age, gender, affiliate, sponsor, goals, etc. These are compositional proportions; see <a href="{% link blog/_posts/2021-01-05-compositional-data-analysis.md %}">Compositional Data Analysis</a>.  Lower proportions indicate that the members of a pack tend to be different from one another, and that the pack is most likely emergent. </dd>
    <dt>Retention/Cohesion</dt>
    <dd>Describes the tendency of a given competitor to stay within a pack once joined, or the tendency of competitors to stay within a given pack.  For example, in a predefined pack with a very strong retention rate, the pack will likely only go as fast as the slowest member can sustain to ensure the pack stays together.</dd>
</dl>

These properties can be used to describe packs, distinguish between packs, and to identify roles of pack members.  For example, a predefined pack of team members may have a very high retention rate, in that no members leave the pack the entire race.

{% include components/heading.html heading='Pack Membership/Roles' level=2 %}

Packs and individuals can have different roles throughout a competition, based on position, objective, etc.  These roles can be <strong>static</strong>, or constant throughout a race, as in the case of a pacer,  Or these roles can be <strong>dynamic</strong>, where roles can change depending on position of the pack/individual.   Dynamic roles exist in almost all competitions, while static roles tend to only exist in predefined packs.  Here are some common dynamic roles of individuals within packs:

<dl>
    <dt>Leader</dt>
    <dd>The front-runner of a pack, a dynamic role typically a competitive athlete.  In emergent packs, this member typically sets the pace for the pack</dd>
    <dt>Core</dt>
    <dd>A dynamic role of the members in the middle of the pack, typically where the density of people is the highest.  This can also be defined as members with a minimum number of competitors within a given distance of them.</dd>
    <dt>Rear</dt>
    <dd>The dynamic role of the last person in the dense part of the pack</dd>
    <dt>Trailer</dt>
    <dd>A dynamic role of a person who is just outside of the dense part of the pack.  Typically members in this role will be leaving the pack shortly thereafter, or the pack will leave</dd>
    <dt>Rabbit/Packer</dt>
    <dd>A static role indicating that the individual sets the pace of the pack.  This role can also be viewed as a leader of the pack.   A pack will not typically yield leadership of the pack to another member, unless the specified pace is not being set</dd>
</dl>

Packs can also have roles within a competition:

<dl>
    <dt>Lead</dt>
    <dd>A dynamic pack.  The first pack in a race, typically full of competitive athletes</dd>
    <dt>Chase</dt>
    <dd>A dynamic pack.  The second pack in a race, usually looking to join, pass, or stay within a given distance of the lead pack</dd>
    <dt>Corale</dt>
    <dd>A static pack with the purpose of keeping a specified pace for the entire race</dd>
    <dt>Absorber</dt>
    <dd>A dynamic pack that absorbs individuals/smaller packs throughout the duration of a race</dd>
    <dt>Shedding</dt>
    <dd>A dynamic pack that loses members throughout the duration of a race</dd>
</dl>

<figure class="col-12 col-md-8 col-lg-6 mx-auto">
    <img class="lazy-load img-fluid d-block w-100"
    sizes="(min-width: 992px) 560px, (min-width: 768px) 66vw, 100vw"
    srcset="
    https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_200/lead_chase_pack_zoqkcq 200w,
    https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_500/lead_chase_pack_zoqkcq 500w, https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_800/lead_chase_pack_zoqkcq 800w, https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_1100/lead_chase_pack_zoqkcq 1100w"
    src="https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto/lead_chase_pack_zoqkcq"
    alt="Leaders are at the very front of a pack/cluster, core members in the middle, and trailers at the very back of a pack/cluster">

    <figcaption>Dynamic roles based on the relative position of pack/cluster.  Lead packs/clusters and chase packs/clusters are defined by their relative positions to the other packs/clusters.  The lead pack/cluster is the pack/cluster that is currently closest to the finish line, and the chase pack/cluster is the pack/cluster closest to the lead pack/cluster</figcaption>
</figure>

<figure class="col-12 col-md-8 col-lg-6 mx-auto">
    <img class="lazy-load img-fluid d-block w-100"
    sizes="(min-width: 992px) 560px, (min-width: 768px) 66vw, 100vw"
    srcset="
    https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_200/absorber_shedder_roles_jxvrvr 200w,
    https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_500/absorber_shedder_roles_jxvrvr 500w, https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_800/absorber_shedder_roles_jxvrvr 800w, https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_1100/absorber_shedder_roles_jxvrvr 1100w"
    src="https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto/absorber_shedder_roles_jxvrvr"
    alt="Leaders are at the very front of a pack/cluster, core members in the middle, and trailers at the very back of a pack/cluster">

    <figcaption>Dynamic roles based on temporal changes to the pack/cluster.  An absorber pack/cluster is a cluster that gains more members than it loses throughout the recorded period.  A shedder pack/cluster is a pack/cluster that loses more members than it gains throughout the recorded period.</figcaption>
</figure>

The roles above can all be used to describe how a given individual/pack behave throughout a competition.  For example, if an individual was in a Leader role throughout the competition, but finished in a a Trailer role, we can compare their paces with the average pace of the pack to determine if they slowed down, or if that pack sped up towards the end of the race.  If a pack tends to be in a Shedding role where the departing packs tend to be moving ahead of the pack, we can guess that the pack’s pace was being limited beyond the tolerance threshold of the departing packs.  While these are simplified examples, other factors could be considered to get a more comprehensive view of the behavior of packs.

Many packs may have multiple dynamic roles throughout the course of a given race.    For example, a pack may be the lead pack for the first 25km of a marathon, and then become the chase pack for the last 17km of a race.  The splits of a given race could be broken down into sections to determine the role of each pack/cluster/competitor during that section of the race.  In a real-life application, this would also allow for more detailed views of a particular section of the race which happens to have a higher density of splits than other parts of the course.

{% include components/heading.html heading='Automation/Storage of Pack Membership' level=2 %}

Any person watching a race can easily determine where each pack start/ends.  To integrate pack behavior into how we assess past, present, and future races, we must be able to computationally determine pack membership/roles to provide the information for past races, and for live broadcasts.  While intra-race race analysis would be useful for live broadcasts, inter-race analysis would be needed for coaches/athletes to draw conclusions on race strategies.

The following steps are involved in analyzing intra-race packs:
1.  **Identify clusters**
    1.  Identify clusters at each split by grouping competitors that meet the required minimum density requirements.
    2.  Identify packs from clusters.  This is done by finding groups within each cluster that still meet the minimum criteria for being a cluster over sequential splits.
        During this initial stage, the position of the pack could be determined by averaging the times of the members of each pack to get an average time of the pack.
    
2.  **Identify pack/cluster identity over time and membership changes**  For example, the following visualization illustrates how pack/cluster membership changed through the men's marathon at the XXXI Olympic Games:

    <div class="flourish-embed" src="visualisation/559694"><script src="https://public.flourish.studio/resources/embed.js"></script></div>
    
3.  **Assign roles to packs and pack/cluster members**
4.  **Track changes in roles over time in competitors and packs/clusters**.  Does the competitor tend to move from the core of the pack/cluster towards the rear?  Does the lead pack/cluster end to exchange competitors with the chase pack?
5.  **Pattern recognition on pack co-membership between athletes throughout a race**.  Does the competitor tend to be the same clusters/packs as another competitor(s)?
6.  **Pattern recognition on pack membership changes of athletes throughout a race**.  Does the competitor tend to stay in the same pack for the duration of the race?  Does the the competitor tend to change membership to faster/slower packs?
7.  **Pattern recognition on role changes of athletes throughout a race**.  Does the competitor tend to be the leader of whatever pack/cluster they are in?

How these calculations are made/optimized can vary by sport, the number of dimensions that need to considered, etc.  In sports such as track & field, swimming and cycling only one dimension (distance in competition) is considered, which allows us to write a clustering algorithm that can run in linear time based on the number of participants.

Pack memberships and roles can all be calculated using the splits and finish times of the participants of a race.  As more splits are provided, more detailed pack memberships and role information can be provided on a race.  Some factors such as these can also contribute to a longer computation time of these pack memberships and roles:

*  Number of participants.  As the number of participants in a competition increase, the number/size of potential packs increases, thus extending computation time linearly with the number of total participants.
*  Number of splits. As more splits are recorded for participants, the computer will need to compute the changes between each set of splits, which will also linearly extend computation times.


By finding the clusters at each split in parallel, and finding the changes in pack memberships in parallel we can minimize the execution time based on number of splits, however the linear growth of execution time based on the number of participants remains.  As there is a limit on the number of participants a competition can accommodate, I believe that the growth of execution will not be an issue.

Inter-race pack analysis directly depends on the intra-race pack analyses. The following calculations are involved in inter-race pack processing, but can be processed concurrently:

*  Pattern Recognition
        
*  Pattern recognition of roles across races.  Does the competitor tend to have the same role (or subset of roles) in each race? Does the the competitor tend to have the same roles throughout different sections of the race?
*  Pattern recognition of changes in membership across packs across races.  Does the competitor tend to move from/towards particular packs?  Does the competitor tend join/leave packs with a given competitor?
*  Pattern recognition on pack co-membership between athletes across races.  Does the competitor tend to be members of the same clusters/packs of other particular competitors?
         
*  Anomaly Detection - Is the competitor/cluster/pack behaving in an unexpected way? (see [anomaly detection for running performances]({% link blog/_posts/2019-05-05-applications-machine-learning-racing.md %}#anomaly-detection))

As more athlete participate, and athletes participate in more races pattern recognition computation time will increase non-linearly, and patterns for more time intervals will need to be calculated.  Because of that non-linearly growth in computation time, pattern recognition algorithm implementations need to be optimized, and pattern recognition tasks need to be executed in parallel to reduce the total time to delivering the patterns to the athletics community. 

To be viable for widespread use, cluster/pack calculations and pattern recognition would need to be fast enough to be calculated and rendered during live media broadcasts such as major marathons, Diamond League events, and Olympic Games.  This makes the actual implementation of the process to be of the utmost importance.  So let's move on to actually implementing code that would perform this task.  For smaller races, existing general implementations of DBSCAN can be used to identify clusters. Density-based clustering for race data is also discussed in [Applications of Machine Learning for Running]({% link blog/_posts/2019-05-05-applications-machine-learning-racing.md %}#clustering).  Here is an example of how to find the clusters for splits at a specific distance:

{% highlight python %}{% raw %}from sklearn.cluster import DBSCAN

entity_ids = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, ...]
entity_splits = [[932.0], [938.0], [938.0], [940.0], [933.0], [950.0], [1009.0], [933.0], [940.0], [940.0], [969.0], ...]

max_epsilon = 2.0
min_pack_size = 3
clf = DBSCAN(eps=max_epsilon, min_samples=min_pack_size)

clf.fit(entity_splits)
clusters = clf.labels_
print(clusters)  # array([ 0,  1,  1,  1,  0, -1, -1,  0,  1,  1, -1])

for entity_id, performance, cluster in zip(entity_ids, entity_splits, clusters):
    is_in_pack = cluster > -1
    print(entity_id, performance, is_in_pack, cluster){% endraw %}{% endhighlight %}

More efficient implementations can be developed that account for how the data is received/structured, or for online computation.

The following code is such a clustering algorithm that does run in linear time and online computation of clusters.  Online computation means that the algorithm support clustering competitors as splits become known.

{% highlight python linenos %}{% raw %}class DBPack(object):
    """
    A special case of DBSCAN, where each point has a single dimension, are in ascending order
        and one can guarantee that any further points will be >= the last point that has been clustered.
    Can be applied to recording clustering a time series of events based on their timestamps
    Can also be applied to online clustering in linear time using __call__
    """
    OUTLIER = -1
    __slots__ = ('eps', 'min_points')

    def __init__(self, eps, min_points):
        self.eps = eps
        self.min_points = min_points

    def __call__(self, X, cluster_assignments):
        existing_sample_count = len(cluster_assignments)
        total_sample_count = len(X)
        max_index = existing_sample_count - 1
        cluster = 0
        for i in range(existing_sample_count, -1, -1):
            if cluster_assignments[i] != self.OUTLIER:
                cluster = cluster_assignments[i]
                break

        while max_index < total_sample_count:
            neighbors, max_index = self._neighbors(max_index, X)
            if len(neighbors) >= min_points:
                for index in neighbors:
                    clusters[index] = cluster
                cluster += 1
            max_index += 1
        return clusters

    def fit_predict(self, X, y=None):
        cluster = 0
        max_index = 0
        sample_count = len(X)
        clusters = [self.OUTLIER for _ in range(sample_count)]
        while max_index < sample_count:
            neighbors, max_index = self._neighbors(max_index, X)
            if len(neighbors) >= min_points:
                for index in neighbors:
                    clusters[index] = cluster
                cluster += 1
            max_index += 1
        return clusters

    def _neighbors(self, max_index, X):
        output = set([max_index])
        sample_count = len(X)
        distance = 0.0
        current_point = X[max_index]
        while distance <= self.eps and max_index < sample_count - 1:
            neighbor_index = max_index + 1
            neighbor = X[neighbor_index]
            distance = abs(neighbor - current_point)
            if distance > self.eps:
                break
            output.add(neighbor_index)
            current_point = neighbor
            max_index = neighbor_index
        return output, max_index

if __name__ == '__main__':
    raw_data = [7344.0, 7380.0, 7392.0, 7451.0, 7466.0, 7478.0, 7493.0, 7499.0, 7499.0, 7510.0, 7543.0, 7563.0, 7569.0, 7569.0, 7580.0, 7591.0, 7609.0, 7620.0, 7623.0, 7631.0, 7638.0, 7645.0, 7663.0, 7665.0, 7667.0, 7686.0, 7691.0, 7701.0, 7701.0, 7702.0, 7735.0, 7750.0, 7755.0, 7760.0, 7777.0, 7790.0, 7796.0, 7797.0, 7805.0, 7809.0, 7811.0, 7814.0, 7819.0, 7820.0, 7821.0, 7828.0, 7833.0, 7849.0, 7853.0, 7853.0, 7862.0, 7874.0, 7877.0, 7878.0, 7880.0, 7886.0, 7891.0, 7894.0, 7896.0, 7897.0, 7899.0, 7900.0, 7904.0, 7929.0, 7945.0, 7953.0, 7958.0, 7961.0, 7963.0, 7964.0, 7970.0, 7978.0, 7998.0, 7998.0, 7999.0, 8021.0, 8021.0, 8025.0, 8033.0, 8056.0, 8062.0, 8063.0, 8070.0, 8074.0, 8110.0, 8113.0, 8118.0, 8119.0, 8125.0, 8137.0, 8151.0, 8151.0, 8152.0, 8169.0, 8192.0, 8214.0, 8237.0, 8249.0, 8268.0, 8275.0, 8278.0, 8284.0, 8285.0, 8303.0, 8304.0, 8308.0, 8322.0, 8345.0, 8352.0, 8361.0, 8365.0, 8370.0, 8380.0, 8383.0, 8394.0, 8416.0, 8445.0, 8454.0, 8457.0, 8490.0, 8506.0, 8512.0, 8520.0, 8533.0, 8540.0, 8545.0, 8563.0, 8569.0, 8590.0, 8611.0, 8810.0, 8834.0, 8850.0, 8858.0, 8882.0, 8895.0, 8896.0, 8904.0, 9148.0, 9347.0, 9419.0]
    eps = 2
    min_points = 3
    clf = DBPack(eps, min_points){% endraw %}{% endhighlight %}

{% include components/widget.html name='pack-gap' title='How close is close enough?' %}
{% raw %}
<style>
#widget-pack-gap svg text { fill: var(--bs-secondary-color); font-size: 12px; }
#widget-pack-gap svg .value { fill: var(--bs-body-color); font-weight: 600; }
#widget-pack-gap svg { cursor: pointer; }
#widget-pack-gap [data-chart="overview"], #widget-pack-gap [data-chart="runners"] { cursor: grab; touch-action: pan-y; }
#widget-pack-gap .tick-mark { stroke: var(--widget-gray); stroke-width: 1.5; }
#widget-pack-gap .tick-mark.in-pack { stroke: var(--widget-1); }
#widget-pack-gap .window { fill: var(--bs-body-color); fill-opacity: .08; stroke: var(--bs-body-color); stroke-width: 1.5; }
#widget-pack-gap .ruler { stroke: var(--bs-body-color); stroke-width: 2; }
#widget-pack-gap .dot { fill: var(--widget-gray); stroke: var(--bs-card-bg, var(--bs-body-bg)); stroke-width: 1.5; }
#widget-pack-gap .dot.in-pack { fill: var(--widget-1); }
#widget-pack-gap .band { fill: var(--widget-1); fill-opacity: .14; }
#widget-pack-gap .band.selected { fill-opacity: .3; }
#widget-pack-gap .dot.selected { stroke: var(--bs-body-color); }
/* The charts redraw during a drag, so touches must land on the svg itself. */
#widget-pack-gap svg * { pointer-events: none; }
</style>
<p class="card-text">Imagine standing at one point on the course with a stopwatch. Each dot is one of the 141 runners from the code above, placed at the time they passed you. Slide the window to follow the race, and widen the allowed gap to see packs form, then merge.</p>
<div class="row g-3 mb-3">
  <div class="col-sm-6">
    <label class="form-label mb-0" for="widget-pack-gap-eps">Largest gap between runners (<code>eps</code>): <strong data-out="eps"></strong></label>
    <input class="form-range" type="range" id="widget-pack-gap-eps" min="1" max="60" step="1" value="2">
  </div>
  <div class="col-sm-6">
    <label class="form-label mb-0" for="widget-pack-gap-min">Fewest runners in a pack (<code>min_points</code>): <strong data-out="min"></strong></label>
    <input class="form-range" type="range" id="widget-pack-gap-min" min="2" max="10" step="1" value="3">
  </div>
</div>
<p class="mb-2" data-out="summary" aria-live="polite"></p>
<p class="small fw-semibold mb-0">Everyone who passed: drag the window to move through the race</p>
<svg data-chart="overview" class="d-block w-100" tabindex="0" role="slider" aria-label="Time window"></svg>
<p class="small mt-3 mb-0" data-out="window"></p>
<svg data-chart="runners" class="d-block w-100" role="img" aria-label="Runners passing within the selected time window, with packs highlighted"></svg>
<div class="d-flex flex-wrap align-items-center gap-2 my-3">
  <div class="btn-group btn-group-sm">
    <button type="button" class="btn btn-outline-secondary" data-action="previous">Previous pack</button>
    <button type="button" class="btn btn-outline-secondary" data-action="next">Next pack</button>
  </div>
  <span class="small" data-out="detail" aria-live="polite"></span>
</div>
<p class="small fw-semibold mb-0">Number of packs at each gap</p>
<svg data-chart="curve" class="d-block w-100" role="img" aria-label="Line chart of the number of packs found at each gap size"></svg>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-pack-gap');
  const times = [7344,7380,7392,7451,7466,7478,7493,7499,7499,7510,7543,7563,7569,7569,7580,7591,7609,7620,7623,7631,7638,7645,7663,7665,7667,7686,7691,7701,7701,7702,7735,7750,7755,7760,7777,7790,7796,7797,7805,7809,7811,7814,7819,7820,7821,7828,7833,7849,7853,7853,7862,7874,7877,7878,7880,7886,7891,7894,7896,7897,7899,7900,7904,7929,7945,7953,7958,7961,7963,7964,7970,7978,7998,7998,7999,8021,8021,8025,8033,8056,8062,8063,8070,8074,8110,8113,8118,8119,8125,8137,8151,8151,8152,8169,8192,8214,8237,8249,8268,8275,8278,8284,8285,8303,8304,8308,8322,8345,8352,8361,8365,8370,8380,8383,8394,8416,8445,8454,8457,8490,8506,8512,8520,8533,8540,8545,8563,8569,8590,8611,8810,8834,8850,8858,8882,8895,8896,8904,9148,9347,9419];
  const maxGap = 60;
  const epsInput = root.querySelector('#widget-pack-gap-eps');
  const minInput = root.querySelector('#widget-pack-gap-min');
  const out = name => root.querySelector('[data-out="' + name + '"]');
  const overviewSvg = d3.select(root.querySelector('[data-chart="overview"]'));
  const runnersSvg = d3.select(root.querySelector('[data-chart="runners"]'));
  const curveSvg = d3.select(root.querySelector('[data-chart="curve"]'));
  const clock = s => Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
  let selected = null;
  let windowStart = null;
  let overviewX = null, runnersX = null;
  let curveX = null;
  /* Same rule as DBPack.fit_predict: a gap larger than eps starts a new group,
     and groups with fewer than minPoints runners are not packs. */
  function findPacks(eps, minPoints) {
    const packs = [];
    let start = 0;
    for (let i = 1; i <= times.length; i++) {
      if (i === times.length || times[i] - times[i - 1] > eps) {
        if (i - start >= minPoints) packs.push({ start: start, end: i - 1, size: i - start });
        start = i;
      }
    }
    return packs;
  }
  const bounds = [times[0] - 24, times[times.length - 1] + 24];
  /* Narrow screens show a shorter window, so runners stay far enough apart to read. */
  const windowLength = () => runnersSvg.node().clientWidth >= 560 ? 180 : 90;
  function moveWindow(start) {
    windowStart = Math.round(Math.max(bounds[0], Math.min(bounds[1] - windowLength(), start)));
  }
  function showPack(pack) {
    const length = windowLength(), from = times[pack.start], spread = times[pack.end] - from;
    moveWindow(spread < length ? from + spread / 2 - length / 2 : from - length * 0.1);
  }
  function drawOverview(inPack) {
    const width = overviewSvg.node().clientWidth;
    if (!width) return;
    const length = windowLength(), top = 5, bottom = 41;
    overviewX = d3.scaleLinear(bounds, [2, width - 2]);
    overviewSvg.attr('height', 62).selectAll('*').remove();
    overviewSvg.append('g').selectAll('line').data(times).join('line')
      .attr('class', (t, i) => 'tick-mark' + (inPack.has(i) ? ' in-pack' : ''))
      .attr('x1', t => overviewX(t)).attr('x2', t => overviewX(t)).attr('y1', top + 6).attr('y2', bottom - 6);
    overviewSvg.append('rect').attr('class', 'window').attr('rx', 4)
      .attr('x', overviewX(windowStart)).attr('width', overviewX(windowStart + length) - overviewX(windowStart))
      .attr('y', top).attr('height', bottom - top);
    overviewSvg.append('g').selectAll('text').data(d3.range(7500, bounds[1], 600)).join('text')
      .attr('x', t => overviewX(t)).attr('y', 57).attr('text-anchor', 'middle').text(clock);
    overviewSvg.attr('aria-valuemin', bounds[0]).attr('aria-valuemax', bounds[1] - length).attr('aria-valuenow', windowStart)
      .attr('aria-valuetext', clock(windowStart) + ' to ' + clock(windowStart + length));
  }
  function drawRunners(packs, current, inPack, eps) {
    const width = runnersSvg.node().clientWidth;
    if (!width) return;
    const length = windowLength(), windowEnd = windowStart + length;
    const middle = 78, axisY = 122, radius = 5;
    runnersX = d3.scaleLinear([windowStart, windowEnd], [12, width - 12]);
    const x = runnersX, scale = (width - 24) / length;
    /* Nudge runners up or down when their dots would overlap. The lanes are worked out
       for the whole field, so a dot never changes lane while the window slides. */
    const lanes = [0, -11, 11, -22, 22], placed = [];
    times.forEach((t, i) => {
      const near = placed.filter(d => (t - d.t) * scale < 11);
      const lane = lanes.find(l => !near.some(d => d.lane === l));
      placed.push({ i: i, t: t, lane: lane === undefined ? 0 : lane });
    });
    const dots = placed.filter(d => d.t >= windowStart && d.t <= windowEnd);
    const visible = packs.filter(p => times[p.end] >= windowStart && times[p.start] <= windowEnd);
    runnersSvg.attr('height', 164).selectAll('*').remove();
    const ticks = d3.range(Math.ceil(windowStart / 30) * 30, windowEnd + 1, 30);
    runnersSvg.append('g').selectAll('line').data(ticks).join('line')
      .attr('x1', t => x(t)).attr('x2', t => x(t)).attr('y1', 34).attr('y2', axisY).attr('stroke', 'var(--bs-border-color)');
    runnersSvg.append('g').selectAll('text').data(ticks.filter(t => x(t) > 24 && x(t) < width - 24)).join('text')
      .attr('x', t => x(t)).attr('y', axisY + 16).attr('text-anchor', 'middle').text(clock);
    runnersSvg.append('text').attr('x', width / 2).attr('y', axisY + 36).attr('text-anchor', 'middle').text('Race time when passing this point (h:min:sec)');
    runnersSvg.append('line').attr('x1', 0).attr('x2', width).attr('y1', axisY).attr('y2', axisY).attr('stroke', 'var(--bs-border-color)');
    /* Ruler: the allowed gap, drawn to the same scale as the runners. */
    const ruler = eps * scale;
    [[12, 12 + ruler, 18, 18], [12, 12, 13, 23], [12 + ruler, 12 + ruler, 13, 23]].forEach(l => {
      runnersSvg.append('line').attr('class', 'ruler').attr('x1', l[0]).attr('x2', l[1]).attr('y1', l[2]).attr('y2', l[3]);
    });
    runnersSvg.append('text').attr('class', 'value').attr('x', 20 + ruler).attr('y', 18).attr('dy', '.35em').text('Allowed gap');
    runnersSvg.append('g').selectAll('rect').data(visible).join('rect')
      .attr('class', p => 'band' + (p === current ? ' selected' : ''))
      .attr('x', p => Math.max(0, x(times[p.start]) - 10))
      .attr('width', p => Math.min(width, x(times[p.end]) + 10) - Math.max(0, x(times[p.start]) - 10))
      .attr('y', middle - 34).attr('height', 68).attr('rx', 8);
    runnersSvg.append('g').selectAll('circle').data(dots).join('circle')
      .attr('class', d => 'dot' + (inPack.has(d.i) ? ' in-pack' : '') + (d.i === selected ? ' selected' : ''))
      .attr('cx', d => x(d.t)).attr('cy', d => middle + d.lane).attr('r', radius);
    out('window').innerHTML = '<strong>' + clock(windowStart) + ' to ' + clock(windowEnd) + '</strong>: ' + plural(dots.length, 'runner') + ' passed';
    runnersSvg.on('click', event => {
      if (!dots.length) return;
      const [mx, my] = d3.pointer(event);
      selected = d3.least(dots, d => Math.hypot(x(d.t) - mx, middle + d.lane - my)).i;
      render();
    });
  }
  function drawCurve(eps, minPoints) {
    const width = curveSvg.node().clientWidth;
    if (!width) return;
    const height = 150, left = 28, right = 12, top = 22, bottom = 34;
    const points = d3.range(1, maxGap + 1).map(g => ({ gap: g, count: findPacks(g, minPoints).length }));
    const now = points[eps - 1];
    curveX = d3.scaleLinear([1, maxGap], [left, width - right]);
    const y = d3.scaleLinear([0, d3.max(points, p => p.count)], [height - bottom, top]).nice(3);
    curveSvg.attr('height', height).selectAll('*').remove();
    const ticks = curveSvg.selectAll('g').data(y.ticks(3).filter(Number.isInteger)).join('g').attr('transform', v => 'translate(0,' + y(v) + ')');
    ticks.append('line').attr('x1', left).attr('x2', width - right).attr('stroke', 'var(--bs-border-color)');
    ticks.append('text').attr('x', left - 6).attr('dy', '.35em').attr('text-anchor', 'end').text(v => v);
    [1, 10, 20, 30, 40, 50, 60].forEach(g => {
      curveSvg.append('text').attr('x', curveX(g)).attr('y', height - bottom + 16).attr('text-anchor', 'middle').text(g);
    });
    curveSvg.append('text').attr('x', (left + width - right) / 2).attr('y', height - 3).attr('text-anchor', 'middle').text('Largest gap, in seconds');
    curveSvg.append('path').datum(points).attr('fill', 'none').attr('stroke', 'var(--widget-1)').attr('stroke-width', 2)
      .attr('d', d3.line(p => curveX(p.gap), p => y(p.count)));
    curveSvg.append('circle').attr('cx', curveX(eps)).attr('cy', y(now.count)).attr('r', 6)
      .attr('fill', 'var(--widget-1)').attr('stroke', 'var(--bs-card-bg, var(--bs-body-bg))').attr('stroke-width', 2);
    const anchor = eps < 8 ? 'start' : eps > 52 ? 'end' : 'middle';
    curveSvg.append('text').attr('class', 'value').attr('x', curveX(eps) + (anchor === 'start' ? 10 : 0)).attr('y', y(now.count) + (anchor === 'start' ? 16 : -11))
      .attr('text-anchor', anchor).text(plural(now.count, 'pack'));
  }
  function render() {
    const eps = +epsInput.value, minPoints = +minInput.value;
    const packs = findPacks(eps, minPoints);
    const biggest = d3.greatest(packs, p => p.size);
    const current = selected === null ? biggest : packs.find(p => p.start <= selected && selected <= p.end);
    out('eps').textContent = plural(eps, 'second');
    out('min').textContent = minPoints;
    out('summary').innerHTML = '<strong>' + plural(packs.length, 'pack') + '</strong>, holding <strong>' + d3.sum(packs, p => p.size) + '</strong> of ' + times.length + ' runners.';
    if (current) {
      const spread = times[current.end] - times[current.start];
      out('detail').textContent = (selected === null ? 'Largest pack: ' : 'Selected pack: ') + plural(current.size, 'runner') + ', ' + clock(times[current.start]) + ' to ' + clock(times[current.end]) + '. Spread: ' + (spread < 60 ? plural(spread, 'second') : Math.floor(spread / 60) + ' min ' + spread % 60 + ' s') + '.';
    } else if (selected !== null) {
      const gaps = [times[selected] - times[selected - 1], times[selected + 1] - times[selected]].filter(Number.isFinite);
      out('detail').textContent = 'The runner at ' + clock(times[selected]) + ' is not in a pack. The nearest runner is ' + plural(d3.min(gaps), 'second') + ' away.';
    } else {
      out('detail').textContent = 'No packs with these settings.';
    }
    root.querySelectorAll('[data-action]').forEach(b => { b.disabled = !packs.length; });
    const inPack = new Set(packs.flatMap(p => d3.range(p.start, p.end + 1)));
    if (windowStart === null) showPack(biggest); else moveWindow(windowStart);
    drawOverview(inPack);
    drawRunners(packs, current, inPack, eps);
    drawCurve(eps, minPoints);
  }
  epsInput.addEventListener('input', render);
  minInput.addEventListener('input', render);
  root.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => {
    const packs = findPacks(+epsInput.value, +minInput.value);
    const step = button.dataset.action === 'next' ? 1 : -1;
    const from = selected === null ? (step > 0 ? -1 : times.length) : selected;
    const next = step > 0 ? packs.find(p => p.start > from) || packs[0] : packs.filter(p => p.end < from).pop() || packs[packs.length - 1];
    selected = next.start;
    showPack(next);
    render();
  }));
  let grab = 0;
  overviewSvg.call(d3.drag().container(function () { return this; })
    .on('start', event => {
      const t = overviewX.invert(event.x), length = windowLength();
      const inside = t >= windowStart && t <= windowStart + length;
      grab = inside ? t - windowStart : length / 2;
      moveWindow(t - grab);
      render();
    })
    .on('drag', event => { moveWindow(overviewX.invert(event.x) - grab); render(); }));
  overviewSvg.on('keydown', event => {
    const length = windowLength();
    const change = { ArrowLeft: -10, ArrowDown: -10, ArrowRight: 10, ArrowUp: 10, PageDown: -length, PageUp: length, Home: -1e6, End: 1e6 }[event.key];
    if (!change) return;
    event.preventDefault();
    moveWindow(windowStart + change);
    render();
  });
  runnersSvg.call(d3.drag().container(function () { return this; }).clickDistance(4)
    .on('start', event => { grab = runnersX.invert(event.x); })
    .on('drag', event => { moveWindow(windowStart + grab - runnersX.invert(event.x)); render(); }));
  curveSvg.style('touch-action', 'pan-y').call(d3.drag().container(function () { return this; }).on('start drag', event => {
    if (!curveX) return;
    epsInput.value = Math.round(curveX.invert(event.x));
    render();
  }));
  new ResizeObserver(render).observe(root);
  render();
});
</script>
{% endraw %}
{% include components/widget-end.html %}

This logic can also be expanded to identify clusters/packs based on known factors, such as pacers, rabbits, competitor affiliations, or social networks to define more specific clusters within the race.  Some aspects of the logic in latter steps would potentially needed to be updated to allow for competitors to potentially be members of multiple clusters at each split.

After identifying the clusters at each split distance throughout the race, we need to find which clusters persist over sequential splits. The same convoy and moving-cluster ideas applied to GPS trajectories are in [Trajectory Analysis]({% link blog/_posts/2020-12-23-trajectory-analysis.md %}#convoys).  There are many valid approaches to this, all of which are based on density-based clustering.  We can identify clusters using the convoy approach from <a href="https://arxiv.org/abs/1002.0963">Discovery of Convoys in Trajectory Databases</a> or moving clusters, and/or using the moving cluster approach from <a href="https://link.springer.com/chapter/10.1007/11535331_21">On Discovering Moving Clusters in Spatio-temporal Data</a>.

Today, how to do this using the moving cluster approach.  The moving cluster approach works step-wise through the splits, if two clusters' similarity exceeds a given threshold, then the two clusters in each split are considered the same group.  In this case, we will measure similarity using the <a href="https://en.wikipedia.org/wiki/Jaccard_index">Jaccard coefficient</a>, specifically as the proportion of competitors that are members of both clusters.  The code below show exactly how this is computed

{% highlight python %}{% raw %}def jaccard(cluster1, cluster2):
    """
    Computes the Jaccard coefficient for items between two sets, based on the numbers that are within both sets

    Args:
        cluster1(set): The bib numbers of competitors in a given cluster
        cluster2 (set):  The bib numbers of competitors in another given cluster

    Returns:
        float: A 0 >=  number <= 1 representing the similarity between the clusters
    """
    intersection = cluster1 & cluster2
    intersection_count = float(len(intersection))

    union = cluster1 | cluster2
    union_count = float(len(union))
    return intersection_count / union_count

cluster_ids = dict()
isplit_clusters = [
    {
        'cluster #1': set(1, 5, 14, 45),
        'cluster #2': set(2, 3, 4, 6, 9),
        'cluster #3': set(5, 7, 8, 10, 11),
        'cluster #4': set(12, 13, 15, 17),
        ...
    },
    {
        'cluster #45': set(1, 5, 14, 2),
        'cluster #46': set(2, 4, 7, 8),
        'cluster #47': set(3, 6, 11, 13),
        'cluster #48': set(9, 12, 13, 15, 17),
        ...
    },
    ...
]
integrity_threshold = 0.5
for index, split_cluster_data in enumerate(split_clusters[1:]):
    previous_split_cluster_data = split_clusters[index - 1]
    for cluster_id in split_cluster_data:
        cluster = split_cluster_data[cluster_id]

        for other_cluster_id in previous_split_cluster_data:
            other_cluster = previous_split_cluster_data[other_cluster_id]

            similarity = jaccard(cluster, other_cluster)
            if similarity >= integrity_threshold:
                # remove cluster id from current split_cluster_data
                split_cluster_data.pop(cluster_id, None)
                # assign that cluster the id from the previous cluster
                split_cluster_data[other_cluster_id] = cluster
                #  move onto the next cluster in the current split_cluster_data
                break

print(split_clusters){% endraw %}{% endhighlight %}

The above code attempts to find a similar cluster from the previous split distance, and if one is found that exceeds the threshold, it assigns it the ID of that cluster from the previous split.  If one is not found, the cluster keeps a unique ID that will be processed in the next iteration.  As with the initial clustering step, this logic can be further expanded upon with additional rules to look at clusters from further back in the race, or to account for predefined packs based on affiliations, social networks, etc.  These rules can be used to more aggressively identify clusters over time and membership changes and gain further information into the cluster/pack changes throughout a race.

{% include components/widget.html name='pack-identity' title='Is it still the same pack?' %}
{% raw %}
<style>
#widget-pack-identity svg text { fill: var(--bs-body-color); font-size: 12px; }
#widget-pack-identity svg .title { font-weight: 600; font-size: 13px; }
#widget-pack-identity svg .note { fill: var(--bs-secondary-color); }
#widget-pack-identity .chip text { fill: #fff; font-weight: 600; text-anchor: middle; pointer-events: none; }
#widget-pack-identity .chip.dark-ink text, [data-bs-theme="dark"] #widget-pack-identity .chip text { fill: var(--purple-5); }
#widget-pack-identity .chip.movable { cursor: grab; touch-action: none; }
#widget-pack-identity .chip:focus { outline: none; }
#widget-pack-identity .chip:focus-visible circle { stroke: var(--bs-body-color); stroke-width: 3; }
</style>
<p class="card-text">Drag runners between packs at the second split, or select one and use the up and down arrow keys. A pack keeps its identity while its Jaccard score stays at or above the threshold. These runners are made up, adapted from the example sets above.</p>
<div class="row g-3 align-items-end mb-3">
  <div class="col-sm-8">
    <label class="form-label mb-0" for="widget-pack-identity-threshold">Score needed to be the same pack (<code>integrity_threshold</code>): <strong data-out="threshold"></strong></label>
    <input class="form-range" type="range" id="widget-pack-identity-threshold" min="0.1" max="1" step="0.05" value="0.5">
  </div>
  <div class="col-sm-4 text-sm-end">
    <button type="button" class="btn btn-sm btn-outline-secondary" data-action="reset">Reset runners</button>
  </div>
</div>
<svg class="d-block w-100" role="group" aria-label="Pack members at the first split, linked to pack members at the second split"></svg>
<p class="mt-3 mb-0" data-out="summary" aria-live="polite"></p>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-pack-identity');
  const svg = d3.select(root.querySelector('svg'));
  const input = root.querySelector('#widget-pack-identity-threshold');
  const out = name => root.querySelector('[data-out="' + name + '"]');
  const COLORS = [1, 2, 3, 4].map(n => `var(--widget-${n})`);
  const minPoints = 3;
  const before = [[1, 5, 14, 45], [2, 3, 4, 6, 9], [7, 8, 10, 11], [12, 13, 15, 17]];
  /* The last list holds runners who are on their own. */
  const start = [[1, 2, 5, 14], [4, 7, 8], [3, 6, 11], [9, 12, 13, 15, 17], [10, 45]];
  const solo = start.length - 1;
  const names = before.map((_, i) => 'Pack ' + (i + 1));
  const origin = new Map(before.flatMap((pack, i) => pack.map(bib => [bib, i])));
  let after = start.map(pack => pack.slice());
  let zones = [];
  const layers = ['links', 'zones', 'chips'].reduce((all, name) => { all[name] = svg.append('g'); return all; }, {});
  function jaccard(a, b) {
    const shared = a.filter(bib => b.includes(bib)).length;
    return shared / (a.length + b.length - shared);
  }
  /* Highest score first, so two packs can never claim the same identity. */
  function matchPacks(threshold) {
    const pairs = [];
    before.forEach((a, i) => after.slice(0, solo).forEach((b, j) => {
      if (b.length >= minPoints) pairs.push({ from: i, to: j, score: jaccard(a, b) });
    }));
    const usedFrom = new Set(), matches = new Map();
    pairs.filter(p => p.score > 0 && p.score >= threshold - 1e-9).sort((p, q) => q.score - p.score).forEach(p => {
      if (usedFrom.has(p.from) || matches.has(p.to)) return;
      usedFrom.add(p.from);
      matches.set(p.to, p);
    });
    return { pairs: pairs, matches: matches };
  }
  function moveRunner(bib, zone) {
    if (zone < 0 || zone > solo || after[zone].includes(bib)) return;
    after = after.map(pack => pack.filter(b => b !== bib));
    after[zone].push(bib);
    after[zone].sort((a, b) => a - b);
    render();
  }
  function render() {
    const width = svg.node().clientWidth;
    if (!width) return;
    const threshold = +input.value;
    const { pairs, matches } = matchPacks(threshold);
    const colWidth = Math.min(230, Math.max(130, width * 0.38));
    const r = 13, step = 28, pad = 10;
    const perRow = Math.floor((colWidth - pad) / step);
    const layout = (packs, x, header, minHeight) => {
      let y = 26;
      return packs.map((bibs, i) => {
        const height = Math.max(minHeight, header + Math.ceil(bibs.length / perRow) * step + 6);
        const zone = { i: i, x: x, y: y, height: height, bibs: bibs, header: header };
        y += height + 12;
        return zone;
      });
    };
    const left = layout(before, 0, 28, 60);
    zones = layout(after, width - colWidth, 60, 92);
    const bottom = zone => zone.y + zone.height;
    const totalHeight = Math.max(bottom(zones[solo]), bottom(left[left.length - 1])) + 2;
    const slack = (totalHeight - 2 - bottom(left[left.length - 1])) / (left.length + 1);
    left.forEach((zone, i) => { zone.y += slack * (i + 0.5); });
    svg.attr('height', totalHeight);
    zones.forEach((zone, j) => {
      const match = matches.get(j);
      const best = d3.greatest(pairs.filter(p => p.to === j), p => p.score);
      zone.color = match ? COLORS[match.from] : 'var(--widget-gray)';
      if (j === solo) {
        zone.title = 'On their own';
        zone.notes = ['Not in any pack'];
      } else if (zone.bibs.length < minPoints) {
        zone.title = 'Too small';
        zone.notes = ['A pack needs ' + minPoints];
      } else if (match) {
        const kept = before[match.from].filter(b => zone.bibs.includes(b)).length;
        zone.title = names[match.from];
        zone.notes = ['Score ' + match.score.toFixed(2), (zone.bibs.length - kept ? '+' : '') + (zone.bibs.length - kept) + ' joined, ' + (before[match.from].length - kept ? '\u2212' : '') + (before[match.from].length - kept) + ' left'];
      } else {
        zone.title = 'New pack';
        zone.notes = best && best.score > 0 ? ['Closest: ' + names[best.from], 'Score ' + best.score.toFixed(2)] : ['No shared runners'];
      }
    });
    left.forEach(zone => {
      zone.color = COLORS[zone.i];
      zone.title = names[zone.i];
      zone.notes = [];
    });
    /* Links: thickness is the number of shared runners. */
    const links = before.flatMap((a, i) => after.slice(0, solo).map((b, j) => ({
      from: i, to: j, shared: a.filter(bib => b.includes(bib)).length, match: matches.has(j) && matches.get(j).from === i
    }))).filter(l => l.shared && after[l.to].length >= minPoints).sort((p, q) => p.match - q.match);
    const x0 = colWidth + 4, x1 = width - colWidth - 4, mid = (x0 + x1) / 2;
    layers.links.selectAll('path').data(links, l => l.from + '-' + l.to).join('path').order()
      .attr('fill', 'none').attr('stroke-linecap', 'butt')
      .attr('stroke', l => l.match ? COLORS[l.from] : 'var(--widget-gray)')
      .attr('stroke-opacity', l => l.match ? 0.75 : 0.28)
      .attr('stroke-width', l => l.shared * 3)
      .attr('d', l => {
        const ya = left[l.from].y + left[l.from].height / 2, yb = zones[l.to].y + zones[l.to].height / 2;
        return 'M' + x0 + ',' + ya + 'C' + mid + ',' + ya + ' ' + mid + ',' + yb + ' ' + x1 + ',' + yb;
      });
    const zoneGroups = layers.zones.selectAll('g').data(left.concat(zones)).join(enter => {
      const g = enter.append('g');
      g.append('rect').attr('class', 'box');
      g.append('rect').attr('class', 'edge');
      return g;
    }).attr('transform', z => 'translate(' + z.x + ',' + z.y + ')');
    zoneGroups.select('.box').attr('width', colWidth).attr('height', z => z.height).attr('rx', 6)
      .attr('fill', z => z.color).attr('fill-opacity', 0.1);
    zoneGroups.select('.edge').attr('width', 4).attr('height', z => z.height).attr('rx', 2)
      .attr('x', (z, i) => i < left.length ? colWidth - 4 : 0).attr('fill', z => z.color);
    zoneGroups.selectAll('text').data(z => [z.title].concat(z.notes)).join('text')
      .attr('class', (_, i) => i ? 'note' : 'title').attr('x', 12).attr('y', (_, i) => 18 + i * 16).text(t => t);
    layers.zones.selectAll('.column').data([{ x: 0, t: 'First split' }, { x: width - colWidth, t: 'Second split' }]).join('text')
      .attr('class', 'column title').attr('x', c => c.x).attr('y', 14).text(c => c.t);
    const place = (zone, side) => zone.bibs.map((bib, k) => ({
      key: side + bib, bib: bib, zone: zone.i, movable: side === 'b',
      x: zone.x + pad + r + (k % perRow) * step, y: zone.y + zone.header + r + Math.floor(k / perRow) * step
    }));
    const chips = left.flatMap(z => place(z, 'a')).concat(zones.flatMap(z => place(z, 'b')));
    const chipGroups = layers.chips.selectAll('g').data(chips, c => c.key).join(enter => {
      const g = enter.append('g');
      g.append('circle').attr('r', r);
      g.append('text').attr('dy', '.35em');
      g.filter(c => c.movable).attr('tabindex', 0).attr('role', 'button')
        .on('keydown', (event, c) => {
          const change = { ArrowUp: -1, ArrowDown: 1 }[event.key];
          if (!change) return;
          event.preventDefault();
          const chip = event.currentTarget;
          moveRunner(c.bib, c.zone + change);
          chip.focus();
        })
        .call(d3.drag()
          .on('start', function () { d3.select(this).raise(); })
          .on('drag', function (event, c) {
            c.x = event.x;
            c.y = event.y;
            d3.select(this).attr('transform', 'translate(' + c.x + ',' + c.y + ')');
          })
          .on('end', (event, c) => {
            const target = d3.least(zones, z => Math.max(z.y - event.y, event.y - z.y - z.height, 0));
            if (target.i === c.zone) render(); else moveRunner(c.bib, target.i);
          }));
      return g;
    })
      .attr('class', c => 'chip' + (c.movable ? ' movable' : '') + (origin.get(c.bib) > 0 ? ' dark-ink' : ''))
      .attr('transform', c => 'translate(' + c.x + ',' + c.y + ')');
    chipGroups.select('circle').attr('fill', c => COLORS[origin.get(c.bib)]);
    chipGroups.select('text').text(c => c.bib);
    chipGroups.filter(c => c.movable).attr('aria-label', c => 'Runner ' + c.bib + ', ' + (c.zone === solo ? 'on their own' : 'group ' + (c.zone + 1) + ', ' + zones[c.zone].title));
    const survived = new Set([...matches.values()].map(m => m.from));
    const list = keep => names.filter((_, i) => survived.has(i) === keep).join(', ') || 'none';
    out('threshold').textContent = threshold.toFixed(2);
    out('summary').innerHTML = '<strong>Still the same:</strong> ' + list(true) + '. <strong>No longer recognized:</strong> ' + list(false) + '.';
  }
  input.addEventListener('input', render);
  root.querySelector('[data-action="reset"]').addEventListener('click', () => {
    after = start.map(pack => pack.slice());
    render();
  });
  new ResizeObserver(render).observe(root);
  render();
});
</script>
{% endraw %}
{% include components/widget-end.html %}

{% include components/heading.html heading='Research/Development Opportunities' level=2 %}

There is still more progress to be made in terms of integrating pack behavior into the current model of competition.  The current approach for determining pack membership is a density-based clustering model which has a sharp cut-off, if a competitor is within a given distance of the rest of a pack, they are considered full members of that pack, if they are not, they have no membership of the pack.  But even if a competitor barely exceeds that distance, being in the same proximity of the pack can potentially affect their/the pack's behavior, and so I think that the models should be give nearby competitors a degree of pack membership.  Models which allow for degrees of membership to clusters are called <a href="https://en.wikipedia.org/wiki/Fuzzy_clustering">fuzzy clustering</a> algorithms.  In the context of a race, these methods allow for competitors to have partial membership to 0 or more packs.  For example, a competitor who is trailing a pack may also be close to a pack behind them,  so membership of each pack would be assigned to the competitor based on the distance from the competitor to each respective pack.  Allowing for members to have partial membership in a pack/cluster lets us quantity the strength of membership for a competitor for a variable number of packs/clusters at a single point in time and yields more information about the behavior of competitors in a race.

The key to determining the degree of membership of a competitor to a cluster/pack is through a <a href="https://en.wikipedia.org/wiki/Membership_function_(mathematics)">membership function</a> that reflects our intuition of membership to a function.  If we consider the competitors in the interior of a cluster/pack to have a higher membership than those near the edge of a cluster/pack, our function will tend to be triangular, trapezoidal, or Gaussian.  Or, if we consider membership to be based on the density of competitors around the athlete, the membership function will be shaped by the data itself.  I would recommend using the density-based approach to determining membership using <a href="https://link.springer.com/article/10.1007/s00500-016-2435-0">Fuzzy extensions of the DBSCAN clustering algorithm</a>.  If the fuzzy cluster/pack memberships need to be converted into crisp logic, we can use <a href="https://en.wikipedia.org/wiki/Defuzzification">defuzzification</a>

<figure class="col-12 col-md-8 col-lg-6 mx-auto">
    <img  class="lazy-load img-fluid d-block w-100"
    sizes="(min-width: 992px) 560px, (min-width: 768px) 66vw, 100vw"
    srcset="
    https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_300/triangular_wbaep0 300w, https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_500/triangular_wbaep0 500w, 
    https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_800/triangular_wbaep0 800w, 
    https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_1100/triangular_wbaep0 1100w" 
    src="https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto/triangular_wbaep0"
    alt="">
    <figcaption>
        A <b>triangular membership function</b> where \( x \) denotes the current position of a competitor, \( a \) denotes where cluster/pack membership starts, \( m \) denotes the peak of cluster /pack membership and \( c \) denotes where cluster/pack membership ends.  The mathematical formulas for calculating the degrees of membership below:
        $$
        \mu_A(x) = \begin{cases}
        0 &\text{if } x \leq a \\
        {x - a \over m - a} &\text{if } a< x \leq m \\
        {b - x \over b - m} &\text{if } m < x < b \\
        0 &\text{if } x\geq b
        \end{cases}
        $$
    </figcaption>
</figure>


<figure class="col-12 col-md-8 col-lg-6 mx-auto">
    <img  class="lazy-load img-fluid d-block w-100"
    sizes="(min-width: 992px) 560px, (min-width: 768px) 66vw, 100vw"
    srcset="
    https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_300/trapezoidal_kiylsh 300w, https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_500/trapezoidal_kiylsh 500w, 
    https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_800/trapezoidal_kiylsh 800w, 
    https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto,w_1100/trapezoidal_kiylsh 1100w" 
    src="https://res.cloudinary.com/ddf6a1kku/image/upload/c_scale,f_auto/trapezoidal_kiylsh"
    alt="">
    <figcaption>
        A <b>trapezoidal function</b> where \( x \) denotes the current position of a competitor, \( a \) denotes where the cluster/pack membership starts, \( b \) denotes the start of full membership, \( c \) denotes the end of full membership and \( d \) denotes where cluster/pack membership ends.  The mathematical formulas for calculating the degrees of membership below:
        $$
        \mu_A(x) = \begin{cases}
        0 &\text{if } (x < a) \text{ or } (x > d) \\
        {x - a \over b - a} &\text{if } a \leq x \leq b \\
        1 &\text{if } b \leq x \leq c \\
        {d - x \over d - c} &\text{if } c \leq x \leq d
        \end{cases}
        $$
    </figcaption>
</figure>

Here is a re-implementation of the `DBPack` algorithm that does this fuzzy clustering based on the density of the pack around competitors.

{% highlight python linenos %}{% raw %}class FuzzyBorderDBPack(object):
    """
    An implementation of DBPack for fuzzy membership to clusters are the front and
    and back of packs.  Runners in the middle of the pack will have complete membership of the
    pack.   This implementation assumes a trapezoidal membership function, meaning that pack membership decreases linearly.
    """
    OUTLIER = -1

    def __init__(self, min_epsilon, max_epsilon, min_points):
        self.min_epsilon = min_epsilon
        self.max_epsilon = max_epsilon
        self.min_points = min_points

    def __call__(self, X, cluster_assignments):
        pass

    def membership(self, distance):
        if distance <= self.min_epsilon:
            return 1.0
        elif distance > self.max_epsilon:
            return 0.0
        min_max_difference = self.max_epsilon - self.min_epsilon
        neighbor_difference = self.max_epsilon - distance
        return neighbor_difference / min_max_difference

    def _neighbors(self, max_index, X, eps):
        sample_count = len(X)
        output = set([max_index])
        current_point = X[max_index]

        for i in range(max_index - 1, 0, -1):
            neighbor = X[i]
            distance = abs(neighbor - current_point)
            if distance > eps:
                break
            output.add(i)

        for i in range(max_index, sample_count):
            neighbor = X[i]
            distance = abs(neighbor - current_point)
            if distance > eps:
                break
            output.add(i)
        return output

    def _expand_cluster(self, X, max_index, neighbors, clusters, cluster):
        sample_count = len(X)
        clusters[max_index][cluster] = 1.0

        for i in range(max_index + 1, sample_count):
            if i not in neighbors:
                break
            n_neighbors = self._neighbors(i, X, self.min_epsilon)
            if len(n_neighbors) < self.min_points:
                break
            neighbors = n_neighbors
            clusters[i][cluster] = 1.0
            max_index = i
        return max_index

    def _expand_border_backward(self, X, core_index, clusters, cluster):
        core_point = X[core_index]
        for i in range(core_index - 1, -1, -1):
            distance = abs(X[i] - core_point)
            if distance >= self.max_epsilon:
                break
            clusters[i][cluster] = self.membership(distance)

    def _expand_border_forward(self, X, last_core_index, clusters, cluster):
        sample_count = len(X)
        core_point = X[last_core_index]
        for i in range(last_core_index + 1, sample_count):
            distance = abs(X[i] - core_point)
            if distance >= self.max_epsilon:
                break
            clusters[i][cluster] = self.membership(distance)

    def fit_predict(self, X, y=None):
        cluster = 0
        max_index = 0
        sample_count = len(X)
        clusters = [dict() for _ in range(sample_count)]
        while max_index < sample_count:
            neighbors = self._neighbors(max_index, X, self.min_epsilon)
            if len(neighbors) >= min_points:
                self._expand_border_backward(X, max_index, clusters, cluster)
                max_index = self._expand_cluster(X, max_index, neighbors, clusters, cluster)
                self._expand_border_forward(X, max_index, clusters, cluster)
                cluster += 1
            else:
                clusters[max_index][self.OUTLIER] = 1.0
            max_index += 1
        return clusters{% endraw %}{% endhighlight %}

{% include components/widget.html name='fuzzy-membership' title='In, out, or somewhere in between' %}
{% raw %}
<style>
#widget-fuzzy-membership svg { cursor: ew-resize; touch-action: pan-y; }
#widget-fuzzy-membership svg text { fill: var(--bs-secondary-color); font-size: 12px; }
#widget-fuzzy-membership svg .name { fill: var(--bs-body-color); font-weight: 600; font-size: 13px; }
#widget-fuzzy-membership .swatch { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; }
#widget-fuzzy-membership td { width: 38%; font-variant-numeric: tabular-nums; }
/* The charts redraw during a drag, so touches must land on the svg itself. */
#widget-fuzzy-membership svg * { pointer-events: none; }
</style>
<p class="card-text">Drag the outlined runner between two made-up packs. The hard rule drops them all at once. Fuzzy membership fades with distance, and can count them in both packs.</p>
<svg class="d-block w-100" role="img" aria-label="Two packs of runners, the membership curve around each pack, and one movable runner"></svg>
<label class="form-label mb-0 mt-2" for="widget-fuzzy-membership-position">Runner's position: <strong data-out="position"></strong></label>
<input class="form-range" type="range" id="widget-fuzzy-membership-position" min="-8" max="22" step="0.1" value="6.4">
<div class="table-responsive">
  <table class="table table-sm align-middle mt-2">
    <thead><tr><th scope="col">Membership</th><th scope="col"><span class="swatch" style="background:var(--widget-1)"></span>Pack A</th><th scope="col"><span class="swatch" style="background:var(--widget-2)"></span>Pack B</th></tr></thead>
    <tbody>
      <tr><th scope="row">Hard rule</th><td data-out="hard0"></td><td data-out="hard1"></td></tr>
      <tr><th scope="row">Fuzzy</th><td data-out="fuzzy0"></td><td data-out="fuzzy1"></td></tr>
    </tbody>
  </table>
</div>
<div class="row g-3">
  <div class="col-sm-6">
    <label class="form-label mb-0" for="widget-fuzzy-membership-full">Full member within (<code>min_epsilon</code>): <strong data-out="full"></strong></label>
    <input class="form-range" type="range" id="widget-fuzzy-membership-full" min="1.5" max="3" step="0.5" value="2">
    <div class="form-text mt-0">The hard rule uses this gap too.</div>
  </div>
  <div class="col-sm-6">
    <label class="form-label mb-0" for="widget-fuzzy-membership-none">Not a member beyond (<code>max_epsilon</code>): <strong data-out="none"></strong></label>
    <input class="form-range" type="range" id="widget-fuzzy-membership-none" min="3.5" max="8" step="0.5" value="6">
  </div>
</div>
<script>
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('widget-fuzzy-membership');
  const svg = d3.select(root.querySelector('svg'));
  const position = root.querySelector('#widget-fuzzy-membership-position');
  const fullInput = root.querySelector('#widget-fuzzy-membership-full');
  const noneInput = root.querySelector('#widget-fuzzy-membership-none');
  const out = name => root.querySelector('[data-out="' + name + '"]');
  const minPoints = 3;
  const domain = [-8, 22];
  const packs = [[0, 0.7, 1.4, 2.1, 2.8], [10.8, 11.5, 12.2, 12.9, 13.6]];
  const colors = ['var(--widget-1)', 'var(--widget-2)'];
  const seconds = v => v + (v === 1 ? ' second' : ' seconds');
  let x = null;
  /* Hard rule, as in DBPack: neighbours no more than eps apart are one group. */
  function hardMembership(runner, eps) {
    const all = packs.flat().concat(runner).sort((p, q) => p - q);
    let group = [], found = [];
    all.forEach((t, i) => {
      if (i && t - all[i - 1] > eps + 1e-9) group = [];
      group.push(t);
      if (t === runner) found = group;
    });
    return packs.map(pack => found.length >= minPoints && pack.some(t => found.includes(t)));
  }
  /* Fuzzy rule, as in FuzzyBorderDBPack: runners with enough close neighbours are
     the core of the pack, and membership falls off with distance from the core. */
  function fuzzyMembership(runner, full, none) {
    return packs.map(pack => {
      const all = pack.concat(runner);
      const core = all.filter(t => all.filter(o => Math.abs(o - t) <= full + 1e-9).length >= minPoints);
      const distance = Math.max(d3.min(core) - runner, runner - d3.max(core), 0);
      if (distance <= full) return 1;
      return Math.max(0, (none - distance) / (none - full));
    });
  }
  function render() {
    const width = svg.node().clientWidth;
    if (!width) return;
    const runner = +position.value, full = +fullInput.value, none = +noneInput.value;
    const hard = hardMembership(runner, full), fuzzy = fuzzyMembership(runner, full, none);
    const left = 40, right = 12, top = 26, base = 146, track = 172, height = 226;
    x = d3.scaleLinear(domain, [left, width - right]);
    const y = d3.scaleLinear([0, 1], [base, top]);
    svg.attr('height', height).selectAll('*').remove();
    [0, 0.5, 1].forEach(v => {
      svg.append('line').attr('x1', left).attr('x2', width - right).attr('y1', y(v)).attr('y2', y(v)).attr('stroke', 'var(--bs-border-color)');
      svg.append('text').attr('x', left - 6).attr('y', y(v)).attr('dy', '.35em').attr('text-anchor', 'end').text(v * 100 + '%');
    });
    const samples = d3.range(domain[0], domain[1] + 0.01, 0.1).map(t => ({ t: t, m: fuzzyMembership(t, full, none) }));
    packs.forEach((pack, k) => {
      svg.append('path').attr('fill', colors[k]).attr('fill-opacity', 0.12)
        .attr('d', d3.area(s => x(s.t), base, s => y(s.m[k]))(samples));
      svg.append('path').attr('fill', 'none').attr('stroke', colors[k]).attr('stroke-width', 2)
        .attr('d', d3.line(s => x(s.t), s => y(s.m[k]))(samples.filter(s => s.m[k] > 0)));
      svg.append('text').attr('class', 'name').attr('x', x(d3.mean(pack))).attr('y', top - 9).attr('text-anchor', 'middle').text('Pack ' + 'AB'[k]);
      svg.append('g').selectAll('circle').data(pack).join('circle').attr('cx', t => x(t)).attr('cy', track).attr('r', 6)
        .attr('fill', colors[k]).attr('stroke', 'var(--bs-card-bg, var(--bs-body-bg))').attr('stroke-width', 1.5);
    });
    svg.append('line').attr('x1', x(runner)).attr('x2', x(runner)).attr('y1', top).attr('y2', track)
      .attr('stroke', 'var(--bs-body-color)').attr('stroke-width', 1.5);
    fuzzy.forEach((m, k) => {
      if (m > 0) svg.append('circle').attr('cx', x(runner)).attr('cy', y(m)).attr('r', 5).attr('fill', colors[k])
        .attr('stroke', 'var(--bs-card-bg, var(--bs-body-bg))').attr('stroke-width', 2);
    });
    svg.append('circle').attr('cx', x(runner)).attr('cy', track).attr('r', 10)
      .attr('fill', 'var(--bs-card-bg, var(--bs-body-bg))').attr('stroke', 'var(--bs-body-color)').attr('stroke-width', 3);
    [-5, 0, 5, 10, 15, 20].forEach(t => {
      svg.append('text').attr('x', x(t)).attr('y', track + 30).attr('text-anchor', 'middle').text(String(t).replace('-', '\u2212'));
    });
    svg.append('text').attr('x', (left + width - right) / 2).attr('y', height - 6).attr('text-anchor', 'middle').text('Seconds behind the leader of Pack A');
    const away = Math.abs(runner).toFixed(1) + ' seconds ' + (runner < 0 ? 'ahead of' : 'behind') + ' the leader of Pack A';
    out('position').textContent = away;
    position.setAttribute('aria-valuetext', away);
    out('full').textContent = seconds(full);
    out('none').textContent = seconds(none);
    hard.forEach((m, k) => { out('hard' + k).textContent = m ? 'In' : 'Out'; });
    fuzzy.forEach((m, k) => { out('fuzzy' + k).textContent = Math.round(m * 100) + '%'; });
  }
  [position, fullInput, noneInput].forEach(el => el.addEventListener('input', render));
  svg.call(d3.drag().container(function () { return this; }).on('start drag', event => {
    if (!x) return;
    position.value = Math.max(domain[0], Math.min(domain[1], x.invert(event.x)));
    render();
  }));
  new ResizeObserver(render).observe(root);
  render();
});
</script>
{% endraw %}
{% include components/widget-end.html %}

But if a competitor can have degrees of memberships to a pack, then shouldn't competitors be able to have degrees of a role?  Or, if they have membership in multiple packs/clusters, have degrees of a role in each?  Or have degrees of multiple roles in each?  One possible model would be to have the degree of the role correspond to the degree of membership to the pack.  For example, if a person leading the pack has created a small gap between themselves and the rest of the pack, they are still a leader of the pack but they may not have as much influence over the pace of the pack as they did before, because the rest of the pack may not think they are reachable.  But, that approach would only allow for competitors to have degrees of a single role in cases where they only have membership.

Another approach, which could allow for competitors to have multiple roles, would be to assign degrees of a role based on the relative distance towards having full membership of that role.  For example, if two competitors are at the front of the back, then both should be assigned a partial degree of the "Leader" role of the back, with the competitor in front having a higher degree of the role, and the person slightly behind having a lower degree of the Leader role, and a partial role as a Core member of the pack.  This also needs to be more fleshed out, as there are many scenarios that would need to be accounted for, such as


*  What if a pack/cluster has fewer members than it does roles?  Are the roles all assigned to the 2 members, or are some eliminated?  If so, which roles are considered, and to what degrees?
*  How does one calculate when each role can start to be partially applied to a competitor?  Or when a role should no longer be applied to a competitor?


I'm sure there are many other issues to be considered, or better ways of approaching this.

{% include components/heading.html heading='Application of Analysis' level=2 %}

The end goal of all competition analytics is to explain the outcome of competitions, identify potential flaws/improvements for future competitions, and to tell the story of the competition itself.  Identifying patterns in behavior could lead to explanations of past race outcomes and upgraded race strategies that maximize individual and/or pack efficiency.  Competition outcomes are tied to pack behaviors, but no model yet exists for accurate attribution of race outcomes.  The development of such an attribution model could lead to automated race analysis, which would identify beneficial/harmful behaviors/outcomes in competitions for athletes and coaches everywhere, regardless of level of expertise.

Pack analysis can be applied to most racing sports, such as running, swimming, cycling, cross-country skiing, speed-skating, rowing and boating/sailing. Giving coaches, athletes, and spectators perspective of the effects of pack behavior can rejuvenate innovation in strategic race analysis and behavior.  By adding information regarding pack membership and behavior coaches, athletes, and enthusiasts can gain new information on how they are affected by pack behavior in competition and the effect that packs had on past competitions.