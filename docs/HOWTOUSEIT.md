# HOWTOUSEIT — MILIR Website Administrator Guide

**For non-technical website administrators.**

This guide explains how to manage the MILIR Skin & Dental Care website using JSON files. No programming knowledge is required.

## 📋 Overview

The website content is stored in simple JSON files in the `src/_data/` folder. These are the **content management interface**. Liquid templates control how the content looks — you should not need to edit templates.

**Files you will edit:**
| File | Controls |
|------|----------|
| `src/_data/site.json` | Clinic name, phone, email, address, hours, social media, SEO |
| `src/_data/services.json` | Treatments and services |
| `src/_data/doctors.json` | Doctors and their profiles |
| `src/_data/departments.json` | Departments (Dermatology, Dental Care) |
| `src/_data/locations.json` | Service areas (Kanchipuram, Walajabad, Enathur) |
| `src/_data/testimonials.json` | Patient testimonials |
| `src/_data/gallery.json` | Gallery photos |
| `src/_data/blog.json` | Health guides/blog posts |

**Files you should NOT edit:**
- Templates in `src/_includes/` and `src/pages/` (control layout/design)
- `.eleventy.js` (controls site generation)
- `src/css/` and `src/js/` (control styling and interactivity)

---

## 📝 Before You Start

1. Make a copy of any file before editing it (so you can undo changes).
2. Edit JSON files in a plain text editor (Notepad, TextEdit, VS Code).
3. **Important:** JSON must be valid. Always use double quotes `"` around keys and string values. Never use trailing commas.
4. After editing, run a production build (`npm run build`) to see changes on the website.

---

## 🏥 Editing Clinic Details

**File:** `src/_data/site.json`

### Change Phone Number
Find the `contact` section:
```json
"contact": {
  "phone": "+919361530160",
  "phoneDisplay": "+91 93615 30160",
  ...
}
```
Edit `phone` (raw number) and `phoneDisplay` (how it appears on the site).

### Change Email
Edit the `email` field in the `contact` section.

### Change Address
Edit `address`, `street`, `landmark`, `city`, `state`, `pincode`, `country` in the `contact` section.

### Change Google Maps Link
Edit `googleMapLink` and `googleDirectionLink` in the `contact` section. Leave as `null` if you don't have one.

### Change Social Media Links
Edit the `social` array:
```json
"social": [
  { "name": "Facebook", "url": "https://facebook.com/milirclinic", "icon": "bi-facebook" },
  { "name": "Instagram", "url": null, "icon": "bi-instagram" },
  { "name": "YouTube", "url": null, "icon": "bi-youtube" }
]
```
Set `url` to `null` to hide a social icon.

### Change Clinic Name
Edit `name` and `shortName` at the top of `site.json`.

---

## 💉 Managing Treatments

**File:** `src/_data/services.json`

Each treatment is one record in the array. Example:
```json
{
  "slug": "chemical-peels",
  "name": "Chemical Peels",
  "department": "dermatology-skin-cosmetology",
  "category": "skin-treatments-cosmetology",
  "enabled": true,
  "seoTitle": "Chemical Peels for Skin Renewal",
  "metaDescription": "Learn how chemical peels work...",
  "summary": "Exfoliating peels selected after a skin assessment.",
  "answer": "A chemical peel applies an exfoliating solution...",
  "image": "images/treatments/chemical-peeling.webp",
  "imageAlt": "Chemical Peels at MILIR Skin & Dental Care"
}
```

### Add a New Treatment
1. Copy an existing treatment record
2. Change the `slug` (must be unique, lowercase, hyphens only)
3. Change `name`, `seoTitle`, `metaDescription`, `summary`, `answer`
4. Set `department` to match a department slug from `departments.json`
5. Set `category` to match a category within that department
6. Set `enabled: true` to publish, `enabled: false` to hide
7. Add an image file to `src/images/treatments/` and reference it in `image`

### Enable or Disable a Treatment
Change the `enabled` field:
- `true` = treatment appears on the website (cards, listings, sitemap, chatbot)
- `false` = treatment is hidden everywhere but stays in the data for future use

**When you disable a treatment:** It disappears from treatment cards, department listings, footer links, chatbot recommendations, sitemap, and its page is no longer generated.

**When you re-enable a treatment:** Everything returns automatically on the next build.

---

## 👨‍⚕️ Managing Doctors

**File:** `src/_data/doctors.json`

Each doctor is one record:
```json
{
  "id": "dr-saranya",
  "enabled": true,
  "slug": "dr-saranya",
  "name": "Dr. Saranya",
  "initials": "DS",
  "qualifications": ["MBBS", "DDVL"],
  "specialization": "Dermatologist",
  "experienceYears": 14,
  "department": "dermatology-skin-cosmetology",
  "branchIds": ["branch-kanchipuram-main"],
  "profileImage": null,
  "imageAlt": null,
  "bio": "Dr. Saranya is a dermatologist...",
  "areasOfExpertise": ["Dermatology", "Skin & Cosmetology", "Hair Care"],
  "education": [{"degree": "MBBS", "institution": "PLACEHOLDER", "year": null}],
  "languages": ["English", "Tamil"]
}
```

### Add a New Doctor
1. Copy an existing doctor record
2. Change `id`, `slug` (must be unique)
3. Change `name`, `initials`, `qualifications`, `specialization`, `experienceYears`
4. Set `department` to match a department slug from `departments.json`
5. Set `branchIds` to associate with physical branches (optional)
6. Add optional fields: `areasOfExpertise`, `education`, `experience`, `languages`
   (render only when present; never invent data)
7. Set `enabled: true` to publish
8. A doctor profile page is auto-generated at `/pages/doctors/<slug>/`

### Disable a Doctor
Set `enabled: false`. The doctor is removed from all public pages and their profile
page is no longer generated.

### Associate a Doctor with Multiple Branches
1. Add branch records to `src/_data/branches.json` (each with unique `id` and `slug`)
2. Add the branch `id` values to the doctor's `branchIds[]` array
3. The doctor's profile page will list all enabled branches where they practice

### Optional Doctor Fields (render only when present)
- `areasOfExpertise[]` — list of specialty areas
- `education[]` — degree, institution, year
- `experience[]` — role, organization, period, description
- `awards[]` — title, year, description
- `academicContributions[]` — title, year, description
- `memberships[]` — name, abbreviation, year
- `languages[]` — list of languages spoken

**Important:** Never invent qualifications, awards, or memberships. Use only verified
data. Leave fields empty or use clearly marked placeholders until verified.

### View Doctor Profile
Each doctor card on the homepage has a "View profile" link that opens the doctor's
profile page with their details, services, practice locations, and an appointment form.

---

## 🏥 Managing Physical Clinic Branches

**File:** `src/_data/branches.json`

Physical branches are actual clinic premises with addresses, phone numbers, and
on-site doctors. They are **different** from SEO service-area locations (which
describe areas the clinic serves but have no physical presence).

Each branch is one record:
```json
{
  "id": "branch-kanchipuram-main",
  "enabled": false,
  "slug": "kanchipuram-main",
  "name": "MILIR Kanchipuram Main Clinic",
  "address": "No. 84B, Kamarajar Street",
  "city": "Kanchipuram",
  "state": "Tamilnadu",
  "pincode": "631502",
  "latitude": 12.8333,
  "longitude": 79.7000,
  "phone": "+919361530160",
  "googleMapLink": null,
  "googleDirectionLink": null,
  "doctors": ["dr-saranya"],
  "departments": ["dermatology-skin-cosmetology"],
  "services": ["chemical-peels", "hydrafacial", "root-canal-treatment"],
  "appointmentUrl": "/pages/appointment/",
  "image": null,
  "imageAlt": null,
  "imageWidth": null,
  "imageHeight": null,
  "seoTitle": "MILIR Kanchipuram Main Clinic - Physical Location",
  "seoDescription": "Placeholder branch page. Not yet verified as a physical branch.",
  "canonicalUrl": null,
  "noindex": true,
  "displayOrder": 1,
  "translations": {}
}
```

### Add a New Branch
1. Copy an existing branch record
2. Change `id`, `slug` (must be unique)
3. Change `name`, `address`, `city`, `state`, `pincode`
4. Add `latitude`, `longitude` if coordinates are known
5. Add `phone`, `googleMapLink`, `googleDirectionLink` if available
6. Add `doctors[]` (doctor IDs who practice there), `departments[]`, `services[]`
7. Set `enabled: false` by default — enable only after verifying the branch exists
8. A branch page is auto-generated at `/pages/branches/<slug>/` when enabled

### Disable a Branch
Set `enabled: false`. The branch page is no longer generated and the branch
displays nowhere publicly.

### Associate a Doctor with a Branch
1. Add the branch `id` to the doctor's `branchIds[]` array in `doctors.json`
2. The doctor's profile page will list the branch with address and phone
3. The branch page will list the doctor under "Doctors at this branch"

**Important:** Branches are physical locations. `locations.json` service areas
describe regions the clinic serves but are **not** physical branches. Never mark
a service area as a physical clinic.

---

## 🔗 Managing Smart Links (Keyword → URL)

**File:** `src/_data/links.json`

Smart links turn keywords in content into internal links automatically.

```json
{
  "id": "link-hydrafacial",
  "enabled": true,
  "keyword": "HydraFacial",
  "url": "/pages/hydrafacial/",
  "title": "HydraFacial",
  "nofollow": false,
  "priority": 9
}
```

### Add a New Link Mapping
1. Copy an existing link record
2. Change `id`, `keyword` (must be unique)
3. Change `url` (the page to link to)
4. Set `enabled: true` to activate, `enabled: false` to disable
5. Set `nofollow: true` for external links

### How It Works
When a keyword appears in blog posts, FAQ answers, service descriptions, or location
pages, the first occurrence is automatically turned into a link. Each URL is linked
only once per page. Links are never inserted inside existing links or headings.


---

## 🏥 Managing Departments

**File:** `src/_data/departments.json`

Each department groups services and doctors. Example:
```json
{
  "id": "dept-dermatology-skin-cosmetology",
  "enabled": true,
  "slug": "dermatology-skin-cosmetology",
  "name": "Dermatology, Skin & Cosmetology",
  "shortName": "Dermatology & Skin",
  "icon": "bi-stars",
  "doctors": ["dr-saranya"],
  "categories": [
    { "slug": "skin-treatments-cosmetology", "name": "Skin Treatments & Cosmetology", "icon": "bi-stars" }
  ]
}
```

### Add a New Department
1. Copy an existing department record
2. Change `id`, `slug` (must be unique)
3. Change `name`, `shortName`, `icon`
4. Add doctor slugs to `doctors[]` (must match slugs in doctors.json)
5. Add categories with slugs, names, and icons
6. Set `enabled: true` to publish

### Service Counts (Automatic)
Service counts next to department/category names are computed automatically.
When you enable or disable a treatment, the count updates on the next build —
no manual editing needed.

---

## 📍 Managing Service-Area Locations

**File:** `src/_data/locations.json`

**Important:** Locations are SEO service areas, NOT physical clinic branches. Do not describe them as places where MILIR has a physical clinic.

Each location:
```json
{
  "id": "loc-kanchipuram",
  "enabled": false,
  "name": "Kanchipuram",
  "slug": "kanchipuram",
  "title": "Kanchipuram - Skin & Dental Care | MILIR",
  "description": "Dermatology, skin & cosmetology, oral pathology and dental care services in Kanchipuram, Tamil Nadu.",
  "seoTitle": "Kanchipuram - MILIR Skin & Dental Care",
  "seoDescription": "MILIR Skin & Dental Care serves the Kanchipuram area with dermatology, skin & cosmetology, dental care and oral pathology services.",
  "contentStatus": "draft",
  "noindex": false,
  "appointmentUrl": "/pages/appointment/",
  "_note": "PLACEHOLDER — SEO service area, not a physical clinic branch. Review content before enabling."
}
```

### Add a New Location
1. Copy an existing location record
2. Change `id`, `slug` (must be unique)
3. Change `name`, `title`, `description`, `seoTitle`, `seoDescription`
4. Set `enabled: false` by default (draft)
5. Enable only after reviewing the content

### Location vs. Physical Branch
- **Location (SEO service area):** An area the clinic serves. No physical presence.
- **Physical branch:** An actual clinic location with address, phone, doctors.
  Managed in `src/_data/branches.json` — see "Managing Physical Clinic Branches".

---

## 💬 Managing Testimonials

**File:** `src/_data/testimonials.json`

**Important:** Do not invent patient testimonials. Use placeholder text.

```json
{
  "id": "testimonial-1",
  "enabled": false,
  "approved": false,
  "name": "PLACEHOLDER — replace with an approved genuine testimonial",
  "text": "PLACEHOLDER — replace with an approved genuine testimonial.",
  "rating": null
}
```

### Add a Genuine Testimonial
1. Only add testimonials you have explicit permission to publish
2. Use real patient names, ratings, and text (with permission)
3. Set `enabled: true` and `approved: true`
4. Set `displayOrder` to control display sequence

Placeholder records are disabled by default and will never appear publicly.

---

## 🖼️ Managing Gallery Photos

**File:** `src/_data/gallery.json`

```json
{
  "id": "gallery-1",
  "enabled": false,
  "title": "PLACEHOLDER — replace with an approved genuine clinic photograph",
  "description": "...",
  "image": null,
  "imageAlt": null,
  "category": "clinic",
  "displayOrder": 1
}
```

### Add a Gallery Photo
1. Place the image file in `src/images/` (or a subfolder)
2. Add a record to `gallery.json` with `image` pointing to the file
3. Use genuine clinic photos only
4. Set `enabled: false` by default; enable after approval

---

## 📝 Managing Blog Posts (Health Guides)

**File:** `src/_data/blog.json`

Each blog post:
```json
{
  "slug": "first-dermatology-consultation",
  "title": "What to Expect at a First Dermatology Consultation",
  "date": "2026-12-09",
  "department": "dermatology-skin-cosmetology",
  "metaDescription": "...",
  "answer": "...",
  "image": "",
  "imageAlt": "",
  "imageWidth": null,
  "imageHeight": null,
  "imageLoading": "lazy",
  "enabled": true
}
```

### Add a Blog Post
1. Copy an existing blog record
2. Change `slug` (unique), `title`, `date`, `department`
3. Write the `answer` (quick answer) and `sections[]` (detailed content)
4. Add `image` (path under `src/images/`), `imageAlt`, `imageWidth`, `imageHeight`
   if you have an image; otherwise leave empty
5. Set `enabled: true` to publish

Blog posts appear at `/pages/seo/blog/<slug>/` and on the health guides index page.

### Add a Blog Image
1. Save the image as WebP (recommended) or JPG/PNG
2. Place it in `src/images/`
3. Set the blog post's `image` field to: `images/<filename>.webp`
4. Set `imageAlt` to describe the image

---

## 🎨 Changing Website Colors and Fonts

**File:** `src/_data/site.json`

Theme colors and fonts are controlled through the `branding.colors` object in `site.json`.
These values are used as CSS custom properties throughout the site.

```json
"branding": {
  "colors": {
    "primary": "#0E6A7C",
    "primaryDark": "#0A4A58",
    "accent": "#E4A94F",
    "heading": "#0B3A4A",
    "dark": "#0B2B36",
    "surface": "#F3F9FA",
    "text": "#2F4550",
    "muted": "#5A707C",
    "light": "#5FB4C4"
  }
}
```

### Change a Color
1. Find the color you want to change in `src/_data/site.json` → `branding.colors`
2. Replace the hex value with your new color (e.g., `"primary": "#1A5F7A"`)
3. Run `npm run build` to regenerate the site with the new colors
4. All components using that color token update automatically

### Change Website Colors and Fonts

**File:** `src/_data/site.json`

Theme colors and fonts are controlled through the `branding.colors` object in `site.json`. These values are used as CSS custom properties (`--climate-*`) throughout the site.

```json
"branding": {
  "colors": {
    "primary": "#0E6A7C",
    "primaryDark": "#0A4A58",
    "accent": "#E4A94F",
    "heading": "#0B3A4A",
    "dark": "#0B2B36",
    "surface": "#F3F9FA",
    "text": "#2F4550",
    "muted": "#5A707C",
    "light": "#5FB4C4",
    "success": "#5be2a5",
    "warning": "#F57C00",
    "danger": "#C62828",
    "info": "#1565C0",
    "border": "#DCE8EB",
    "borderSubtle": "#E8EEF1",
    "cardBg": "#FFFFFF",
    "cardShadow": "0 8px 28px rgba(11, 58, 74, 0.08)",
    "navBg": "#0E6A7C",
    "navText": "#FFFFFF",
    "footerBg": "#0B2B36",
    "footerText": "#FFFFFF",
    "buttonPrimaryBg": "#0E6A7C",
    "buttonPrimaryText": "#FFFFFF",
    "buttonPrimaryHover": "#0A4A58",
    "linkColor": "#0E6A7C",
    "linkHover": "#0A4A58",
    "radiusSm": "6px",
    "radiusMd": "12px",
    "radiusLg": "16px",
    "shadowSm": "0 4px 12px rgba(11, 58, 74, 0.06)",
    "shadowMd": "0 8px 28px rgba(11, 58, 74, 0.08)",
    "shadowLg": "0 14px 36px rgba(11, 58, 74, 0.16)",
    "fontHeading": "Poppins, system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    "fontBody": "Poppins, system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    "spacingUnit": "0.25rem",
    "containerMaxWidth": "1200px"
  }
}
```

### Change a Color
1. Find the color you want to change in `src/_data/site.json` → `branding.colors`
2. Replace the hex value with your new color (e.g., `"primary": "#1A5F7A"`)
3. Run `npm run build` to regenerate the site with the new colors
4. All components using that color token update automatically


---


## 🖼️ Adding Treatment Images

1. Save the image as WebP (recommended) or JPG/PNG
2. Place it in `src/images/treatments/`
3. In `services.json`, set the treatment's `image` field to: `images/treatments/<filename>.webp`
4. Set `imageAlt` to describe the image
5. Optionally set `imageWidth` and `imageHeight`

---

## ❓ Writing FAQs

**File:** `src/_data/faq.json` (site-wide) or inside service/department records (`faqs[]` array)

Each FAQ:
```json
{ "q": "Question text?", "a": "Answer text." }
```

Use `{name}` in answers to auto-insert the clinic name.

---

## 🔍 Changing SEO Titles and Descriptions

Each service, department, doctor, and location has `seoTitle` and `metaDescription` (or `seoDescription`) fields. Edit these to control how pages appear in search results.

Global SEO settings are in `site.json` → `seo` section.

---

## 🏗️ Running a Production Build

After editing JSON files:

```bash
npm run build
```

This regenerates the `_site/` folder with all changes.

### Validate the Site
```bash
npm run validate
```

This checks for broken links, missing tags, sitemap errors, and other issues.

---

## 📄 Which Template Controls What

| Website Section | Template File |
|-----------------|---------------|
| Home page | `src/index.liquid` + partials in `src/_includes/partials/` |
| Treatment pages | `src/pages/service-detail.liquid` |
| Department pages | `src/pages/seo/services.liquid` |
| Location pages | `src/pages/seo/locations.liquid` |
| Blog pages | `src/pages/seo/blog.liquid` |
| Doctors page | `src/pages/our-doctors.liquid` |
| Appointment page | `src/pages/appointment.liquid` |
| Header/navigation | `src/_includes/partials/navbar.liquid` |
| Footer | `src/_includes/partials/footer.liquid` |
| Chatbot | `src/_includes/partials/chatbot.liquid` + `src/js/chatbot.js` |
| Appointment form | `src/_includes/partials/contactus-form-cfworker.liquid` + `src/js/appointment-form.js` |
| Page `<head>` / SEO meta | `src/_includes/partials/head.liquid` |
| Structured data (JSON-LD) | `src/_includes/partials/schema.liquid` |

---

## ⚠️ Important Reminders

1. **Always back up before editing.** Copy the file first.
2. **JSON must be valid.** Use double quotes, no trailing commas.
3. **`enabled: false` hides content everywhere** — cards, listings, pages, sitemap, chatbot.
4. **Locations are service areas, not branches.** Don't claim physical presence.
5. **No fake testimonials.** Only publish genuine, approved reviews.
6. **Run `npm run build` and `npm run validate`** after making changes.
7. **Ask a developer** before editing template files or `.eleventy.js`.
