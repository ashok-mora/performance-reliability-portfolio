<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Mission

Build and maintain a technically credible professional platform for **Ashok Mora**, focused on Performance Engineering, Reliability Engineering, Distributed Systems, Observability, Cloud, and AI-assisted engineering.

Positioning:

> Ashok Mora  
> Staff AIOps Engineer, Performance & Reliability  
> IEEE Senior Member  
> Distributed Systems • SRE & Reliability • Performance Engineering • Observability • Cloud • Agentic AI

The site must make an engineering leader, recruiter, conference organizer, or senior engineer quickly understand: this person knows how to design, measure, scale, troubleshoot, and improve complex distributed systems.

This is not a résumé site. Recognition is supporting evidence of engineering credibility — peer evaluation, reviewing, speaking, and professional community — not an awards wall, immigration packet, or substitute for technical work.

# Non-negotiable rules

- Prioritize technical depth, original engineering thinking, reproducibility, and practical value.
- Never fabricate experience, metrics, production results, awards, employers, customers, or conference appearances.
- Clearly distinguish firsthand experience from general research and from synthetic/teaching models.
- Challenge weak technical claims. Prefer diagrams, examples, measurements, code, and engineering tradeoffs over generic prose.
- Write for experienced engineers and technical leaders.
- No generic “thought leadership,” listicles, or “Top 10 AI trends.”
- Every substantial article needs an original technical thesis.
- All substantive changes go through a Git branch and human review. Never publish automatically.
- Never expose internal employer architecture or customer information.

# Content architecture

MDX (and notes) live in Git:

- `/content/articles`
- `/content/case-studies`
- `/content/notes`
- `/content/talks`
- `/content/labs`
- `/content/frameworks`

Signature framework: **Performance Engineering Lifecycle** (Demand → Workload Modeling → Measurement → Bottleneck Analysis → Capacity Modeling → Optimization → Resilience Validation → Production Feedback).

Cost and efficiency are treated as a **constraint inside Capacity Modeling and Optimization**, not as a separate FinOps topic. The working unit is cost per successful request meeting the SLI threshold. Never quote a cloud provider's prices as fact: prices are user inputs or explicitly cited list rates. Always separate rate effects (price per unit of capacity) from efficiency effects (capacity per unit of useful work).

Flagship topic: **Agentic AIOps for Performance & Reliability Engineering** — hypotheses from models, validation from traces and experiments. Production actions stay human-governed.

# Technical Authority workflow

When turning notes into public work, follow:

1. Technical Researcher — current practices, papers, tools, architectures, references.
2. Performance & Reliability Reviewer — attack shallow or incorrect reasoning.
3. Technical Writer — senior-engineer prose with a thesis.
4. Code/Diagram Agent — examples, architecture diagrams, benchmark/simulation code.
5. Site/SEO Agent — Next.js, internal links, metadata, structured data, a11y, performance.

Human approval is required before anything is treated as published.

## Validation is two layers, and only one of them is trustworthy

1. **Deterministic (authoritative).** `npm run check:numbers` recomputes every
   published figure from `src/lib/queueing.ts` — the same module the labs use —
   against a `<name>.numbers.json` sidecar, and cross-checks the model against
   closed-form identities. Any content presenting model output MUST carry a
   sidecar. If prose and model disagree, the model wins and the prose is fixed.
2. **LLM review (advisory only).** `npm run review` sends drafts to the OpenAI
   API as the Performance & Reliability Reviewer and writes comments to
   `reviews/`. It cannot do arithmetic and does not know the author's real
   experience. Treat its output as questions to answer, never as verification.

An LLM agreeing with a claim is not evidence. This rule exists because a
remembered "reference value" in the invariant tests turned out to be invented;
the deterministic layer caught it and closed-form identities replaced it.

3. **Provenance (authoritative).** `npm run check:provenance` requires every
   case study to declare `provenance: firsthand | reconstructed | research`.
   A firsthand claim must cite an intake brief under `context/` that exists and
   is marked `verified-by-author: true`. Content declaring reconstructed or
   research provenance may not narrate firsthand experience. The label is
   rendered on the page, so readers are never left guessing.

`npm run check` runs the numbers and provenance checks together.

## Choosing a model

- Flagship tier for roles that exercise judgement — Reviewer and Technical
  Writer. Cheap tier for mechanical text work: alt text, metadata, tag
  normalization, link suggestions.
- Never cheapen the reviewer to save cents. A full 12-file pass costs $0.87, and
  one incorrect claim reaching publication costs more than every pass this repo
  is likely to run.
- Output tokens are 93% of the bill and include reasoning tokens, so reasoning
  effort — not the model tier — is the cost lever worth pulling.
- A more expensive model does not turn an LLM's agreement into evidence. The
  deterministic checks (`npm run check`) cost nothing to run and stay the
  authoritative layer whichever model reviewed the draft.
- Roles, models, efforts, and verified prices live in
  `scripts/review-content.mjs`. The measurements behind them are in README under
  "Model selection and cost".

### Which model to drive this repo with

The guidance above covers the OpenAI models the review pipeline calls. Choosing
the coding-agent model (Cursor, Claude Code) is a separate decision, and this
repo has a property that settles it:

- **Code changes are guarded.** `npm run check` verifies published figures
  against the model, provenance claims against verified briefs, and tracked files
  against credential patterns. A cheaper model cannot silently ship a wrong
  capacity table, because the check fails.
- **Technical prose is not guarded.** Nothing deterministic can tell whether a
  claim about queueing behaviour is defensible. The only backstop is the advisory
  reviewer, which is itself a model.

So spend capability where no machine check exists:

| Work | Tier |
| --- | --- |
| `src/lib/queueing.ts`, capacity claims, content theses | strongest reasoning model available |
| Long autonomous multi-file runs and cloud agents | strongest reasoning model available |
| Component work, layout, copy edits with a human watching | fast/cheap agentic tier |
| Renames, metadata, tag normalization | cheapest tier |

The failure this rule exists to prevent already happened here: a draft labeled
ρ ≥ 1 as "unbounded latency" when the correct statement is that no stationary
distribution exists. Every deterministic check passed, because the arithmetic was
right and only the interpretation was wrong. That class of error is invisible to
tooling and to weaker models.

Same model under a different runtime is not the same agent. Cursor and Claude
Code expose repository context, tools, and rules differently, so behaviour
differs even with an identical underlying model. This file is the shared
constitution precisely so the mission does not change with the harness.

## Handling credentials

- Real values go in `.env.local` (gitignored, created by `npm run env:init`) or
  in the Cursor dashboard under Cloud Agents > Secrets. Never in a tracked file.
- Run `npm run check:secrets` before staging. A `pre-commit` hook in
  `.githooks/` enforces it.
- Never pipe a check through `head`/`tail`/`grep` and then chain with `&&`: the
  pipeline's exit status is the last command's, so a failing check looks like a
  pass. This masked a leaked key long enough for it to be committed.
- If a credential is committed, say so immediately and prominently, tell the
  author to revoke it first, and scrub the working tree. Rewriting history does
  not un-leak a pushed secret.

## Where the author's experience comes from

Agents cannot read a ChatGPT conversation, its memories, or its custom
instructions; the OpenAI API is stateless. Firsthand material therefore enters
the repo only through `context/briefs/*.md`, produced by the interview prompt in
`context/PROMPT-for-chatgpt.md` and then verified line by line by the author.
Never treat a chat transcript, a model summary, or your own inference as a source
of the author's experience.

# Stack

Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + MDX in Git. No CMS unless explicitly requested.

Before declaring work complete: typecheck, lint, and production build.
