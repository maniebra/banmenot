import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { comparison } from './assessment.ts';
import { severity } from './severity.ts';

test('location comparison preserves missing data and flags differences for review', () => {
  assert.equal(comparison('US', 'US'), 'Match');
  assert.equal(comparison('US', 'CA'), 'Different');
  assert.equal(comparison(undefined, 'CA'), 'Unavailable');
  assert.equal(severity('US', 'CA'), 'review');
  assert.equal(severity('US', null), 'unknown');
  assert.equal(severity('US', 'US'), 'clear');
});
