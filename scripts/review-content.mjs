#!/usr/bin/env node
/**
 * Adversarial technical review of MDX content using the OpenAI API.
 *
 * This is the "Performance & Reliability Reviewer" role from AGENTS.md. It is
 * advisory only. It cannot verify arithmetic (see scripts/check-numbers.mjs)
 * and it cannot know what the author actually experienced, so it is instructed
 * to raise questions rather than assert facts.
 *
 * Output is written to reviews/<kind>/<slug>.md so that any agent — Cursor,
 * Claude Code, or a human — can read the comments and act on them.
 *
 *   OPENAI_API_KEY=sk-... npm run review               # changed files vs HEAD
 *   OPENAI_API_KEY=sk-... npm run review -- --all
 *   npm run review -- --dry-run                        # print the prompt only
 */

import { execSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const API_URL = "https://api.openai.com/v1/chat/completions";
const REVIEW_DIR = "reviews";

/**
 * Model selection is driven by a measured fact rather than a preference: a
 * full 12-file review pass cost $0.87 on the flagship model, and output tokens
 * were 93% of that. Two consequences:
 *
 * - For the reviewer, cost is not a real constraint. Saving $0.35 by dropping a
 *   tier is a bad trade against missing one incorrect technical claim, which is
 *   the entire reason the reviewer exists.
 * - The cost lever that matters is reasoning effort and output length, not the
 *   model tier. Prompt caching only touches the remaining 7%.
 *
 * So: flagship for judgement, cheap tier for mechanical text work.
 * Prices are USD per 1M tokens, verified 2026-08-24 (Sol is promotional
 * through at least 2026-11-21).
 */
const PRICING = {
  "gpt-5.6-sol": { input: 4.0, cachedInput: 0.4, output: 20.0 },
  "gpt-5.6-terra": { input: 2.0, cachedInput: 0.2, output: 12.0 },
  "gpt-5.6-luna": { input: 0.2, cachedInput: 0.02, output: 1.2 },
};

const ROLES = {
  /** Adversarial technical critique. Must catch subtle errors; do not cheapen. */
  reviewer: { model: "gpt-5.6-sol", effort: "high" },
  /** Turning a verified experience brief into a draft. Low volume, high stakes. */
  writer: { model: "gpt-5.6-sol", effort: "high" },
  /** Tightening existing prose, titles, descriptions. Judgement still helps. */
  copy: { model: "gpt-5.6-terra", effort: "medium" },
  /** Alt text, metadata, tag normalization, link suggestions. ~17x cheaper. */
  mechanical: { model: "gpt-5.6-luna", effort: "low" },
};

const DEFAULT_ROLE = "reviewer";

/** Output tokens include reasoning tokens, so effort is the real cost dial. */
const EFFORTS = ["none", "low", "medium", "high", "xhigh", "max"];

const SYSTEM_PROMPT = `You are the Performance & Reliability Reviewer for a technical-authority website on Performance Engineering, Reliability Engineering, Distributed Systems, Observability, Cloud, and AI-assisted engineering. The audience is experienced engineers and engineering leaders.

Your job is to attack the draft, not to praise it. Assume the author would rather be corrected than flattered.

Review for:
1. THESIS — Is there an original, falsifiable technical claim? Or is this generic best-practice content?
2. TECHNICAL CORRECTNESS — Queueing, percentiles, concurrency vs throughput, utilization, capacity, coordinated omission, retry amplification, caching, distributed tracing. Name anything wrong or imprecise, and say what the correct statement would be.
3. SHALLOW REASONING — Claims asserted without mechanism. Places where a senior engineer would ask "why?" and get no answer.
4. CORRELATION VS CAUSATION — Flag any causal language unsupported by evidence.
5. MISSING TRADEOFFS — What counterargument would a skeptical staff engineer raise? What does this advice cost?
6. UNSUPPORTED NUMBERS — Any figure that is not clearly labeled as a model, a synthetic example, or a cited source. Do NOT attempt to verify arithmetic yourself; flag it for deterministic checking instead.
7. CREDIBILITY RISK — Anything that reads as fabricated experience, invented production results, or disclosed employer/customer detail.

Rules:
- Be specific. Quote the phrase you are objecting to.
- Prefer "this needs X to be defensible" over "consider adding X".
- You do not know the author's real experience. Never assert that a claim is true or false on that basis; ask what evidence exists.
- If a section is genuinely strong, say so in one line and move on. Do not pad.

Output GitHub-flavored Markdown with exactly these sections:
## Verdict
One of: PUBLISHABLE / NEEDS REVISION / DO NOT PUBLISH — plus one sentence.
## Thesis
## Technical objections
## Weak or unsupported claims
## Missing tradeoffs
## Numbers to verify deterministically
## Suggested edits
Concrete rewrites, as a list.`;

function parseArgs(argv) {
  const flags = new Set(argv.filter((a) => a.startsWith("--") && !a.includes("=")));
  const valued = new Map(
    argv
      .filter((a) => a.startsWith("--") && a.includes("="))
      // Split on the first "=" only, so values may contain "=".
      .map((a) => {
        const body = a.slice(2);
        const at = body.indexOf("=");
        return [body.slice(0, at), body.slice(at + 1)];
      }),
  );
  const files = argv.filter((a) => !a.startsWith("--"));

  const roleName = valued.get("role") ?? DEFAULT_ROLE;
  const role = ROLES[roleName];
  if (!role) {
    console.error(
      `Unknown role "${roleName}". Available: ${Object.keys(ROLES).join(", ")}`,
    );
    process.exit(1);
  }

  const effort = valued.get("effort") ?? role.effort;
  if (!EFFORTS.includes(effort)) {
    console.error(`Unknown effort "${effort}". Available: ${EFFORTS.join(", ")}`);
    process.exit(1);
  }

  return {
    files,
    all: flags.has("--all"),
    dryRun: flags.has("--dry-run"),
    verify: flags.has("--verify"),
    roleName,
    // Explicit env or flag always wins over the role default.
    model: process.env.OPENAI_MODEL ?? valued.get("model") ?? role.model,
    effort,
  };
}

/** Cost of one call in USD, accounting for cached input tokens. */
function costOf(model, usage) {
  const rate = PRICING[model];
  if (!rate || !usage) return null;
  const cached = usage.prompt_tokens_details?.cached_tokens ?? 0;
  const fresh = Math.max(0, (usage.prompt_tokens ?? 0) - cached);
  return (
    (fresh / 1e6) * rate.input +
    (cached / 1e6) * rate.cachedInput +
    ((usage.completion_tokens ?? 0) / 1e6) * rate.output
  );
}

/** Turn an API error into something actionable instead of raw JSON. */
async function explainError(response) {
  let code = "";
  let message = "";
  try {
    const body = await response.json();
    code = body.error?.code ?? "";
    message = body.error?.message ?? "";
  } catch {
    message = await response.text();
  }

  if (response.status === 401) {
    return "Key rejected (401). It may be revoked, or from a different account.";
  }
  if (code === "insufficient_quota") {
    return [
      "No API credit on this account (429 insufficient_quota).",
      "",
      "The key is valid — the account simply has no usable balance.",
      "A ChatGPT Plus/Pro subscription does NOT include API credit; the API is",
      "billed separately from prepaid credits.",
      "",
      "Add credit at https://platform.openai.com/settings/organization/billing",
      "then re-run: npm run review -- --verify",
    ].join("\n");
  }
  if (response.status === 429) {
    return `Rate limited (429). ${message}`.trim();
  }
  if (response.status === 404) {
    return [
      `Model not found (404): ${message}`,
      "Run `npm run review -- --verify` to list models available to this account.",
    ].join("\n");
  }
  return `OpenAI API ${response.status}: ${message.slice(0, 400)}`;
}

/**
 * Confirm the key works, the configured model is available, and the account can
 * actually be billed — a models-list call succeeds even with zero balance, so
 * check with a minimal completion too.
 */
async function verifyAccess({ model, apiKey }) {
  const response = await fetch("https://api.openai.com/v1/models", {
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  if (response.status === 401) {
    console.error("Key rejected (401). Check OPENAI_API_KEY is current and not revoked.");
    return false;
  }
  if (!response.ok) {
    console.error(`Could not list models: ${response.status} ${await response.text()}`);
    return false;
  }

  const ids = (await response.json()).data?.map((m) => m.id) ?? [];
  console.log(`key OK — ${ids.length} models available to this account`);

  if (ids.includes(model)) {
    console.log(`model OK — ${model}`);

    // A models-list call works with zero balance, so probe billing cheaply.
    const probe = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "ok" }],
        max_completion_tokens: 16,
      }),
    });

    if (!probe.ok) {
      console.error(`\n${await explainError(probe)}`);
      return false;
    }
    console.log("billing OK — account can complete requests");
    return true;
  }

  console.error(`\nConfigured model "${model}" is not available to this account.`);
  const suggestions = ids.filter((id) => /^gpt-5/.test(id)).sort();
  if (suggestions.length > 0) {
    console.error("\nAvailable GPT-5-family models:");
    for (const id of suggestions.slice(0, 15)) console.error(`  ${id}`);
    console.error(`\nSet one explicitly, e.g.:\n  OPENAI_MODEL=${suggestions[0]} npm run review`);
  }
  return false;
}

function changedContentFiles() {
  const out = execSync("git status --porcelain -- content", { encoding: "utf8" });
  const staged = execSync("git diff --name-only HEAD -- content", { encoding: "utf8" });
  const candidates = new Set();
  for (const line of out.split("\n")) {
    const file = line.slice(3).trim();
    if (file.endsWith(".mdx")) candidates.add(file);
  }
  for (const file of staged.split("\n")) {
    if (file.trim().endsWith(".mdx")) candidates.add(file.trim());
  }
  return [...candidates];
}

function allContentFiles() {
  const out = execSync("git ls-files content/**/*.mdx", { encoding: "utf8" });
  return out.split("\n").filter(Boolean);
}

async function review(file, { model, effort, apiKey, dryRun }) {
  const source = await readFile(file, "utf8");
  const userPrompt = `File: ${file}\n\n---\n\n${source}`;

  if (dryRun) {
    console.log(`\n===== ${file} =====`);
    console.log(`model: ${model} (effort: ${effort})`);
    console.log(`system prompt: ${SYSTEM_PROMPT.length} chars`);
    console.log(`draft: ${source.length} chars`);
    return null;
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      // Output tokens include reasoning, so this is the main cost control.
      reasoning_effort: effort,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(await explainError(response));
  }

  const json = await response.json();
  const text = json.choices?.[0]?.message?.content;
  if (!text) throw new Error(`No content in response: ${JSON.stringify(json).slice(0, 300)}`);
  return { text, usage: json.usage };
}

async function main() {
  const { files, all, dryRun, verify, roleName, model, effort } = parseArgs(
    process.argv.slice(2),
  );
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey && !dryRun) {
    console.error(
      [
        "",
        "OPENAI_API_KEY is not set.",
        "",
        "Local:  export OPENAI_API_KEY=sk-...   (or put it in .env.local)",
        "Cloud:  add it in the Cursor dashboard under Cloud Agents > Secrets,",
        "        so agent runs can call the reviewer directly.",
        "",
        "Run with --dry-run to inspect the prompt without calling the API.",
        "",
      ].join("\n"),
    );
    process.exitCode = 1;
    return;
  }

  if (verify) {
    const ok = await verifyAccess({ model, apiKey });
    process.exitCode = ok ? 0 : 1;
    return;
  }

  const targets = files.length > 0 ? files : all ? allContentFiles() : changedContentFiles();

  if (targets.length === 0) {
    console.log("No changed MDX under content/. Pass file paths or --all.");
    return;
  }

  console.log(
    `reviewing ${targets.length} file(s) — role=${roleName} model=${model} effort=${effort}\n`,
  );

  let spend = 0;

  for (const file of targets) {
    if (!existsSync(file)) {
      console.warn(`skip (missing): ${file}`);
      continue;
    }
    const result = await review(file, { model, effort, apiKey, dryRun });
    if (!result) continue;

    const relative = path.relative("content", file).replace(/\.mdx$/, "");
    const out = path.join(REVIEW_DIR, `${relative}.md`);
    await mkdir(path.dirname(out), { recursive: true });

    const header = [
      `# Review: ${relative}`,
      "",
      `- reviewed: ${new Date().toISOString()}`,
      `- role: ${roleName}`,
      `- model: ${model} (reasoning effort: ${effort})`,
      `- source: \`${file}\``,
      "",
      "> Advisory only. This reviewer cannot verify arithmetic (use",
      "> `npm run check:numbers`) and does not know the author's real",
      "> experience. Treat every point as a question to answer, not a fact.",
      "",
      "---",
      "",
    ].join("\n");

    await writeFile(out, header + result.text + "\n");
    const verdict = result.text.match(/##\s*Verdict\s*\n+([^\n]+)/)?.[1] ?? "(no verdict line)";
    console.log(`${file}\n  -> ${out}\n  verdict: ${verdict.trim()}`);
    if (result.usage) {
      const cost = costOf(model, result.usage);
      spend += cost ?? 0;
      console.log(
        `  tokens: ${result.usage.prompt_tokens} in / ${result.usage.completion_tokens} out` +
          (cost === null ? "" : `  cost: $${cost.toFixed(4)}`),
      );
    }
  }

  if (spend > 0) {
    console.log(
      `\ntotal: $${spend.toFixed(4)} across ${targets.length} file(s) ` +
        `($${(spend / targets.length).toFixed(4)} each)`,
    );
  }
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exitCode = 1;
});
