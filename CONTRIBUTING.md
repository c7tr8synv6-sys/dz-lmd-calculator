# Contributing

Thanks for helping Algerian students! 🎓

## Easy ways to contribute

- **Add a preset for your faculty/specialty**: open an issue with the module
  names, coefficients, credits and TD weights, or send a pull request adding
  it next to the example preset in `app.js`.
- **Report a wrong rule**: if your university calculates differently, open an
  issue explaining the rule and, if possible, link the official text.
- **Fix or improve the UI**: Arabic wording, accessibility, mobile layout.

## Before a pull request

1. Keep `calc.js` free of DOM code — pure functions only.
2. Run the tests: `node --test`
3. Add a test when you change calculation behaviour.

No build tools, no dependencies: plain HTML, CSS and JavaScript so any
student can read and modify the code.
