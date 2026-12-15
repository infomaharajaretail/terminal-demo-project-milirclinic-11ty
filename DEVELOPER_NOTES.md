# DEVELOPER NOTES - MILIR Skin & Dental Care (milirclinic.com)

Reusable clinic website starter: **Eleventy (11ty) + Liquid + JSON**, static output in `_site/`.
Everything client-specific lives in `src/_data/*.json`. Templates are client-neutral.

---

## 1. Project overview

| Item | Value |
|---|---|
| Client | MILIR Skin & Dental Care (short name: Milir Care) |
| Domain | https://milirclinic.com |
| Previous client (migrated from) | Jothi Heart & Skin Clinic (Client A) |
| Generator | Eleventy, input `src/`, output `_site/` |
| Templates | Liquid only (no Nunjucks, no other engine) |
| Data | JSON in `src/_data/` |
| Front end | Bootstrap 5.2.3 (CDN), Bootstrap Icons 1.11.3 (CDN), Poppins (Google Fonts), plain JS |
| Backend | None. The appointment form posts to your existing Cloudflare Worker |
| Deployment | Push the **contents of `_site/`** to the client's GitHub repo |

### Pages generated (48 HTML files, 45 indexable) + 7 machine files

| URL | Source template | Data |
|---|---|---|
| `/` | `src/index.liquid` | all JSON |
| `/home/` (noindex, canonical `/`) | `src/home.liquid` | kept from Client A |
| `/pages/appointment/` | `src/pages/appointment.liquid` | `site.json` |
| `/pages/our-doctors/` | `src/pages/our-doctors.liquid` | `doctors.json`, `departments.json` |
| `/pages/privacy-policy/`, `/pages/terms-conditions/` | `src/pages/privacy-policy.liquid`, `terms-conditions.liquid` | `site.json` |
| `/pages/<service-slug>/` x **33** | `src/pages/service-detail.liquid` (pagination) | `services.json` |
| `/pages/seo/services/<dept-slug>/` x **2** | `src/pages/seo/services.liquid` (pagination) | `departments.json` |
| `/pages/seo/blog/<slug>/` x **4** + hub `/pages/seo/blog/` | `src/pages/seo/blog.liquid`, `blog-index.liquid` | `blog.json` |
| `/pages/seo/location/<slug>/` | `src/pages/seo/locations.liquid` | `locations.json` (**empty**, see section 10) |
| `/pages/photo-gallery/` | `src/pages/photo-gallery.liquid` | `gallery.json` (**empty**, page not generated) |
| `/404.html`, `/debug-pages.html` (noindex) | `404.liquid`, `debug-pages.liquid` | - |
| `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/site.webmanifest`, `/CNAME`, `/.nojekyll` | root templates in `src/` | `site.json`, all data |

---

## 2. Technology stack

- Eleventy `^2.0.1` (see `package.json`; `.eleventy.js` is CommonJS and also works with Eleventy 3.x).
- Node.js 18 or newer.
- Liquid (LiquidJS bundled with Eleventy). Quoted include paths: `{% include "partials/head.liquid" %}`.
- No other runtime dependencies. No backend, database or CMS.

> `package.json` was **not** in the Client A upload, so one was created. If you already have a working
> `package.json` from Client A, keep your own: all that matters is `"start": "eleventy --serve"`.

---

## 3. Folder structure

```
milirclinic/
|-- .eleventy.js                 Eleventy config (passthrough copies, filters, collections). No client data.
|-- package.json                 npm scripts: start, build, clean, rebuild, validate, check
|-- DEVELOPER_NOTES.md           this file
|-- DEVELOPMENT_RULES.md         permanent rules for every future client
|-- scripts/
|   |-- validate-site.js         zero-dependency validator for _site/ (npm run validate)
|   `-- forbidden-terms.txt      previous-client terms that must NOT appear in _site/
`-- src/
    |-- _data/                   ALL client content (JSON)
    |   |-- site.json            identity, contact, branding, SEO, hero, integrations, feature flags
    |   |-- doctors.json         doctor profiles
    |   |-- departments.json     departments + categories (+ department FAQs, schema specialties)
    |   |-- services.json        every service (flat list; one page each)
    |   |-- faq.json             global FAQs (home page + FAQPage schema)
    |   |-- blog.json            health guides (one page each)
    |   |-- nav.json             menu, CTA button, footer links
    |   |-- links.json           extra keyword -> URL aliases for automatic internal links
    |   |-- locations.json       [] town landing pages (empty: see section 10)
    |   |-- testimonials.json    [] section hidden when empty
    |   `-- gallery.json         [] gallery page not generated when empty
    |-- _includes/
    |   |-- layouts/base.liquid  page shell (head, navbar, <main>, footer, chatbot, scripts)
    |   |-- layouts/ddd.liquid   same shell without the chatbot (kept from Client A, used by /home/)
    |   `-- partials/*.liquid    reusable components (section 6)
    |-- pages/                   page templates (hand-written + paginated from JSON)
    |   `-- seo/                 paginated SEO pages (departments, guides, locations)
    |-- css/style.css            shared theme (colours come from site.json via CSS variables)
    |-- css/components.css       chatbot, appointment form, gallery CSS
    |-- js/site.js               back-to-top
    |-- js/appointment-form.js   form validation, lazy reCAPTCHA, POST to the worker
    |-- js/chatbot.js            assistant; flows are built from JSON
    |-- js/gallery.js            PhotoSwipe lightbox (gallery page only)
    |-- images/brand/            logo + social share image (milir-logo.svg, milir-og-image.png)
    |-- static/                  copied to the ROOT of _site (favicon.ico/svg, apple-touch-icon.png, icons)
    `-- *.liquid                 index, home, 404, debug-pages, sitemap.xml, robots, llms.txt, llms-full.txt,
                                 site.webmanifest, cname, nojekyll
```

`.eleventy.js` passthrough copies: `src/assets`, `src/css`, `src/js`, `src/images`, and `src/static` -> `/`.

---

## 4. The JSON files

### `site.json` - the single point of contact
Sections (edit values only; use `null` for anything you do not have, templates hide it):

| Key | Purpose | Example |
|---|---|---|
| `name`, `shortName`, `tagline`, `description` | identity used everywhere | `"MILIR Skin & Dental Care"` |
| `url` | canonical domain, **no trailing slash** | `"https://milirclinic.com"` |
| `assetBase` | prefix for CSS/JS/logo URLs. `"/"` works locally and in production | `"/"` |
| `about.heading/lead/paragraphs` | About band (supports tokens, see below) | |
| `contact.phone` / `phoneDisplay` | `tel:` link / visible text | `"+919361530160"` / `"+91 93615 30160"` |
| `contact.whatsapp` | digits only; empty removes WhatsApp buttons | `"919361530160"` |
| `contact.email` | `mailto:` link | |
| `contact.address` | full address line | |
| `contact.city/state/pincode/country` | `null` until verified; appear automatically in footer, contact, schema, legal pages when set | |
| `contact.directionsUrl`, `mapEmbedUrl` | `null` = a Google Maps *search* link is generated; set `mapEmbedUrl` to show the map section | |
| `contact.hours` | `[]`; add `{ "days": "Mon-Sat", "time": "10 AM - 7 PM" }` objects to publish hours | |
| `branding.logo`, `logoPng`, `ogImage`, `colors.*`, `themeColor` | logo files and the colour palette (injected as CSS variables) | |
| `social` | `[]`; add `{ "name": "Facebook", "url": "...", "icon": "bi-facebook" }` | |
| `seo.homeTitle`, `homeDescription`, `titleSuffix`, `keywords`, `schemaTypes`, `aiCrawlers`, `robotsDefault` | SEO defaults | |
| `hero.slides` | hero carousel slides (first slide carries the page `<h1>`) | |
| `integrations.gtagId`, `recaptchaSiteKey`, `formWorkerUrl`, `formSiteId` | third-party IDs (all `null` except worker URL) | |
| `features.chatbot/whatsappButton/callButton/offerBanner/rateCard` | on/off switches | |
| `credit` | footer developer credit | |
| `legal.lastUpdated` | date printed on privacy policy | |

**Tokens.** In JSON text you can write `{name}`, `{shortName}`, `{phone}`, `{email}`, `{address}`, `{url}`.
The Liquid filter `tokens` (defined in `.eleventy.js`) replaces them: `{{ item.text | tokens: site }}`.
This keeps clinic details in one place even inside FAQ answers and service text.

### `doctors.json`
```json
{ "slug": "dr-saranya", "name": "Dr. Saranya", "initials": "DS",
  "qualifications": ["MBBS", "DDVL"], "specialization": "Dermatologist", "experienceYears": 14,
  "department": "dermatology-skin-cosmetology", "photo": null, "photoAlt": null,
  "bio": "Dr. Saranya is a dermatologist (MBBS, DDVL) ... at {name}." }
```
`photo` is `null` (no verified photo was supplied), so an initials avatar is shown. To use a photo put the file in
`src/images/doctors/` and set `"photo": "images/doctors/dr-saranya.webp"` and `photoAlt`.

### `departments.json`
Each department has `slug`, `name`, `shortName`, `icon`, `doctors` (slugs), `seoTitle`, `metaDescription`, `intro`,
`blurb`, `approach[]`, `faqs[]`, `schemaSpecialty[]` (schema.org MedicalSpecialty names) and `categories[]`
(`slug`, `name`, `icon`). Categories group services visually.

### `services.json` (33 entries, flat list)
```json
{ "slug": "chemical-peels", "name": "Chemical Peels",
  "department": "dermatology-skin-cosmetology", "category": "skin-treatments-cosmetology",
  "icon": "bi-droplet", "seoTitle": "Chemical Peels for Skin Renewal",
  "metaDescription": "...", "summary": "card text", "answer": "40-60 word direct answer",
  "about": ["...", "..."], "consider": ["..."], "steps": ["..."], "discuss": ["..."],
  "faqs": [{ "q": "...", "a": "..." }, { "q": "...", "a": "..." }],
  "related": ["microneedling", "hydrafacial", "laser-treatments"] }
```
`department` and `category` must match slugs in `departments.json`; `related` must match other service slugs.

### `blog.json` (health guides)
`slug`, `title`, optional `seoTitle`, `metaDescription`, `date` (`YYYY-MM-DD`), `department`, `answer`,
`sections[{h, p[]}]`, `related[]` (service slugs).

### `nav.json`
`main[]` (top menu), `cta` (button), `footerQuick[]`, `footerLegal[]`. All links are root-relative (`/#about`, `/pages/...`).

---

## 5. Layouts

- `layouts/base.liquid`: `head.liquid` -> `<body>` -> skip link -> `navbar.liquid` -> `<main id="main-content">{{ content }}</main>` -> `footer.liquid` -> chatbot (if `features.chatbot`) -> `scripts.liquid`.
- `layouts/ddd.liquid`: identical, without the chatbot.

Pages set `layout: layouts/base.liquid` and a `pageType` (`home`, `service`, `department`, `guide`, `guides-index`, `doctors`, `appointment`, `legal`, `gallery`, `location`, `notfound`). `pageType` drives breadcrumbs, FAQs and JSON-LD.

---

## 6. Partials (`src/_includes/partials/`)

| Partial | Does |
|---|---|
| `head.liquid` | title, description, canonical, robots, hreflang, Open Graph, Twitter Card, icons, CSS, brand CSS variables, optional gtag, JSON-LD |
| `schema.liquid` | JSON-LD `@graph` (clinic, WebSite, doctors, page type, breadcrumbs, Service/ItemList/Article, FAQPage) |
| `page-data.liquid` | computes breadcrumbs + FAQ list for the current page (shared by head and page body) |
| `breadcrumbs.liquid` | visible breadcrumb nav |
| `contact-links.liquid` | builds `telUrl`, `mailUrl`, `waUrl`, `directionsUrl` from `site.json` |
| `navbar.liquid`, `footer.liquid`, `footer-services.liquid` | menu, footer, footer service list |
| `hero.liquid`, `about.liquid`, `ratingspecs.liquid` | hero carousel, about band, "At a glance" (counts computed from JSON) |
| `services-overview.liquid`, `alltreatments.liquid`, `service-card.liquid` | department panels and service cards |
| `ourspecialists.liquid`, `doctor-card.liquid` | doctors section / card |
| `faq.liquid` | Bootstrap accordion for the current page's FAQs |
| `seo-services.liquid`, `guides-list.liquid` | internal-link hubs on the home page |
| `contact-info.liquid`, `map.liquid` | contact block, optional map |
| `contactus-form-cfworker.liquid` | appointment form (`js/appointment-form.js`) |
| `chatbot.liquid` | assistant markup + JSON config (`js/chatbot.js`) |
| `offer.liquid`, `ratecard.liquid`, `testimonials.liquid` | optional sections, shown only when enabled / data exists |
| `scripts.liquid` | Bootstrap JS + `js/site.js` (deferred) |

Name changes vs Client A: `whatwetreat-hero-new` -> `services-overview`; `seokeywords` + `seokeywordsv2links` -> `seo-services`;
inline `<style>`/`<script>` blocks moved to `css/` and `js/`.

---

## 7. How JSON connects to Liquid

```
services.json --pagination (service-detail.liquid)--> /pages/<slug>/index.html   (33 pages)
departments.json --pagination (seo/services.liquid)--> /pages/seo/services/<slug>/   (2 pages)
blog.json --pagination (seo/blog.liquid)--> /pages/seo/blog/<slug>/   (4 pages)
```
Each paginated template uses `eleventyComputed` for `title` and `description`, e.g.

```yaml
pagination: { data: services, size: 1, alias: service }
permalink: "pages/{{ service.slug }}/index.html"
eleventyComputed:
  title: "{{ service.seoTitle }}"
  description: "{{ service.metaDescription }}"
```
> Plain front-matter strings such as `title: "{{ service.title }}"` are **not** rendered by Eleventy.
> Client A used that pattern; `eleventyComputed` is the correct, working form.

### Doctors
`doctors.json` -> `ourspecialists.liquid` loops `doctors` and includes `doctor-card.liquid` (variable `dr`). The same card is reused on `/pages/our-doctors/` and department pages. Doctors are also emitted as `Person` nodes in JSON-LD and linked from the clinic node (`employee`).

### Departments and services
`departments.json` (departments -> categories) + `services.json` (flat, with `department` and `category` slugs).
Liquid pattern used everywhere:
```liquid
{% for cat in dept.categories %}
  {% assign catServices = services | where: "category", cat.slug %}
  {% for svc in catServices %}{% include "partials/service-card.liquid" %}{% endfor %}
{% endfor %}
```

### Contact details
Only `site.json -> contact`. `contact-links.liquid` builds the links; every partial (navbar, hero, footer, contact, chatbot, schema, llms.txt, legal pages) reads from there.

### Branding
`site.json -> branding.colors` is written into `:root` CSS variables by `head.liquid` (`--clinic-blue`, `--clinic-teal-dark`, `--brand-accent`, ...). `css/style.css` only uses variables. Change colours in JSON, never in CSS.

### SEO / AEO / GEO
Per page: unique `<title>`, meta description, canonical (absolute), robots, hreflang, Open Graph, Twitter Card, breadcrumbs, JSON-LD.
- Schema types: `MedicalClinic` + `Dentist` (configurable in `seo.schemaTypes`), `WebSite`, `Person` (doctors, with `hasCredential`), `MedicalWebPage`/`ContactPage`/`AboutPage`/`CollectionPage`, `BreadcrumbList`, `Service` (service pages), `ItemList` (departments, guide hub), `Article` (guides), `FAQPage` (home, departments, services). The clinic node carries an `OfferCatalog` of all 33 services.
- **Not emitted (not supplied):** ratings, reviews, opening hours, geo coordinates, prices, city/country.
- `robots.txt` explicitly allows search and AI crawlers (`seo.aiCrawlers`), blocks only `/debug-pages.html`, and lists the sitemap.
- `sitemap.xml` is generated from `collections.all` (all indexable pages; `/404.html`, `/home/`, debug and machine files are excluded with `eleventyExcludeFromCollections`).
- `llms.txt` (summary + links) and `llms-full.txt` (full plain-text content) are generated from the JSON.
- AEO: every service page opens with a direct answer (`answer`), uses question headings, FAQ markup and clear lists.
- Automatic internal links: the `smartLink` filter (in `.eleventy.js`) links the first mention of any service name in guide text and the About band; the footer links all 33 services and 2 departments on every page.
- Performance: no hero image (CSS gradients), deferred scripts, preconnect hints, reCAPTCHA loaded only when a visitor touches the form, explicit logo dimensions, `font-display: swap`.

---

## 8. Common tasks

**Add a service** - append an object to `src/_data/services.json` (copy an existing one). Set a unique `slug`, a valid `department`/`category`, `related` slugs. Rebuild. The page, card, footer link, chatbot entry, sitemap, `llms.txt` and schema update automatically. Keep `seoTitle` <= 47 chars and `metaDescription` <= 155 chars.

**Remove a service** - delete its object, then remove its slug from any other service's `related` array and from `blog.json` `related` arrays and `links.json`. Run `npm run validate`: it fails on broken links.

**Edit a doctor** - change the entry in `doctors.json` (name, `qualifications`, `specialization`, `experienceYears`, `bio`). "At a glance", cards, chatbot, schema and `llms.txt` follow.

**Add a doctor** - add an object to `doctors.json` with a unique `slug`, `initials`, and a `department` slug; add the slug to that department's `doctors` array in `departments.json`.

**Change the clinic name** - `site.json`: `name`, `shortName`, `seo.homeTitle`, `seo.titleSuffix`, `seo.homeDescription`, `branding.logoAlt`, `branding.ogImageAlt`. Then regenerate `src/images/brand/milir-og-image.png` (it contains the name).

**Update contact details** - `site.json -> contact` only (plus `integrations.formSiteId` if the domain changes).

**Replace logo / images** - overwrite `src/images/brand/milir-logo.svg`, `milir-og-image.png` (1200x630), and the files in `src/static/` (`favicon.ico`, `favicon.svg`, `apple-touch-icon.png` 180x180, `icon-192.png`, `icon-512.png`). Keep the same filenames or update `site.json -> branding`. Update `logoWidth`/`logoHeight`.

**Add a guide / town page** - append to `blog.json` / `locations.json`; pages, sitemap and links are generated.

---

## 9. Run locally (Windows 11)

```powershell
cd milirclinic
npm install            # first time only
npm start              # Eleventy dev server with live reload, usually http://localhost:8080
```
Build and check:
```powershell
npm run build          # cleans _site\ first, then writes the static site to _site\
npm run validate       # validates _site\ (links, SEO tags, JSON-LD, sitemap, leakage)
npm run check          # clean + build + validate in one go
```

## 10. Deploy

1. `npm run check` (must print `RESULT: PASSED`; it rebuilds from scratch first).
2. Copy the **contents** of `_site\` (not the folder itself) into the client's GitHub repository, commit and push.
3. `_site` already contains `CNAME` (`milirclinic.com`, generated from `site.json -> url`) and `.nojekyll`.
4. Do not edit files inside `_site`; always edit `src/` and rebuild.

---

## 11. Important technical considerations

1. **Contact form needs two client-side set-ups** (not code changes):
   - Your Cloudflare Worker identifies the clinic by the `site` field, which is `integrations.formSiteId` or the browser hostname. Register `milirclinic.com` (and the `www` host if used) in the worker and set the destination email (`saranyac56@gmail.com`).
   - Create a **reCAPTCHA v3 key** for `milirclinic.com` and paste it into `site.json -> integrations.recaptchaSiteKey`. Client A's key is deliberately **not** reused. Until then the form posts without a token and, if the worker rejects it, shows a friendly message with call/email links.
2. **Location pages** (`locations.json`) are empty because the clinic's town/city/PIN were not supplied. Add `contact.city/state/pincode` and location entries when verified; pages, schema `addressLocality`, footer text and sitemap update automatically.
3. **Doctor photos, clinic photos, map**: none were supplied, so initials avatars are used, `gallery.json` is empty (no gallery page) and no map is embedded. See "Missing assets" in the final report.
4. `eleventyComputed` is required for paginated page titles/descriptions (see section 7).
5. Eleventy renders **page content before the layout**, so a variable assigned inside `head.liquid` is not visible in page content. That is why `page-data.liquid` is included separately in both places.
6. Empty-string values are truthy in Liquid. Templates test `value.size > 0`, so keep unknown values `null` or `""`.
7. Anchors such as `/#about` are root-relative so they work from every page.
8. `/home/` is a legacy duplicate of the home page kept from Client A; it is `noindex` and canonical to `/`.

## 12. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Eleventy error: `attempted to write to ... which does not include a file extension` | `CNAME` and `.nojekyll` have no extension; their templates set `eleventyAllowMissingExtension: true`. Keep that flag on any extensionless output file |
| `npm run validate` says `_site is STALE` or `sitemap.xml is missing` | the last build failed, so `_site` is old/empty. Run `npm run build`, fix the Eleventy error it prints, then validate. Never validate or deploy a `_site` from a failed build |
| `validate` reports problems like `${url}` or doubled titles | you are validating an `_site` that was not produced by this project. Delete `_site` and run `npm run build` |
| `npm start` says eleventy not found | run `npm install` |
| `filter not found` / `unknown tag` | a typo in a Liquid file; the error names the file |
| A page shows literal `{name}` | the text is not passed through `| tokens: site` |
| New service page missing | invalid JSON (trailing comma) in `services.json`; validate JSON, then rebuild |
| Validator: `broken internal link` | a `related` slug or nav `href` points to a removed page |
| Validator: `previous-client term` | leftover text from an earlier client; fix the source, rebuild |
| Form shows "Unable to send" | worker not configured for the domain, or reCAPTCHA key missing/invalid (section 11) |
| Styles not updating | hard refresh (Ctrl+F5); CSS is cached |
| Icons missing | Bootstrap Icons CDN blocked; check network |
| Port 8080 busy | `npx eleventy --serve --port=8081` |

## 13. Client A -> Client B migration summary

- Removed: Client A logo, doctor photos, 14 hand-written treatment pages, treatment promo images, clinic photos, hero photos, the Formspree and Netlify form variants, the unused `style-new-err.css`, invented rating/reviews/hours/geo/offer data.
- Replaced by data-driven equivalents: services, departments, doctors, navigation, footer, chatbot, SEO, schema, llms.txt, sitemap, robots.
- Fixed Client A latent issues: unrendered front-matter titles, relative `pages/appointment` link, schema outside `<head>`, missing `<h1>` on home, junk URLs in sitemap, nested `<main>`, assets loaded from the production domain during local development.
