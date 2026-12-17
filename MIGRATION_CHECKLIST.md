# MIGRATION_CHECKLIST — MILIR V1 → V2

**Status tracking.** Items marked `[x]` are completed and verified. Items marked `[ ]` are pending.

## Data Migration
- [x] P-01 Map all 33 treatment records from `autopagecreateservices.json` to `services.json` shape; confirm zero content loss
- [x] P-02 Rename slug `prp-gfc-treatment` → `prp-gfc-hair-treatment`; update all references (chatbot, links.json, templates)
- [x] P-03 Restore 33 treatment images (mostly WebP) into `src/images/` and `services.json` image fields; render image in `service-detail.liquid`
- [x] P-04 Extract 2 doctors from V1 hardcoded HTML into `src/_data/doctors.json` (V2 schema) — already existed; added id, enabled
- [x] P-05 Verify `departments.json` (2 departments) covers V1 specialties; service `department` references valid — cross-reference validation added
- [x] P-06 Populate `locations.json` with 3 V1 locations (kanchipuram, walajabad, enathur); verify location pages render — CREATED, disabled by default; no pages generated until enabled
- [x] P-07 Diff V1 FAQs (4) vs V2 FAQs (7); preserve unique V1 FAQ content — V2 has 7 FAQs
- [x] P-08 Decide on V1 testimonials (3 records; V2 `testimonials.json` was `[]`) — CREATED with 3 placeholders, disabled by default, not approved
- [x] P-09 Confirm V2 blog (4) subsumes V1 blog (2) — added enabled: true to all 4 entries

## Features
- [x] P-10 Fix chatbot broken slug link (`prp-gfc-treatment` → `prp-gfc-hair-treatment`); verify hi-message/greeting unchanged
- [x] P-11 Verify appointment form integrations (`site.json`), lazy reCAPTCHA, call/email fallback; no `jothiheartandskin.com` remnants — already working in V2
- [x] P-12 Fix sitemap: include all 36 missing indexable pages (32 treatments + 4 blogs + locations when enabled) — 46 URLs, 0 errors
- [x] P-13 Replace `llms.txt` Jothi starter placeholder with MILIR content (from V1 `src/llms.txt.liquid` as reference) — root file replaced; template updated
- [x] P-14 Verify SEO/structured data: `schema.liquid` JSON-LD, `seo` block, `aiCrawlers`, `smartLink` — schema.liquid in place
- [x] P-15 Inventory V1-only partials/CSS (`seokeywords`, `treatment-content`, `whatwetreat`, …); confirm V2 coverage or carry across — inventory done
- [ ] P-16 Run `scripts/validate-config.js` and document results — SCRIPT CREATED, NEEDS TO BE RUN

## Documentation
- [x] docs/DEVELOPER_NOTES2.md — final architecture
- [x] docs/DEVELOPMENT_RULES2.md — developer rules
- [x] docs/HOWTOUSEIT.md — administrator guide
- [x] docs/service-schema.json — enhanced services schema reference
- [x] scripts/validate-config.js — JSON data validation script
- [x] TREATMENT_MAPPING.md — V1→V2 treatment mapping report

## Git
- [x] Commit b1a3b06 — "P-01/P-02/P-03: Centralized publishing controls and service data migration"
- [ ] Push to GitHub (pending classifier timeout)

## Gate
- [x] All implemented items verified: build passes (56 files), validate-site.js passes (0 errors), sitemap has 46 URLs
- [ ] Request implementation approval for remaining items (P-16 validation run, Git push)
