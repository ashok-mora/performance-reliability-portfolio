# Ashok Mora — Staff AIOps Engineer, Performance & Reliability

A technical platform (not a résumé) for Performance Engineering, Reliability Engineering, Distributed Systems, Observability, Cloud, and AI-assisted engineering.

The core claim: visitors should quickly see how this practice **designs, measures, scales, troubleshoots, and improves** complex distributed systems.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- MDX in Git under `/content`
- Interactive labs (efficiency frontier, Little’s Law, capacity, percentile explorer)

## Local development

```bash
npm install
npm run dev
```

The dev server binds to `http://127.0.0.1:43217`.

```bash
npm run typecheck
npm run lint
npm run build
```

Set `NEXT_PUBLIC_SITE_URL` in production to the public origin (used for metadata and sitemap).

## Content

| Path | Purpose |
| --- | --- |
| `content/articles` | Thesis-driven technical writing |
| `content/case-studies` | Anonymized / synthetic walkthroughs |
| `content/frameworks` | Named models (PEL) |
| `content/talks` | Only real appearances; topics may be listed as offers |
| `content/notes` | Raw notes for later articles |
| `content/labs` | Lab writeups (interactive tools live in `src/components/labs`) |

## Deploying

The project is a standard Next.js App Router app with no server dependencies, so
Vercel needs no configuration beyond the repository.

```bash
# 1. Create an empty repo on GitHub, then:
git remote add github git@github.com:<user>/performance-reliability-portfolio.git
git push -u github main

# 2. Import the repo at https://vercel.com/new and deploy.
```

Set `NEXT_PUBLIC_SITE_URL` to the public origin once a domain is attached. If it
is unset, `src/lib/site.ts` falls back to `VERCEL_PROJECT_PRODUCTION_URL` and
then `VERCEL_URL`, so metadata never publishes localhost URLs — but the explicit
variable is still preferred, because the per-deployment URL changes on every
deploy and canonical tags should not.

Verify before deploying:

```bash
npm run check && npm run typecheck && npm run build
```

## Environment variables

```bash
npm run env:init     # creates .env.local (gitignored, mode 600)
```

Then paste your key into `.env.local`. There is deliberately no committed
`.env.example`: a tracked template is too easy to paste a real key into, which
happened twice here before the guard existed.

| Variable | Used by |
| --- | --- |
| `OPENAI_API_KEY` | `npm run review` |
| `OPENAI_MODEL` | `npm run review` (optional; overrides the role's model) |
| `NEXT_PUBLIC_SITE_URL` | metadata, Open Graph, `sitemap.xml`, `robots.txt` |

Two guards enforce this. `npm run check:secrets` scans every tracked file for
credential patterns, and a `pre-commit` hook in `.githooks/` runs it before every
commit — `npm install` enables the hook via the `prepare` script.

For Cursor Cloud Agent runs there is no in-repo option by design: add the key at
[cursor.com/dashboard/cloud-agents](https://cursor.com/dashboard/cloud-agents)
under the **Secrets** tab. Secrets are injected when an agent starts, so an
already-running agent needs restarting to see a newly added value.

## Validating content

Two layers, in order of trust.

```bash
npm run check                  # secrets + numbers + provenance
npm run check:secrets          # fail if a credential is in a tracked file
npm run check:numbers          # recompute every published figure from the model
npm run check:provenance       # enforce honest sourcing labels

npm run review -- --verify     # confirm the key works and the model is available
npm run review                 # advisory review of changed content
npm run review -- --all        # every MDX file, not just changed ones
npm run review -- --dry-run    # inspect the prompt without calling the API
```

`review` reads `.env.local` automatically, so no `export` is needed once the key
is in that file. Start with `--verify`: it checks the key, confirms the configured
model is available (listing alternatives if not), and probes billing with a
minimal completion — a models-list call succeeds even with a zero balance, so
that last step is what catches `insufficient_quota`.

Note that a ChatGPT subscription does not include API credit. The API is billed
separately from prepaid credits at
[platform.openai.com/settings/organization/billing](https://platform.openai.com/settings/organization/billing).

`check:numbers` reads each `content/**/*.numbers.json` sidecar, recomputes the
claimed values from `src/lib/queueing.ts` (the same module the interactive labs
use), verifies the numbers still appear in the prose, and cross-checks the model
itself against closed-form Erlang identities. If prose and model disagree, the
model wins.

`review` calls the OpenAI API as the Performance & Reliability Reviewer and
writes Markdown comments to `reviews/<kind>/<slug>.md`, which any agent can then
read and act on. Each file records the role, model, and reasoning effort that
produced it. See [Model selection and cost](#model-selection-and-cost) for which
model runs and why. It is advisory: it cannot do arithmetic and does not know
what the author actually experienced.

`check:provenance` requires every case study to declare `provenance` and backs
`firsthand` claims with a verified intake brief. See `context/README.md` for how
experience gets from a ChatGPT conversation into the repo — the API is stateless,
so it has to be written down and verified to be usable.

## Model selection and cost

`review` picks a model by role rather than offering one global default, because
the roles differ in what a mistake costs, not in how many tokens they burn.

| Role | Model | Reasoning effort | Cost per 12-file pass |
| --- | --- | --- | --- |
| `reviewer` (default) | `gpt-5.6-sol` | high | $0.87 |
| `writer` | `gpt-5.6-sol` | high | $0.87 |
| `copy` | `gpt-5.6-terra` | medium | $0.51 |
| `mechanical` | `gpt-5.6-luna` | low | $0.05 |

```bash
npm run review -- --all                      # reviewer role: sol, high effort
npm run review -- --role=mechanical          # luna, low effort
npm run review -- --model=... --effort=...   # override either independently
```

Those costs come from one real pass over all 12 MDX files: 14,692 input and
40,396 output tokens. The `reviewer` row is measured; the other rows re-price
the same token counts at the cheaper tiers, so they are upper bounds — a lower
reasoning effort also emits fewer tokens.

Two conclusions follow, and together they are why the reviewer is not cheapened:

- **$0.87 for a full pass is not a budget.** Dropping one tier saves $0.35 and
  buys a worse reader of technical argument. The reviewer exists to catch an
  incorrect claim before publication; a single miss costs more than every pass
  this repo is likely to run.
- **Output tokens are 93% of the bill** ($0.81 of $0.87), because output tokens
  include reasoning tokens. The lever that actually moves cost is therefore
  `--effort`, not the model tier. Prompt caching — the first thing most people
  reach for — only touches the remaining 7%.

The cheap tier is for work with no judgement in it: alt text, metadata, tag
normalization, link suggestions. On a single note, `mechanical` cost $0.0023
against `reviewer`'s $0.0328. Both returned NEEDS REVISION; the cheap one's
objections were shallower.

Prices verified 2026-08-24, USD per 1M tokens. The `gpt-5.6-sol` rate is
promotional through at least 2026-11-21, so re-check `PRICING` in
`scripts/review-content.mjs` before quoting any of this later.

| Model | Input | Cached input | Output |
| --- | --- | --- | --- |
| `gpt-5.6-sol` | $4.00 | $0.40 | $20.00 |
| `gpt-5.6-terra` | $2.00 | $0.20 | $12.00 |
| `gpt-5.6-luna` | $0.20 | $0.02 | $1.20 |

Every run prints its own per-file and total cost, so these figures stay
checkable instead of becoming folklore. None of this changes what is
trustworthy: `npm run check` costs nothing to run and remains the authoritative
layer no matter which model read the draft.

## Profile photography

The profile crops are generated from an original photograph rather than
committed by hand:

```bash
cp /path/to/amora.JPG assets/source/amora.JPG
npm run images:profile
```

That writes a 4:5 portrait (face and upper body, some conference background
retained) and a 1:1 square for profile use into `public/images/profile/`, each
at three widths in both WebP and AVIF, and records dimensions plus a blur
placeholder in `src/lib/profile-manifest.json`.

The generator only extracts, downscales, and re-encodes. It never retouches,
warps, relights, replaces the background, or applies generative fill. Crop
anchors are flags (`--center-x`, `--head-top`, `--portrait-coverage`,
`--square-coverage`) so different framing is handled by moving the crop box, not
by editing the subject.

Until a source file is present, `ProfilePortrait` and `ProfileAvatar` render a
monogram placeholder, so the site builds and deploys cleanly without the photo.

## Agents

`AGENTS.md` is the shared constitution for Cursor and Claude Code. `.cursor/rules/` holds scoped Cursor rules. `CLAUDE.md` is a thin Claude-specific overlay.

Workflow for new public work: research → technical challenge → draft → code/diagram → SEO/site review → branch → human approval.

## Honesty

Histograms, capacity numbers, and case-study tables on this site are teaching models unless a piece explicitly cites measured production data. Do not treat them as client results.
