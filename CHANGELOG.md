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
