const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const inlineScript = html.split('<script>')[1]?.split('</script>')[0];
assert.ok(inlineScript, 'index.html must contain the application script');
const calculationCore = inlineScript.slice(0, inlineScript.indexOf('/* ---------- state, history ---------- */'));
const context = vm.createContext({ console, Math, Number, Error, String, RegExp, Set, Object, Array });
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
