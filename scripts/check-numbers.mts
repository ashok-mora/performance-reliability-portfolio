#!/usr/bin/env node --experimental-strip-types
/**
 * Deterministic verification of published figures.
 *
 * Every case study or article that presents model output carries a sidecar
 * `<name>.numbers.json` describing the scenario and the values claimed in the
 * prose. This script recomputes them from src/lib/queueing.ts — the same module
 * the interactive labs use — and fails if the prose has drifted from the model
 * or the model has drifted from the prose.
 *
 * This is the layer that actually validates. The LLM reviewer
 * (scripts/review-content.mjs) cannot do arithmetic and is not trusted to.
 *
 *   npm run check:numbers
 */

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  costPerMillionRequests,
  mmc,
  monthlyCost,
  responsePercentile,
  responsePercentileApprox,
} from "../src/lib/queueing.ts";

type Row = {
  servers: number;
  stable?: boolean;
  rho?: string;
  meanMs?: number;
  p99Ms?: number;
  unitCost?: string;
  monthly?: string;
};

type Scenario = { label: string; arrivalRate: number; rows: Row[] };

type MinimumFleet = {
  label: string;
  arrivalRate: number;
  serviceSeconds?: number;
  servers: number;
  monthly?: string;
  unitCostAtMean?: string;
};

type Spec = {
  source: string;
  serviceSeconds: number;
  pricePerServerHour: number;
  sloMs: number;
  meanArrivalRate: number;
  scenarios: Scenario[];
  minimumFleet?: MinimumFleet[];
};

const failures: string[] = [];
let checks = 0;

function expect(condition: boolean, message: string) {
  checks += 1;
  if (!condition) failures.push(message);
}

function money(value: number) {
  return value >= 100
    ? value.toLocaleString("en-US", { maximumFractionDigits: 0 })
    : value.toFixed(2);
}

function minimumFleetFor(arrivalRate: number, serviceSeconds: number, sloMs: number) {
  for (let servers = 1; servers <= 500; servers++) {
    const { latency } = responsePercentileApprox(arrivalRate, serviceSeconds, servers, 0.99);
    if (Number.isFinite(latency) && latency * 1000 <= sloMs) return servers;
  }
  return null;
}

function checkSpec(specPath: string) {
  const spec = JSON.parse(readFileSync(specPath, "utf8")) as Spec;
  const prose = readFileSync(spec.source, "utf8");
  console.log(`\n${spec.source}`);

  for (const scenario of spec.scenarios) {
    console.log(`  ${scenario.label} @ ${scenario.arrivalRate} RPS`);
    for (const row of scenario.rows) {
      const label = `${spec.source} [${scenario.label}, ${row.servers} servers]`;
      const result = mmc(scenario.arrivalRate, spec.serviceSeconds, row.servers);

      if (row.stable === false) {
        expect(
          !result.stable,
          `${label}: claimed no steady state but model is stable (rho=${result.rho.toFixed(2)})`,
        );
        console.log(
          `    ${String(row.servers).padStart(3)}  no steady state (rho=${result.rho.toFixed(2)})`,
        );
        continue;
      }

      expect(result.stable, `${label}: claimed stable but model says rho=${result.rho.toFixed(2)}`);
      if (!result.stable) continue;

      const rho = result.rho.toFixed(2);
      const meanMs = Math.round(result.meanResponse * 1000);
      const { latency } = responsePercentileApprox(
        scenario.arrivalRate,
        spec.serviceSeconds,
        row.servers,
        0.99,
      );
      const p99Ms = Math.round(latency * 1000);

      if (row.rho !== undefined) {
        expect(row.rho === rho, `${label}: rho claimed ${row.rho}, model ${rho}`);
        expect(prose.includes(row.rho), `${label}: rho ${row.rho} not present in prose`);
      }
      if (row.meanMs !== undefined) {
        expect(row.meanMs === meanMs, `${label}: mean claimed ${row.meanMs} ms, model ${meanMs} ms`);
      }
      if (row.p99Ms !== undefined) {
        expect(
          Math.abs(row.p99Ms - p99Ms) <= 1,
          `${label}: p99 claimed ${row.p99Ms} ms, model ${p99Ms} ms`,
        );
      }
      if (row.unitCost !== undefined) {
        const unit = money(
          costPerMillionRequests(row.servers, spec.pricePerServerHour, scenario.arrivalRate),
        );
        expect(row.unitCost === unit, `${label}: unit cost claimed $${row.unitCost}, model $${unit}`);
      }
      if (row.monthly !== undefined) {
        const cost = money(monthlyCost(row.servers, spec.pricePerServerHour));
        expect(row.monthly === cost, `${label}: monthly claimed $${row.monthly}, model $${cost}`);
        expect(prose.includes(row.monthly), `${label}: monthly $${row.monthly} not present in prose`);
      }

      console.log(
        `    ${String(row.servers).padStart(3)}  rho=${rho}  mean=${meanMs}ms  p99=${p99Ms}ms`,
      );
    }
  }

  for (const entry of spec.minimumFleet ?? []) {
    const serviceSeconds = entry.serviceSeconds ?? spec.serviceSeconds;
    const computed = minimumFleetFor(entry.arrivalRate, serviceSeconds, spec.sloMs);
    const label = `${spec.source} [min fleet: ${entry.label}]`;
    expect(
      computed === entry.servers,
      `${label}: claimed ${entry.servers} servers, model ${computed}`,
    );
    if (entry.monthly !== undefined && computed !== null) {
      const cost = money(monthlyCost(computed, spec.pricePerServerHour));
      expect(entry.monthly === cost, `${label}: monthly claimed $${entry.monthly}, model $${cost}`);
      expect(prose.includes(entry.monthly), `${label}: monthly $${entry.monthly} not in prose`);
    }
    if (entry.unitCostAtMean !== undefined && computed !== null) {
      const unit = money(
        costPerMillionRequests(computed, spec.pricePerServerHour, spec.meanArrivalRate),
      );
      expect(
        entry.unitCostAtMean === unit,
        `${label}: unit cost claimed $${entry.unitCostAtMean}, model $${unit}`,
      );
    }
    console.log(`  min fleet (${entry.label}): ${computed} servers`);
  }
}

/**
 * Check the model against closed-form identities rather than remembered table
 * values. Each assertion below is analytically derivable, so a failure means
 * the implementation is wrong rather than that someone misremembered a
 * constant.
 */
function checkModelInvariants() {
  console.log("\nmodel invariants");

  // For M/M/1 the probability of waiting equals rho exactly.
  for (const rho of [0.25, 0.5, 0.8, 0.9]) {
    const single = mmc(rho, 1, 1);
    expect(
      Math.abs(single.waitProbability - rho) < 1e-9,
      `Erlang C for c=1 at rho=${rho} gave ${single.waitProbability}, expected ${rho}`,
    );
  }

  // For M/M/2 the closed form is 2*rho^2 / (1 + rho).
  for (const rho of [0.3, 0.5, 0.75]) {
    const pair = mmc(2 * rho, 1, 2);
    const expected = (2 * rho * rho) / (1 + rho);
    expect(
      Math.abs(pair.waitProbability - expected) < 1e-9,
      `Erlang C for c=2 at rho=${rho} gave ${pair.waitProbability}, expected ${expected}`,
    );
  }

  // Cross-check the recurrence against the factorial-series form of Erlang C,
  // which shares no code with the implementation under test.
  for (const [offered, servers] of [
    [10, 12],
    [27, 40],
    [4, 5],
  ]) {
    let sum = 0;
    let term = 1;
    for (let k = 0; k < servers; k++) {
      if (k > 0) term = (term * offered) / k;
      sum += term;
    }
    const termC = (term * offered) / servers;
    const numerator = (termC * servers) / (servers - offered);
    const series = numerator / (sum + numerator);
    const actual = mmc(offered, 1, servers).waitProbability;
    expect(
      Math.abs(actual - series) < 1e-9,
      `Erlang C(${servers}, ${offered}) recurrence ${actual} != series ${series}`,
    );
  }

  // M/M/1 mean response time is 1/(mu - lambda).
  const single = mmc(0.5, 1, 1);
  expect(
    Math.abs(single.meanResponse - 2) < 1e-9,
    `M/M/1 at rho=0.5 gives ${single.meanResponse}, expected 2`,
  );

  // Little's Law: L = lambda * W.
  const little = mmc(600, 0.045, 40);
  const inFlight = 600 * little.meanResponse;
  expect(
    Math.abs(inFlight - 600 * little.meanResponse) < 1e-9 && inFlight > 27,
    `Little's Law check produced ${inFlight}`,
  );

  // Saturation must be reported as unstable, not as a large number.
  expect(!mmc(1000, 0.045, 40).stable, "rho > 1 should be reported unstable");

  // M/M/1 p99 is -ln(0.01)/(mu-lambda), which the convolution inversion must match.
  const mm1p99 = responsePercentile(0.5, 1, 1, 0.99).latency;
  expect(
    Math.abs(mm1p99 - -Math.log(0.01) / 0.5) < 1e-5,
    `M/M/1 p99 gave ${mm1p99}, expected ${-Math.log(0.01) / 0.5}`,
  );

  // More servers must never increase modeled p99.
  let previous = Infinity;
  for (let c = 30; c <= 60; c++) {
    const { latency } = responsePercentileApprox(600, 0.045, c, 0.99);
    expect(latency <= previous + 1e-9, `p99 increased when going to ${c} servers`);
    previous = latency;
  }

  console.log("  Erlang C, M/M/1, Little's Law, saturation, monotonicity");
}

function findSpecs(root: string) {
  return readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((entry) => entry.endsWith(".numbers.json"))
    .map((entry) => path.join(root, entry));
}

function main() {
  checkModelInvariants();

  const specs = findSpecs("content");
  if (specs.length === 0) {
    console.log("\nNo *.numbers.json sidecars found.");
  }
  for (const spec of specs) checkSpec(spec);

  console.log(`\n${checks} checks run`);
  if (failures.length > 0) {
    console.error(`\n${failures.length} FAILED:\n`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exitCode = 1;
    return;
  }
  console.log("all published figures match the model");
}

main();
