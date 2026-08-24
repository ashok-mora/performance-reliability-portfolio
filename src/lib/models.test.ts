import assert from "node:assert/strict";
import { test } from "node:test";
import {
  mmc,
  responsePercentile,
  responsePercentileApprox,
  responseSurvival,
} from "./queueing.ts";
import { capacityFromDemand } from "./capacity.ts";
import {
  expectedIntervalCorrection,
  simulateCoordinatedOmission,
} from "./coordinated-omission.ts";

test("M/M/1 p99 matches -ln(0.01)/(mu-lambda)", () => {
  const lambda = 0.5;
  const S = 1;
  const mu = 1 / S;
  const expected = -Math.log(0.01) / (mu - lambda);
  const { latency } = responsePercentile(lambda, S, 1, 0.99);
  assert.ok(Math.abs(latency - expected) < 1e-6, `${latency} vs ${expected}`);
});

test("M/M/1 survival is exponential", () => {
  const result = mmc(0.5, 1, 1);
  const t = 2;
  const expected = Math.exp(-(1 - 0.5) * t);
  const actual = responseSurvival(result, 0.5, 1, t);
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} vs ${expected}`);
});

test("heuristic approx is labeled separate from exact M/M/1", () => {
  const exact = responsePercentile(0.5, 1, 1, 0.99).latency;
  const approx = responsePercentileApprox(0.5, 1, 1, 0.99).latency;
  assert.ok(Number.isFinite(exact) && Number.isFinite(approx));
  assert.ok(Math.abs(exact - approx) > 1e-3);
});

test("capacity uses service demand not residence time", () => {
  const result = capacityFromDemand({
    arrivalRate: 100,
    serviceDemandSeconds: 0.05,
    instances: 10,
    slotsPerInstance: 2,
    targetUtilization: 0.7,
  });
  assert.equal(result.offeredConcurrency, 5);
  assert.equal(result.availableSlots, 20);
  assert.ok(result.utilization !== null);
  assert.equal(result.utilization!.toFixed(2), "0.25");
  assert.equal(result.requiredInstances, Math.ceil(5 / (0.7 * 2)));
  assert.equal(result.saturated, false);
});

test("capacity rejects impossible inputs", () => {
  const result = capacityFromDemand({
    arrivalRate: -1,
    serviceDemandSeconds: 0.05,
    instances: 1,
    slotsPerInstance: 1,
    targetUtilization: 0.7,
  });
  assert.ok(result.invalidReason);
  assert.equal(result.requiredInstances, null);
});

test("closed loop issues fewer requests than intended when slow", () => {
  const open = simulateCoordinatedOmission({
    durationSeconds: 2,
    intendedIntervalSeconds: 0.01,
    closedLoop: false,
    seed: 7,
    tailWeight: 0.2,
    tailLogMean: 4,
  });
  const closed = simulateCoordinatedOmission({
    durationSeconds: 2,
    intendedIntervalSeconds: 0.01,
    closedLoop: true,
    seed: 7,
    tailWeight: 0.2,
    tailLogMean: 4,
  });
  assert.equal(open.omitted, 0);
  assert.equal(open.issued, open.intendedArrivals);
  assert.ok(closed.issued < closed.intendedArrivals);
  assert.equal(closed.omitted, closed.intendedArrivals - closed.issued);
});

test("expected-interval correction adds missed slots", () => {
  const samples = [10, 250];
  const corrected = expectedIntervalCorrection(samples, 50);
  assert.equal(corrected.length, 1 + 5);
});

test("dropping samples above a threshold is not this model", () => {
  const result = simulateCoordinatedOmission({
    durationSeconds: 1,
    intendedIntervalSeconds: 0.02,
    closedLoop: true,
    seed: 3,
    tailWeight: 0.15,
    tailLogMean: 3.5,
  });
  assert.ok(result.uncorrected.every((x) => x > 0));
  assert.ok(result.corrected.length >= result.uncorrected.length);
});
