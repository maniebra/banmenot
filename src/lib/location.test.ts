import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { lookupIp, lookupIpLocate } from '../services/location.ts';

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


test('IPLocate maps its response and handles rate limits', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({ country_code: 'CA', city: 'Toronto', time_zone: 'America/Toronto', asn: { name: 'Example' }, privacy: { is_proxy: false } })));
  try {
    const result = await lookupIpLocate();
    assert.equal(fetchMock.mock.calls[0].arguments[0], 'https://www.iplocate.io/api/lookup/');
    assert.equal(result.code, 'CA');
    assert.equal(result.timezone, 'America/Toronto');
    assert.equal(result.proxy, false);
    fetchMock.mock.mockImplementation(async () => new Response(null, { status: 429 }));
    await assert.rejects(lookupIpLocate(), /limit reached/);
  } finally {
    fetchMock.mock.restore();
  }
});
