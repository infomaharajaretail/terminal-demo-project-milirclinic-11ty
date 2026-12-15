# DEVELOPER NOTES
## MILIR Skin & Dental Care Website

Last updated: December 2026

---

# 1. PROJECT OVERVIEW

This project is the website for MILIR Skin & Dental Care.

Project directory:

`terminal-demo-project/project4`

The website is built using:

- Eleventy (11ty) for static site generation.
- Liquid for templating.
- Bootstrap 5.2.3 for frontend styling.
- JSON files for centralized website data.
- HTML, CSS and JavaScript for the frontend.

The website is intended to remain a lightweight static website.

The project must not unnecessarily introduce:
- React
- Vue
- Angular
- Tailwind CSS
- Alpine.js
- Databases
- CMS platforms
- External APIs
- Unnecessary npm dependencies

All treatment pages should be generated at build time.

---

# 2. CORE ARCHITECTURAL OBJECTIVE

The clinic originally maintained approximately 37 individual treatment/service Liquid pages.

Examples:

- botox
- chemical-peels
- hydrafacial
- microneedling
- laser-hair-reduction
- dermal-fillers
- prp-gfc-treatment
- root-canal-treatment
- veneers
- teeth-jewellery

The project is being converted into a centralized data-driven architecture.

The main objective:

ONE MASTER JSON FILE + ONE REUSABLE LIQUID TEMPLATE = ALL TREATMENT DETAIL PAGES.

The master treatment data file is:

`src/_data/autopagecreateservices.json`

This file is the source of truth for:

1. Treatment detail page generation.
2. Treatment listing cards.
3. Treatment enable/disable functionality.
4. Treatment sitemap URLs.
5. Treatment-related metadata.
6. Future English/Tamil content.

Treatment pages must be generated automatically during the Eleventy build.

---

# 3. IMPORTANT JSON FILE SEPARATION

There are two different JSON files with different responsibilities.

## 3.1 Master treatment JSON

File:

`src/_data/autopagecreateservices.json`

Purpose:

- Treatment detail page content.
- Treatment URLs.
- Treatment images.
- Treatment descriptions.
- Treatment sections.
- FAQs.
- Related treatments.
- Appointment links.
- Enable/disable functionality.
- Future translations.

This is the primary data source for treatment detail pages.

## 3.2 Existing SEO services JSON

File:

`src/_data/services.json`

Purpose:

Existing SEO/service landing page functionality.

Related template:

`src/pages/seo/services.liquid`

IMPORTANT:

Never overwrite, replace, rename, delete or repurpose `services.json`.

Do not migrate its content into `autopagecreateservices.json`.

The two JSON files must remain independent.

The existing SEO landing page must continue working.

---

# 4. CURRENT TREATMENT GENERATION ARCHITECTURE

The intended architecture uses Eleventy pagination.

The automatic treatment pagination template is:

`src/pages/treatments.liquid`

The reusable treatment layout is:

`src/_includes/layouts/treatmentpages.liquid`

The treatment listing partial is:

`src/_includes/partials/alltreatments.liquid`

The master data file is:

`src/_data/autopagecreateservices.json`

Expected generated URLs:

- `/pages/botox/`
- `/pages/hydrafacial/`
- `/pages/microneedling/`
- `/pages/chemical-peels/`
- `/pages/laser-hair-reduction/`

Expected output structure:

`_site/pages/{slug}/index.html`

Each eligible treatment record should generate exactly one treatment detail page.

Do not create individual Liquid files for new treatments.

---

# 5. MASTER JSON DATA STRUCTURE

The master JSON should support the following fields:

- id
- enabled
- slug
- title
- seoTitle
- seoDescription
- canonicalUrl
- image
- imageAlt
- imageWidth
- imageHeight
- imageLoading
- category
- specialty
- shortDescription
- introduction
- sections
- faqs
- relatedServices
- appointmentUrl
- breadcrumbTitle
- translations

Example structure:

```json
[
  {
    "id": "botox",
    "enabled": true,
    "slug": "botox",
    "title": "Botox",
    "seoTitle": "Botox | MILIR Skin & Dental Care",
    "seoDescription": "Existing treatment-specific SEO description.",
    "canonicalUrl": "",
    "image": "/images/small-images/botox.webp",
    "imageAlt": "Botox treatment",
    "imageWidth": 900,
    "imageHeight": 500,
    "imageLoading": "lazy",
    "category": "Skin Treatments",
    "specialty": "Dermatology",
    "shortDescription": "Existing short description.",
    "introduction": "Existing treatment introduction.",
    "sections": [
      {
        "heading": "Treatment Information",
        "type": "paragraph",
        "content": "Existing treatment-specific content."
      },
      {
        "heading": "What to expect",
        "type": "list",
        "items": [
          "Existing treatment-specific information."
        ]
      }
    ],
    "faqs": [],
    "relatedServices": [],
    "appointmentUrl": "/pages/appointment/",
    "breadcrumbTitle": "Botox",
    "translations": {
      "en": {},
      "ta": {}
    }
  }
]
```

The example is structural only.

Never replace existing treatment content with the example text.

Actual content must be preserved from the original treatment pages.

---

# 6. ENABLE/DISABLE SYSTEM

The `enabled` field controls whether a treatment is published.

Example:

```json
{
  "id": "botox",
  "enabled": true
}
```

When enabled is true:

- Generate the treatment HTML page.
- Display its treatment card.
- Include its URL in sitemap.xml.
- Include it in relevant treatment collections.

When enabled is false:

- Do not generate its treatment HTML page.
- Do not display its treatment card.
- Do not include its URL in sitemap.xml.

The treatment must disappear from all three after a clean build.

IMPORTANT:

Eleventy may leave stale files in `_site` after a record is disabled.

Therefore, testing disable functionality must include a clean build where the output directory is safely removed before rebuilding.

The original JSON value must always be restored after temporary tests.

Do not leave a production treatment accidentally disabled.

---

# 7. TREATMENT CONTENT RENDERING

The reusable treatment layout must support:

- Paragraph sections.
- Bullet lists.
- Optional content sections.
- Treatment-specific headings.
- FAQs.
- Related treatment links.
- Optional treatment images.
- Short descriptions.
- Introductions.
- Appointment buttons.

Different treatments may have different numbers of sections.

Do not assume every treatment has identical content.

Preserve existing medical disclaimers.

Never invent:

- Medical claims.
- Treatment benefits.
- Success rates.
- Guaranteed outcomes.
- Doctor qualifications.
- Treatment results.
- Clinical evidence.

Do not remove important treatment-specific details.

---

# 8. IMAGE MANAGEMENT

All treatment image paths should be controlled through:

`autopagecreateservices.json`

Example:

```json
"image": "/images/small-images/botox.webp"
```

The Liquid template must read the JSON image path dynamically.

Support:

- Missing images.
- Image alt text.
- Image width.
- Image height.
- Loading strategy.
- Decoding attributes.

Preserve existing valid image paths.

Do not randomly substitute images.

Do not break existing asset paths.

Use eager loading only when appropriate for above-the-fold images.

---

# 9. TREATMENT LISTING

Main partial:

`src/_includes/partials/alltreatments.liquid`

Treatment cards should use:

`autopagecreateservices.json`

Each card should support:

- Treatment title.
- Treatment image.
- Short description.
- Generated treatment URL.
- Category when available.

Only enabled treatments should appear.

If other homepage treatment listing partials exist, inspect them before modifying.

Do not unnecessarily redesign existing cards or CSS.

Preserve Bootstrap 5.2.3 styling.

---

# 10. SITEMAP ARCHITECTURE

The sitemap must dynamically include all published treatment URLs.

The relevant sitemap file currently discussed is:

`src/sitemap.xml.liquid`

The project may also contain sitemap-related configuration in:

`.eleventy.js`

The sitemap must be investigated at its actual source.

Requirements:

- Include all enabled treatment URLs.
- Exclude disabled treatment URLs.
- Avoid duplicate URLs.
- Preserve existing non-treatment sitemap entries.
- Use correct canonical/public URLs.
- Update automatically during every Eleventy build.

Do not manually append treatment URLs to a generated sitemap.

Do not create a second conflicting sitemap.

Investigate whether the sitemap uses:
- `collections.all`
- A custom Eleventy collection.
- Static URL lists.
- Pagination.
- Other generated data.

Ensure sitemap generation is compatible with the installed Eleventy version and Liquid engine.

A sitemap that works only when manually edited is not acceptable.

---

# 11. LLMS.TXT ARCHITECTURE

The project may include:

`src/llms.txt`

This file must be inspected before modification.

If it lists treatment pages, treatment URLs should be generated dynamically from the same enabled treatment source.

Requirements:

- Include enabled treatment pages.
- Exclude disabled treatment pages.
- Preserve existing website information.
- Avoid duplicate URLs.
- Preserve the existing llms.txt structure and purpose.
- Update automatically during builds.

Do not manually append treatment URLs.

Do not replace the entire file with an unrelated generic description.

Fix the actual source responsible for generating llms.txt.

---

# 12. SEO ARCHITECTURE

Preserve the existing SEO implementation.

Treatment pages should support:

- Individual SEO title.
- Individual meta description.
- Canonical URL.
- Open Graph title.
- Open Graph description.
- Open Graph URL.
- Correct H1.
- Semantic H2 headings.
- Breadcrumb navigation.
- Existing structured data where appropriate.
- Sitemap inclusion.

Relevant files may include:

- `src/_includes/partials/head.liquid`
- `src/_includes/layouts/treatmentpages.liquid`
- `src/sitemap.xml.liquid`
- `.eleventy.js`

Do not introduce duplicate canonical URLs.

Do not invent structured data or medical claims.

The existing SEO landing page using `services.json` must remain functional.

---

# 13. FUTURE ENGLISH/TAMIL SUPPORT

The treatment JSON should be prepared for future multilingual content.

Preferred structure:

```json
"translations": {
  "en": {},
  "ta": {}
}
```

Existing English content must continue working exactly as before.

Do not automatically translate content.

Do not implement a full multilingual routing system unless specifically requested.

Future translation support should be designed so individual fields can eventually support English and Tamil versions of:

- Title.
- SEO title.
- SEO description.
- Introduction.
- Short description.
- Sections.
- FAQs.
- Image alt text.

Do not break existing URLs during future multilingual development.

---

# 14. ARCHIVED ORIGINAL TREATMENT FILES

Original individual treatment Liquid files were archived during migration.

Archive location:

`archive/treatment-pages/`

The previous migration reported that 33 original treatment files were archived.

These archived files must remain outside the Eleventy input directory.

Do not delete the archive.

Do not restore old individual treatment files into `src/pages/` without a specific reason.

The automatic treatment template should be responsible for generated treatment pages.

Non-treatment pages must remain untouched.

---

# 15. NON-TREATMENT PAGES

The following pages must remain functional:

- Appointment.
- Doctors.
- Gallery.
- Privacy policy.
- Terms and conditions.
- Chatbot.
- Other existing website pages.

Do not accidentally archive or remove these pages.

Before moving or deleting any file, determine whether it is a treatment detail page or a separate website page.

---

# 16. PROJECT CONFIGURATION

Important files:

- `.eleventy.js`
- `package.json`
- `src/_data/site.json`
- `src/_data/services.json`
- `src/_data/autopagecreateservices.json`
- `src/pages/treatments.liquid`
- `src/_includes/layouts/treatmentpages.liquid`
- `src/_includes/partials/alltreatments.liquid`
- `src/_includes/partials/head.liquid`
- `src/sitemap.xml.liquid`
- `src/llms.txt`

Always inspect the actual project configuration.

Do not assume the Eleventy version or Liquid syntax.

Use the existing npm scripts.

---

# 17. BUILD AND VERIFICATION

The normal project commands are defined in:

`package.json`

The project has been tested using:

```powershell
npm start
```

and:

```powershell
npm run build
```

Use the actual existing scripts.

A successful local server display does not by itself prove that the build is correct.

After modifications, verify:

1. Eleventy build completes successfully.
2. Enabled treatment count.
3. Generated treatment HTML count.
4. Disabled treatment exclusion.
5. Treatment listing contents.
6. Sitemap URLs.
7. llms.txt URLs.
8. Duplicate URLs.
9. Canonical URLs.
10. SEO metadata.
11. Image paths.
12. FAQs.
13. Related treatments.
14. Breadcrumbs.
15. Appointment links.
16. Existing non-treatment pages.
17. Existing SEO landing page.
18. Existing services.json functionality.

Compare the number of enabled valid treatment records with generated HTML pages.

Do not claim success unless actual commands and checks confirm it.

---

# 18. FUTURE TREATMENT MANAGEMENT

Adding a new treatment should require editing only:

`src/_data/autopagecreateservices.json`

A new treatment should not require creating another Liquid file.

To add a treatment:

1. Add a new JSON record.
2. Give it a unique id.
3. Set enabled to true.
4. Add a unique valid slug.
5. Add the title.
6. Add treatment-specific content.
7. Add the SEO title and description.
8. Add an image path if available.
9. Add image alt text.
10. Add FAQs and related treatments if applicable.
11. Set its appointment URL.
12. Add translation placeholders if needed.

Then run the Eleventy build.

The page, treatment card, sitemap URL and llms.txt entry should update automatically if their respective dynamic integrations are implemented correctly.

To disable a treatment:

Change:

```json
"enabled": true
```

to:

```json
"enabled": false
```

Then perform a clean build when verifying that the generated page has disappeared.

To change a treatment URL, edit its slug carefully and verify all internal links, canonical URLs and generated sitemap entries.

---

# 19. IMPORTANT DEVELOPMENT PHILOSOPHY

This is an existing website, not a new project.

Preserve existing functionality.

Prefer focused changes.

Inspect before editing.

Keep treatment content centralized.

Keep the existing SEO services system separate.

Keep the design consistent.

Use static generation rather than client-side page generation.

Do not invent medical content.

Do not report unverified results.

The long-term goal is to manage all clinic treatment detail pages and their listings from one JSON file while preserving the rest of the website.
