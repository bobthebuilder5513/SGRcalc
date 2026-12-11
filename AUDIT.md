# SGRcalc engineering and software audit

**Scope:** review of the supplied single-page prototype and the expanded calculation registry in this release. This is a software/formula implementation review, not an independent professional engineering certification, code compliance assessment, browser penetration test or validation against a complete set of manufacturer data.

## Changes in this release

1. Retained the original scientific calculator, expression parser, engineering modules, converter, formula builder, history and print report.
2. Expanded the registry from 11 to **46 calculators** with 35 additional mechanical, machine-element, structural, drive, fluid, thermal, drying, grinding and bulk-handling calculations.
3. Every new calculator exposes a formula, units, calculation steps, assumptions and limitations, plus a reference case.
4. Added a formula catalogue with a review roadmap and explicitly distinguished regression testing from independent engineering validation.
5. Expanded automated tests to cover registry uniqueness, presence of assumptions and steps, finite numeric outputs and selected invalid-domain cases.
6. Improved engineering search so it can search calculation formulas and keywords as well as names/categories.
7. Added reference-basis information to calculation reports.

## Test result

`npm test` — **81 tests passed, 0 failed** in the verified 0.4.0 working copy.

The test suite checks software outputs against deterministic reference vectors. Those tests are not proof that every engineering model is valid for every operating condition.

## High-priority work still required

| Priority | Finding | Required next action |
|---|---|---|
| Critical | No independent third-party validation dossier exists for every formula. | Validate each module against a named authoritative source, edition/clause and independently calculated examples. Obtain a mechanical engineer's sign-off for safety-critical use. |
| High | Coverage is not exhaustive. | Add equipment-specific design workspaces for ball mills, rotary dryers, classifiers, gearboxes, fans, pumps, compressors, conveyors, cranes, presses, turbines and other machinery. |
| High | Several calculations are first-pass estimates. | Add fatigue, service factors, transient loading, material grades, tolerances, duty cycles, vibration, lubrication, thermal limits and design-code methods where applicable. |
| High | Vendor-specific performance data is not integrated. | Add user-supplied motor, fan, pump, classifier, mill and gearbox curves/data sheets with traceable interpolation and validation. |
| High | Natural-language parser is still a limited keyword/regex router. | Add a typed intent schema, confidence and ambiguity handling. Never infer absent design inputs. Keep numeric calculation deterministic. |
| High | Unit entry is calculator-specific and not yet dimensionally typed end-to-end. | Introduce a unit-aware quantity system and convert all inputs to canonical SI values before calculation. |
| Medium | Static site stores history/formulas only in browser local storage. | Add export/import first; cloud sync requires a separately designed secure backend and authentication. |
| Medium | Browser smoke coverage now exists, but full accessibility, performance and broad device testing remain incomplete. | Expand Playwright coverage, add accessibility checks and test a wider device/browser matrix. |
| Medium | No versioned formula schema or per-formula lifecycle status in UI. | Add formula IDs, revision numbers, source editions, reviewer, validation state and deprecation handling. |

## Known model boundaries

- Bond mill energy is a preliminary comminution estimate; work-index testwork, circuit efficiency and site corrections matter.
- Ball-mill critical speed and charge-mass outputs are simplified geometry/empirical estimates, not a mill guarantee or vendor selection.
- Dryer energy is a simplified mass/energy balance; exhaust conditions, air leakage, combustion, heat losses and residence time are not modeled in full.
- Compressor power is an ideal-gas single-stage adiabatic estimate with a user-entered overall efficiency.
- Pump NPSHa must be compared with the selected pump's manufacturer NPSHr and required margin.
- Pipe/duct friction uses stated correlations and is uncertain in transitional flow.
- Bolt, weld, shaft, beam, column and spring calculations are simplified checks; they do not replace complete code-based design.
- Pressure-vessel thickness is a simplified thin-wall relation and is **not ASME BPVC design**.
- GST is an arithmetic split helper, not a legal tax determination.

## Engineering release policy

Do not label a calculation "certified", "code compliant" or "safe" until its source edition/clause, domain limits, independent reference cases and professional review are recorded. Where required data is missing, the application should request it or report the result as unavailable—not silently use a guessed default.


## Calculation platform upgrade (December 2026)

The application now includes the following software capabilities:

1. A shared execution contract in `workbench.js` used by the engineering result view, comparison view and linked workspaces. It validates declared numeric inputs and finite output values, and returns normalized result metadata.
2. An expanded unit registry with canonical conversion metadata. `workbench.js` provides typed quantities and dimensional expression evaluation: addition/subtraction require matching dimensions; multiplication/division combine exponents; powers and square roots validate dimensional exponents.
3. A numerical equation solver that scans a chosen interval for multiple roots, brackets sign changes, checks stationary points for repeated roots and solves square linear systems using pivoted Gaussian elimination.
4. Three-case calculation comparison and SVG input-sweep graphs.
5. Linked Engineering Studio templates for drive trains, air systems and pump/pipe checks.

### Remaining validation boundary

The dimensional quantity engine performs intermediate-operation checks when expressions are evaluated through its typed API, including the new Equation Solver. The existing 46 registered calculator functions still use their original numeric JavaScript implementations. The universal engine validates their declared input values and finite outputs, but does **not yet prove dimensional consistency of every intermediate operation inside every legacy formula**. Those modules need staged migration to typed quantities and independently checked dimensional declarations.

The root solver is numerical and depends on the selected interval, sampling density and function behavior; it can miss narrow roots or roots around discontinuities. The graph view skips points where a calculation is outside its valid domain. Engineering Studio workflows are starting templates, not complete equipment design packages. No feature in this release constitutes professional engineering certification or code approval.


## Universal industry catalogue and category search — December 2026

- Added a source-controlled taxonomy of 50 industries and 250 subcategories in `src/catalog/industries.json`.
- Reworked the home screen into a searchable industry browser. Search covers industry names and subcategory names.
- Added an Industries & Tools library with separate global calculator search, industry/subcategory search, and a search field scoped to the selected industry.
- Mapped the current Motors, Gearbox, Bearings, Airflow, Pumps, GST, Finance and Costing calculator groups into their closest industry categories. Unpopulated industries remain visible as catalogue areas and are not presented as working calculators.
- Added a registry JSON Schema, taxonomy validator, five catalogue contract tests, and a development roadmap. The Pages workflow now runs syntax checks, the existing calculation tests, catalogue validation and Playwright browser smoke tests before deployment.

### Verified in CI

The successful GitHub Actions run for commit `3dd08fdc543302dc34d0e8720c9c880c54269717` passed JavaScript syntax checks, the calculation test suite, the 50-industry catalogue validator, browser smoke tests, Pages deployment and deployed-site verification.

### Remaining universal-platform work

The taxonomy is not a 2,000-calculator implementation. The existing 46 deterministic calculators remain the current registered calculation library. The next substantial engineering work is to migrate those existing modules into the versioned universal registry, complete source/assumption/domain audits, and add genuinely implemented calculators in tested batches. The 2,000+ objective remains open; no placeholder calculator count is claimed.


## SGRcalc 0.6.0 — parent categories and 2,000-entry programme

- Product-facing name changed to SGRcalc. The repository slug remains `mechanicalc` to preserve existing GitHub Pages and repository URLs.
- Replaced the former flat industry taxonomy in the active application with 16 parent categories and 132 subcategories.
- Finance is now a single parent containing GST, income tax, loans/EMI, banking, accounting, economics, investment, business finance, costing, payroll, insurance and foreign exchange.
- The first page now provides direct launch cards for the existing Basic Calculator and GST invoice calculator.
- All 46 existing calculator modules are mapped into parent and child categories. The mapping is not a formula verification.
- Added 2,000 unique planned backlog records. These are not functional calculators and are not counted as implemented. Each must pass formula, unit, domain, source and independent-test gates before publication.
- CI is being updated to validate the new parent/child taxonomy, the 2,000-record backlog and the browser workflows for Basic Calculator, GST and Finance subcategories.

### Current implementation truth

- Existing functional registry: 46 calculators.
- Parent categories: 16.
- Subcategories: 132.
- Planned backlog records: 2,000.
- Newly implemented calculator algorithms in this release: 0. The release is a navigation, taxonomy and planning correction; it does not turn backlog rows into executable calculations.

### Remaining work

The next work is to migrate existing calculators into the formal registry, audit all existing formulas and implement backlog calculators in real batches. A planned record must never be displayed as a working calculator. Engineering, structural, electrical, medical and regulated outputs need domain-specific validation and qualified review where applicable.
