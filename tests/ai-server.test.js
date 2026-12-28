const test = require('node:test');
const assert = require('node:assert/strict');
const { convert } = require('../server');

test('converts 700 kW to mechanical horsepower', () => {
  const result = convert(700, 'kw', 'hp');
  assert.ok(result);
  assert.equal(result.from, 'kW');
  assert.equal(result.to, 'hp');
  assert.ok(Math.abs(result.result - 938.7155) < 0.001);
});

test('normalizes informal unit aliases', () => {
  const result = convert(700, 'kilowatts', 'horsepower');
  assert.ok(result);
  assert.ok(Math.abs(result.result - 938.7155) < 0.001);
});

test('converts compatible length units', () => {
  assert.equal(convert(1, 'ft', 'mm').result, 304.8);
});

test('rejects incompatible or unknown units', () => {
  assert.equal(convert(1, 'kw', 'kg'), null);
  assert.equal(convert(1, 'madeup', 'hp'), null);
});
