export function severity(ip: string | null, device: string | null): 'review' | 'unknown' | 'clear' {
  if (!ip || !device) return 'unknown';
  return ip === device ? 'clear' : 'review';
}
