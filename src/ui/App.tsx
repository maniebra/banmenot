import { useEffect, useState, type FormEvent } from 'react';
import { Activity, Download, Globe2, LocateFixed, Moon, RefreshCw, Search, ShieldCheck, Sun } from 'lucide-react';
import { Commands } from './Commands';
import { resolveDomain } from '../services/dns';
import { severity } from '../lib/severity';
import { useClock } from '../hooks/useClock';
import { useLocationCheck } from '../hooks/useLocationCheck';
import { comparison, countryName } from '../lib/assessment';
import { lookupDevice, lookupIp, lookupIpLocate } from '../services/location';

export function App() {
  const [view, setView] = useState<'overview' | 'details'>('overview');
  const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  const ipWho = useLocationCheck(lookupIp);
  const ipLocate = useLocationCheck(lookupIpLocate);
  const [ipProvider, setIpProvider] = useState<'ipwho' | 'iplocate' | 'all'>('ipwho');
  const ip = ipProvider === 'iplocate' || (ipProvider === 'all' && !ipWho.result.code && ipLocate.result.code) ? ipLocate : ipWho;
  const device = useLocationCheck(lookupDevice);
  const { now, zone } = useClock();
  const [domain, setDomain] = useState('example.com');
  const [queriedDomain, setQueriedDomain] = useState('example.com');
  const [dns, setDns] = useState('Checking…');
  useEffect(() => {
    let active = true;
    setDns('Checking…');
    void resolveDomain(queriedDomain).then(addresses => { if (active) setDns(addresses.join(', ')); }).catch((error: unknown) => { if (active) setDns(error instanceof Error ? error.message : 'DNS lookup unavailable.'); });
    return () => { active = false; };
  }, [queriedDomain]);
  function checkDomain(event: FormEvent) {
    event.preventDefault();
    const next = domain.trim().toLowerCase();
    if (next === queriedDomain) {
      setDns('Checking…');
      void resolveDomain(next).then(addresses => setDns(addresses.join(', '))).catch((error: unknown) => setDns(error instanceof Error ? error.message : 'DNS lookup unavailable.'));
    } else setQueriedDomain(next);
  }
  useEffect(() => {
    if (ipProvider !== 'iplocate') void ipWho.check();
    if (ipProvider !== 'ipwho') void ipLocate.check();
  }, [ipProvider, ipWho.check, ipLocate.check]);
  useEffect(() => {
    let active = true;
    if (navigator.permissions) {
      void navigator.permissions.query({ name: 'geolocation' }).then(permission => {
        if (active && permission.state === 'granted') void device.check();
      }).catch(() => {});
    }
    return () => { active = false; };
  }, [device.check]);
  const disagree = ipProvider === 'all' && !!ipWho.result.code && !!ipLocate.result.code && ipWho.result.code !== ipLocate.result.code;
  const level = severity(disagree ? null : ip.result.code, device.result.code);
  const levelLabels = { review: 'Review · countries differ', unknown: 'Incomplete · missing location', clear: 'Locations match' };
  const descriptions = { review: 'The network and device countries differ. This can be expected when traveling or using a remote network.', unknown: 'Both network and device locations are needed for a comparison.', clear: 'The detected network and device countries match. Other services can use different information.' };
  const title = levelLabels[level];
  const description = disagree ? 'IP providers reported different countries. Review both results below.' : descriptions[level];
  const countries = comparison(disagree ? null : ip.result.code, device.result.code);
  const timezones = comparison(ip.result.timezone, zone === 'Unavailable' ? null : zone);
  const proxy = typeof ip.result.proxy === 'boolean' ? (ip.result.proxy ? 'Detected' : 'Not detected') : 'Unavailable';
  const locale = navigator.language || 'Unavailable';
  const checked = [ip.result.code, device.result.code].filter(Boolean).length;
  const status = (code: string | null) => code ? countryName(code) : 'Unavailable';
  const context = Object.entries(ip.result.context || {}).map(([key, value]) => [key, value == null || value === '' ? 'Unavailable' : typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)]);
  const localSignals = [['Browser language', locale], ['Device time zone', zone], ['Device time', now.toLocaleTimeString()], ['Location accuracy', device.result.accuracy == null ? 'Unavailable' : `± ${Math.round(device.result.accuracy)} m`], ['Browser languages', navigator.languages?.join(', ') || locale], ['Browser online', navigator.onLine ? 'Yes' : 'No'], ['Browser platform', navigator.platform || 'Unavailable'], ['Browser user agent', navigator.userAgent || 'Unavailable'], ['Screen resolution', `${screen.width} × ${screen.height}`], ['Display scale', `${window.devicePixelRatio}×`], ['Color scheme', matchMedia('(prefers-color-scheme: dark)').matches ? 'Dark' : 'Light'], ['Reduced motion', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'Yes' : 'No'], ['Cookies enabled', navigator.cookieEnabled ? 'Yes' : 'No'], ['Secure context', window.isSecureContext ? 'Yes' : 'No'], ['Device UTC offset (minutes)', String(-now.getTimezoneOffset())], ['Location checks completed', `${checked} of 2`]];
  const report = [
    'Network and device report', `Generated: ${now.toLocaleString()}`, `Assessment: ${title}`, `Severity: ${levelLabels[level]}`,
    `IP provider: ${ipProvider}`, `Network location: ${disagree ? 'Providers disagree' : status(ip.result.code)}`, ...(ipProvider === 'all' ? [`IPWhois: ${status(ipWho.result.code)}`, `IPLocate: ${status(ipLocate.result.code)}`] : []), `Device location: ${status(device.result.code)}`,
    `Public DNS (${queriedDomain}, Cloudflare A records): ${dns}`, `Country comparison: ${countries}`, `Device time zone: ${zone}`, `Network time zone: ${ip.result.timezone || 'Unavailable'}`,
    `Time zone comparison: ${timezones}`, `Proxy indicator: ${proxy}`, `Network provider: ${ip.result.provider || 'Unavailable'}`,
    ...context.map(([key, value]) => `${key}: ${value}`), ...localSignals.map(([key, value]) => `${key}: ${value}`), `Browser language: ${locale}`, `Location accuracy: ${device.result.accuracy == null ? 'Unavailable' : `${Math.round(device.result.accuracy)} m`}`,
    '', 'Location estimates, proxy detection, and time zones are imperfect. This report cannot determine account access or risk for any service.',
    'Use services in accordance with their terms of service, location restrictions, and applicable laws and regulations.',
  ].join('\n');
  function downloadReport() {
    const url = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'network-device-report.txt'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="app-shell" data-theme={dark ? 'dark' : 'light'}>
    <a className="skip-link" href="#main">Skip to content</a><header className="topbar"><a className="brand" href={import.meta.env.BASE_URL} aria-label="Banmenot home"><span className="brand-mark"><Activity size={18} aria-hidden="true" /></span> banmenot</a><div className="header-actions"><span className="top-context">Report generated locally</span><button className="theme-toggle" type="button" onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}</button></div></header>
    <main id="main">
      <div className="page-heading" data-enter><div><h1>Connection dashboard</h1><p>Network, device, and DNS checks in one place.</p></div><button className="secondary" type="button" onClick={downloadReport}><Download size={17} aria-hidden="true" /> <span>Download report</span></button></div>
      <nav className="view-switch" aria-label="Dashboard view"><button type="button" aria-pressed={view === 'overview'} onClick={() => setView('overview')}>Overview</button><button type="button" aria-pressed={view === 'details'} onClick={() => setView('details')}>Technical details</button></nav>
      {view === 'overview' && <><section className="panel findings" aria-labelledby="findings-title"><div className="tile-heading"><h2 id="findings-title">Connection checks</h2><p>Signals for troubleshooting. These do not predict account access.</p></div><div className="findings-scroll"><table><thead><tr><th scope="col">Status</th><th scope="col">Check</th><th scope="col">What we found</th><th scope="col">Next step</th></tr></thead><tbody>
        <tr><td data-label="Status"><span className={`finding-status ${disagree ? 'review' : level}`}>{disagree ? 'Review' : level === 'clear' ? 'Match' : level === 'review' ? 'Review' : 'Incomplete'}</span></td><th scope="row">Location</th><td data-label="What we found">{description}</td><td data-label="Next step">{disagree ? 'Compare the provider results below.' : level === 'unknown' ? 'Run the missing location check below.' : level === 'review' ? 'Confirm your actual location and network settings.' : 'No action needed.'}</td></tr>
        <tr><td data-label="Status"><span className={`finding-status ${timezones === 'Different' ? 'review' : timezones === 'Match' ? 'clear' : 'unknown'}`}>{timezones === 'Different' ? 'Review' : timezones === 'Match' ? 'Match' : 'Incomplete'}</span></td><th scope="row">Time zone</th><td data-label="What we found">{timezones === 'Different' ? 'Network and device time zones differ.' : timezones === 'Match' ? 'Network and device time zones match.' : 'A time zone is unavailable.'}</td><td data-label="Next step">{timezones === 'Different' ? 'Check that your device time zone matches your location.' : timezones === 'Match' ? 'No action needed.' : 'Refresh the network check below.'}</td></tr>
        <tr><td data-label="Status"><span className={`finding-status ${proxy === 'Detected' ? 'review' : proxy === 'Not detected' ? 'clear' : 'unknown'}`}>{proxy === 'Detected' ? 'Review' : proxy === 'Not detected' ? 'Not detected' : 'Unavailable'}</span></td><th scope="row">Proxy indicator</th><td data-label="What we found">{proxy === 'Detected' ? 'The provider reports a possible proxy.' : proxy === 'Not detected' ? 'The provider did not report a proxy.' : 'The selected provider did not supply proxy data.'}</td><td data-label="Next step">{proxy === 'Detected' ? 'Review your network settings if unexpected.' : proxy === 'Not detected' ? 'No action needed.' : 'Try another provider below.'}</td></tr>
      </tbody></table></div></section>
      <div className="dashboard"><section className="panel checks"><div className="panel-heading"><div><h2>Location signals</h2><p>Your network location is checked automatically.</p><label className="provider-label" htmlFor="ip-provider">IP lookup provider</label><select id="ip-provider" value={ipProvider} onChange={event => setIpProvider(event.target.value as typeof ipProvider)}><option value="ipwho">IPWhois</option><option value="iplocate">IPLocate</option><option value="all">All providers</option></select></div><button className="text-button" onClick={() => { if (ipProvider !== 'iplocate') void ipWho.check(); if (ipProvider !== 'ipwho') void ipLocate.check(); }} disabled={ip.result.state === 'loading'}><RefreshCw size={15} aria-hidden="true" /> Refresh IP</button></div>
        <div className="signal-row"><div><h3>Network location</h3><p>{ip.result.state === 'loading' ? 'Checking your IP…' : ip.result.detail || 'Estimated from your public IP address'}</p></div><div className="row-value"><strong>{ip.result.code ? countryName(ip.result.code) : ip.result.state === 'loading' ? 'Checking…' : 'Unavailable'}</strong><span>{ip.result.code ? 'Estimated from IP' : 'Check connection and retry'}</span></div></div>
        {ipProvider === 'all' && <div className="provider-results" aria-live="polite"><span>IPWhois: {ipWho.result.code ? countryName(ipWho.result.code) : ipWho.result.state === 'loading' ? 'Checking…' : ipWho.result.detail || 'Unavailable'}</span><span>IPLocate: {ipLocate.result.code ? countryName(ipLocate.result.code) : ipLocate.result.state === 'loading' ? 'Checking…' : ipLocate.result.detail || 'Unavailable'}</span></div>}
        <div className="signal-row"><div><h3>Device location</h3><p>{device.result.detail || 'Uses browser location services with your permission.'}</p></div><div className="row-value"><strong>{device.result.code ? countryName(device.result.code) : device.result.state === 'loading' ? 'Checking…' : 'Not checked'}</strong><span>{device.result.code ? 'Estimated from device location' : 'Permission required'}</span></div></div>
        <div className="location-action"><p>With location permission, coordinates are sent to OpenStreetMap to identify your country.</p><button className="primary" onClick={() => void device.check()} disabled={device.result.state === 'loading'}><LocateFixed size={16} aria-hidden="true" />{device.result.state === 'loading' ? 'Checking…' : device.result.code || device.result.state === 'error' ? 'Check device again' : 'Check device location'}</button></div>
      </section>
      </div>
      <section className="panel dns-card"><div><h2><Globe2 size={19} aria-hidden="true" /> Public DNS resolution</h2><p>Look up an app’s domain using Cloudflare DNS over HTTPS.</p><form className="dns-form" onSubmit={checkDomain}><label htmlFor="domain">Domain</label><div><input id="domain" value={domain} onChange={event => setDomain(event.target.value)} autoCapitalize="none" spellCheck={false} required /><button className="primary" type="submit"><Search size={16} aria-hidden="true" /> Check DNS</button></div></form></div><div className="dns-result" aria-live="polite"><span>{queriedDomain} · IPv4 records</span><strong>{dns}</strong></div></section>
      </>}
      {view === 'details' && <><section className="panel evidence"><div className="tile-heading"><h2>Signal details</h2><p>Browser and network information</p></div><dl>{[...context, ...localSignals].map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></section>
      <Commands networkTimezone={ip.result.timezone} /></>}
      <section className="compliance"><ShieldCheck size={21} aria-hidden="true" /><div><h2>Use services responsibly</h2><p>Use services in accordance with their terms of service, location restrictions, and applicable laws and regulations.</p></div></section>
      <section className="report"><div><p className="eyebrow">HOW TO READ THIS</p><h2>About this report</h2></div><div><p>Location and network checks provide context for troubleshooting. Different countries or time zones can have ordinary explanations; IP geolocation and proxy detection can be wrong. Individual apps may use other information.</p><p>The network check sends your IP address to the selected provider (IPWhois, IPLocate, or both). Device coordinates are sent to OpenStreetMap when you request a check or have already granted location permission. DNS queries are sent to Cloudflare. Your report is generated in your browser.</p></div></section>
    </main><footer><span>Network & device diagnostics</span><span>Results are estimates</span></footer>
  </div>;
}
