/**
 * One-time data migration: merge useful V1 treatment fields into V2 services.json.
 *
 * V2 services.json remains the ONLY treatment/service database (per P-01).
 * V1 fields are imported where they add non-redundant, useful information:
 *   id, enabled, specialty, image / imageAlt / imageWidth / imageHeight / imageLoading
 *
 * Slug reconciliation: V1 prp-gfc-treatment -> V2 prp-gfc-hair-treatment.
 * All 33 V2 services are enabled: true (preserves V2's current published state;
 * V1's botox was disabled but V2 publishes it, so no URL is removed).
 *
 * Local V1 WebP images are copied to src/images/treatments/ and referenced.
 * External (Unsplash/placehold.co) V1 image URLs are NOT hotlinked.
 *
 * Run: node scripts/migrate-services.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const V1_FILE = path.join(ROOT, "_reference_version1_oldproject4", "src", "_data", "autopagecreateservices.json");
const V2_FILE = path.join(ROOT, "src", "_data", "services.json");
const IMG_DEST_DIR = path.join(ROOT, "src", "images", "treatments");

const v1 = JSON.parse(fs.readFileSync(V1_FILE, "utf8"));
const v2 = JSON.parse(fs.readFileSync(V2_FILE, "utf8"));
const a1 = Array.isArray(v1) ? v1 : v1.services || v1;
const a2 = Array.isArray(v2) ? v2 : v2.services || v2;

const v1BySlug = new Map(a1.map((s) => [s.slug, s]));
// V2 canonical slug <- V1 legacy slug
const SLUG_ALIAS = { "prp-gfc-hair-treatment": "prp-gfc-treatment" };

fs.mkdirSync(IMG_DEST_DIR, { recursive: true });

const report = [];
const usedImages = new Set();

let nextId = 1000;
const merged = a2.map((s2) => {
  const v1key = SLUG_ALIAS[s2.slug] || s2.slug;
  const s1 = v1BySlug.get(v1key);
  const out = { ...s2 };

  if (!s1) {
    report.push({ v2: s2.slug, v1: "(none)", status: "no V1 match", enabled: true });
    out.id = s2.slug;
    out.enabled = true;
    out.specialty = null;
    return out;
  }

  // enabled: preserve V2 published state (all true). V1's disabled botox is kept enabled
  // so no currently-public URL is removed. The field is now available for future control.
  out.enabled = true;
  out.id = s1.id ?? s2.slug;
  out.specialty = s1.specialty ?? null;

  // Images: only local V1 files are copied/preserved; external URLs are dropped.
  if (s1.image && String(s1.image).startsWith("images/")) {
    const srcImg = path.join(ROOT, "_reference_version1_oldproject4", "src", s1.image);
    const fileName = path.basename(s1.image);
    const destImg = path.join(IMG_DEST_DIR, fileName);
    if (fs.existsSync(srcImg)) {
      fs.copyFileSync(srcImg, destImg);
      out.image = `images/treatments/${fileName}`;
      out.imageAlt = s1.imageAlt ?? s2.name;
      out.imageWidth = s1.imageWidth ?? null;
      out.imageHeight = s1.imageHeight ?? null;
      out.imageLoading = s1.imageLoading ?? "lazy";
      usedImages.add(out.image);
      report.push({
        v2: s2.slug,
        v1: v1key,
        status: "merged + image",
        image: out.image,
        enabled: out.enabled,
      });
    } else {
      report.push({ v2: s2.slug, v1: v1key, status: "merged (image missing locally)", enabled: out.enabled });
    }
  } else {
    report.push({ v2: s2.slug, v1: v1key, status: "merged (no local image)", enabled: out.enabled });
  }

  return out;
});

fs.writeFileSync(V2_FILE, JSON.stringify(merged, null, 2) + "\n");

// Treatment mapping report
const lines = [
  "# Treatment Data Mapping Report (V1 -> V2)",
  "",
  "V2 `src/_data/services.json` remains the master treatment database.",
  "V1 fields merged where non-redundant: `id`, `enabled`, `specialty`, `image`, `imageAlt`,",
  "`imageWidth`, `imageHeight`, `imageLoading`.",
  "",
  `V1 records: ${a1.length} | V2 records: ${a2.length} | Merged: ${merged.length}`,
  `Slug reconciliation: V1 \`prp-gfc-treatment\` -> V2 \`prp-gfc-hair-treatment\``,
  `All 33 services set enabled:true (preserves V2 published state).`,
  `Local images copied to src/images/treatments/: ${usedImages.size} unique file(s).`,
  "",
  "| V2 slug | V1 source | status | image | enabled | specialty |",
  "|---|---|---|---|---|---|",
];
for (const r of report) {
  lines.push(
    `| \`${r.v2}\` | \`${r.v1}\` | ${r.status} | ${r.image || "—"} | ${r.enabled} | ${merged.find((m) => m.slug === r.v2)?.specialty || "—"}|`
  );
}
lines.push("");
fs.writeFileSync(path.join(ROOT, "TREATMENT_MAPPING.md"), lines.join("\n") + "\n");

console.log(`Merged ${merged.length} services into ${V2_FILE}`);
console.log(`Report: TREATMENT_MAPPING.md`);
console.log("Images copied:", [...usedImages].join(", "));
console.log(report.map((r) => `  ${r.v2}: ${r.status}`).join("\n"));
