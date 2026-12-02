# banmenot

A React app for comparing IP and device location with Claude's published supported locations. It cannot determine whether an account is banned.

Run `pnpm install`, `pnpm dev`, and open the local URL. Run `pnpm test` to check the assessment logic and `pnpm build` to type-check and build. Tests require Node.js 22.18 or newer.

The country list is a snapshot of [Anthropic's supported locations](https://support.claude.com/en/articles/8461763-where-can-i-access-claude), checked December 2026, and must be maintained as policy changes. An unlisted country is not proof of a ban. Time zones and IP locations are imperfect, and Anthropic does not publicly document all enforcement signals.

The IP lookup runs automatically on page load; device location is checked automatically when permission has already been granted; otherwise it requires a user action and permission. The dashboard shows country and time-zone comparisons, proxy indicator, provider, browser language, device clock, and location accuracy. These are context, not a prediction of a ban. Reports are generated locally.

The free [ip-api](https://ip-api.com/docs/api:json) endpoint only supports HTTP, is rate limited, and prohibits commercial use. Browsers block its request from HTTPS sites; production HTTPS requires an appropriately licensed HTTPS endpoint or a backend integration. Device geolocation requires a secure context (localhost or HTTPS) and explicit permission. Coordinates are sent to OpenStreetMap Nominatim for reverse geocoding, subject to its usage policy.

Public DNS for claude.ai is checked automatically using Cloudflare DNS-over-HTTPS and may differ from the device’s configured resolver. The command panel includes platform-specific clock-setting and diagnostics; manual examples must be replaced with the actual local date and time.
