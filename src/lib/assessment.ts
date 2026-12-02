import { supported } from '../data/supported.ts';

export function classify(code: string | null) {
  return !code ? 'unknown' : supported.has(code.toUpperCase()) ? 'supported' : 'unlisted';
}

export function assess(ip: string | null, location: string | null) {
  const values = [ip, location].filter((code): code is string => Boolean(code));
  if (!values.length) return 'unknown';
  if (values.some(code => classify(code) === 'unlisted')) return 'unlisted';
  return ip && location ? 'supported' : 'partial';
}

const names = new Intl.DisplayNames(['en'], { type: 'region' });
export function countryName(code: string | null) {
  return code ? names.of(code) ?? code : 'Not checked';
}

export function comparison(first: string | null | undefined, second: string | null | undefined) {
  if (!first || !second) return 'Unavailable';
  return first === second ? 'Match' : 'Different';
}
