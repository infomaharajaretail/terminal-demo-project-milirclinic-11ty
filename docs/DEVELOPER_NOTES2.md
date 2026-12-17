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
- `smartLink(content, links)` — auto-links keywords from links.json + service names.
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

---

## 10. Doctor Profile Pages

Doctor profile pages are generated at `/pages/doctors/<slug>/` for each enabled doctor in `doctors.json`.

- Template: `src/pages/doctor-detail.liquid` (pagination over `enabledDoctors` data file)
- Data file: `src/_data/enabledDoctors.js` (filters `doctors.json` by `enabled !== false`)
- Disabled doctors do not generate pages or appear in listings
- Each page shows: doctor details (name, qualifications, specialization, bio), services
  in their department (enabled only), branch placeholders (until `branches.json` exists),
  and an appointment form
- "View profile" link on doctor cards in `doctor-card.liquid`
- Added to sitemap.xml and llms.txt automatically (enabled doctors only)
- Person + Physician JSON-LD in `schema.liquid`
- SEO: per-page canonical, robots, ogImage via `eleventyComputed`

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
- `site.json.branding.colors` — theme colors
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

## 15. Future Physical Branch Model

This section documents a planned (not yet implemented) extension for managing physical clinic branches. No `branches.json` file or branch templates exist yet — this is documentation only.

### Separate Data Source

Physical branches must be kept separate from SEO service-area locations (`locations.json`). Service areas describe regions the clinic serves; branches are actual physical premises with addresses, phone numbers, and on-site doctors.

Create `src/_data/branches.json` when needed. Each branch record:

```json
{
  "id": "branch-kanchipuram-main",
  "enabled": true,
  "name": "MILIR Kanchipuram Main Clinic",
  "address": "No. 84B, Kamarajar Street",
  "city": "Kanchipuram",
  "state": "Tamilnadu",
  "pincode": "631502",
  "latitude": 12.8333,
  "longitude": 79.7000,
  "phone": "+919361530160",
  "googleMapLink": "https://www.google.com/maps/...",
  "googleDirectionLink": "https://www.google.com/maps/search/?api=1&query=...",
  "doctors": ["dr-saranya"],
  "departments": ["dermatology-skin-cosmetology"],
  "services": ["chemical-peels", "hydrafacial"],
  "appointmentUrl": "/pages/appointment/"
}
```

### Relationship Model

- **`branches.json`** — branch records with `doctors[]`, `departments[]`, `services[]` as ID references (slugs/IDs from other JSON files). No data duplication.
- **`doctors.json`** — can reference a branch ID via a `branchId` field (optional) when a doctor practices at a specific physical branch.
- **`locations.json`** — remains SERVICE AREAS (SEO only). Never describes a physical branch. Never contains addresses, phone numbers, or doctor assignments that imply physical presence.

### Page Generation

When implemented, branch pages would be generated via Eleventy pagination over an `enabledBranches` collection (filtering by `enabled !== false`), analogous to `enabledServices` and `enabledLocations`.

### Rules

1. **Never infer a physical branch from a service-area entry.** A location in `locations.json` is an SEO service area, not a clinic branch.
2. **Never duplicate branch information across doctors.** Use IDs/references to connect records.
3. **Only publish verified physical branch information.** Placeholder or draft branches must have `enabled: false`.
4. **Do not create `branches.json` or branch templates until an actual physical branch requirement exists.** Avoid building unnecessary complexity before it is justified.
