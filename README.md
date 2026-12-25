# DZ LMD Calculator 🎓

A free, open-source grade calculator built for Algerian university students
under the LMD system. No account, no tracking, works offline — your marks
never leave your browser.

**[▶ Open the calculator](index.html)** (or just open `index.html` locally)

## What it does

- **Module average** from TD and exam marks, with the common 40/60 split —
  or any other weighting, including 100% continuous assessment modules.
- **"What do I need on the exam?"** — given your TD mark, it tells you the
  exact exam mark required to reach 10/20, and warns you when passing is
  mathematically impossible even with 20/20.
- **Semester average** weighted by coefficients, plus **validated credits**
  and the list of modules heading to *rattrapage*.
- **Example preset** for first-year English (semester 1) that you can edit
  for any faculty or specialty.
- Marks are saved in your browser (`localStorage`) and can be exported /
  imported as JSON to move between phone and computer.

## Why

Every semester, Algerian students redo the same maths in group chats:
"TD 12, how much do I need on the exam?" Generic GPA calculators use the
American 4.0 scale and don't know about coefficients, credits, compensation
or rattrapage. This tool speaks LMD natively, in Arabic, on a phone.

## Run it

No build step, no dependencies. Clone the repo and open `index.html`,
or serve the folder with any static host (GitHub Pages works out of the box).

```bash
git clone https://github.com/<your-username>/dz-lmd-calculator.git
cd dz-lmd-calculator
# open index.html in your browser
```

## Tests

The calculation logic lives in `calc.js` as pure functions and is covered
by unit tests using Node's built-in test runner:

```bash
node --test
```

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page structure (Arabic, RTL) |
| `styles.css` | Styling, mobile-first, print-friendly |
| `calc.js` | Pure grade calculations (browser + Node) |
| `app.js` | Browser UI, storage, import/export |
| `tests/calc.test.js` | Unit tests for the calculations |

## Roadmap

- [ ] Presets for more faculties and specialties (contributions welcome!)
- [ ] Annual average + compensation between semesters
- [ ] French interface toggle
- [ ] "What average do I need next semester?" planner

## Contributing

Issues and pull requests are welcome — especially module presets for your
own faculty, and corrections if your university applies different rules.
See [CONTRIBUTING.md](CONTRIBUTING.md).

> ⚠️ Rules can differ between universities and departments. Always confirm
> coefficients, credits and compensation rules with your department.

## License

[MIT](LICENSE) — free to use, copy and improve.
