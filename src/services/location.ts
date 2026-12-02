export interface LocationResult { code: string; detail: string; timezone?: string; provider?: string; proxy?: boolean; accuracy?: number; context?: Record<string, string | number | boolean | undefined> }

export async function lookupIp(): Promise<LocationResult> {
  try {
    const response = await fetch('http://ip-api.com/json/?fields=status,message,continent,countryCode,regionName,city,timezone,offset,currency,isp,org,as,asname,mobile,proxy,hosting');
    const data: { status?: string; countryCode?: string; city?: string; timezone?: string; isp?: string; proxy?: boolean; continent?: string; regionName?: string; offset?: number; currency?: string; org?: string; as?: string; asname?: string; mobile?: boolean; hosting?: boolean } = await response.json();
    if (!response.ok || data.status !== 'success' || !data.countryCode || !/^[A-Z]{2}$/.test(data.countryCode)) throw new Error();
    return { code: data.countryCode, detail: [data.city, data.timezone].filter(Boolean).join(' · '), timezone: data.timezone, provider: data.isp, proxy: data.proxy, context: { Continent: data.continent, Region: data.regionName, City: data.city, 'Network UTC offset (seconds)': data.offset, Currency: data.currency, Organization: data.org, 'Autonomous system': data.as, 'AS name': data.asname, 'Mobile network': data.mobile, Hosting: data.hosting } };
  } catch {
    throw new Error('IP lookup unavailable. Free ip-api uses HTTP and may be blocked on HTTPS pages.');
  }
}

export async function lookupDevice(): Promise<LocationResult> {
  if (!navigator.geolocation) throw new Error('Location services are unavailable in this browser.');
  const position = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, error => reject(new Error(error.code === 1
      ? 'Location permission denied. Allow it in browser settings to retry.'
      : 'Location unavailable. Check your device settings and retry.')), { timeout: 12000, maximumAge: 0 });
  });
  try {
    const { latitude, longitude, accuracy } = position.coords;
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}&zoom=3`;
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    const data: { address?: { country_code?: string } } = await response.json();
    const code = data.address?.country_code?.toUpperCase();
    if (!response.ok || !code || !/^[A-Z]{2}$/.test(code)) throw new Error();
    return { code, detail: `Approximate accuracy: ${Math.round(accuracy)} m`, accuracy };
  } catch {
    throw new Error('Could not identify a country from your location. Please try again.');
  }
}
