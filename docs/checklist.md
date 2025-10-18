# Basic Consent Mode Checklist

- Defaults set to "denied" before any consent interaction.
- Tags blocked while consent remains denied.
- After consent, GA4 `page_view` visible in DebugView.
- Ads tags authorized only after consent granted.
- Loading order respected: `gtm.js` -> CMP mock -> `ga4.js`.
