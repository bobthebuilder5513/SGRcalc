# Changelog

## 0.3.0 — Mechanical calculation library expansion

- Expanded the registered calculation library from 11 to 46 calculators.
- Added shaft design, structural mechanics, keys, bolts, springs, flywheels, belt/chain drives, gear forces, power screws, hydraulic/pneumatic cylinders, Reynolds and pipe-loss calculations, NPSHa, fan affinity, compressor power, thermal calculations, heat exchanger LMTD, dryer mass/energy balance, ball-mill calculations, conveyor capacity/power, weld checks, thin-wall shell estimate and rotating unbalance.
- Added formula catalogue and explicit reference/validation limitations.
- Added regression coverage for registry integrity, finite outputs and selected invalid domains.
- Updated engineering search and calculation reports to include references and assumptions.

## 0.5.0 — 2026-12-11

- Added a searchable 50-industry catalogue with 250 subcategories.
- Reworked the home screen to browse industries and search subcategories.
- Added separate global calculator, industry and selected-industry search.
- Mapped existing calculator disciplines into the industry taxonomy; unpopulated industries are clearly marked as catalogue areas.
- Added the universal registry schema, taxonomy validation, catalogue tests and development roadmap.
- Extended CI to validate the catalogue and smoke-test the new browser workflows before GitHub Pages deployment.

## 0.6.0 — 2026-12-11

- Renamed the product interface and metadata to SGRcalc while retaining the mechanicalc repository URL.
- Replaced flat industry navigation with 16 parent categories and 132 nested subcategories.
- Grouped GST, loans, economics, accounting, investment, taxation and business costing beneath the single Finance parent.
- Added Basic Calculator and GST Calculator quick-launch cards to the first page.
- Added a 2,000-entry uniquely identified planned calculator backlog, explicitly separate from working calculators.
- Updated category mapping for all existing calculator groups and added taxonomy/backlog validation and browser tests.

## 0.7.0 — 2026-12-11

- Added simple-interest and compound-interest calculators with explicit compounding frequency.
- Added break-even and target-profit analysis.
- Added gross profit, gross margin and markup calculations.
- Mapped the new interest calculators to Finance → Investments & Returns and profitability tools to Finance → Costing, Pricing & Profit.
- Increased the functional calculator count from 46 to 50; the 2,000 planned backlog remains separate.

 
## SGRcalc 0.8.0 — Finance and investment analysis batch

Added four deterministic calculators to the working registry:

1. Compound annual growth rate (CAGR), including declining-value cases.
2. Return on investment (ROI), separating net gain from percentage return.
3. Five-year net present value (NPV), discounting annual year-end cash flows.
4. Outstanding loan balance after a specified number of monthly instalments, including zero-interest handling.

Each calculator includes explicit inputs, formula steps, assumptions, limitations and reference test cases. The NPV tool is a fixed five-period model and is not an IRR solver. The loan balance tool assumes a constant nominal rate and equal monthly instalments.

Functional calculator count: 54. Planned backlog remains 2,000 and is not counted as implemented.


## SGRcalc 0.9.0 — Finance and working-capital batch

Added four deterministic calculators:

1. Simple payback period for a constant annual net cash inflow, with an explicit warning that it is undiscounted.
2. Straight-line depreciation with fractional elapsed periods, salvage-value checks and book value.
3. Inventory turnover and days inventory using same-period COGS and average inventory.
4. Current ratio, quick ratio and working capital, with balance-consistency and domain checks.

Added reference cases and invalid-domain tests. Functional calculator count: 58. The 2,000-entry planning backlog remains separate.


## SGRcalc 0.9.1 — Cash-flow and leverage batch

Added four deterministic business-finance calculators:

1. Cash conversion cycle from inventory, receivable and payable days.
2. Accounts receivable collection days using average receivables and net credit sales for the same period.
3. Debt service coverage ratio (DSCR) using CFADS divided by scheduled principal plus interest.
4. Debt-to-equity and debt ratio, with the denominator definitions explicitly disclosed.

Added reference cases, negative-cycle coverage and invalid-domain tests. Functional calculator count: 62. The 2,000 planned entries remain separate.


## SGRcalc 0.10.0 — Mathematics batch 1

Added four deterministic Mathematics calculators:

1. Percentage change with absolute difference and increase/decrease sign.
2. Three-value weighted average with non-negative weights and a positive total weight.
3. Two-part ratio simplification and optional proportional allocation.
4. Arithmetic-sequence nth term, finite sum and arithmetic mean.

Added reference and boundary tests. Functional calculator count: 66. Mathematics expansion has begun; the 2,000 planned entries remain separate.


## SGRcalc 0.11.0 — Mathematics batch 2

Added four deterministic geometry/algebra calculators:

1. Circle diameter, circumference and area from radius.
2. Triangle area using Heron's formula, with triangle-inequality validation.
3. Right-triangle hypotenuse, acute angles and area from perpendicular legs.
4. Quadratic equation solver supporting two real roots, repeated roots and complex-conjugate roots.

Added reference, boundary and invalid-domain tests. Functional calculator count: 70. The 2,000 planned entries remain separate.


## SGRcalc 0.12.0 — Mathematics batch 3

Added four deterministic statistics/probability calculators:

1. Five-observation descriptive statistics: mean, median, range and population/sample standard deviation.
2. Independent-event intersection, union and neither-event probabilities.
3. Permutations and combinations with n/r domain validation and a finite factorial bound.
4. Z-score from an observation, population mean and standard deviation.

Added reference and boundary tests. Functional calculator count: 74. The 2,000 planned entries remain separate.


## SGRcalc 0.13.0 — Business & Management batch 1

Added four deterministic business-management calculators:

1. Sales target attainment, variance and comparable-period growth.
2. Economic order quantity (EOQ), including order cycle and relevant annual costs.
3. Reorder point from average daily demand, lead time and explicit safety stock.
4. Two-supplier landed unit-cost comparison with order-level savings.

Added formula assumptions, reference and invalid-domain tests. Category mapping and browser navigation checks now cover Sales & Revenue and Procurement & Vendor Analysis. Functional calculator count: 78.


## SGRcalc 0.14.0 — Construction & Architecture batch 1

Added four deterministic construction quantity calculators:

1. Rectangular concrete volume with explicit wastage allowance.
2. Reinforcement bar weight using the common d²/162 kg/m estimating relation.
3. Masonry block quantity using net wall area, modular dimensions, openings and wastage.
4. Floor tile quantity using tile module dimensions, grout joint and cutting allowance.

Added reference cases, invalid-domain checks, category mappings and browser navigation tests. Functional calculator count: 82.


## 0.17.1 — RCC catalogue coverage and master roadmap reconciliation

- Added 15 planned RCC & Structural Design backlog records by reassigning planned entries from over-allocated subcategories; total planned backlog remains exactly 2,000.
- Reconciled planned coverage from 132 to all 133 active subcategories, with at least 15 planned entries in each.
- Reconciled documentation to the live 101-module registry and the 12-phase master programme.
- Corrected the catalogue coverage test description. Deployment remains pending the new GitHub Actions result.


## SGRcalc 0.18.0 — Finance & Economics batch 1

Added eight deterministic calculators for effective annual rate, inflation-adjusted real return, fixed-deposit maturity estimation, monthly savings goals, EMI-based maximum loan sizing, one-time loan prepayment impact, additional monthly loan payments and five-year discounted payback.

Added embedded reference vectors, invalid-domain and boundary tests, and explicit assumptions for monthly loan amortization and generic savings/deposit estimates. Functional registry count: **109 unique calculators**. Planned catalogue remains 2,000 entries and is not counted as implemented.


## SGRcalc 0.19.0 — Combined Phase 5–7 batch 1

Added 12 calculators across Business & Management (tiered commission, ROAS, CAC/payback, funnel conversion), Mechanical Engineering (bearing L10 life, hydraulic cylinder force/speed, pneumatic free-air consumption, screw-jack torque) and Civil/Structural/Construction (masonry mortar quantities, staircase concrete, pavement layer tonnage, Rankine active earth pressure).

Extended legacy category mapping and browser smoke coverage for the new parent/subcategory paths. Added reference vectors and domain/boundary tests. Functional registry count: **121 unique calculators**; planned catalogue remains 2,000.


## SGRcalc 0.21.0 — Finance & Economics batch 2

Added nine deterministic calculators: loan amortization summary; flat-rate versus reducing-balance loan comparison; fee-inclusive effective annual borrowing cost; CPI inflation and purchasing-power adjustment; midpoint price elasticity; GDP deflator; working-capital requirement from operating days; written-down-value depreciation; and FX conversion after spread and fees. Added reference vectors, boundary and invalid-input tests, and Finance taxonomy mappings for Economics and Foreign Exchange & Trade Finance. Functional registry count: **141 unique calculators**; the 2,000 planned entries remain separate. Registry reconciliation found 11 foundational modules declared directly in the initial M array that were omitted from the earlier addM-only count; the full test harness now covers all registered modules.


### Repository URL alignment

The GitHub repository was renamed to `bobthebuilder5513/SGRcalc`; the published Pages site is now `https://bobthebuilder5513.github.io/SGRcalc/`. The product name, repository name, schema reference and current documentation now use the same project identity.


### 0.21.0 verification result

Release-gate workflow completed: JavaScript syntax passed; **232/232 calculation tests passed**; all 141 registry modules were included in the test harness; 16-parent/133-subcategory taxonomy and 2,000 planned records validated; Chromium browser smoke passed with no page errors; GitHub Pages deployment and live-site verification passed at `https://bobthebuilder5513.github.io/SGRcalc/`.


## SGRcalc 0.22.0 — Business & Management batch 2

Added eight deterministic calculators: customer lifetime value and LTV:CAC; break-even and target ROAS; weighted sales pipeline forecast; customer churn and retention; average order value; revenue per employee and payroll ratio; sales target run-rate; and earned-value project performance. Added category mappings for Operations & Productivity and Project Management, plus reference and boundary tests. Functional registry count: **149 unique calculators**; the 2,000 planned backlog remains separate.


### 0.22.0 verification result

Release-gate workflow completed successfully: JavaScript syntax passed; **243/243 calculation tests passed**; all 149 live calculators were included in the numeric-output regression check; the 16-parent/133-subcategory taxonomy and 2,000 planned records validated; Chromium browser smoke passed with no page errors; and GitHub Pages deployment/live-site verification passed at `https://bobthebuilder5513.github.io/SGRcalc/`.


## SGRcalc 0.23.0 — Mechanical Engineering batch 2

Added eight deterministic calculators: exact open-belt length/wrap; exact crossed-belt length/wrap; roller-chain even-link length; torsion-only shaft diameter sizing; hydraulic pump flow/power/torque; hydraulic motor speed/torque/power; pneumatic receiver fill time; and compressor specific power/energy. Added reference vectors, invalid-domain tests and browser coverage for Mechanical Engineering category placement. Functional registry count: **157 unique calculators**; the 2,000 planned backlog remains separate.


## SGRcalc 0.24.0 — Civil & Construction batch 2

Added eight deterministic quantity calculators: beam formwork; column formwork; slab soffit/edge formwork; plaster mortar materials; paint quantity and container count; sloped-side excavation; loose backfill volume; and roof rainwater yield/storage. Added explicit category mapping for Painting & Finishes, reference vectors, invalid-input tests and browser coverage. Functional registry count: **165 unique calculators**; the 2,000 planned backlog remains separate.


### 0.24.0 verification result

Release-gate workflow passed: JavaScript syntax; **265/265 calculation tests**; all 165 registered calculators' numeric reference-output checks; taxonomy and 2,000-entry planned backlog validation; Chromium browser smoke with no page errors; and GitHub Pages deployment/live-site verification at `https://bobthebuilder5513.github.io/SGRcalc/`.


## SGRcalc 0.25.0 — Phase 2 platform and catalogue completion

- Reconciled the live calculator library at **374 unique modules** and retained fail-closed parent/subcategory mapping for every active category label.
- Strengthened catalogue validation to require 16 parent categories, 133 subcategories, exactly 2,000 unique planned records, and exactly 15–16 planned records per subcategory.
- Added per-parent planned-entry totals to catalogue metadata and automated checks that compare declared totals with actual records.
- Expanded catalogue regression coverage for exact taxonomy and coverage metadata. Existing registry and command-bar tests cover all 374 live modules, reference outputs, and 100 representative natural-language query variants.
- Reconciled Phase 3–12 target allocations with the actual 2,000-entry catalogue while keeping planned entries separate from working calculators.
- Verified browser workflows, responsive layouts and GitHub Pages deployment through the release workflow.

Phase 2 is complete. This release does not claim that the 2,000 planned entries are implemented or professionally verified.


### 0.25.0 verification result

GitHub Actions run `52307933326` passed **688/688 tests**, JavaScript syntax, strict catalogue validation, Chromium browser smoke, responsive screenshot capture, GitHub Pages deployment and live-site verification. Published site: `https://bobthebuilder5513.github.io/SGRcalc/`.
