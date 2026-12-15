# MILIR V1 → V2 Architecture Comparison

**Purpose:** read-only Phase 2 comparison record. No production implementation files were modified or are marked migrated. All implementation items here are PLANNED only (see MIGRATION_PLAN.md, MIGRATION_CHECKLIST.md, TASKS.md).

**Sources:** V1 = `_reference_version1_oldproject4` (Eleventy, read-only reference). V2 = current `milirclinic-11ty` (Eleventy 3.1.5). Basis: `scripts/compare-v1v2.js` output plus targeted inspection of data files, templates, partials, JS, sitemap and llms.txt.

---

## 1. Data-file comparison

| Domain | V1 source | V1 | V2 source | V2 | Gap / note |
|---|---|---|---|---|---|
| Treatments / services | `src/_data/autopagecreateservices.json` | 33 records | `src/_data/services.json` | 33 records | Same count, completely different field shapes (see §1.1) |
| Doctors | none as JSON; hardcoded in `ourspecialists.liquid` / `our-doctors.liquid` | 2 doctors (hardcoded HTML) | `src/_data/doctors.json` | 2 records | V1 doctor data not machine-readable |
| Departments | none as JSON (specialty strings inside treatments only) | 0 | `src/_data/departments.json` | 2 departments | V2 adds department data model |
| Locations | `src/_data/locations.json` | 3 (kanchipuram, walajabad, enathur) | `src/_data/locations.json` | 0 (`[]`) | Template exists but generates 0 pages |
| FAQ | `src/_data/faq.json` | 4 | `src/_data/faq.json` | 7 | All 4 common entries changed |
| Testimonials | `src/_data/testimonials.json` | 3 | `src/_data/testimonials.json` | 0 (`[]`) | V2 missing V1 testimonials |
| Blog | `src/_data/blog.json` | 2 | `src/_data/blog.json` | 4 | Both changed |
| Nav / main menu | hardcoded in `navbar.liquid` (no nav.json) | — | `src/_data/nav.json` | structured (main/cta/footerQuick/footerLegal) | V2 is data-driven |
| Link keywords (smartLink) | `src/_data/links.json` | 5 entries | `src/_data/links.json` | 5 entries | All changed; V2 points to V2 slugs |
| Site config | `src/_data/site.json` | 27 flat keys | `src/_data/site.json` | 23 nested keys | `url` changed www→non-www; see §1.3 |

### 1.1 Treatments / services — field-shape difference
V1 record fields: `id, enabled, slug, title, seoTitle, seoDescription, image, imageAlt, imageWidth, imageHeight, imageLoading, category, specialty, shortDescription, introduction, sections, faqs, relatedServices, appointmentUrl, breadcrumbTitle, translations`.

V2 record fields: `slug, name, department, category, icon, seoTitle, metaDescription, summary, answer, about, consider, steps, discuss, faqs, related`.

Only slug mismatch: V1 `prp-gfc-treatment` vs V2 `prp-gfc-hair-treatment`. All other 32 slugs match. Field sets are disjoint — this is a structural rewrite, not a value change.

### 1.2 Images
- V1: all 33 treatments have an `image` field, mostly `images/small-images/*.webp` (genuine WebP treatment images), plus `imageAlt`/`imageWidth`/`imageHeight`/`imageLoading`. A few references are Unsplash placeholder URLs.
- V2: **zero** `image` fields in `services.json`; `src/pages/service-detail.liquid` renders no treatment image. `src/images/` contains only `brand/` (V1 had `bg-images/`, `clinic-photos/`, logo files).
- V1 hero images: flat `site.json.heroImages` (3 JPGs). V2: nested `site.json.hero.slides[]` with theme/icon/CTA.

### 1.3 Site config (`site.json`)
V1 is flat (`siteUrl`, `productionUrl`, `year`, `phone`, `landline`, `email22`, `email`, `address`, `city`, `state`, `pincode`, `country`, `gstn`, socials, lat/long, map links, `heroImages`, `description`). V2 is nested (`contact{phone, phoneDisplay, whatsapp, email, address, street, landmark, hours, hoursNote, …}`, `branding{logo, colors, ogImage}`, `seo{schemaTypes, robotsDefault, aiCrawlers[], …}`, `hero.slides[]`, `integrations{formWorkerUrl, recaptchaSiteKey, formSiteId}`, `features{chatbot, whatsappButton, callButton, …}`, `credit`, `legal`). `url`: `https://www.milirclinic.com` (V1) → `https://milirclinic.com` (V2).

---

## 2. Page generation & routing

**V1 collections** (`.eleventy.js`): `enabledTreatments` from `autopagecreateservices.json` (respects `enabled` flag, validates slugs/duplicates) → treatment pages at `/pages/<slug>/` via `archive/treatment-pages/*.liquid` + `layouts/treatmentpages.liquid`; `allServices` from `services.json` → `/pages/seo/services/<slug>/`; `allLocations` from `locations.json` → `/pages/seo/location/<slug>/`.

**V2 collections** (`.eleventy.js`): `allServices` → `/pages/<slug>/` (one page per `services.json` entry via `src/pages/service-detail.liquid` pagination); `allDepartments` → `/pages/seo/services/<dept.slug>/`; `allGuides` → `/pages/seo/blog/<slug>/`; `allLocations` → `/pages/seo/location/<slug>/` (empty data → no pages).

V2 `service-detail.liquid` renders per-service: answer, about, consider, steps, discuss, FAQs (`partials/faq.liquid`), care team (from `departments.doctors` → `doctors.json`), related treatments, and a "please note" medical disclaimer. No image tag.

---

## 3. Doctors & departments

**V1:** No `doctors.json` / `departments.json`. Doctors Dr. Saranya (DS, MBBS/DDVL, Dermatologist, 14 yrs) and Dr. Hariganesh (DH, MDS, Oral Pathologist, 15 yrs) are hardcoded HTML in `src/_includes/partials/ourspecialists.liquid` (included on home page via `index.liquid:12`) and `src/pages/our-doctors.liquid`. Departments exist only as `specialty` strings inside treatment records.

**V2:** `doctors.json` (2 records: `slug, name, initials, qualifications[], specialization, experienceYears, department, photo (null), photoAlt (null), bio` with `{name}` token) and `departments.json` (2 departments: `dermatology-skin-cosmetology`, `dental-care-oral-pathology`; each with `shortName, icon, doctors[], seoTitle, metaDescription, intro, blurb, approach[], categories[{slug,name,icon}], faqs[{q,a}], schemaSpecialty[]`). Templates: data-driven `src/pages/our-doctors.liquid` (`{{ doctors.size }} doctors`, `partials/doctor-card.liquid`) and care-team cards on service pages.

---

## 4. Location pages

**V1:** `src/pages/seo/locations.liquid` paginates `locations` (size 1) → `pages/seo/location/<slug>/index.html`; 3 pages rendered and present in sitemap (kanchipuram, walajabad, enathur).

**V2:** Same template exists at `src/pages/seo/locations.liquid`, but `locations.json` is `[]` → **0 location pages generated**. Migration gap: populate data to activate existing capability.

---

## 5. Chatbot & hi-message

**V1:** Conversation flows hardcoded in HTML partials (`chatbot.liquid`, `chatbot-v2.liquid`, `chatbot copy-vanila.liquid`) with inline CSS + inline JS. Hi-message: `"Hi! Welcome to MILIR Skin & Dental Care. What can I help you with today?"`. Flows: appointment, skin, hair, dental, doctors, contact, hours. V2-variant partial adds a dismissible greeting `"Hi! 👋 Need help with our treatments?"` (auto-shows after 5 s). Links use V1 slugs (e.g. `prp-gfc-treatment`) and flat `site` fields (`site.siteUrl`, `site.phone`, `site.address`, `site.googledirectionlink`).

**V2:** Split architecture — `src/_includes/partials/chatbot.liquid` (markup + build-time `<script type="application/json" id="clinicBotConfig">` generated from `site.json`, `departments`, `services`, `doctors`, `nav`) + `src/js/chatbot.js` (logic, passthrough-copied). Same flows + auto-show greeting + click-outside close. **Gap:** hair flow links `link:prp-gfc-treatment` — slug does not exist in V2 (correct: `prp-gfc-hair-treatment`) → broken chatbot link. Same hi-message text as V1.

---

## 6. Appointment form & fallback logic

Both versions POST the same fields to a Cloudflare worker (`name, mobile, email, age, gender, appoint_date, time, message, website` honeypot, `site`, `token`) with reCAPTCHA v3.

**V1:** `src/_includes/partials/contactus-form-cfworker.liquid` hardcodes the *previous client's* identifiers (`site = jothiheartandskin.com`, reCAPTCHA key `6Led3dQsAAAAAJ3gbHohRpri-isc6Y8LcG1RwI4H`, worker `https://send.achabazar.com`), loads reCAPTCHA eagerly, bundles inline CSS, and on submit failure only shows "Please try again" — no call/email fallback.

**V2:** Form reads `data-*` attributes from `site.json` → `integrations` (`formWorkerUrl`, `recaptchaSiteKey`, `formSiteId`, `phone`, `email`); `src/js/appointment-form.js` lazy-loads reCAPTCHA on first interaction; on failure `fallbackMessage()` appends "You can also call <tel:…> or email <mailto:…>." — the documented appointment fallback logic. No hardcoded client remnants.

---

## 7. Sitemap & llms.txt

**Sitemap:** V1 `_site/sitemap.xml` = **51 URLs** (home, 404, debug, llms.txt, robots, ~8 static pages, 32 treatment pages at `/pages/<slug>/`, 2 seo/services pages, 3 location pages, 2 blog pages, chatbot-v2). V2 `_site/sitemap.xml` = **9 URLs**; `scripts/validate-site.js` exits 1 with **36 errors**, every one "indexable page missing from sitemap" (32 treatment pages + 4 blog pages) — matches the pre-existing baseline. Location pages missing because `locations.json` is empty.

**llms.txt:** V1 `src/llms.txt.liquid` is a MILIR-specific AI-orientation template (services via `collections.allServices`, locations via `collections.allLocations`, contact details, medical disclaimer). V2 root `llms.txt` is the **starter "Jothi Heart & Skin Clinic" placeholder** (cardiology/ECG content, `jothiheartandskin.com` URLs) — wrong client, must be rewritten. V2 `_site/llms.txt` is the rendered placeholder (7290 bytes).

---

## 8. SEO & structured data

**V1:** `src/_includes/partials/seokeywords.liquid`; flat `site.json` description/keywords; `.eleventy.js` `smartLink` filter (manual links only). No JSON-LD filter.

**V2:** `src/_includes/partials/schema.liquid`; `site.json.seo` block (`schemaTypes: [MedicalClinic, Dentist]`, `robotsDefault`, `aiCrawlers[]` with 18 bot entries, `twitterHandle`, `homeDescription`); `jsonString` filter (safe inline JSON for JSON-LD), `tokens` filter (`{name}`, `{phone}`, …), enhanced `smartLink` (manual keywords from `links.json` + automatic service-name keywords). V2 sitemap uses non-www canonical (`https://milirclinic.com`).

---

## 9. JSON validation

`scripts/validate-site.js` (dependency-free, run after build): checks tag balance, `<title>`/description/canonical/robots, Open Graph + Twitter tags, exactly one `<h1>`, image alt text, valid JSON-LD, unrendered Liquid, duplicate titles/descriptions/H1s, broken internal links and anchors, `tel:`/`mailto:` links, sitemap/robots/llms.txt consistency, and leftover terms from previous clients. Exit code 1 on errors.

V2 build result: **exit 1, 36 errors** — all are pre-existing sitemap omissions (32 treatments + 4 blogs); no other categories failing. No new errors introduced in this session.

---

## 10. CSS, JavaScript and reusable components

**V2 partials (28):** `about`, `alltreatments`, `breadcrumbs`, `chatbot`, `contact-info`, `contact-links`, `contactus-form-cfworker`, `doctor-card`, `faq`, `footer-services`, `footer`, `guides-list`, `head`, `hero`, `map`, `navbar`, `offer`, `ourspecialists`, `page-data`, `ratecard`, `ratingspecs`, `schema`, `scripts`, `seo-services`, `service-card`, `services-overview`, `testimonials`. Layouts: `base.liquid`, `ddd.liquid`.

**V2 CSS/JS:** `src/css/style.css` + `src/css/components.css` (appointment card styles moved out of inline partial into CSS); `src/js/chatbot.js`, `src/js/appointment-form.js` (passthrough copied).

**V1-only partials (not in V2):** `seokeywords.liquid`, `treatmentcontent.liquid`, `treatmentpages-custom-css.liquid`, `whatwetreat.liquid`, `whatwetreat-hero-new.liquid`, `contactform.liquid`, `contactus-form.liquid`, `head copy.liquid`, `chatbot copy-vanila.liquid`; layout `treatmentpages.liquid`. V1 inlines chatbot JS and form CSS inside partials.

---

## 11. Identified gaps (summary, not yet implemented)

1. V2 `services.json` has no image fields; 33 V1 WebP image references not carried over.
2. V2 `locations.json` empty → 0 location pages (template exists).
3. V2 sitemap missing 36 indexable pages.
4. V2 `llms.txt` is wrong-client starter placeholder.
5. V2 chatbot hair flow links non-existent slug `prp-gfc-treatment`.
6. V2 `testimonials.json` empty; V1 had 3 testimonials.
7. V1 doctor/department data only exists as hardcoded HTML; must be extracted into V2 JSON schemas before data-driven templates can use it.
8. V1 partials with unique markup (`seokeywords`, `treatment-content`, `whatwetreat`, …) have no V2 equivalent.
