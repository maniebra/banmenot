# Claude access signals and evidence

Research checked December 2026. Severity is a triage label for location evidence, not a ban probability or a claim about Anthropic's detection systems. The browser cannot inspect an account's enforcement status. The country list is a snapshot; consult the source for changes.

## Documented by Anthropic

1. Physical location: Claude is available only in supported locations ([supported locations](https://support.claude.com/en/articles/8461763-where-can-i-access-claude)).
2. Account creation from an unsupported location: Anthropic lists this as a possible ban reason ([warnings and appeals](https://support.claude.com/en/articles/8241253-safeguards-warnings-and-appeals)).
3. Repeated usage policy violations: a possible ban reason ([warnings and appeals](https://support.claude.com/en/articles/8241253-safeguards-warnings-and-appeals)).
4. Terms violations: a possible ban reason ([warnings and appeals](https://support.claude.com/en/articles/8241253-safeguards-warnings-and-appeals)).
5. Phone number's supported location: Anthropic requires one for account creation ([phone verification](https://support.claude.com/en/articles/8287232-verify-your-phone-number)).
6. Phone number type and SMS reception: VoIP and numbers unable to receive text are not accepted for verification ([phone verification](https://support.claude.com/en/articles/8287232-verify-your-phone-number)).
7. Identity verification: required for some capabilities and integrity checks; failure can have ordinary technical causes ([identity verification](https://support.claude.com/en/articles/14328960-identity-verification-on-claude)).
8. Organization restriction: enterprise network configuration can restrict which organizations are accessible; this is not a ban ([tenant restrictions](https://support.claude.com/en/articles/13198485-enforce-network-level-access-control-with-tenant-restrictions)).

## Measurements and context available to the app

The following are data fields or browser capabilities, not verified Anthropic ban signals. IP estimates and device coordinates can be inaccurate; country differences can occur for ordinary reasons. A time-zone mismatch alone is not evidence of location or misconduct. The first 14 network observations come from [ip-api's field documentation](https://ip-api.com/docs/api:json).

9. IP-estimated country; 10. continent; 11. region; 12. city; 13. network time zone; 14. network UTC offset; 15. national currency; 16. ISP; 17. organization; 18. autonomous system; 19. AS name; 20. mobile-network indicator; 21. proxy/VPN/Tor indicator; 22. hosting indicator.

23. Browser device country (after permission and reverse geocoding); 24. location accuracy; 25. comparison of device and network countries; 26. browser time zone; 27. time-zone comparison; 28. local time; 29. local UTC offset; 30. browser language; 31. preferred browser languages; 32. browser online status; 33. cookie support; 34. secure-context status. Availability varies by browser and permission.

## Diagnostics

Linux time commands require systemd and a configured synchronization service ([timedatectl](https://www.freedesktop.org/software/systemd/man/latest/timedatectl.html)). Windows time status and resync use the Windows Time service ([Microsoft](https://learn.microsoft.com/en-us/windows-server/networking/windows-time-service/windows-time-service-tools-and-settings)). On macOS, network time can also be enabled in [Date & Time settings](https://support.apple.com/guide/mac-help/set-the-date-and-time-automatically-mchlp2996/mac). DNS commands diagnose resolution only; they do not establish location or eligibility.
