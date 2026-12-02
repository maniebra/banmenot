import { classify } from './assessment.ts';

export type Severity = 'high' | 'review' | 'unknown' | 'clear';
export function severity(ip: string | null, device: string | null): Severity {
  if (classify(device) === 'unlisted') return 'high';
  if (classify(ip) === 'unlisted' || (ip && device && ip !== device)) return 'review';
  if (!ip || !device) return 'unknown';
  return 'clear';
}
