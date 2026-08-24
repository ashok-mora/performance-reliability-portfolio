# Experience intake

This directory is the bridge between what Ashok actually knows and what the site
is allowed to claim.

## Why it exists

Agents cannot read a ChatGPT conversation, its saved memories, or its custom
instructions. The OpenAI API is stateless: `npm run review` sends only the file
it is given. So context that lives in a chat has to be written down here to be
usable — and, more importantly, to be *checkable*.

The rule enforced by `npm run check:provenance`:

> A piece may declare `provenance: firsthand` only if it lists at least one
> intake brief in `sources`, and that brief is marked `verified-by-author: true`.

Everything else is labeled `reconstructed` or `research` on the page itself. That
is what keeps "never fabricate experience" from being an honor system.

## Workflow

1. **Elicit.** Paste `PROMPT-for-chatgpt.md` into ChatGPT (which already has your
   context). It interviews you about one problem and emits a filled brief.
2. **Verify.** Read the output line by line. Anything ChatGPT inferred rather
   than heard from you gets deleted or corrected. Then set
   `verified-by-author: true`. This step is not optional — a model summarizing
   your career will confidently smooth over details, and a summary is not a
   memory.
3. **Redact.** Remove employer names, customer names, product names, internal
   service names, and any absolute figure you are not free to publish. Ratios,
   shapes, and orders of magnitude usually survive redaction where absolute
   numbers do not.
4. **Commit** as `context/briefs/<short-slug>.md`.
5. **Develop.** An agent turns the brief into a case study, citing it in
   `sources`, and any modeled figure gets a `.numbers.json` sidecar so
   `npm run check:numbers` can verify it.

## What ChatGPT is good and bad at here

Good: interviewing you, spotting which of your stories has a transferable
mechanism, drafting structure, challenging vague claims, and remembering what you
told it across sessions.

Bad: knowing whether something actually happened. It will fill gaps in a
narrative because a narrative wants to be complete. Every factual claim about
your experience must survive step 2.

## Privacy

Briefs are committed so agents can use them. Keep unredacted raw material out of
the repo — put it in `context/private/`, which is gitignored.
