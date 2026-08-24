import assert from "node:assert/strict";
import { test } from "node:test";
import { pelStages, publicRoutes, site } from "./site.ts";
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
  assert.equal(site.role, "Staff Performance Engineer");
  assert.equal(role, "Staff Performance Engineer");
  assert.equal(site.github, "https://github.com/ashok-mora");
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

test("talks are not marked delivered without a record", () => {
  for (const talk of talks) {
    assert.notEqual(talk.status, "previously-delivered", talk.slug);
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
