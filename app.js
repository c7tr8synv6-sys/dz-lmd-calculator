"use strict";

/* DZ LMD Calculator - browser UI. All maths lives in calc.js. */

const STORAGE_KEY = "dz-lmd-calculator-v1";

// Example preset: first-year English, semester 1 (coefficients from the
// official programme). Marks are left empty for the student to fill in.
const EXAMPLE = [
  { name: "Written Expression", coefficient: 2, credits: 4, td: "", exam: "", tdWeight: 40 },
  { name: "Oral Expression", coefficient: 2, credits: 4, td: "", exam: "", tdWeight: 40 },
  { name: "Grammar", coefficient: 2, credits: 4, td: "", exam: "", tdWeight: 40 },
  { name: "Linguistics & Phonetics", coefficient: 2, credits: 4, td: "", exam: "", tdWeight: 40 },
  { name: "Reading Skills", coefficient: 2, credits: 4, td: "", exam: "", tdWeight: 100 },
  { name: "TTU", coefficient: 2, credits: 4, td: "", exam: "", tdWeight: 40 },
  { name: "Civilization", coefficient: 2, credits: 3, td: "", exam: "", tdWeight: 40 },
  { name: "Literature", coefficient: 1, credits: 1, td: "", exam: "", tdWeight: 40 },
  { name: "TIC", coefficient: 1, credits: 1, td: "", exam: "", tdWeight: 100 },
  { name: "Français", coefficient: 1, credits: 1, td: "", exam: "", tdWeight: 100 }
];

let modules = load() || structuredClone(EXAMPLE);

const tbody = document.getElementById("modules");

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) && parsed.length ? parsed : null;
  } catch {
    return null;
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(modules));
  } catch {
    /* storage unavailable (private mode): the app still works */
  }
}

function num(value) {
  if (value === "" || value === null || value === undefined) return null;
  const n = Number(String(value).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function fmt(value) {
  return value === null ? "—" : LMDCalc.round2(value).toFixed(2);
}

function render() {
  tbody.innerHTML = "";

  modules.forEach((mod, index) => {
    const average = LMDCalc.moduleAverage(num(mod.td), num(mod.exam), num(mod.tdWeight) ?? 40);
    const needed = LMDCalc.neededExamMark(num(mod.td), num(mod.tdWeight) ?? 40);

    const row = document.createElement("tr");
    row.innerHTML = `
      <td><input type="text" data-field="name" value="" aria-label="اسم المقياس"></td>
      <td><input type="number" data-field="coefficient" min="0" step="0.5" aria-label="المعامل"></td>
      <td><input type="number" data-field="credits" min="0" step="1" aria-label="الأرصدة"></td>
      <td><input type="number" data-field="td" min="0" max="20" step="0.25" aria-label="نقطة TD"></td>
      <td><input type="number" data-field="exam" min="0" max="20" step="0.25" aria-label="نقطة الامتحان"></td>
      <td><input type="number" data-field="tdWeight" min="0" max="100" step="5" aria-label="وزن TD"></td>
      <td class="avg ${average === null ? "" : average >= 10 ? "pass" : "fail"}">${fmt(average)}</td>
      <td class="needed">${neededText(mod, needed)}</td>
      <td><button type="button" class="remove" aria-label="حذف المقياس">✕</button></td>`;

    row.querySelectorAll("input").forEach((input) => {
      input.value = mod[input.dataset.field] ?? "";
      input.addEventListener("input", () => {
        modules[index][input.dataset.field] = input.value;
        save();
        renderSummary();
        renderRowResults(row, modules[index]);
      });
    });

    row.querySelector(".remove").addEventListener("click", () => {
      modules.splice(index, 1);
      save();
      render();
    });

    tbody.appendChild(row);
  });

  renderSummary();
}

function neededText(mod, needed) {
  if ((num(mod.tdWeight) ?? 40) === 100) return "تقييم مستمر";
  if (num(mod.td) === null) return "—";
  if (needed === null) return "مستحيل حتى بـ20";
  if (needed === 0) return "ناجح بالـTD وحدو";
  return fmt(needed) + " /20";
}

function renderRowResults(row, mod) {
  const average = LMDCalc.moduleAverage(num(mod.td), num(mod.exam), num(mod.tdWeight) ?? 40);
  const needed = LMDCalc.neededExamMark(num(mod.td), num(mod.tdWeight) ?? 40);
  const avgCell = row.querySelector(".avg");
  avgCell.textContent = fmt(average);
  avgCell.className = "avg " + (average === null ? "" : average >= 10 ? "pass" : "fail");
  row.querySelector(".needed").textContent = neededText(mod, needed);
}

function renderSummary() {
  const summary = LMDCalc.semesterSummary(
    modules.map((mod) => ({
      name: mod.name,
      coefficient: num(mod.coefficient) ?? 0,
      credits: num(mod.credits) ?? 0,
      td: num(mod.td),
      exam: num(mod.exam),
      tdWeight: num(mod.tdWeight) ?? 40
    }))
  );

  const avgEl = document.getElementById("semester-average");
  const creditsEl = document.getElementById("credits");
  const statusEl = document.getElementById("status");

  avgEl.textContent = summary.average === null ? "—" : fmt(summary.average) + " /20";
  avgEl.className = "stat-value" + (summary.average !== null && summary.average < 10 ? " fail" : "");
  creditsEl.textContent = summary.totalCredits
    ? summary.validatedCredits + " / " + summary.totalCredits
    : "—";

  if (summary.average === null) {
    statusEl.textContent = "أدخل نقاطك";
  } else if (summary.semesterValidated) {
    statusEl.textContent = summary.rattrapage.length
      ? "سداسي ناجح ✅ (تعويض)، راتراباج: " + summary.rattrapage.join("، ")
      : "سداسي ناجح ✅";
  } else {
    statusEl.textContent = "تحت 10 — التعويض مع السداسي الثاني ولا الراتراباج";
  }
}

document.getElementById("add-module").addEventListener("click", () => {
  modules.push({ name: "", coefficient: 1, credits: 2, td: "", exam: "", tdWeight: 40 });
  save();
  render();
});

document.getElementById("load-example").addEventListener("click", () => {
  modules = structuredClone(EXAMPLE);
  save();
  render();
});

document.getElementById("reset").addEventListener("click", () => {
  modules = [{ name: "", coefficient: 1, credits: 2, td: "", exam: "", tdWeight: 40 }];
  save();
  render();
});

document.getElementById("export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(modules, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "dz-lmd-calculator.json";
  link.click();
  URL.revokeObjectURL(link.href);
});

document.getElementById("import").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (Array.isArray(parsed) && parsed.length) {
      modules = parsed;
      save();
      render();
    }
  } catch {
    alert("الملف ماشي صالح.");
  }
  event.target.value = "";
});

render();
