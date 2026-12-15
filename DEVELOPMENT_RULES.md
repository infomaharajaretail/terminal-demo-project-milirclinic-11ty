# DEVELOPMENT RULES - Clinic Website Starter (Eleventy + Liquid + JSON)

These rules are **mandatory** for every client built from this project. "MUST" and "MUST NOT" are strict.

---

## 1. Technology stack (fixed)
- MUST use Eleventy (11ty), Liquid templates, JSON data, HTML, CSS, JavaScript, npm.
- MUST NOT introduce Nunjucks, Pug, Handlebars, React, Vue, a CMS, a database or a server-side backend.
- MUST NOT add a dependency unless it is impossible to do without. Prefer plain JS and Bootstrap 5.2.3.
- MUST keep the input folder `src/`, output folder `_site/`, and `npm start` working.
- MUST NOT change the deployment model (push `_site/` contents to the client's repo) without written approval.

## 2. Liquid-only template policy
- Every template is `.liquid`. Shared markup lives in `src/_includes/partials/`, page shells in `src/_includes/layouts/`.
- MUST NOT hardcode clinic text, names, phones, emails, addresses, doctors or services in a template or partial.
- MUST test optional values with `.size > 0` (empty strings are truthy in Liquid).
- MUST escape text placed in HTML attributes with `| escape`, and JSON values with `| jsonString`.
- MUST NOT put `{% %}` or `{{ }}` inside `{% comment %}` blocks.
- Page content renders before the layout: never rely on a variable assigned in the layout from page content.

## 3. JSON-driven client configuration
- All client content lives in `src/_data/*.json`. Replacing these files (and assets) is the onboarding.
- Use meaningful camelCase keys. Use `null` for unknown values. Keep JSON valid (no comments, no trailing commas).
- Use the text tokens (`{name}`, `{phone}`, `{email}`, `{address}`, `{url}`, `{shortName}`) inside JSON text instead of copying clinic details.

## 4. Single source of truth
| Information | Only place |
|---|---|
| Clinic name, short name, tagline, description | `site.json` |
| Phone, WhatsApp, email, address, hours | `site.json -> contact` |
| Colours, logo, social image | `site.json -> branding` |
| SEO defaults, schema types, AI crawler list | `site.json -> seo` |
| IDs/keys (analytics, reCAPTCHA, form worker) | `site.json -> integrations` |
| Doctors | `doctors.json` |
| Departments and categories | `departments.json` |
| Services | `services.json` |
| Menu and footer links | `nav.json` |
| Global FAQs / guides | `faq.json` / `blog.json` |
- MUST NOT duplicate a fact in two files. If a value is needed twice, reference it (token or variable).

## 5. Shared components and layouts
- Reuse existing partials. A new section = a new partial that reads JSON, not a copy of an existing page.
- Pages must not duplicate markup: generated page families use ONE paginated template.
- Anything repeated in 2+ places becomes a partial.
- Inline `<style>`/`<script>` blocks are not allowed; use `src/css/` and `src/js/` (cacheable).

## 6. Separation of client data from design
- Design (CSS, partials, layouts, JS) is shared and client-neutral; data and assets are client-specific.
- CSS MUST use the theme variables (`var(--clinic-blue)`, ...) - no hardcoded brand hex values.
- JS MUST read clinic details from `data-*` attributes or the generated JSON blocks, never literals.
- CSS class names MUST be client-neutral (`clinic-*`, never a client's name).

## 7. Client-specific branding
- Logo, favicons, social image (1200x630) and colours are replaced per client; keep filenames stable.
- MUST NOT ship a previous client's logo, colours, copy or photos.

## 8. Doctor data
- One object per doctor in `doctors.json`; fields: `slug, name, initials, qualifications[], specialization, experienceYears, department, photo, photoAlt, bio`.
- MUST NOT invent qualifications, registrations, awards, memberships or achievements.
- MUST NOT use a photo unless it is confirmed to be that doctor. Without a photo the initials avatar is used.
- Every doctor's `department` MUST exist in `departments.json` and the doctor's slug MUST be in that department's `doctors` list.

## 9. Departments and services
- Departments in `departments.json`, services in the flat `services.json`, linked by `department` and `category` slugs.
- Every service MUST have: unique `slug`, `name`, `seoTitle` (<= 47 chars), `metaDescription` (<= 155 chars), `summary`, `answer`, `about`, `consider`, `steps`, `discuss`, 2+ `faqs`, 3 `related` slugs.
- MUST NOT invent services, prices, discounts, guarantees or treatment results.
- MUST NOT make unsupported medical claims; use cautious wording ("may", "depends", "after assessment").
- Content MUST be unique per service (no copy-paste between pages) and factually conservative.
- Slugs are lowercase, hyphenated, permanent. Renaming a slug is a URL change: add a redirect plan first.

## 10. SEO management
- Every page needs a unique title, description, H1, canonical, Open Graph and Twitter tags (handled by `head.liquid`).
- Title <= 60 chars incl. suffix, description 70-155 chars, exactly one `<h1>`, no skipped heading levels.
- Structured data comes only from `schema.liquid` and only from supplied facts.
- MUST NOT publish invented ratings, reviews, opening hours, coordinates, certifications, awards or prices in text or schema.
- New page families MUST be generated by pagination from JSON, set `pageType`, and appear in `sitemap.xml` automatically.
- Utility pages (404, duplicates, debug) MUST use `eleventyExcludeFromCollections: true` and `robots: "noindex, follow"`.
- Keep `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt` generated, never hand-edited.
- Internal linking: service names inside prose use the `smartLink` filter; every page is reachable from the footer or hubs.

## 11. Asset naming
- Lowercase, hyphen-separated, descriptive: `dr-saranya.webp`, `clinic-reception.webp`, `milir-logo.svg`.
- Folders: `src/images/brand/`, `src/images/doctors/`, `src/images/gallery/`, `src/static/` (root files).
- Prefer WebP/SVG. Always set `width`/`height` and meaningful `alt` text.
- MUST update every reference when renaming a file, and MUST NOT delete an asset still referenced.

## 12. Folder and file naming
- Templates and partials: lowercase-hyphen `.liquid`. Data: lowercase `.json`. JS/CSS: lowercase-hyphen.
- No spaces, no capitals (except the generated `CNAME`).
- URL pattern is fixed: `/pages/<service>/`, `/pages/seo/services/<department>/`, `/pages/seo/blog/<guide>/`, `/pages/seo/location/<town>/`.

## 13. Responsive design
- Mobile first. Test at 360, 390, 768, 1024, 1280 px. No horizontal scrolling at any width.
- Use Bootstrap grid and utilities; cards must stack cleanly on phones.
- Tap targets >= 44x44 px for primary actions. Floating buttons must not hide content.

## 14. Accessibility
- One `<main>`, skip link, landmarks (`header/nav/main/footer/aside`), logical heading order.
- Every image has `alt` (decorative icons `aria-hidden="true"`); every icon-only button has `aria-label`.
- Visible `:focus-visible` outlines; colour contrast >= 4.5:1 for body text on its background.
- Forms: associated labels, error messages, `autocomplete` where relevant.
- Respect `prefers-reduced-motion`.

## 15. Code quality
- Consistent 2-space indentation in Liquid/HTML/JSON/CSS/JS; no dead code, no commented-out blocks left behind.
- Meaningful names; one responsibility per partial; comment the *why* at the top of non-obvious partials.
- JS: strict mode, no globals, no `eval`, no inline event handlers.
- Every Liquid variable that can be missing has a fallback (`| default:` or an `.size > 0` guard).

## 16. Avoid duplicated content
- No copy-pasted paragraphs between pages. Shared text belongs in JSON and is referenced.
- Duplicate pages MUST be `noindex` with a canonical to the original (see `/home/`).
- The validator fails on duplicate titles, descriptions and H1s among indexable pages.

## 17. Avoid unnecessary dependencies
- CDN assets are pinned to exact versions (Bootstrap 5.2.3, Bootstrap Icons 1.11.3). Never use `@latest`.
- New third-party script requires: written reason, performance check, privacy-policy update, lazy loading.

## 18. Preventing cross-client content leakage
- Before starting a new client, update `scripts/forbidden-terms.txt` with the **previous** client's name, phone, email, domain, doctor names, analytics ID, reCAPTCHA key and form-service ID.
- `npm run validate` fails if any of those terms appear anywhere in `_site/`.
- Never reuse a previous client's analytics ID, reCAPTCHA key, worker mapping, images, doctor names or reviews.
- Review `site.json`, `doctors.json`, `departments.json`, `services.json`, `faq.json`, `blog.json`, `nav.json` line by line.

## 19. Testing before deployment (all must pass)
1. `npm run check` -> `RESULT: PASSED (0 errors)`.
2. Open `npm start` and review: home, one service, one department, one guide, doctors, appointment, legal, 404.
3. Mobile check in browser dev tools (390 px) and desktop (1280 px).
4. Click every `tel:`, `mailto:`, WhatsApp and directions link.
5. Submit the appointment form on the staging/real domain and confirm the clinic receives it.
6. Test chatbot flows, hero carousel, FAQ accordions, menu.
7. After deploy: Google Rich Results Test and Schema.org validator on 1 home + 1 service + 1 guide URL; submit `sitemap.xml` in Search Console.

## 20. Static deployment workflow
1. Work only in `src/`. Never edit `_site/` by hand.
2. `npm run check`.
3. Copy the **contents** of `_site/` into the client's repository (keep `CNAME`, `.nojekyll`).
4. Commit and push only after approval.
5. Verify the live URL, `robots.txt`, `sitemap.xml`, `llms.txt`.

## 21. Future client onboarding procedure
1. Copy the shared project to a new folder; do not start from a client's finished site by deleting pages.
2. Update `scripts/forbidden-terms.txt` with the **previous** client's identifiers.
3. Replace `site.json` (identity, contact, branding, SEO, hero, integrations, features).
4. Replace `doctors.json`, `departments.json`, `services.json`, `faq.json`, `blog.json`, `nav.json`; keep `locations.json`, `testimonials.json`, `gallery.json` as `[]` until real data exists.
5. Replace logo, favicons, social image and any real photos; update `branding.*`.
6. Create the client's reCAPTCHA key and register their domain in the form worker.
7. Search the project for the previous client's name/phone/domain (`npm run validate` does it for `_site`).
8. `npm run check`, review locally, then deploy.
- Required **inputs** from a client: legal name, short name, domain, phone, WhatsApp, email, full address (+ city/state/PIN if allowed), doctors (name, qualifications, specialization, experience, photo), departments and services, logo, brand colours, social links, hours (if they want them public).
- Required **no-gos**: invented reviews, ratings, prices, awards, certifications, doctor photos or clinic photos.

## 22. Git commit message convention
Exact format:
```
git commit -m "Feature 1, Feature 2, Bug fix, UI improvements, vX.X"
```
- Describe work actually done, comma-separated, ending with the version.
- Examples: `"Client B migration, JSON architecture, Doctor profiles, v1.0"`, `"Service categorization, Liquid refactoring, SEO updates, v1.1"`.
- Never push without explicit approval.

## 23. Versioning
- `vMAJOR.MINOR`: **MAJOR** = new client or breaking architecture change; **MINOR** = new feature, content batch or fix.
- Keep `package.json` `version` in step with the commit version.
- Tag releases that went live: `git tag v1.0`.
