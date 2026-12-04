import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { lookupIp } from '../services/location.ts';

test('IP lookup maps HTTPS results and reports unavailable or rate-limited responses', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({ success: true, country_code: 'US', city: 'Boston', timezone: { id: 'America/New_York' }, connection: { isp: 'Example' } })));
  try {
    const result = await lookupIp();
    assert.equal(fetchMock.mock.calls[0].arguments[0], 'https://ipwho.is/');
    assert.equal(result.code, 'US');
    assert.equal(result.timezone, 'America/New_York');
    assert.equal(result.provider, 'Example');
    assert.equal(result.proxy, undefined);
    fetchMock.mock.mockImplementation(async () => new Response(null, { status: 429 }));
    await assert.rejects(lookupIp(), /limit reached/);
    fetchMock.mock.mockImplementation(async () => new Response(JSON.stringify({ success: false })));
    await assert.rejects(lookupIp(), /no country/);
  } finally {
    fetchMock.mock.restore();
  }
});
