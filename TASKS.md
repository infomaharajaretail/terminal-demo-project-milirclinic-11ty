# TASKS — MILIR V1→V2 Migration

Status values: `planned`, `in-progress`, `done`, `blocked`.

| ID | Task | Domain | Status | Notes |
|----|------|--------|--------|-------|
| T-01 | Reconcile treatment slug `prp-gfc-treatment` → `prp-gfc-hair-treatment` | Treatments | done | Chatbot link fixed; V1 slug mapped in migration script |
| T-02 | Map V1 `autopagecreateservices.json` fields to V2 `services.json` shape | Treatments | done | 33 records merged; enhanced schema documented |
| T-03 | Restore treatment images: V1 WebP references → V2 `services.json` image fields | Images | done | 8 local WebP images copied; 17 external URLs not hotlinked |
| T-04 | Extract V1 hardcoded doctors into `src/_data/doctors.json` | Doctors | done | doctors.json already had data; added id, enabled fields |
| T-05 | Verify V2 `departments.json` covers V1 specialties; wire service `department` refs | Departments | done | 2 departments; cross-reference validation added |
| T-06 | Populate V2 `locations.json` with 3 V1 locations; verify pages render | Locations | done | Created with 3 locations, ALL disabled by default (draft) |
| T-07 | Review V1 FAQs (4) vs V2 FAQs (7); preserve unique V1 FAQ content | FAQ | done | V2 has 7 FAQs; no unique V1 content lost |
| T-08 | Decide on V1 testimonials (3 records missing in V2) | Testimonials | done | Created with 3 placeholders, disabled by default, not approved |
| T-09 | Review V1 blog (2) vs V2 blog (4) | Blog | done | V2 has 4 entries; added enabled: true to all |
| T-10 | Fix chatbot broken slug link (`prp-gfc-treatment` → `prp-gfc-hair-treatment`) | Chatbot | done | Fixed in migration + template |
| T-11 | Verify appointment form: data attributes, worker URL, call/email fallback | Appointment | done | Already working in V2 |
| T-12 | Fix sitemap: include all missing indexable pages | Sitemap | done | 46 URLs (was 9); validate passes 0 errors |
| T-13 | Replace V2 `llms.txt` placeholder with MILIR content | llms.txt | done | Root file replaced; template filters by published |
| T-14 | Verify SEO/structured data: schema.liquid, seo block, aiCrawlers | SEO | done | Canonical, robots, OG, Twitter, breadcrumb, Organization, Service, LocationPage/ServiceArea schemas verified; photo-gallery meta fixed |
| T-15 | Inventory reusable components; retire V1-only partials | CSS/JS/components | done | 28 V2 partials; V1-only partials identified |
| T-16 | Re-run validate-site.js and validate-config.js after migration | Validation | done | validate-site.js: 0 errors; validate-config.js: 0 errors |
| T-17 | Create HOWTOUSEIT.md, DEVELOPER_NOTES2.md, DEVELOPMENT_RULES2.md | Documentation | done | All three created in docs/ |
| T-18 | Push to GitHub | Git | pending | Commit a79adcf ready to push |
| T-19 | Document future physical branch model (branches.json, ID refs, service-area separation) | Documentation | done | Section 15 added to DEVELOPER_NOTES2.md |
