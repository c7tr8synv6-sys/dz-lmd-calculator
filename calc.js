/*
 * DZ LMD Calculator - core grade calculations.
 * Pure functions with no DOM access, so they can be unit-tested with Node
 * and reused in the browser. Marks are on the Algerian /20 scale.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LMDCalc = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var PASS_MARK = 10;
  var MAX_MARK = 20;

  function isNumber(value) {
    return typeof value === "number" && isFinite(value);
  }

  function clampMark(value) {
    if (!isNumber(value)) return null;
    return Math.min(MAX_MARK, Math.max(0, value));
  }

  /*
   * Average of one module.
   * tdWeight is the TD share as a percentage (40 for the common 40/60 split,
   * 100 for modules assessed 100% by continuous assessment).
   * Returns null when a required mark is missing.
   */
  function moduleAverage(td, exam, tdWeight) {
    var weight = isNumber(tdWeight) ? Math.min(100, Math.max(0, tdWeight)) : 40;
    var tdMark = clampMark(td);
    var examMark = clampMark(exam);

    if (weight === 100) return tdMark;
    if (weight === 0) return examMark;
    if (tdMark === null || examMark === null) return null;
    return tdMark * (weight / 100) + examMark * (1 - weight / 100);
  }

  /*
   * Exam mark needed to reach the pass mark, given the TD mark.
   * Returns 0 when the module is already passed on TD alone,
   * and null when passing is mathematically impossible or not applicable.
   */
  function neededExamMark(td, tdWeight, target) {
    var goal = isNumber(target) ? target : PASS_MARK;
    var weight = isNumber(tdWeight) ? Math.min(100, Math.max(0, tdWeight)) : 40;
    var tdMark = clampMark(td);

    if (tdMark === null || weight === 100) return null;
    if (weight === 0) return goal;

    var needed = (goal - tdMark * (weight / 100)) / (1 - weight / 100);
    if (needed <= 0) return 0;
    if (needed > MAX_MARK) return null;
    return needed;
  }

  /*
   * Semester summary from a list of modules:
   * { name, coefficient, credits, td, exam, tdWeight }
   * Modules without a complete average are excluded from the weighted
   * average but reported in `incomplete`.
   */
  function semesterSummary(modules) {
    var list = Array.isArray(modules) ? modules : [];
    var weightedSum = 0;
    var coefficientSum = 0;
    var validatedCredits = 0;
    var totalCredits = 0;
    var validated = [];
    var rattrapage = [];
    var incomplete = [];

    list.forEach(function (mod) {
      var coefficient = isNumber(mod.coefficient) && mod.coefficient > 0 ? mod.coefficient : 0;
      var credits = isNumber(mod.credits) && mod.credits > 0 ? mod.credits : 0;
      var average = moduleAverage(mod.td, mod.exam, mod.tdWeight);
      totalCredits += credits;

      if (average === null || coefficient === 0) {
        incomplete.push(mod.name || "");
        return;
      }

      weightedSum += average * coefficient;
      coefficientSum += coefficient;

      if (average >= PASS_MARK) {
        validatedCredits += credits;
        validated.push(mod.name || "");
      } else {
        rattrapage.push(mod.name || "");
      }
    });

    var average = coefficientSum > 0 ? weightedSum / coefficientSum : null;

    return {
      average: average,
      validatedCredits: validatedCredits,
      totalCredits: totalCredits,
      validated: validated,
      rattrapage: rattrapage,
      incomplete: incomplete,
      // A semester is validated outright at 10/20 or above. Below that,
      // compensation between the two semesters of the year may still apply.
      semesterValidated: average !== null && average >= PASS_MARK
    };
  }

  function round2(value) {
    if (!isNumber(value)) return null;
    return Math.round(value * 100) / 100;
  }

  return {
    PASS_MARK: PASS_MARK,
    MAX_MARK: MAX_MARK,
    clampMark: clampMark,
    moduleAverage: moduleAverage,
    neededExamMark: neededExamMark,
    semesterSummary: semesterSummary,
    round2: round2
  };
});
