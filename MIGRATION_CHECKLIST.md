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
- [x] P-12 Fix sitemap: include all 36 missing indexable pages (32 treatments + 4 blogs + locations when enabled) — 60 URLs, 0 errors
- [x] P-13 Replace `llms.txt` Jothi starter placeholder with MILIR content (from V1 `src/llms.txt.liquid` as reference) — root file replaced; template updated
- [x] P-14 Verify SEO/structured data: `schema.liquid` JSON-LD, `seo` block, `aiCrawlers`, `smartLink` — schema.liquid in place
- [x] P-15 Inventory V1-only partials/CSS (`seokeywords`, `treatment-content`, `whatwetreat`, …); confirm V2 coverage or carry across — inventory done
- [x] P-16 Run `scripts/validate-config.js` and document results — PASSED, 0 errors
- [x] FIX-1 Testimonials publishing control — enabledTestimonials.js, | enabled && approved filter
- [x] FIX-2 Gallery publishing control — enabledGallery.js, | enabled filter
- [x] FIX-3 Placeholder leak test — ZERO "PLACEHOLDER —" matches in _site (verified with grep)
- [x] FEATURE-1 Doctor profile pages — /pages/doctors/<slug>/, enabledDoctors.js, View profile links, Person+Physician JSON-LD
- [x] FEATURE-2 Enable all locations — locations.json enabled=true, noindex=false
- [x] FEATURE-3 Non-thin location content — sections[], faqs[] (3 each), relatedServices[] (5 each), service-area framing
- [x] FEATURE-4 Department service counts — auto-computed, singular/plural, on all listing templates
- [x] FEATURE-5 blog.json image fields — image, imageAlt, imageWidth, imageHeight, imageLoading on all 4 entries
- [x] FEATURE-6 links.json smart-link mapping — enhanced schema, smartLink filter, validation in validate-config.js
- [x] FEATURE-7 Physical branches live — branches.json, enabledBranches.js, branch-detail.liquid, doctor multi-branch, LocalBusiness schema, sitemap + llms.txt
- [x] FEATURE-8 Doctor detail fields — optional fields (areasOfExpertise, education, experience, awards, academicContributions, memberships, languages), render-if-present, Person JSON-LD enhancements
- [x] FEATURE-9 Theme tokens — site.json branding.colors, CSS custom properties, doctor services UI redesign
- [x] FEATURE-10 Production readiness audit — PRODUCTION_READINESS.md, future scope documentation

## Documentation
- [x] docs/DEVELOPER_NOTES2.md — final architecture
- [x] docs/DEVELOPMENT_RULES2.md — developer rules
- [x] docs/HOWTOUSEIT.md — administrator guide
- [x] docs/service-schema.json — enhanced services schema reference
- [x] scripts/validate-config.js — JSON data validation script
- [x] TREATMENT_MAPPING.md — V1→V2 treatment mapping report

## SEO Audit (T-14)
- [x] T-14 Canonical URL — verified on every page (`<link rel="canonical">`)
- [x] T-14 Meta robots — `noindex` respected via `robots` computed field; disabled content never outputs
- [x] T-14 Open Graph — og:title/description/url/type/image with per-page fallback chain (page image → site default); width/height per-page
- [x] T-14 Twitter/X — twitter:card/title/description/image present
- [x] T-14 Breadcrumb JSON-LD — BreadcrumbList on service, department, blog, location pages
- [x] T-14 Organization schema — MedicalClinic/Dentist with address, geo (lat/long when set), hasMap (googleMapLink when set)
- [x] T-14 Service schema — Service JSON-LD on service-detail pages
- [x] T-14 Location Page Schema — WebPage + ServiceArea (areaServed = Place, name only, NO address) for /pages/seo/location/<slug>/ pages; NOT a physical LocalBusiness
- [x] T-14 Photo-gallery meta description — lengthened from 35 to ~130 chars; validate-site.js warning resolved

## Documentation
- [x] Docs: Future Physical Branch Model section added to DEVELOPER_NOTES2.md (branches.json, ID refs, service-area separation — not built)
- [x] Docs: HOWTOUSEIT.md examples aligned with actual JSON schema (locations.json now includes contentStatus, noindex, _note)

## Git
- [x] Commit b1a3b06 — "P-01/P-02/P-03: Centralized publishing controls and service data migration"
- [x] Commit a79adcf — "P-16 + docs: validate-config.js in scripts/ (passes 0 errors); add DEVELOPER_NOTES2, DEVELOPMENT_RULES2, HOWTOUSEIT, service-schema; update progress docs"
- [ ] Push to GitHub (pending)
