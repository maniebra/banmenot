import type { CheckState } from '../hooks/useLocationCheck';
import { classify, countryName } from '../lib/assessment';

interface Props { number: string; title: string; subtitle: string; data: CheckState; action: () => void; button: string }
export function Signal({ number, title, subtitle, data, action, button }: Props) {
  const label = data.state === 'loading' ? 'Checking…' : data.state === 'error' ? 'Check unavailable' : countryName(data.code);
  const detail = data.detail || (data.code ? (classify(data.code) === 'supported' ? 'On Anthropic’s list' : 'Not on Anthropic’s list') : 'Run this check to see a result');
  return <div className="signal">
    <span className="signal-number">{number}</span>
    <div className="signal-title"><h3>{title}</h3><p>{subtitle}</p></div>
    <div className="signal-result" aria-live="polite"><strong>{label}</strong><span>{detail}</span>{data.code && data.detail && <span>{classify(data.code) === 'supported' ? 'On Anthropic’s list' : 'Not on Anthropic’s list'}</span>}</div>
    <button type="button" onClick={action} disabled={data.state === 'loading'}>{data.code || data.state === 'error' ? `Recheck ${title.toLowerCase()}` : button}<span aria-hidden="true">↗</span></button>
  </div>;
}
