# PRODUCTION_READINESS.md — MILIR V2 Production Readiness Audit

This document lists every value currently `null`, `empty`, or `placeholder` that **must be set before going live**, grouped by data file. Real values must be supplied by the clinic — this document identifies what is missing, not what the values should be.

## src/_data/site.json

| Field | Current Value | Required Before Production | Priority |
|-------|--------------|---------------------------|----------|
| `url` | `https://milirclinic.com` | Confirm production domain | High |
| `year` | `null` | Copyright year (e.g., 2026) | Medium |
| `gstn` | `null` | GSTN number or "Not applicable" | Low |
| `contact.phone` | `+919361530160` | Verify correct | High |
| `contact.email` | `saranyac56@gmail.com` | Verify correct | High |
| `contact.address` | `No. 84B, Kamarajar Street, ...` | Verify correct | High |
| `contact.city` | `null` | City name | High |
| `contact.state` | `null` | State name | High |
| `contact.pincode` | `null` | Pincode | High |
| `contact.country` | `null` | Country name | High |
| `contact.googleMapLink` | `null` | Google Maps embed/link URL | Medium |
| `contact.googleDirectionLink` | `null` | Google Directions URL | Medium |
| `contact.latitude` | `null` | Latitude coordinate | Medium |
| `contact.longitude` | `null` | Longitude coordinate | Medium |
| `branding.ogImage` | `images/brand/milir-og-image.png` | Verify file exists | High |
| `social[].url` (Facebook, Instagram, YouTube) | `null` | Social media URLs or remove entries | Low |
| `integrations.gtagId` | `null` | Google Analytics ID (if analytics needed) | Low |
| `integrations.recaptchaSiteKey` | `null` | reCAPTCHA v3 site key (if form protection needed) | High |
| `integrations.formSiteId` | `null` | Form site ID | High |
| `legal.lastUpdated` | `9 December 2026` | Update to current date | Low |

## src/_data/services.json

| Item | Status | Required Before Production |
|------|--------|---------------------------|
| All 33 records | `image` fields populated | Verify all referenced images exist in `src/images/treatments/` |
| All 33 records | `imageAlt` populated | Verify alt text is meaningful |
| All 33 records | `enabled: true` | Confirm all treatments should be public |

## src/_data/doctors.json

| Item | Status | Required Before Production |
|------|--------|---------------------------|
| `areasOfExpertise` | Placeholder values | Replace with verified expertise |
| `education` | Placeholder institutions | Replace with verified institutions |
| `experience` | Placeholder organization | Replace with verified organization |
| `awards`, `academicContributions`, `memberships` | Empty arrays | Add verified data or leave empty |
| `languages` | Placeholder values | Verify language list |

## src/_data/locations.json

| Item | Status | Required Before Production |
|------|--------|---------------------------|
| All 3 records | `contentStatus: "published"` | Confirm content is reviewed |
| All 3 records | Unique, non-duplicate content | Verify no thin/doorway content |
| All 3 records | `relatedServices[]` | Verify service slugs exist |

## src/_data/branches.json

| Item | Status | Required Before Production |
|------|--------|---------------------------|
| All 3 records | `enabled: false` | Enable only after physical branch verification |
| All 3 records | `noindex: true` | Set to `false` only when branch is public |
| All 3 records | Placeholder addresses/phones | Replace with verified data |
| All branch `doctors[]` | References existing doctors | Verify doctor-branch assignments |

## src/_data/testimonials.json

| Item | Status | Required Before Production |
|------|--------|---------------------------|
| All 3 records | `enabled: false`, `approved: false` | Enable only with genuine, approved testimonials |
| All 3 records | Placeholder names/text | Replace with genuine patient testimonials |

## src/_data/gallery.json

| Item | Status | Required Before Production |
|------|--------|---------------------------|
| All 3 records | `enabled: false` | Enable only with genuine photos |
| All 3 records | `image: null` | Add genuine clinic photos |

## src/_data/blog.json

| Item | Status | Required Before Production |
|------|--------|---------------------------|
| All 4 records | `image: ""`, `imageAlt: ""` | Add blog images or leave empty |
| All 4 records | `enabled: true` | Confirm all blogs should be public |

## Build & Deploy

| Item | Status | Required Before Production |
|------|--------|---------------------------|
| `npm run build` | Passes (60 files) | Must pass before deploy |
| `npm run validate` | Passes (0 errors) | Must pass before deploy |
| `node scripts/validate-config.js` | Passes (0 errors) | Must pass before deploy |
| Sitemap | 60 URLs | Verify all expected pages included |
| `llms.txt` | MILIR content | Verify accuracy |
| `robots.txt` | Verify exists | Check for disallow rules |

## Content Warnings

- **No placeholder testimonials may be published.** All 3 testimonial records are `enabled: false` and `approved: false`.
- **No placeholder gallery photos may be published.** All 3 gallery records are `enabled: false`.
- **No placeholder branches may be published.** All 3 branch records are `enabled: false` and `noindex: true`.
- **Service-area locations are NOT physical branches.** Never describe `locations.json` entries as clinic branches.
