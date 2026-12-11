# MechaniCalc

MechaniCalc is a deterministic scientific, mechanical and industrial calculation workbench. It is designed as an expandable engineering calculation registry: each calculation has named inputs, explicit units, a formula, calculation steps, outputs, assumptions, limitations and regression tests.

## Current calculation library

The current build contains **46 registered calculators** across:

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
- Commercial tools retained from the previous version: GST arithmetic, EMI and manufacturing cost per tonne.

It also includes a universal calculation contract, a dimensional quantity-expression engine, a multi-root equation solver, simultaneous linear-system solver, three-scenario comparison, SVG input-sweep graphs and connected Engineering Studio templates (Drive train, Air system, Pump and pipe). The original scientific calculator, unit converter, formula builder, local history, natural-language routing and printable calculation reports remain available.

## New calculation platform capabilities

- **Universal engine:** registered calculators share a stable execution/result contract with finite-output checks, formula metadata, assumptions, references and timestamps.
- **Dimensional intelligence:** unit registry supports canonical base conversion and typed quantity arithmetic. Addition/subtraction require matching dimensions; multiplication/division combine dimensions; powers and square roots validate dimensional exponents. Engineering input fields accept compatible unit suffixes.
- **Equation solver:** scans a user-selected range for multiple real roots, brackets sign changes, checks stationary points for repeated roots and solves simultaneous linear systems with pivoted Gaussian elimination.
- **Scenario analysis:** compare three input cases for one calculation and inspect every returned output side by side.
- **Graphs:** sweep a selected input and plot each finite output using dependency-free SVG.
- **Engineering Studio:** run linked multi-step workflows. Current templates connect Motor torque → Gearbox → Shaft torsion; Duct flow → Duct pressure loss → Fan power; and Pump duty → Pipe loss, with an additional suction NPSH check.

### Current dimensional coverage boundary

The typed quantity engine performs intermediate-operation dimensional checks in its expression evaluator and equation solver. Registered legacy calculator functions are still implemented as their existing numeric formulas; the universal engine validates their declared inputs and finite outputs but does not yet instrument every internal arithmetic operation in all 46 functions. Unsupported unit labels are not silently guessed. Root searches are numerical and range/sample dependent, so they are not a proof that every possible root has been found.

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
3. Keep the workflow at `.github/workflows/deploy.yml`.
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
tests/calculations.test.js         Reference, edge-case and registry tests
docs/FORMULA_CATALOG.md            Formula list, reference basis and validation notes
AUDIT.md                           Current audit findings and open work
SECURITY.md                        Security notes
.github/workflows/deploy.yml       Test and GitHub Pages deployment
```

## Universal Calculator Ecosystem

The application now includes a searchable taxonomy of **50 industries and 250 subcategories**. The home screen lets users search and open an industry; the Industries & Tools library supports three distinct filters: global calculator search, industry/subcategory search, and search within the selected industry. Existing working calculators are mapped into their relevant industries. Industries without a published calculator remain visible as catalogue areas and are not counted as implemented tools.

The taxonomy lives in `src/catalog/industries.json`. The registry contract in `src/catalog/registry.schema.json` requires explicit inputs, outputs, formula assumptions, independent tests, source records and limitations. Calculator lifecycle states are `planned`, `in-development`, `implemented`, `tested`, `verified` and `published`.

Run `npm test` for the existing calculation regression suite and catalogue contract tests. Run `npm run catalog:check` to validate the 50-industry taxonomy. The 2,000+ calculator target remains a development objective; it is not the current implemented count. New tools must pass the documented formula, source, edge-case and independent-reference gates before publication.
