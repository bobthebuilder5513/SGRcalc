# SGRcalc — Master Development Roadmap

## Product objective

Build SGRcalc as a deterministic, searchable calculator platform spanning engineering, finance, business, science and everyday use.

- Target: **2,000 functional calculators**.
- Taxonomy: **16 main categories and 133 subcategories**.
- Application: static web app published through GitHub Pages.
- Repository: `bobthebuilder5513/SGRcalc`; product and repository names are aligned. GitHub Pages: `https://bobthebuilder5513.github.io/SGRcalc/`.
- Planned catalogue entries are not working calculators and must never be counted as implemented.

## Master 12-phase programme

| Phase | Scope | Target |
|---|---|---:|
| 1 | Core application architecture and calculation foundation | Platform |
| 2 | Catalogue, taxonomy, registry, search and calculation platform | Platform |
| 3 | Mathematics | 120 |
| 4 | Finance & Economics | 185 |
| 5 | Business & Management | 120 |
| 6 | Mechanical Engineering | 120 |
| 7 | Civil, Structural, Construction & Architecture | 255 |
| 8 | Electrical, Electronics, Energy & Utilities | 240 |
| 9 | Chemical, Process, Manufacturing & Industry | 240 |
| 10 | Science, Research & Computing | 240 |
| 11 | Transport, Logistics, Agriculture & Natural Resources | 240 |
| 12 | Health, Education & Everyday Life | 240 |
| | **Total** | **2,000** |

### Category-level allocation

| Main category | Target |
|---|---:|
| Mathematics | 120 |
| Finance & Economics | 185 |
| Business & Management | 120 |
| Mechanical Engineering | 120 |
| Civil & Structural Engineering | 135 |
| Electrical & Electronics | 120 |
| Chemical & Process Engineering | 120 |
| Construction & Architecture | 120 |
| Manufacturing & Industry | 120 |
| Energy & Utilities | 120 |
| Science & Research | 120 |
| Computing & IT | 120 |
| Transport & Logistics | 120 |
| Agriculture & Natural Resources | 120 |
| Health & Medicine | 120 |
| Education & Everyday Life | 120 |
| **Total** | **2,000** |

Phase 7 combines Civil & Structural Engineering with Construction & Architecture. Phase 8 combines Electrical & Electronics with Energy & Utilities. Phase 9 combines Chemical & Process Engineering with Manufacturing & Industry. Phase 10 combines Science & Research with Computing & IT. Phase 11 combines Transport & Logistics with Agriculture & Natural Resources. Phase 12 combines Health & Medicine with Education & Everyday Life.

## Current verified repository baseline

- Registered deterministic calculator modules in `index.html`: **374 unique IDs**.
- Main categories: **16**.
- Subcategories: **133**.
- Planned backlog: **2,000 unique entries**.
- Every subcategory must have at least 15 planned entries.
- Current release version: **0.25.0**.
- The 2,000-entry backlog currently covers all 133 subcategories with 15–16 planned entries each. The declared coverage metadata is reconciled to the actual taxonomy. Category assignment is fail-closed: unknown calculator labels are not silently placed under Mechanical Engineering. Every live calculator category is checked against the parent/subcategory taxonomy in automated tests.

The 374 functional modules are spread across Finance (141), Business & Management (120), Mechanical Engineering (42), Civil/Structural/Construction (49), Mathematics (12), Electrical & Electronics (1) and Chemical/Process/Manufacturing (9). A category count is not the same as a completed phase: each phase target requires formula scope, inputs, units, assumptions, reference cases, edge tests, source records and documentation.

## Phase status

- **Phase 1 — Platform foundation:** baseline complete.
- **Phase 2 — Catalogue and platform capabilities:** complete — taxonomy, planned catalogue coverage, active registry mapping, search and browser release gates are reconciled.
- **Phase 3 — Mathematics:** partially implemented (12 registered modules).
- **Phase 4 — Finance & Economics:** partially implemented (141 registered modules); active workstream.
- **Phase 5 — Business & Management:** partially implemented (120 registered modules); active workstream.
- **Phase 6 — Mechanical Engineering:** partially implemented (42 registered modules); active workstream.
- **Phase 7 — Civil, Structural, Construction & Architecture:** partially implemented (49 registered modules); active workstream.
- **Phase 8 — Electrical, Electronics, Energy & Utilities:** partially implemented (1 registered module).
- **Phase 9 — Chemical, Process, Manufacturing & Industry:** partially implemented (9 registered modules).
- **Phases 10–12:** planned.

The current combined development package is **Phases 4–7**, as requested. The earlier civil-only Phase 1–4 tracker was a separate implementation subtrack and must not replace this master roadmap. Phase 3 remains tracked as partially complete and must not be reported complete.

## Calculator lifecycle and release gates

1. `planned` — scoped and assigned to a parent category and subcategory.
2. `in-development` — formula, units, assumptions and implementation are being built.
3. `implemented` — deterministic calculation logic exists and is connected to the UI.
4. `tested` — reference, boundary, invalid-input and extreme-value tests pass.
5. `verified` — trustworthy sources and independent expected-value checks are recorded.
6. `published` — visible as a working tool after review.

Do not skip lifecycle gates. Keep planned, implemented, tested, verified and published counts separate.

## Development requirements

Every calculator batch must include:
- Deterministic formula implementation; no AI-generated numeric answers.
- Named inputs, units, valid domains and input validation.
- Outputs with explicit units.
- Formula steps, assumptions and limitations.
- Reference test vectors plus boundary and invalid-input tests.
- Source records with applicable standard edition/date where relevant.
- Category/subcategory mapping and searchable UI integration.
- Updated documentation and release notes.

For engineering calculators, distinguish preliminary estimates from complete code-based design. Structural, electrical, medical, pressure-equipment and other safety-critical outputs require qualified professional review and applicable local regulatory verification.

## Immediate work order

1. Maintain the completed 2,000-entry backlog and its exact parent/subcategory coverage metadata.
2. Keep the calculation, catalogue, browser and deployment release gates green.
3. Continue the combined Phases 4–7 programme in controlled batches: Finance & Economics, Business & Management, Mechanical Engineering, and Civil/Structural/Construction.
4. Reconcile each implemented module to its category allocation and lifecycle status.
5. Update this tracker after each accepted batch; never report deployment as live until GitHub Actions and the deployed-site smoke test pass.

## Accuracy boundaries

- Never fabricate formulas, material properties, tax rates, standards editions or citations.
- Tax tools must expose jurisdiction, tax period and assumptions; they are arithmetic aids, not filing or legal determinations.
- Distinguish exact arithmetic from empirical estimates and simplified models.
- Record units, assumptions, valid domains, limitations, source editions and dates.
- Vendor-specific equipment performance requires user-supplied or traceable manufacturer data; generic equations do not replace vendor curves or site testwork.


## Phase 4 delivery record — Finance batch 1

Eight calculators are now registered with formula metadata, inputs, assumptions, limitations and reference vectors:
- Effective annual rate (nominal-to-effective compounding).
- Real return after inflation (exact Fisher relation).
- Fixed-deposit maturity estimate.
- Monthly savings required for a target amount.
- Maximum loan principal from an EMI budget.
- One-time principal prepayment impact.
- Extra monthly payment loan payoff comparison.
- Five-year discounted payback.

The new loan amortization comparisons assume a constant nominal annual rate, monthly compounding, end-of-month payments and unchanged EMI. They exclude lender fees, penalties, rate resets and contract-specific allocation rules. The FD and savings calculators are generic mathematical estimates, not bank-product quotes or tax calculations.

At the 0.21.0 checkpoint, the registry had 141 unique modules: Phase 3 Mathematics 12; Phase 4 Finance & Economics 32; Phase 5 Business & Management 12; Phase 6 Mechanical Engineering 34; Phase 7 Civil/Structural/Construction 41; Phases 8–9 combined 10. These are historical checkpoint counts, not the current 0.22.0 registry. These are registry counts, not a declaration that the phases are complete or professionally verified.


## Phase 5–7 delivery record — batch 1

**Phase 5 — Business & Management (4 new):** tiered sales commission; marketing ROAS and gross-profit contribution; customer acquisition cost and payback; sales funnel conversion.

**Phase 6 — Mechanical Engineering (4 new):** rolling-bearing L10 life; hydraulic cylinder force and speed; pneumatic cylinder free-air consumption; power screw jack torque and handle force.

**Phase 7 — Civil/Structural/Construction (4 new):** masonry block and mortar quantity; staircase geometry and concrete volume; road pavement layer quantity; Rankine active earth pressure on a retaining wall.

The new business tools use clearly defined numerator/denominator and attribution bases. Mechanical and civil tools are bounded screening calculations with stated exclusions; they do not certify component selection or structural safety. The expanded browser smoke test checks that the tools appear in their intended parent/subcategory paths.

Current registered module counts: Phase 4 = 32, Phase 5 = 20, Phase 6 = 42, Phase 7 = 49. The Phase 4–7 combined work package has 143 registered modules against an 840-module strategic allocation (about 17.0%). These are registered tools, not all independently verified professional designs.


## SGRcalc 0.20.0 — Taxonomy and usability correction

- Audited every category label used by the live calculator registry against the 16-parent, 133-subcategory taxonomy.
- Removed the unsafe default that silently placed unknown labels under Mechanical Engineering; unknown labels are now excluded from category counts and fail the automated taxonomy test.
- Moved three-phase motor current to Electrical & Electronics → Electrical Machines; shaft torque remains under Mechanical Engineering → Motors & Drives.
- Simplified home-page category cards to show subcategory and working-tool counts rather than a dense line of every subcategory.
- Rebuilt Percentage Change & Absolute Difference with guided input modes: original + new, original + percentage, new + percentage, or absolute difference + percentage. Unneeded inputs are hidden and reverse calculations return the missing values.
- Added reference tests for forward, reverse-increase and reverse-decrease cases.


## Phase 4 delivery record — Finance & Economics batch 2 (0.21.0)

Nine calculators added to the Finance parent:
- Loans & EMI: amortization schedule summary; flat-rate versus reducing-balance comparison; effective annual borrowing cost after upfront fees.
- Economics: CPI inflation and purchasing-power adjustment; midpoint price elasticity; GDP deflator.
- Business Finance & Cash Flow: working-capital requirement from inventory, receivable and payable days.
- Accounting & Bookkeeping: written-down-value depreciation estimate.
- Foreign Exchange & Trade Finance: currency conversion after spread and fixed fees.

The modules use explicit user-entered rates, index values, day metrics and fees. No live bank offer, official index series, FX quote or jurisdiction-specific tax/depreciation rule is embedded. Fee-inclusive borrowing cost assumes a single net disbursement and equal month-end instalments. Functional registry count after the batch: **141**; Phase 4 Finance & Economics count: **32**. Phase 4 remains in progress.


## Registry-count reconciliation — 0.21.0

The earlier 121-module figure counted only calls to the `addM()` registration helper and omitted the 11 foundational modules declared directly in the initial `M` array. The live registry therefore had 132 modules before the 0.21.0 batch, not 121. The nine new Finance & Economics calculators bring the actual live registry to **141 unique module IDs**. The test harness now evaluates the complete registry, including the nine RCC modules that were previously declared after the test harness's calculation-core boundary.

0.21.0 checkpoint counts: Mathematics 12; Finance & Economics 32; Business & Management 12; Mechanical Engineering 34; Civil/Structural/Construction 41; Electrical & Electronics 1; Chemical/Process/Manufacturing 9. These counts summed to 141 at that checkpoint. The 0.22.0 registry now has 149 modules, with Business & Management increased to 20; the active Phase 4–7 work package contains **127 registered modules** (15.1%).


## Phase 5 delivery record — Business & Management batch 2 (0.22.0)

Eight calculators added: gross-profit customer lifetime value and LTV:CAC; break-even and target ROAS; weighted sales pipeline; customer churn/retention; average order value; revenue per employee/payroll ratio; sales run-rate; and earned-value project controls. Category placement: Marketing Metrics, Sales & Revenue, Operations & Productivity and Project Management. PMI earned-value definitions are referenced for the EVM tool. Business & Management now has **20 registered modules**; the Phase 4–7 combined work package has **127 registered modules** (15.1% of its 840-module allocation). Registration is not phase completion or professional verification.

## Registry count — 0.22.0

The live registry contains **149 unique module IDs**: 141 at the previous verified checkpoint plus eight Business & Management additions. The calculation harness asserts this exact count and runs each module's reference cases with finite numeric-output checks.


## 0.22.0 release-gate verification

The 0.22.0 commit passed **243/243 calculation tests**, all 149 registered module reference-output checks, JavaScript syntax, taxonomy/backlog validation, Chromium browser smoke tests with no page errors, and GitHub Pages live-site verification. The 2,000 planned catalogue records remain separate from the 149 functional modules.


## Phase 6 delivery record — Mechanical Engineering batch 2 (0.23.0)

Eight modules added: exact open-belt geometry and wrap; exact crossed-belt geometry and wrap; roller-chain length/even-link selection; torsion-only shaft diameter sizing; hydraulic pump flow, power and torque; hydraulic motor speed, torque and power; compressed-air receiver fill time; and compressor specific power/energy. They are mapped under Gearboxes & Power Transmission, Machine Design, Pumps & Hydraulics and HVAC & Airflow. Hydraulic equations cite Parker's hydraulic catalogue. Mechanical Engineering now has **42 registered modules**; the combined Phase 4–7 work package has **135 registered modules** (16.1% of the 840-module allocation).

## Registry count — 0.23.0

The live registry contains **157 unique module IDs**: 149 at the 0.22.0 checkpoint plus eight Mechanical Engineering additions. The calculation harness asserts the exact registry size and checks finite numeric outputs for all module reference cases.


## Phase 7 delivery record — Civil & Construction batch 2 (0.24.0)

Eight quantity tools added: beam, column and slab formwork; plaster mortar materials; paint procurement; sloped-side excavation; loose backfill conversion; and roof rainwater harvest/storage. Category placement is Construction & Architecture → Concrete & Reinforcement, Masonry & Walls and Painting & Finishes, plus Civil & Structural Engineering → Earthwork & Quantity Surveying and Water & Drainage. Civil/Structural/Construction now has **49 registered modules**. The Phase 4–7 work package contains **143 registered modules** (17.0% of its 840-module allocation).

## Registry count — 0.24.0

The live registry contains **165 unique module IDs**: 157 at the 0.23.0 checkpoint plus eight Civil & Construction additions. The automated harness asserts the exact registry size and checks finite numeric outputs for all registered reference cases.


## 0.24.0 release-gate verification

The 0.24.0 checkpoint passed **265/265 calculation tests**, all 165 registered module reference-output checks, JavaScript syntax, taxonomy/backlog validation, Chromium browser smoke tests with no page errors, and GitHub Pages live-site verification. The 2,000 planned catalogue records remain separate from the 165 functional modules.


## Phase 2 closeout — 0.25.0

Phase 2 is complete. The live catalogue contains 16 unique parent categories and 133 unique subcategories. The planned catalogue contains exactly 2,000 unique records, all explicitly marked planned and not implemented. Coverage is exactly 15–16 entries per subcategory; declared metadata records the actual totals for every parent category and is checked against the data by `npm run catalog:check`.

The live JavaScript registry contains **374 unique working calculator modules**. All active legacy category labels map explicitly to a valid parent/subcategory; unknown labels fail the taxonomy regression rather than falling back to an arbitrary category. The calculation test harness checks all registered modules and their embedded reference cases. Natural-language search is covered by 100 representative query variants, including Hinglish loan phrases, Indian number formats, typo tolerance, direct arithmetic and unit conversion. Chromium smoke tests verify the landing page, Basic and GST shortcuts, Finance parent/child navigation, search, calculator routes and mobile layout.

The 2,000 planned entries are a roadmap catalogue, not live functionality. Phase 3–12 targets now reconcile to the actual catalogue allocation: 120, 185, 120, 120, 255, 240, 240, 240, 240 and 240 respectively. Phase completion still requires deterministic implementation, domain and boundary tests, source/assumption documentation and appropriate professional review; registry count alone is not a completion claim.

The Phase 2 closeout release passed JavaScript syntax checks, the calculation regression suite, strict catalogue validation, Chromium browser smoke tests, responsive screenshot capture, GitHub Pages deployment and live-site verification. The active Phase 4–7 work package currently contains 352 registered modules: Finance 141, Business & Management 120, Mechanical Engineering 42 and Civil/Structural/Construction 49.
