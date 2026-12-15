# TASKS — MILIR V1→V2 Migration

Status values: `planned` (nothing started), `in-progress`, `done`. All tasks below are `planned` — no implementation has begun. Approval required before starting.

| ID | Task | Domain | Depends on | Status |
|----|------|--------|------------|--------|
| T-01 | Reconcile treatment slug `prp-gfc-treatment` → `prp-gfc-hair-treatment` across data, chatbot flow, links.json smartlink keywords | Treatments | T-02 | planned |
| T-02 | Map V1 `autopagecreateservices.json` fields to V2 `services.json` shape (33 records); confirm no content loss (title, description, specialty, FAQs, related) | Treatments | — | planned |
| T-03 | Restore treatment images: 33 V1 image references (mostly WebP) → V2 `services.json` image fields + assets under `src/images` | Images | T-02 | planned |
| T-04 | Extract V1 hardcoded doctors (Dr. Saranya, Dr. Hariganesh) into `src/_data/doctors.json` matching V2 schema | Doctors | — | planned |
| T-05 | Verify V2 `departments.json` (2 departments) covers V1 specialties; wire service `department` references | Departments | T-04 | planned |
| T-06 | Populate V2 `locations.json` with 3 V1 locations (kanchipuram, walajabad, enathur); verify `pages/seo/location/<slug>/` pages render | Locations | — | planned |
| T-07 | Review V1 FAQs (4) vs V2 FAQs (7); preserve unique V1 FAQ content | FAQ | — | planned |
| T-08 | Decide on V1 testimonials (3 records missing in V2 — `testimonials.json` is `[]`); restore or confirm removal | Testimonials | — | planned |
| T-09 | Review V1 blog (2) vs V2 blog (4) | Blog | — | planned |
| T-10 | Fix chatbot broken slug link (`prp-gfc-treatment` → `prp-gfc-hair-treatment`); confirm hi-message and greeting behavior | Chatbot | T-01 | planned |
| T-11 | Verify appointment form: data attributes from `site.json` integrations, worker URL/site ID correct (no `jothiheartandskin.com` leftovers), call/email fallback present | Appointment | — | planned |
| T-12 | Fix sitemap: include all 36 missing indexable pages (32 treatments + 4 blogs + locations once T-06 done) | Sitemap | T-01, T-06 | planned |
| T-13 | Replace V2 `llms.txt` "Jothi Heart & Skin Clinic" placeholder with MILIR content (V1 `src/llms.txt.liquid` as source) | llms.txt | — | planned |
| T-14 | Verify SEO/structured data: `schema.liquid` JSON-LD, `seo` block, `aiCrawlers`, `robotsDefault` | SEO | — | planned |
| T-15 | Inventory reusable components carried to V2 (partials, `components.css`, `chatbot.js`, `appointment-form.js`); retire V1-only partials | CSS/JS/components | — | planned |
| T-16 | Re-run `scripts/validate-site.js` and `scripts/compare-v1v2.js` after migration; target zero new errors | Validation | T-01..T-15 | planned |

Note: tasks are ordered logically but dependencies are advisory only; nothing is done until approval is given.
