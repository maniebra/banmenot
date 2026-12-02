import { test, mock } from 'node:test';
import { strict as assert } from 'node:assert';
import { resolveClaude } from '../services/dns.ts';

test('internet DNS accepts only IPv4 answer records and rejects failed responses', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({ Status: 0, Answer: [{ type: 5, data: 'alias.example' }, { type: 1, data: '192.0.2.1' }] })));
  try {
    assert.deepEqual(await resolveClaude(), ['192.0.2.1']);
    fetchMock.mock.mockImplementation(async () => new Response(JSON.stringify({ Status: 3 }), { status: 200 }));
    await assert.rejects(resolveClaude());
  } finally { fetchMock.mock.restore(); }
});
