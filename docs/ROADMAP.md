# SGRcalc — Universal Calculator Development Roadmap

## Product structure
SGRcalc uses a parent-category → subcategory hierarchy. Finance is one parent and contains GST and indirect tax, income tax, loans and EMI, banking, accounting, economics, investments, business finance, costing and pricing, payroll, insurance, and foreign exchange. Users should not have to navigate to separate top-level categories for GST, economics or loans.

The active taxonomy is `src/catalog/categories.json`: 16 main categories and 132 subcategories.

## Current verified baseline
- Product-facing name: SGRcalc.
- Existing functional deterministic calculators: 82.
- Home page quick actions: Basic Calculator and GST Calculator.
- Parent categories: 16.
- Subcategories: 132.
- Planned calculator backlog: 2,000 unique records in `src/catalog/calculator-backlog.json`.
- Functional calculator count is 82 after three Finance batches, three Mathematics batches, the first Business & Management batch and the first Construction & Architecture batch.

The 2,000 backlog rows are planning records, not 2,000 working calculators. Do not create fake buttons or return guessed results for planned tools.

## Release lifecycle
1. `planned` — scoped and assigned to a parent and subcategory.
2. `in-development` — formula, units, assumptions and implementation being built.
3. `implemented` — deterministic calculation logic exists.
4. `tested` — reference, boundary, invalid-input and extreme-value tests pass.
5. `verified` — trustworthy source and independent expected-value checks are recorded.
6. `published` — visible as a working tool after review.

A calculator must not skip lifecycle gates. Planned records must not be counted as implemented.

## Build programme

Finance batches 1 and 2 are implemented: simple and compound interest, CAGR, ROI, NPV, outstanding loan balance, break-even/target profit, gross margin/markup, simple payback, straight-line depreciation, inventory turnover, liquidity ratios, cash conversion cycle, receivable days, DSCR and debt-to-equity. Continue with GST invoice variants, loan amortization/prepayment, accounting, economics and cash-flow tools.
1. Regression-test and migrate all 50 existing calculators into the formal universal registry.
2. Complete formula, unit, valid-domain, assumptions, limitations, source and independent-reference audits.
3. Build the Finance parent first, including GST, loans/EMI, accounting, economics, banking, investments and costing.
4. Build the Mathematics and everyday calculator libraries.
5. Expand in controlled batches through mechanical, civil/structural, electrical, chemical/process, construction, manufacturing, energy, science, IT, logistics, agriculture, healthcare and education.
Mathematics batches 1–3 are implemented: percentage change, weighted average, ratio simplification/allocation, arithmetic-sequence sums, circle geometry, Heron triangle area, Pythagorean theorem, quadratic roots, descriptive statistics, independent-event probability, permutations/combinations and z-scores.

Business & Management batch 1 is implemented: sales target attainment, EOQ, reorder point with safety stock and supplier landed-cost comparison.

Construction & Architecture batch 1 is implemented: rectangular concrete volume, reinforcement bar weight, masonry block quantity and floor tile quantity.

6. Each batch must include functional deterministic code, UI integration, reference cases, edge tests, source records and documentation.
7. Keep the implemented, tested, verified and planned counts separate and automatically derived from actual registry data.

## Accuracy and safety
- Never fabricate formulas, material properties, tax rates, standards editions or source citations.
- Tax and GST calculators must clearly expose assumptions, tax period/jurisdiction and exclusions; do not imply filing or legal advice.
- Distinguish exact arithmetic from estimates and simplified models.
- Record units, assumptions, valid domains, limitations, standards editions and source dates.
- Medical, structural, electrical, fire-protection, pressure-equipment and other safety-critical outputs require qualified professional review and applicable local regulatory verification.
