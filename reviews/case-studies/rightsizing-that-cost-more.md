# Review: case-studies/rightsizing-that-cost-more

- reviewed: 2026-08-24T05:33:53.397Z
- model: gpt-5.6-sol
- source: `content/case-studies/rightsizing-that-cost-more.mdx`

> Advisory only. This reviewer cannot verify arithmetic (use
> `npm run check:numbers`) and does not know the author's real
> experience. Treat every point as a question to answer, not a fact.

---
## Verdict

**NEEDS REVISION** — The central model-based claim is useful, but the draft conflates steady-state M/M/c results with a finite burst, treats retry amplification as exogenous, and presents a synthetic scenario as though it were an observed incident.

## Thesis

The thesis is falsifiable within the stated model, but the current wording is internally false:

> “Between 60 workers and 40 workers the modeled p99 at mean demand is identical.”

The table reports 207 ms versus 208 ms. Say “effectively flat after millisecond rounding” or specify the tolerance under which the values are equivalent.

The broader claim is also unsupported:

> “That flat region is where bad capacity decisions get approved.”

The model demonstrates that mean-demand latency can be insensitive to a capacity reduction. It does not demonstrate how often this causes approvals or that the flat region caused a particular decision. This needs decision records or narrower wording such as: “That flat region can make a mean-demand comparison insufficient to reject a capacity reduction.”

A stronger technical thesis would distinguish the actual result:

> A capacity reduction can leave steady-state latency nearly unchanged at mean demand while making a finite peak burst violate a backlog or recovery-time objective.

That claim is testable with a transient model or arrival-rate load test. The current steady-state M/M/c model cannot establish the finite-burst outcome by itself.

## Technical objections

- The article applies a stationary M/M/c model to a nonstationary workload:

  > “The daily peak minute was 950 RPS, driven by a scheduled upstream job in bursts of roughly 90 seconds.”

  A 90-second scheduled burst is not a stationary Poisson arrival process. Treating 950 RPS as indefinitely sustained is a useful capacity bound, but it is not a model of the stated burst. This needs either:
  - explicit labeling as a sustained-rate counterfactual;
  - a transient queue model such as M(t)/M/c; or
  - a discrete-event simulation using the 90-second arrival profile.

- The overload conclusion is overstated:

  > “At 40 workers the service cannot absorb its own daily peak.”

  At 45 ms mean service time, 40 workers cannot serve 950 RPS at the same rate it arrives, but a finite burst may still be absorbed by queueing and drained afterward. Whether it violates an objective depends on burst duration, initial queue depth, queue capacity, deadlines, timeout behavior, and drain time. The defensible statement is: “During the burst, arrivals exceed nominal service capacity, so backlog grows until demand falls or requests are rejected.”

- “Unbounded” is wrong for the described finite interval:

  > “the queue does not settle at a higher latency — it grows for as long as the burst lasts.”

  The second clause is correct; the tables’ “unbounded” p99 is not. For \(\rho \ge 1\), the stationary M/M/c response-time distribution does not exist. A finite 90-second burst has a finite transient backlog unless feedback, retries, or continued arrivals prevent recovery. Label these cells “no steady-state distribution” rather than “unbounded.”

- The CPU observation is not reconciled with modeled worker utilization:

  > “Mean CPU over 30 days was 34%.”

  The model reports \(\rho=0.45\) at mean demand. CPU utilization and queueing-model server occupancy are not interchangeable, especially for a read-heavy service that may spend time waiting on I/O. This needs an explicit mapping among CPU time, wall-clock service time, worker occupancy, concurrency limits, and bottleneck resource. Otherwise the model does not actually explain the 34% CPU metric.

- The service model requires assumptions that are not stated in the body. Using \(c/45\text{ ms}\) as capacity assumes each worker serves at most one request at a time and that the 45 ms service time represents occupation of the constrained server. Async workers, connection pools, downstream limits, or internal parallelism would invalidate that interpretation.

- Retry amplification is modeled as an independent input when it is actually feedback:

  > “Treat a modest 20% amplification during the degraded window as effective demand of 1,140 RPS.”

  With a one-second timeout, amplification depends on the response-time distribution, timeout placement, cancellation behavior, retry delay, error rate, and whether timed-out work continues consuming capacity. The 60-worker row predicts a 222 ms p99 under the imposed 20% amplification, which raises an unanswered question: what causes 20% more attempts if responses remain well below the one-second timeout? A coupled retry/queue model is needed, or the 20% must be labeled as an externally imposed sensitivity case rather than a consequence of these latency results.

- Retried attempts are unlikely to remain Poisson. Timeout-driven retries are correlated with the same degraded interval and can synchronize without jitter. Feeding 1,140 RPS into the same M/M/c model suppresses the burstiness and feedback mechanism the section claims to demonstrate.

- Real overload behavior is omitted. Production systems commonly have bounded queues, deadline propagation, admission control, connection limits, load shedding, and request cancellation. Under those conditions, overload produces rejection, timeout, or lost-work rates rather than an infinite queue. The model needs to state that it assumes an infinite queue and no abandonment.

- This statement is too absolute:

  > “Utilization is set by the peak arrival process, not the 30-day mean.”

  Utilization is defined over a specified interval and resource. Capacity risk during a burst is determined by arrival rate, service demand, available capacity, burst duration, initial backlog, and recovery time. A short peak above capacity can be acceptable if the backlog and latency objectives permit it.

- This description is imprecise:

  > “the transition at ρ → 1 is abrupt rather than gradual.”

  In steady-state M/M/c, latency changes continuously for \(\rho<1\) but becomes increasingly steep and has no stationary limit at or above one. “Steep near saturation” is more accurate than “abrupt.”

- The figure does not match the analysis:

  > “Synthetic M/M/1 curve.”

  The article’s numerical argument is M/M/c with 40–60 servers. An M/M/1 curve does not demonstrate the pooling effect being claimed. Use the same M/M/c configuration or explicitly explain why the M/M/1 figure is only conceptual.

- The autoscaling recommendation contains a category error:

  > “Scale on queue depth or in-flight concurrency — a leading signal — rather than CPU.”

  Queue depth is a lagging indicator that demand has already exceeded available service. In-flight concurrency is a current-load indicator, not a prediction. They may be more directly related to saturation than CPU, but predictive scaling from the scheduled job or pre-provisioning is the actual leading mechanism here.

- Autoscaling is dismissed without enough system detail:

  > “Capacity arrived after the incident and was removed before the next one.”

  The stated five-minute reaction time is longer than the 90-second burst, but the outcome also depends on warm capacity, minimum replicas, stabilization windows, cooldown, scale-down policy, queue persistence, and whether scheduled scaling was possible. The M/M/c model does not establish this autoscaler behavior.

- The load-test guidance needs coordinated-omission protection:

  > “Validate the new sizing with an arrival-rate load test that replays the burst and includes the retrying client.”

  This should require an open-loop or independently scheduled arrival process, end-to-end latency measured from intended arrival time, and accounting for timeouts, rejected requests, and abandoned work. Otherwise a saturated generator may reduce offered load and underreport tail latency.

## Weak or unsupported claims

- The draft repeatedly narrates synthetic inputs as historical fact:

  > “A read-heavy service ran 60 workers.”  
  > “A cost review recommended 40 workers.”  
  > “Autoscaling did not rescue the reduced fleet either.”  
  > “Production Feedback is what eventually reported the truth, at the cost of a paging rotation.”

  These sentences imply an implemented change and observed incident, despite the disclaimer saying the figures are not measurements from any production system. This needs provenance explaining what “reconstructed” means, or the entire narrative must be written as a hypothetical scenario.

- The title has the same credibility problem:

  > “The Right-Sizing That Looked Free at the Mean and Went Unstable at the Peak”

  “Went unstable” implies an observed event. For a model-only article, use “Would Be Unstable Under Sustained Peak Load” or “Had No Steady-State Solution at Peak.”

- This speculative attribution is unnecessary:

  > “accidentally or by someone’s forgotten judgment”

  No evidence can distinguish those explanations. Remove it.

- This claim asserts concrete implementation history not covered by the synthetic-input disclaimer:

  > “one redundant serialization and an over-fetch”

  If those are synthetic mechanisms, label them as such. If reconstructed from evidence, state what evidence exists without exposing employer or customer details.

- The draft first says:

  > “the service has never paged”

  and closes with:

  > “at the cost of a paging rotation.”

  The implied timeline is not explicit and reads like an invented production outcome. Either document that this is a hypothetical post-change consequence or remove both incident-history claims.

- Causal language exceeds the model:

  > “it is exactly why mean-based right-sizing keeps getting approved.”

  The model shows a possible decision failure mode, not the frequency or cause of organizational approvals.

- This is not established by the model:

  > “The 34% mean CPU figure was measuring the cost of that insurance.”

  Low mean CPU could result from I/O waiting, uneven placement, request concurrency, throttling, or another bottleneck. The evidence supports only that mean CPU was insufficient to establish removable capacity.

- This is too categorical:

  > “Removing work per request first: it improves cost, latency, and stability at once.”

  It improves nominal service capacity if the removed work is on the constrained path. It does not automatically reduce billed cost without subsequent capacity reduction, and it may carry engineering or correctness risk.

- The 250 ms p99 objective appears without derivation:

  > “Min workers for 250 ms p99 at peak”

  Earlier, the service explicitly has no SLO. The table needs to identify 250 ms as a synthetic proposed objective and explain whether it applies to attempts, original requests, successful requests, or all requests including timeouts.

## Missing tradeoffs

- Sizing every fleet for a peak minute can waste substantial capacity. The draft needs to compare pre-provisioning against bounded queueing, admission control, scheduled scaling, workload smoothing, and moving the upstream job.

- A retry budget trades availability against load protection. Fewer retries may increase user-visible failures during transient independent faults. The budget also needs a scope: per request, client, tenant, service, or global token bucket.

- Queue-depth scaling can oscillate or react too late, while concurrency scaling can mistake slower dependencies for legitimate demand and add replicas that amplify downstream overload. Scaling policy must account for bottleneck location and downstream capacity.

- Removing seven milliseconds of work has engineering cost and regression risk. An over-fetch may support correctness, compatibility, or cache behavior; serialization changes can alter payload contracts. The savings model needs to include implementation and validation cost.

- Maintaining 60 workers may not protect the service if failures remove a zone or a fraction of replicas. Capacity planning needs explicit failure headroom, deployment headroom, and placement assumptions rather than only normal peak demand.

- M/M/c’s exponential service-time assumption can materially distort p99. Heavy-tailed downstream calls, correlated pauses, cache misses, and heterogeneous workers need sensitivity analysis or empirical service-time distributions.

- Pooling benefits require genuinely shared work. Sticky sessions, tenant partitioning, per-host connection limits, uneven load balancing, and hot keys reduce effective pooling.

- The cost model ignores retry attempts, autoscaling overlap, reserved or committed pricing, minimum billing units, and non-compute bottlenecks. “A third off the service’s compute line” is not necessarily a third off total service cost.

- Reporting only p99 can hide timeout and rejection rates. The objective should include goodput, deadline success, queue age, error rate, and recovery time after the burst.

## Numbers to verify deterministically

All figures are labeled synthetic or modeled, but they still need a reproducible script or lab permalink with fixed parameters.

- Verify every M/M/c utilization, mean-response, and p99 value in both 600 RPS and 950 RPS tables.
- Replace and verify every \(\rho \ge 1\) p99 cell as “no stationary distribution,” not a finite-burst result.
- Verify the 1,140 RPS table while clearly documenting that 20% is an imposed attempt-rate multiplier rather than derived retry behavior.
- Verify all monthly costs and cost-per-million figures, including assumed hours per month, constant replica count, mean request volume, and whether retries are included.
- Verify the minimum-worker counts for the 250 ms p99 target and publish the exact search rule, rounding behavior, service times, arrival rates, and Erlang C implementation.
- Verify the arithmetic behind:

  > “Capping retries bought 11 workers.”

  The table moves from 56 to 49 minimum workers, a difference of seven. Eleven appears to compare 60 provisioned workers with 49, which mixes provisioned capacity with model-derived minimum capacity. State the baseline explicitly.

- Verify:

  > “Removing 7 ms of work per request … bought 8 more.”

  The table supports 49 to 41 if all other assumptions remain fixed, but that dependency needs to be explicit.

- Verify that the 34% CPU observation is intentionally independent of the modeled 45% worker utilization. If there is no mapping, do not place them on the same implied utilization scale.

- Add a deterministic transient calculation for the 90-second burst: backlog growth, maximum queue age, drain time, timeout count, and behavior after demand returns to baseline.

## Suggested edits

1. Rewrite the thesis:

   > At 600 RPS, reducing this synthetic M/M/c fleet from 60 to 40 workers changes modeled p99 by about one millisecond after rounding. The same reduction leaves no stationary solution at a sustained 950 RPS, so a finite 90-second burst must be evaluated with a transient backlog model rather than mean-demand latency.

2. Replace historical narration with explicit scenario language:

   > Consider a synthetic read-heavy service with 60 single-concurrency workers and a 45 ms exponential service-time distribution. A hypothetical cost review proposes reducing it to 40 workers based on 34% mean CPU.

3. Reconcile CPU and worker occupancy:

   > The 34% CPU input is not the model’s \(\rho\). Here, \(\rho\) represents worker occupancy under the assumption that each worker serves one request at a time. CPU alone therefore cannot validate the modeled capacity reduction.

4. Replace “unbounded” in overload rows with:

   > No stationary M/M/c distribution; transient analysis required.

5. Rewrite the peak conclusion:

   > At 950 RPS, 40 workers provide less nominal service capacity than the arrival rate. During a 90-second burst, backlog therefore grows. Whether that causes timeouts or an SLO violation depends on the transient queue, deadlines, queue limits, and post-burst drain time.

6. Reframe retry amplification as a sensitivity case:

   > As a separate sensitivity case, impose a 20% increase in attempt rate during degradation, producing 1,140 attempts/s. This is not derived from the one-second timeout; a realistic result requires a coupled model of latency, deadlines, retry delays, cancellation, and jitter.

7. Remove:

   > “accidentally or by someone’s forgotten judgment”

   Replace it with:

   > The model is consistent with 60 workers providing peak and retry headroom, but it does not establish why that capacity was originally selected.

8. Replace the autoscaling claim:

   > With a three-minute evaluation window and approximately two additional minutes before new workers serve traffic, reactive scaling cannot add capacity during a 90-second burst. Scheduled pre-scaling could, because the upstream job is predictable.

9. Replace the scaling recommendation:

   > Use saturation-related signals such as queue age, queue depth, and concurrency for reactive scaling, but treat them as current or lagging signals. For a scheduled burst, use predictive or scheduled scaling and retain enough minimum capacity for startup delay.

10. Introduce the 250 ms threshold explicitly:

    > For the next table, assume a synthetic objective of p99 response time below 250 ms at the modeled peak. This is an illustrative target, not an SLO from the reconstructed service.

11. Correct the worker-savings comparison:

    > Relative to the original 60-worker fleet, the +5% amplification case requires 49 workers, a reduction of 11. Relative to the uncapped model-derived minimum of 56, the retry budget reduces required capacity by seven workers.

12. Strengthen the load-test requirement:

    > Validate sizing with an open-loop, arrival-rate-controlled test that reproduces the burst independently of response completion. Measure latency from intended arrival time, include the real retry policy, and report timeouts, rejections, abandoned work, goodput, maximum queue age, and recovery time to avoid coordinated omission.

13. Replace the M/M/1 graphic with an M/M/c curve using the article’s parameters, including the 40-, 45-, 50-, 52-, and 60-worker points.

14. Remove the final paging-rotation claim unless evidence exists. For a fully synthetic walkthrough, close with:

    > A mean-only review would not reveal this failure mode; transient modeling or production-like load testing would.
