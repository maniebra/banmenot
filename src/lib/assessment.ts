const names = new Intl.DisplayNames(['en'], { type: 'region' });
export function countryName(code: string | null) {
  return code ? names.of(code) ?? code : 'Not checked';
}
export function comparison(first: string | null | undefined, second: string | null | undefined) {
  if (!first || !second) return 'Unavailable';
  return first === second ? 'Match' : 'Different';
}
