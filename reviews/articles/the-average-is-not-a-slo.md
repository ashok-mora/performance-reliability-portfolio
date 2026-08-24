# Review: articles/the-average-is-not-a-slo

- reviewed: 2026-08-24T05:28:59.673Z
- model: gpt-5.6-sol
- source: `content/articles/the-average-is-not-a-slo.mdx`

> Advisory only. This reviewer cannot verify arithmetic (use
> `npm run check:numbers`) and does not know the author's real
> experience. Treat every point as a question to answer, not a fact.

---
## Verdict

**NEEDS REVISION** — The core argument is valid but familiar, and several claims overstate what percentiles, fan-out, saturation, and Little’s Law establish without specifying the workload model or causal evidence.

## Thesis

The thesis — **“User-visible latency is a tail statistic of a graph of queues”** — is too absolute.

- User-visible latency is a **distribution over end-to-end critical paths**, not necessarily a tail statistic. Different products care about medians, threshold exceedance rates, deadline misses, or abandonment curves.
- A request graph includes service time, network delay, serialization, synchronization, admission control, and queueing. Calling it only a “graph of queues” excludes important mechanisms.
- **“Managing the mean optimizes a quantity nobody feels”** is rhetorically strong but technically false. The mean can matter for aggregate resource demand, expected completion time, capacity models, and some user populations. The defensible claim is that the mean alone cannot represent tail-sensitive user objectives.
- **“the users you actually lose”** implies a causal relationship between latency and user loss. This needs abandonment, conversion, retention, or deadline-miss evidence. A latency distribution alone cannot establish that.
- The article currently presents established best practice rather than an original falsifiable claim. It needs a sharper proposition, such as: under a specified mixture or fan-out model, mean latency can decrease while the fraction of requests exceeding a product deadline increases.

## Technical objections

- **“Application latency is almost never a single Gaussian.”**  
  This is plausible but unsupported and not the key technical distinction. A single non-Gaussian distribution can also have severe tails, while a mixture need not. The relevant claim is that production latency often combines conditional paths and time-varying regimes, making the mean insufficient.

- **“The p99 is often owned by one component of the mixture.”**  
  “Owned” is undefined. Whether a component controls p99 depends on its mixture weight and conditional latency distribution. A path occurring in less than 1% of requests may not affect p99 at all, though it may affect p99.9 or deadline failures. This needs either conditional quantile analysis or a synthetic mixture example.

- **“If you only chart the mean, you can ‘improve’ it by making the hit path 1 ms faster while the miss path doubled.”**  
  That does not necessarily improve the mean. The result depends on path probabilities and baseline latencies. Label this as a constructed scenario and provide the weights and conditional distributions.

- **“the product is dominated by a rare expensive path.”**  
  This conflates system latency with product impact. A rare path dominates the product only if it crosses a meaningful deadline or has disproportionate business consequences. This needs a defined user outcome.

- **“the parent latency is the max of `k` samples.”**  
  This holds only for simultaneous fan-out, an all-results barrier, negligible coordination overhead, and identically defined child completion times. In general, parent latency is the critical-path completion time plus orchestration overhead. For independent identically distributed child latencies, the defensible result is:
  \[
  F_{\max}(t)=F(t)^k
  \]
  and the parent’s \(p\)-quantile corresponds to the child quantile \(F^{-1}(p^{1/k})\).

- **“Even healthy children produce a fat parent tail.”**  
  Taking a maximum worsens high-percentile latency but does not necessarily create a statistically fat-tailed distribution. Use “amplifies deadline-exceedance probability” or “moves parent quantiles upward,” not “fat tail,” unless tail class is formally analyzed.

- The independence assumption is too prominent without discussing its limits. Real fan-out often has correlated latency due to shared networks, synchronized GC, common dependencies, regional events, or common load. Positive correlation changes the independent-sample calculation and can produce worse incident behavior than the model predicts.

- **“Hedged requests, early termination, and bounded parallelism are responses to that math.”**  
  These mechanisms solve different problems:
  - Hedging can reduce order-statistic latency but increases load and may amplify overload.
  - Early termination requires partial-result or quorum semantics.
  - Bounded parallelism protects dependencies and limits concurrency, but can increase parent completion latency by adding local queueing.
  
  Presenting all three as straightforward responses to max-of-\(k\) math is too loose.

- **“`L = λW` relates averages in a stable system.”**  
  This needs the full operational conditions: a stable, long-run observed system; a consistently defined population boundary; and matching definitions of \(L\), effective throughput \(\lambda\), and time in system \(W\). With retries, use the arrival/throughput rate at the same boundary as the population being counted.

- **“It is indispensable for capacity bounding.”**  
  Little’s Law is an accounting identity, not by itself a capacity bound. Capacity requires service demand, bottleneck capacity, utilization, workload mix, and queueing assumptions. Little’s Law can infer concurrency or residence time but does not determine sustainable throughput alone.

- **“Users do not experience `W`.”**  
  Users experience individual response times whose arithmetic mean is \(W\) under the model. The intended point is that no individual request experiences “the mean” as an aggregate statistic and that the mean hides threshold violations.

- **“then they retry, which changes λ.”**  
  This is not universal and is underspecified. Retries increase offered arrival rate only when clients retry, and the amplification depends on timeout policy, retry limits, backoff, jitter, request duration, and whether the original attempt continues. In a closed-loop load generator, slow responses may instead reduce observed request rate, creating coordinated omission.

- **“saturation of the resource that owns the tail.”**  
  Saturation correlated with tail latency does not prove that the resource “owns” it. Tail latency may originate upstream, in a dependency, from queue admission, from lock contention, or from coordinated work. This needs causal evidence such as controlled load changes, queue-time instrumentation, service-demand measurements, or trace-linked exemplars.

- The reporting advice treats percentiles as directly composable. They are not: per-host or per-window p99 values cannot be averaged into a global p99. The article needs to require aggregation from mergeable histograms or raw events with consistent boundaries and bucket precision.

- A latency SLO is usually expressed as a proportion of eligible events meeting a threshold over a window, not merely as published p95/p99 values. Percentiles are useful diagnostics, but percentile-only SLOs can hide the number and duration of violations.

## Weak or unsupported claims

- **“A system can get ‘faster’ on average while getting worse for the users you actually lose.”**  
  The first half is demonstrable with a model; the second requires product-outcome evidence. Replace “users you actually lose” with “requests that exceed a product-defined deadline” unless user-loss data exists.

- **“Product metrics will not thank you.”**  
  This is causal and nontechnical. It needs evidence connecting conditional latency to a named product metric or should be removed.

- **“Application latency is almost never a single Gaussian.”**  
  This broad empirical claim needs a source or narrower wording.

- **“The p99 is often owned by one component.”**  
  This needs a mixture model or production evidence showing the component’s frequency and conditional distribution.

- **“waiting time is not a gentle slope.”**  
  For M/M/1, the shape depends on what is plotted, the units, and the utilization range. The figure and prose need to distinguish mean queueing time from mean response time and state the normalization.

- **“a breakdown of the tail exemplars (trace links)”**  
  Trace exemplars are examples, not a representative breakdown unless sampling preserves tail events and records sampling probabilities. Head sampling can systematically miss slow traces; tail sampling can distort prevalence estimates.

- **“the resource that owns the tail”** and **“the user-facing gate is fine”** require explicit SLI boundaries and causal attribution. “Fine” must mean meeting a stated threshold or error-budget objective.

## Missing tradeoffs

- High percentiles require enough eligible events. p99.9 is noisy or meaningless at low volume and is sensitive to histogram resolution, dropped telemetry, sampling, and window choice.
- Publishing four percentiles for every operation increases dashboard cardinality and can encourage percentile chasing without a user deadline.
- Histograms have bucket-boundary and aggregation tradeoffs. Heatmaps can reveal multimodality but do not replace a compliance SLI.
- Segmenting by cache hit/miss or request class improves diagnosis but can hide aggregate user impact if traffic weights are omitted. Conversely, only reporting the aggregate can hide a harmed minority cohort.
- Hedging consumes additional capacity, can worsen overload, and requires cancellation or idempotency semantics.
- Early termination can reduce latency by sacrificing completeness, consistency, quality, or recall.
- Bounded parallelism protects dependencies but introduces queueing and can increase single-request latency.
- Aggressive timeout and retry policies can generate retry storms, duplicate side effects, and wasted work from attempts that continue after the caller has timed out.
- Tail optimization can reduce throughput or increase cost through spare capacity, replication, isolation, precomputation, and overprovisioning.
- End-to-end percentiles identify that an SLO is failing but do not identify the mechanism. Traces also need queue-time, service-time, attempt, cancellation, and dependency annotations.
- A skeptical staff engineer will ask whether the rare slow path is eligible for the same SLO. Some operations have different semantics and deadlines and should be separate SLIs rather than forced into one distribution.
- Closed-loop testing can understate tail failures through coordinated omission. The article needs to distinguish offered load from completed throughput and require open-loop or omission-corrected measurements where appropriate.

## Numbers to verify deterministically

- The **“1 ms faster” / “miss path doubled”** example needs explicit path weights and baseline latencies, with the resulting mean and relevant quantile calculated by a deterministic test or script.
- The `LatencyHistogram` component needs its dataset, units, sample count, bucket boundaries, and generation method checked into the repository. Confirm that displayed quantiles are computed from the shown distribution.
- The `QueueingCurve` component needs deterministic verification of:
  - whether it plots queueing time or total response time;
  - the M/M/1 formula used;
  - service-rate normalization;
  - utilization domain and units;
  - treatment of the singularity as utilization approaches 1.
- Any fan-out example added should deterministically check \(F_{\max}(t)=F(t)^k\) under the stated IID model and clearly distinguish that model from correlated production behavior.
- The recommended p50/p95/p99/p99.9 set needs justification as editorial guidance, not presentation as a universal standard. Verify that each reporting window has enough eligible events for the claimed quantiles.

## Suggested edits

- Rewrite the thesis:
  > Mean latency is insufficient for a deadline-based latency objective. In mixture workloads and all-results fan-out, mean latency can fall while the fraction of user-visible requests exceeding a defined deadline rises.

- Replace:
  > User-visible latency is a tail statistic of a graph of queues.

  With:
  > User-visible latency is an end-to-end distribution over request critical paths, including queueing, service time, coordination, and dependency delay. Which part matters depends on the product deadline and SLI.

- Replace:
  > Managing the mean optimizes a quantity nobody feels.

  With:
  > The mean is useful for accounting and capacity analysis, but it does not reveal how many requests violate a user-relevant deadline.

- Replace:
  > Application latency is almost never a single Gaussian.

  With:
  > Application latency commonly combines conditional paths—such as cache hits, misses, retries, and lock waits—and may also change across load regimes. An aggregate mean hides both effects.

- Add a labeled synthetic mixture example with explicit weights and conditional latencies. Show a case where the mean decreases while the proportion above a defined deadline increases. Do not rely on “miss path doubled” without the calculation.

- Replace:
  > The p99 is often owned by one component of the mixture.

  With:
  > A component affects an aggregate percentile only when its frequency and conditional latency place enough observations beyond that percentile. Diagnose tails using both path frequency and conditional latency distributions.

- Rewrite the fan-out section:
  > For simultaneous IID fan-out to \(k\) children with an all-results barrier and negligible coordination overhead, \(F_{\text{parent}}(t)=F_{\text{child}}(t)^k\). This increases the probability that at least one child exceeds a deadline. Production dependencies are often correlated, so this formula is a baseline model rather than a prediction.

- Replace **“fat parent tail”** with **“higher parent quantiles and greater deadline-exceedance probability.”**

- Split the mitigation sentence:
  > Hedging can reduce latency at the cost of extra load. Early termination requires semantics that tolerate partial results. Bounded parallelism protects dependencies but may increase parent latency by queueing work locally.

- Rewrite the Little’s Law section:
  > For a stable observed population with consistent boundaries, Little’s Law relates average in-system concurrency \(L\), effective throughput \(\lambda\), and average residence time \(W\): \(L=\lambda W\). It is useful as a consistency check, but it does not describe the latency distribution or establish capacity by itself.

- Add:
  > Retries create a new attempt workload. Measure logical requests and physical attempts separately, including timeout, cancellation, backoff, and retry amplification. In closed-loop tests, slow responses can suppress offered load and hide latency through coordinated omission.

- Replace the reporting list with:
  - A deadline-based SLI: proportion of eligible user-visible operations completed within the threshold.
  - A mergeable histogram or heatmap with documented units, buckets, and population boundaries.
  - Quantiles supported by the event volume; do not average per-instance percentiles.
  - Conditional distributions by request class, cache outcome, dependency, and attempt number.
  - Trace exemplars with documented sampling behavior.
  - Queue depth, utilization, service demand, and dependency timing as diagnostic signals—not presumed causes.

- Replace:
  > saturation of the resource that owns the tail

  With:
  > saturation and queueing signals for resources plausibly associated with the tail, followed by evidence that distinguishes correlation from causation.

- End with a concrete decision rule:
  > Define the eligible user operation and deadline first. Use the SLO to measure deadline compliance, the histogram to characterize the distribution, and traces plus resource signals to identify mechanisms.
