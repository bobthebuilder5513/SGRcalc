const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const units = require('./units.js');
const workbench = require('./workbench.js');
const solver = require('./solver.js');
const studio = require('./studio.js');
const featureViews = require('./ui.js');
const charts = require('./charts.js');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const inlineScript = html.split('<script>')[1]?.split('</script>')[0];
assert.ok(inlineScript, 'index.html must contain the application script');
const calculationCore = inlineScript.slice(0, inlineScript.indexOf('/* ---------- state, history ---------- */'));
const context = vm.createContext({ console, Math, Number, Error, String, RegExp, Set, Object, Array, window: { MCUnits: units } });
vm.runInContext(`
  ${calculationCore}
  globalThis.core={ev,M,conv,U};
`, context);
const { ev, M, conv } = context.core;

for (const module of M) {
  for (const [inputs, outputIndex, expected, tolerance] of module.tests) {
    test(`${module.name}: reference case ${JSON.stringify(inputs)}`, () => {
      const actual = module.run(inputs).out[outputIndex][1];
      assert.ok(Math.abs(actual - expected) <= tolerance,
        `expected ${expected} ± ${tolerance}; received ${actual}`);
    });
  }
}

test('expression evaluator: precedence and right-associative exponentiation', () => {
  assert.equal(ev('2+3*4'), 14);
  assert.equal(ev('2^3^2'), 512);
  assert.equal(ev('-2^2'), -4);
  assert.equal(ev('(-2)^2'), 4);
  assert.equal(ev('2^-2'), 0.25);
});

test('expression evaluator: functions, percent and factorial', () => {
  assert.ok(Math.abs(ev('sin(30)') - 0.5) < 1e-12);
  assert.equal(ev('50%*200'), 100);
  assert.equal(ev('5!'), 120);
  assert.equal(ev('sqrt(81)+log(100)'), 11);
});

test('expression evaluator rejects unsupported characters instead of skipping them', () => {
  assert.throws(() => ev('2$+3'), /Invalid character/);
  assert.throws(() => ev('2@3'), /Invalid character/);
  assert.throws(() => ev('1 2'), /Unexpected/);
});

test('expression evaluator rejects division by zero and non-finite results', () => {
  assert.throws(() => ev('1/0'), /Division by zero/);
  assert.throws(() => ev('sqrt(-1)'), /finite number/);
});

test('unit conversions match reference values', () => {
  assert.ok(Math.abs(conv('Power', 1, 'hp', 'kW') - 0.7456998716) < 1e-10);
  assert.ok(Math.abs(conv('Pressure', 1, 'bar', 'psi') - 14.5037738) < 1e-6);
  assert.ok(Math.abs(conv('Temperature', 100, '°C', '°F') - 212) < 1e-10);
  assert.ok(Math.abs(conv('Length', 1, 'ft', 'mm') - 304.8) < 1e-10);
});

const readInSource = inlineScript.slice(
  inlineScript.indexOf('function readIn(m)'),
  inlineScript.indexOf('function compute()')
);
vm.runInContext(`
  globalThis.mockInputs = {};
  globalThis.document = { querySelector: (selector) => ({ value: String(mockInputs[selector.slice(3)] ?? '') }) };
  ${readInSource}
  globalThis.readInputs = readIn;
  globalThis.setMockInputs = (values) => { mockInputs = values; };
`, context);

test('engineering inputs reject gas temperatures below absolute zero', () => {
  const duct = M.find((module) => module.id === 'duct');
  context.setMockInputs({ D: '500', v: '18', T: '-300', p: '101.325' });
  assert.throws(() => context.readInputs(duct), /must be at least -273.149/);
});

test('EMI input rejects fractional-month tenure', () => {
  const emi = M.find((module) => module.id === 'emi');
  context.setMockInputs({ P: '100000', a: '9', n: '12.5' });
  assert.throws(() => context.readInputs(emi), /must be a whole number/);
});

test('calculation registry has unique IDs and reference cases', () => {
  const ids = M.map((module) => module.id);
  assert.equal(new Set(ids).size, ids.length, 'module IDs must be unique');
  assert.equal(M.length, 392, 'the complete registry must include all 392 live calculators');
  for (const module of M) {
    assert.ok(module.name && module.cat && module.f, `${module.id} needs name, category and formula`);
    assert.ok(Array.isArray(module.tests) && module.tests.length > 0, `${module.id} needs a reference test`);
    assert.ok(Array.isArray(module.as) && module.as.length > 0, `${module.id} needs assumptions/limitations`);
  }
});

test('all registered calculation reference cases return finite numeric outputs', () => {
  for (const module of M) {
    for (const [inputs] of module.tests) {
      const result = module.run(inputs);
      assert.ok(result && Array.isArray(result.out) && result.out.length, `${module.id} must return outputs`);
      for (const output of result.out) {
        assert.equal(typeof output[1], 'number', `${module.id}/${output[0]} must be numeric for report rendering`);
        assert.ok(Number.isFinite(output[1]), `${module.id}/${output[0]} must be finite`);
      }
      assert.ok(Array.isArray(result.steps) && result.steps.length, `${module.id} must expose calculation steps`);
    }
  }
});

test('Mathematics batch rejects invalid fraction, proportion and equation domains', () => {
  const fraction = M.find((module) => module.id === 'fraction-arithmetic');
  assert.throws(() => fraction.run({ a: 1, b: 0, op: 'add', c: 1, d: 2 }), /denominators must be positive/);
  assert.throws(() => fraction.run({ a: 1, b: 2, op: 'divide', c: 0, d: 3 }), /zero fraction/);
  const direct = M.find((module) => module.id === 'direct-proportion');
  assert.throws(() => direct.run({ x1: 0, y1: 4, x2: 8 }), /must not be zero/);
  const inverse = M.find((module) => module.id === 'inverse-proportion');
  assert.throws(() => inverse.run({ x1: 4, y1: 0, x2: 8 }), /must be non-zero/);
  const linear = M.find((module) => module.id === 'linear-equation-one-variable');
  assert.throws(() => linear.run({ a: 0, b: 5, c: 5 }), /no unique value/);
});

test('Mathematics batch rejects invalid logarithm, root and binomial domains', () => {
  const log = M.find((module) => module.id === 'logarithm-base');
  assert.throws(() => log.run({ x: 10, b: 1 }), /cannot equal 1/);
  const root = M.find((module) => module.id === 'power-and-root');
  assert.throws(() => root.run({ mode: 'root', x: -16, p: 2 }), /not a real result/);
  const binomial = M.find((module) => module.id === 'binomial-probability');
  assert.throws(() => binomial.run({ n: 5, k: 6, p: 50 }), /from 0 to n/);
});

test('Mathematics batch 2 rejects singular systems and invalid triangle geometry', () => {
  const simultaneous = M.find((module) => module.id === 'simultaneous-linear-two');
  assert.throws(() => simultaneous.run({ a1: 1, b1: 2, c1: 3, a2: 2, b2: 4, c2: 6 }), /No unique solution/);
  const triangle = M.find((module) => module.id === 'triangle-sas');
  assert.throws(() => triangle.run({ a: 5, b: 7, C: 180 }), /strictly between 0° and 180°/);
  const matrix = M.find((module) => module.id === 'matrix-determinant-inverse');
  assert.throws(() => matrix.run({ a: 1, b: 2, c: 2, d: 4 }), /singular/);
});

test('Mathematics batch 2 checks sequence and normal-distribution input order', () => {
  const sequence = M.find((module) => module.id === 'geometric-sequence');
  assert.throws(() => sequence.run({ a: 2, r: 3, n: 0 }), /1 to 500/);
  const normal = M.find((module) => module.id === 'standard-normal-probability');
  assert.throws(() => normal.run({ z1: 2, z2: -1 }), /must not exceed/);
});

test('hollow shaft rejects an impossible inside diameter', () => {
  const shaft = M.find((module) => module.id === 'shaft-torsion');
  assert.throws(() => shaft.run({ T: 100, Do: 40, Di: 40 }), /smaller than outside diameter/);
});

test('heat exchanger rejects crossed/non-positive terminal temperature differences', () => {
  const hx = M.find((module) => module.id === 'lmtd');
  assert.throws(() => hx.run({ Q: 100, U: 500, d1: 20, d2: -2, F: 1 }), /must be positive/);
});

test('dryer mass balance rejects final moisture above inlet moisture', () => {
  const dryer = M.find((module) => module.id === 'dryer-evap');
  assert.throws(() => dryer.run({ feed: 1000, mi: 5, mo: 8, lambda: 2600, sensible: 0, eta: 70 }), /must be lower/);
});

test('belt drive rejects 100 percent slip to prevent zero speed and infinite ratio', () => {
  const belt = M.find((module) => module.id === 'belt-drive');
  assert.throws(() => belt.run({ n1: 1440, D1: 200, D2: 500, s: 100, P: null }), /must be below 100%/);
});

test('thermal expansion accepts sub-zero Celsius temperatures', () => {
  const thermal = M.find((module) => module.id === 'thermal-expansion');
  const result = thermal.run({ L: 10, alpha: 12, T1: -20, T2: 20 });
  assert.ok(Math.abs(result.out[0][1] - 4.8) < 1e-12);
});


test('unit parser converts compatible values into calculator units', () => {
  const r = units.parseInput('1000 mm', 'm', ev);
  assert.equal(r.value, 1);
  assert.ok(Math.abs(units.parseInput('1.5 kW', 'W', ev).value - 1500) < 1e-9);
  assert.ok(Math.abs(units.parseInput('1 bar', 'kPa', ev).value - 100) < 1e-12);
  assert.equal(units.parseInput('32 °F', '°C', ev).value, 0);
  assert.ok(Math.abs(units.parseInput('1500rpm', 'rpm', ev).value - 1500) < 1e-9);
});

test('unit parser rejects dimension mismatches and unknown units', () => {
  assert.throws(() => units.parseInput('5 kg', 'm', ev), /Incompatible unit/);
  assert.throws(() => units.parseInput('5 furlongs', 'm', ev), /Invalid character|Unknown name|Unrecognized unit/);
  assert.throws(() => units.parseInput('5 mm', '', ev), /unitless/);
});

test('unit parser keeps unitless expressions unchanged', () => {
  assert.equal(units.parseInput('2+3*4', '', ev).value, 14);
});

test('engineering input parser accepts converted units and blocks wrong dimensions', () => {
  const thermal = M.find((module) => module.id === 'thermal-expansion');
  context.setMockInputs({ L: '1000 mm', alpha: '12', T1: '20', T2: '80' });
  const parsed = context.readInputs(thermal);
  assert.equal(parsed.v.L, 1);
  context.setMockInputs({ L: '1000 kg', alpha: '12', T1: '20', T2: '80' });
  assert.throws(() => context.readInputs(thermal), /Incompatible unit/);
});


test('universal calculation engine enforces a stable finite-output contract', () => {
  const module = M.find((item) => item.id === 'torque');
  const result = workbench.execute(module, { P: 75, N: 1450 });
  assert.equal(result.meta.id, 'torque');
  assert.equal(result.out[0][0], 'Torque');
  assert.ok(Number.isFinite(result.out[0][1]));
  assert.ok(result.meta.engineVersion);
});

test('dimensional formula engine checks intermediate addition and multiplication', () => {
  const result = workbench.evaluate('L+W', {
    L: workbench.Q(1, 'm'),
    W: workbench.Q(100, 'cm')
  });
  assert.ok(Math.abs(result.base - 2) < 1e-12);
  assert.deepEqual(Array.from(result.dim), [1, 0, 0, 0, 0]);
  assert.throws(() => workbench.evaluate('L+T', {
    L: workbench.Q(1, 'm'),
    T: workbench.Q(5, 's')
  }), /different dimensions/);
  const areaRoot = workbench.evaluate('sqrt(A)', { A: workbench.Q(4, 'm²') });
  assert.deepEqual(Array.from(areaRoot.dim), [1, 0, 0, 0, 0]);
  assert.ok(Math.abs(areaRoot.base - 2) < 1e-12);
});

test('dimensional unit registry converts additional engineering units', () => {
  assert.ok(Math.abs(units.convert(1000, 'µm', 'mm') - 1) < 1e-12);
  assert.ok(units.sameDimension('kW', 'W'));
  assert.equal(units.sameDimension('kg', 'm'), false);
});

test('equation solver finds multiple roots and solves simultaneous equations', () => {
  const roots = solver.solveExpression('x^2', {}, 'x', 4, ev, {
    min: -10, max: 10, samples: 400, tolerance: 1e-9
  }).map((item) => item.value);
  assert.equal(roots.length, 2);
  assert.ok(Math.abs(roots[0] + 2) < 1e-7);
  assert.ok(Math.abs(roots[1] - 2) < 1e-7);
  const repeated = solver.solveExpression('(x-1.234)^2', {}, 'x', 0, ev, { min: -2, max: 3, samples: 500, tolerance: 1e-8 });
  assert.equal(repeated.length, 1);
  assert.ok(Math.abs(repeated[0].value - 1.234) < 1e-5);
  const x = solver.solveLinearSystem([[2, 1], [1, -1]], [5, 1]);
  assert.ok(Math.abs(x[0] - 2) < 1e-12);
  assert.ok(Math.abs(x[1] - 1) < 1e-12);
  assert.throws(() => solver.solveLinearSystem([[1, 2], [2, 4]], [3, 6]), /singular/);
});

test('all linked engineering studio templates execute end-to-end', () => {
  for (const name of studio.presets) {
    const steps = studio.start(name);
    const results = studio.run(steps, M, workbench);
    assert.ok(results.length >= 2, name + ' should contain connected steps');
    for (const result of results) {
      assert.ok(result.out.length > 0, name + ' / ' + result.title + ' should return outputs');
      for (const output of result.out) assert.ok(Number.isFinite(output[1]));
    }
  }
});


test('advanced user-interface modules load and graph renderer emits SVG', () => {
  assert.equal(typeof featureViews.create, 'function');
  const svg = charts.lineChart({ title: 'Test', series: [{ name: 'y=x', points: [{ x: 0, y: 0 }, { x: 1, y: 1 }] }] });
  assert.match(svg, /<svg/);
  assert.match(svg, /polyline/);
});


test('CAGR calculator matches annualized growth reference and supports declining value', () => {
  const m=M.find(x=>x.id==='cagr');
  assert.ok(Math.abs(m.run({start:100000,end:180000,years:3}).out[0][1]-21.6440399115)<1e-8);
  assert.ok(m.run({start:100,end:80,years:2}).out[0][1]<0);
});
test('ROI calculator distinguishes gain from return percentage', () => {
  const m=M.find(x=>x.id==='roi');
  const r=m.run({cost:250000,value:310000});
  assert.equal(r.out[0][1],60000);
  assert.equal(r.out[1][1],24);
  assert.throws(()=>m.run({cost:0,value:100}),/positive|greater than zero/i);
});
test('five-year NPV calculator discounts each year-end cash flow', () => {
  const m=M.find(x=>x.id==='npv-five-year');
  const r=m.run({initial:100000,rate:10,cf1:30000,cf2:35000,cf3:40000,cf4:45000,cf5:50000});
  assert.ok(Math.abs(r.out[1][1]-48032.61078788704)<1e-6);
  const zero=m.run({initial:100,rate:0,cf1:20,cf2:20,cf3:20,cf4:20,cf5:20});
  assert.equal(zero.out[1][1],0);
});
test('loan outstanding balance matches amortization and validates payment count', () => {
  const m=M.find(x=>x.id==='loan-balance');
  const r=m.run({P:1000000,rate:9,months:120,paid:24});
  assert.ok(Math.abs(r.out[1][1]-864669.0519149201)<1e-5);
  assert.equal(m.run({P:1200,rate:0,months:12,paid:6}).out[1][1],600);
  assert.throws(()=>m.run({P:100000,rate:9,months:12,paid:13}),/cannot exceed/);
});


test('simple payback calculates recovery period and rejects non-positive inflows', () => {
  const m=M.find(x=>x.id==='simple-payback');
  const r=m.run({investment:250000,cash:75000});
  assert.ok(Math.abs(r.out[0][1]-3.3333333333)<1e-8);
  assert.throws(()=>m.run({investment:250000,cash:0}),/greater than zero/);
});
test('straight-line depreciation calculates fractional elapsed periods and validates salvage', () => {
  const m=M.find(x=>x.id==='straight-line-depreciation');
  const r=m.run({cost:500000,salvage:50000,life:5,elapsed:2.5});
  assert.equal(r.out[0][1],90000);
  assert.equal(r.out[2][1],275000);
  assert.throws(()=>m.run({cost:100,salvage:120,life:5,elapsed:1}),/cannot exceed/);
  assert.throws(()=>m.run({cost:100,salvage:0,life:5,elapsed:6}),/cannot exceed/);
});
test('inventory turnover and days inventory use same-period COGS and average inventory', () => {
  const m=M.find(x=>x.id==='inventory-turnover');
  const r=m.run({cogs:1200000,inventory:150000});
  assert.equal(r.out[0][1],8);
  assert.equal(r.out[1][1],45.625);
  assert.throws(()=>m.run({cogs:1200000,inventory:0}),/greater than zero/);
});
test('liquidity ratios calculate current and quick ratio and reject impossible inventory', () => {
  const m=M.find(x=>x.id==='liquidity-ratios');
  const r=m.run({assets:500000,inventory:100000,liabilities:250000});
  assert.equal(r.out[0][1],250000);
  assert.equal(r.out[1][1],2);
  assert.equal(r.out[2][1],1.6);
  assert.throws(()=>m.run({assets:100,inventory:120,liabilities:50}),/cannot exceed/);
  assert.throws(()=>m.run({assets:100,inventory:20,liabilities:0}),/greater than zero/);
});


test('cash conversion cycle combines inventory, receivable and payable days', () => {
  const m=M.find(x=>x.id==='cash-conversion-cycle');
  assert.equal(m.run({dio:45,dso:30,dpo:40}).out[0][1],35);
  assert.equal(m.run({dio:20,dso:10,dpo:40}).out[0][1],-10);
});
test('receivable days uses credit sales and period length', () => {
  const m=M.find(x=>x.id==='receivable-days');
  assert.ok(Math.abs(m.run({ar:200000,sales:2400000,days:365}).out[0][1]-30.4166666667)<1e-8);
  assert.throws(()=>m.run({ar:200000,sales:0,days:365}),/greater than zero/);
});
test('DSCR uses same-period CFADS and scheduled principal plus interest', () => {
  const m=M.find(x=>x.id==='dscr');
  const r=m.run({cfads:1500000,principal:900000,interest:300000});
  assert.equal(r.out[0][1],1.25);
  assert.equal(r.out[2][1],300000);
  assert.throws(()=>m.run({cfads:100,principal:0,interest:0}),/greater than zero/);
});
test('debt-to-equity and debt ratio disclose the capital structure basis', () => {
  const m=M.find(x=>x.id==='debt-equity');
  const r=m.run({debt:600000,equity:400000});
  assert.equal(r.out[0][1],1.5);
  assert.equal(r.out[1][1],60);
  assert.throws(()=>m.run({debt:600000,equity:0}),/greater than zero/);
});


test('percentage change supports forward and reverse inputs', () => {
  const m=M.find(x=>x.id==='percentage-change');
  assert.equal(m.run({mode:'compare',old:80,next:100}).out[1][1],25);
  assert.equal(m.run({mode:'compare',old:100,next:80}).out[1][1],-20);
  assert.throws(()=>m.run({mode:'compare',old:0,next:10}),/greater than zero/);
  assert.equal(m.run({mode:'from-original',old:200,pct:15}).out[0][1],30);
  assert.ok(Math.abs(m.run({mode:'from-new',next:230,pct:15}).out[2][1]-200)<1e-10);
  assert.ok(Math.abs(m.run({mode:'from-difference',diff:30,pct:15}).out[2][1]-200)<1e-10);
  assert.equal(m.run({mode:'from-original',old:200,pct:-15}).out[3][1],170);
  assert.throws(()=>m.run({mode:'from-difference',diff:0,pct:15}),/greater than zero/);
});
test('weighted average respects weights and supports negative values', () => {
  const m=M.find(x=>x.id==='weighted-average');
  assert.equal(m.run({v1:80,w1:20,v2:90,w2:30,v3:70,w3:50}).out[0][1],78);
  assert.equal(m.run({v1:-10,w1:1,v2:10,w2:1,v3:0,w3:0}).out[0][1],0);
  assert.throws(()=>m.run({v1:1,w1:0,v2:2,w2:0,v3:3,w3:0}),/weight must be greater/);
});
test('ratio simplifier reduces terms and allocates an optional total', () => {
  const m=M.find(x=>x.id==='ratio-simplifier');
  const r=m.run({A:24,B:36,total:100});
  assert.equal(r.out[0][1], 2);
  assert.equal(r.out[1][1], 3);
  assert.ok(Math.abs(r.out[5][1]-40)<1e-10);
  assert.ok(Math.abs(r.out[6][1]-60)<1e-10);
  assert.throws(()=>m.run({A:0,B:5,total:100}),/greater than zero/);
});
test('arithmetic sequence returns correct nth term and finite sum', () => {
  const m=M.find(x=>x.id==='arithmetic-sequence');
  const r=m.run({a:3,d:4,n:10});
  assert.equal(r.out[0][1],39);
  assert.equal(r.out[1][1],210);
  assert.equal(m.run({a:10,d:-2,n:5}).out[1][1],30);
  assert.throws(()=>m.run({a:1,d:1,n:0}),/positive integer/);
});


test('circle geometry returns circumference and area with consistent units', () => {
  const m=M.find(x=>x.id==='circle-geometry');
  const r=m.run({r:10});
  assert.ok(Math.abs(r.out[1][1]-62.8318530718)<1e-9);
  assert.ok(Math.abs(r.out[2][1]-314.159265359)<1e-9);
  assert.throws(()=>m.run({r:0}),/greater than zero/);
});
test('Heron triangle area validates triangle inequality', () => {
  const m=M.find(x=>x.id==='triangle-heron');
  assert.equal(m.run({a:3,b:4,c:5}).out[0][1],6);
  assert.throws(()=>m.run({a:1,b:2,c:3}),/valid triangle/);
});
test('Pythagorean calculator returns hypotenuse and angles', () => {
  const m=M.find(x=>x.id==='pythagorean');
  const r=m.run({a:3,b:4});
  assert.equal(r.out[0][1],5);
  assert.ok(Math.abs(r.out[2][1]-53.1301023542)<1e-8);
});
test('quadratic solver handles two real, repeated and complex roots', () => {
  const m=M.find(x=>x.id==='quadratic-roots');
  const real=m.run({a:1,b:-5,c:6});
  assert.equal(real.out[1][1],2);
  assert.equal(real.out[2][1],3);
  assert.equal(m.run({a:1,b:2,c:1}).out[3][1],0);
  const complex=m.run({a:1,b:0,c:1});
  assert.equal(complex.out[3][1],-1);
  assert.equal(complex.out[2][1],1);
  assert.throws(()=>m.run({a:0,b:2,c:1}),/must not be zero/);
});


test('descriptive statistics returns mean, median and both standard deviations', () => {
  const m=M.find(x=>x.id==='descriptive-statistics');
  const r=m.run({x1:2,x2:4,x3:4,x4:4,x5:5});
  assert.equal(r.out[1][1],3.8);
  assert.equal(r.out[2][1],4);
  assert.ok(Math.abs(r.out[6][1]-Math.sqrt(.96))<1e-10);
  assert.ok(Math.abs(r.out[7][1]-Math.sqrt(1.2))<1e-10);
});
test('independent-event probability calculates intersection, union and neither', () => {
  const m=M.find(x=>x.id==='independent-probability');
  const r=m.run({pA:40,pB:50});
  assert.equal(r.out[0][1],20);
  assert.equal(r.out[1][1],70);
  assert.equal(r.out[2][1],30);
});
test('permutations and combinations enforce selection domain', () => {
  const m=M.find(x=>x.id==='permutations-combinations');
  const r=m.run({n:5,r:2});
  assert.equal(r.out[0][1],20);
  assert.equal(r.out[1][1],10);
  assert.throws(()=>m.run({n:5,r:6}),/cannot exceed/);
});
test('z-score standardizes an observation and rejects zero deviation', () => {
  const m=M.find(x=>x.id==='z-score');
  assert.equal(m.run({x:85,mean:70,sd:10}).out[0][1],1.5);
  assert.throws(()=>m.run({x:85,mean:70,sd:0}),/greater than zero/);
});


test('sales performance calculates target attainment, variance and growth', () => {
  const m=M.find(x=>x.id==='sales-performance');
  const r=m.run({actual:1200000,target:1500000,previous:1000000});
  assert.equal(r.out[0][1],80);
  assert.equal(r.out[1][1],-300000);
  assert.equal(r.out[2][1],20);
  assert.throws(()=>m.run({actual:100,target:0,previous:100}),/target must be greater/);
});
test('EOQ calculates economic order size and annual relevant costs', () => {
  const m=M.find(x=>x.id==='economic-order-quantity');
  const r=m.run({D:10000,S:500,H:20});
  assert.ok(Math.abs(r.out[0][1]-Math.sqrt(500000))<1e-8);
  assert.ok(Math.abs(r.out[3][1]-r.out[4][1])<1e-8);
  assert.throws(()=>m.run({D:10000,S:500,H:0}),/greater than zero/);
});
test('reorder point combines lead-time demand and safety stock', () => {
  const m=M.find(x=>x.id==='reorder-point');
  const r=m.run({demand:40,lead:12,safety:150});
  assert.equal(r.out[0][1],480);
  assert.equal(r.out[1][1],630);
  assert.throws(()=>m.run({demand:0,lead:12,safety:150}),/greater than zero/);
});
test('supplier quote comparison uses normalized landed unit cost and order quantity', () => {
  const m=M.find(x=>x.id==='supplier-landed-compare');
  const r=m.run({qty:1000,aPrice:1500,aFreight:120,aOther:20,bPrice:1575,bFreight:50,bOther:10});
  assert.equal(r.out[0][1],1640);
  assert.equal(r.out[1][1],1635);
  assert.equal(r.out[7][1],5000);
  assert.throws(()=>m.run({qty:0,aPrice:1,aFreight:0,aOther:0,bPrice:1,bFreight:0,bOther:0}),/quantity must be greater/);
});


test('concrete volume calculates rectangular prism and wastage', () => {
  const m=M.find(x=>x.id==='concrete-volume');
  const r=m.run({L:10,W:5,T:.15,waste:5});
  assert.equal(r.out[0][1],7.5);
  assert.equal(r.out[2][1],7.875);
  assert.throws(()=>m.run({L:10,W:5,T:0,waste:5}),/greater than zero/);
});
test('reinforcement steel weight uses the d-squared over 162 estimate', () => {
  const m=M.find(x=>x.id==='rebar-weight');
  const r=m.run({d:12,length:12,count:10,waste:0});
  assert.ok(Math.abs(r.out[0][1]-144/162)<1e-10);
  assert.ok(Math.abs(r.out[2][1]-106.6666666667)<1e-8);
  assert.throws(()=>m.run({d:12,length:12,count:0,waste:0}),/positive/);
});
test('masonry block quantity deducts openings and includes wastage', () => {
  const m=M.find(x=>x.id==='masonry-blocks');
  const r=m.run({L:10,H:3,open:2,bw:400,bh:200,joint:10,waste:5});
  assert.equal(r.out[1][1],28);
  assert.equal(r.out[4][1],342);
  assert.throws(()=>m.run({L:10,H:3,open:30,bw:400,bh:200,joint:10,waste:5}),/smaller/);
});
test('tile quantity accounts for grout module and wastage', () => {
  const m=M.find(x=>x.id==='tile-quantity');
  const r=m.run({L:5,W:4,tl:600,tw:600,joint:3,waste:10});
  assert.equal(r.out[0][1],20);
  assert.equal(r.out[3][1],61);
  assert.throws(()=>m.run({L:5,W:4,tl:0,tw:600,joint:3,waste:10}),/greater than zero/);
});


test('Phase 4 finance batch: rate, savings and loan tools pass independent boundary checks',()=>{
 const ear=M.find(x=>x.id==='effective-annual-rate');
 assert.ok(Math.abs(ear.run({rate:0,periods:12}).out[0][1])<1e-12);
 assert.throws(()=>ear.run({rate:12,periods:0}),/period|greater|at least/i);
 const goal=M.find(x=>x.id==='savings-goal-monthly');
 assert.equal(goal.run({target:100000,current:200000,rate:6,months:24}).out[0][1],0);
 const maxLoan=M.find(x=>x.id==='max-loan-from-emi');
 assert.equal(maxLoan.run({emi:10000,rate:0,months:12}).out[0][1],120000);
 assert.throws(()=>maxLoan.run({emi:0,rate:9,months:120}),/greater than zero/i);
 const prepay=M.find(x=>x.id==='loan-prepayment-impact');
 assert.equal(prepay.run({P:1000000,rate:12,emi:20000,prepay:100000}).out[2][1],9);
 assert.throws(()=>prepay.run({P:100000,rate:12,emi:10000,prepay:100001}),/cannot exceed/i);
 assert.throws(()=>prepay.run({P:100000,rate:12,emi:500,prepay:0}),/must exceed/i);
 const extra=M.find(x=>x.id==='loan-extra-monthly-payment');
 assert.ok(extra.run({P:1000000,rate:12,emi:20000,extra:2000}).out[3][1]>0);
 const payback=M.find(x=>x.id==='discounted-payback-five-year');
 const noRecovery=payback.run({initial:100000,rate:10,cf1:1000,cf2:1000,cf3:1000,cf4:1000,cf5:1000});
 assert.equal(noRecovery.out[0][1],-1);
 assert.equal(noRecovery.out[1][1],0);
 assert.ok(Math.abs(noRecovery.out[2][1]-(-100000+1000/1.1+1000/1.1**2+1000/1.1**3+1000/1.1**4+1000/1.1**5))<1e-7);
});


test('Phases 5–7 batch: business, mechanical and civil tools validate domains',()=>{
 const commission=M.find(x=>x.id==='sales-commission-tiered');
 assert.equal(commission.run({sales:500000,quota:1000000,base:2,accelerator:4}).out[0][1],10000);
 assert.throws(()=>commission.run({sales:-1,quota:1000,base:2,accelerator:4}),/cannot be negative/i);
 const roas=M.find(x=>x.id==='marketing-roas-contribution');
 assert.equal(roas.run({spend:50000,revenue:250000,margin:40}).out[2][1],50000);
 assert.throws(()=>roas.run({spend:100,revenue:200,margin:101}),/cannot exceed/i);
 assert.throws(()=>roas.run({spend:100,revenue:200,margin:-1}),/cannot exceed/i);
 const cac=M.find(x=>x.id==='customer-acquisition-cost');
 assert.throws(()=>cac.run({spend:1000,customers:0,gross:100}),/greater than zero/i);
 const funnel=M.find(x=>x.id==='sales-funnel-conversion');
 assert.throws(()=>funnel.run({leads:100,qualified:80,proposals:90,wins:10}),/non-increasing/i);
 assert.throws(()=>funnel.run({leads:10.5,qualified:8,proposals:4,wins:2}),/whole numbers/i);
 const bearing=M.find(x=>x.id==='bearing-l10-life');
 assert.throws(()=>bearing.run({C:30,P:0,p:3,rpm:1500}),/greater than zero/i);
 const hydraulic=M.find(x=>x.id==='hydraulic-cylinder-force-speed');
 assert.throws(()=>hydraulic.run({bore:50,rod:50,pressure:10,flow:20}),/smaller than bore/i);
 const pneumatic=M.find(x=>x.id==='pneumatic-cylinder-air-consumption');
 assert.equal(pneumatic.run({bore:50,rod:20,stroke:500,pressure:6,cycles:0}).out[0][1],0);
 const jack=M.find(x=>x.id==='screw-jack-torque');
 assert.throws(()=>jack.run({load:20,lead:6,eff:101,radius:400}),/efficiency/i);
 const masonry=M.find(x=>x.id==='masonry-mortar-quantity');
 assert.throws(()=>masonry.run({area:10,wallT:100,blockL:400,blockH:200,blockT:300,joint:10,waste:5,cement:1,sand:6}),/Block volume exceeds/i);
 const stairs=M.find(x=>x.id==='staircase-concrete-volume');
 assert.equal(stairs.run({rise:3,riser:.2,tread:.3,width:1.2,waist:.15}).out[0][1],15);
 assert.equal(stairs.run({rise:3,riser:.2,tread:.3,width:1.2,waist:.15}).out[1][1],14);
 const road=M.find(x=>x.id==='road-pavement-layer-quantity');
 assert.throws(()=>road.run({length:100,width:7,thickness:.15,density:2.4,waste:-1}),/wastage cannot be negative/i);
 const retaining=M.find(x=>x.id==='retaining-wall-active-pressure');
 assert.throws(()=>retaining.run({H:5,gamma:18,phi:90,q:10}),/friction angle/i);
});


test('Finance batch 2 loan calculations cover amortization, comparison and fee-inclusive cost',()=>{
 const amort=M.find(x=>x.id==='loan-amortization-summary');
 assert.ok(Math.abs(amort.run({P:100000,r:12,years:1,npy:12}).out[0][1]-8884.87886783416)<1e-7);
 assert.ok(Math.abs(amort.run({P:120000,r:0,years:2,npy:12}).out[3][1])<1e-9);
 assert.throws(()=>amort.run({P:100000,r:12,years:1.1,npy:12}),/whole number/);
 const compare=M.find(x=>x.id==='flat-vs-reducing-loan');
 assert.ok(Math.abs(compare.run({P:1000000,flat:8,reducing:14,years:5}).out[4][1]-3904.9490367421)<.02);
 assert.throws(()=>compare.run({P:0,flat:8,reducing:14,years:5}),/greater than zero/);
 const apr=M.find(x=>x.id==='loan-effective-cost-fees');
 assert.ok(Math.abs(apr.run({P:1000000,r:9,years:7,feePct:1,fixedFee:10000}).out[4][1]-10.0810716578)<1e-5);
 assert.ok(Math.abs(apr.run({P:1000000,r:9,years:7,feePct:0,fixedFee:0}).out[4][1]-(Math.pow(1+.09/12,12)-1)*100)<1e-7);
 assert.throws(()=>apr.run({P:10000,r:9,years:7,feePct:100,fixedFee:100}),/less than/);
});
test('Economics batch calculates CPI adjustment, midpoint elasticity and GDP deflator',()=>{
 const cpi=M.find(x=>x.id==='cpi-inflation-purchasing-power');
 assert.equal(cpi.run({amount:100000,base:100,current:150}).out[0][1],50);
 assert.throws(()=>cpi.run({amount:100000,base:0,current:150}),/greater than zero/);
 const el=M.find(x=>x.id==='price-elasticity-midpoint');
 assert.ok(Math.abs(el.run({p1:100,p2:110,q1:1000,q2:900}).out[2][1]+1.10526315789)<1e-9);
 assert.ok(Math.abs(el.run({p1:110,p2:100,q1:900,q2:1000}).out[2][1]+1.10526315789)<1e-9);
 assert.throws(()=>el.run({p1:100,p2:100,q1:1000,q2:900}),/Price must change/);
 const gdp=M.find(x=>x.id==='gdp-deflator');
 assert.equal(gdp.run({nominal:250,real:200}).out[0][1],125);
 assert.throws(()=>gdp.run({nominal:250,real:0}),/greater than zero/);
});
test('Finance operations batch calculates working capital, WDV and FX after fees',()=>{
 const wc=M.find(x=>x.id==='working-capital-days-requirement');
 assert.ok(Math.abs(wc.run({cogs:100000000,sales:120000000,purchases:80000000,dio:45,dso:30,dpo:40}).out[3][1]-13424657.534246575)<.01);
 assert.throws(()=>wc.run({cogs:0,sales:1,purchases:1,dio:45,dso:30,dpo:40}),/COGS must be positive/);
 const wdv=M.find(x=>x.id==='wdv-depreciation-estimator');
 assert.ok(Math.abs(wdv.run({cost:1000000,salvage:100000,rate:20,years:3}).out[0][1]-512000)<1e-7);
 assert.equal(wdv.run({cost:1000000,salvage:900000,rate:20,years:10}).out[0][1],900000);
 assert.throws(()=>wdv.run({cost:1000000,salvage:1100000,rate:20,years:3}),/between zero and cost/);
 const fx=M.find(x=>x.id==='fx-conversion-spread-fee');
 assert.ok(Math.abs(fx.run({amount:100000,rate:.012,spread:1,fee:500}).out[2][1]-1182.06)<1e-8);
 assert.throws(()=>fx.run({amount:500,rate:.012,spread:1,fee:500}),/less than the amount/);
});


test('Business batch 2: CLV and advertising ROAS calculations',()=>{
 const clv=M.find(x=>x.id==='customer-lifetime-value');
 assert.ok(Math.abs(clv.run({aov:2000,freq:4,margin:35,life:3,cac:1500}).out[0][1]-8400)<1e-9);
 assert.ok(Math.abs(clv.run({aov:2000,freq:4,margin:35,life:3,cac:1500}).out[1][1]-5.6)<1e-9);
 assert.throws(()=>clv.run({aov:2000,freq:4,margin:101,life:3,cac:1500}),/gross margin/);
 const roas=M.find(x=>x.id==='break-even-roas-target');
 assert.ok(Math.abs(roas.run({margin:40,spend:10000,profit:5000}).out[3][1]-3.75)<1e-9);
 assert.equal(roas.run({margin:40,spend:10000,profit:0}).out[0][1],2.5);
 assert.throws(()=>roas.run({margin:0,spend:10000,profit:5000}),/Gross margin/);
});
test('Business batch 2: pipeline forecast, churn and order-value metrics',()=>{
 const pipeline=M.find(x=>x.id==='weighted-sales-pipeline');
 assert.equal(pipeline.run({v1:100000,p1:50,v2:200000,p2:20,v3:50000,p3:80,v4:0,p4:0,v5:0,p5:0,target:100000}).out[1][1],130000);
 assert.throws(()=>pipeline.run({v1:100000,p1:101,v2:0,p2:0,v3:0,p3:0,v4:0,p4:0,v5:0,p5:0,target:100000}),/probabilities/);
 const churn=M.find(x=>x.id==='customer-churn-retention');
 assert.equal(churn.run({start:1000,lost:100,new:150}).out[0][1],10);
 assert.equal(churn.run({start:1000,lost:100,new:150}).out[3][1],5);
 assert.throws(()=>churn.run({start:100,lost:101,new:0}),/between zero and start/);
 const aov=M.find(x=>x.id==='average-order-value');
 assert.equal(aov.run({revenue:500000,orders:200,units:500}).out[0][1],2500);
 assert.equal(aov.run({revenue:500000,orders:200,units:500}).out[1][1],2.5);
 assert.throws(()=>aov.run({revenue:500000,orders:0,units:500}),/positive whole numbers/);
});
test('Business batch 2: productivity, sales pacing and earned value project controls',()=>{
 const productivity=M.find(x=>x.id==='revenue-per-employee');
 assert.equal(productivity.run({revenue:120000000,headcount:60,payroll:24000000}).out[0][1],2000000);
 assert.equal(productivity.run({revenue:120000000,headcount:60,payroll:24000000}).out[1][1],20);
 assert.throws(()=>productivity.run({revenue:120000000,headcount:0,payroll:24000000}),/headcount must be positive/);
 const pace=M.find(x=>x.id==='sales-target-run-rate');
 assert.equal(pace.run({target:1500000,actual:900000,elapsed:15,total:25}).out[3][1],1500000);
 assert.equal(pace.run({target:1500000,actual:900000,elapsed:15,total:25}).out[4][1],60000);
 assert.throws(()=>pace.run({target:1500000,actual:900000,elapsed:26,total:25}),/total ≥ elapsed/);
 const evm=M.find(x=>x.id==='earned-value-project-performance');
 const r=evm.run({pv:400000,ev:360000,ac:450000,bac:1000000});
 assert.equal(r.out[0][1],-40000);
 assert.equal(r.out[1][1],-90000);
 assert.equal(r.out[2][1],.9);
 assert.equal(r.out[3][1],.8);
 assert.equal(r.out[4][1],1250000);
 assert.ok(Math.abs(r.out[7][1]-640/550)<1e-12);
 assert.throws(()=>evm.run({pv:400000,ev:360000,ac:0,bac:1000000}),/must be positive/);
});


test('Mechanical batch 2: exact open/crossed belt geometry and roller-chain length',()=>{
 const open=M.find(x=>x.id==='open-belt-length-wrap');
 assert.ok(Math.abs(open.run({D1:300,D2:150,C:1000}).out[0][1]-2712.485988237124)<1e-6);
 assert.ok(Math.abs(open.run({D1:300,D2:150,C:1000}).out[1][1]-171.39755539065925)<1e-8);
 assert.throws(()=>open.run({D1:300,D2:150,C:50}),/too short/);
 const crossed=M.find(x=>x.id==='crossed-belt-length-wrap');
 assert.ok(Math.abs(crossed.run({D1:300,D2:150,C:1000}).out[0][1]-2757.700240328545)<1e-6);
 assert.throws(()=>crossed.run({D1:300,D2:150,C:200}),/must exceed/);
 const chain=M.find(x=>x.id==='roller-chain-length-links');
 assert.equal(chain.run({p:12.7,C:500,z1:17,z2:51}).out[1][1],114);
 assert.equal(chain.run({p:12.7,C:500,z1:17,z2:51}).out[2][1],1447.8);
 assert.ok(Math.abs(chain.run({p:12.7,C:500,z1:17,z2:51}).out[3][1]-1/3)<1e-12);
 assert.throws(()=>chain.run({p:12.7,C:500,z1:5,z2:51}),/at least six/);
});
test('Mechanical batch 2: torsion-only shaft sizing and hydraulic pump/motor outputs',()=>{
 const shaft=M.find(x=>x.id==='shaft-diameter-torsion-sizing');
 assert.ok(Math.abs(shaft.run({T:1000,sf:1.5,tau:40}).out[1][1]-57.58823822969721)<1e-7);
 assert.throws(()=>shaft.run({T:1000,sf:1.5,tau:0}),/greater than zero/);
 const pump=M.find(x=>x.id==='hydraulic-pump-flow-power');
 const p=pump.run({V:50,n:1500,p:180,ev:90,em:90});
 assert.equal(p.out[0][1],67.5);
 assert.equal(p.out[1][1],20.25);
 assert.equal(p.out[3][1],25);
 assert.ok(Math.abs(p.out[4][1]-159.166666666667)<1e-8);
 assert.throws(()=>pump.run({V:50,n:1500,p:180,ev:0,em:90}),/efficiencies/);
 const motor=M.find(x=>x.id==='hydraulic-motor-output');
 const m=motor.run({V:80,Q:60,p:160,ev:90,em:90});
 assert.equal(m.out[0][1],675);
 assert.ok(Math.abs(m.out[1][1]-183.34649444186343)<1e-8);
 assert.ok(Math.abs(m.out[2][1]-12.96)<1e-9);
 assert.throws(()=>motor.run({V:80,Q:0,p:160,ev:90,em:90}),/must be positive/);
});
test('Mechanical batch 2: pneumatic receiver filling and compressor specific power',()=>{
 const receiver=M.find(x=>x.id==='pneumatic-receiver-fill-time');
 assert.ok(Math.abs(receiver.run({V:1,p1:6,p2:8,fad:1.5,demand:.3,atm:1.01325}).out[2][1]-1.6448721111933549)<1e-8);
 assert.throws(()=>receiver.run({V:1,p1:6,p2:8,fad:.3,demand:.3,atm:1.01325}),/must exceed/);
 const compressor=M.find(x=>x.id==='compressor-specific-power');
 assert.ok(Math.abs(compressor.run({power:22,fad:3.5}).out[0][1]-22/3.5)<1e-10);
 assert.ok(Math.abs(compressor.run({power:22,fad:3.5}).out[1][1]-22/(3.5*60))<1e-10);
 assert.throws(()=>compressor.run({power:22,fad:0}),/greater than zero/);
});


test('Civil batch 2: beam, column and slab formwork quantities',()=>{
 const beam=M.find(x=>x.id==='beam-formwork-area');
 assert.equal(beam.run({b:.3,h:.6,L:5}).out[2][1],7.5);
 assert.throws(()=>beam.run({b:0,h:.6,L:5}),/must be greater than zero/);
 const column=M.find(x=>x.id==='column-formwork-area');
 assert.ok(Math.abs(column.run({b:.4,d:.4,H:3}).out[1][1]-4.8)<1e-10);
 assert.throws(()=>column.run({b:.4,d:.4,H:0}),/must be greater than zero/);
 const slab=M.find(x=>x.id==='slab-formwork-area');
 assert.ok(Math.abs(slab.run({L:5,W:4,t:.15,edge:12}).out[2][1]-21.8)<1e-10);
 assert.throws(()=>slab.run({L:5,W:4,t:.15,edge:-1}),/cannot be negative/);
});
test('Civil batch 2: plaster mortar and paint procurement estimates',()=>{
 const plaster=M.find(x=>x.id==='plaster-mortar-materials');
 assert.ok(Math.abs(plaster.run({area:100,t:12,c:1,s:4,dry:1.33,waste:5,density:1440,bag:50}).out[5][1]-9.652608)<1e-8);
 assert.throws(()=>plaster.run({area:100,t:12,c:1,s:4,dry:1.33,waste:101,density:1440,bag:50}),/wastage must be/);
 const paint=M.find(x=>x.id==='paint-quantity-coats');
 assert.equal(paint.run({area:100,coats:2,coverage:10,waste:10,tin:20}).out[1][1],22);
 assert.equal(paint.run({area:100,coats:2,coverage:10,waste:10,tin:20}).out[2][1],2);
 assert.throws(()=>paint.run({area:100,coats:2,coverage:0,waste:10,tin:20}),/coverage.*positive/);
});
test('Civil batch 2: excavation, backfill and rainwater yield/storage',()=>{
 const excavation=M.find(x=>x.id==='excavation-sloped-sides-volume');
 assert.equal(excavation.run({top:1.2,bottom:.8,depth:1.5,length:20}).out[1][1],30);
 assert.throws(()=>excavation.run({top:.7,bottom:.8,depth:1.5,length:20}),/top width/);
 const backfill=M.find(x=>x.id==='backfill-loose-volume');
 assert.equal(backfill.run({compacted:50,reduction:20,waste:5}).out[1][1],65.625);
 assert.throws(()=>backfill.run({compacted:50,reduction:100,waste:5}),/less than 100%/);
 const rain=M.find(x=>x.id==='rainwater-harvesting-yield-storage');
 const r=rain.run({area:200,rain:800,runoff:80,tank:20,daily:500,days:30});
 assert.equal(r.out[0][1],128);
 assert.equal(r.out[2][1],20);
 assert.equal(r.out[3][1],108);
 assert.equal(r.out[4][1],0);
 assert.throws(()=>rain.run({area:200,rain:800,runoff:101,tank:20,daily:500,days:30}),/0–100%/);
});

test('IRR calculator solves the discount rate that makes NPV zero',()=>{
 const m=M.find(x=>x.id==='irr-five-year');
 const r=m.run({initial:1000,cf1:300,cf2:300,cf3:300,cf4:300,cf5:300});
 assert.ok(Math.abs(r.out[0][1]-15.2382371166)<1e-7);
 assert.ok(Math.abs(r.out[1][1])<1e-8);
 assert.throws(()=>m.run({initial:1000,cf1:0,cf2:0,cf3:0,cf4:0,cf5:0}),/at least one positive/);
 assert.throws(()=>m.run({initial:1000,cf1:500,cf2:-100,cf3:500,cf4:0,cf5:0}),/zero or positive/);
});

test('loan prepayment compares EMI reduction with tenure reduction',()=>{
 const m=M.find(x=>x.id==='loan-prepayment-savings');
 const r=m.run({balance:1000000,rate:9,months:120,prepay:100000});
 assert.ok(Math.abs(r.out[0][1]-12667.577375024885)<1e-6);
 assert.equal(r.out[2][1],102);
 assert.ok(Math.abs(r.out[4][1]-129751.70292777638)<1e-5);
 assert.ok(Math.abs(r.out[5][1]-11400.819637522396)<1e-6);
 assert.ok(Math.abs(r.out[7][1]-52010.928500302485)<1e-5);
 assert.throws(()=>m.run({balance:1000000,rate:9,months:120,prepay:1000000}),/less than/);
});


test('Finance batch: interest coverage and EBITDA profitability bridge',()=>{
 const coverage=M.find(x=>x.id==='interest-coverage-ratio');
 const c=coverage.run({ebit:1200000,interest:300000});
 assert.equal(c.out[0][1],4);
 assert.equal(c.out[1][1],900000);
 assert.throws(()=>coverage.run({ebit:1200000,interest:0}),/greater than zero/);
 const profit=M.find(x=>x.id==='ebitda-profitability');
 const p=profit.run({revenue:5000000,cost:3500000,da:250000,interest:200000,tax:250000});
 assert.equal(p.out[0][1],1500000);
 assert.equal(p.out[1][1],30);
 assert.equal(p.out[2][1],1250000);
 assert.equal(p.out[5][1],800000);
 assert.throws(()=>profit.run({revenue:0,cost:1,da:0,interest:0,tax:0}),/revenue must be greater than zero/);
});


test('Phase 4/5 batch: cash runway, contribution margin, OEE and target-margin pricing',()=>{
 const runway=M.find(x=>x.id==='cash-runway-forecast').run({cash:12000000,inflow:3000000,outflow:4000000,debt:500000,capex:500000});
 assert.equal(runway.out[0][1],2000000);
 assert.equal(runway.out[1][1],6);
 assert.equal(runway.out[2][1],0);
 const contribution=M.find(x=>x.id==='contribution-margin-analysis').run({sales:5000000,variable:3200000,fixed:1200000,target:600000});
 assert.equal(contribution.out[0][1],1800000);
 assert.equal(contribution.out[1][1],36);
 assert.equal(contribution.out[2][1],600000);
 assert.equal(contribution.out[4][1],5000000);
 assert.throws(()=>M.find(x=>x.id==='contribution-margin-analysis').run({sales:0,variable:0,fixed:0,target:0}),/sales revenue must be greater than zero/i);
 const oee=M.find(x=>x.id==='oee-manufacturing').run({planned:480,downtime:60,ideal:30,total:700,good:665});
 assert.equal(oee.out[0][1],87.5);
 assert.equal(oee.out[2][1],95);
 assert.ok(Math.abs(oee.out[3][1]-69.27083333333333)<1e-10);
 assert.throws(()=>M.find(x=>x.id==='oee-manufacturing').run({planned:480,downtime:480,ideal:30,total:700,good:665}),/less than planned/);
 const pricing=M.find(x=>x.id==='target-margin-pricing').run({cost:800,margin:20});
 assert.equal(pricing.out[0][1],1000);
 assert.equal(pricing.out[1][1],200);
 assert.equal(pricing.out[3][1],25);
 assert.throws(()=>M.find(x=>x.id==='target-margin-pricing').run({cost:800,margin:100}),/below 100/);
});


test('Finance: working-capital funding gap estimates borrower margin and bank finance',()=>{
 const m=M.find(x=>x.id==='working-capital-funding-gap');
 const r=m.run({inventory:8000000,receivables:5000000,otherAssets:1000000,payables:4000000,otherLiabilities:1000000,margin:25,existing:5000000});
 assert.equal(r.out[0][1],14000000);
 assert.equal(r.out[1][1],5000000);
 assert.equal(r.out[2][1],9000000);
 assert.equal(r.out[3][1],2250000);
 assert.equal(r.out[4][1],6750000);
 assert.equal(r.out[5][1],1750000);
 assert.throws(()=>m.run({inventory:1,receivables:1,otherAssets:0,payables:0,otherLiabilities:0,margin:100,existing:0}),/below 100%/);
 assert.equal(m.run({inventory:100,receivables:100,otherAssets:0,payables:500,otherLiabilities:0,margin:25,existing:0}).out[2][1],0);
});


test('Finance: WACC applies capital weights and the tax shield on debt',()=>{
 const m=M.find(x=>x.id==='weighted-average-cost-capital');
 const r=m.run({equity:6000000,debt:4000000,ke:16,kd:10,tax:25});
 assert.equal(r.out[0][1],60);
 assert.equal(r.out[1][1],40);
 assert.equal(r.out[2][1],7.5);
 assert.equal(r.out[3][1],12.6);
 assert.throws(()=>m.run({equity:0,debt:0,ke:16,kd:10,tax:25}),/total capital must be greater than zero/i);
 assert.throws(()=>m.run({equity:6,debt:4,ke:16,kd:101,tax:25}),/between 0% and 100%/i);
});
test('Finance: profitability index and NPV reconcile for capital budgeting',()=>{
 const m=M.find(x=>x.id==='capital-budgeting-profitability-index');const r=m.run({pv:1350000,initial:1000000});
 assert.equal(r.out[0][1],1.35);assert.equal(r.out[1][1],350000);
 assert.throws(()=>m.run({pv:1,initial:0}),/initial investment must be greater than zero/i);
});
test('Business: purchase price variance sign and spend reconciliation',()=>{
 const m=M.find(x=>x.id==='purchase-price-variance');const r=m.run({qty:1000,standard:1600,actual:1550});
 assert.equal(r.out[0][1],50);assert.equal(r.out[1][1],50000);assert.equal(r.out[3][1],1600000);assert.equal(r.out[4][1],1550000);
 assert.equal(m.run({qty:100,standard:100,actual:110}).out[1][1],-1000);
});
test('Business: sales price and volume variances reconcile to revenue change',()=>{
 const m=M.find(x=>x.id==='sales-price-volume-variance');const r=m.run({baseQty:1000,actualQty:1200,basePrice:500,actualPrice:480});
 assert.equal(r.out[2][1],-24000);assert.equal(r.out[3][1],100000);assert.equal(r.out[4][1],76000);assert.equal(r.out[5][1],0);
});test('Business: GMROI uses gross profit and average inventory at cost',()=>{const m=M.find(x=>x.id==='gross-margin-return-on-inventory');const r=m.run({sales:5000000,cogs:3500000,inventory:750000});assert.equal(r.out[0][1],1500000);assert.equal(r.out[2][1],2);});
test('Business: sales discount calculates the volume needed to preserve contribution',()=>{const m=M.find(x=>x.id==='sales-discount-volume-uplift');const r=m.run({price:1000,cost:600,discount:10});assert.equal(r.out[3][1],4/3);assert.ok(Math.abs(r.out[4][1]-33.3333333333)<1e-8);assert.throws(()=>m.run({price:1000,cost:600,discount:40}),/no positive contribution/i);});
test('Procurement: early-payment discount annualizes the cost of skipping terms',()=>{const m=M.find(x=>x.id==='early-payment-discount-annualized-cost');const r=m.run({amount:100000,discount:2,discountDays:10,netDays:30});assert.equal(r.out[0][1],2000);assert.equal(r.out[1][1],98000);assert.ok(Math.abs(r.out[3][1]-37.2448979592)<1e-8);assert.throws(()=>m.run({amount:1000,discount:2,discountDays:30,netDays:30}),/must be later/i);});
test('Business: production yield and scrap quantity reconcile to input',()=>{const m=M.find(x=>x.id==='production-yield-scrap-analysis');const r=m.run({input:1000,good:920,cost:160000});assert.equal(r.out[0][1],92);assert.equal(r.out[1][1],80);assert.equal(r.out[4][1],12800);assert.throws(()=>m.run({input:1000,good:1001,cost:100}),/between zero and input/i);});test('Finance: CAPM computes cost of equity from beta and market premium',()=>{const m=M.find(x=>x.id==='capm-cost-of-equity');const r=m.run({rf:4,beta:1.2,market:10});assert.equal(r.out[0][1],6);assert.equal(r.out[2][1],11.2);});
test('Finance: portfolio weighted return uses market-value weights',()=>{const m=M.find(x=>x.id==='portfolio-weighted-return');const r=m.run({v1:60,r1:10,v2:30,r2:-5,v3:10,r3:20});assert.equal(r.out[0][1],100);assert.equal(r.out[4][1],6.5);assert.throws(()=>m.run({v1:0,r1:10,v2:0,r2:0,v3:0,r3:0}),/greater than zero/i);});
test('Procurement: supplier OTIF counts orders meeting both conditions',()=>{const m=M.find(x=>x.id==='supplier-otif-scorecard');const r=m.run({total:100,ontime:90,infull:95,otif:88});assert.equal(r.out[0][1],90);assert.equal(r.out[1][1],95);assert.equal(r.out[2][1],88);assert.throws(()=>m.run({total:100,ontime:80,infull:90,otif:85}),/cannot exceed/i);});
test('Business: inventory shrinkage distinguishes shortage from overage',()=>{const m=M.find(x=>x.id==='inventory-shrinkage-variance');const r=m.run({book:1000,physical:970,cost:50});assert.equal(r.out[0][1],-30);assert.equal(r.out[1][1],30);assert.equal(r.out[3][1],3);assert.equal(r.out[5][1],1500);assert.equal(m.run({book:1000,physical:1020,cost:50}).out[2][1],20);});test('Finance: dividend yield and total shareholder return reconcile',()=>{const m=M.find(x=>x.id==='dividend-yield-total-return');const r=m.run({buy:100,current:112,dividend:5});assert.equal(r.out[0][1],5);assert.equal(r.out[1][1],12);assert.equal(r.out[2][1],17);});
test('Procurement: supplier rejection rate and quality exposure reconcile',()=>{const m=M.find(x=>x.id==='supplier-rejection-rate-cost');const r=m.run({received:10000,rejected:250,unitCost:1600,inspection:2});assert.equal(r.out[0][1],9750);assert.equal(r.out[2][1],2.5);assert.equal(r.out[5][1],420000);assert.throws(()=>m.run({received:10,rejected:11,unitCost:1,inspection:0}),/within received quantity/i);});
test('Business: sales returns calculates both value and order return rates',()=>{const m=M.find(x=>x.id==='sales-returns-refund-rate');const r=m.run({sales:1000000,returns:40000,orders:500,returnedOrders:20});assert.equal(r.out[0][1],960000);assert.equal(r.out[1][1],4);assert.equal(r.out[2][1],4);});
test('Business: repeat-purchase rate uses unique repeat customers',()=>{const m=M.find(x=>x.id==='customer-repeat-purchase-rate');const r=m.run({repeat:320,total:800});assert.equal(r.out[0][1],40);assert.equal(r.out[1][1],480);assert.throws(()=>m.run({repeat:10,total:9}),/within total customers/i);});test('Business: multi-product break-even uses weighted contribution and sales mix',()=>{const m=M.find(x=>x.id==='multi-product-break-even-mix');const r=m.run({fixed:100000,mixA:50,priceA:1000,costA:600,mixB:30,priceB:800,costB:500,mixC:20,priceC:500,costC:300});assert.ok(Math.abs(r.out[0][1]-330)<1e-10);assert.ok(Math.abs(r.out[1][1]-100000/330)<1e-10);assert.throws(()=>m.run({fixed:100000,mixA:50,priceA:1000,costA:600,mixB:30,priceB:800,costB:500,mixC:30,priceC:500,costC:300}),/must total 100%/i);});
test('Business: degree of operating leverage is contribution divided by EBIT',()=>{const m=M.find(x=>x.id==='degree-of-operating-leverage');const r=m.run({sales:1000000,variable:600000,fixed:300000});assert.equal(r.out[0][1],400000);assert.equal(r.out[1][1],100000);assert.equal(r.out[3][1],4);assert.throws(()=>m.run({sales:1000000,variable:600000,fixed:500000}),/must be positive/i);});
test('Business: sales productivity normalizes revenue by reps and months',()=>{const m=M.find(x=>x.id==='sales-revenue-per-rep');const r=m.run({revenue:7200000,reps:6,months:4,target:250000});assert.equal(r.out[0][1],1200000);assert.equal(r.out[1][1],300000);assert.equal(r.out[2][1],120);});
test('Business: customer concentration calculates top-five share and grouped-other HHI',()=>{const m=M.find(x=>x.id==='customer-revenue-concentration');const r=m.run({total:1000000,c1:300000,c2:200000,c3:100000,c4:50000,c5:50000});assert.equal(r.out[2][1],70);assert.equal(r.out[3][1],300000);assert.equal(r.out[4][1],2350);assert.throws(()=>m.run({total:100,c1:80,c2:30,c3:0,c4:0,c5:0}),/cannot exceed total/i);});test('Finance: LTV compares loan amount with eligible collateral and target',()=>{const m=M.find(x=>x.id==='loan-to-value-collateral');const r=m.run({loan:6000000,collateral:10000000,target:65});assert.equal(r.out[0][1],60);assert.equal(r.out[1][1],6500000);assert.equal(r.out[2][1],500000);});
test('Finance: fixed-charge coverage includes lease payments in numerator and denominator',()=>{const m=M.find(x=>x.id==='fixed-charge-coverage-ratio');const r=m.run({ebit:1000000,lease:200000,interest:300000});assert.equal(r.out[2][1],2.4);assert.throws(()=>m.run({ebit:100,lease:0,interest:0}),/must be greater than zero/i);});
test('Business: weighted-average inventory cost weights opening stock and purchases',()=>{const m=M.find(x=>x.id==='weighted-average-inventory-cost');const r=m.run({openQty:100,openCost:1500,buyQty:300,buyCost:1700});assert.equal(r.out[0][1],400);assert.equal(r.out[3][1],660000);assert.equal(r.out[4][1],1650);});test('Finance: budget variance reports actual minus budget and percentage',()=>{const m=M.find(x=>x.id==='budget-actual-variance');const r=m.run({budget:1000000,actual:1080000});assert.equal(r.out[2][1],80000);assert.equal(r.out[3][1],8);assert.equal(m.run({budget:0,actual:100}).out[4][1],0);});
test('Finance: operating cash flow ratio compares CFO with current liabilities',()=>{const m=M.find(x=>x.id==='operating-cash-flow-ratio');const r=m.run({cfo:2400000,liabilities:3000000});assert.equal(r.out[0][1],0.8);assert.throws(()=>m.run({cfo:100,liabilities:0}),/must be greater than zero/i);});
test('Business: employee turnover uses separations over average headcount',()=>{const m=M.find(x=>x.id==='employee-turnover-rate');const r=m.run({separations:18,headcount:120});assert.equal(r.out[0][1],15);});
test('Business: absenteeism rate uses unscheduled absent hours over scheduled hours',()=>{const m=M.find(x=>x.id==='employee-absenteeism-rate');const r=m.run({absent:240,scheduled:12000});assert.equal(r.out[0][1],2);assert.throws(()=>m.run({absent:130,scheduled:120}),/between zero and scheduled hours/i);});test('Finance: ROIC and EVA reconcile NOPAT with a WACC capital charge',()=>{const m=M.find(x=>x.id==='roic-economic-value-added');const r=m.run({ebit:2000000,tax:25,equity:6000000,debt:4000000,cash:1000000,wacc:12});assert.equal(r.out[0][1],9000000);assert.equal(r.out[1][1],1500000);assert.equal(r.out[2][1],1500000/9000000*100);assert.equal(r.out[4][1],420000);});
test('Marketing: CAC payback uses monthly gross profit rather than revenue',()=>{const m=M.find(x=>x.id==='cac-payback-period');const r=m.run({cac:6000,revenue:2000,margin:60});assert.equal(r.out[0][1],1200);assert.equal(r.out[1][1],5);assert.throws(()=>m.run({cac:6000,revenue:2000,margin:0}),/must be positive/i);});
test('Marketing: advertising efficiency calculates CTR, CPC and CPM',()=>{const m=M.find(x=>x.id==='ad-campaign-efficiency');const r=m.run({impressions:100000,clicks:2500,spend:15000});assert.equal(r.out[0][1],2.5);assert.equal(r.out[1][1],6);assert.equal(r.out[2][1],150);assert.throws(()=>m.run({impressions:100,clicks:101,spend:1}),/between zero and impressions/i);});test('Finance: factoring effective cost includes fees and annualizes against net advance',()=>{const m=M.find(x=>x.id==='receivables-factoring-effective-cost');const r=m.run({invoice:1000000,advance:90,fee:2,fixed:1000,days:60});assert.equal(r.out[0][1],900000);assert.equal(r.out[1][1],21000);assert.equal(r.out[2][1],879000);assert.ok(Math.abs(r.out[3][1]-(21000/879000*365/60*100))<1e-9);});
test('Finance: debt yield compares annual NOI with loan amount',()=>{const m=M.find(x=>x.id==='debt-yield-ratio');const r=m.run({noi:1200000,loan:10000000});assert.equal(r.out[0][1],12);assert.throws(()=>m.run({noi:1200000,loan:0}),/greater than zero/i);});
test('Business: capacity utilization compares output with same-period rated capacity',()=>{const m=M.find(x=>x.id==='production-capacity-utilization');const r=m.run({actual:8500,capacity:10000});assert.equal(r.out[0][1],85);assert.equal(r.out[1][1],1500);assert.equal(m.run({actual:11000,capacity:10000}).out[2][1],1000);});test('Finance: refinancing compares current and new EMI cash costs over same tenure',()=>{const m=M.find(x=>x.id==='loan-refinancing-savings');const r=m.run({principal:5000000,months:60,currentRate:12,newRate:9,fees:50000});assert.ok(r.out[1][1]<r.out[0][1]);assert.ok(Math.abs(r.out[5][1]-(r.out[3][1]-r.out[4][1]))<1e-6);assert.throws(()=>m.run({principal:5000000,months:60.5,currentRate:12,newRate:9,fees:50000}),/whole-month/i);});
test('Finance: lease versus buy discounts year-end payments and residual value',()=>{const m=M.find(x=>x.id==='lease-vs-buy-npv');const r=m.run({purchase:1000000,lease:300000,years:4,rate:10,residual:200000});assert.ok(r.out[0][1]>0);assert.ok(r.out[1][1]>0);assert.equal(r.out[2][1],r.out[0][1]-r.out[1][1]);});
test('Business: order fill rate distinguishes unit and fully filled order measures',()=>{const m=M.find(x=>x.id==='order-fill-rate');const r=m.run({ordered:10000,shipped:9600,orders:500,filled:460});assert.equal(r.out[0][1],96);assert.equal(r.out[1][1],92);assert.throws(()=>m.run({ordered:100,shipped:101,orders:10,filled:9}),/between zero and ordered units/i);});
test('Business: labor cost ratio compares same-period payroll cost with net sales',()=>{const m=M.find(x=>x.id==='labor-cost-to-revenue');const r=m.run({labor:1200000,revenue:10000000});assert.equal(r.out[0][1],12);assert.throws(()=>m.run({labor:100,revenue:0}),/greater than zero/i);});test('Finance: net debt leverage deducts unrestricted cash from debt',()=>{const m=M.find(x=>x.id==='net-debt-leverage-ratio');const r=m.run({debt:8000000,cash:2000000,ebitda:3000000});assert.equal(r.out[0][1],6000000);assert.equal(r.out[1][1],2);assert.throws(()=>m.run({debt:100,cash:0,ebitda:0}),/EBITDA must be greater than zero/i);});
test('Finance: free cash flow deducts capex from operating cash flow',()=>{const m=M.find(x=>x.id==='free-cash-flow-margin');const r=m.run({cfo:2500000,capex:800000,revenue:10000000});assert.equal(r.out[0][1],1700000);assert.equal(r.out[1][1],17);});
test('Procurement: supplier lead-time variance compares actual average with promise',()=>{const m=M.find(x=>x.id==='supplier-lead-time-adherence');const r=m.run({promised:20,actual:24});assert.equal(r.out[0][1],4);assert.equal(r.out[1][1],20);assert.equal(m.run({promised:20,actual:18}).out[0][1],-2);});
test('Business: production plan attainment uses actual good output against plan',()=>{const m=M.find(x=>x.id==='production-plan-attainment');const r=m.run({planned:5000,actual:4600});assert.equal(r.out[0][1],92);assert.equal(r.out[2][1],400);assert.equal(m.run({planned:5000,actual:5200}).out[3][1],200);});test('Business: inventory carrying cost combines variable and additional holding costs',()=>{const m=M.find(x=>x.id==='inventory-carrying-cost');const r=m.run({inventory:5000000,rate:18,other:200000});assert.equal(r.out[0][1],900000);assert.equal(r.out[2][1],1100000);assert.equal(r.out[3][1],22);});
test('Business: employee cost per FTE uses average FTE and revenue',()=>{const m=M.find(x=>x.id==='employee-cost-per-fte');const r=m.run({cost:24000000,fte:40,revenue:120000000});assert.equal(r.out[0][1],600000);assert.equal(r.out[1][1],3000000);assert.equal(r.out[2][1],20);});
test('Business: sales opportunity win rate excludes open pipeline from closed denominator',()=>{const m=M.find(x=>x.id==='sales-opportunity-win-rate');const r=m.run({closed:100,won:28,revenue:14000000});assert.ok(Math.abs(r.out[0][1]-28)<1e-10);assert.equal(r.out[1][1],72);assert.equal(r.out[3][1],500000);assert.throws(()=>m.run({closed:10,won:11,revenue:1}),/within closed/i);});
test('Finance: interest tax shield estimates after-tax debt cost',()=>{const m=M.find(x=>x.id==='interest-tax-shield');const r=m.run({interest:1000000,tax:25});assert.equal(r.out[0][1],250000);assert.equal(r.out[1][1],750000);assert.equal(r.out[2][1],75);});test('Finance: ROA, ROE and asset turnover use average balance-sheet values',()=>{const m=M.find(x=>x.id==='profitability-ratios-roa-roe');const r=m.run({income:1200000,revenue:12000000,assets:10000000,equity:6000000});assert.equal(r.out[0][1],12);assert.equal(r.out[1][1],20);assert.equal(r.out[2][1],1.2);});
test('Procurement: supplier scorecard weights and criterion scores are normalized',()=>{const m=M.find(x=>x.id==='supplier-weighted-scorecard');const r=m.run({priceW:30,priceS:80,qualityW:30,qualityS:90,deliveryW:25,deliveryS:85,serviceW:15,serviceS:70});assert.equal(r.out[0][1],82.75);assert.throws(()=>m.run({priceW:30,priceS:80,qualityW:30,qualityS:90,deliveryW:25,deliveryS:85,serviceW:10,serviceS:70}),/must total 100%/i);});
test('Business: shift capacity calculates expected monthly output from utilization',()=>{const m=M.find(x=>x.id==='monthly-shift-production-capacity');const r=m.run({rate:15,hours:8,shifts:2,days:25,util:85});assert.equal(r.out[0][1],6000);assert.equal(r.out[1][1],5100);assert.equal(r.out[2][1],900);});test('Finance: cash ratio uses cash and marketable securities over current liabilities',()=>{const m=M.find(x=>x.id==='cash-ratio-liquidity');const r=m.run({cash:1200000,securities:300000,liabilities:3000000});assert.equal(r.out[0][1],1500000);assert.equal(r.out[1][1],0.5);});
test('Finance: ROCE divides EBIT by capital employed',()=>{const m=M.find(x=>x.id==='return-on-capital-employed');const r=m.run({ebit:1500000,assets:12000000,liabilities:4000000});assert.equal(r.out[0][1],8000000);assert.equal(r.out[1][1],18.75);});
test('Finance: project loan-to-cost estimates funding contribution',()=>{const m=M.find(x=>x.id==='loan-to-cost-project-finance');const r=m.run({loan:70000000,cost:100000000});assert.equal(r.out[0][1],70);assert.equal(r.out[1][1],30000000);});
test('Finance: dividend payout and retention ratios reconcile to 100%',()=>{const m=M.find(x=>x.id==='dividend-payout-retention');const r=m.run({dividends:300000,income:1000000});assert.equal(r.out[0][1],30);assert.equal(r.out[1][1],70);assert.throws(()=>m.run({dividends:1,income:0}),/greater than zero/i);});test('Marketing: LTV to CAC ratio uses gross-profit lifetime value and acquisition cost',()=>{const m=M.find(x=>x.id==='customer-ltv-cac-ratio');const r=m.run({ltv:60000,cac:12000});assert.equal(r.out[0][1],5);assert.equal(r.out[1][1],48000);});
test('Business: inventory obsolescence provision nets expected recovery from obsolete stock',()=>{const m=M.find(x=>x.id==='inventory-obsolescence-provision');const r=m.run({stock:10000000,obsolete:1200000,recovery:300000});assert.equal(r.out[0][1],900000);assert.equal(r.out[3][1],9100000);assert.throws(()=>m.run({stock:100,obsolete:50,recovery:60}),/within the stated stock values/i);});
test('Finance: manufacturing cost per saleable unit absorbs fixed and variable cost over good output',()=>{const m=M.find(x=>x.id==='manufacturing-cost-per-saleable-unit');const r=m.run({variable:3000000,fixed:1500000,output:5000});assert.equal(r.out[0][1],4500000);assert.equal(r.out[3][1],900);});test('Procurement: supplier spend concentration computes top-five share and grouped HHI',()=>{const m=M.find(x=>x.id==='supplier-spend-concentration');const r=m.run({total:2000000,s1:500000,s2:400000,s3:300000,s4:200000,s5:100000});assert.equal(r.out[2][1],75);assert.equal(r.out[3][1],500000);assert.equal(r.out[4][1],2000);});
test('Business: sales price realization quantifies discount leakage',()=>{const m=M.find(x=>x.id==='sales-price-realization');const r=m.run({list:1000,net:920,qty:5000});assert.equal(r.out[0][1],92);assert.equal(r.out[1][1],80);assert.equal(r.out[3][1],400000);});
test('Business: direct labor productivity uses good output per labor hour',()=>{const m=M.find(x=>x.id==='direct-labor-productivity');const r=m.run({output:12000,hours:600});assert.equal(r.out[0][1],20);assert.equal(r.out[1][1],50);assert.throws(()=>m.run({output:100,hours:0}),/must be greater than zero/i);});test('Finance: FOIR affordability caps new EMI after existing obligations',()=>{const m=M.find(x=>x.id==='loan-foir-affordability');const r=m.run({income:150000,obligations:25000,foir:50,rate:9,months:240});assert.equal(r.out[0][1],75000);assert.equal(r.out[1][1],50000);assert.ok(r.out[2][1]>0);});
test('Finance: moratorium capitalizes monthly interest into outstanding balance',()=>{const m=M.find(x=>x.id==='loan-moratorium-capitalization');const r=m.run({principal:5000000,rate:9,months:6});assert.ok(Math.abs(r.out[1][1]-5229261.175517493)<0.01);assert.ok(r.out[0][1]>0);});
test('Finance: floating-rate reset recalculates EMI on same balance and tenure',()=>{const m=M.find(x=>x.id==='floating-rate-emi-reset');const r=m.run({principal:3000000,oldRate:8.5,newRate:9.5,months:180});assert.ok(r.out[1][1]>r.out[0][1]);assert.ok(Math.abs(r.out[2][1]-(r.out[1][1]-r.out[0][1]))<1e-8);assert.throws(()=>m.run({principal:3000000,oldRate:8.5,newRate:9.5,months:180.5}),/whole-month/i);});test('Economics: Fisher equation calculates exact real interest rate',()=>{const m=M.find(x=>x.id==='real-interest-rate-fisher');const r=m.run({nominal:8,inflation:5});assert.ok(Math.abs(r.out[0][1]-2.857142857142857)<1e-10);assert.equal(r.out[1][1],3);});
test('Finance: operating margin bridge reconciles gross and operating profit',()=>{const m=M.find(x=>x.id==='operating-margin-analysis');const r=m.run({revenue:10000000,cogs:6000000,opex:2500000});assert.equal(r.out[0][1],4000000);assert.equal(r.out[2][1],1500000);assert.equal(r.out[3][1],15);});test('Finance: standalone cost of debt applies the interest tax shield',()=>{const m=M.find(x=>x.id==='standalone-cost-of-debt');const r=m.run({interest:1000000,debt:10000000,tax:25});assert.equal(r.out[0][1],10);assert.equal(r.out[1][1],7.5);});
test('Finance: operating cash flow to debt ratio compares same-period CFO and debt',()=>{const m=M.find(x=>x.id==='cash-flow-to-total-debt');const r=m.run({cfo:2000000,debt:10000000});assert.equal(r.out[0][1],20);});
test('Finance: debt service reserve coverage converts reserve to months and target surplus',()=>{const m=M.find(x=>x.id==='debt-service-reserve-coverage');const r=m.run({reserve:1800000,service:300000,target:6});assert.equal(r.out[0][1],6);assert.equal(r.out[2][1],0);});
test('Marketing: email campaign rates use unique delivered, opened and clicked counts',()=>{const m=M.find(x=>x.id==='email-campaign-engagement');const r=m.run({delivered:10000,opens:4000,clicks:800,unsubs:50});assert.equal(r.out[0][1],40);assert.equal(r.out[1][1],8);assert.equal(r.out[2][1],20);assert.equal(r.out[3][1],0.5);});test('Business: overtime cost separates base wages from overtime premium',()=>{const m=M.find(x=>x.id==='employee-overtime-cost');const r=m.run({hours:100,rate:200,multiplier:1.5});assert.equal(r.out[0][1],20000);assert.equal(r.out[1][1],30000);assert.equal(r.out[2][1],10000);});
test('Marketing: campaign funnel calculates CPL, CPQL and campaign CAC',()=>{const m=M.find(x=>x.id==='campaign-cost-per-lead-funnel');const r=m.run({spend:120000,leads:600,qualified:180,customers:30});assert.equal(r.out[0][1],200);assert.equal(r.out[1][1],120000/180);assert.equal(r.out[2][1],4000);assert.throws(()=>m.run({spend:100,leads:10,qualified:11,customers:1}),/within the preceding funnel stage/i);});
test('Business: average sales cycle uses closed opportunities only',()=>{const m=M.find(x=>x.id==='average-sales-cycle-duration');const r=m.run({days:2400,closed:40});assert.equal(r.out[0][1],60);});test('Finance: Gordon growth model discounts next-year dividend by return-growth spread',()=>{const m=M.find(x=>x.id==='gordon-growth-dividend-valuation');const r=m.run({dividend:10,ke:12,growth:5});assert.equal(r.out[0][1],7);assert.ok(Math.abs(r.out[1][1]-142.8571428571)<1e-8);assert.throws(()=>m.run({dividend:10,ke:5,growth:5}),/must exceed growth/i);});
test('Finance: bond current yield uses annual coupon over market price',()=>{const m=M.find(x=>x.id==='bond-current-yield');const r=m.run({face:1000,coupon:8,price:950});assert.equal(r.out[0][1],80);assert.ok(Math.abs(r.out[1][1]-8.4210526316)<1e-8);});
test('Finance: net working capital turnover uses average current assets less liabilities',()=>{const m=M.find(x=>x.id==='net-working-capital-turnover');const r=m.run({revenue:12000000,assets:5000000,liabilities:3000000});assert.equal(r.out[0][1],2000000);assert.equal(r.out[1][1],6);assert.throws(()=>m.run({revenue:1,assets:100,liabilities:100}),/must be greater than zero/i);});test('Economics: CPI inflation calculates percentage change in index',()=>{const m=M.find(x=>x.id==='cpi-inflation-rate');const r=m.run({previous:180,current:189});assert.equal(r.out[0][1],5);});
test('Economics: GDP growth compares same-basis period values',()=>{const m=M.find(x=>x.id==='gdp-growth-rate');const r=m.run({previous:100000000,current:107000000});assert.ok(Math.abs(r.out[0][1]-7)<1e-10);});
test('Finance: weighted average cost of debt weights rates by facility balances',()=>{const m=M.find(x=>x.id==='weighted-average-cost-debt');const r=m.run({d1:5000000,r1:9,d2:3000000,r2:11,d3:2000000,r3:12});assert.equal(r.out[0][1],10000000);assert.equal(r.out[1][1],1020000);assert.equal(r.out[2][1],10.2);});
test('Business: sales volume growth isolates unit change from price changes',()=>{const m=M.find(x=>x.id==='sales-volume-growth');const r=m.run({previous:10000,current:11500});assert.equal(r.out[0][1],15);assert.equal(r.out[1][1],1500);});test('Finance: EPS and P/E valuation deduct preferred dividends before common EPS',()=>{const m=M.find(x=>x.id==='eps-pe-valuation');const r=m.run({income:10000000,preferred:1000000,shares:3000000,price:150});assert.ok(Math.abs(r.out[1][1]-3)<1e-10);assert.equal(r.out[2][1],50);});
test('Finance: price-to-book uses common equity and shares outstanding',()=>{const m=M.find(x=>x.id==='price-to-book-valuation');const r=m.run({equity:60000000,shares:3000000,price:150});assert.equal(r.out[0][1],20);assert.equal(r.out[1][1],7.5);});
test('Business: NPS subtracts detractor percentage from promoter percentage',()=>{const m=M.find(x=>x.id==='net-promoter-score');const r=m.run({promoters:60,passives:25,detractors:15});assert.equal(r.out[0][1],45);assert.equal(r.out[1][1],60);assert.equal(r.out[3][1],15);});test('Business: sales backlog coverage converts confirmed order value into months',()=>{const m=M.find(x=>x.id==='sales-backlog-coverage');const r=m.run({backlog:24000000,sales:6000000});assert.equal(r.out[0][1],4);assert.equal(r.out[3][1],33.33333333333333);});
test('Procurement: supplier payment timeliness classifies every invoice due',()=>{const m=M.find(x=>x.id==='supplier-invoice-payment-timeliness');const r=m.run({total:200,ontime:160,late:25,unpaid:15});assert.equal(r.out[0][1],80);assert.equal(r.out[1][1],12.5);assert.throws(()=>m.run({total:10,ontime:8,late:1,unpaid:0}),/add up exactly/i);});
test('Business: overtime ratio distinguishes share of total hours from share of regular hours',()=>{const m=M.find(x=>x.id==='employee-overtime-ratio');const r=m.run({regular:18000,overtime:2000});assert.equal(r.out[0][1],10);assert.ok(Math.abs(r.out[1][1]-11.1111111111)<1e-8);});test('Finance: bond YTM solves coupon and redemption cash flows to market price',()=>{const m=M.find(x=>x.id==='bond-yield-to-maturity');const r=m.run({face:1000,coupon:8,price:950,years:5,frequency:2});assert.ok(Math.abs(r.out[0][1]-9.27226108556)<1e-7);});
test('Business: first-pass yield reconciles first pass, rework and scrap units',()=>{const m=M.find(x=>x.id==='production-first-pass-yield');const r=m.run({total:10000,first:9200,rework:600,scrap:200});assert.equal(r.out[0][1],92);assert.equal(r.out[1][1],6);assert.equal(r.out[2][1],2);assert.throws(()=>m.run({total:100,first:90,rework:5,scrap:4}),/add up exactly/i);});
test('Procurement: supplier contract compliance weights spend within approved terms',()=>{const m=M.find(x=>x.id==='supplier-contract-spend-compliance');const r=m.run({total:10000000,compliant:8500000});assert.equal(r.out[0][1],85);assert.equal(r.out[2][1],1500000);});
test('Business: sales quote conversion reports count and value separately',()=>{const m=M.find(x=>x.id==='sales-quote-conversion');const r=m.run({issued:200,accepted:50,value:20000000,acceptedValue:7000000});assert.equal(r.out[0][1],25);assert.equal(r.out[1][1],35);assert.equal(r.out[2][1],140000);});test('Business: complaint resolution and SLA rates use resolved complaint denominator',()=>{const m=M.find(x=>x.id==='customer-complaint-sla');const r=m.run({total:500,resolved:450,sla:405});assert.equal(r.out[0][1],90);assert.equal(r.out[1][1],90);assert.equal(r.out[2][1],50);});
test('Business: first-contact resolution measures cases solved without follow-up',()=>{const m=M.find(x=>x.id==='support-first-contact-resolution');const r=m.run({total:1200,first:840});assert.equal(r.out[0][1],70);assert.equal(r.out[2][1],360);});
test('Business: employee training coverage and cost use unique employees trained',()=>{const m=M.find(x=>x.id==='employee-training-investment');const r=m.run({spend:600000,trained:150,headcount:200});assert.equal(r.out[0][1],75);assert.equal(r.out[1][1],4000);assert.equal(r.out[2][1],3000);});test('Finance: indirect cash flow bridge adds back non-cash charges and deducts NWC increase',()=>{const m=M.find(x=>x.id==='operating-cash-flow-indirect-method');const r=m.run({income:1000000,da:300000,noncash:50000,changeNwc:200000});assert.equal(r.out[0][1],1150000);});
test('Finance: EBITDA cash conversion compares CFO with same-period EBITDA',()=>{const m=M.find(x=>x.id==='ebitda-cash-conversion');const r=m.run({cfo:1800000,ebitda:3000000});assert.equal(r.out[0][1],60);});
test('Business: employee retention tracks the opening cohort and excludes new hires',()=>{const m=M.find(x=>x.id==='employee-cohort-retention');const r=m.run({opening:200,departures:18});assert.equal(r.out[0][1],91);assert.equal(r.out[1][1],182);});
test('Business: workforce vacancy rate compares filled positions with approved positions',()=>{const m=M.find(x=>x.id==='workforce-vacancy-rate');const r=m.run({approved:250,filled:230});assert.equal(r.out[0][1],8);assert.equal(r.out[1][1],20);});test('Finance: DuPont ROE decomposition reconciles margin, turnover and leverage',()=>{const m=M.find(x=>x.id==='dupont-roe-analysis');const r=m.run({income:1200000,revenue:12000000,assets:10000000,equity:6000000});assert.equal(r.out[0][1],10);assert.equal(r.out[1][1],1.2);assert.equal(r.out[2][1],10/6);assert.equal(r.out[3][1],20);assert.equal(r.out[4][1],20);});
test('Finance: capital structure ratios compare interest debt and equity with assets',()=>{const m=M.find(x=>x.id==='debt-assets-equity-structure');const r=m.run({debt:4000000,equity:6000000,assets:12000000});assert.ok(Math.abs(r.out[0][1]-33.3333333333)<1e-8);assert.equal(r.out[1][1],50);});
test('Business: project billable utilization compares delivery hours with available hours',()=>{const m=M.find(x=>x.id==='project-team-billable-utilization');const r=m.run({billable:1360,available:1600});assert.equal(r.out[0][1],85);assert.equal(r.out[3][1],240);});
test('Business: average complaint resolution time uses closed complaints only',()=>{const m=M.find(x=>x.id==='average-complaint-resolution-time');const r=m.run({hours:900,resolved:150});assert.equal(r.out[0][1],6);});test('Finance: personal DTI compares monthly debt obligations with gross income',()=>{const m=M.find(x=>x.id==='personal-debt-to-income');const r=m.run({debt:45000,income:150000});assert.equal(r.out[0][1],30);});
test('Finance: savings rate nets withdrawals against contributions',()=>{const m=M.find(x=>x.id==='personal-savings-rate');const r=m.run({income:100000,contributions:25000,withdrawals:5000});assert.equal(r.out[0][1],20000);assert.equal(r.out[1][1],20);});
test('Finance: emergency fund coverage measures liquid savings in months',()=>{const m=M.find(x=>x.id==='emergency-fund-coverage');const r=m.run({savings:600000,expenses:50000,target:6});assert.equal(r.out[0][1],12);assert.equal(r.out[2][1],300000);});
test('Finance: personal net worth reconciles assets and liabilities',()=>{const m=M.find(x=>x.id==='personal-net-worth');const r=m.run({cash:500000,investments:1500000,property:8000000,otherAssets:500000,homeLoan:4000000,otherLoans:300000,otherLiabilities:200000});assert.equal(r.out[0][1],10500000);assert.equal(r.out[1][1],4500000);assert.equal(r.out[2][1],6000000);});test('Finance: operating cash flow to capex measures internal funding coverage',()=>{const m=M.find(x=>x.id==='cash-flow-to-capex-coverage');const r=m.run({cfo:3000000,capex:1000000});assert.equal(r.out[0][1],3);});
test('Finance: cash flow interest coverage uses cash interest paid',()=>{const m=M.find(x=>x.id==='cash-flow-interest-coverage');const r=m.run({cfo:2400000,interest:600000});assert.equal(r.out[0][1],4);});
test('Business: equipment MTBF and MTTR use failures and repair hours',()=>{const m=M.find(x=>x.id==='equipment-mtbf-mttr');const r=m.run({operating:720,failures:6,repair:30});assert.equal(r.out[0][1],120);assert.equal(r.out[1][1],5);assert.ok(Math.abs(r.out[2][1]-96)<1e-10);});
test('Business: unplanned production downtime is measured within planned hours',()=>{const m=M.find(x=>x.id==='planned-production-downtime-rate');const r=m.run({planned:600,downtime:30});assert.equal(r.out[0][1],5);assert.equal(r.out[1][1],570);});test('Finance: FD maturity compounds principal at selected frequency',()=>{const m=M.find(x=>x.id==='fixed-deposit-maturity');const r=m.run({principal:100000,rate:7,months:24,frequency:4});assert.ok(r.out[0][1]>114000&&r.out[0][1]<115000);});
test('Finance: RD maturity uses monthly installments and monthly compounding',()=>{const m=M.find(x=>x.id==='recurring-deposit-maturity');const r=m.run({deposit:5000,rate:7,months:24});assert.ok(r.out[0][1]>127000&&r.out[0][1]<130000);assert.equal(r.out[1][1],120000);});
test('Finance: insurance coverage gap quantifies underinsurance',()=>{const m=M.find(x=>x.id==='insurance-coverage-gap');const r=m.run({need:10000000,cover:7500000});assert.equal(r.out[0][1],2500000);assert.equal(r.out[1][1],75);});
test('Finance: manual payroll net pay deducts only entered employee deductions',()=>{const m=M.find(x=>x.id==='payroll-manual-net-pay');const r=m.run({gross:100000,pf:1800,tax:200,tds:5000,other:1000});assert.equal(r.out[0][1],92000);assert.throws(()=>m.run({gross:100,pf:200,tax:0,tds:0,other:0}),/cannot exceed gross pay/i);});
test('Finance: GST ITC estimate applies user-entered eligibility percentage only',()=>{const m=M.find(x=>x.id==='gst-input-tax-credit-estimate');const r=m.run({gst:180000,eligible:80});assert.equal(r.out[0][1],144000);assert.equal(r.out[1][1],36000);});test('Trade finance: bank guarantee cost includes commission, fee and blocked margin opportunity cost',()=>{const m=M.find(x=>x.id==='bank-guarantee-effective-cost');const r=m.run({amount:10000000,commission:1.5,months:6,fee:5000,margin:20,opportunity:8});assert.equal(r.out[0][1],75000);assert.equal(r.out[2][1],2000000);assert.equal(r.out[3][1],80000);assert.equal(r.out[4][1],160000);});
test('Finance: cash credit interest uses average utilization and stated day count',()=>{const m=M.find(x=>x.id==='cash-credit-interest-cost');const r=m.run({limit:20000000,util:60,rate:10.5,days:60});assert.equal(r.out[0][1],12000000);assert.ok(Math.abs(r.out[1][1]-207123.28767123287)<0.01);});
test('Operations: production downtime cost prices lost contribution, not gross revenue',()=>{const m=M.find(x=>x.id==='production-downtime-cost');const r=m.run({rate:12,hours:5,contribution:650,restart:18000});assert.equal(r.out[0][1],60);assert.equal(r.out[1][1],39000);assert.equal(r.out[3][1],57000);});test('Business: quality cost separates COPQ failure costs from prevention and appraisal',()=>{const m=M.find(x=>x.id==='quality-cost-copq-analysis');const r=m.run({prevention:150000,appraisal:100000,internal:300000,external:200000,sales:20000000});assert.equal(r.out[0][1],500000);assert.equal(r.out[1][1],750000);assert.equal(r.out[3][1],2.5);});
test('Operations: production schedule adherence counts only orders completed on time',()=>{const m=M.find(x=>x.id==='production-schedule-adherence');const r=m.run({due:100,ontime:82,late:10,open:8});assert.equal(r.out[0][1],82);assert.equal(r.out[1][1],92);assert.equal(r.out[2][1],18);assert.throws(()=>m.run({due:10,ontime:8,late:2,open:1}),/exceed orders due/i);});
test('Sales: pipeline velocity uses qualified opportunities, win rate and cycle duration',()=>{const m=M.find(x=>x.id==='sales-pipeline-velocity');const r=m.run({opps:40,deal:500000,win:25,days:50});assert.equal(r.out[0][1],5000000);assert.equal(r.out[1][1],100000);assert.equal(r.out[2][1],20000000);});test('Finance: MIRR discounts negative cash flows and compounds positive flows separately',()=>{const m=M.find(x=>x.id==='mirr-five-year');const r=m.run({initial:1000,y1:-100,y2:300,y3:400,y4:400,y5:300,finance:10,reinvest:8});assert.ok(r.out[0][1]>0);assert.ok(r.out[1][1]>1000);assert.ok(Number.isFinite(r.out[2][1]));assert.throws(()=>m.run({initial:1000,y1:-100,y2:-100,y3:-100,y4:-100,y5:-100,finance:10,reinvest:8}),/positive and one negative/i);});
test('Operations: bottleneck contribution prices constrained throughput at contribution per unit',()=>{const m=M.find(x=>x.id==='bottleneck-hour-contribution');const r=m.run({rate:18,contribution:420,hours:8,util:85});assert.equal(r.out[0][1],7560);assert.equal(r.out[1][1],122.4);assert.equal(r.out[2][1],51408);});
test('Sales: customer profitability deducts attributable cost-to-serve and avoids GST',()=>{const m=M.find(x=>x.id==='customer-profitability-analysis');const r=m.run({sales:5000000,product:3800000,delivery:180000,service:70000,discount:50000});assert.equal(r.out[0][1],4100000);assert.equal(r.out[1][1],900000);assert.equal(r.out[2][1],18);});test('Finance: cash conversion cycle estimates working-capital funding and annual interest',()=>{const m=M.find(x=>x.id==='cash-conversion-cycle-finance-cost');const r=m.run({sales:120000000,cogs:84000000,dso:45,dio:30,dpo:25,rate:11});assert.equal(r.out[0][1],50);assert.ok(Math.abs(r.out[4][1]-15945205.479452055)<0.01);assert.ok(Math.abs(r.out[5][1]-1753972.602739726)<0.01);});
test('Operations: maintenance cost intensity divides spend by operating hours and good tonnes',()=>{const m=M.find(x=>x.id==='maintenance-cost-efficiency');const r=m.run({spend:1200000,hours:6000,output:30000});assert.equal(r.out[0][1],200);assert.equal(r.out[1][1],40);});
test('Costing: material usage variance compares actual consumption with standard allowed quantity',()=>{const m=M.find(x=>x.id==='material-usage-variance-cost');const r=m.run({standard:2.5,output:10000,actual:26000,price:42});assert.equal(r.out[0][1],25000);assert.equal(r.out[2][1],1000);assert.equal(r.out[3][1],42000);});test('Finance: effective tax rate compares tax expense with profit before tax',()=>{const m=M.find(x=>x.id==='effective-tax-rate-analysis');const r=m.run({tax:1800000,pbt:8000000});assert.equal(r.out[0][1],22.5);assert.equal(r.out[3][1],6200000);});
test('Finance: project subsidy is capped and promoter contribution fills residual funding',()=>{const m=M.find(x=>x.id==='project-subsidy-funding-mix');const r=m.run({total:150000000,eligible:120000000,rate:35,cap:40000000,loan:70000000});assert.equal(r.out[0][1],40000000);assert.equal(r.out[3][1],40000000);});
test('Operations: preventive maintenance compliance separates on-time, late and overdue work',()=>{const m=M.find(x=>x.id==='preventive-maintenance-compliance');const r=m.run({due:80,ontime:70,late:6,open:4});assert.equal(r.out[0][1],87.5);assert.equal(r.out[1][1],95);assert.equal(r.out[2][1],10);});
test('HR: recruitment cost per hire and time to fill use completed hires',()=>{const m=M.find(x=>x.id==='recruitment-cost-per-hire');const r=m.run({cost:1200000,hires:20,days:900});assert.equal(r.out[0][1],60000);assert.equal(r.out[1][1],45);});
test('Operations: customer order fulfillment cycle time measures delivery cohort and on-time rate',()=>{const m=M.find(x=>x.id==='customer-order-fulfillment-cycle');const r=m.run({orders:30,days:450,ontime:24});assert.equal(r.out[0][1],15);assert.equal(r.out[1][1],80);assert.equal(r.out[3][1],6);});test('Finance: Sharpe ratio uses excess return divided by annualized volatility',()=>{const m=M.find(x=>x.id==='sharpe-ratio-investment');const r=m.run({return:14,riskfree:6,sd:10});assert.equal(r.out[0][1],8);assert.equal(r.out[1][1],0.8);});
test('Insurance: combined ratio adds claims loss ratio and underwriting expense ratio',()=>{const m=M.find(x=>x.id==='insurance-combined-ratio');const r=m.run({claims:65000000,premium:100000000,expenses:25000000});assert.equal(r.out[0][1],65);assert.equal(r.out[1][1],25);assert.equal(r.out[2][1],90);});
test('Trade finance: FX forward parity adjusts spot by domestic and foreign rates',()=>{const m=M.find(x=>x.id==='fx-forward-rate-parity');const r=m.run({spot:83,domestic:6.5,foreign:4,days:90});assert.ok(Math.abs(r.out[0][1]-83.514)<0.01);assert.ok(r.out[0][1]>83);});
test('Operations: electricity cost per tonne includes variable and fixed charges over good output',()=>{const m=M.find(x=>x.id==='energy-cost-per-tonne');const r=m.run({units:459750,tariff:7.2,fixed:250000,output:5000});assert.equal(r.out[0][1],3310200);assert.equal(r.out[3][1],712.04);assert.equal(r.out[2][1],91.95);});test('Trade finance: LC cost includes commission, usance, bank fees and margin opportunity cost',()=>{const m=M.find(x=>x.id==='letter-of-credit-effective-cost');const r=m.run({amount:10000000,commission:1.2,days:180,usance:60,usanceRate:9,fees:8000,swift:2000,margin:10,opportunity:7});assert.ok(Math.abs(r.out[0][1]-59178.08219178082)<0.01);assert.ok(Math.abs(r.out[1][1]-147945.20547945205)<0.01);assert.ok(Math.abs(r.out[5][1]-251643.83561643835)<0.01);});
test('Trade finance: import landed cost separates recoverable IGST from economic cost',()=>{const m=M.find(x=>x.id==='import-economic-landed-cost');const r=m.run({price:100,qty:1000,fx:83,freight:300000,insurance:50000,duty:830000,other:100000,igst:1700000});assert.equal(r.out[2][1],9580000);assert.equal(r.out[4][1],11280000);assert.equal(r.out[5][1],9580);});
test('Insurance: claim settlement ratio reconciles paid, repudiated and pending claims',()=>{const m=M.find(x=>x.id==='insurance-claim-settlement-ratio');const r=m.run({reported:100,paid:82,repudiated:10,pending:8});assert.equal(r.out[0][1],82);assert.equal(r.out[1][1],92);assert.equal(r.out[2][1],10);});
test('Investments: bond current yield and approximate YTM use coupon, price and maturity',()=>{const m=M.find(x=>x.id==='bond-current-yield-approx-ytm');const r=m.run({face:1000,price:950,coupon:8,years:5});assert.ok(Math.abs(r.out[1][1]-8.4210526316)<1e-8);assert.ok(Math.abs(r.out[2][1]-9.2307692308)<1e-8);});
test('Operations: energy consumption variance compares actual kWh with standard allowed',()=>{const m=M.find(x=>x.id==='energy-consumption-variance');const r=m.run({standard:90,output:5000,actual:459750,tariff:7.2});assert.equal(r.out[0][1],450000);assert.equal(r.out[2][1],9750);assert.equal(r.out[3][1],70200);});test('Trade finance: export realization reconciles benchmark, bank rate and charges',()=>{const m=M.find(x=>x.id==='export-realization-net-proceeds');const r=m.run({invoice:100000,spot:83,realized:82.5,charges:25000});assert.equal(r.out[0][1],8300000);assert.equal(r.out[3][1],8225000);assert.equal(r.out[5][1],-75000);});
test('Accounting: deferred tax on asset temporary difference identifies DTL or DTA',()=>{const m=M.find(x=>x.id==='deferred-tax-temporary-difference');const r=m.run({carrying:5000000,taxbase:4200000,rate:25});assert.equal(r.out[0][1],800000);assert.equal(r.out[1][1],200000);assert.equal(r.out[3][1],200000);assert.equal(m.run({carrying:4000000,taxbase:5000000,rate:25}).out[2][1],250000);});
test('Finance: retirement corpus compounds existing balance and end-month contributions',()=>{const m=M.find(x=>x.id==='retirement-corpus-projection');const r=m.run({current:2000000,monthly:25000,rate:8,years:20});assert.ok(r.out[0][1]>9000000);assert.ok(r.out[1][1]>13000000);assert.ok(r.out[2][1]>22000000);});
test('Business planning: demand forecast WAPE uses summed absolute errors and bias uses net variance',()=>{const m=M.find(x=>x.id==='demand-forecast-accuracy');const r=m.run({actual:10000,forecast:10800,absolute:1600,periods:4});assert.equal(r.out[0][1],16);assert.equal(r.out[1][1],8);assert.equal(r.out[2][1],400);});
test('Procurement: purchase order cycle time and within-target SLA use issued PO cohort',()=>{const m=M.find(x=>x.id==='purchase-order-cycle-time');const r=m.run({orders:40,days:120,target:4,within:34});assert.equal(r.out[0][1],3);assert.equal(r.out[1][1],85);assert.equal(r.out[3][1],6);});test('Business planning: customer credit exposure calculates utilization, headroom and overdue ratio',()=>{const m=M.find(x=>x.id==='customer-credit-exposure');const r=m.run({limit:5000000,outstanding:3500000,overdue:1200000});assert.equal(r.out[0][1],70);assert.equal(r.out[1][1],1500000);assert.ok(Math.abs(r.out[2][1]-34.2857142857)<1e-8);});
test('Operations: freight cost per tonne-km and payload utilization normalize dispatch economics',()=>{const m=M.find(x=>x.id==='freight-cost-per-tonne-km');const r=m.run({cost:600000,tonnes:1200,distance:300,trips:40,payload:30});assert.equal(r.out[0][1],500);assert.ok(Math.abs(r.out[1][1]-1.6666666667)<1e-8);assert.equal(r.out[2][1],100);});
test('Costing: labor efficiency variance compares actual hours with standard hours allowed',()=>{const m=M.find(x=>x.id==='labor-efficiency-variance');const r=m.run({standard:0.5,output:10000,actual:5300,rate:250});assert.equal(r.out[0][1],5000);assert.equal(r.out[2][1],300);assert.equal(r.out[3][1],75000);});
test('Project management: contingency tracking separates consumed reserve and overrun',()=>{const m=M.find(x=>x.id==='project-contingency-cost-control');const r=m.run({base:100000000,reserve:10000000,actual:106000000});assert.equal(r.out[0][1],110000000);assert.equal(r.out[1][1],6000000);assert.equal(r.out[2][1],4000000);assert.equal(r.out[3][1],0);});test('Finance: two-asset portfolio return and volatility use weights and correlation',()=>{const m=M.find(x=>x.id==='portfolio-return-volatility-two-asset');const r=m.run({w1:60,r1:12,sd1:15,w2:40,r2:8,sd2:10,corr:0.25});assert.ok(Math.abs(r.out[0][1]-10.4)<1e-10);assert.ok(Math.abs(r.out[1][1]-10.7238052948)<1e-8);});
test('Finance: real after-tax return adjusts nominal return for tax and inflation',()=>{const m=M.find(x=>x.id==='real-after-tax-return');const r=m.run({nominal:12,tax:20,inflation:5});assert.ok(Math.abs(r.out[0][1]-9.6)<1e-10);assert.ok(Math.abs(r.out[1][1]-4.380952381)<1e-8);});
test('Trade finance: FX cross rate divides same-base currency quotes',()=>{const m=M.find(x=>x.id==='fx-cross-rate');const r=m.run({baseA:83,baseB:90});assert.ok(Math.abs(r.out[0][1]-90/83)<1e-10);});
test('Inventory: warehouse utilization separates weight, floor area and pallet capacity',()=>{const m=M.find(x=>x.id==='warehouse-capacity-utilization');const r=m.run({capacity:10000,stock:6500,area:2000,occupied:1500,pallets:1000,used:700});assert.equal(r.out[0][1],65);assert.equal(r.out[1][1],75);assert.equal(r.out[2][1],70);});
test('Procurement: three-way match compares invoice quantity and price with accepted GRN and PO',()=>{const m=M.find(x=>x.id==='supplier-invoice-three-way-match');const r=m.run({poQty:1000,grnQty:980,invoiceQty:1000,poPrice:50,invoicePrice:52});assert.equal(r.out[0][1],980);assert.equal(r.out[1][1],20);assert.equal(r.out[2][1],1960);});
test('Operations: changeover cost values lost bottleneck contribution plus additional scrap',()=>{const m=M.find(x=>x.id==='production-changeover-cost');const r=m.run({events:12,hours:1.5,rate:10,contribution:700,scrap:25000});assert.equal(r.out[0][1],18);assert.equal(r.out[1][1],180);assert.equal(r.out[4][1],151000);});test('Finance: cash break-even uses fixed cash costs and unit contribution',()=>{const m=M.find(x=>x.id==='cash-break-even-analysis');const r=m.run({fixed:1000000,price:1000,variable:600,target:200000});assert.equal(r.out[0][1],400);assert.equal(r.out[1][1],2500);assert.equal(r.out[3][1],3000);});
test('Investments: portfolio rebalancing calculates target value and buy/sell amount',()=>{const m=M.find(x=>x.id==='portfolio-rebalancing-trade');const r=m.run({portfolio:20000000,holding:5000000,target:30});assert.equal(r.out[0][1],25);assert.equal(r.out[1][1],6000000);assert.equal(r.out[2][1],1000000);});
test('Insurance: required premium solves for target underwriting margin on premium',()=>{const m=M.find(x=>x.id==='insurance-required-premium-estimate');const r=m.run({claims:65000000,expenses:20000000,reinsurance:5000000,margin:15});assert.ok(Math.abs(r.out[1][1]-105882352.94117647)<0.01);assert.ok(Math.abs(r.out[2][1]-15)<1e-10);});
test('Operations: labor utilization distinguishes productive, paid and overtime hours',()=>{const m=M.find(x=>x.id==='labor-hour-utilization');const r=m.run({paid:18000,productive:13500,overtime:1500});assert.equal(r.out[0][1],75);assert.equal(r.out[1][1],4500);assert.ok(Math.abs(r.out[2][1]-8.3333333333)<1e-8);});
test('Inventory: warehouse storage cost per tonne divides period cost by average stock',()=>{const m=M.find(x=>x.id==='warehouse-storage-cost-per-tonne');const r=m.run({cost:600000,stock:4000});assert.equal(r.out[0][1],150);});test('Trade finance: FX payable sensitivity quantifies additional INR cost from depreciation',()=>{const m=M.find(x=>x.id==='fx-payable-exposure-sensitivity');const r=m.run({amount:100000,rate:83,shock:5});assert.equal(r.out[0][1],8300000);assert.equal(r.out[3][1],415000);});
test('Costing: packaging cost per tonne calculates bag requirement and other consumables',()=>{const m=M.find(x=>x.id==='packaging-cost-per-tonne');const r=m.run({output:5000,bagkg:50,bagcost:12,other:2});assert.equal(r.out[0][1],100000);assert.equal(r.out[3][1],1210000);assert.equal(r.out[4][1],242);});
test('Operations: water cost per tonne includes variable and fixed treatment charges',()=>{const m=M.find(x=>x.id==='water-cost-per-tonne');const r=m.run({water:3000,tariff:35,fixed:50000,output:5000});assert.equal(r.out[0][1],0.6);assert.equal(r.out[2][1],155000);assert.equal(r.out[3][1],31);});
test('Operations: thermal fuel cost per tonne uses delivered fuel quantity and handling',()=>{const m=M.find(x=>x.id==='thermal-fuel-cost-per-tonne');const r=m.run({fuel:400000,price:8,handling:30000,output:5000});assert.equal(r.out[0][1],80);assert.equal(r.out[2][1],3230000);assert.equal(r.out[3][1],646);});test('Finance: retirement withdrawal calculator computes required starting corpus and shortfall',()=>{const m=M.find(x=>x.id==='investment-withdrawal-sustainability');const r=m.run({withdrawal:600000,rate:8,years:15,current:5000000});assert.ok(Math.abs(r.out[0][1]-5135687.212755825)<0.01);assert.ok(Math.abs(r.out[2][1]+135687.212755825)<0.01);});
test('Insurance: premium rate per thousand normalizes premium against sum insured',()=>{const m=M.find(x=>x.id==='insurance-premium-rate-per-thousand');const r=m.run({premium:120000,sum:10000000});assert.equal(r.out[0][1],12);});
test('Costing: manufacturing cost variance calculates per-tonne and total impact',()=>{const m=M.find(x=>x.id==='production-cost-variance-per-tonne');const r=m.run({budget:3600,actual:3750,output:5000});assert.equal(r.out[0][1],150);assert.equal(r.out[1][1],750000);});
test('Inventory: days of cover uses usable stock and average daily dispatch',()=>{const m=M.find(x=>x.id==='inventory-days-of-cover');const r=m.run({stock:12000,daily:400});assert.equal(r.out[0][1],30);});
test('Operations: delivery cost per order and tonne uses delivered cohort',()=>{const m=M.find(x=>x.id==='delivery-cost-per-order');const r=m.run({cost:600000,orders:120,tonnes:3000});assert.equal(r.out[0][1],5000);assert.equal(r.out[1][1],200);});test('Finance: expected credit loss applies PD and LGD to exposure at default',()=>{const m=M.find(x=>x.id==='expected-credit-loss-estimate');const r=m.run({ead:5000000,pd:4,lgd:45});assert.equal(r.out[0][1],90000);assert.equal(r.out[2][1],1.8);});
test('Finance: covenant headroom calculates leverage and interest cover against limits',()=>{const m=M.find(x=>x.id==='debt-covenant-headroom');const r=m.run({debt:60000000,ebitda:20000000,ebit:15000000,interest:5000000,maxLev:3.5,minCover:2.5});assert.equal(r.out[0][1],3);assert.equal(r.out[2][1],10000000);assert.equal(r.out[3][1],3);assert.equal(r.out[4][1],2500000);});
test('Operations: production labor productivity measures good output and cost per hour',()=>{const m=M.find(x=>x.id==='production-labor-productivity');const r=m.run({output:6000,hours:12000,cost:3600000});assert.equal(r.out[0][1],0.5);assert.equal(r.out[1][1],600);assert.equal(r.out[2][1],300);});
test('Operations: truck turnaround measures queue share and bay throughput',()=>{const m=M.find(x=>x.id==='truck-turnaround-throughput');const r=m.run({trucks:120,turn:360,queue:120,bays:2,operating:12});assert.equal(r.out[0][1],3);assert.equal(r.out[1][1],33.33333333333333);assert.equal(r.out[2][1],5);});
test('Operations: waste disposal cost separates waste rate and cost per good tonne',()=>{const m=M.find(x=>x.id==='waste-disposal-cost-per-tonne');const r=m.run({waste:125,cost:250000,output:5000});assert.equal(r.out[0][1],2.5);assert.equal(r.out[1][1],50);assert.equal(r.out[2][1],2000);});test('Finance: overdue receivable interest uses contractual rate and days',()=>{const m=M.find(x=>x.id==='delayed-receivable-interest-cost');const r=m.run({principal:1000000,rate:18,days:60});assert.ok(Math.abs(r.out[0][1]-29589.04109589041)<0.01);});
test('Finance: cash buffer calculator identifies period-end funding gap',()=>{const m=M.find(x=>x.id==='cash-buffer-funding-gap');const r=m.run({opening:2000000,inflows:3000000,outflows:4500000,buffer:1000000});assert.equal(r.out[0][1],500000);assert.equal(r.out[1][1],500000);});
test('HR: employee absence cost includes base compensation and incremental replacement cost',()=>{const m=M.find(x=>x.id==='employee-absence-cost');const r=m.run({hours:400,rate:250,replacement:20000,employees:50});assert.equal(r.out[2][1],120000);assert.equal(r.out[3][1],2400);});
test('Operations: maintenance backlog aging reconciles buckets and critical work orders',()=>{const m=M.find(x=>x.id==='maintenance-backlog-aging');const r=m.run({open:100,overdue:30,age07:10,age830:12,age30:8,ageDays:600,critical:5});assert.equal(r.out[0][1],30);assert.equal(r.out[1][1],20);assert.equal(r.out[2][1],8);});
test('Procurement: supplier delivery performance calculates on-time and average late delay',()=>{const m=M.find(x=>x.id==='supplier-delivery-performance');const r=m.run({shipments:100,ontime:85,late:15,delay:90});assert.equal(r.out[0][1],85);assert.equal(r.out[1][1],15);assert.equal(r.out[2][1],6);});
test('Sales: customer order cancellation rate measures count and value separately',()=>{const m=M.find(x=>x.id==='customer-order-cancellation-rate');const r=m.run({orders:200,cancelled:12,value:10000000,cancelValue:600000});assert.equal(r.out[0][1],6);assert.equal(r.out[1][1],6);});test('Finance: FX hedge coverage compares hedged forward cost with unhedged spot settlement',()=>{const m=M.find(x=>x.id==='fx-payable-hedge-coverage');const r=m.run({exposure:100000,hedged:60000,spot:85,forward:84.5});assert.equal(r.out[0][1],60);assert.equal(r.out[5][1],30000);});
test('Investments: bond duration estimates price impact from yield shock',()=>{const m=M.find(x=>x.id==='bond-duration-price-sensitivity');const r=m.run({price:10000000,duration:4.5,shock:50});assert.equal(r.out[0][1],-225000);assert.equal(r.out[1][1],-2.25);});
test('Operations: shift manpower requirement rounds workers up and shows output gap',()=>{const m=M.find(x=>x.id==='production-shift-manpower-requirement');const r=m.run({target:600,productivity:3,hours:8,util:85,current:28});assert.equal(r.out[0][1],30);assert.ok(Math.abs(r.out[2][1]-571.2)<1e-10);assert.equal(r.out[3][1],2);});
test('Procurement: supplier spend budget variance includes open purchase commitments',()=>{const m=M.find(x=>x.id==='supplier-spend-budget-variance');const r=m.run({budget:10000000,actual:6000000,commit:3500000});assert.equal(r.out[0][1],9500000);assert.equal(r.out[1][1],500000);assert.equal(r.out[2][1],95);});
test('Costing: rework cost per tonne includes incremental labor and material cost',()=>{const m=M.find(x=>x.id==='quality-rework-cost-per-tonne');const r=m.run({hours:400,rate:250,material:70000,output:5000});assert.equal(r.out[0][1],100000);assert.equal(r.out[1][1],170000);assert.equal(r.out[2][1],34);});test('Investments: PEG ratio divides P/E by growth percentage',()=>{const m=M.find(x=>x.id==='peg-ratio-equity-valuation');const r=m.run({price:150,eps:10,growth:15});assert.equal(r.out[0][1],15);assert.equal(r.out[1][1],1);});
test('Procurement: moisture-adjusted dry-basis raw material cost deducts wet-basis moisture',()=>{const m=M.find(x=>x.id==='moisture-adjusted-raw-material-cost');const r=m.run({wet:1000,moisture:10,price:1600,charges:100});assert.equal(r.out[0][1],900);assert.equal(r.out[2][1],1700000);assert.ok(Math.abs(r.out[3][1]-1888.888888888889)<0.01);});
test('Costing: factory overhead absorption identifies under-recovery against actual overhead',()=>{const m=M.find(x=>x.id==='factory-overhead-absorption');const r=m.run({budget:3000000,normal:50000,actualOH:3200000,output:45000});assert.equal(r.out[0][1],60);assert.equal(r.out[1][1],2700000);assert.equal(r.out[3][1],500000);});
test('Operations: bagging line capacity converts bag speed and utilization to monthly tonnes',()=>{const m=M.find(x=>x.id==='bagging-line-capacity');const r=m.run({rate:600,weight:50,hours:8,shifts:2,days:25,util:80});assert.equal(r.out[0][1],192000);assert.equal(r.out[1][1],9600);assert.equal(r.out[2][1],192);});test('Finance: cash reserve coverage calculates days of operating cash on hand',()=>{const m=M.find(x=>x.id==='cash-reserve-coverage-days');const r=m.run({cash:6000000,daily:200000});assert.equal(r.out[0][1],30);});
test('Finance: interest-rate shock calculates incremental simple interest over a period',()=>{const m=M.find(x=>x.id==='interest-rate-shock-cost');const r=m.run({debt:100000000,rate:9,shock:100,days:365});assert.equal(r.out[0][1],9000000);assert.equal(r.out[1][1],10000000);assert.equal(r.out[2][1],1000000);});
test('Inventory: silo utilization uses permitted operating fill rather than nameplate capacity',()=>{const m=M.find(x=>x.id==='silo-capacity-utilization');const r=m.run({capacity:1000,stock:650,fill:90});assert.ok(Math.abs(r.out[0][1]-72.2222222222)<1e-8);assert.equal(r.out[2][1],250);});
test('Inventory: raw material planning deducts only stock above safety reserve',()=>{const m=M.find(x=>x.id==='production-raw-material-requirement');const r=m.run({production:5000,consumption:900,stock:4000,safety:500});assert.equal(r.out[0][1],4500);assert.equal(r.out[1][1],3500);assert.equal(r.out[2][1],1000);});test('Tax: progressive manual slabs apply marginal rates to each band',()=>{const m=M.find(x=>x.id==='progressive-tax-manual-slabs');const r=m.run({income:1500000,cap1:300000,rate1:5,cap2:900000,rate2:10,rate3:20});assert.equal(r.out[0][1],195000);assert.equal(r.out[1][1],13);});
test('Tax: withholding gross-up solves gross amount for required net receipt',()=>{const m=M.find(x=>x.id==='withholding-tax-gross-up');const r=m.run({net:90000,rate:10});assert.equal(r.out[0][1],100000);assert.equal(r.out[1][1],10000);});
test('Investments: capital gain estimate applies user-entered rate only to positive gain',()=>{const m=M.find(x=>x.id==='capital-gain-after-tax-estimate');const r=m.run({sale:5000000,cost:3500000,expenses:100000,tax:20});assert.equal(r.out[0][1],1400000);assert.equal(r.out[1][1],280000);assert.equal(r.out[2][1],1120000);});
test('Operations: bag wastage calculator measures damaged bags and cost per tonne',()=>{const m=M.find(x=>x.id==='bag-wastage-cost-analysis');const r=m.run({issued:100000,packed:98000,cost:12,output:4900});assert.equal(r.out[0][1],2000);assert.equal(r.out[1][1],2);assert.equal(r.out[2][1],24000);});
test('Project management: liquidated damages respect delay days and contractual cap',()=>{const m=M.find(x=>x.id==='project-delay-cost-impact');const r=m.run({baseline:180,actual:200,contract:50000000,daily:50000,cap:10,mitigation:300000});assert.equal(r.out[0][1],20);assert.equal(r.out[1][1],1000000);assert.equal(r.out[4][1],1300000);});
test('Operations: warehouse picking accuracy reports order and line-level errors',()=>{const m=M.find(x=>x.id==='warehouse-picking-accuracy');const r=m.run({orders:100,correct:96,lines:5000,errors:25});assert.equal(r.out[0][1],96);assert.equal(r.out[1][1],99.5);assert.equal(r.out[2][1],4);});test('Finance: trade-credit discount cost annualizes the discount forgone over extra credit days',()=>{const m=M.find(x=>x.id==='trade-credit-early-payment-cost');const r=m.run({amount:1000000,discount:2,discountDays:10,netDays:30});assert.equal(r.out[0][1],980000);assert.equal(r.out[1][1],20000);assert.ok(Math.abs(r.out[3][1]-37.244897959183675)<1e-9);});
test('Sales: average sales cycle uses closed opportunities and consistent elapsed days',()=>{const m=M.find(x=>x.id==='sales-cycle-length-average');const r=m.run({days:2400,closed:80});assert.equal(r.out[0][1],30);assert.throws(()=>m.run({days:100,closed:0}),/greater than zero/i);});
test('Sales: quote-to-order conversion validates matched quote and order counts',()=>{const m=M.find(x=>x.id==='quote-to-order-conversion');const r=m.run({quotes:250,orders:75});assert.equal(r.out[0][1],30);assert.equal(r.out[1][1],175);assert.throws(()=>m.run({quotes:100,orders:101}),/between zero and quotations/i);});
test('Sales: forecast accuracy reports absolute error and directional bias',()=>{const m=M.find(x=>x.id==='sales-forecast-accuracy');const r=m.run({forecast:11000000,actual:10000000});assert.equal(r.out[0][1],90);assert.equal(r.out[1][1],10);assert.equal(r.out[2][1],1000000);});

const commandCore = require('./command-bar.js');
const commandFixtures = [
  {id:'emi',name:'Loan EMI',cat:'Finance',kw:[],in:[{k:'P',l:'Loan amount',u:'₹',d:null},{k:'a',l:'Annual interest',u:'%',d:null},{k:'n',l:'Tenure',u:'months',d:null}]},
  {id:'gst',name:'GST invoice split',cat:'Finance',kw:[],in:[]},
  {id:'torque',name:'Motor shaft torque',cat:'Motors',kw:[],in:[]},
  {id:'gear',name:'Gearbox ratio and output torque',cat:'Gearbox',kw:[],in:[]},
  {id:'electricity',name:'Electricity consumption cost',cat:'Electrical',kw:[],in:[]},
  {id:'adctr',name:'Advertising click-through rate',cat:'Marketing',kw:[],in:[]}
];

test('command bar: Indian amount, interest and tenure extraction for EMI', () => {
  const parsed = commandCore.parseQuery('EMI for ₹5 lakh at 9% for 3 years', commandFixtures[0]);
  assert.deepEqual(parsed.values, {P:500000,a:9,n:36});
  assert.equal(parsed.missing.length, 0);
});

test('command bar: crore, lakh, thousand and k amount formats', () => {
  const cases = [['₹1.25 crore',12500000],['5 lakh',500000],['7.5 lac',750000],['250k',250000],['2 thousand',2000]];
  for (const [query, expected] of cases) {
    const parsed = commandCore.parseQuery(query+' loan at 9% for 24 months', commandFixtures[0]);
    assert.equal(parsed.values.P, expected, query);
  }
});

test('command bar: Hinglish loan phrasing resolves to Loan EMI', () => {
  for (const query of ['loan ka hafta','loan ki kist','loan emi','monthly loan payment','installment calculator']) {
    assert.equal(commandCore.rank(commandFixtures, query, 1)[0]?.module.id, 'emi', query);
  }
});

test('command bar: common typos do not route electricity query to advertising CTR', () => {
  const ranked = commandCore.rank(commandFixtures, 'electrcity bill', 4);
  assert.equal(ranked[0]?.module.id, 'electricity');
  assert.ok(!ranked.some(x => x.module.id === 'adctr'));
});

test('command bar: unsupported BMI query does not produce a confident redirect', () => {
  const best = commandCore.rank(commandFixtures, 'BMI', 1)[0];
  assert.ok(!best || best.score < .48);
});

test('command bar: direct unit conversion uses the deterministic unit registry', () => {
  const converted = commandCore.parseConversion('1 metre to feet', units);
  assert.ok(converted);
  assert.ok(Math.abs(converted.result - 3.280839895) < 1e-8);
  assert.equal(commandCore.parseConversion('1 metre to kilograms', units), null);
});

test('command bar: arithmetic parser handles direct arithmetic and rejects prose', () => {
  assert.equal(commandCore.parseArithmetic('1250 * 4 + 18% * 5000'), 5900);
  assert.equal(commandCore.parseArithmetic('how much cement for slab'), null);
});

test('command bar: fuzzy matcher passes 100 representative real-world query variants', () => {
  const groups = [
    ['emi',['loan ka hafta','loan ki kist','loan emi','monthly loan payment','monthly installment','installment calculator','emi calculator','loan repayment','home loan emi','car loan emi','personal loan emi','loan monthly payment','emi for 5 lakh','5 lakh loan','loan amount and interest','calculate my emi','monthly loan installment','loan payment calculator','interest and tenure emi','emi kitna']],
    ['gst',['gst','gst kitna','gst calculation','gst invoice','tax split','cgst sgst','igst calculation','goods and services tax','invoice gst','gst on sale','gst amount','gst inclusive','gst exclusive','tax invoice split','gst percentage','calculate gst','gst breakup','gst bill','gst on purchase','gst rate']],
    ['torque',['motor torque','shaft torque','torque calculation','motor shaft torque','torque from kw rpm','motor power torque','shaft power torque','torque at rpm','calculate torque','torque in newton metre','N m torque','motor torque calculator','power and speed torque','rotating shaft torque','torque output','torque of motor','shaft torque calculation','torque formula','motor rpm torque','calculate motor torque']],
    ['gear',['gearbox','gear ratio','reduction ratio','gearbox ratio','output torque gearbox','gear speed ratio','motor gearbox ratio','reducer ratio','speed reduction','gearbox output speed','gear ratio calculator','reduction gearbox','input output speed ratio','gearbox torque','calculate gear ratio','speed reducer','gear train ratio','gearbox output rpm','gear reduction','ratio of gearbox']],
    ['electricity',['electricity','electricity bill','electrcity bill','electric bill','bijli bill','light bill','kwh bill','electricity consumption cost','power bill','electricity units','electricity charges','electricity cost','energy bill','electricity usage','monthly power bill','electric units cost','calculate electricity bill','kwh cost','electric meter bill','power consumption bill']]
  ];
  let checked=0;
  for(const [id,queries] of groups)for(const query of queries){assert.equal(commandCore.rank(commandFixtures,query,1)[0]?.module.id,id,query);checked++;}
  assert.equal(checked,100);
});
