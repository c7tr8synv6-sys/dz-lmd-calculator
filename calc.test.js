"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const calc = require("../calc.js");

test("module average with the common 40/60 split", () => {
  assert.equal(calc.round2(calc.moduleAverage(12, 8, 40)), 9.6);
  assert.equal(calc.moduleAverage(10, 10, 40), 10);
  assert.equal(calc.moduleAverage(15, 5, 40), 9);
});

test("100% continuous assessment ignores the exam mark", () => {
  assert.equal(calc.moduleAverage(13, null, 100), 13);
  assert.equal(calc.moduleAverage(13, 2, 100), 13);
});

test("missing marks give no average instead of a fake zero", () => {
  assert.equal(calc.moduleAverage(null, 12, 40), null);
  assert.equal(calc.moduleAverage(12, null, 40), null);
  assert.equal(calc.moduleAverage(null, null, 100), null);
});

test("marks are clamped to the /20 scale", () => {
  assert.equal(calc.moduleAverage(25, 20, 40), 20);
  assert.equal(calc.moduleAverage(-3, 0, 40), 0);
});

test("needed exam mark to reach 10/20", () => {
  // TD 12 at 40% contributes 4.8, so the exam must contribute 5.2 / 0.6.
  assert.equal(calc.round2(calc.neededExamMark(12, 40)), 8.67);
  // TD 8 at 40% contributes 3.2, exam must contribute 6.8 / 0.6.
  assert.equal(calc.round2(calc.neededExamMark(8, 40)), 11.33);
});

test("needed exam mark edge cases", () => {
  // Already passed on TD alone is impossible at 40% weight (max 8 points),
  // but possible when TD weighs more, e.g. 60% of 18 = 10.8.
  assert.equal(calc.neededExamMark(18, 60), 0);
  // TD 0 at 40% would need 16.67 on the exam: hard but possible.
  assert.equal(calc.round2(calc.neededExamMark(0, 40)), 16.67);
  // TD 0 at 60% would need 25/20: impossible.
  assert.equal(calc.neededExamMark(0, 60), null);
  // No exam in a 100% TD module.
  assert.equal(calc.neededExamMark(12, 100), null);
});

test("semester summary weights by coefficient and counts credits", () => {
  const summary = calc.semesterSummary([
    { name: "Grammar", coefficient: 2, credits: 4, td: 12, exam: 12, tdWeight: 40 },
    { name: "Literature", coefficient: 1, credits: 2, td: 8, exam: 8, tdWeight: 40 },
    { name: "Reading", coefficient: 2, credits: 4, td: 14, exam: null, tdWeight: 100 }
  ]);

  // (12*2 + 8*1 + 14*2) / 5 = 12
  assert.equal(summary.average, 12);
  assert.equal(summary.validatedCredits, 8);
  assert.equal(summary.totalCredits, 10);
  assert.deepEqual(summary.rattrapage, ["Literature"]);
  assert.equal(summary.semesterValidated, true);
});

test("incomplete modules are reported and excluded", () => {
  const summary = calc.semesterSummary([
    { name: "Grammar", coefficient: 2, credits: 4, td: 12, exam: null, tdWeight: 40 },
    { name: "TIC", coefficient: 1, credits: 2, td: 11, exam: null, tdWeight: 100 }
  ]);

  assert.equal(summary.average, 11);
  assert.deepEqual(summary.incomplete, ["Grammar"]);
  assert.equal(summary.validatedCredits, 2);
});

test("empty semester has no average", () => {
  const summary = calc.semesterSummary([]);
  assert.equal(summary.average, null);
  assert.equal(summary.semesterValidated, false);
});
