# Calculators v0.8.0

Ten local calculators. No API requests or automatic storage of calculator input. Each has an example, explicit Calculate button, labelled results, text copy/export and reset. Inputs and outputs clear when navigating away. Outputs are estimates where assumptions apply.

## Units and formulas

| Utility | Formula / behaviour |
|---|---|
| Timestamp Converter | Explicit integer Unix seconds or milliseconds; ISO input requires Z or numeric offset. Outputs UTC, browser-local time, local zone, epoch seconds and milliseconds. Negative epochs supported. Fractional epoch input is not supported; fractional ISO seconds up to 3 digits accepted. |
| Data Storage Converter | Convert through bytes. kB, MB, GB, TB use 10^3, 10^6, 10^9, 10^12; KiB, MiB, GiB, TiB use 2^10, 2^20, 2^30, 2^40. All storage units represent bytes. |
| File Transfer Calculator | seconds = bytes × 8 / (bits per second × efficiency fraction). Network rates are decimal bps/kbps/Mbps/Gbps. Constant throughput estimate, excludes setup, latency and congestion. |
| Bandwidth Calculator | active demand = connections × per-connection bit rate × active fraction; recommendation = demand × (1 + headroom fraction). All-active peak shown separately; recommendation is not a peak guarantee. |
| Storage Capacity Calculator | projected base = current × (1 + monthly growth fraction)^months; separate retention pool = daily retained data × retention days; recommendation = (projected base + retention pool) × (1 + headroom fraction). All sizes share one unit. Do not double-count retained data. |
| Date & Time Calculator | Signed elapsed difference = end − start; add/subtract whole fixed seconds, minutes, hours, days or weeks. Day = 24 hours, week = 7 days; not calendar month or local civil day arithmetic. |
| Uptime & SLA Calculator | period minutes = days × 1,440; permitted downtime = period × (100 − target)/100; achieved percentage = (period − actual downtime)/period × 100. All downtime counts; no maintenance exclusions or contractual weighting. |
| Percentage Calculator | percent of = a × b/100; increase/decrease = a × (1 ± b/100); change = (b−a)/abs(a) × 100; symmetric difference = abs(b−a)/mean(abs(a),abs(b)) × 100; share = a/b × 100. Zero denominators rejected. |
| RAID Capacity Calculator | For n equal active disks of capacity s: raw = n×s; RAID 0 = n×s (n≥2); RAID 1 = s (n≥2, full mirror); RAID 5 = (n−1)×s (n≥3); RAID 6 = (n−2)×s (n≥4); RAID 10 = n×s/2 (even n≥4, paired mirrors). Redundancy overhead = (raw−usable)/raw. Theoretical capacity only; no metadata, hot spares or filesystem overhead. RAID is not backup. |
| Screen Resolution Calculator | Reduced ratio using integer greatest common divisor; pixels = width×height; PPI = hypot(width,height)/diagonal inches; physical width/height = diagonal × respective pixel dimension / pixel diagonal. Assumes square pixels and active diagonal. |

## Validation and precision

Numeric input is finite decimal notation (scientific notation accepted), with per-field range checks and whole-number checks for counts, Unix values and elapsed duration. Calculations use JavaScript double precision, not arbitrary-precision accounting arithmetic. Integer results within the safe integer range display without significant-digit rounding; other numbers display up to 12 significant digits. Displayed time breakdowns round to milliseconds. Extreme values may lose integer precision. The published v1.9.9-rc.1 Batch 01 correction rejects nonzero inputs below absolute magnitude 1e-100 and displays positive sub-millisecond transfer durations in seconds rather than rounding to zero. All ISO dates use explicit offsets and validate calendar components; the browser determines local-zone rendering. No leap-second support. Positive-rate and zero-denominator checks are enforced. Capacity projections allow non-negative growth only; headroom is additive, not a target free-space percentage. Uptime comparison uses a small floating-point tolerance at the threshold.

Browser acceptance remains required on both hosting platforms.
