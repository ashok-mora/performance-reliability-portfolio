#!/usr/bin/env node
/**
 * Create .env.local (gitignored) so nobody has to edit a tracked file to add a
 * credential.
 *
 * There is deliberately no committed .env.example: a tracked template sitting
 * next to a comment saying "do not put a real value here" turned out to be an
 * invitation to do exactly that, twice.
 *
 *   npm run env:init
 */

import { existsSync, writeFileSync } from "node:fs";
import process from "node:process";

const TARGET = ".env.local";

const TEMPLATE = `# Local secrets. This file is gitignored — never commit it.
#
# Used by \`npm run review\`, which loads this file automatically.
# Create a key at https://platform.openai.com/api-keys
OPENAI_API_KEY=

# Optional. Defaults to gpt-5.6-sol.
# OPENAI_MODEL=gpt-5.6-sol

# Public origin of the deployed site: metadata, Open Graph, sitemap, robots.
# NEXT_PUBLIC_SITE_URL=https://example.com
`;

if (existsSync(TARGET)) {
  console.log(`${TARGET} already exists — leaving it alone.`);
  console.log("Edit it directly; it is gitignored.");
  process.exit(0);
}

writeFileSync(TARGET, TEMPLATE, { mode: 0o600 });
console.log(
  [
    `Created ${TARGET} (mode 600, gitignored).`,
    "",
    "Next:",
    `  1. Paste your key after OPENAI_API_KEY= in ${TARGET}`,
    "  2. npm run review -- --verify",
    "",
    "Never paste a credential into any file that git tracks.",
    "`npm run check:secrets` will fail the build if you do.",
  ].join("\n"),
);
