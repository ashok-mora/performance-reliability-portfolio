# Review: case-studies/cache-miss-capacity

- reviewed: 2026-08-24T05:31:31.477Z
- model: gpt-5.6-sol
- source: `content/case-studies/cache-miss-capacity.mdx`

> Advisory only. This reviewer cannot verify arithmetic (use
> `npm run check:numbers`) and does not know the author's real
> experience. Treat every point as a question to answer, not a fact.

---
## Verdict

**NEEDS REVISION** — The scenario is plausible, but the current draft reduces a cache-capacity failure to generic advice without a defensible workload model or a technically precise causal chain.

## Thesis

> “The lab tested the hit path. Production spent the incident on the miss path. Those are different machines.”

This is memorable but not yet an original, falsifiable technical claim. “Different machines” is metaphorical: the hardware may be identical, while the service-demand vector and downstream arrival rates differ.

A defensible thesis would make a testable prediction:

> A capacity result obtained at hit ratio \(h_\text{lab}\) does not bound production capacity at \(h_\text{prod}\) unless the test also models miss-path service demand and downstream fan-out. For one backing read per miss, the backing-store offered rate is approximately \(\lambda_\text{request}(1-h)\); additional fills, retries, or fan-out must be modeled separately.

The draft then needs synthetic telemetry showing that this model predicts saturation: request rate, hit ratio, backing-store request rate, service time, queue depth, and rejection or timeout rate.

As written, the central lesson—test cold-cache behavior and model the origin—is standard best practice rather than a novel case-study finding.

## Technical objections

1. **Namespace changes do not necessarily flatten popularity.**

   > “Popularity | tight Zipf | flattened by the namespace change”

   Renaming or versioning a namespace invalidates existing cache residency, but it does not by itself change the popularity distribution over logical keys. It creates a cold cache even if accesses remain Zipf-distributed.

   This needs a mechanism such as tenant-specific prefixes fragmenting formerly shared entries, a high-cardinality dimension being added to the key, or rollout versions splitting requests across parallel namespaces. Otherwise, separate these effects:

   - namespace change → cold residency;
   - key-schema change → larger active working set;
   - request-shape change → flatter popularity distribution.

2. **Keyspace cardinality is being conflated with active working-set cardinality.**

   > “Key cardinality | 10k hot keys | 8M+ with a new prefix”

   Eight million possible keys do not imply eight million keys are touched within the cache-retention interval. Cache effectiveness depends on reuse distance, request distribution, object sizes, eviction policy, TTL, and cache capacity—not total keyspace alone.

   This needs “unique keys accessed per defined interval,” working-set bytes, and reuse-distance or popularity assumptions.

3. **The backing-store arrival-rate statement is imprecise.**

   > “Offered load to the backing store became the real λ.”

   There is no single “real λ.” The edge has an external arrival rate, while the backing store has a derived offered rate. Under a simple one-read-per-miss model:

   \[
   \lambda_\text{store,offered}
   \approx
   \lambda_\text{edge}(1-h)f
   \]

   where \(h\) is hit ratio and \(f\) is miss-path fan-out. Retries, hedging, cache fills, coalescing, and admission control change this relationship. Accepted throughput can also differ from offered load once requests are rejected or time out.

4. **“Write-back” is probably the wrong caching term.**

   > “a remote read, a serialization tax, and a write-back”

   If a miss reads the backing store and inserts the result into the cache, that operation is normally a **cache fill** or **population write**. “Write-back cache” usually means writes are acknowledged from cache and persisted to the backing store later.

   Name the actual operation and which component receives it. If the cache fill itself is expensive, explain whether cost comes from serialization, network transfer, replication, eviction, or cache-server CPU.

5. **Aggregate CPU does not establish headroom.**

   > “CPU was 55%.”

   This does not support “headroom exists.” Aggregate CPU can hide a saturated core, worker pool, connection pool, lock, network link, storage queue, or downstream service. It also says nothing about service-time growth or queue stability.

   This needs CPU scope and aggregation, downstream utilization, queue depth, concurrency, service time, and the limiting resource.

6. **A single p95 does not characterize capacity.**

   > “held p95 at 35 ms”

   This needs the measurement interval, request population, endpoint mix, timeout policy, error rate, and higher-tail behavior. It also needs confirmation that the arrival-rate generator was open-loop or otherwise corrected for coordinated omission. A closed-loop test can reduce offered load as latency rises and conceal overload.

7. **“2× expected peak” is not meaningful without workload equivalence.**

   > “An arrival-rate test at 2× expected peak”

   Two times the request rate is not two times the relevant demand when hit ratio, object size, key distribution, miss fan-out, concurrency, or request mix differ. The draft’s own thesis depends on that distinction, but it does not quantify it.

8. **The edge service cannot simply be declared healthy.**

   > “The edge service was fine. The store’s queue was not.”

   The miss path allegedly adds serialization and cache fills, both of which can consume edge CPU, memory, connections, and worker concurrency. This statement needs evidence such as edge queueing, utilization, latency decomposition, timeout location, and distributed traces. Otherwise say that the synthetic model places the first saturated queue at the store.

9. **The utilization language is not technically coherent.**

   > “Do not treat cache as infinite ρ relief”

   A cache reduces some downstream service demand; it does not provide “infinite” utilization relief. For a simple \(m\)-server model, utilization is related to arrival rate and mean service demand, often approximated as \(\rho=\lambda E[S]/m\) under restrictive assumptions. A lower hit ratio increases origin demand and may move the bottleneck.

10. **An SLO burn alert is being confused with a capacity guardrail.**

    > “a miss-ratio SLO burn alert”

    Burn rate conventionally measures consumption of an error budget for a service-level objective. Cache miss ratio is usually an internal indicator, not itself a user-facing SLO. A miss-ratio threshold can be a deployment guardrail, or miss ratio can feed a modeled capacity-risk signal. If it is genuinely an SLI, define the objective and explain its relationship to user outcomes.

## Weak or unsupported claims

- > “After a configuration push, a key namespace changed. Hit ratio fell.”

  This causal sequence is plausible, but the synthetic scenario needs to state whether the namespace change is assumed to have caused cold residency or whether evidence established it. A defensible case would show deployment timing, cache-key samples, hit-ratio segmentation by namespace, and rollback or canary behavior.

- > “The report said ‘headroom exists.’”

  This is presented as reconstructed dialogue from an incident-like report. The provenance and disclaimer reduce credibility risk, which is strong, but the body should consistently call this a synthetic report rather than implying access to an actual undisclosed incident record.

- > “The store’s queue was not.”

  This needs queue depth, queue wait, service time, utilization, rejection rate, or timeout evidence. Latency alone cannot identify the saturated queue.

- > “This is Performance Engineering Lifecycle work”

  This reads as taxonomy rather than analysis. It does not explain the mechanism or add evidence.

- > “measurement still reported the old machine”

  The measurement did not necessarily report an “old machine”; the test exercised a different workload and state. The distinction matters because the failure is in workload representativeness, not necessarily measurement correctness.

- The draft does not address retry amplification. If store latency caused callers to retry, offered load could rise nonlinearly and become part of the saturation mechanism. If retries are absent by assumption, say so.

- The draft mentions a queue but provides no queueing argument. It needs at least a synthetic relationship among arrival rate, service capacity, utilization, and queue growth. Otherwise “queue” is just a narrative label.

## Missing tradeoffs

- Cold-cache tests can overload shared backing stores. They require isolated environments, bounded ramp rates, admission controls, or an explicit decision to test destructively.
- A completely cold namespace may be realistic for a key-version deployment but overly pessimistic for normal operation. The suite needs steady-state, partial-warm, and cold-start scenarios.
- Gating on miss ratio can block safe changes when the backing store has ample capacity, and can permit unsafe changes when misses have heterogeneous cost. A cost-weighted origin-demand guardrail may be more useful.
- Pre-seeding is not inherently invalid. It is appropriate when production has a reliable prewarming process and deploys do not invalidate cache identity. The problem is testing only that state.
- Budgeting the backing store for all misses may require expensive overprovisioning. Alternatives include stale serving, request coalescing, admission control, rate limiting, cache warming, key-version migration, and graceful degradation.
- Request coalescing or single-flight suppression reduces stampedes but can create hot locks, shared failure domains, and long waiter queues.
- Dual-reading old and new namespaces can soften migration but raises read load and complicates consistency.
- Longer TTLs improve hit ratio but increase staleness and invalidation complexity.
- Increasing cache capacity may not help when the issue is one-time cold residency, low reuse, oversized objects, or fragmented cache keys.
- Deploy gating is reactive if the alert fires only after production traffic shifts. A skeptical reviewer will ask for pre-deploy replay or canary validation and an automatic rollback policy.

## Numbers to verify deterministically

All figures are globally labeled synthetic and illustrative, so they do not require external sourcing. They still need deterministic consistency and precise definitions:

- **“2× expected peak”** — define the baseline rate, time window, endpoint mix, and whether this is offered or achieved throughput.
- **“p95 at 35 ms”** — define the population, sample window, successful/error inclusion, timeout handling, and percentile method.
- **“CPU was 55%”** — define component, host or fleet aggregation, core normalization, and averaging interval.
- **“10k hot keys”** — define the observation interval and whether this means resident keys, unique requested keys, or an estimated working set.
- **“8M+”** — replace the open-ended value with a defined modeled cardinality and distinguish total keyspace from active working set.
- **“20 minutes seeded”** — define whether this is warm-up duration, cache age, or traffic replay duration, and show what hit ratio or residency state it produced.
- Check that the modeled request rate, hit ratios, fan-out, backing-store rate, service demand, and stated saturation point are mutually consistent. No such calculation is currently present.

## Suggested edits

1. Replace the thesis with a falsifiable statement:

   > **Thesis:** A load test at production request rate does not establish production capacity when cache hit ratio and miss-path fan-out differ. In this synthetic model, reducing hit ratio raises backing-store offered load from \(\lambda(1-h_\text{lab})f\) to \(\lambda(1-h_\text{prod})f\), moving the first saturated queue from the edge tier to the backing store.

2. Clarify that the narrative is synthetic:

   > In this synthetic reconstruction, a deployment changes the cache-key namespace. Existing entries become unreachable, producing a cold namespace even though the logical-key popularity distribution initially remains unchanged.

3. Replace the workload table’s ambiguous dimensions:

   > | Dimension | Lab model | Incident model |  
   > | --- | --- | --- |  
   > | Active unique keys per hour | 10k | 8M |  
   > | Logical-key popularity | Zipf parameter \(s=\dots\) | unchanged / explicitly modeled value |  
   > | Cache residency | prewarmed | cold after key-version change |  
   > | Miss fan-out | one origin read plus one cache fill | same, or define differences |  
   > | Retry policy | none / defined policy | none / defined policy |

4. Replace “write-back” with the actual operation:

   > Each miss triggered one backing-store read, response deserialization, and a cache-fill write.

5. Replace the backing-store statement:

   > The edge request rate did not change, but the backing-store offered rate did. With one origin read per miss and no retries, it was approximately \(\lambda_\text{edge}(1-h)\). The model must add retry and fan-out terms when those behaviors are enabled.

6. Replace the unsupported queue claim with modeled evidence:

   > In the synthetic telemetry, backing-store queue wait rose while service time remained approximately stable, followed by timeout growth. Edge CPU and worker utilization remained below their modeled limits. That places the first saturated queue at the backing store rather than proving that the edge had unlimited headroom.

7. Rewrite the lab conclusion:

   > The test established capacity only for the prewarmed workload. Aggregate CPU of 55% and p95 of 35 ms did not establish miss-path or backing-store headroom.

8. Replace the miss-ratio SLO recommendation:

   > Gate cache-key changes on a canary guardrail that combines hit ratio with estimated backing-store demand, queue wait, and timeout rate. Use SLO burn rate only for the associated user-facing availability or latency objective.

9. Replace the utilization phrase:

   > Treat cache hit ratio as an input to downstream demand, not as fixed capacity relief. Recompute origin utilization and queueing risk for warm, partially warm, and cold states.

10. Add the omitted resilience mechanisms:

    > The model should explicitly state retry behavior and evaluate request coalescing, stale serving, admission control, bounded cache warming, and rollback of cache-key changes. These controls alter both offered load and failure amplification.
