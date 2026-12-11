# MechaniCalc formula and calculation registry

This catalogue describes the calculations currently exposed in the application. Each calculator shows its equation, inputs with units, intermediate steps, outputs, assumptions and limitations. It is a growing engineering reference library, not a claim that every possible machine design calculation is already covered.

**Validation status:** each listed calculator has at least one deterministic regression vector in tests/calculations.test.js. Passing a regression vector verifies software implementation against that expected case; it does **not** independently certify the engineering model, its applicability, a design code or a real machine. Independent engineering review and reference-source verification remain required before safety-critical or commercial use.

| ID | Category | Calculator | Core equation shown in app | Reference basis / validation route |
|---|---|---|---|---|
| torque | Motors | Motor shaft torque | T = 30000·P / (π·N)  (≈ 9549.3·P / N) | General engineering relation; independent review pending. |
| current | Motors | Three-phase motor current | I = P·1000 / (√3 · V · cosφ · η) | General engineering relation; independent review pending. |
| gear | Gearbox | Gearbox ratio and output torque | i = N_in / N_out ;  T_out = T_in · i · η | General engineering relation; independent review pending. |
| duct | Airflow | Duct airflow and velocity pressure | Q = (π·D²/4)·v ;  Qn = Q·(273.15/T)·(p/101.325) ;  p_v = ½·ρ·v² | General engineering relation; independent review pending. |
| fan | Airflow | Fan or blower power | P_air = Q·Δp ;  P_shaft = P_air / η | General engineering relation; independent review pending. |
| pump | Pumps | Pump hydraulic and shaft power | P_h = ρ·g·Q·H ;  P_shaft = P_h / η ;  P_motor = P_shaft·SF | General engineering relation; independent review pending. |
| dp | Airflow | Duct pressure drop (Darcy–Weisbach) | Δp = (f·L/D + ΣK)·ρ·v²/2 ;  Re = ρ·v·D/μ ;  f = 0.25 / [log10(ε/3.7D + 5.74/Re^0.9)]² | General engineering relation; independent review pending. |
| bearing | Bearings | Bearing L10 life | L10 = (C/P)^p  [million rev] ;  L10h = L10·10⁶ / (60·n) | General engineering relation; independent review pending. |
| gst | GST | GST invoice split | Exclusive: GST = base·r ;  Inclusive: base = amount·100/(100+r) | General engineering relation; independent review pending. |
| emi | Finance | Loan EMI | EMI = P·r·(1+r)ⁿ / ((1+r)ⁿ − 1),  r = annual rate / 1200 | General engineering relation; independent review pending. |
| cost | Costing | Manufacturing cost per MT | Variable/MT = raw + kWh·tariff + fuel + labour + media + maint + packing ;  break-even = fixed ÷ (price − variable) | General engineering relation; independent review pending. |
| shaft-torsion | Shaft Design | Solid / hollow shaft torsional stress | τmax = 16 T Dₒ / [π (Dₒ⁴ − Dᵢ⁴)] | Shigley’s Mechanical Engineering Design; Machinery’s Handbook. |
| shaft-combined | Shaft Design | Shaft combined bending and torsion | σb = 32M/(πd³); τ = 16T/(πd³); σVM = √(σb² + 3τ²) | Shigley’s Mechanical Engineering Design; Machinery’s Handbook. |
| beam-udl | Structural Mechanics | Simply supported beam — full-span UDL | Mmax = wL²/8; δmax = 5wL⁴/(384EI) | Hibbeler, Mechanics of Materials; standard Euler–Bernoulli beam theory. |
| beam-cantilever | Structural Mechanics | Cantilever beam — end point load | δ = FL³/(3EI); Mroot = FL | Hibbeler, Mechanics of Materials; standard Euler–Bernoulli beam theory. |
| column-euler | Structural Mechanics | Euler column buckling load | Pcr = π²EI/(KL)² | Hibbeler, Mechanics of Materials; standard Euler–Bernoulli beam theory. |
| key-design | Shaft Design | Parallel key — shear and crushing check | τ = 2T/(d b L); σc = 4T/(d h L) | Shigley’s Mechanical Engineering Design; Machinery’s Handbook. |
| bolt-group | Fasteners | Bolt group — direct tensile load | σ = F/(nA); FoS = Sproof/σ | Shigley’s Mechanical Engineering Design; Machinery’s Handbook. |
| spring | Machine Elements | Helical compression spring rate and stress | k = Gd⁴/(8D³n); τ = K₍w₎·8FD/(πd³) | Shigley’s Mechanical Engineering Design; Machinery’s Handbook. |
| flywheel-energy | Machine Elements | Flywheel energy exchanged | ΔE = ½I(ω₁² − ω₂²) | Shigley’s Mechanical Engineering Design; Machinery’s Handbook. |
| belt-drive | Drives | Belt drive speed, velocity and power tension | n₂ = n₁D₁/D₂(1−s); v = πD₁n₁/60 | Machinery’s Handbook; manufacturer drive-design catalogues. |
| chain-drive | Drives | Roller chain drive ratio and speed | n₂ = n₁z₁/z₂; v = pz₁n₁/60 | Machinery’s Handbook; manufacturer drive-design catalogues. |
| spur-gear | Gears | Spur gear geometry and mesh forces | d = mz; a = m(z₁+z₂)/2; Ft = 2T/d | ISO 6336 / AGMA gear-rating methods for full design; Shigley for basic geometry and force relations. |
| gear-forces | Gears | Gear tooth force from torque and pitch diameter | Ft = 2T/d; Fr = Ft tanφ; Fa = Ft tanβ | ISO 6336 / AGMA gear-rating methods for full design; Shigley for basic geometry and force relations. |
| screw-jack | Machine Elements | Power screw lifting torque | T = W·dm/2 · tan(φ + λ); λ = atan(l/(πdm)) | Shigley’s Mechanical Engineering Design; Machinery’s Handbook. |
| hydraulic-cylinder | Hydraulics | Hydraulic cylinder force and speed | F = pAη; v = Q/A | Fluid Power with Applications; manufacturer cylinder data. |
| pneumatic-cylinder | Pneumatics | Pneumatic cylinder theoretical force | F = p·πD²/4 | Fluid Power with Applications; manufacturer cylinder data. |
| reynolds-pipe | Fluid Mechanics | Pipe Reynolds number and flow regime | Re = ρvD/μ | Crane Technical Paper 410; standard Darcy–Weisbach and Reynolds relations. |
| pipe-loss | Fluid Mechanics | Liquid pipe friction pressure loss | Δp = f(L/D)(ρv²/2) + ΣK(ρv²/2) | Crane Technical Paper 410; standard Darcy–Weisbach and Reynolds relations. |
| npsha | Pumps | Pump available NPSH | NPSHa = (pₛ−pᵥ)/(ρg) + z − hL | Hydraulic Institute guidance and pump manufacturer curves. |
| fan-affinity | Airflow | Fan affinity laws — speed change | Q₂/Q₁=N₂/N₁; Δp₂/Δp₁=(N₂/N₁)²; P₂/P₁=(N₂/N₁)³ | ASHRAE Fundamentals; fan manufacturer performance curves. |
| compressor-power | Compressors | Compressor ideal gas power estimate | P = k/(k−1)·p₁Q₁[(p₂/p₁)^((k−1)/k)−1]/η | Perry’s Chemical Engineers’ Handbook; compressor manufacturer maps. |
| thermal-expansion | Thermal Engineering | Linear thermal expansion | ΔL = αL₀ΔT | Perry’s Chemical Engineers’ Handbook; standard heat-transfer relations. |
| heat-duty | Thermal Engineering | Sensible heat duty | Q̇ = ṁ·cp·ΔT | Perry’s Chemical Engineers’ Handbook; standard heat-transfer relations. |
| lmtd | Thermal Engineering | Heat exchanger LMTD and area estimate | LMTD = (ΔT₁−ΔT₂)/ln(ΔT₁/ΔT₂); A = Q/(U·F·LMTD) | Perry’s Chemical Engineers’ Handbook; standard heat-transfer relations. |
| dryer-evap | Drying | Dryer water evaporation and thermal duty | m_evap = m_solid[Xᵢ−Xₒ]; Q ≈ m_evap·λ + sensible heat | Perry’s Chemical Engineers’ Handbook; drying equipment vendor heat and mass balances. |
| mill-critical | Grinding Mills | Ball mill critical speed and operating speed | Nc = 42.3/√(D−d); Nop = %Nc·Nc | Bond comminution theory; SME Mineral Processing Handbook; mill manufacturer data. |
| bond-energy | Grinding Mills | Bond ball-mill specific energy estimate | W = 10·Wi·(1/√P₈₀ − 1/√F₈₀) | Bond comminution theory; SME Mineral Processing Handbook; mill manufacturer data. |
| mill-charge | Grinding Mills | Ball mill media charge mass estimate | V = πD²L/4; Mcharge = V·J·ρbulk | Bond comminution theory; SME Mineral Processing Handbook; mill manufacturer data. |
| conveyor-power | Bulk Handling | Belt conveyor drive power estimate | P = Fv/η; F = f·m·g·L + m·g·H | CEMA belt-conveyor guidance and screw/bucket conveyor manufacturer design data. |
| screw-conveyor | Bulk Handling | Screw conveyor theoretical capacity | vₐ = pitch·rpm/60; Q = A·fill·vₐ·3600·ρ | CEMA belt-conveyor guidance and screw/bucket conveyor manufacturer design data. |
| bucket-elevator | Bulk Handling | Bucket elevator theoretical capacity | Q = Vbucket·(60v/s)·fill·ρ | CEMA belt-conveyor guidance and screw/bucket conveyor manufacturer design data. |
| weld-fillet | Fabrication | Fillet weld direct shear capacity check | Aₜ = 0.707aL; τ = F/Aₜ | AWS welding design references; governing fabrication code. |
| pressure-vessel | Pressure Equipment | Thin-wall cylindrical vessel required thickness | t = pD/(2SE−p) + corrosion allowance | ASME BPVC Section VIII must govern code design; displayed relation is only a simplified estimate. |
| unbalance-force | Rotordynamics | Rotating unbalance force | F = Uω² | ISO 21940 balance standards and rotordynamics references. |
| power-torque | Motors | Power, torque and rotational speed relation | P = Tω; T = 9550P/N | General engineering relation; independently verify for the application. |

## Design and calculation rules

1. Use SI units internally wherever practical; the field label states the input and output units. Do not assume a value is in a different unit from the one shown.
2. Every result is deterministic: the same validated inputs produce the same numerical result. Natural-language matching only routes to a calculator; it must not invent missing inputs or replace the formula engine.
3. Every result should retain the formula, intermediate steps, input values, assumptions, limitations and a report reference.
4. A theoretical equation is not a complete machine design. Real selection may require duty/service factors, fatigue, transient loads, material certificates, manufacturing tolerances, lubrication, thermal limits, dynamic behavior, code rules, vendor curves and site conditions.
5. Where a vendor curve or code-specific factor is needed, the app must request the actual source data rather than silently substituting a generic value.
6. Unknown or unsupported calculation requests must be reported as unsupported or incomplete; the app must not fabricate a result.

## Reference library for independent review

- Shigley’s Mechanical Engineering Design and Machinery’s Handbook: shafts, keys, fasteners, springs, gears and machine elements.
- Hibbeler, Mechanics of Materials: beam deflection, bending and column stability fundamentals.
- Crane Technical Paper No. 410: pipe flow and pressure-loss methods.
- ASHRAE Handbook—Fundamentals: air properties, airflow and duct system methods.
- Hydraulic Institute standards and pump manufacturer curves: pump selection, NPSH and operating limits.
- Perry’s Chemical Engineers’ Handbook: heat transfer, thermodynamics and drying mass/energy balances.
- Bond comminution theory and SME mineral-processing references: grinding energy; mill-specific design must additionally use testwork and vendor data.
- CEMA publications and equipment manufacturer data: bulk-material handling.
- ISO 6336 / AGMA gear-rating methods, ISO 281 bearing-life methods, ISO 21940 balancing and ASME BPVC: use the applicable current edition and all required design clauses for code-based work.

The references above are a review roadmap, not evidence that each formula has already been checked against a specific edition or clause. The pressure-vessel calculator is explicitly a simplified thin-wall estimate and must never be represented as ASME code design.

 
## Finance batch — SGRcalc 0.8.0

- **CAGR:** `[(Ending / Beginning)^(1 / years) − 1] × 100`. Assumes positive comparable beginning and ending values; smooths intermediate volatility.
- **ROI:** `(Ending value − Initial investment) / Initial investment × 100`. No time-value adjustment; use a cash-flow method when timing matters.
- **Five-year NPV:** `−Initial investment + Σ(CFₜ / (1 + r)^t)`, with five annual year-end cash flows and constant annual discount rate. Not an IRR calculation.
- **Loan balance:** `P(1+r)^k − EMI × [((1+r)^k − 1) / r]`; zero-rate case uses straight-line principal reduction. Assumes fixed rate and equal monthly instalments.

Reference basis: standard corporate-finance and time-value-of-money methods; validate cash-flow definitions, tax treatment and financing assumptions for each real investment decision.


## Finance and working-capital batch — SGRcalc 0.9.0

- **Simple payback:** \`Initial investment / Annual net cash inflow\`. Assumes a constant positive inflow and ignores discounting and cash flows after recovery.
- **Straight-line depreciation:** \`(Asset cost − Salvage value) / Useful life\`. Book value is cost less accumulated depreciation; tax conventions, impairment and component accounting are excluded.
- **Inventory turnover:** \`COGS / Average inventory\`; days inventory = \`365 / turnover\`. Inputs must cover the same period and valuation basis.
- **Liquidity ratios:** current ratio = \`Current assets / Current liabilities\`; quick ratio = \`(Current assets − Inventory) / Current liabilities\`; working capital = \`Current assets − Current liabilities\`. The quick ratio excludes inventory only in this simplified calculation.

Reference basis: OpenStax Principles of Accounting volumes 1 and 2 for depreciation, inventory and liquidity-ratio concepts; conventional corporate-finance payback definition. Tool outputs are analytical ratios, not a substitute for accounting policy or statutory reporting.


## Cash-flow and leverage batch — SGRcalc 0.9.1

- **Cash conversion cycle:** \`Days inventory outstanding + Days sales outstanding − Days payable outstanding\`. All three day metrics must be calculated on a consistent basis.
- **Receivables collection days:** \`Average accounts receivable / Net credit sales × Days in period\`. Uses net credit sales, not total sales where cash sales are material.
- **DSCR:** \`CFADS / (Scheduled principal repayment + Interest)\`. CFADS and debt service must cover the same period. Lender covenants may impose thresholds above 1.0.
- **Debt-to-equity:** \`Interest-bearing debt / Shareholders equity\`. The companion debt ratio is defined here as debt / (debt + equity), not total liabilities / total assets.

These are management-analysis ratios. The definition of debt, CFADS and reporting period must be aligned with the lender's loan agreement and the entity's accounting policies.


## Mathematics batch 1 — SGRcalc 0.10.0

- **Percentage change:** \`(New − Original) / Original × 100\`. Original value must be positive; this is not percentage-point change.
- **Weighted average:** \`Σ(value × weight) / Σ(weight)\`. Values must share a unit; weights are non-negative with a positive sum.
- **Ratio simplification:** divide both positive integer terms by their greatest common divisor. Optional total allocation uses each simplified part divided by total parts.
- **Arithmetic sequence:** \`aₙ = a₁ + (n−1)d\`; \`Sₙ = n(a₁+aₙ)/2\`. Requires a positive integer term count.

Reference basis: OpenStax Contemporary Mathematics for percentage/proportional reasoning and arithmetic sequences; OpenStax Introductory Statistics for weighted means. These calculators implement the stated mathematical definitions directly.


## Mathematics batch 2 — SGRcalc 0.11.0

- **Circle:** diameter = \`2r\`; circumference = \`2πr\`; area = \`πr²\`.
- **Heron triangle area:** \`s=(a+b+c)/2\`; \`A=√[s(s−a)(s−b)(s−c)]\`. Strict triangle inequality is enforced.
- **Right triangle:** \`c=√(a²+b²)\`; acute angles use inverse tangent in degrees.
- **Quadratic roots:** \`Δ=b²−4ac\`; \`x=(−b±√Δ)/(2a)\`. Negative discriminants are represented by real part and imaginary magnitude.

Reference basis: standard Euclidean geometry and algebra relations as covered in OpenStax mathematics texts. Side lengths must use consistent units; geometry assumes ideal Euclidean shapes.


## Mathematics batch 3 — SGRcalc 0.12.0

- **Descriptive statistics:** mean = \`Σx/n\`; population SD = \`√[Σ(x−μ)²/n]\`; sample SD = \`√[Σ(x−x̄)²/(n−1)]\`. This implementation accepts five observations.
- **Independent events:** intersection = \`P(A)P(B)\`; union = \`P(A)+P(B)−P(A)P(B)\`. Independence is an explicit assumption.
- **Permutations and combinations:** \`nPr=n!/(n−r)!\`; \`nCr=n!/[r!(n−r)!]\`. n and r are integers, 0≤r≤n; n≤170 to keep factorials finite.
- **Z-score:** \`z=(x−μ)/σ\`; σ must be positive. No normal-distribution percentile is inferred.

Reference basis: OpenStax Introductory Statistics and standard discrete mathematics definitions. Probability formulas are conditional on the independence assumption stated in the tool.


## Business & Management batch 1 — SGRcalc 0.13.0

- **Sales attainment:** \`Actual / Target × 100\`; variance = actual − target; growth = \`(Actual − Previous) / Previous × 100\`. Periods and revenue basis must be comparable.
- **EOQ:** \`√(2DS/H)\`, where D is annual demand, S is ordering cost/order and H is annual holding cost/unit. Assumes constant demand, fixed ordering/holding costs, instantaneous replenishment and no shortages/discounts.
- **Reorder point:** \`Average daily demand × Lead time + Safety stock\`. Safety stock is a separate planning input.
- **Supplier landed comparison:** \`Purchase price/unit + Freight/unit + Other direct costs/unit\`. Compares only normalized comparable quotes; tax, finance, quality, credit terms and scope differences are excluded.

Reference basis: conventional operations-management inventory control and sales-management definitions. Supplier decisions require like-for-like specifications, commercial terms and risk assessment beyond the arithmetic.


## Construction & Architecture batch 1 — SGRcalc 0.14.0

- **Concrete volume:** \`Length × Width × Thickness\`; wastage is added as a user-entered percentage. Rectangular geometry only.
- **Reinforcement weight:** \`d²/162 kg/m\` approximate Indian estimating relation; total weight = unit weight × bar length × count × (1 + wastage%).
- **Masonry blocks:** net wall area divided by modular block face area, where modular dimensions include the mortar joint; opening area is deducted and the quantity is rounded up after wastage.
- **Floor tiles:** floor area divided by tile module area, where tile module includes grout joint; quantity is rounded up after cutting/breakage allowance.

These are quantity-estimation tools only. They do not perform structural design, reinforcement detailing, bond-pattern design or project-specific waste analysis.
