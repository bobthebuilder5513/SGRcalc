# SGRcalc

SGRcalc is a deterministic scientific, mechanical and industrial calculation workbench. It is designed as an expandable engineering calculation registry: each calculation has named inputs, explicit units, a formula, calculation steps, outputs, assumptions, limitations and regression tests.

## Current calculation library

The current build contains **392 registered calculators** across:

- Motors and rotating power: torque, three-phase current, power/torque/speed, unbalance force.
- Shafts and machine elements: torsion, combined bending/torsion, keys, bolts, springs, flywheels, power screws.
- Gears and drives: spur gear geometry and forces, belt drives, chain drives, gearbox ratio.
- Structural mechanics: simply supported beam, cantilever, Euler column buckling.
- Pumps, hydraulics and pneumatics: pump power, NPSH available, cylinder force/speed.
- Fluid and air systems: Reynolds number, pipe pressure loss, duct airflow/pressure drop, fan/blower power and affinity laws.
- Compressors and thermal systems: ideal-gas compressor estimate, thermal expansion, sensible heat, heat-exchanger LMTD/area.
- Drying and grinding: dryer water balance/thermal duty, ball-mill critical speed, Bond energy estimate, media charge.
- Bulk handling: belt conveyor drive power, screw conveyor capacity, bucket elevator capacity.
- Fabrication and pressure equipment: fillet weld direct shear and simplified thin-wall shell estimate.
- Finance tools: GST arithmetic, EMI, simple and compound interest, CAGR, ROI, NPV, loan balance and prepayment, effective annual rate, deposit/savings estimates, loan amortization, flat-versus-reducing loan comparison, fee-inclusive effective borrowing cost, CPI purchasing-power adjustment, price elasticity, GDP deflator, working-capital requirement from operating days, working-capital funding gap, WACC, capital-budgeting profitability index, CAPM cost of equity, dividend yield and total shareholder return, portfolio weighted return, loan-to-value, fixed-charge coverage ratio, operating cash flow ratio, indirect-method CFO, EBITDA cash conversion, CFO-to-capex and cash-interest coverage, DuPont ROE, capital structure ratios, ROIC and economic value added, net debt leverage, free cash flow margin, net working capital turnover, interest tax shield, ROA, ROE, ROCE, asset turnover and cash ratios, debt yield, factoring effective cost, loan refinancing comparison, floating-rate EMI reset, moratorium interest capitalization, lease-versus-buy NPV, budget-versus-actual variance and operating margin, CPI inflation, GDP growth and sales volume growth, confirmed backlog coverage, gross margin return on inventory, WDV depreciation, foreign-exchange conversion with spread/fees, simple payback, straight-line depreciation, inventory turnover, current/quick ratios, cash conversion cycle, receivable days, DSCR, debt-to-equity, percentage change, weighted average, ratio simplification, arithmetic sequences, circle geometry, Heron triangle area, Pythagorean theorem, quadratic roots, descriptive statistics, independent-event probability, permutations/combinations, z-scores, sales target attainment, EOQ, reorder point, supplier landed-cost comparison, purchase price variance, sales price/volume variance, sales discount volume uplift, early-payment discount annualized cost, production yield and scrap analysis, supplier OTIF scorecard, supplier rejection rate, inventory shrinkage variance, sales returns/refund rate, customer repeat-purchase rate, customer revenue concentration, sales productivity per representative, multi-product break-even, degree of operating leverage, weighted-average inventory cost, employee turnover and absenteeism rates, CAC payback, advertising CTR/CPC/CPM, customer LTV:CAC ratio, email campaign engagement rates, campaign CPL/CPQL/CAC, NPS, complaint SLA, first-contact resolution, average complaint resolution time and project billable utilization, production capacity utilization, order fill rate, labor cost-to-revenue ratio, supplier lead-time adherence, production plan attainment, equipment MTBF/MTTR and unplanned downtime rate, inventory carrying cost, inventory obsolescence provision, manufacturing cost per saleable unit, employee cost per FTE, overtime cost and average sales-cycle duration, sales opportunity win rate, sales price realization and discount leakage, supplier weighted scorecard, supplier spend concentration, supplier invoice payment timeliness, supplier contract spend compliance, first-pass yield, sales quote conversion, direct labor productivity, employee overtime share, training coverage and cost per trainee, employee cohort retention and workforce vacancy rate, shift-based monthly production capacity, concrete volume, reinforcement bar weight, masonry block quantity, floor tile quantity, break-even analysis, gross profit margin/markup and manufacturing cost per tonne.

It also includes a universal calculation contract, a dimensional quantity-expression engine, a multi-root equation solver, simultaneous linear-system solver, three-scenario comparison, SVG input-sweep graphs and connected Engineering Studio templates (Drive train, Air system, Pump and pipe). The original scientific calculator, unit converter, formula builder, local history, natural-language routing and printable calculation reports remain available.

## New calculation platform capabilities

- **Universal engine:** registered calculators share a stable execution/result contract with finite-output checks, formula metadata, assumptions, references and timestamps.
- **Dimensional intelligence:** unit registry supports canonical base conversion and typed quantity arithmetic. Addition/subtraction require matching dimensions; multiplication/division combine dimensions; powers and square roots validate dimensional exponents. Engineering input fields accept compatible unit suffixes.
- **Equation solver:** scans a user-selected range for multiple real roots, brackets sign changes, checks stationary points for repeated roots and solves simultaneous linear systems with pivoted Gaussian elimination.
- **Scenario analysis:** compare three input cases for one calculation and inspect every returned output side by side.
- **Graphs:** sweep a selected input and plot each finite output using dependency-free SVG.
- **Engineering Studio:** run linked multi-step workflows. Current templates connect Motor torque → Gearbox → Shaft torsion; Duct flow → Duct pressure loss → Fan power; and Pump duty → Pipe loss, with an additional suction NPSH check.

### Current dimensional coverage boundary

The typed quantity engine performs intermediate-operation dimensional checks in its expression evaluator and equation solver. Registered legacy calculator functions are still implemented as their existing numeric formulas; the universal engine validates their declared inputs and finite outputs but does not yet instrument every internal arithmetic operation in all 392 functions. Unsupported unit labels are not silently guessed. Root searches are numerical and range/sample dependent, so they are not a proof that every possible root has been found.

## Engineering integrity

This is a growing calculation library, **not literally every calculation for every machine** and not a certified machine-design package. A generic formula cannot replace equipment-specific design methods, material data, vendor curves, testwork, current standards or a qualified engineer's review. Each module displays its assumptions and limitations. The pressure-vessel module is explicitly a simplified thin-wall estimate, not ASME code design. The Bond mill calculation is a preliminary energy estimate and must be grounded in appropriate work-index testwork and circuit conditions.

AI is not used to generate numeric answers. Natural-language matching routes the request to a registered deterministic calculator; missing inputs must be supplied by the user. Unsupported requests must not be answered with fabricated results.

## Run locally

Requirements: Node.js 20 or newer for tests.

1. Open `index.html` in a modern browser.
2. Run:

   ```bash
   npm test
   ```

No build step, backend, account, database or API key is required. History and saved formulas remain in the current browser's local storage; they do not sync between devices.

## Publish with GitHub Pages

1. Make the repository public if using GitHub Free.
2. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Keep the workflow at `.github/workflows/static.yml`.
4. Push to `main`. The workflow runs tests before publishing the static site.

The project site URL is normally `https://<username>.github.io/<repository-name>/`.

## Project structure

```text
index.html                         Application and deterministic calculation registry
package.json                       Test command and Node requirement
units.js                            Unit registry and unit-aware input conversion
workbench.js                        Universal execution contract and dimensional quantities
solver.js                            Equation and simultaneous-system solver
charts.js                            SVG graph renderer
studio.js                            Linked engineering workflow definitions
ui.js                                Comparison, solver and studio interfaces
calculations.test.js                Reference, edge-case and registry tests
tests/catalog.test.js              Taxonomy, backlog and category-mapping tests
docs/FORMULA_CATALOG.md            Formula list, reference basis and validation notes
src/catalog/categories.json        Parent categories and subcategories
src/catalog/calculator-backlog.json 2,000 planned calculator records
AUDIT.md                           Current audit findings and open work
SECURITY.md                        Security notes
.github/workflows/static.yml        Test and GitHub Pages deployment
```


### Civil & Structural Engineering batch 1 (December 2026)

Six deterministic calculators have been added to the functional registry:

- Earthwork volume by the average-end-area method.
- Rectangular open-channel discharge using Manning's equation.
- Peak catchment runoff using the rational method.
- Hydrostatic resultant force and centre of pressure for a vertical rectangular gate.
- Average concentric service-load pressure beneath a rectangular footing.
- Concrete batch water–cement ratio.

Each module includes declared units, domain checks, calculation steps, assumptions, limitations and a numerical regression reference case. The category browser maps these tools into the Civil & Structural Engineering parent category. The footing tool reports applied average pressure only; it does not determine soil capacity or certify a foundation. The hydrology tools are preliminary screening calculations and require project-specific design rainfall, catchment data, roughness selection and applicable authority criteria.

Historical release checkpoint — functional registry count: **121**. The 2,000-record backlog remains a separate planned catalogue and is not counted as working tools.

## Master 12-phase development tracker

The master programme has 12 phases and a target of 2,000 functional calculators. Phases 1–2 establish the platform and catalogue; Phases 3–12 deliver the calculator library.

| Phase | Scope | Target | Current status |
|---|---|---:|---|
| 1 | Core application architecture and calculation foundation | Platform | Complete baseline; ongoing maintenance |
| 2 | Catalogue, taxonomy, registry, search and calculation platform | Platform | Complete — 16 parents, 133 subcategories, 2,000 planned entries, 392 live modules and tested natural-language search |
| 3 | Mathematics | 120 | Partially implemented — 30 registered modules |
| 4 | Finance & Economics | 185 | Partially implemented — 141 registered modules; active workstream |
| 5 | Business & Management | 120 | Partially implemented — 120 registered modules; active workstream |
| 6 | Mechanical Engineering | 120 | Partially implemented — 42 registered modules; active workstream |
| 7 | Civil, Structural, Construction & Architecture | 255 | Partially implemented — 49 registered modules; active workstream |
| 8 | Electrical, Electronics, Energy & Utilities | 240 | Partially implemented — 1 registered module |
| 9 | Chemical, Process, Manufacturing & Industry | 240 | Partially implemented — 9 registered modules |
| 10 | Science, Research & Computing | 240 | Planned |
| 11 | Transport, Logistics, Agriculture & Natural Resources | 240 | Planned |
| 12 | Health, Education & Everyday Life | 240 | Planned |
| | **Total** | **2,000** | |

Phases 4–7 are being developed as the current combined work package, as requested. Existing calculators in a category count toward its progress only after they are reconciled to the live registry and pass the release tests. The earlier civil-only Phase 1–4 tracker was a separate implementation subtrack, not the master roadmap.

## Phase 3 — Mathematics batch 1 (28 December 2026)

Ten deterministic Mathematics calculators were added to the live registry, increasing the registered calculator count from 374 to **384**:

1. Fraction arithmetic and simplification (add, subtract, multiply and divide).
2. Direct proportion and missing-value calculation.
3. Inverse proportion and missing-value calculation.
4. HCF/GCD and LCM for three positive integers.
5. Powers and real nth roots, with negative-base domain checks.
6. Logarithms for a user-selected valid base.
7. One-variable linear equation solver.
8. Sine, cosine and tangent from a degree input, with tangent singularities handled explicitly.
9. Circle sector area, arc length and chord length.
10. Binomial probability for exactly, at most and at least a selected number of successes.

Every module includes declared inputs, a formula, assumptions, limitations and a numerical reference vector. Additional boundary tests cover invalid fractions, zero proportion divisors, non-unique linear equations, invalid logarithm bases, non-real roots and invalid binomial ranges. These are deterministic mathematical tools; results are subject to floating-point precision and stated model assumptions.

## Phase 3 — Mathematics batch 2 (28 December 2026)

Eight further deterministic Mathematics calculators were added, taking the live registry from 384 to **392**:

1. Geometric sequence nth term and finite sum.
2. Simultaneous two-variable linear equation solver using Cramer’s rule.
3. Rectangle area, perimeter and diagonal.
4. Cylinder volume, curved surface area and total surface area.
5. Sphere volume and surface area.
6. Triangle solver for two sides and their included angle (SAS / cosine rule).
7. Standard-normal probability between two z-scores using a documented numerical approximation.
8. 2×2 matrix determinant and inverse.

All eight modules include reference cases and explicit mathematical/domain limitations. Additional tests reject singular linear systems and matrices, degenerate triangle angles, invalid sequence lengths and reversed normal-probability bounds. The standard-normal result is an approximation, not an exact symbolic evaluation.

## Phase 2 completion — SGRcalc 0.25.0

Phase 2 is complete. The platform foundation now has a reconciled 16-parent / 133-subcategory taxonomy, a 2,000-record planned backlog, exact 15–16 planned entries per subcategory, parent-level coverage metadata, and a fail-closed mapping for all 392 live calculator modules. Planned backlog entries remain separate from working calculators.

The registry regression suite loads all 392 live modules and checks their reference outputs, assumptions and calculation steps. Natural-language search includes deterministic routing, Indian number parsing, Hinglish aliases, typo tolerance, arithmetic and unit conversion; 100 representative query variants are covered by automated tests. Chromium browser smoke tests exercise the home shortcuts, Finance hierarchy, category search, calculation routes and mobile layout before GitHub Pages deployment.

The strategic 2,000-calculator allocation is now reconciled with the catalogue breadth: Mathematics 120; Finance 185; Business & Management 120; Mechanical Engineering 120; Civil & Structural Engineering 135; Construction & Architecture 120; Electrical & Electronics 120; Energy & Utilities 120; Chemical & Process Engineering 120; Manufacturing & Industry 120; Science & Research 120; Computing & IT 120; Transport & Logistics 120; Agriculture & Natural Resources 120; Health & Medicine 120; Education & Everyday Life 120. Combined phase targets are 120, 185, 120, 120, 255, 240, 240, 240, 240 and 240 respectively for Phases 3–12.

## SGRcalc parent categories and 2,000-calculator programme

The public-facing product and GitHub repository are **SGRcalc**. Repository: `bobthebuilder5513/SGRcalc`. GitHub Pages: `https://bobthebuilder5513.github.io/SGRcalc/`.

The catalogue now uses a parent → subcategory hierarchy with 16 main categories and 133 subcategories. Finance is one main category and contains GST & Indirect Tax, Income Tax, Loans & EMI, Banking, Accounting, Economics, Investments, Business Finance, Costing & Pricing, Payroll, Insurance and Foreign Exchange. GST and loans are not separate top-level categories.

The home page opens with two quick tools: the existing Basic Calculator and the existing GST invoice calculator. The remaining parent categories are browsable and searchable. The category library lets users choose a main category, choose one of its subcategories, and search within that parent.

`src/catalog/calculator-backlog.json` contains **2,000 uniquely identified planned calculator entries** assigned to parent categories and subcategories. These entries are a development backlog, not 2,000 working calculators. The application currently has 392 registered calculators. Planned entries must not be counted or shown as functional until each has deterministic calculation logic, explicit inputs/units, assumptions, valid-domain checks, independent reference tests, source records and limitations.

The registry contract lives in `src/catalog/registry.schema.json`. Calculator lifecycle states are `planned`, `in-development`, `implemented`, `tested`, `verified` and `published`. Run `npm test` and `npm run catalog:check` before deployment.

## Development sequence

1. Maintain the completed parent/child mapping for all 392 live modules; automated tests fail on unknown category labels.
2. Continue formula, units, domain, source and independent-reference review of the existing library.
3. Implement calculators from the 2,000-entry backlog in tested batches, starting with Finance and everyday tools, then Mathematics, engineering, construction, manufacturing, science and other domains.
4. Release each batch only after deterministic tests, browser tests and review of assumptions and limitations.
5. Keep the implemented count separate from the planned backlog count at all times.

The 2,000-calculator objective is a committed product target, not a claim that 2,000 functional tools already exist. The site must never return invented numeric results for an unimplemented entry.


### SGRcalc 0.17.0 — RCC & Structural Design batch 1

Nine preliminary structural calculators have been added:

1. Rectangular singly reinforced RCC beam flexure.
2. RCC beam vertical shear stirrup spacing.
3. One-way slab flexural reinforcement per metre strip.
4. Short tied column concentric axial capacity screen.
5. Isolated footing preliminary plan sizing from service load and allowable bearing pressure.
6. Reinforcement development length.
7. Reinforcement area and spacing conversion.
8. Straight lap-length arithmetic.
9. Rectangular RCC member concrete volume.

These tools are deliberately scoped. Beam/slab flexure uses a singly reinforced rectangular-section model and user-entered neutral-axis limit ratio. Beam shear requires user-entered concrete shear strength and maximum permissible shear stress. Column capacity is only the simplified short tied, concentric axial expression. Footing sizing is only a preliminary service-pressure area estimate. None of these outputs is a complete code-compliant structural design or a substitute for load-path analysis, serviceability, detailing, ductile design, geotechnical checks or qualified engineer approval.

Reference vectors are embedded in the registry and are executed by the application's regression harness. Browser smoke automation is included in the release gate; independent structural-engineering review remains outstanding. Historical release checkpoint — functional registry count: **121**; planned backlog remains separate.


### SGRcalc 0.18.0 — Finance & Economics batch 1

Eight deterministic finance calculators have been added to the registry:

1. Effective annual interest rate from nominal rate and compounding frequency.
2. Exact real return after inflation using the Fisher relation.
3. Fixed-deposit maturity estimate with selectable compounding frequency.
4. Monthly savings contribution required to reach a future target.
5. Maximum loan principal supported by a chosen EMI budget.
6. One-time loan prepayment impact with EMI held constant.
7. Loan payoff comparison with an additional fixed monthly payment.
8. Discounted payback period for five annual cash flows.

The loan tools use a transparent fixed-rate, monthly-compounding model. Deposit and savings tools are mathematical estimates, not bank-product quotations. The discounted payback tool reports -1 when the investment is not recovered within its five-year horizon. All eight modules include embedded reference vectors; boundary and invalid-input tests cover the new finance batch.

Historical release checkpoint — functional registry count: **121 unique modules**. The 2,000 planned backlog remains separate.


### SGRcalc 0.19.0 — Combined Phase 5–7 batch 1

Twelve calculators have been added across Business & Management, Mechanical Engineering and Civil/Structural/Construction:

**Phase 5 — Business & Management**
1. Tiered sales commission.
2. Marketing ROAS and gross-profit contribution.
3. Customer acquisition cost and gross-profit payback.
4. Sales funnel conversion rates.

**Phase 6 — Mechanical Engineering**
5. Rolling bearing basic L10 life.
6. Hydraulic cylinder force and speed.
7. Pneumatic cylinder free-air consumption.
8. Power screw jack torque and handle force.

**Phase 7 — Civil, Structural, Construction & Architecture**
9. Masonry block and mortar quantity.
10. Staircase step geometry and concrete volume.
11. Road pavement layer volume and material tonnage.
12. Rankine active earth pressure on a retaining wall.

The new tools are registered under their parent/subcategory navigation paths and included in browser smoke coverage. Each has an embedded numerical reference case and explicit model assumptions. The bearing, cylinder, screw-jack and retaining-wall tools are screening calculations, not complete component or structural designs.

Historical release checkpoint — functional registry count: **121 unique modules**. The planned 2,000-entry catalogue remains separate.


### 0.20.0 — Taxonomy audit and guided calculations

All live calculator category labels are checked against the parent/subcategory catalogue. Unknown labels no longer silently default to Mechanical Engineering. The three-phase motor-current tool is classified under Electrical & Electronics → Electrical Machines. The percentage-change tool now supports reverse calculations when only the original value and percentage, new value and percentage, or absolute difference and percentage are known. Unneeded fields are hidden to keep the form focused.


## SGRcalc 0.21.0 — Finance & Economics batch 2

Added nine deterministic calculators:

1. Loan amortization and total-interest schedule summary, with selectable payment frequency and zero-rate handling.
2. Flat-rate versus reducing-balance loan comparison.
3. Effective annual borrowing cost after user-entered upfront fees, solved from the loan cash flows.
4. CPI/price-index inflation and purchasing-power adjustment using user-supplied comparable index values.
5. Price elasticity using the midpoint method, preserving the signed elasticity.
6. GDP deflator from nominal and real GDP.
7. Working-capital requirement estimated from COGS, credit sales/purchases and inventory/receivable/payable days.
8. Written-down-value depreciation estimate with a residual-value floor.
9. Foreign-exchange conversion after a user-entered provider spread and fixed fee.

Each module includes assumptions, limitations and a reference vector. Finance and Economics tools use user-entered rates, index values and fees; they do not fetch bank offers, official economic series, live FX quotes or jurisdiction-specific tax/depreciation rules. The effective borrowing-cost calculation assumes a single net disbursement and equal month-end EMIs.

Functional registry count: **141 unique calculators** (11 base modules + 130 added registry modules). The 2,000-entry planned backlog remains separate.


### Current release verification

The 0.21.0 release gate passed **232 calculation tests**, validated the 16-parent/133-subcategory taxonomy and 2,000 planned backlog records, passed Chromium browser smoke tests with no page errors, and verified the live GitHub Pages deployment. The test harness currently asserts all **149 registered calculators** are loaded and their reference cases return finite numeric outputs.


## SGRcalc 0.22.0 — Business & Management batch 2

Added eight deterministic business calculators:

1. Customer lifetime value using undiscounted gross-profit contribution, LTV:CAC and acquisition payback.
2. Break-even ROAS and required ROAS for a user-entered target profit.
3. Weighted sales pipeline forecast using user-entered deal probabilities.
4. Customer churn, gross retention and net customer growth.
5. Average order value, units per order and revenue per unit.
6. Revenue per employee and payroll-to-revenue ratio.
7. Sales target attainment, daily run rate and required remaining pace.
8. Earned-value project performance (SV, CV, SPI, CPI, EAC, ETC, VAC and TCPI where defined).

The tools use user-entered operating data and explicit assumptions. Pipeline forecasts are expected values, CLV is a simplified undiscounted gross-profit model, sales run-rate assumes a constant pace, and earned-value forecasts depend on a valid approved baseline and objective progress measurement. PMI's earned-value definitions are cited in the Project Management reference notes.

Functional registry count: **149 unique calculators**. Planned backlog remains 2,000 and is not counted as implemented.


### SGRcalc 0.22.0 release verification

The 0.22.0 release gate passed **243 calculation tests**, validated the 16-parent/133-subcategory taxonomy and all 2,000 planned backlog records, passed Chromium browser smoke tests with no page errors, and verified the live Pages deployment. The automated calculation harness includes all **149 registered calculators**.


## SGRcalc 0.23.0 — Mechanical Engineering batch 2

Added eight deterministic mechanical calculators:

1. Exact open-belt length and small/large pulley wrap angles.
2. Exact crossed-belt length and wrap angle.
3. Roller-chain length in pitches, rounded to an even link count.
4. Solid shaft minimum diameter from transmitted torque, service factor and allowable shear stress (torsion-only lower bound).
5. Hydraulic pump delivered flow, hydraulic output power, shaft input power and drive torque.
6. Hydraulic motor output speed, torque and power.
7. Compressed-air receiver fill time with continuous demand using an isothermal free-air mass balance.
8. Compressor specific power and specific energy from measured input power and FAD.

The belt tools use pitch-line diameters and ideal two-pulley geometry. The shaft tool is torsion-only, not complete shaft design. Hydraulic pump/motor formulas are referenced to Parker's hydraulic catalogue. Receiver fill time assumes constant FAD/demand and isothermal gas behavior; compressor specific-power comparisons require matching pressure and test conditions.

Functional registry count: **157 unique calculators**. The 2,000 planned backlog remains separate and is not counted as implemented.


## SGRcalc 0.24.0 — Civil & Construction batch 2

Added eight deterministic quantity-estimation tools:

1. Rectangular beam formwork contact area (two sides and soffit).
2. Rectangular column four-face formwork area.
3. Slab soffit plus user-entered exposed-edge formwork area.
4. Plaster mortar volume, cement bags and sand quantity from a user-entered mix ratio.
5. Paint quantity and container count from product coverage and coats.
6. Sloped-side excavation volume using a trapezoidal cross-section.
7. Loose backfill volume from compaction reduction and wastage.
8. Roof rainwater harvest yield and tank storage check.

These are quantity estimates, not structural designs. Formwork excludes supports and complex interfaces; plaster dry-volume factor and paint coverage are user-entered assumptions; earthwork bulking/compaction must be confirmed by site testing; rainwater yield uses user-entered rainfall and runoff coefficient.

Functional registry count: **165 unique calculators**. The 2,000 planned backlog remains separate.


### SGRcalc 0.24.0 release verification

The 0.24.0 release gate passed **265 calculation tests**, validated the 16-parent/133-subcategory taxonomy and all 2,000 planned backlog records, passed Chromium browser smoke tests with no page errors, and verified the live Pages deployment. The automated calculation harness includes all **165 registered calculators**.


### SGRcalc 0.25.0 — Phase 2 platform and catalogue completion

Closed Phase 2 by reconciling the 16-parent/133-subcategory taxonomy, the 2,000-entry planned backlog, per-subcategory and per-parent coverage metadata, and all 392 live registry modules. Strengthened catalogue validation and regression tests, added exact coverage assertions, and verified natural-language search and responsive browser flows in CI. The 2,000 planned entries are not counted as working calculators.
