# DEVELOPMENT_RULES2 — MILIR V2 Developer Rules

Technical rules for developers working on the MILIR V2 codebase.

---

## 1. JSON Is the Content Management Interface

All content lives in `src/_data/*.json`. Liquid templates control presentation.
- Edit JSON to change content; edit Liquid to change presentation.
- Do not hardcode clinic-specific data (names, phone numbers, addresses, treatment text) in templates.
- Do not hardcode previous client identifiers (e.g., `jothiheartandskin.com`).

---

## 2. Publishing Control Rules

Every content record supports `enabled: true` / `enabled: false`.

**Mandatory:** When adding a new content type, it must:
1. Have an `enabled` boolean field
2. Be filtered in its Eleventy collection by `enabled !== false`
3. Have a corresponding JS data file for pagination (like `enabledServices.js`)
4. Be excluded from sitemap.xml and llms.txt when disabled
5. Be excluded from all public listing templates via `| published` filter

**Never** implement separate, inconsistent `enabled` checks in individual templates.

---

## 3. Adding a New Treatment

1. Add a record to `src/_data/services.json` with all required fields: `slug`, `name`, `department`, `category`, `seoTitle`, `metaDescription`, `summary`, `answer`
2. Set `enabled: true` to publish, `enabled: false` to draft
3. The service page auto-generates at `/pages/<slug>/`
4. The service appears in treatment cards, department listings, footer links, sitemap, and chatbot automatically
5. Add an image to `src/images/treatments/` and reference it in the `image` field

---

## 4. Adding a New Doctor

1. Add a record to `src/_data/doctors.json` with `slug`, `name`, `qualifications[]`, `specialization`, `experienceYears`, `department` (slug reference)
2. Set `enabled: true` to publish
3. The doctor appears on `/pages/our-doctors/`, department pages, and service care-team cards automatically

---

## 5. Adding a New Department

1. Add a record to `src/_data/departments.json` with `slug`, `name`, `shortName`, `icon`, `seoTitle`, `metaDescription`, `intro`, `blurb`, `approach[]`, `categories[]`, `doctors[]`, `schemaSpecialty[]`
2. Set `enabled: true` to publish
3. The department page auto-generates at `/pages/seo/services/<slug>/`
4. Services reference the department via their `department` field

---

## 6. Adding a Service-Area SEO Location

1. Add a record to `src/_data/locations.json` with `slug`, `name`, `title`, `description`, `seoTitle`, `seoDescription`
2. **SEO service areas are NOT physical clinic branches.** Do not describe them as places where MILIR has a physical clinic.
3. Set `enabled: false` by default (draft). Enable only after content review.
4. The location page auto-generates at `/pages/seo/location/<slug>/` when enabled
5. Do not automatically publish all locations without reviewing content

---

## 7. Adding a Physical Clinic Branch

1. Add a record to `src/_data/branches.json` with `id`, `enabled`, `slug`, `name`, `address`, `city`, `state`, `pincode`, `latitude`, `longitude`, `phone`, `googleMapLink`, `googleDirectionLink`, `doctors[]`, `departments[]`, `services[]`, `appointmentUrl`
2. **Branches are physical clinic locations, not SEO service areas.** Do not confuse with `locations.json` service areas.
3. Set `enabled: false` by default (draft). Enable only after content and location verification.
4. Connect doctors/departments/services via ID references, not duplication
5. Only publish verified physical branch information
6. Branch pages auto-generate at `/pages/branches/<slug>/` when enabled

---

## 8. Adding Gallery Photographs

1. Add a record to `src/_data/gallery.json` with `title`, `description`, `image`, `imageAlt`, `category`, `displayOrder`
2. Use genuine clinic images only when available and approved
3. Set `enabled: false` by default (placeholders)
4. Do not invent clinic photographs

---

## 9. Adding Testimonials

1. Add a record to `src/_data/testimonials.json` with `name`, `text`, `rating`, `image`, `approved`
2. **Do not fabricate genuine patient testimonials.**
3. Use placeholder text: "PLACEHOLDER — replace with an approved genuine testimonial"
4. Set `enabled: false` and `approved: false` by default
5. Only genuine, approved testimonials may become publicly visible

---

## 10. Image Rules

- Store treatment images in `src/images/treatments/`
- Reference as `images/treatments/<file>.webp` in the `image` field
- Always provide `imageAlt` text
- Provide `imageWidth` and `imageHeight` when known
- Default `imageLoading` to `"lazy"`
- Do not hotlink external URLs (Unsplash, placehold.co)

---

## 11. SEO Rules

- Every service needs `seoTitle` and `metaDescription`
- Use `{name}`, `{phone}`, `{email}`, `{address}`, `{url}` tokens in text via `| tokens: site` filter
- Canonical URLs use `site.url` from `site.json`
- Do not mark service-area locations as physical business locations in structured data
- `aiCrawlers[]` in site.json.seo lists AI crawlers for robots.txt directives

---

## 12. Doctor Profile Rules

- Doctor pages are at `/pages/doctors/<slug>/`, generated from `enabledDoctors` data file
- Doctors must have `enabled: true` to generate a page or appear in listings
- Each doctor page shows: details, department services (enabled only), branch placeholders,
  appointment form
- Add "View profile" link on doctor cards pointing to `/pages/doctors/<slug>/`
- Doctor pages are included in sitemap.xml and llms.txt automatically
- Person + Physician JSON-LD is generated on doctor pages

## 13. Smart Links Rules

- links.json entries must have: `id`, `enabled`, `keyword`, `url`
- Set `enabled: false` to disable a link mapping without deleting it
- Use `nofollow: true` for external links
- Use `priority` for ordering (higher = more important)
- The `smartLink` filter applies to: blog paragraphs, FAQ answers, service content,
  department intro/approach, location description/sections/FAQs
- Keywords are matched case-insensitively, longest first, first occurrence per URL only

## 14. Doctor Detail Fields Rules

- Doctor detail fields are optional: `areasOfExpertise`, `education`, `experience`,
  `awards`, `academicContributions`, `memberships`, `languages`
- Each field renders only when non-empty — no empty headings or placeholders
- **Never invent qualifications, registrations, awards, memberships or achievements.**
  Only real, verified data may be entered
- Placeholder values must be clearly marked (e.g., "PLACEHOLDER — replace with verified
  institution") and must not be published as genuine
- Render order: Profile → Areas of Expertise → Education & Training → Professional
  Experience → Awards & Achievements → Academic & Research Contributions → Professional
  Memberships → Languages Known → Services → Branches → Appointment form
- Doctor JSON-LD includes `knowsLanguage`, `alumniOf`, and `hasCredential` where data exists

## 16. Template Rules

- Use `| published` filter when listing services: `services | published | where: "category", cat.slug`
- Use `| tokens: site` for text containing clinic data placeholders
- Check for null URLs before rendering links (e.g., social media, map links)
- Do not create competing chatbot or appointment systems — extend the existing ones
- All new partials go in `src/_includes/partials/`

---

## 17. Build & Validation Rules

- Always run `npm run build` and `npm run validate` after changes
- Run `node scripts/validate-config.js` to validate JSON data
- Fix all errors before committing
- Warnings are acceptable but should be addressed
- Do not commit `node_modules/`, `_site/`, or temporary files

---

## 18. Git Rules

- Commit on the feature branch `feature/mil-v1-to-v2-modernization`
- Create meaningful commits per logical stage (P-01 through P-16)
- Do not force-push or rewrite published history
- Keep Version 1 (`_reference_version1_oldproject4/`) outside the repository (it is, it's a sibling directory)
- Keep the backup untouched outside the repository
- Never commit credentials, secrets, or `.env` files
