#!/usr/bin/env node
// Phase 2 comparison: V1 vs V2 key data files. Read-only — only reads.
const fs = require("fs");
const path = require("path");
const ROOT = "C:\\Users\\achab\\Downloads\\terminal-demo-project\\milirclinic-11ty";
const V1 = ROOT + "\\_reference_version1_oldproject4";
const V2 = ROOT + "\\src\\_data";
const j = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

function keys(obj) { return Object.keys(obj || {}); }
function diff(a, b, label) {
  const sa = new Set(keys(a)), sb = new Set(keys(b));
  const onlyA = [...sa].filter(k => !sb.has(k));
  const onlyB = [...sb].filter(k => !sa.has(k));
  const common = [...sa].filter(k => sb.has(k));
  const changed = common.filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
  console.log(`\n### ${label}`);
  console.log(`  V1 keys: ${sa.size} | V2 keys: ${sb.size}`);
  if (onlyA.length) console.log(`  only in V1: ${onlyA.join(", ")}`);
  if (onlyB.length) console.log(`  only in V2: ${onlyB.join(", ")}`);
  if (changed.length) console.log(`  changed: ${changed.join(", ")}`);
}

// site.json
try { diff(j(path.join(V1, "src/_data/site.json")), j(path.join(V2, "site.json")), "site.json"); }
catch (e) { console.log("site.json diff error:", e.message); }

// services: V1 autopagecreateservices.json vs V2 services.json
try {
  const v1s = j(path.join(V1, "src/_data/autopagecreateservices.json"));
  const v2s = j(path.join(V2, "services.json"));
  const v1arr = Array.isArray(v1s) ? v1s : v1s.services || v1s;
  const v2arr = Array.isArray(v2s) ? v2s : v2s.services || v2s;
  console.log(`\n### services count: V1=${v1arr.length} V2=${v2arr.length}`);
  const v1slugs = new Set(v1arr.map(s => s.slug));
  const v2slugs = new Set(v2arr.map(s => s.slug));
  console.log(`  only in V1: ${[...v1slugs].filter(x => !v2slugs.has(x)).join(", ") || "(none)"}`);
  console.log(`  only in V2: ${[...v2slugs].filter(x => !v1slugs.has(x)).join(", ") || "(none)"}`);
  // field comparison on common slugs
  const common = v2arr.filter(s => v1slugs.has(s.slug));
  let fieldDiffs = 0;
  for (const s of common) {
    const v1 = v1arr.find(x => x.slug === s.slug);
    const f1 = keys(v1), f2 = keys(s);
    const onlyF1 = f1.filter(k => !f2.includes(k));
    const onlyF2 = f2.filter(k => !f1.includes(k));
    if (onlyF1.length || onlyF2.length) { fieldDiffs++; console.log(`  ${s.slug}: onlyV1=[${onlyF1.join(",")}] onlyV2=[${onlyF2.join(",")}]`); }
  }
  console.log(`  services with differing field sets: ${fieldDiffs}`);
} catch (e) { console.log("services diff error:", e.message); }

// locations.json
try { diff(j(path.join(V1, "src/_data/locations.json")), j(path.join(V2, "locations.json")), "locations.json"); }
catch (e) { console.log("locations diff error:", e.message); }

// doctors
try { diff(j(path.join(V1, "src/_data/doctors.json")), j(path.join(V2, "doctors.json")), "doctors.json"); }
catch (e) { console.log("doctors diff error:", e.message); }

// departments
try { diff(j(path.join(V1, "src/_data/departments.json")), j(path.join(V2, "departments.json")), "departments.json"); }
catch (e) { console.log("departments diff error:", e.message); }

// nav, links, faq, testimonials, gallery
for (const f of ["nav.json", "links.json", "faq.json", "testimonials.json", "gallery.json"]) {
  try { diff(j(path.join(V1, "src/_data", f)), j(path.join(V2, f)), f); }
  catch (e) { console.log(`${f} diff error:`, e.message); }
}

// blog
try { diff(j(path.join(V1, "src/_data/blog.json")), j(path.join(V2, "blog.json")), "blog.json"); }
catch (e) { console.log("blog diff error:", e.message); }
