import assert from "node:assert/strict";
import { test } from "node:test";
import { credentials, recognitionItems } from "./recognition.ts";

test("recognition copy does not leak private evidence", () => {
  const blob = JSON.stringify({ credentials, recognitionItems });
  assert.equal(/\bIEEE\s*(membership|member)\s*(no|number|#)\b/i.test(blob), false);
  assert.equal(/scorecard|@ieee\.org|membership number/i.test(blob), false);
  assert.equal(/published reviewer/i.test(blob), false);
});

test("IEEE Senior Member is not framed as an employer level", () => {
  const senior = recognitionItems.find((item) => item.id === "ieee-senior-member");
  assert.ok(senior?.note?.includes("not an employer Staff or Principal"));
});

test("BPB review stays forthcoming until a publication URL exists", () => {
  const review = recognitionItems.find((item) => item.id === "bpb-deepfake-review");
  assert.equal(review?.year, "Forthcoming");
  assert.equal(review?.href, undefined);
  assert.match(review?.body.join(" ") ?? "", /forthcoming book/);
});
