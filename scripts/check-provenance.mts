#!/usr/bin/env node --experimental-strip-types
/**
 * Enforce honest labeling of where content comes from.
 *
 * Rules:
 * - every case study must declare `provenance`
 * - `provenance: firsthand` requires at least one `sources` entry pointing at
 *   an intake brief under context/ that exists and is marked
 *   `verified-by-author: true`
 * - a piece must not claim firsthand experience implicitly (first-person
 *   incident narration) while declaring reconstructed or research provenance
 *
 * This turns "never fabricate experience" from a guideline into a build step.
 *
 *   npm run check:provenance
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const CONTENT = "content";
const REQUIRE_PROVENANCE = new Set(["case-studies"]);
const VALID = new Set(["firsthand", "reconstructed", "research"]);

/**
 * First-person operational narration. These read as "I was there", so they may
 * only appear when the piece is backed by a verified brief.
 */
const FIRST_PERSON_PATTERNS = [
  /\bI (?:was|were) (?:on|paged|called)\b/i,
  /\bwe (?:were paged|got paged|had an outage|shipped the fix)\b/i,
  /\bmy team\b/i,
  /\bour (?:production|customers?|cluster|fleet)\b/i,
  /\bwhen I (?:investigated|debugged|found|discovered)\b/i,
];

const failures: string[] = [];
const warnings: string[] = [];
let checked = 0;

function frontmatter(raw: string) {
  const match = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return { data: {} as Record<string, unknown>, body: raw };
  const data: Record<string, unknown> = {};
  let currentKey: string | null = null;
  for (const line of match[1].split("\n")) {
    const listItem = line.match(/^\s+-\s+(.*)$/);
    if (listItem && currentKey) {
      const existing = Array.isArray(data[currentKey]) ? (data[currentKey] as string[]) : [];
      existing.push(listItem[1].trim().replace(/^["']|["']$/g, ""));
      data[currentKey] = existing;
      continue;
    }
    const pair = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (pair) {
      currentKey = pair[1];
      const value = pair[2].trim().replace(/^["']|["']$/g, "");
      data[currentKey] = value === "" ? [] : value;
    }
  }
  return { data, body: raw.slice(match[0].length) };
}

function briefIsVerified(briefPath: string) {
  if (!existsSync(briefPath)) return { exists: false, verified: false };
  const { data } = frontmatter(readFileSync(briefPath, "utf8"));
  return { exists: true, verified: String(data["verified-by-author"]) === "true" };
}

function checkFile(kind: string, file: string) {
  const full = path.join(CONTENT, kind, file);
  const raw = readFileSync(full, "utf8");
  const { data, body } = frontmatter(raw);
  if (String(data.draft) === "true") return;
  checked += 1;

  const provenance = typeof data.provenance === "string" ? data.provenance : undefined;
  const sources = Array.isArray(data.sources) ? (data.sources as string[]) : [];

  if (!provenance) {
    if (REQUIRE_PROVENANCE.has(kind)) {
      failures.push(`${full}: missing required \`provenance\` (one of ${[...VALID].join(", ")})`);
    } else {
      warnings.push(`${full}: no \`provenance\` declared`);
    }
    return;
  }

  if (!VALID.has(provenance)) {
    failures.push(`${full}: invalid provenance "${provenance}"`);
    return;
  }

  if (provenance === "firsthand") {
    if (sources.length === 0) {
      failures.push(
        `${full}: provenance is firsthand but no \`sources\` brief is cited under context/`,
      );
    }
    for (const source of sources) {
      const { exists, verified } = briefIsVerified(source);
      if (!exists) {
        failures.push(`${full}: cited brief does not exist: ${source}`);
      } else if (!verified) {
        failures.push(
          `${full}: brief ${source} is not marked \`verified-by-author: true\``,
        );
      }
    }
  } else {
    for (const pattern of FIRST_PERSON_PATTERNS) {
      const hit = body.match(pattern);
      if (hit) {
        failures.push(
          `${full}: provenance is "${provenance}" but the text narrates firsthand experience ("${hit[0]}")`,
        );
        break;
      }
    }
  }

  console.log(`  ${provenance.padEnd(14)} ${full}`);
}

function main() {
  console.log("provenance");
  for (const kind of readdirSync(CONTENT, { withFileTypes: true })) {
    if (!kind.isDirectory()) continue;
    const dir = path.join(CONTENT, kind.name);
    for (const file of readdirSync(dir)) {
      if (file.endsWith(".mdx")) checkFile(kind.name, file);
    }
  }

  console.log(`\n${checked} published file(s) checked`);
  for (const warning of warnings) console.log(`  note: ${warning}`);

  if (failures.length > 0) {
    console.error(`\n${failures.length} FAILED:\n`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exitCode = 1;
    return;
  }
  console.log("all provenance claims are backed");
}

main();
