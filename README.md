# AgriCalculator by Ecoh

**Smart Calculations. Better Farming.**

A collection of practical agricultural calculators designed for farmers, agriculture students and professionals. Free, no login, and works on mobile, even offline once it has been loaded.

## Calculators

| # | Calculator | What it works out |
|---|------------|-------------------|
| 1 | Seed Rate | Seed needed for a field, adjusted for germination and purity |
| 2 | Plant Population | Number of plants from field area and row/plant spacing |
| 3 | Fertilizer Requirement | Total fertilizer for a field from a per-hectare recommendation |
| 4 | NPK Calculator | Nitrogen, phosphate and potash supplied by a fertilizer product |
| 5 | Area Converter | Hectare, acre, square metre, square foot and cent |
| 6 | Irrigation Requirement | Water volume from area, depth and application efficiency |
| 7 | Yield Estimation | Expected production from area and yield rate |
| 8 | Spray Calculation | Product per tank, total spray volume and tank fills |

Each calculator shows the formula it uses. Results are planning estimates. Use them alongside soil tests, local agronomy recommendations, irrigation design information and product labels.

## Features

- Static HTML, CSS and JavaScript. No backend, database, login or external APIs.
- No runtime dependencies and no external fonts or scripts.
- Responsive across desktop, tablet and mobile, with touch-friendly controls and 16px inputs.
- Works offline after the first visit (service worker; HTTPS/HTTP only).
- Opens straight from disk: double-click `index.html`.
- Deep links to individual calculators, e.g. `/#npk` or `/#irrigation`, which is useful for QR codes.
- Clear validation messages that highlight the input that needs fixing.
- Unit-tested calculation engine (Node's built-in test runner).

## Project structure

```
index.html              Page markup
styles.css              All styles
favicon.svg             Site icon
sw.js                   Service worker for offline use
src/
  calculations.js       Calculation engine (the formulas)
  calculator-config.js  Calculator definitions: fields, units, defaults, formula text
  validation.js         Reads form values
  app.js                Rendering and interaction
dist/agri-calculator.js Browser bundle generated from src/ (committed)
scripts/build.js        Dependency-free bundler for src/ → dist/
tests/                  Calculation tests
netlify.toml            Netlify configuration
```

## Run locally

No installation is needed.

- **Quickest:** open `index.html` in a browser.
- **Local web server** (enables offline caching):
  ```bash
  python -m http.server 8000
  # or: npx serve .
  ```
  Then visit http://localhost:8000.

## Develop

Requires Node.js 18 or newer.

```bash
npm test         # run the calculation tests
npm run build    # rebuild dist/agri-calculator.js after editing anything in src/
```

The browser loads `dist/agri-calculator.js`, a plain script built from the modules in `src/`. A plain script works when the page is opened from disk, where browsers block ES modules. **Run `npm run build` after changing `src/` and commit the updated `dist/` file.**

## Deploy to Netlify

The site needs no build step on Netlify. `netlify.toml` sets the publish directory to the project root.

**Option A: connect the GitHub repository**
1. In Netlify, choose **Add new site → Import an existing project → GitHub**, then select `agri-calculator-web`.
2. Leave **Build command** empty. **Publish directory** is `.` (read from `netlify.toml`).
3. Deploy. Later pushes to the main branch redeploy automatically.

**Option B: drag and drop**
1. In Netlify, open **Add new site → Deploy manually**.
2. Drag the project folder onto the page.

After deploying, open the site on a phone, try a calculator, and generate a QR code for the site URL.

## Credits

Developed by **ANBU UDHAYA SELVAN** as part of the Ecoh project.

© 2026 AgriCalculator by Ecoh.
