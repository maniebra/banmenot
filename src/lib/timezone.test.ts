import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { timeZoneCommands } from './timezone.ts';

test('time zone commands use the validated IP time zone and reject unsafe or unknown input', () => {
  assert.equal(timeZoneCommands('Asia/Tehran')?.Linux, "sudo timedatectl set-timezone 'Asia/Tehran'");
  assert.match(timeZoneCommands('America/New_York')?.Windows || '', /America\/New_York/);
  assert.equal(timeZoneCommands(undefined), null);
  assert.equal(timeZoneCommands("Asia/Tehran'; reboot"), null);
  assert.equal(timeZoneCommands('Not/AZone'), null);
});
