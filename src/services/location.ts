export interface LocationResult { code: string; detail: string; timezone?: string; provider?: string; proxy?: boolean; accuracy?: number; context?: Record<string, string | number | boolean | undefined> }

export async function lookupIp(): Promise<LocationResult> {
  try {
    const response = await fetch('https://ipwho.is/');
    if (response.status === 429) throw new Error('IP lookup limit reached. Try again later.');
    if (!response.ok) throw new Error('IP lookup unavailable. Check your connection and retry.');
    const data: { success?: boolean; country_code?: string; city?: string; region?: string; continent?: string; timezone?: { id?: string; offset?: number }; connection?: { isp?: string; org?: string; asn?: number } } = await response.json();
    if (data.success !== true || !data.country_code || !/^[A-Z]{2}$/.test(data.country_code)) throw new Error('IP lookup returned no country. Try again later.');
    return { code: data.country_code, detail: [data.city, data.timezone?.id].filter(Boolean).join(' · '), timezone: data.timezone?.id, provider: data.connection?.isp, context: { Continent: data.continent, Region: data.region, City: data.city, 'Network UTC offset (seconds)': data.timezone?.offset, Organization: data.connection?.org, 'Autonomous system': data.connection?.asn } };
  } catch (error) {
    throw new Error(error instanceof Error && error.message.startsWith('IP lookup') ? error.message : 'IP lookup unavailable. Check your connection and retry.');
  }
}

export async function lookupIpLocate(): Promise<LocationResult> {
  try {
    const response = await fetch('https://www.iplocate.io/api/lookup/');
    if (response.status === 429) throw new Error('IP lookup limit reached. Try again later.');
    if (!response.ok) throw new Error('IP lookup unavailable. Check your connection and retry.');
    const data: { country_code?: string; city?: string; subdivision?: string; continent?: string; time_zone?: string; asn?: { asn?: string; name?: string }; privacy?: { is_proxy?: boolean }; company?: { name?: string } } = await response.json();
    if (!data.country_code || !/^[A-Z]{2}$/.test(data.country_code)) throw new Error('IP lookup returned no country. Try again later.');
    return { code: data.country_code, detail: [data.city, data.time_zone].filter(Boolean).join(' · '), timezone: data.time_zone, provider: data.asn?.name, proxy: data.privacy?.is_proxy, context: { Continent: data.continent, Region: data.subdivision, City: data.city, Organization: data.company?.name, 'Autonomous system': data.asn?.asn } };
  } catch (error) {
    throw new Error(error instanceof Error && error.message.startsWith('IP lookup') ? error.message : 'IP lookup unavailable. Check your connection and retry.');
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
