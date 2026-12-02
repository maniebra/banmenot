import { useEffect, useState } from 'react';
import { Commands } from './Commands';
import { resolveClaude } from '../services/dns';
import { severity } from '../lib/severity';
import { useClock } from '../hooks/useClock';
import { useLocationCheck } from '../hooks/useLocationCheck';
import { assess, classify, comparison, countryName } from '../lib/assessment';
import { lookupDevice, lookupIp } from '../services/location';

const summaries = {
  unknown: ['No location result yet', 'Waiting for a location check. A ban risk cannot be determined from the available information.'],
  partial: ['One location is listed', 'One detected location is supported. Check device location for more context.'],
  supported: ['Locations are listed', 'Both detected locations appear on Anthropic’s supported list. This does not guarantee access.'],
  unlisted: ['Location needs attention', 'A detected location is not on Anthropic’s supported list. Review the report below.'],
};

export function App() {
  const ip = useLocationCheck(lookupIp);
  const device = useLocationCheck(lookupDevice);
  const { now, zone } = useClock();
  const [dns, setDns] = useState('Checking…');
  useEffect(() => {
    let active = true;
    void resolveClaude().then(addresses => { if (active) setDns(addresses.join(', ')); }).catch(() => { if (active) setDns('Unavailable — check your connection'); });
    return () => { active = false; };
  }, []);
  useEffect(() => { void ip.check(); }, [ip.check]);
  useEffect(() => {
    let active = true;
    if (navigator.permissions) {
      void navigator.permissions.query({ name: 'geolocation' }).then(permission => {
        if (active && permission.state === 'granted') void device.check();
      }).catch(() => {});
    }
    return () => { active = false; };
  }, [device.check]);
  const assessment = assess(ip.result.code, device.result.code);
  const [title, description] = summaries[assessment];
  const level = severity(ip.result.code, device.result.code);
  const levelLabels = { high: 'High · unlisted device location', review: 'Review · location discrepancy', unknown: 'Unknown · incomplete checks', clear: 'No location issue found' };
  const countries = comparison(ip.result.code, device.result.code);
  const timezones = comparison(ip.result.timezone, zone === 'Unavailable' ? null : zone);
  const proxy = typeof ip.result.proxy === 'boolean' ? (ip.result.proxy ? 'Detected' : 'Not detected') : 'Unavailable';
  const locale = navigator.language || 'Unavailable';
  const checked = [ip.result.code, device.result.code].filter(Boolean).length;
  const status = (code: string | null) => code ? `${countryName(code)} · ${classify(code) === 'supported' ? 'Listed' : 'Not listed'}` : 'Unavailable';
  const context = Object.entries(ip.result.context || {}).map(([key, value]) => [key, value == null || value === '' ? 'Unavailable' : typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)]);
  const localSignals = [['Browser languages', navigator.languages?.join(', ') || locale], ['Browser online', navigator.onLine ? 'Yes' : 'No'], ['Cookies enabled', navigator.cookieEnabled ? 'Yes' : 'No'], ['Secure context', window.isSecureContext ? 'Yes' : 'No'], ['Device UTC offset (minutes)', String(-now.getTimezoneOffset())], ['Location checks completed', `${checked} of 2`]];
  const report = [
    'Claude location risk report', `Generated: ${now.toLocaleString()}`, `Assessment: ${title}`, `Severity: ${levelLabels[level]}`,
    `Network location: ${status(ip.result.code)}`, `Device location: ${status(device.result.code)}`,
    `Public DNS (Cloudflare, A records): ${dns}`, `Country comparison: ${countries}`, `Device time zone: ${zone}`, `Network time zone: ${ip.result.timezone || 'Unavailable'}`,
    `Time zone comparison: ${timezones}`, `Proxy indicator: ${proxy}`, `Network provider: ${ip.result.provider || 'Unavailable'}`,
    ...context.map(([key, value]) => `${key}: ${value}`), ...localSignals.map(([key, value]) => `${key}: ${value}`), `Browser language: ${locale}`, `Location accuracy: ${device.result.accuracy == null ? 'Unavailable' : `${Math.round(device.result.accuracy)} m`}`,
    '', 'This is not a prediction of account bans. IP geolocation, proxy detection, and time zones are imperfect. Anthropic may use other signals.',
    'Supported locations: https://support.claude.com/en/articles/8461763-where-can-i-access-claude', 'Policy list checked December 2026.',
  ].join('\n');
  function downloadReport() {
    const url = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'claude-location-report.txt'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="/" aria-label="Banmenot home"><span className="brand-mark">b</span> banmenot</a><span className="top-context">Location intelligence</span></header>
    <main>
      <div className="page-heading"><div><p className="eyebrow">CLAUDE ACCESS</p><h1>Location risk report</h1><p>Understand the location signals associated with your connection.</p></div><button className="secondary" type="button" onClick={downloadReport}>↓ <span>Download report</span></button></div>
      <section className={`overview ${level}`} aria-live="polite"><div className="overview-content"><span className="overview-icon" aria-hidden="true">{assessment === 'unlisted' ? '!' : assessment === 'unknown' ? '·' : '✓'}</span><div><p className="eyebrow">LOCATION ASSESSMENT</p><h2>{title}</h2><p className="severity-label">{levelLabels[level]}</p><p>{description}</p></div></div><div className="overview-meta"><strong>{checked} of 2</strong><span>locations checked</span></div></section>
      <section className="panel dns-card" aria-live="polite"><div><h2>Public DNS resolution</h2><p>claude.ai · IPv4 records from Cloudflare DNS over HTTPS</p></div><strong>{dns}</strong></section>
      <div className="dashboard"><section className="panel checks"><div className="panel-heading"><div><h2>Location signals</h2><p>IP lookup runs automatically when this page opens.</p></div><button className="text-button" onClick={() => void ip.check()} disabled={ip.result.state === 'loading'}>Refresh IP</button></div>
        <div className="signal-row"><div><h3>Network location</h3><p>{ip.result.state === 'loading' ? 'Checking your IP…' : ip.result.detail || 'Estimated from your public IP address'}</p></div><div className="row-value"><strong>{ip.result.code ? countryName(ip.result.code) : ip.result.state === 'loading' ? 'Checking…' : 'Unavailable'}</strong><span>{ip.result.code ? (classify(ip.result.code) === 'supported' ? 'On supported list' : 'Not on supported list') : 'Check connection and retry'}</span></div></div>
        <div className="signal-row"><div><h3>Device location</h3><p>{device.result.detail || 'Uses browser location services with your permission.'}</p></div><div className="row-value"><strong>{device.result.code ? countryName(device.result.code) : device.result.state === 'loading' ? 'Checking…' : 'Not checked'}</strong><span>{device.result.code ? (classify(device.result.code) === 'supported' ? 'On supported list' : 'Not on supported list') : 'Permission required'}</span></div></div>
        <div className="location-action"><p>With location permission, coordinates are sent to OpenStreetMap to identify your country.</p><button className="primary" onClick={() => void device.check()} disabled={device.result.state === 'loading'}>{device.result.state === 'loading' ? 'Checking…' : device.result.code || device.result.state === 'error' ? 'Check device again' : 'Check device location'}</button></div>
      </section>
      <section className="panel metrics"><div className="panel-heading"><div><h2>Other signals</h2><p>Context only, not evidence of a ban.</p></div></div><dl><div><dt>Country comparison</dt><dd>{countries}</dd></div><div><dt>Time zone comparison</dt><dd>{timezones}</dd></div><div><dt>Proxy indicator</dt><dd>{proxy}</dd></div><div><dt>Network provider</dt><dd>{ip.result.provider || 'Unavailable'}</dd></div><div><dt>Browser language</dt><dd>{locale}</dd></div><div><dt>Device time zone</dt><dd>{zone}</dd></div><div><dt>Device time</dt><dd>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</dd></div><div><dt>Location accuracy</dt><dd>{device.result.accuracy == null ? 'Unavailable' : `± ${Math.round(device.result.accuracy)} m`}</dd></div></dl></section></div>
      <section className="panel evidence"><div className="panel-heading"><div><h2>Signal details</h2><p>Technical context; these fields are not known ban criteria.</p></div></div><dl>{[...context, ...localSignals].map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></section>
      <Commands networkTimezone={ip.result.timezone} />
      <section className="report"><div><p className="eyebrow">HOW TO READ THIS</p><h2>About this report</h2></div><div><p>Severity describes location evidence, not the likelihood of an account ban. High means the device country is unlisted; Review means the network country is unlisted or the two countries differ; Unknown means a check is missing; No location issue means both countries match and are listed. This tool compares locations with Anthropic’s published list. It cannot see your Claude account or predict whether it will be suspended. Different countries or time zones can have ordinary explanations; proxy detection and IP geolocation can be wrong.</p><p>The automatic network check sends your IP address to ip-api. Device coordinates are sent to OpenStreetMap when you request a check or have already granted location permission. The DNS check sends a query for claude.ai to Cloudflare. Your report is generated in your browser.</p><a href="https://support.claude.com/en/articles/8461763-where-can-i-access-claude" target="_blank" rel="noreferrer">View supported locations ↗</a></div></section>
    </main><footer><span>Independent of Anthropic</span><span>Supported list checked December 2026</span></footer>
  </div>;
}
