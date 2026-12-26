# DEVELOPER_NOTES2 — MILIR V2 Modernization Architecture

**Final architecture after V1 → V2 modernization.** This document explains the implemented system, JSON databases, schemas, Eleventy pagination, Liquid templates, page generation, image management, chatbot, appointment fallbacks, SEO, sitemap, llms.txt, build process, and validation.

---

## 1. Project Stack

- **Eleventy (11ty) v3.1.5** — static site generator
- **Liquid** — template language
- **JSON** — content and configuration databases
- **Bootstrap Icons (bi-*)** — icon system
- **Node.js >=18** — runtime

Build commands:
- `npm run build` — clean + production build
- `npm run validate` — run site validator
- `npm run check` — build + validate
- `npm start` — dev server with `--serve`

---

## 2. Directory Layout

```
milirclinic-11ty/
├── src/
│   ├── _data/                  # JSON content databases (CMS interface)
│   │   ├── site.json           # Global clinic configuration (single source of truth)
│   │   ├── services.json       # Master treatment/service database (33 records)
│   │   ├── departments.json    # Department definitions (2 records)
│   │   ├── doctors.json        # Doctor definitions (2 records)
│   │   ├── blog.json           # Health guides (4 records)
│   │   ├── locations.json      # SEO service areas (3 records, disabled by default)
│   │   ├── testimonials.json   # Patient testimonials (3 placeholders, disabled)
│   │   ├── gallery.json        # Gallery photos (3 placeholders, disabled)
│   │   ├── nav.json            # Navigation menu structure
│   │   ├── links.json          # SmartLink keyword aliases
│   │   ├── enabledServices.js  # JS data filter: services with enabled !== false
│   │   └── enabledLocations.js # JS data filter: locations with enabled !== false
│   ├── _includes/
│   │   ├── layouts/            # base.liquid, ddd.liquid
│   │   └── partials/           # Reusable Liquid components
│   ├── pages/                  # Page templates (pagination-driven)
│   ├── css/                    # style.css, components.css
│   ├── js/                     # chatbot.js, appointment-form.js
│   ├── images/                 # brand/, treatments/ (copied from V1)
│   └── sitemap.xml.liquid, llms.txt.liquid, robots.liquid
├── _site/                      # Build output (gitignored)
├── scripts/                    # Migration and validation scripts
├── docs/                       # This documentation
├── .eleventy.js                # Eleventy config (collections, filters)
├── package.json
└── llms.txt                    # Static AI-orientation file (root)
```

---

## 3. JSON Databases

### services.json — Master Treatment Database

The ONLY treatment/service database in V2. V1's `autopagecreateservices.json` is NOT imported.

Enhanced schema (V2 fields + useful V1 fields):
- `id` (string) — from V1
- `enabled` (boolean) — global publishing control
- `slug` (string) — unique URL slug
- `name` (string) — display name
- `department` (string) — references departments.json slug
- `category` (string) — references department category slug
- `specialty` (string) — from V1 (e.g., "Dermatology")
- `icon` (string) — Bootstrap Icons class
- `seoTitle`, `metaDescription`, `summary`, `answer`
- `image`, `imageAlt`, `imageWidth`, `imageHeight`, `imageLoading`
- `about[]`, `consider[]`, `steps[]`, `discuss[]`
- `faqs[]`, `related[]`, `appointmentUrl`, `breadcrumbTitle`
- `noindex`, `canonicalUrl`

### departments.json

- `id`, `enabled`, `slug`, `name`, `shortName`, `icon`
- `seoTitle`, `metaDescription`, `intro`, `blurb`
- `approach[]`, `categories[]`, `doctors[]` (slug references)
- `faqs[]`, `schemaSpecialty[]`

### doctors.json

- `id`, `enabled`, `slug`, `name`, `initials`
- `qualifications[]`, `specialization`, `experienceYears`
- `department` (slug reference), `photo` (null), `photoAlt` (null), `bio`
- `branchIds[]` (branch ID references — a doctor can be associated with multiple branches)

### branches.json

Physical branches are actual clinic premises with addresses, phone numbers, and on-site doctors. They are kept separate from SEO service-area locations (`locations.json`).

Each branch record supports:
`id`, `enabled`, `slug`, `name`, `address`, `city`, `state`, `pincode`, `latitude`, `longitude`, `phone`, `googleMapLink`, `googleDirectionLink`, `doctors[]` (doctor IDs), `departments[]` (department IDs), `services[]` (service slugs), `appointmentUrl`, `image`, `imageAlt`, `imageWidth`, `imageHeight`, `seoTitle`, `seoDescription`, `canonicalUrl`, `noindex`, `displayOrder`, `translations`.

Placeholder records may be created for testing but must be clearly marked and `enabled: false`. Only verified physical branches should be published.

Placeholder records may be created for testing but must be clearly marked and `enabled: false`. Only verified physical branches should be published.

### Page Generation

### locations.json — SEO Service Areas

NOT physical clinic branches. Disabled by default (`enabled: false`).
Fields: `id`, `enabled`, `name`, `slug`, `title`, `description`, `seoTitle`, `seoDescription`, `image`, `appointmentUrl`, `faqs[]`, `noindex`, `contentStatus`

### testimonials.json

Placeholder records, disabled by default (`enabled: false`, `approved: false`).
Only genuine, approved testimonials may become publicly visible.

### gallery.json

Placeholder records, disabled by default (`enabled: false`).
Use genuine clinic images only when available and approved.

### site.json — Global Configuration

Single source of truth for clinic data. Enhanced with V1 fields:
- `name`, `shortName`, `tagline`, `description`, `url`, `year`, `gstn`
- `contact{phone, phoneDisplay, email, address, city, state, pincode, country, whatsapp, landline, directionsUrl, mapEmbedUrl, googleMapLink, googleDirectionLink, latitude, longitude, hours, hoursNote}`
- `branding{logo, colors, ogImage, themeColor}`
- `social[]` (with null URL placeholders — templates skip nulls)
- `seo{homeTitle, keywords, robotsDefault, aiCrawlers[], schemaTypes[], homeDescription}`
- `hero.slides[]`, `integrations{}`, `features{}`, `credit`, `legal`

---

## 4. Eleventy Collections (.eleventy.js)

All collections respect the `enabled` publishing control:

| Collection | Source | URL Pattern | Filter |
|------------|--------|-------------|--------|
| `allServices` | services.json | `/pages/<slug>/` | `enabled !== false` |
| `allDepartments` | departments.json | `/pages/seo/services/<slug>/` | `enabled !== false` |
| `allGuides` | blog.json | `/pages/seo/blog/<slug>/` | `enabled !== false` |
| `allLocations` | locations.json | `/pages/seo/location/<slug>/` | `enabled !== false` |

### Filters

- `published(arr)` — removes items where `enabled === false`. Centralized visibility check used by all listing templates.
- `smartLink(content, links)` — auto-links keywords from links.json + service names. Emits `class="smart-link"` on `<a>` tags.
- `tokens(text, site)` — replaces `{name}`, `{phone}`, etc. with site data.
- `jsonString(value)` — safe JSON for JSON-LD.
- `uniqueUrls(urls)` — deduplicates URLs.

---

## 5. Page Generation

### service-detail.liquid
Pagination over `enabledServices` data file. One page per enabled service at `/pages/<slug>/`.
Disabled services (`enabled: false`) do not generate pages.

### seo/services.liquid
Department detail pages at `/pages/seo/services/<slug>/`. Lists services by category using `| published` filter.

### seo/locations.liquid
Location pages at `/pages/seo/location/<slug>/`. Pagination over `enabledLocations`. No pages generated while all locations are disabled.

### pages/branches/<slug>.liquid
Branch pages at `/pages/branches/<slug>/`. Pagination over `enabledBranches`. Disabled branches do not generate pages.

Branch pages emit `LocalBusiness` JSON-LD with address, geo coordinates, telephone, `hasMap`, employee (doctors as Person), and `hasOfferCatalog` (services).

### seo/blog.liquid / blog-index.liquid
Blog pages at `/pages/seo/blog/<slug>/` and index at `/pages/seo/blog/`.

### Static pages
appointment, our-doctors, photo-gallery, privacy-policy, terms-conditions, home.

---

## 6. Publishing Control (enabled/disabled)

Every content type supports `enabled: true` / `enabled: false`.

When `enabled: false`:
- No HTML page is generated
- Excluded from treatment cards, homepage sections, department listings
- Excluded from related treatment sections, chatbot recommendations
- Excluded from footer treatment links
- Excluded from sitemap.xml and llms.txt
- Excluded from public structured data (JSON-LD)

When changed back to `true`, all public functionality returns on next build.

Centralized via:
1. `.eleventy.js` collections — filter by `enabled !== false`
2. `enabledServices.js` / `enabledLocations.js` — JS data files for pagination
3. `| published` Liquid filter — used in all listing templates
4. `eleventyComputed permalink` — not used; data-file filtering is the mechanism

---

## 7. Images

- V1 local WebP images copied to `src/images/treatments/` (8 unique files)
- `services.json` image fields reference `images/treatments/<file>.webp`
- External V1 image URLs (Unsplash, placehold.co) are NOT hotlinked
- `service-detail.liquid` renders `<img>` with width, height, loading, alt attributes
- `src/images/` is passthrough-copied to `_site/images/`

---

## 8. Chatbot

Architecture split:
- `src/_includes/partials/chatbot.liquid` — markup + build-time `clinicBotConfig` JSON
- `src/js/chatbot.js` — conversation logic

Config generated from `site.json`, `departments.json`, `services.json`, `doctors.json`, `nav.json`.
Hi-message: "Hi! Welcome to MILIR Skin & Dental Care. What can I help you with today?"
Auto-show greeting after 5 seconds with dismiss option.

**Fixed:** Chatbot hair flow was linking to `prp-gfc-treatment` (non-existent V2 slug). Corrected to `prp-gfc-hair-treatment`.

---

## 9. Appointment Form

- `src/_includes/partials/contactus-form-cfworker.liquid` — form markup
- `src/js/appointment-form.js` — validation, lazy reCAPTCHA, POST to Cloudflare worker
- Configuration from `site.json.integrations` (formWorkerUrl, recaptchaSiteKey, formSiteId)
- Fallback on submit failure: `fallbackMessage()` offers tel: and mailto: links
- Field names preserved: name, mobile, email, age, gender, appoint_date, time, message, website, site, token
- Appointment time input is a dropdown (Morning/Afternoon/Evening/Any time) instead of a free text input

## 10. Doctor Profile Pages

Doctor profile pages are generated at `/pages/doctors/<slug>/` for each enabled doctor in `doctors.json`.

- Template: `src/pages/doctor-detail.liquid` (pagination over `enabledDoctors` data file)
- Data file: `src/_data/enabledDoctors.js` (filters `doctors.json` by `enabled !== false`)
- Disabled doctors do not generate pages or appear in listings
- Each page shows: doctor details (name, qualifications, specialization, bio), optional detail
  fields (areasOfExpertise, education, experience, awards, academicContributions, memberships,
  languages — render only when present), services in their department (enabled only),
  branch placeholders (from `branches.json`, enabled only), and an appointment form
- "View profile" link on doctor cards in `doctor-card.liquid`
- Added to sitemap.xml and llms.txt automatically (enabled doctors only)
- Person + Physician JSON-LD in `schema.liquid`, including knowsLanguage, alumniOf,
  and hasCredential where data exists
- SEO: per-page canonical, robots, ogImage via `eleventyComputed`
- Schema reference: `docs/doctor-schema.json`
- Doctor pages use `service-hero-custom` class instead of `service-hero`
  (separate header styling with image left on desktop, text right; stacked on mobile)
- Doctor page doctor header uses Bootstrap flex layout: image left, details right at desktop;
  stacked on mobile with image top, text below
- Doctor image uses `service-hero__image` class with width 180px, height 180px, aspect-ratio 1/1
- Doctor avatar (no photo) uses `doctor-avatar` class with initials

## 11. Smart Links (links.json)

V1's internal keyword→URL linking behaviour is ported to V2 via `src/_data/links.json`.

- Schema: `id, enabled, keyword, url, title, nofollow, priority`
- Filter: `smartLink` in `.eleventy.js` — filters by `enabled`, expands `keywords[]`,
  supports `nofollow`/`title` attributes, guards against double-linking and linking
  inside existing `<a>` tags
- Applied to: blog section paragraphs, FAQ answers, service content (about/consider/
  steps/discuss), department intro/approach, location description/sections/FAQs
- Relative URLs (starting with `/`) are accepted
- All automatically generated internal links get `class="smart-link"` for styling
- Default `.smart-link` styles: color var(--clinic-blue), font-weight 600, underline with
  `rgba(14, 106, 124, 0.45)` color
- Hover: color var(--clinic-teal-dark), text-decoration-color var(--clinic-teal-dark)
- Service hero section links (`.service-hero a.smart-link`): color var(--clinic-white),
  text-decoration-color rgba(255,255,255,0.75), background rgba(255,255,255,0.12),
  padding 2px 5px, border-radius 4px
- Service hero link hover: color var(--clinic-teal-dark), background var(--clinic-white),
  text-decoration none
- Appointment time input is a dropdown (Morning/Afternoon/Evening/Any time) instead of a free text input

---

## 10. Doctor Profile Pages

Doctor profile pages are generated at `/pages/doctors/<slug>/` for each enabled doctor in `doctors.json`.

- Template: `src/pages/doctor-detail.liquid` (pagination over `enabledDoctors` data file)
- Data file: `src/_data/enabledDoctors.js` (filters `doctors.json` by `enabled !== false`)
- Disabled doctors do not generate pages or appear in listings
- Each page shows: doctor details (name, qualifications, specialization, bio), optional detail
  fields (areasOfExpertise, education, experience, awards, academicContributions, memberships,
  languages — render only when present), services in their department (enabled only),
  branch placeholders (from `branches.json`, enabled only), and an appointment form
- "View profile" link on doctor cards in `doctor-card.liquid`
- Added to sitemap.xml and llms.txt automatically (enabled doctors only)
- Person + Physician JSON-LD in `schema.liquid`, including knowsLanguage, alumniOf,
  and hasCredential where data exists
- SEO: per-page canonical, robots, ogImage via `eleventyComputed`
- Schema reference: `docs/doctor-schema.json`
- Doctor JSON-LD schema: multi-type `["Person","Physician"]` with `medicalSpecialty` (not `specialty`),
  `affiliation` (not `worksFor`), `hasCredential` (not `jobTitle`). Schema reference:
  `docs/doctor-schema.json`
- Service cards on doctor pages use the reusable `service-card-link` / `service-card` component
  pattern (service icon, service title, service summary, "View treatment" link)

## 11. Smart Links (links.json)

V1's internal keyword→URL linking behaviour is ported to V2 via `src/_data/links.json`.

- Schema: `id, enabled, keyword, url, title, nofollow, priority`
- Filter: `smartLink` in `.eleventy.js` — filters by `enabled`, expands `keywords[]`,
  supports `nofollow`/`title` attributes, guards against double-linking and linking
  inside existing `<a>` tags
- Applied to: blog section paragraphs, FAQ answers, service content (about/consider/
  steps/discuss), department intro/approach, location description/sections/FAQs
- Relative URLs (starting with `/`) are accepted

## 12. SEO & Structured Data

- `src/_includes/partials/schema.liquid` — JSON-LD (MedicalClinic, Dentist, Service, Person, BreadcrumbList, OfferCatalog)
- `site.json.seo` — schemaTypes, robotsDefault, aiCrawlers[] (18 bots), twitterHandle
- `site.json.branding.colors` — theme colors (client-neutral `--clinic-*` CSS custom properties emitted in `head.liquid`):
    - `--clinic-navy`, `--clinic-blue`, `--clinic-teal`, `--clinic-teal-dark`,
      `--clinic-text`, `--clinic-muted`, `--clinic-background`, `--brand-accent`,
      --brand-dark`, --brand-light`,
    - `--clinic-success`, `--clinic-warning`, `--clinic-danger`, `--clinic-info`,
    - `--clinic-border`, `--clinic-border-subtle`,
    - `--clinic-card-bg`, `--clinic-card-shadow`,
    - `--clinic-nav-bg`, `--clinic-nav-text`,
    - `--clinic-footer-bg`, `--clinic-footer-text`,
    - `--clinic-button-primary-bg`, `--clinic-button-primary-text`, `--clinic-button-primary-hover`,
    - `--clinic-link-color`, `--clinic-link-hover`,
    - `--clinic-radius-sm`, `--clinic-radius-md`, `--clinic-radius-lg`,
    - `--clinic-shadow-sm`, `--clinic-shadow-md`, `--clinic-shadow-lg`,
    - `--clinic-font-heading`, `--clinic-font-body`,
    - `--clinic-spacing-unit`, `--clinic-container-max-width`
- `head.liquid` — meta tags, Open Graph, Twitter cards
- Canonical URLs from `site.url`

---

## 11. Sitemap & llms.txt

### sitemap.xml
Generated from explicit collections (allServices, allDepartments, allGuides, allLocations, allDoctors) + `collections.all` static pages.
Disabled/excluded content never appears.
60 URLs in current build (was 9 before fix, 46 before doctor pages).

### llms.txt
- Root `llms.txt` — MILIR-specific AI-orientation content (replaced Jothi placeholder)
- `src/llms.txt.liquid` — Eleventy template generating `_site/llms.txt` from data
- Filters blog by `| published`; lists enabled services, departments, doctors

---

## 12. Build Process

1. `npm run clean` — removes `_site/`
2. `eleventy` — reads JSON data, renders Liquid templates, writes `_site/`
3. JSON data files are read fresh on every build (no caching)
4. `npm run validate` — runs `scripts/validate-site.js` (HTML well-formedness, SEO tags, sitemap consistency, broken links)
5. `scripts/validate-config.js` — JSON data validation (schemas, relationships, unique IDs/slugs)

---

## 13. Validation

`scripts/validate-site.js` (dependency-free):
- Tag balance, title/description/canonical/robots, OG+Twitter tags
- Exactly one h1, image alt text, valid JSON-LD
- Unrendered Liquid, duplicate titles/descriptions/h1s
- Broken internal links and anchors, tel:/mailto: links
- Sitemap/robots/llms.txt consistency

`scripts/validate-config.js` (created):
- Required fields, data types, unique IDs/slugs
- URL validity, image references
- Cross-reference integrity (services→departments, doctors→departments, blog→services)

---

## 14. Migration Summary (V1 → V2)

| Area | V1 | V2 |
|------|-----|-----|
| Treatment DB | autopagecreateservices.json (33) | services.json (33, enhanced) |
| Doctors | Hardcoded HTML | doctors.json (2, data-driven) |
| Departments | None as data | departments.json (2, data-driven) |
| Locations | 3 (in sitemap) | locations.json (3, disabled by default) |
| FAQ | 4 | 7 |
| Testimonials | 3 | 3 placeholders (disabled) |
| Blog | 2 | 4 |
| Images | 33 WebP references | 8 local + image fields in services.json |
| Sitemap | 51 URLs | 46 URLs |
| llms.txt | MILIR template | MILIR content (replaced Jothi placeholder) |
| Chatbot | Hardcoded flows | Config-driven + chatbot.js |
| Appointment | Hardcoded client id | Data-driven from site.json |
| Doctor pages | None | doctors.json + /pages/doctors/<slug>/ |
| Smart links | links.json (keyword→#anchor) | links.json (keyword→URL, enabled filter) |
| Dept service counts | None | Auto-computed (enabled filter) |
| Blog images | None | image/imageAlt/imageWidth/imageHeight/imageLoading fields |
| Sitemap | 51 URLs | 60 URLs (incl. 2 doctor pages) |

---

## 15. Physical Branch Model (IMPLEMENTED)

Physical branches are managed via `src/_data/branches.json`, kept separate from SEO
service-area locations (`locations.json`). Service areas describe regions the clinic
serves; branches are actual physical premises with addresses, phone numbers, and
on-site doctors.

### Separate Data Source

Physical branches must be kept separate from SEO service-area locations (`locations.json`). Service areas describe regions the clinic serves; branches are actual physical premises with addresses, phone numbers, and on-site doctors.

### Data Source: `src/_data/branches.json`

Each branch record supports:
`id, enabled, slug, name, address, city, state, pincode, latitude, longitude, phone,
googleMapLink, googleDirectionLink, doctors[] (doctor IDs), departments[] (department IDs),
services[] (service slugs), appointmentUrl, image, imageAlt, imageWidth, imageHeight,
seoTitle, seoDescription, canonicalUrl, noindex, displayOrder, translations.`

Placeholder records may be created for testing but must be clearly marked and
`enabled: false`. Only verified physical branches should be published.

### Relationship Model

- **`branches.json`** — branch records with `doctors[]`, `departments[]`, `services[]`
  as ID references. No data duplication.
- **`doctors.json`** — `branchIds[]` field references branch IDs. A doctor can be
  associated with multiple branches; a branch's `doctors[]` can list many doctors.
- **`locations.json`** — remains SERVICE AREAS (SEO only). Never describes a physical
  branch. Never contains addresses, phone numbers, or doctor assignments that imply
  physical presence.

### Page Generation

Branch pages are generated via Eleventy pagination over an `enabledBranches` collection
(filtering by `enabled !== false`), analogous to `enabledServices` and `enabledLocations`.
Pages render at `/pages/branches/<slug>/` via `src/pages/branch-detail.liquid`.

Branch pages are added to `sitemap.xml` and `llms.txt` automatically (enabled branches only).

### JSON-LD

Branch pages emit `LocalBusiness` schema with address, geo coordinates, telephone,
hasMap, employee (doctors as Person), and hasOfferCatalog (services).

### Rules

1. **Never infer a physical branch from a service-area entry.** A location in
   `locations.json` is an SEO service area, not a clinic branch.
2. **Never duplicate branch information across doctors.** Use IDs/references to connect
   records.
3. **Only publish verified physical branch information.** Placeholder or draft branches
   must have `enabled: false`.
4. **Doctor `branchIds[]` must reference existing branch IDs** — validated by
   `scripts/validate-config.js`.

## 16. Future Scope — Pioneer Clinic Website Features (Developer POV)

The following features can be added to the MILIR website as requirements evolve. Each
item describes what it is, why it matters for a clinic website, and a developer-level
implementation approach.

### Multi-language (Tamil) Support

**What:** Complete the translation-ready structure already present in data files
(`translations` fields on services, doctors, departments, locations) with Tamil (`ta`)
locale support, hreflang tags, and per-locale pages.

**Why:** MILIR serves a Tamil-speaking population in Kanchipuram and surrounding areas.
Tamil content improves accessibility and local search visibility.

**Implementation:** Add `translations.ta` to data records; create locale-specific page
variants; add `hreflang` alternates in `head.liquid`; route `/ta/` paths via Eleventy
pagination over translated data.

### Online Booking with Calendar/Availability

**What:** Real-time appointment slot selection with confirmation, integrated with the
existing Cloudflare worker appointment form.

**Why:** Reduces phone call volume and gives patients 24/7 booking capability.

**Implementation:** Extend `appointment-form.js` with a calendar picker; add availability
checking against the worker; add confirmation email/SMS; store booked slots in a
database or worker-managed store.

### Patient Portal

**What:** Secure login for patients to view appointment history and medical records.

**Why:** Improves patient engagement and retention.

**Implementation:** Add authentication (e.g., OAuth2 or session-based), secure patient
data storage, role-based access control, and HTTPS everywhere. Requires backend
integration beyond static site generation.

### Doctor Booking / Per-Doctor Schedule Pages

**What:** Individual doctor availability calendars with direct booking.

**Why:** Patients often want to book with a specific doctor.

**Implementation:** Add `availability` field to doctor records; build calendar views;
integrate with the online booking system.

### Branch Hours and Google Business Profile Sync

**What:** Per-branch opening hours and sync with Google Business Profile.

**Why:** Branch pages now exist; hours information makes them more useful.

**Implementation:** Add `hours` field to `branches.json`; render opening hours on branch
pages; use Google Business Profile API for sync (manual or automated).

### Service Price/Estimate Calculators

**What:** Interactive tools that estimate treatment costs based on user inputs.

**Why:** Helps patients plan and increases conversion.

**Implementation:** Add pricing data to service records; build JavaScript calculators;
include medical disclaimers.

### Before/After Galleries (with Consent Workflow)

**What:** Patient photo galleries showing treatment results, with explicit consent
management.

**Why:** Builds trust for cosmetic and dermatology treatments.

**Implementation:** Add `gallery` records with `consent` flag; admin approval workflow;
photo upload via CMS or Git-based workflow.

### Rich Content CMS (Decap/Netlify CMS)

**What:** A content management UI over the existing JSON files for non-technical editors.

**Why:** Allows clinic staff to update content without editing JSON directly.

**Implementation:** Integrate Decap CMS or Netlify CMS; map CMS collections to JSON
files; preserve JSON validation via `validate-config.js`.

### Blog Authoring Workflow

**What:** Categories, tags, RSS feed, and author attribution for blog posts.

**Why:** Improves content organization and discovery.

**Implementation:** Add `category`, `tags`, `author` fields to `blog.json`; build
category/tag archive pages; generate RSS feed template.

### Accessibility (WCAG 2.1 AA) Audit Pass

**What:** Systematic accessibility review and remediation.

**Why:** Healthcare websites must be accessible to all patients, including those with
disabilities.

**Implementation:** Audit color contrast, keyboard navigation, ARIA labels, focus
indicators; fix issues in templates and CSS.

### Performance Budget / Lighthouse CI

**What:** Automated performance monitoring with budgets for load time, accessibility,
SEO, and best practices.

**Why:** Ensures the site remains fast and reliable as content grows.

**Implementation:** Add Lighthouse CI to CI/CD pipeline; set performance budgets;
monitor over time.

### Analytics and Consent (GA4, Privacy-First)

**What:** Privacy-conscious analytics with consent management.

**Why:** Tracks usage while respecting patient privacy and regulatory requirements.

**Implementation:** Add GA4 with consent banner; only load scripts after consent;
respect Do Not Track.

### Schema Expansion

**What:** Additional schema.org types: FAQPage, HowTo, VideoObject, Review/AggregateRating.

**Why:** Enhances search visibility with rich results.

**Implementation:** Add to `schema.liquid` only when genuine data exists — never fabricate
reviews or ratings. Review and Doctor schema already implemented.

### E-commerce / Teleconsult

**What:** Online product sales and video consultation booking.

**Why:** Expands revenue channels beyond in-person visits.

**Implementation:** Integrate payment processor; video conferencing API; HIPAA-compliant
handling of health data.

### WhatsApp Business API

**What:** WhatsApp integration for appointment reminders and patient communication.

**Why:** WhatsApp is widely used in India for clinic communication.

**Implementation:** Integrate WhatsApp Business API for automated reminders and
two-way messaging.

### Chat → Appointment Handoff

**What:** Seamless transition from chatbot conversation to appointment booking.

**Why:** Reduces friction for patients who start in the chatbot.

**Implementation:** Pass chatbot context (selected service, doctor preference) to the
appointment form via URL parameters or localStorage.

### PWA / Offline Support

**What:** Progressive Web App capabilities with offline fallback.

**Why:** Allows access to clinic information even without internet connectivity.

**Implementation:** Add service worker; cache critical assets; offline fallback page.

### Image Optimization Pipeline (AVIF/WebP Responsive srcset)

**What:** Automated image optimization with modern formats and responsive sizing.

**Why:** Reduces page load times, especially on mobile networks.

**Implementation:** Add image processing build step; generate WebP/AVIF variants;
use `srcset` and `sizes` attributes in templates.

