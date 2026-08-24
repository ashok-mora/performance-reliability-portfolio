/**
 * M/M/c results used by the efficiency-frontier lab.
 *
 * Assumptions worth stating wherever these numbers are displayed:
 * Poisson arrivals, exponential service, one shared FIFO queue, no
 * abandonment, no retries, homogeneous servers, each server occupied by at
 * most one request at a time, and a stationary arrival rate. Real systems
 * violate all of these to some degree, so treat output as a bound and a
 * teaching model rather than a prediction.
 *
 * Two consequences that are easy to state wrongly:
 *
 * - These are steady-state results. Applying them to a finite burst gives a
 *   sustained-rate counterfactual ("what if this rate continued forever"),
 *   not a model of the burst. A transient model or simulation is required for
 *   that.
 * - Per-server utilization here is occupancy of the constrained server, which
 *   is not CPU utilization. An I/O-bound worker can be fully occupied at low
 *   CPU.
 */

export type MmcResult = {
  /** offered load in erlangs: lambda / mu */
  offered: number;
  /** per-server utilization */
  rho: number;
  /**
   * False when rho >= 1. In that regime the stationary response-time
   * distribution does not exist, so percentiles are undefined rather than
   * "infinite": a finite burst still produces a finite transient backlog that
   * drains once demand falls. Report "no steady state", not "unbounded
   * latency".
   */
  stable: boolean;
  /** Erlang C: probability an arrival has to wait at all */
  waitProbability: number;
  /** mean waiting time in queue, seconds */
  meanWait: number;
  /** mean response time (wait + service), seconds */
  meanResponse: number;
};

/** Erlang B by the numerically stable recurrence. */
function erlangB(servers: number, offered: number): number {
  let b = 1;
  for (let n = 1; n <= servers; n++) {
    b = (offered * b) / (n + offered * b);
  }
  return b;
}

export function mmc(
  arrivalRate: number,
  serviceTimeSeconds: number,
  servers: number,
): MmcResult {
  const mu = 1 / serviceTimeSeconds;
  const offered = arrivalRate / mu;
  const rho = offered / servers;

  if (rho >= 1) {
    return {
      offered,
      rho,
      stable: false,
      waitProbability: 1,
      meanWait: Infinity,
      meanResponse: Infinity,
    };
  }

  const b = erlangB(servers, offered);
  const waitProbability = b / (1 - rho * (1 - b));
  const drainRate = servers * mu - arrivalRate;
  const meanWait = waitProbability / drainRate;

  return {
    offered,
    rho,
    stable: true,
    waitProbability,
    meanWait,
    meanResponse: meanWait + serviceTimeSeconds,
  };
}

/**
 * Waiting time in M/M/c has an atom at zero plus an exponential tail:
 * P(W > t) = C * exp(-(c*mu - lambda) * t).
 */
export function waitPercentile(result: MmcResult, arrivalRate: number, serviceTimeSeconds: number, p: number) {
  if (!result.stable) return Infinity;
  const tailMass = 1 - p;
  if (result.waitProbability <= tailMass) return 0;
  const mu = 1 / serviceTimeSeconds;
  const drainRate = (result.offered / result.rho) * mu - arrivalRate;
  return Math.log(result.waitProbability / tailMass) / drainRate;
}

/**
 * Response-time percentile approximation: the requested wait percentile plus
 * the same percentile of exponential service. This is deliberately
 * conservative — the true convolution is smaller — so it is useful for
 * sizing decisions, not for reporting a modeled SLO as if measured.
 */
export function responsePercentileApprox(
  arrivalRate: number,
  serviceTimeSeconds: number,
  servers: number,
  p: number,
) {
  const result = mmc(arrivalRate, serviceTimeSeconds, servers);
  if (!result.stable) return { result, latency: Infinity };
  const wait = waitPercentile(result, arrivalRate, serviceTimeSeconds, p);
  const service = -Math.log(1 - p) * serviceTimeSeconds;
  return { result, latency: wait + service };
}

/** Spend per million requests, given price per server-hour. */
export function costPerMillionRequests(
  servers: number,
  pricePerServerHour: number,
  arrivalRate: number,
) {
  if (arrivalRate <= 0) return Infinity;
  const costPerSecond = (servers * pricePerServerHour) / 3600;
  return (costPerSecond / arrivalRate) * 1_000_000;
}

export function monthlyCost(servers: number, pricePerServerHour: number) {
  return servers * pricePerServerHour * 730;
}
