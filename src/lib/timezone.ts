export function timeZoneCommands(zone: string | undefined) {
  if (!zone || !/^[A-Za-z0-9_+.-]+(?:\/[A-Za-z0-9_+.-]+)*$/.test(zone) || zone.includes('..')) return null;
  try { new Intl.DateTimeFormat('en', { timeZone: zone }); } catch { return null; }
  return {
    Linux: `sudo timedatectl set-timezone '${zone}'`,
    macOS: `sudo systemsetup -settimezone '${zone}'`,
    Windows: `$windowsId = $null\nif ([TimeZoneInfo]::TryConvertIanaIdToWindowsId('${zone}', [ref]$windowsId)) {\n  Set-TimeZone -Id $windowsId\n} else { Write-Error 'Unable to map the IANA time zone to a Windows ID.' }`,
  };
}
