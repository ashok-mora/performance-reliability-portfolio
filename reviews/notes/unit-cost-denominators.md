# Review: notes/unit-cost-denominators

- reviewed: 2026-08-24T05:37:02.323Z
- model: gpt-5.6-sol
- source: `content/notes/unit-cost-denominators.mdx`

> Advisory only. This reviewer cannot verify arithmetic (use
> `npm run check:numbers`) and does not know the author's real
> experience. Treat every point as a question to answer, not a fact.

---
## Verdict

**NEEDS REVISION** — The note has a useful distinction, but its central metric is underspecified, dimensionally confused in the retry corollary, and easier to game than the claim acknowledges.

## Thesis

The description claims that cost per SLO-compliant request is the only metric that “can be optimized honestly.” That is neither falsifiable as written nor defensible. Any ratio can be gamed by changing traffic admission, SLO eligibility, the SLO threshold, workload mix, or cost allocation.

A defensible thesis would be narrower:

> For a fixed workload, demand scope, and SLI definition, total attributable cost per good logical operation exposes retry amplification and failed or late work that cost per backend attempt can conceal.

That claim can be tested against alternative denominators and requires explicit definitions of:

- Logical operation versus execution attempt.
- Eligible demand versus admitted traffic.
- “Good event” under an SLI versus aggregate SLO compliance.
- Included costs and shared-cost allocation.
- Workload mix and measurement window.

## Technical objections

- **“Cost per SLO-compliant request”** misuses SLO terminology. Individual requests are normally classified as good or bad events according to an SLI; the SLO is the aggregate objective over a window. Use “cost per good logical operation” and specify the SLI criteria.

- **“count attempts in the numerator”** is dimensionally wrong. The numerator of a unit-cost metric must be cost, not an attempt count. All attempt-related cost should be included in the numerator; attempts should be a separate diagnostic:
  
  `total attributable cost / good logical operations`
  
  accompanied by:
  
  `execution attempts / logical operations`.

- The word **“request”** is ambiguous. If retries are counted as requests, the denominator can inflate and make cost per request appear lower. If requests mean logical client operations and total spend is already included, retries are not inherently invisible in the cost metric. The note needs separate identifiers and definitions for logical operations and attempts.

- **“Monthly spend grows with success”** is not generally true. Spend can grow because of idle capacity, inefficient code, price changes, or failure amplification. Success volume can also grow within existing headroom without increasing spend. This needs to be framed as a possible scaling behavior, not a causal rule.

- **“Cost per request improves while users suffer”** is possible but not automatic. The note needs the mechanism: for example, retries inflate an attempt-based denominator while latency and failure rates worsen for logical operations.

- **“Dollars per RPS of headroom”** is not a stable scalar without a workload and operating condition. Sustainable RPS depends on request mix, concurrency, service time, bottleneck utilization, downstream limits, latency objective, autoscaling lag, and fault state. The relevant metric is closer to incremental cost per unit of additional sustainable throughput under a specified load profile and SLO.

## Weak or unsupported claims

- **“only one of them can be optimized honestly”** is an unsupported absolute. Cost per good event can be improved dishonestly by loosening the SLI, excluding expensive traffic, rejecting work before it becomes eligible, or moving costs outside the accounting boundary.

- **“retries stop being invisible”** overstates what the ratio provides. Retry costs remain invisible if infrastructure costs are not attributed, retries occur downstream without propagated logical-operation identity, or telemetry samples away retry spans. This needs an explicit attribution and identity model.

- **“It is an insurance premium”** is metaphor rather than mechanism. Headroom also affects current queueing delay, overload risk, autoscaling response, failover capacity, and resilience to workload uncertainty. Some headroom is actively consumed by normal variance rather than reserved solely for exceptional events.

- **“it should be chosen rather than discovered”** is directionally reasonable but too generic. A technical note should say how it is chosen: workload envelope, failure scenario, scaling delay, latency objective, forecast error, and acceptable exhaustion probability.

- The `provenance: research` label is unsupported by citations, a model, or measurements. Either provide the research basis or use provenance that does not imply documented evidence.

## Missing tradeoffs

- Retries and hedged requests consume capacity but can increase the number of good logical operations. A metric that treats all duplicate work as waste could discourage resilience mechanisms whose benefit exceeds their cost.

- Excluding bad events from the denominator makes the metric sensitive to incident duration and traffic admission. It should be paired with good-event rate, bad-event rate, and demand served; otherwise a system can appear cheaper by serving less traffic.

- A single aggregate ratio hides workload mix. Cheap reads can mask increasingly expensive writes, tenants, regions, or model-inference classes.

- Full cost attribution is expensive and contentious for shared compute, caches, network, observability, control planes, and reserved commitments. The note needs an accounting boundary and allocation policy.

- More headroom raises cost but may lower queueing latency and failure probability. Less headroom can improve nominal utilization while increasing tail latency and overload risk.

- RPS is a poor capacity unit for heterogeneous work. Weighted operations, consumed service time, tokens, bytes, or bottleneck-specific demand may be more appropriate.

## Numbers to verify deterministically

- There are no empirical figures or arithmetic results to verify.
- The title says **“three denominators,”** but monthly spend is presented as a metric rather than an explicit denominator, and the note later introduces dollars per RPS of headroom as another ratio. The metric count and terminology need to be reconciled.
- The absolute count in **“only one”** needs removal or evidence; it is not established by the note.

## Suggested edits

- Replace the description with:

  > “Monthly spend, cost per execution attempt, and cost per good logical operation answer different questions. Under a fixed workload and SLI, the last exposes failed, late, and duplicated work that attempt-based unit cost can conceal.”

- Replace the opening with:

  > Monthly spend measures the size of the bill, not delivery efficiency. Cost per execution attempt can improve when retries inflate the denominator. For a fixed demand scope and workload mix, total attributable cost per good logical operation includes the cost of failed, late, and duplicated attempts while counting each successful user operation once.

- Replace the first corollary with:

  > Corollary: propagate a logical-operation identifier across retries. Include the cost of every execution attempt in total attributable cost, divide by logical operations that satisfy the SLI, and report attempts per logical operation separately.

- Replace the headroom paragraph with:

  > Capacity headroom should be priced separately as the incremental cost of additional sustainable load under a stated workload, latency objective, scaling policy, and failure scenario. RPS is suitable only when requests have sufficiently homogeneous resource demand; otherwise use a weighted workload or bottleneck-specific capacity unit.

- Add an anti-gaming constraint:

  > Report this metric alongside eligible demand, admitted demand, good-event rate, bad-event rate, and workload mix. Hold the SLI and accounting boundary constant across comparisons.

- Remove **“only one of them can be optimized honestly”** and **“retries stop being invisible.”** Replace both absolutes with precise claims about what the metric reveals under defined accounting and telemetry assumptions.
