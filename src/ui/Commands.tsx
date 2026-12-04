import { useState, type KeyboardEvent } from 'react';
import { timeZoneCommands } from '../lib/timezone';

const systems = ['Linux', 'macOS', 'Windows'] as const;
type System = typeof systems[number];
const commands: Record<System, { label: string; code: string }[]> = {
  Linux: [
    { label: 'Check GeoClue location service status on systemd-based Linux:', code: 'systemctl status geoclue.service' },
    { label: 'Temporarily block GeoClue until reboot (requires administrator access):', code: 'sudo systemctl mask --runtime --now geoclue.service' },
    { label: 'Remove the temporary GeoClue block; the service starts on demand:', code: 'sudo systemctl unmask --runtime geoclue.service' },
    { label: 'Inspect clock and synchronization (systemd):', code: 'timedatectl status' },
    { label: 'Enable network time synchronization:', code: 'sudo timedatectl set-ntp true' },
    { label: 'Set the local clock manually. Replace the example with the correct local date and time; disable automatic synchronization first if required:', code: "sudo timedatectl set-ntp false\nsudo timedatectl set-time '2026-12-02 14:30:00'" },
    { label: 'Query public DNS over HTTPS (requires curl):', code: "curl -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=example.com&type=A'" },
  ],
  macOS: [
    { label: 'Open System Settings, then choose Privacy & Security → Location Services to turn location on or off:', code: 'open -a "System Settings"' },
    { label: 'Inspect the clock and time zone:', code: 'date; systemsetup -gettimezone' },
    { label: 'Enable automatic network time:', code: 'sudo systemsetup -setusingnetworktime on' },
    { label: 'Set the clock manually. Replace the example with the correct local time; format is MMDDhhmmYYYY. Disable automatic time first if required:', code: 'sudo systemsetup -setusingnetworktime off\nsudo date 120214302026' },
    { label: 'Query public DNS over HTTPS (requires curl):', code: "curl -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=example.com&type=A'" },
  ],
  Windows: [
    { label: 'Open Windows Location settings to turn location services on or off for the device (PowerShell):', code: "Start-Process 'ms-settings:privacy-location'" },
    { label: 'Inspect the Windows Geolocation service (Command Prompt):', code: 'sc query lfsvc' },
    { label: 'Temporarily stop the Windows Geolocation service (elevated Command Prompt):', code: 'sc stop lfsvc' },
    { label: 'Start the Windows Geolocation service again (elevated Command Prompt):', code: 'sc start lfsvc' },
    { label: 'Inspect the time zone and synchronization status in Command Prompt:', code: 'tzutil /g & w32tm /query /status' },
    { label: 'Request synchronization from an elevated Command Prompt:', code: 'w32tm /resync' },
    { label: 'Set the local clock from an elevated PowerShell. Replace the example with the correct local date and time:', code: "Set-Date -Date '2026-12-02T14:30:00'" },
    { label: 'Query public DNS over HTTPS from PowerShell:', code: "Invoke-RestMethod -Uri 'https://cloudflare-dns.com/dns-query?name=example.com&type=A' -Headers @{Accept='application/dns-json'}" },
  ],
};

export function Commands({ networkTimezone }: { networkTimezone?: string }) {
  const timezone = timeZoneCommands(networkTimezone);
  const [system, setSystem] = useState<System>('Linux');
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const index = systems.indexOf(system);
    const next = event.key === 'ArrowRight' ? (index + 1) % systems.length : event.key === 'ArrowLeft' ? (index + systems.length - 1) % systems.length : event.key === 'Home' ? 0 : event.key === 'End' ? systems.length - 1 : -1;
    if (next < 0) return;
    event.preventDefault();
    setSystem(systems[next]);
    document.getElementById(`tab-${systems[next]}`)?.focus();
  }
  return <section className="panel commands"><div className="tile-heading"><h2>System controls</h2><p>Location, connection and clock commands</p></div><p>Clock changes require administrator access and can affect scheduled tasks and security. Set the actual local time, then re-enable automatic synchronization if appropriate. These commands affect system settings, not application account status.</p>
    <div className="os-tabs" role="tablist" aria-label="Operating system">{systems.map(name => <button key={name} id={`tab-${name}`} type="button" role="tab" aria-selected={system === name} aria-controls="commands-panel" tabIndex={system === name ? 0 : -1} onClick={() => setSystem(name)} onKeyDown={onKeyDown}>{name}</button>)}</div>
    <div id="commands-panel" role="tabpanel" aria-labelledby={`tab-${system}`} tabIndex={0}>
    <div><p>Set the system time zone to the IP-estimated zone{networkTimezone ? ` (${networkTimezone})` : ''}. Confirm it matches your actual location before changing it{system === 'Windows' ? '; requires elevated PowerShell 7.2+ and ICU' : ''}.</p>{timezone ? <pre><code>{timezone[system]}</code></pre> : <p>No valid network time zone is available. Refresh the IP lookup to try again.</p>}</div>{commands[system].map(item => <div key={item.label}><p>{item.label}</p><pre><code>{item.code}</code></pre></div>)}</div>
    <p>Location controls can affect maps, Find My Device, automatic time zones, and other apps. Disabling GeoClue or the Windows service does not block every browser or other location provider; websites can still estimate location from your IP address. Linux commands require systemd and GeoClue. macOS and Windows Settings provide their supported device-wide controls. DNS results come from Cloudflare, not necessarily your configured local resolver. On managed devices, follow your administrator’s settings.</p>
  </section>;
}
