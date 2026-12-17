# WO2-QR-002 — cloud resolution contract (review only)

No production migration or deployment is authorized by this document.

- Canonical return link: https://warehouse.runlu.ca/?return=<immutable-return-id>. Preserve existing carpet, inventory and product links.
- The QR contains only an identifier, never a credential or personal data.
- Resume existing authorized session using the current application authentication flow. No anonymous inventory access.
- Resolve the exact immutable ID in the authorized user's cloud records; never use substring matching for QR routing.
- Render a loading state until cloud readiness. Distinguish unavailable network, authentication required and record not found within authorized scope.
- Do not show cached pilot records as live data. Do not redirect to Home on lookup failure.
- Registration must atomically create header and item rows; printing is enabled only after server confirmation.
- Use the same canonical ID for the record and printed QR. No client-side stock mutation.
- Existing draft tables are owner-scoped; shared sales access requires a separately reviewed membership model.
- Photos remain private; QR never includes storage URLs.
- Pilot local-storage data must not be silently imported into production.

## Acceptance gates
1. Desktop registers synthetic return; authorized iPhone opens the same record.
2. Cold start and slow cloud fetch preserve the target.
3. Saved valid session requires no manual sign-in; expired/revoked session fails safely.
4. Unauthorized account cannot read the return or photos.
5. Missing record and offline state show distinct recovery messages.
6. Repeated scans do not create records or mutate stock.
7. Existing carpet/inventory/product QR links still resolve.
8. Print only after confirmed save; preview labels must not be mistaken for production labels.

Implementation and isolated database testing remain pending. Do not apply the draft SQL to production.
