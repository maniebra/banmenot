import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { assess, classify } from './assessment.ts';

test('assessment reflects supported, missing and conflicting location signals', () => {
  assert.equal(classify('us'), 'supported');
  assert.equal(classify('IR'), 'unlisted');
  assert.equal(assess(null, null), 'unknown');
  assert.equal(assess('US', null), 'partial');
  assert.equal(assess(null, 'US'), 'partial');
  assert.equal(assess('US', 'CA'), 'supported');
  assert.equal(assess('US', 'IR'), 'unlisted');
});

test('comparisons do not claim a match when data is missing', async () => {
  const { comparison } = await import('./assessment.ts');
  assert.equal(comparison('US', 'US'), 'Match');
  assert.equal(comparison('US', 'CA'), 'Different');
  assert.equal(comparison(undefined, 'CA'), 'Unavailable');
});

test('severity prioritizes an unlisted device location and preserves uncertainty', async () => {
  const { severity } = await import('./severity.ts');
  assert.equal(severity('US', 'IR'), 'high');
  assert.equal(severity('IR', 'US'), 'review');
  assert.equal(severity('US', 'CA'), 'review');
  assert.equal(severity('US', null), 'unknown');
  assert.equal(severity('US', 'US'), 'clear');
});
