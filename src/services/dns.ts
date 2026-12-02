export async function resolveClaude(): Promise<string[]> {
  const response = await fetch('https://cloudflare-dns.com/dns-query?name=claude.ai&type=A', {
    headers: { Accept: 'application/dns-json' },
  });
  if (!response.ok) throw new Error('DNS service unavailable');
  const data: { Status?: number; Answer?: { type?: number; data?: string }[] } = await response.json();
  if (data.Status !== 0 || !Array.isArray(data.Answer)) throw new Error('No DNS answer');
  const addresses = data.Answer.filter(record => record.type === 1 && typeof record.data === 'string').map(record => record.data!);
  if (!addresses.length) throw new Error('No IPv4 records returned');
  return addresses;
}
