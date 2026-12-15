# MIGRATION_PLAN — MILIR V1 → V2

**Status:** PLANNING ONLY. Nothing in this document is marked migrated and no implementation has begun. Implementation starts only after user approval. Source: V1 = `_reference_version1_oldproject4`; V2 = current repo. Related: `ARCHITECTURE_COMPARISON.md`, `MIGRATION_CHECKLIST.md`, `TASKS.md`.

Each item: Source (V1) → V2 equivalent → Required implementation → Dependencies → Verification → Risks.

---

## P-01 Treatment/service data model (33 records)
- **Source (V1):** `src/_data/autopagecreateservices.json` — 33 records with fields `id, enabled, slug, title, seoTitle, seoDescription, image, imageAlt, imageWidth, imageHeight, imageLoading, category, specialty, shortDescription, introduction, sections, faqs, relatedServices, appointmentUrl, breadcrumbTitle, translations`. Collection `enabledTreatments` respects `enabled !== false` and validates slugs/duplicates.
- **V2 equivalent:** `src/_data/services.json` — 33 records with fields `slug, name, department, category, icon, seoTitle, metaDescription, summary, answer, about, consider, steps, discuss, faqs, related`. Collection `allServices` reads all records (no enabled flag).
- **Required implementation:** Map V1 fields to V2 fields per record (title→name, seoDescription→metaDescription, shortDescription/introduction/sections→summary/answer/about, relatedServices→related, specialty→department, keep faqs); confirm all 33 records migrate with no content loss; decide whether to keep an `enabled`-like behavior or port V1's slug validation into the build.
- **Dependencies:** P-02 (slug reconciliation), P-03 (images), P-05 (departments for `department` values).
- **Verification:** Record count 33 both sides; every V1 slug (except renamed PRP slug) present in V2; spot-check 5 records' text content; `npm run build` completes without collection warnings.
- **Risks:** Field-shape mismatch is a rewrite, not a copy — manual mapping errors could drop treatment text; V1 `sections`/structured content has no direct V2 equivalent (`about`/`consider`/`steps`/`discuss` are flatter).
- **Status:** planned (T-02)

---

## P-02 Treatment slug reconciliation (`prp-gfc-treatment` → `prp-gfc-hair-treatment`)
- **Source (V1):** slug `prp-gfc-treatment`.
- **V2 equivalent:** slug `prp-gfc-hair-treatment`.
- **Required implementation:** Rename in `services.json`; update every reference to the old slug: V2 chatbot hair flow (`src/js/chatbot.js` `link:prp-gfc-treatment`), `src/_data/links.json` smartlink keywords "PRP"/"GFC" (already point to the V2 slug — verify), any internal links/templates using `prp-gfc-treatment`.
- **Dependencies:** P-01.
- **Verification:** `grep -r "prp-gfc-treatment"` returns only history/archive references; build produces `/pages/prp-gfc-hair-treatment/`; chatbot hair-flow link resolves to 200 page.
- **Risks:** Broken links in chatbot and smartlinks if any reference is missed; bookmarks/external links to old V1 URL pattern (`/pages/prp-gfc-treatment/`) would 404.
- **Status:** planned (T-01)

---

## P-03 Treatment images (33 WebP references)
- **Source (V1):** `autopagecreateservices.json[].image` — 33 references, mostly `images/small-images/*.webp`, plus `imageAlt`/`imageWidth`/`imageHeight`/`imageLoading`; `src/images/` holds `bg-images/`, `clinic-photos/`, logos.
- **V2 equivalent:** `services.json` has **zero** image fields; `service-detail.liquid` renders no image; `src/images/` has only `brand/`.
- **Required implementation:** Copy V1 treatment image assets into `src/images/`; add `image` (and alt/size fields) to each V2 service record; update `service-detail.liquid` to render the hero image; decide handling of the few Unsplash placeholder references in V1 (replace or drop).
- **Dependencies:** P-01.
- **Verification:** 33 image fields present in V2; files exist under `src/images/`; built page contains `` with alt text; `validate-site.js` image-alt check passes.
- **Risks:** Licensing of Unsplash placeholders; image paths under Eleventy passthrough (`src/images` is copied) must match template URLs.
- **Status:** planned (T-03)

---

## P-04 Doctors data extraction
- **Source (V1):** No `doctors.json`. Dr. Saranya (DS, MBBS/DDVL, Dermatologist, 14 yrs) and Dr. Hariganesh (DH, MDS, Oral Pathologist, 15 yrs) exist only as hardcoded HTML in `src/_includes/partials/ourspecialists.liquid` (home page) and `src/pages/our-doctors.liquid`.
- **V2 equivalent:** `src/_data/doctors.json` — 2 records (`slug, name, initials, qualifications[], specialization, experienceYears, department, photo null, photoAlt null, bio` with `{name}` token); `our-doctors.liquid` + `partials/doctor-card.liquid` are data-driven.
- **Required implementation:** Extract the two doctors from V1 HTML into `doctors.json` following the V2 schema (qualifications as array, bio text, link to department slugs); keep photo as `null` (V1 used initials-only placeholders).
- **Dependencies:** P-05 (department slugs for `department` field).
- **Verification:** `doctors.json` parses; 2 records; `our-doctors` page renders both cards; V2 doctor names/qualifications/experience match V1 exactly.
- **Risks:** Transcription errors in qualifications/experience years; V1 bio text has no direct equivalent (V2 `bio` uses `{name}` token — templates must supply it).
- **Status:** planned (T-04)

---

## P-05 Departments data
- **Source (V1):** No `departments.json`; departments exist only as `specialty` strings inside treatment records ("Dermatology", etc.).
- **V2 equivalent:** `src/_data/departments.json` — 2 records (`dermatology-skin-cosmetology`, `dental-care-oral-pathology`) with `shortName, icon, doctors[], seoTitle, metaDescription, intro, blurb, approach[], categories[], faqs[], schemaSpecialty[]`.
- **Required implementation:** Verify the 2 V2 departments cover the V1 specialties; confirm service records' `department` values point at existing department slugs; confirm department doctor lists match P-04 extraction.
- **Dependencies:** P-04.
- **Verification:** Every `service.department` value matches a `departments.json` slug; department pages `/pages/seo/services/<slug>/` render; `schemaSpecialty` values match doctor specializations.
- **Risks:** V1 had no formal department model — department boundaries are inferred from `specialty` strings, so some judgment is required.
- **Status:** planned (T-05)

---

## P-06 Location pages (data missing in V2)
- **Source (V1):** `src/_data/locations.json` — 3 entries (kanchipuram, walajabad, enathur; `slug, name, desc, keywords`); `src/pages/seo/locations.liquid` paginates → `pages/seo/location/<slug>/`; 3 pages present in V1 sitemap (51 URLs total).
- **V2 equivalent:** `src/pages/seo/locations.liquid` template exists; `collections.allLocations` reads `locations.json` — but file is `[]` → 0 pages generated.
- **Required implementation:** Populate V2 `locations.json` with the 3 V1 locations (adapt fields to V2 needs); confirm pagination/permalink matches template; verify pages render and appear in sitemap.
- **Dependencies:** none.
- **Verification:** 3 location pages exist in `_site`; sitemap includes `/pages/seo/location/{kanchipuram,walajabad,enathur}/`; V1→V2 desc/keywords preserved.
- **Risks:** None significant — capability exists, only data is absent.
- **Status:** planned (T-06)

---

## P-07 FAQ content
- **Source (V1):** `src/_data/faq.json` — 4 entries.
- **V2 equivalent:** `src/_data/faq.json` — 7 entries; plus per-department FAQs inside `departments.json`.
- **Required implementation:** Compare the 4 V1 FAQs against V2's 7; preserve any unique V1 FAQ content not present in V2; decide whether department FAQs in `departments.json` cover the same topics.
- **Dependencies:** none.
- **Verification:** FAQ count and content diff documented; no unique V1 FAQ lost without decision.
- **Risks:** Content decisions (keep/drop/merge) require clinic input, not purely technical.
- **Status:** planned (T-07)

---

## P-08 Testimonials
- **Source (V1):** `src/_data/testimonials.json` — 3 records.
- **V2 equivalent:** `src/_data/testimonials.json` — `[]` (empty).
- **Required implementation:** Decide with stakeholders whether to restore the 3 V1 testimonials into V2 or confirm removal is intentional; if restoring, add records matching whatever schema V2 testimonials partial expects.
- **Dependencies:** inspect `partials/testimonials.liquid` schema at implementation time.
- **Verification:** Decision recorded; if restored, testimonials render on the intended page.
- **Risks:** Losing social-proof content if removal was unintentional.
- **Status:** planned (T-08)

---

## P-09 Blog
- **Source (V1):** `src/_data/blog.json` — 2 records.
- **V2 equivalent:** `src/_data/blog.json` — 4 records; `collections.allGuides` → `/pages/seo/blog/<slug>/`; templates `seo/blog.liquid` + `blog-index.liquid`.
- **Required implementation:** Confirm V2's 4 blog records subsume V1's 2; check V2 sitemap includes blog pages (currently missing — see P-12).
- **Dependencies:** P-12 (sitemap inclusion).
- **Verification:** V1 blog slugs present in V2 or decision recorded; blog pages render.
- **Risks:** 4 V2 blog pages are currently missing from the sitemap (pre-existing validation error).
- **Status:** planned (T-09)

---

## P-10 Chatbot & hi-message
- **Source (V1):** Hi-message `"Hi! Welcome to MILIR Skin & Dental Care. What can I help you with today?"`; flows hardcoded in `chatbot.liquid`/`chatbot-v2.liquid` (inline JS); V2-variant partial adds greeting `"Hi! 👋 Need help with our treatments?"`.
- **V2 equivalent:** Hi-message identical in `src/js/chatbot.js` start flow; architecture split into `partials/chatbot.liquid` (build-time `clinicBotConfig` JSON from site/departments/services/doctors/nav) + `src/js/chatbot.js`; greeting auto-shows after 5 s with dismiss and click-outside close.
- **Required implementation:** Fix the broken slug link in the hair flow (`link:prp-gfc-treatment` → `link:prp-gfc-hair-treatment`); confirm hi-message and greeting behavior unchanged; verify `clinicBotConfig` JSON renders correctly (departments/categories/services/doctors from JSON).
- **Dependencies:** P-02 (slug), P-01/P-05 (config data).
- **Verification:** Chatbot hair option links to `/pages/prp-gfc-hair-treatment/` (200); `clinicBotConfig` script block is valid JSON; hi-message text unchanged.
- **Risks:** Liquid-generated JSON block must be valid (escaping); stale slugs in config break chatbot navigation.
- **Status:** planned (T-10)

---

## P-11 Appointment form & fallback
- **Source (V1):** `contactus-form-cfworker.liquid` hardcodes previous client id `jothiheartandskin.com`, eager reCAPTCHA key, inline CSS, worker `https://send.achabazar.com`; failure shows only "try again" (no fallback).
- **V2 equivalent:** Form attributes driven by `site.json` → `integrations` (`formWorkerUrl`, `recaptchaSiteKey`, `formSiteId`, phone/email); `src/js/appointment-form.js` lazy reCAPTCHA; `fallbackMessage()` on failure offers tel:/mailto:.
- **Required implementation:** Verify `site.json.integrations` has correct worker URL and site ID (no `jothiheartandskin.com` or other-client remnants); verify reCAPTCHA key configured or gracefully absent; verify fallback message renders phone/email from `site.contact`.
- **Dependencies:** none.
- **Verification:** Form submits to expected worker; failure alert includes call and email links; field names unchanged (`name, mobile, email, age, gender, appoint_date, time, message, website, site, token`) so the existing worker keeps working.
- **Risks:** Wrong worker URL/site ID would break submissions for the wrong client; missing reCAPTCHA key throws on submit unless code path handles `undefined` (it does).
- **Status:** planned (T-11)

---

## P-12 Sitemap
- **Source (V1):** 51 URLs including 32 treatment pages, 3 location pages, 2 blog pages, static pages, chatbot-v2.
- **V2 equivalent:** 9 URLs; `validate-site.js` reports 36 missing indexable pages (32 treatments + 4 blogs); location pages absent because `locations.json` is empty.
- **Required implementation:** Ensure `allServices`, `allGuides`, and (after P-06) `allLocations` collections feed the sitemap generation; confirm sitemap includes every indexable page; target zero `validate-site.js` errors.
- **Dependencies:** P-01, P-06, P-09.
- **Verification:** `scripts/validate-site.js` exit 0 (or only pre-existing warnings); sitemap URL count ≈ 51 equivalent (32 treatments + 4 blogs + 3 locations + static pages).
- **Risks:** Sitemap drift after future content changes; collections/permalink mismatch between templates and sitemap URL patterns.
- **Status:** planned (T-12)

---

## P-13 llms.txt
- **Source (V1):** `src/llms.txt.liquid` — MILIR-specific AI-orientation template (services via `collections.allServices`, locations via `collections.allLocations`, contact, medical disclaimer).
- **V2 equivalent:** root `llms.txt` — starter "Jothi Heart & Skin Clinic" placeholder (wrong client: cardiology/ECG content, `jothiheartandskin.com` URLs); rendered `_site/llms.txt` carries the same placeholder.
- **Required implementation:** Rewrite V2 `llms.txt` (or its Liquid source) with MILIR content, using V1 `src/llms.txt.liquid` as the source; include service pages, location pages (after P-06), contact details, and the medical disclaimer; remove all Jothi references.
- **Dependencies:** P-01, P-06.
- **Verification:** `_site/llms.txt` contains MILIR services/locations/contact; zero `jothiheartandskin` / "Jothi Heart" strings; sitemap/llms consistency check in `validate-site.js` passes.
- **Risks:** Publishing placeholder content for the wrong client is an SEO/branding error.
- **Status:** planned (T-13)

---

## P-14 SEO & structured data
- **Source (V1):** `partials/seokeywords.liquid`; flat `site.json` description/keywords; basic `smartLink`.
- **V2 equivalent:** `partials/schema.liquid`; `site.json.seo` block (`schemaTypes: [MedicalClinic, Dentist]`, `robotsDefault`, `aiCrawlers[]` 18 entries); `jsonString` + `tokens` filters; enhanced `smartLink` (manual + service-name auto keywords).
- **Required implementation:** Confirm JSON-LD renders via `schema.liquid` on key pages (home, service, doctors, location); verify `aiCrawlers`/`robotsDefault` are used where intended; confirm `smartLink` auto-keywords don't over-link.
- **Dependencies:** P-01 (service names for smartLink), P-05 (departments).
- **Verification:** `validate-site.js` JSON-LD check passes; built pages contain schema.org JSON-LD; no unrendered Liquid.
- **Risks:** JSON-LD syntax errors could break page parsing; `tokens: site` references must match V2 `site.json` shape.
- **Status:** planned (T-14)

---

## P-15 CSS, JavaScript and reusable components inventory
- **Source (V1):** `src/css/style.css` + `style-new-err.css`; chatbot JS and form CSS inlined in partials; 29 partials incl. V1-only `seokeywords`, `treatment-content`, `whatwetreat`, `contactform`, `chatbot copy-vanila`; layout `treatmentpages.liquid`.
- **V2 equivalent:** `src/css/style.css` + `src/css/components.css` (appointment card styles extracted from inline partial); `src/js/chatbot.js`, `src/js/appointment-form.js`; 28 partials incl. new `doctor-card`, `schema`, `service-card`, `services-overview`, `seo-services`, `breadcrumbs`, `contact-links`, `guides-list`, `page-data`; layouts `base.liquid`, `ddd.liquid`.
- **Required implementation:** Inventory which V1-only partials are still used (e.g. `seokeywords` may be superseded by `smartLink` auto-keywords); confirm V2 partials cover V1 functionality; carry across any V1-specific CSS not in `components.css`.
- **Dependencies:** none (inventory; implementation per finding).
- **Verification:** Build renders without missing partial errors; visual spot-check of home, service, doctors pages.
- **Risks:** Removing a V1 partial still referenced by a template breaks the build.
- **Status:** planned (T-15)

---

## P-16 Post-migration validation
- **Required implementation:** Re-run `scripts/compare-v1v2.js` and `scripts/validate-site.js` after migration; document any remaining gaps; target zero new errors relative to the 36 pre-existing baseline errors (which P-12 addresses).
- **Dependencies:** P-01…P-15.
- **Verification:** Comparison script shows no unintended regressions; validator exit 0.
- **Risks:** None — verification step only.
- **Status:** planned (T-16)

---

**Approval gate:** All items above are `planned`. No item may be implemented until the user approves this plan.
