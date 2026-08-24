/**
 * Coordinated-omission teaching model.
 *
 * Dropping samples above a threshold is not coordinated omission. Omission
 * happens when a load generator's issue loop is gated on completions, so
 * intended arrivals never start. The uncorrected histogram then contains only
 * the requests that were issued.
 *
 * Correction follows Gil Tene's expected-interval idea: a response of duration
 * R at intended interval I accounts for about R/I intended slots, so extra
 * copies of R are added for the missed intervals.
 */

export type CoordinatedOmissionInput = {
  durationSeconds: number;
  intendedIntervalSeconds: number;
  closedLoop: boolean;
  seed: number;
  tailWeight: number;
  tailLogMean: number;
};

export type CoordinatedOmissionResult = {
  intendedArrivals: number;
  issued: number;
  omitted: number;
  uncorrected: number[];
  corrected: number[];
  openLoop: number[];
};

function mulberry32(seed: number) {
  let s = seed | 0;
  return function next() {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lognormal(rand: () => number, mu: number, sigma: number) {
  const u1 = rand() || 1e-12;
  const u2 = rand() || 1e-12;
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return Math.exp(mu + sigma * z);
}

function drawLatencyMs(rand: () => number, tailWeight: number, tailLogMean: number) {
  const body = lognormal(rand, 2.2, 0.35);
  const tail = lognormal(rand, tailLogMean, 0.4);
  return rand() < tailWeight ? tail : body;
}

export function percentile(sorted: number[], p: number) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx]!;
}

export function summarize(samples: number[]) {
  const sorted = [...samples].sort((a, b) => a - b);
  const mean = sorted.length === 0 ? 0 : sorted.reduce((a, b) => a + b, 0) / sorted.length;
  return {
    n: sorted.length,
    mean,
    p50: percentile(sorted, 50),
    p95: percentile(sorted, 95),
    p99: percentile(sorted, 99),
    p999: percentile(sorted, 99.9),
    max: sorted[sorted.length - 1] ?? 0,
  };
}

export function expectedIntervalCorrection(samples: number[], intervalMs: number) {
  const corrected: number[] = [];
  for (const latency of samples) {
    const slots = Math.max(1, Math.round(latency / intervalMs));
    for (let i = 0; i < slots; i++) corrected.push(latency);
  }
  return corrected;
}

export function simulateCoordinatedOmission(
  input: CoordinatedOmissionInput,
): CoordinatedOmissionResult {
  const {
    durationSeconds,
    intendedIntervalSeconds,
    closedLoop,
    seed,
    tailWeight,
    tailLogMean,
  } = input;

  const intervalMs = intendedIntervalSeconds * 1000;
  const durationMs = durationSeconds * 1000;
  const intendedArrivals = Math.max(1, Math.floor(durationMs / intervalMs));
  const randOpen = mulberry32(seed || 1);
  const randClosed = mulberry32((seed || 1) ^ 0x9e3779b9);

  const openLoop: number[] = [];
  for (let i = 0; i < intendedArrivals; i++) {
    openLoop.push(drawLatencyMs(randOpen, tailWeight, tailLogMean));
  }

  if (!closedLoop) {
    return {
      intendedArrivals,
      issued: openLoop.length,
      omitted: 0,
      uncorrected: [...openLoop],
      corrected: [...openLoop],
      openLoop,
    };
  }

  const uncorrected: number[] = [];
  let now = 0;
  while (now < durationMs) {
    const latency = drawLatencyMs(randClosed, tailWeight, tailLogMean);
    uncorrected.push(latency);
    now += latency;
  }

  return {
    intendedArrivals,
    issued: uncorrected.length,
    omitted: Math.max(0, intendedArrivals - uncorrected.length),
    uncorrected,
    corrected: expectedIntervalCorrection(uncorrected, intervalMs),
    openLoop,
  };
}
