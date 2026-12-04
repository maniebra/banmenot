# banmenot

A React dashboard for understanding network and device signals across applications. It compares approximate network and device locations, shows network and browser context, checks public DNS for a domain, and offers OS-specific diagnostics and location controls. It cannot determine an application's account status or predict access.

Run `pnpm install`, `pnpm dev`, and open the local URL. Run `pnpm test` to check logic and `pnpm build` to type-check and build. Tests require Node.js 22.18 or newer.

The IP lookup runs automatically on page load; device location is checked automatically when permission was already granted, otherwise it requires an action and permission. Your IP is sent to the selected provider (IPWhois, IPLocate, or both), device coordinates to OpenStreetMap Nominatim, and DNS queries to Cloudflare. Reports are generated locally.

The free [IPWhois endpoint](https://ipwhois.io/documentation) supports HTTPS and limits browser requests to 1,000 per day shared across the domain. Proxy detection is not included in its free tier and is shown as unavailable. [IPLocate](https://www.iplocate.io/docs/getting-started/quota-rate-limits) supports HTTPS and limits anonymous requests to 50 per IP address per day. Selecting all providers sends your IP to both and displays their separate results. Device geolocation requires a secure context and permission. Public DNS may differ from your configured resolver. IP estimates and proxy detection can be inaccurate.
