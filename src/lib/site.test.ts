import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { externalProfiles, personSameAs, pelStages, publicRoutes, site } from "./site.ts";
import { defaultEvidenceForKind, evidenceTypes } from "./evidence.ts";
import { listContent } from "./content.ts";
import { talks } from "./speaking.ts";
import { role } from "./positioning.ts";

test("public routes include first-release IA", () => {
  const required = [
    "/about",
    "/work",
    "/walkthroughs",
    "/writing",
    "/speaking",
    "/media",
    "/contact",
    "/disclosures",
    "/ai-assisted",
    "/recognition",
  ];
  for (const path of required) {
    assert.ok(publicRoutes.includes(path as (typeof publicRoutes)[number]), path);
  }
});

test("PEL stage seven is Resilience Validation", () => {
  assert.equal(pelStages[6]?.id, "resilience-validation");
  assert.equal(pelStages[6]?.name, "Resilience Validation");
  assert.equal(pelStages.length, 8);
});

test("canonical person identity", () => {
  assert.equal(site.name, "Ashok Mora");
  assert.equal(site.role, "Staff AIOps Engineer, Performance & Reliability");
  assert.equal(role, "Staff AIOps Engineer, Performance & Reliability");
  assert.equal(site.roleShort, "Staff AIOps Engineer");
  assert.equal(site.title, "Performance & Reliability");
  assert.ok(site.memberships.includes("IEEE Senior Member"));
  assert.equal(site.github, "https://github.com/ashok-mora");
  assert.equal(site.linkedin, "https://www.linkedin.com/in/ashok-mora-601117219");
});

test("LinkedIn is a sibling of Code and listed first", () => {
  assert.equal(externalProfiles[0]?.id, "linkedin");
  assert.equal(externalProfiles[1]?.id, "code");
  assert.equal(externalProfiles[1]?.label, "Code");
  assert.ok(externalProfiles.every((profile) => /^https:\/\//.test(profile.href)));
  assert.ok(externalProfiles.every((profile) => profile.label.length > 0));
});

test("Person sameAs includes LinkedIn and does not ship empty social URLs", () => {
  assert.equal(personSameAs[0], site.linkedin);
  assert.ok(personSameAs.includes(site.github));
  assert.ok(personSameAs.every((url) => url.length > 0 && !/#$|TODO|placeholder/i.test(url)));
});

test("About, Contact, and Footer render LinkedIn from shared config", () => {
  const files = [
    "src/app/about/page.tsx",
    "src/app/contact/page.tsx",
    "src/components/site-shell.tsx",
    "src/components/site-header.tsx",
    "src/components/author-box.tsx",
    "src/components/profile-links.tsx",
    "src/app/layout.tsx",
  ];
  for (const file of files) {
    const source = readFileSync(join(process.cwd(), file), "utf8");
    assert.match(source, /ProfileLinks|FooterConnect|personSameAs|externalProfiles/, file);
  }
  const links = readFileSync(join(process.cwd(), "src/components/profile-links.tsx"), "utf8");
  assert.match(links, /noopener noreferrer/);
  assert.equal(externalProfiles[0]?.longLabel, "Connect on LinkedIn");
  assert.equal(externalProfiles[1]?.longLabel, "View public code");
});

test("evidence taxonomy is closed", () => {
  assert.ok(evidenceTypes.includes("synthetic-walkthrough"));
  assert.ok(evidenceTypes.includes("interactive-model"));
  assert.equal(defaultEvidenceForKind("case-studies"), "synthetic-walkthrough");
  assert.equal(defaultEvidenceForKind("labs"), "interactive-model");
  assert.equal(defaultEvidenceForKind("articles", "research"), "technical-essay");
});

test("every case study declares provenance", () => {
  for (const doc of listContent("case-studies")) {
    assert.ok(doc.provenance, doc.slug);
    assert.notEqual(doc.provenance, "firsthand");
  }
});

test("delivered talks require an approved event record", () => {
  const delivered = talks.filter((talk) => talk.status === "previously-delivered");
  assert.equal(delivered.length, 1);
  assert.equal(delivered[0]?.slug, "ai-proposes-traces-dispose");
  for (const talk of delivered) {
    assert.ok(talk.event, talk.slug);
    assert.ok(talk.when, talk.slug);
  }
});

test("content records have titles and no TODO placeholders", () => {
  const kinds = ["articles", "case-studies", "notes", "frameworks"] as const;
  for (const kind of kinds) {
    for (const doc of listContent(kind)) {
      assert.ok(doc.title.length > 0, doc.slug);
      assert.equal(/TODO|TBD|lorem ipsum/i.test(doc.title), false, doc.slug);
      assert.equal(/TODO|TBD|lorem ipsum/i.test(doc.description), false, doc.slug);
    }
  }
});
