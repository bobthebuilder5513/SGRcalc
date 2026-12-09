# MechaniCalc

MechaniCalc is a browser-based scientific and engineering calculator. The current release is a static web app: open `index.html` directly or publish the repository with GitHub Pages.

## Current features

- Scientific calculator with degree/radian mode and expression parsing.
- Engineering calculators for motor torque/current, gear ratios, duct airflow, fan power, pump power, duct pressure loss and bearing L10 life.
- Commercial calculators for GST, loan EMI and manufacturing cost per tonne.
- Unit conversion, a custom formula builder with numerical root finding, and local calculation history.
- Plain-language shortcuts for a subset of the registered calculations.
- Printable calculation reports.

## Run locally

Requirements: Node.js 20 or newer (only needed for tests).

1. Open `index.html` in a modern browser.
2. Run the test suite with:

   ```bash
   npm test
   ```

No build step, backend, account, database, or API key is currently required. Saved formulas and history remain in that browser's local storage and are not synced between devices.

## Publish with GitHub Pages

This repository includes `.github/workflows/pages.yml`. After pushing the project to the `main` branch:

1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Push to `main` (or run the workflow manually from **Actions**).
4. GitHub Actions runs `npm test`; the site deploys only if tests pass.

The public address will be shown in the Pages settings and deployment workflow. For a project repository, it will normally be `https://<your-github-username>.github.io/<repository-name>/`.

## Calculation quality and limitations

The formulas are deterministic and run in the browser. The reference tests verify the included reference cases; they do not certify the calculations for every operating condition. Inputs, units, assumptions and applicability must be checked before using a result for equipment selection, plant design, safety decisions, statutory filings or commercial commitments.

Specific limitations in this version:

- Natural-language input is keyword/regular-expression based, not an AI assistant; ambiguous wording may select the wrong calculator or fail to extract a value.
- Engineering modules are a starter library, not a complete design suite. For example, the duct pressure-loss module warns that transitional Reynolds-number results are unreliable.
- GST is a numerical tax split helper, not a determination of the legally applicable tax rate, place of supply, classification, cess or input-tax-credit treatment.
- Loan EMI assumes a fixed annual rate and equal monthly instalments in arrears.
- Formula-builder root finding is numerical and may miss roots, especially multiple roots or discontinuities.
- There is no server, user login, cloud sync, database, collaboration, audit log or protected API.

## Project structure

```text
index.html                 Static web app
 tests/calculations.test.js Deterministic reference tests
 .github/workflows/pages.yml  Test and GitHub Pages deployment
 package.json               Test command and runtime requirement
```

## Development principles

1. Do not use AI-generated numbers as calculation outputs. AI may assist with intent recognition and explanations, but the calculation engine must remain deterministic.
2. Every new formula should document its equation, units, assumptions, operating range and limitations.
3. Add reference tests for normal, boundary and invalid-input cases before exposing a new calculator.
4. Keep units explicit and reject physically impossible inputs rather than silently producing a result.
5. Treat engineering outputs as estimates unless independently validated against authoritative references and the actual equipment/vendor data.
