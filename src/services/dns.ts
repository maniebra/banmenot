export async function resolveDomain(domain: string): Promise<string[]> {
  const host = domain.trim().toLowerCase();
  if (host.length > 253 || !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(host)) throw new Error('Enter a valid domain, such as example.com.');
  const response = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=A`, { headers: { Accept: 'application/dns-json' } });
  if (!response.ok) throw new Error('DNS service unavailable. Try again.');
  const data: { Status?: number; Answer?: { type?: number; data?: string }[] } = await response.json();
  if (data.Status !== 0 || !Array.isArray(data.Answer)) throw new Error('No DNS answer for this domain.');
  const addresses = data.Answer.filter(record => record.type === 1 && typeof record.data === 'string').map(record => record.data!);
  if (!addresses.length) throw new Error('No IPv4 records returned for this domain.');
  return addresses;
}
