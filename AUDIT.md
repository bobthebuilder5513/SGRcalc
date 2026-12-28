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

The dimensional quantity engine performs intermediate-operation checks when expressions are evaluated through its typed API, including the new Equation Solver. The 50 registered calculator functions still use their existing numeric JavaScript implementations. The universal engine validates their declared input values and finite outputs, but does **not yet prove dimensional consistency of every intermediate operation inside every legacy formula**. Those modules need staged migration to typed quantities and independently checked dimensional declarations.

The root solver is numerical and depends on the selected interval, sampling density and function behavior; it can miss narrow roots or roots around discontinuities. The graph view skips points where a calculation is outside its valid domain. Engineering Studio workflows are starting templates, not complete equipment design packages. No feature in this release constitutes professional engineering certification or code approval.


## SGRcalc 0.6.0 — parent categories and 2,000-entry programme

- Product-facing name changed to SGRcalc. The repository slug remains `mechanicalc` to preserve existing GitHub Pages and repository URLs.
- Replaced the former flat industry taxonomy in the active application with 16 parent categories and 132 subcategories.
- Finance is now a single parent containing GST, income tax, loans/EMI, banking, accounting, economics, investment, business finance, costing, payroll, insurance and foreign exchange.
- The first page now provides direct launch cards for the existing Basic Calculator and GST invoice calculator.
- All 50 existing calculator modules are mapped into parent and child categories. The mapping is not a formula verification.
- Added 2,000 unique planned backlog records. These are not functional calculators and are not counted as implemented. Each must pass formula, unit, domain, source and independent-test gates before publication.
- CI validates the parent/child taxonomy, all 2,000 backlog entries, calculation tests and browser workflows for Basic Calculator, GST, Finance subcategories and a live simple-interest calculation.

### Current implementation truth

- Existing functional registry: 50 calculators.
- Parent categories: 16.
- Subcategories: 132.
- Planned backlog records: 2,000.
- Newly implemented calculator algorithms in this release: 0. The release is a navigation, taxonomy and planning correction; it does not turn backlog rows into executable calculations.

### Remaining work

The next work is to migrate existing calculators into the formal registry, audit all existing formulas and implement backlog calculators in real batches. A planned record must never be displayed as a working calculator. Engineering, structural, electrical, medical and regulated outputs need domain-specific validation and qualified review where applicable.


## SGRcalc 0.7.0 — Finance calculator batch

Added four deterministic Finance calculators to the working registry:

1. Simple interest and future value.
2. Compound interest and future value with selectable compounding frequency.
3. Break-even volume, sales and target-profit volume.
4. Gross profit, gross margin and markup.

Each new module includes explicit inputs, assumptions, a reference case and a source basis. Simple and compound interest formulas reference OpenStax Contemporary Mathematics §§6.3–6.4. Break-even and contribution-margin formulas reference OpenStax Principles of Accounting, Volume 2, Chapter 3. The formulas are simplified financial models and do not include tax, fees, jurisdiction-specific accounting treatment or investment suitability advice.

Current functional calculator count: 50. Planned backlog remains 2,000 and is not included in the working count.


## SGRcalc 0.15.0 — Civil & Structural Engineering batch 1 (December 2026)

Six deterministic calculation modules were added to the functional registry:

1. Earthwork average-end-area volume.
2. Rectangular open-channel discharge using Manning's equation.
3. Rational-method peak storm runoff.
4. Hydrostatic resultant force and centre of pressure for a vertical rectangular gate.
5. Average contact pressure under a concentric rectangular footing.
6. Concrete batch water–cement ratio.

Each module includes named inputs and units, explicit domain checks, calculation steps, assumptions, limitations and a numerical reference vector. The new legacy categories are mapped into the Civil & Structural Engineering parent category in the category browser.

### Scope and validation limits

- The footing module computes applied average pressure only. It does not determine allowable bearing capacity, settlement, eccentric pressure, shear, punching, flexure or foundation adequacy.
- Manning and rational-method outputs are preliminary hydraulic estimates. Design rainfall, time of concentration, catchment characteristics, roughness selection, freeboard and local authority criteria remain project inputs.
- The hydrostatic module assumes static fluid and a vertical rectangular gate whose top edge is at the free surface.
- The concrete module reports a batch mass ratio; it is not a concrete mix design or strength predictor.
- The new modules add six registry reference cases. Their inclusion in the application's regression harness is not independent third-party formula validation or professional sign-off.

Functional registry count after this batch: **88** (82 existing + 6 added). The 2,000 backlog entries remain planned records and are not included in the functional count.


## SGRcalc 0.16.0 — Concrete Technology core phase complete (December 2026)

The active registry contains **92 unique calculator modules** after this release. The previous README count was stale; the current count was reconciled against the live registry IDs. This release added 15 Concrete Technology modules.

### Fifteen calculators added

1. Multi-SCM concrete mix proportioning by absolute volume, including primary cement (OPC/PPC/PSC), fly ash, GGBS, UGGBS, silica fume/microsilica, metakaolin, limestone powder and other SCMs.
2. Cementitious binder blend mass split.
3. Target mean compressive strength from user-entered fck, standard deviation and applicable margin.
4. Per-m³ mix scaling to batch volume.
5. Direct material cost per m³.
6. Chemical admixture dosage, active solids and estimated water contribution.
7. Three-specimen cube compressive strength arithmetic.
8. Water/cement and water/binder ratio check.
9. Fine/coarse aggregate moisture correction.
10. Two-stockpile combined grading at a selected sieve.
11. SCM cement-replacement mass scenario.
12. Concrete batch yield and yield correction.
13. Trial-mix water adjustment while maintaining selected w/b.
14. Material-stage embodied carbon using user-entered EPD factors.
15. Measured 1/3/7/28/56/90-day strength comparison against measured 28-day strength.

### Engineering boundaries

- The absolute-volume mix engine is a configurable trial-proportioning calculator. It does not automatically choose IS 10262 water content, grading-zone aggregate fractions, exposure class, durability limits, minimum/maximum cement content or final mix acceptance.
- OPC/PPC/PSC is represented as the primary cementitious component. Blended cement internal constituents must not be double-counted.
- GGBS, UGGBS, fly ash, silica fume and other SCMs are mass-proportioned with user-supplied specific gravities. No generic strength multiplier or guaranteed synergy is assumed.
- Aggregate moisture correction uses oven-dry moisture and absorption definitions; stockpile test data must be current.
- Carbon calculations require consistent, project-specific EPD factors and matching system boundaries.
- Cube arithmetic, target mean strength and trial adjustment tools do not replace specimen acceptance criteria, material testing, trial batches, durability checks or qualified engineering review.

### Verification performed

- JavaScript syntax parsing passed for all inline application scripts and the redesign interface.
- All 15 new calculator reference vectors were executed independently against their declared expected values; **15/15 passed**.
- Full browser interaction, the entire pre-existing regression suite and independent professional mix-design validation remain outstanding.

### Civil phase tracker

- Phase 1 — Civil foundation tools: complete (6 calculators).
- Phase 2 — Concrete Technology core suite: complete (15 calculators).
- Phase 3 — RCC and Structural Design: next active phase.
- Phase 4 — Geotechnical, roads, surveying and broader water infrastructure: planned.

The 2,000-record backlog remains separate and is not counted as functional calculators.


## SGRcalc 0.17.0 — RCC & Structural Design batch 1

Added nine registered RCC/structural calculation modules: singly reinforced beam flexure, beam shear stirrup spacing, one-way slab flexure, short tied concentric column axial capacity, preliminary isolated footing plan sizing, development length, reinforcement spacing/area, lap length and rectangular concrete volume.

The RCC tools are preliminary calculators with explicit assumptions and limitations. They are not a full IS 456 design suite. In particular, the beam/slab tools do not perform full detailing or serviceability checks; the column tool excludes moment and slenderness effects; the footing tool does not check settlement, punching or flexure; and the shear tool requires code-table inputs from the engineer. A qualified structural engineer must verify the applicable code edition, loads, material properties, detailing and complete design.

Registry count reconciled from 92 to **101** unique modules. Nine new modules carry in-registry reference vectors. Full browser regression and independent engineering review are not yet complete.


## Current repository reconciliation — 11 December 2026

The prior audit sections above are historical snapshots and must not be read as the current registry count. At the 0.21.0 checkpoint, the default-branch registry contained **141 unique registered calculator IDs**; the current 0.22.0 registry contains **149**. The active taxonomy contains **16 main categories and 133 subcategories**. The planned catalogue contains **2,000 records**.

A release attempt at commit `9a69c64` failed in the catalogue test because the taxonomy had 133 subcategories while the planned backlog covered only 132. JavaScript syntax and all 171 calculation-reference tests passed; the single failure was the subcategory coverage assertion. Fifteen planned entries have now been reassigned to RCC & Structural Design, preserving 2,000 total planned records and giving all 133 subcategories at least 15 planned entries. The new commit must pass the full workflow before the deployment is considered successful.

The nine RCC modules are implemented with reference vectors but remain preliminary calculation tools. Their limitations are listed in the README. No claim of code compliance or independent professional verification is made.

Master roadmap: 12 phases, 2,000-calculator target. The active combined work package is Phases 4–7 (Finance & Economics; Business & Management; Mechanical Engineering; Civil, Structural, Construction & Architecture). Phase 3 Mathematics remains partially implemented and is tracked separately. See `docs/ROADMAP.md` for targets and release gates.


## Finance batch 1 audit — 11 December 2026

Eight new finance calculators were added, bringing the default-branch registry from 101 to **109 unique module IDs**. The new modules are effective annual rate, real return after inflation, fixed-deposit maturity estimate, monthly savings goal, maximum loan from EMI, one-time loan prepayment impact, extra monthly loan payment and discounted payback.

The batch includes embedded numerical reference vectors and explicit invalid-domain checks for the loan and rate calculations. The fixed-rate loan comparisons use monthly compounding and end-of-month payments, with fees, penalties, rate resets and lender-specific rules excluded. Fixed-deposit and savings outputs are mathematical estimates, not quotations for a particular bank product. Discounted payback is limited to five annual cash flows and uses linear interpolation within the recovery year.

The finance modules have deterministic regression coverage; they are not legal, tax, investment-suitability or lender-eligibility advice. Independent financial-product verification remains outside the software test suite.


## Combined Phase 5–7 batch 1 audit — 11 December 2026

Twelve new deterministic calculators were added: four Business & Management, four Mechanical Engineering and four Civil/Structural/Construction. The registry now contains **121 unique module IDs**. Category mappings were extended for Marketing Metrics and Roads & Pavements, and browser smoke coverage was expanded to exercise the new category paths.

Reference vectors are embedded in all 12 modules. The new boundary suite checks invalid sales/marketing inputs, funnel ordering, bearing load, cylinder geometry, screw efficiency, masonry volume, road wastage and retaining-wall friction angle. The rolling-bearing life uses the basic L10 relation; hydraulic and pneumatic cylinder models omit real system losses; the screw-jack model uses an overall efficiency; masonry and staircase quantities use simplified geometric assumptions; Rankine pressure is not a retaining-wall stability design. Qualified review and project-specific data remain required where safety is involved.


## SGRcalc 0.21.0 — Finance & Economics batch 2 audit

Nine deterministic calculators were added to the live registry, bringing the total from 132 to **141 unique module IDs**. The new tools are loan amortization summary; flat-rate versus reducing-balance loan comparison; fee-inclusive effective borrowing cost; CPI inflation and purchasing-power adjustment; midpoint price elasticity; GDP deflator; operating-days working-capital requirement; written-down-value depreciation; and FX conversion after spread and fixed fees.

Reference vectors and dedicated calculation tests cover the core examples, zero-interest amortization, reverse-direction midpoint elasticity, fee-free effective annual rate, residual-value floor, and invalid inputs. Economics and FX category labels now map explicitly to Finance → Economics and Finance → Foreign Exchange & Trade Finance.

Model boundaries: loan effective cost assumes one net disbursement and equal month-end payments; the flat-rate comparison uses simple interest on original principal; CPI/deflator values are user-entered and not fetched from official series; elasticity is descriptive and does not establish causation; working capital uses a 365-day operating-cycle approximation; WDV is a mathematical declining-balance estimate, not a statutory tax or accounting schedule; FX output excludes live quote movement, taxes and intermediary deductions. Independent accounting, lending, economic-series and foreign-exchange review remains outstanding.

At the 0.21.0 checkpoint, the combined Phase 4–7 work package had **119 registered modules** (Phase 4 = 32, Phase 5 = 12, Phase 6 = 34, Phase 7 = 41). This is a registered-module count, not a phase-completion or professional-verification claim.


## Registry reconciliation and full calculation-core coverage — 11 December 2026

A direct parse of the active JavaScript registry identified **141 unique calculator IDs**: 11 foundational objects declared in the initial `M` array, 121 earlier `addM()` modules, and nine Finance & Economics additions. The former 121 figure had counted only `addM()` calls and omitted the 11 foundational modules. The nine RCC modules and the nine new Finance batch modules have been moved into the calculation-core section evaluated by `calculations.test.js`; the test harness now loads all 141 registered modules rather than silently excluding modules declared after its former cutoff.

At the 0.21.0 checkpoint, the Phase 4–7 work package had 119 registered modules: Finance & Economics 32, Business & Management 12, Mechanical Engineering 34, and Civil/Structural/Construction 41. The nine new Finance tools have deterministic reference vectors and additional boundary/invalid-input coverage. This count is registration only; formula sources and independent professional verification remain separate lifecycle gates.


## 0.21.0 release-gate verification — 11 December 2026

GitHub Actions completed successfully for commit `f31ed2db388e16c2c4be562cfba1511011ee34c1`:

- JavaScript syntax checks: passed.
- Calculation regression suite: **232 passed, 0 failed**. The suite evaluates all 141 registered calculators, including the nine RCC modules and the nine new Finance modules.
- Parent/child taxonomy and 2,000 planned-record validation: passed.
- Chromium browser smoke tests: passed; no browser page errors were reported.
- GitHub Pages deployment and live-site verification: passed at `https://bobthebuilder5513.github.io/SGRcalc/`.

The automated checks establish implementation consistency against the included reference vectors and tested browser workflows. They do not replace independent professional review of engineering, tax, lending, accounting or other regulated calculations.


## SGRcalc 0.22.0 — Business & Management batch 2 audit

Eight calculators were added to the live registry, increasing the count from 141 to **149 unique module IDs**. The batch covers customer lifetime value and LTV:CAC; break-even and target ROAS; weighted pipeline forecast; churn/retention; average order value; revenue per employee and payroll ratio; sales target run-rate; and earned-value project performance.

The new modules include deterministic reference vectors and boundary checks. Business & Management now has 20 registered modules. The active Phase 4–7 work package contains **127 registered modules**: Finance & Economics 32, Business & Management 20, Mechanical Engineering 34, Civil/Structural/Construction 41.

Model boundaries: CLV is an undiscounted gross-profit approximation; break-even ROAS assumes the entered gross margin is available to cover ad spend; pipeline values are probability-weighted estimates, not booked revenue; gross retention excludes newly acquired customers; sales run-rate assumes a constant daily pace; revenue per employee requires consistent reporting periods; EVM requires an approved baseline and uses EAC = BAC/CPI under a continued-efficiency assumption. The PMI reference is recorded in the Project Management source notes. Independent business/finance review remains separate from regression testing.


## 0.22.0 release-gate verification — 11 December 2026

GitHub Actions completed successfully for commit `4da91c43c727579d9c608e31c7355b3b6fda4c20`:

- JavaScript syntax checks: passed.
- Calculation regression suite: **243 passed, 0 failed**. The suite asserts and loads all 149 live calculator modules and checks finite numeric outputs for every registered reference case.
- Parent/child taxonomy and all 2,000 planned backlog records: passed.
- Chromium browser smoke tests: passed; no page errors were reported. The new Business & Management tools were verified in their assigned subcategories.
- GitHub Pages deployment and live-site verification: passed at `https://bobthebuilder5513.github.io/SGRcalc/`.

These automated checks establish consistency against included reference cases and tested browser workflows. They do not constitute independent professional review or statutory/tax approval.


## SGRcalc 0.23.0 — Mechanical Engineering batch 2 audit

Eight modules were added, increasing the live registry from 149 to **157 unique module IDs**. The batch adds exact open-belt geometry/wrap, exact crossed-belt geometry/wrap, roller-chain length with even-link selection, torsion-only shaft diameter sizing, hydraulic pump flow/power/torque, hydraulic motor speed/torque/power, compressed-air receiver fill time and compressor specific power/energy.

The belt geometry uses pitch-line diameters and exact ideal two-pulley tangent geometry. Roller-chain length uses the standard approximate length-in-pitches relation and rounds up to an even pitch count. The shaft result is a torsion-only lower bound. Hydraulic pump and motor formulae are referenced to Parker's hydraulic catalogue. Receiver fill time assumes isothermal behavior and constant compressor FAD and demand. Compressor specific power requires matched measurement pressure and reference conditions.

Mechanical Engineering now has **42 registered modules**. The active Phase 4–7 work package contains **135 registered modules**: Finance & Economics 32, Business & Management 20, Mechanical Engineering 42, Civil/Structural/Construction 41. Independent engineering review and equipment-specific manufacturer checks remain required where applicable.


## SGRcalc 0.24.0 — Civil & Construction batch 2 audit

Eight calculators were added, increasing the registry from 157 to **165 unique module IDs**. The new tools estimate beam/column/slab formwork contact area, plaster mortar materials, paint procurement quantity, sloped-side excavation, loose backfill volume and roof rainwater yield/storage.

All tools use user-entered geometry, mix factors, coverage rates, soil compaction reduction, rainfall and runoff coefficient. The quantities exclude project-specific construction methods, supports, irregular geometry, soil test results, paint manufacturer variation, water quality and local approvals. They are quantity estimates only, not code-compliant structural or geotechnical designs.

Civil/Structural/Construction now has **49 registered modules**. The active Phase 4–7 work package contains **143 registered modules**: Finance & Economics 32, Business & Management 20, Mechanical Engineering 42, and Civil/Structural/Construction 49. Independent site and engineering validation remains required for project use.


## 0.24.0 release-gate verification — 11 December 2026

GitHub Actions completed successfully for the current 0.24.0 repository checkpoint:

- JavaScript syntax checks: passed.
- Calculation regression suite: **265 passed, 0 failed**. All 165 registered calculators were loaded and checked for finite numeric reference outputs.
- Parent/child taxonomy and all 2,000 planned backlog records: passed.
- Chromium browser smoke tests: passed; no page errors were reported. The new Civil & Construction calculators were verified in their intended subcategories.
- GitHub Pages deployment and live-site verification: passed at `https://bobthebuilder5513.github.io/SGRcalc/`.

Automated reference cases and browser tests are software regression controls. They do not replace site measurements, professional structural/geotechnical design, manufacturer data or local statutory review.


## SGRcalc 0.25.0 — Phase 2 closeout audit

The Phase 2 platform/catalogue release reconciles the repository's planning and runtime layers:

- Taxonomy: **16 main categories and 133 subcategories**.
- Planned catalogue: **2,000 unique entries**, all explicitly marked planned and not implemented.
- Coverage: **15–16 planned records per subcategory**; per-parent totals are stored in catalogue metadata and validated against actual records.
- Live registry: **374 unique calculator modules**. Existing regression tests load every module, require a reference case, assumptions and calculation steps, and check finite numeric outputs.
- Category integrity: all live legacy category labels map to valid parent/subcategory pairs. Unknown labels fail closed rather than defaulting to Mechanical Engineering.
- Search: natural-language command bar tests cover 100 representative variants, including Indian numeric amounts, EMI extraction, Hinglish aliases, typo tolerance, arithmetic and unit conversion.
- Browser: Chromium smoke tests cover home, Basic Calculator and GST shortcuts, Finance hierarchy, category search, calculator routes, responsive mobile layout and page errors.

The 0.25.0 closeout workflow for commit `bac919703e4362d7899c306b93db0f46cfddd73b` completed successfully (GitHub Actions run `52307933326`): **688 tests passed**, JavaScript syntax passed, strict catalogue validation passed, Chromium browser smoke passed, four responsive/theme screenshots were captured, GitHub Pages deployment succeeded and the live-site verification passed at `https://bobthebuilder5513.github.io/SGRcalc/`.

The live module count is not the same as the verified-professional-design count. Engineering outputs retain their documented assumptions and limitations; applicable standards, vendor data, independent review and site-specific checks remain necessary.
