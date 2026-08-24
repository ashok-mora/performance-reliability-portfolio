#!/usr/bin/env node --experimental-strip-types
/**
 * Fail if a real-looking credential is present in any git-tracked file.
 *
 * This exists because `.env.example` is tracked, which makes it an easy place
 * to paste a real key by mistake. Template files are checked with the same
 * rules as everything else — being named "example" is not a defence.
 *
 *   npm run check:secrets
 */

import { execSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import process from "node:process";

type Rule = { name: string; pattern: RegExp };

const RULES: Rule[] = [
  { name: "OpenAI project key", pattern: /\bsk-proj-[A-Za-z0-9_-]{20,}/ },
  { name: "OpenAI legacy key", pattern: /\bsk-[A-Za-z0-9]{32,}/ },
  { name: "OpenAI service account key", pattern: /\bsk-svcacct-[A-Za-z0-9_-]{20,}/ },
  { name: "Anthropic key", pattern: /\bsk-ant-[A-Za-z0-9_-]{20,}/ },
  { name: "GitHub token", pattern: /\bgh[pousr]_[A-Za-z0-9]{30,}/ },
  { name: "AWS access key id", pattern: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/ },
  { name: "Google API key", pattern: /\bAIza[A-Za-z0-9_-]{30,}/ },
  { name: "Slack token", pattern: /\bxox[abprs]-[A-Za-z0-9-]{10,}/ },
  { name: "private key block", pattern: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/ },
];

/** Placeholders that are obviously not credentials. */
const ALLOWED = [/sk-\.\.\./, /sk-your/, /sk-xxx/, /<your[- ]key>/i];

const SKIP_FILES = new Set(["scripts/check-secrets.mts", "package-lock.json"]);

function trackedFiles() {
  return execSync("git ls-files", { encoding: "utf8" }).split("\n").filter(Boolean);
}

function isProbablyText(file: string) {
  try {
    if (statSync(file).size > 2_000_000) return false;
    const buffer = readFileSync(file);
    return !buffer.subarray(0, 4096).includes(0);
  } catch {
    return false;
  }
}

function main() {
  const findings: string[] = [];
  let scanned = 0;

  for (const file of trackedFiles()) {
    if (SKIP_FILES.has(file) || !isProbablyText(file)) continue;
    scanned += 1;
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((line, index) => {
      if (ALLOWED.some((allowed) => allowed.test(line))) return;
      for (const rule of RULES) {
        const match = line.match(rule.pattern);
        if (match) {
          const redacted = `${match[0].slice(0, 8)}…${match[0].slice(-4)}`;
          findings.push(`${file}:${index + 1}  ${rule.name}  ${redacted}`);
        }
      }
    });
  }

  console.log(`secrets: scanned ${scanned} tracked text file(s)`);

  if (findings.length > 0) {
    console.error(`\n${findings.length} POSSIBLE CREDENTIAL(S) IN TRACKED FILES:\n`);
    for (const finding of findings) console.error(`  ${finding}`);
    console.error(
      [
        "",
        "Do this in order:",
        "  1. Revoke the credential at the provider. Assume it is compromised.",
        "  2. Remove it from the working tree and commit.",
        "  3. Put the real value in .env.local (gitignored) or in the Cursor",
        "     dashboard under Cloud Agents > Secrets.",
        "  4. Rewriting history does not un-leak a pushed secret. Revoke first.",
        "",
      ].join("\n"),
    );
    process.exitCode = 1;
    return;
  }

  console.log("no credentials found in tracked files");
}

main();
