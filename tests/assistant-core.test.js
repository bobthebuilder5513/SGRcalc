const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../assistant-core');

const ev = expression => Function('"use strict"; return (' + expression + ')')();

test('understands informal kW to horsepower wording', () => {
  for (const q of [
    '700 kw motor is howmuch hp',
    'How many horsepower in 700 kilowatts?',
    'Convert 700 kilowatts into horse power',
    'what hp for a 700 kW motor?',
    '700kW to HP'
  ]) {
    const result = core.understand(q, [], ev);
    assert.equal(result.kind, 'answer', q);
    assert.ok(Math.abs(result.calculation.result - 938.7155) < 0.001, q);
  }
});

test('understands length, mass and pressure conversions', () => {
  assert.equal(core.convertIntent('1 running foot in mm').calculation.result, 304.8);
  assert.equal(core.convertIntent('2 tonnes to kg').calculation.result, 2000);
  assert.equal(core.convertIntent('10 bar into kPa').calculation.result, 1000);
});

test('asks for width when running feet are confused with square feet', () => {
  const result = core.understand('1 running ft is howmuch sq ft', [], ev);
  assert.equal(result.kind, 'clarify');
  assert.match(result.reply, /width/i);
});

test('calculates percentage in common natural phrasings', () => {
  assert.equal(core.understand('356 out of 452 what is percentage', [], ev).calculation.percentage, 356 / 452 * 100);
  assert.equal(core.understand('452 total and gain 356', [], ev).calculation.percentage, 356 / 452 * 100);
});

test('understands percentage-of and reverse percentage questions', () => {\n  assert.equal(core.understand('what is 10% of 250', [], ev).calculation.result, 25);\n  assert.equal(core.understand('356 is what percentage of 452', [], ev).calculation.percentage, 356 / 452 * 100);\n  assert.equal(core.understand('356 is 50% of what', [], ev).calculation.total, 712);\n});\n\ntest('understands natural-language difference and sum', () => {\n  assert.equal(core.understand('difference between 452 and 356', [], ev).calculation.result, 96);\n  assert.equal(core.understand('sum of 1250 and 350', [], ev).calculation.result, 1600);\n});\n\ntest('handles arithmetic expressions without an AI service', () => {
  const result = core.understand('what is 1250 + 350', [], ev);
  assert.equal(result.calculation.result, 1600);
});

test('discovers a calculator and extracts known inputs', () => {
  const catalog = [{
    id: 'motor-torque', name: 'Motor shaft torque', cat: 'Motors',
    f: 'T = 9549.3 × P / N',
    kw: [/torque/, /motor/, /\bkw\b/],
    in: [{ k: 'P', l: 'Power', u: 'kW', d: null, nl: '(\\d+(?:\\.\\d+)?)\\s*(?:kw|kilowatt)' },
         { k: 'N', l: 'Speed', u: 'rpm', d: null, nl: '(\\d+(?:\\.\\d+)?)\\s*rpm' }]
  }];
  const result = core.understand('motor torque for 75 kW at 1450 rpm', catalog, ev);
  assert.equal(result.kind, 'calculator');
  assert.equal(result.calculator.id, 'motor-torque');
  assert.equal(result.values.P, 75);
  assert.equal(result.values.N, 1450);
});
