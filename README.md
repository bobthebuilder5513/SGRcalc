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

It also retains the scientific expression calculator, unit converter, custom formula builder, local history, natural-language routing and printable calculation reports.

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
tests/calculations.test.js         Reference, edge-case and registry tests
docs/FORMULA_CATALOG.md            Formula list, reference basis and validation notes
AUDIT.md                           Current audit findings and open work
SECURITY.md                        Security notes
.github/workflows/deploy.yml       Test and GitHub Pages deployment
```
