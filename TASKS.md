# TASKS — MILIR V1→V2 Migration

Status values: `planned`, `in-progress`, `done`, `blocked`.

All migration tasks P-01 through P-16 and all fixes/features are complete.

| ID | Task | Domain | Status | Notes |
|----|------|--------|--------|-------|
| T-01 | Reconcile treatment slug `prp-gfc-treatment` → `prp-gfc-hair-treatment` | Treatments | done | Chatbot link fixed; V1 slug mapped in migration script |
| T-02 | Map V1 `autopagecreateservices.json` fields to V2 `services.json` shape | Treatments | done | 33 records merged; enhanced schema documented |
| T-03 | Restore treatment images: V1 WebP references → V2 `services.json` image fields | Images | done | 8 local WebP images copied; 17 external URLs not hotlinked |
| T-04 | Extract V1 hardcoded doctors into `src/_data/doctors.json` | Doctors | done | doctors.json already had data; added id, enabled fields |
| T-05 | Verify V2 `departments.json` covers V1 specialties; wire service `department` refs | Departments | done | 2 departments; cross-reference validation added |
| T-06 | Populate V2 `locations.json` with 3 V1 locations; verify pages render | Locations | done | All 3 enabled, non-thin content, in sitemap |
| T-07 | Review V1 FAQs (4) vs V2 FAQs (7); preserve unique V1 FAQ content | FAQ | done | V2 has 7 FAQs |
| T-08 | Decide on V1 testimonials (3 records missing in V2) | Testimonials | done | 3 placeholders, disabled, not approved |
| T-09 | Review V1 blog (2) vs V2 blog (4) | Blog | done | 4 entries with enabled: true, image fields added |
| T-10 | Fix chatbot broken slug link (`prp-gfc-treatment` → `prp-gfc-hair-treatment`) | Chatbot | done | Fixed |
| T-11 | Verify appointment form: data attributes, worker URL, call/email fallback | Appointment | done | Already working in V2 |
| T-12 | Fix sitemap: include all missing indexable pages | Sitemap | done | 60 URLs (was 9), validate passes 0 errors |
| T-13 | Replace V2 `llms.txt` placeholder with MILIR content | llms.txt | done | Root file replaced; template filters by published |
| T-14 | SEO audit: canonical, robots, OG, Twitter, breadcrumb, schemas | SEO | done | All schemas verified; photo-gallery meta fixed |
| T-15 | Inventory reusable components | CSS/JS/components | done | 28 V2 partials inventory |
| T-16 | JSON validation: validate-config.js | Validation | done | 0 errors across all data sources |
| FIX-1 | Testimonials publishing control (enabled + approved) | Testimonials | done | Verified: zero placeholder leaks |
| FIX-2 | Gallery publishing control (enabled) | Gallery | done | Verified: zero placeholder leaks |
| FIX-3 | Placeholder leak test verification | QA | done | grep found ZERO matches in _site |
| FEAT-1 | Doctor profile pages + branch placeholders | Doctors | done | /pages/doctors/<slug>/, Person+Physician JSON-LD |
| FEAT-2 | Enable locations + non-thin content | Locations | done | All 3 enabled, unique content per location |
| FEAT-4 | Department service counts (auto-computed) | Components | done | Singular/plural, on all listing templates |
| FEAT-5 | blog.json image fields | Blog | done | All 4 entries have image fields |
| FEAT-6 | links.json smart-link mapping (V1 parity) | Components | done | Enhanced schema, smartLink filter, validation |
| FEAT-7 | Physical branches live — branches.json, branch pages, LocalBusiness schema | Branches | done | 3 placeholder branches, doctor multi-branch, doctor profile branch sections |
| FEAT-8 | Doctor detail fields — optional fields render-if-present | Doctors | done | areasOfExpertise, education, experience, awards, academicContributions, memberships, languages |
| FEAT-9 | Theme tokens — JSON-driven colors, doctor services UI redesign | Theme | done | site.json branding.colors, CSS custom properties |
| FEAT-10 | Production readiness audit + future scope docs | Production | done | PRODUCTION_READINESS.md, future scope in DEVELOPER_NOTES2.md |
