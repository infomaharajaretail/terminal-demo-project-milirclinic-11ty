# DEVELOPMENT RULES
## Mandatory Rules for All Future Development

Project: MILIR Skin & Dental Care
Project directory: terminal-demo-project/project4

---

# RULE 1 — READ DOCUMENTATION FIRST

Before performing any project work, read the complete contents of:

1. `DEVELOPER_NOTES.md`
2. `DEVELOPMENT_RULES.md`

Understand the existing architecture and project conventions.

Do not start editing files before reading both documents.

Do not assume previous conversations or incomplete AI-generated summaries represent the current project state.

The actual project files are the source of truth.

---

# RULE 2 — INSPECT BEFORE MODIFYING

Before editing, creating, deleting or moving any project file:

1. Inspect the current project directory.
2. Inspect relevant source files.
3. Inspect existing configurations.
4. Understand existing dependencies.
5. Understand existing URL structures.
6. Identify the files affected by the requested task.
7. Check whether previous work is already completed.

Never blindly replace an existing implementation.

Do not repeat completed migration work.

This project has an existing partially completed data-driven treatment migration.

Treat future requests as modifications to the existing implementation unless a complete rewrite is explicitly requested.

---

# RULE 3 — NEVER MODIFY services.json

This rule is extremely important.

Never modify:

`src/_data/services.json`

Do not:

- Replace it.
- Delete it.
- Rename it.
- Move it.
- Merge it into another JSON file.
- Change its existing structure.
- Repurpose it for treatment detail pages.

It is used by the existing SEO/service landing page.

Preserve:

`src/pages/seo/services.liquid`

Its functionality must remain intact.

The treatment system must use:

`src/_data/autopagecreateservices.json`

These two data systems must remain separate.

---

# RULE 4 — ONE MASTER TREATMENT DATA SOURCE

The master treatment file is:

`src/_data/autopagecreateservices.json`

All treatment detail page content and treatment listing data should originate from this file.

Do not introduce a second treatment database.

Do not create duplicate JSON files containing the same treatment content.

Do not hardcode individual treatment content inside reusable templates.

Use Liquid and Eleventy to render the JSON data.

---

# RULE 5 — DO NOT CREATE INDIVIDUAL TREATMENT TEMPLATES

Do not create one Liquid file for every treatment.

The architecture must use:

- One master treatment JSON.
- One automatic pagination template.
- One reusable treatment layout.
- Shared listing partials.

New treatments must be created by adding JSON records.

Expected automatic URL structure:

`/pages/{slug}/`

Expected output:

`_site/pages/{slug}/index.html`

Preserve existing public treatment URLs.

---

# RULE 6 — ENABLE/DISABLE MUST WORK EVERYWHERE

The `enabled` field must control the entire publication lifecycle.

When:

```json
"enabled": true
```

The treatment must:

- Generate its HTML page.
- Appear in treatment listing cards.
- Appear in sitemap.xml.
- Appear in llms.txt when treatment URLs are listed there.

When:

```json
"enabled": false
```

The treatment must:

- Not generate its HTML page.
- Not appear in treatment listing cards.
- Not appear in sitemap.xml.
- Not appear in llms.txt.

Use one consistent eligibility rule across the project.

Do not implement different enable/disable logic independently in multiple places if a shared collection can be used.

Validate:

- Missing titles.
- Missing slugs.
- Invalid slugs.
- Duplicate slugs.
- Invalid records.

Do not silently publish invalid records.

Avoid breaking the entire build because of a minor optional field being absent.

Report validation errors clearly.

---

# RULE 7 — PRESERVE MEDICAL CONTENT

Never invent medical information.

Never fabricate:

- Medical benefits.
- Treatment outcomes.
- Success rates.
- Guarantees.
- Clinical claims.
- Doctor qualifications.
- Medical credentials.
- Treatment safety claims.
- Recovery timelines.

Preserve the original treatment content.

Preserve treatment-specific descriptions.

Preserve medical disclaimers.

Do not replace different treatments with identical generic descriptions.

Do not remove content simply to make the JSON shorter.

If content is missing, leave it missing or report it for manual review.

Do not automatically generate medical FAQs.

---

# RULE 8 — PRESERVE EXISTING DESIGN

The frontend uses:

- Eleventy.
- Liquid.
- Bootstrap 5.2.3.
- Existing website CSS.
- Existing website JavaScript.

Do not introduce a new frontend framework.

Do not introduce Tailwind CSS.

Do not redesign the website unnecessarily.

Preserve existing:

- Header.
- Navigation.
- Footer.
- Breadcrumbs.
- Treatment hero sections.
- Appointment buttons.
- CSS classes.
- Responsive behaviour.
- Existing JS functionality.
- Existing layouts.

Use existing components and classes wherever possible.

---

# RULE 9 — LIQUID TEMPLATE SAFETY

Use Liquid syntax compatible with the installed Eleventy version.

Before using a filter, tag or advanced Liquid expression:

1. Check whether the existing Liquid engine supports it.
2. Inspect existing templates for established syntax.
3. Avoid unsupported expressions.
4. Test the actual build.

Do not assume Liquid syntax from another framework or template engine is supported.

Do not put unsupported JavaScript expressions inside Liquid templates.

Use Eleventy configuration for data preparation and validation where appropriate.

---

# RULE 10 — IMAGE SAFETY

Treatment image paths must be controlled by JSON.

Never randomly substitute treatment images.

Before changing image paths:

1. Check whether the original image exists.
2. Preserve valid existing paths.
3. Check whether the image is treatment-specific.
4. Preserve known width and height values.
5. Preserve meaningful alt text.

Support missing images without breaking the page layout.

Use appropriate loading and decoding attributes.

Do not make every image eager-loaded.

Use eager loading only where justified.

---

# RULE 11 — SEO MUST REMAIN INTACT

Preserve existing SEO functionality.

Treatment pages must support:

- SEO title.
- Meta description.
- Canonical URL.
- Open Graph metadata.
- Correct H1.
- Semantic H2 headings.
- Breadcrumbs.
- Appropriate structured data.
- Sitemap inclusion.

Do not introduce duplicate canonical URLs.

Do not change unrelated page metadata.

Do not invent structured data.

Preserve the existing SEO landing page system.

After modifications, verify actual generated HTML rather than checking Liquid source code alone.

---

# RULE 12 — SITEMAP MUST BE FIXED AT ITS SOURCE

This is a critical project requirement.

Treatment HTML pages have previously generated successfully while their URLs were missing from sitemap.xml.

Whenever working on sitemap functionality:

Inspect the actual source responsible for sitemap generation.

Relevant files may include:

- `src/sitemap.xml.liquid`
- `.eleventy.js`
- Sitemap-related collections.
- Other existing sitemap templates.

Determine whether the sitemap is static or dynamically generated.

Determine how Eleventy discovers generated pagination pages and collections.

Fix the underlying implementation.

Requirements:

- Every enabled treatment URL appears.
- Disabled treatment URLs do not appear.
- No duplicate URLs.
- Existing non-treatment URLs remain.
- Canonical/public URLs are correct.
- URLs update automatically during builds.

Do not manually append treatment URLs to a generated sitemap.

Do not create a second sitemap.

Do not replace existing sitemap functionality with a hardcoded list.

---

# RULE 13 — LLMS.TXT MUST BE FIXED AT ITS SOURCE

Inspect:

`src/llms.txt`

and any associated Eleventy configuration or generation template.

If treatment URLs are included in llms.txt:

- Include enabled treatments.
- Exclude disabled treatments.
- Preserve existing website information.
- Avoid duplicate URLs.
- Update automatically on every build.

Do not manually append URLs.

Do not overwrite the existing file with generic AI-generated website descriptions.

Fix the actual source responsible for generating llms.txt.

---

# RULE 14 — TRANSLATION SUPPORT

Prepare the treatment JSON for English and Tamil.

Preferred structure:

```json
"translations": {
  "en": {},
  "ta": {}
}
```

Rules:

- Do not automatically translate content.
- Do not overwrite existing English content.
- Do not break existing English URLs.
- Do not introduce multilingual routing without approval.
- Preserve original English output.

Future multilingual support should be possible without restructuring the entire treatment database.

---

# RULE 15 — ARCHIVE PROTECTION

The original treatment Liquid files were archived in:

`archive/treatment-pages/`

Never delete this archive.

Never move it into the Eleventy input directory.

Do not restore archived files into the build accidentally.

Do not recreate individual treatment templates.

Before moving or deleting files, confirm that they are genuinely old treatment detail pages.

Never delete unrelated pages such as:

- Appointment.
- Doctors.
- Gallery.
- Privacy policy.
- Terms.
- Chatbot.
- Other website pages.

---

# RULE 16 — NO UNNECESSARY DEPENDENCIES

Do not install npm packages unless absolutely necessary.

Do not introduce:

- A database.
- A CMS.
- External APIs.
- React.
- Vue.
- Angular.
- Tailwind.
- Client-side page generation.

Prefer existing Eleventy and Liquid functionality.

If a new dependency is genuinely required, explain why before installing it.

---

# RULE 17 — DO NOT OVERWRITE COMPLETED WORK

This project has experienced interrupted AI sessions due to API rate limits.

Therefore:

- Inspect the current state before resuming.
- Identify completed work.
- Identify incomplete work.
- Continue from the current state.
- Do not restart the migration.
- Do not repeat successful changes.
- Do not overwrite working templates.
- Do not recreate existing JSON records.
- Do not discard previous changes.

If a task is interrupted, the next session must continue from the actual files on disk.

Never assume the last AI response accurately describes the current project state.

---

# RULE 18 — BUILD BEFORE CLAIMING SUCCESS

Use the actual commands from package.json.

Typical commands:

```powershell
npm run build
```

or:

```powershell
npm start
```

Do not assume the scripts are identical.

Check package.json first.

When a build fails:

1. Read the complete error output.
2. Identify the actual cause.
3. Fix only relevant problems.
4. Run the build again.
5. Verify the generated output.

Do not report success based only on a partial build log.

Do not claim a feature works because its source code looks correct.

Test the actual generated files.

---

# RULE 19 — CLEAN BUILD AND STALE OUTPUT

Eleventy may leave stale output files in `_site`.

When testing whether a disabled treatment disappears:

1. Preserve the original JSON.
2. Temporarily disable the treatment.
3. Remove `_site` only if safe.
4. Run a clean build.
5. Check the generated page.
6. Check treatment cards.
7. Check sitemap.xml.
8. Check llms.txt.
9. Restore the original JSON value.
10. Run another clean build.

Never leave temporary test modifications in production data.

Never delete `_site` without confirming that it is a generated output directory and that it contains no unique source files.

---

# RULE 20 — VERIFY ALL RELATED OUTPUTS

When modifying treatment data or generation logic, verify all relevant outputs together.

| Feature | Expected result |
|---|---|
| Treatment JSON | Valid JSON |
| Enabled treatment | Page generated |
| Disabled treatment | Page not generated |
| Treatment cards | Enabled only |
| Sitemap | Enabled treatment URLs |
| llms.txt | Enabled treatment URLs where applicable |
| SEO title | Correct |
| Meta description | Correct |
| Canonical | Correct |
| Breadcrumbs | Correct |
| Hero image | Correct or safely omitted |
| FAQs | Correct when available |
| Related services | Correct when available |
| Appointment button | Correct URL |
| Existing SEO page | Still functional |
| Non-treatment pages | Still functional |

Compare counts:

- Total JSON records.
- Enabled records.
- Disabled records.
- Enabled valid records.
- Generated treatment pages.
- Sitemap treatment URLs.

Investigate any mismatch.

---

# RULE 21 — DOCUMENTATION MUST BE MAINTAINED

Whenever a significant architectural change is approved:

Update `DEVELOPER_NOTES.md`.

Whenever a new permanent development restriction or workflow is introduced:

Update `DEVELOPMENT_RULES.md`.

Do not overwrite useful existing documentation.

Do not remove previous important decisions without a clear reason.

Keep documentation consistent with the actual project implementation.

Do not claim that a feature is implemented in the documentation until it has been verified.

---

# RULE 22 — REPORT ACTUAL RESULTS

At the end of every implementation task, provide a concise report.

Include:

1. What was completed.
2. Files created.
3. Files modified.
4. Files archived or removed, if any.
5. Build result.
6. Number of enabled treatments.
7. Number of disabled treatments.
8. Number of generated treatment pages.
9. Sitemap verification.
10. llms.txt verification.
11. Missing images.
12. Remaining issues.

Clearly distinguish:

- Implemented.
- Build-tested.
- Functionally verified.
- Not tested.
- Requires manual review.

Never claim success without actual verification.

---

# RULE 23 — KEEP CHANGES FOCUSED

Do not perform unrelated refactoring.

Do not rename files unnecessarily.

Do not change public URLs unnecessarily.

Do not redesign the website.

Do not replace working code simply because another implementation is preferred.

Make the smallest safe change that solves the requested problem.

Preserve existing behaviour unless the user explicitly asks to change it.

---

# RULE 24 — FUTURE CLAUDE SESSION WORKFLOW

For every new Claude session:

1. Read both project documentation files.
2. Inspect the actual project.
3. Check the current Git status if Git is available.
4. Identify completed and incomplete work.
5. Read the relevant source files.
6. Make focused changes.
7. Build the website.
8. Verify actual generated output.
9. Update documentation if necessary.
10. Report actual results.

If the user says "continue", continue from the current project state.

Do not restart completed work.

If the user requests implementation, modify the actual project rather than providing only instructions or code snippets.

The project files are the final source of truth.

---

# FINAL PROJECT PRINCIPLE

The long-term objective is to maintain the MILIR Skin & Dental Care website efficiently.

All treatment detail pages, treatment cards and associated treatment content should be centrally managed through:

`src/_data/autopagecreateservices.json`

Existing SEO functionality, non-treatment pages, website styling, URLs and archived source files must remain protected.

Every change must be safe, focused, tested and documented.
