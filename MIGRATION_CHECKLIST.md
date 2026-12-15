# MIGRATION_CHECKLIST — MILIR V1 → V2

**Status:** all items `[ ]` pending. Nothing is marked migrated. Implement only after user approval of MIGRATION_PLAN.md. Mark items `[x]` only when the work is done and verified.

## Data migration
- [ ] P-01 Map all 33 treatment records from `autopagecreateservices.json` to `services.json` shape; confirm zero content loss
- [ ] P-02 Rename slug `prp-gfc-treatment` → `prp-gfc-hair-treatment`; update all references (chatbot, links.json, templates)
- [ ] P-03 Restore 33 treatment images (mostly WebP) into `src/images/` and `services.json` image fields; render image in `service-detail.liquid`
- [ ] P-04 Extract 2 doctors from V1 hardcoded HTML into `src/_data/doctors.json` (V2 schema)
- [ ] P-05 Verify `departments.json` (2 departments) covers V1 specialties; service `department` references valid
- [ ] P-06 Populate `locations.json` with 3 V1 locations (kanchipuram, walajabad, enathur); verify location pages render
- [ ] P-07 Diff V1 FAQs (4) vs V2 FAQs (7); preserve unique V1 FAQ content
- [ ] P-08 Decide on V1 testimonials (3 records; V2 `testimonials.json` is `[]`): restore or confirm removal
- [ ] P-09 Confirm V2 blog (4) subsumes V1 blog (2)

## Features
- [ ] P-10 Fix chatbot broken slug link (`prp-gfc-treatment` → `prp-gfc-hair-treatment`); verify hi-message/greeting unchanged
- [ ] P-11 Verify appointment form integrations (`site.json`), lazy reCAPTCHA, call/email fallback; no `jothiheartandskin.com` remnants

## SEO / sitemap / AI text
- [ ] P-12 Fix sitemap: include all 36 missing indexable pages (32 treatments + 4 blogs + 3 locations)
- [ ] P-13 Replace `llms.txt` Jothi starter placeholder with MILIR content (from V1 `src/llms.txt.liquid`)
- [ ] P-14 Verify SEO/structured data: `schema.liquid` JSON-LD, `seo` block, `aiCrawlers`, `smartLink`

## Assets & components
- [ ] P-15 Inventory V1-only partials/CSS (`seokeywords`, `treatment-content`, `whatwetreat`, …); confirm V2 coverage or carry across
- [ ] P-16 Re-run `scripts/compare-v1v2.js` and `scripts/validate-site.js`; target zero new errors vs 36-pre-existing baseline

## Gate
- [ ] All items above complete and verified → request implementation approval (this checklist is the approval artifact; do not implement before sign-off)
