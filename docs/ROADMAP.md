# Universal Calculator Ecosystem — Development Roadmap

## Product direction
MechaniCalc is the host application for a universal calculator ecosystem spanning the 50 industries in `src/catalog/industries.json`. The catalogue is a taxonomy and planning structure, not a claim that every listed industry already has a working calculator.

## Current baseline
- Existing deterministic MechaniCalc library: 46 registered calculators (per current project README).
- Industry taxonomy: 50 industries and 250 subcategories.
- Existing application modules and regression tests remain the source of truth for currently implemented calculators.
- New calculators must be added to the registry only with working logic, input validation, units, outputs, assumptions, limitations, source records and independent reference tests.

## Calculator lifecycle
1. `planned` — scoped and assigned to an industry/subcategory; no working calculation is implied.
2. `in-development` — formula and implementation being built.
3. `implemented` — deterministic calculation logic exists.
4. `tested` — required regression and edge-case tests pass.
5. `verified` — trustworthy source and independent expected-value checks are recorded.
6. `published` — visible in the production application after quality review.

A calculator must not skip lifecycle gates. Never label a planned category as a completed calculator.

## Work sequence
1. Preserve and regression-test the existing 46 calculator library.
2. Finish formula/source/assumption audits for existing tools; safety-critical tools receive priority review.
3. Establish the universal registry, dimensional unit contract, validation and test harness.
4. Add genuine calculators in batches, starting with mathematics, unit conversion and everyday tools, then civil/construction, structural, mechanical and electrical engineering.
5. Expand into industrial, scientific, business, healthcare and other industries.
6. Add technical reference databases, scenario analysis, batch calculations, reports, offline behavior and localization only when each feature is fully functional.
7. Run automated tests, browser smoke tests, accessibility checks and release checks before publishing.

## Accuracy and safety
- Never fabricate formulas, material properties, standards editions or source citations.
- Distinguish exact arithmetic from estimates and simplified models.
- Record units, assumptions, valid domains, limitations, standards editions and source dates.
- Medical, structural, electrical, fire-protection, pressure-equipment and other safety-critical outputs require qualified professional review and applicable local regulatory verification.
- The 2,000+ target is a long-term catalogue objective, not the current implemented count.
