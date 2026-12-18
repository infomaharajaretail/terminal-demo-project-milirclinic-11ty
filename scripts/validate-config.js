/**
 * JSON validation for MILIR V2 data sources.
 * Validates required fields, types, unique IDs/slugs, URLs, image references,
 * visibility settings, and relationship integrity.
 *
 * Run: node scripts/validate-config.js
 * Exits 1 if any validation error is found.
 */
const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "src", "_data");
const errors = [];
const warnings = [];

function err(msg) { errors.push(msg); }
function warn(msg) { warnings.push(msg); }

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), "utf8"));
  } catch (e) {
    err(`${file}: invalid JSON - ${e.message}`);
    return null;
  }
}

function isString(v) { return typeof v === "string"; }
function isNonEmptyString(v) { return isString(v) && v.trim().length > 0; }
function isUrl(v) {
  if (!isString(v)) return false;
  if (v.startsWith("/")) return true; // relative path
  try { new URL(v); return true; } catch { return false; }
}
function isPositiveInteger(v) { return Number.isInteger(v) && v > 0; }

// ---------- Validation helpers ----------

function checkRequired(obj, fields, ctx) {
  for (const f of fields) {
    if (!(f in obj) || obj[f] === null || obj[f] === undefined) {
      err(`${ctx}: missing required field "${f}"`);
    }
  }
}

function checkType(obj, field, type, ctx) {
  if (!(field in obj) || obj[field] === null || obj[field] === undefined) return;
  if (type === "string" && !isString(obj[field])) err(`${ctx}: "${field}" must be a string`);
  if (type === "boolean" && typeof obj[field] !== "boolean") err(`${ctx}: "${field}" must be a boolean`);
  if (type === "number" && typeof obj[field] !== "number") err(`${ctx}: "${field}" must be a number`);
  if (type === "array" && !Array.isArray(obj[field])) err(`${ctx}: "${field}" must be an array`);
  if (type === "object" && (typeof obj[field] !== "object" || obj[field] === null)) err(`${ctx}: "${field}" must be an object`);
}

function checkUnique(values, field, ctx) {
  const seen = new Set();
  for (const v of values) {
    const val = v[field];
    if (val === null || val === undefined) continue;
    if (seen.has(val)) err(`${ctx}: duplicate "${field}": "${val}"`);
    seen.add(val);
  }
}

// ---------- services.json ----------

function validateServices() {
  const data = readJson("services.json");
  if (!data) return;
  const list = Array.isArray(data) ? data : data.services || [];
  if (list.length === 0) warn("services.json: no service records found");

  const slugs = [];
  for (const s of list) {
    const ctx = `services.json[${s.slug || "(unknown slug)"}]`;
    checkRequired(s, ["slug", "name"], ctx);
    checkType(s, "enabled", "boolean", ctx);
    checkType(s, "id", "string", ctx);
    checkType(s, "department", "string", ctx);
    checkType(s, "category", "string", ctx);
    checkType(s, "icon", "string", ctx);
    checkType(s, "seoTitle", "string", ctx);
    checkType(s, "metaDescription", "string", ctx);
    checkType(s, "summary", "string", ctx);
    checkType(s, "answer", "string", ctx);
    checkType(s, "specialty", "string", ctx);
    checkType(s, "image", "string", ctx);
    checkType(s, "imageAlt", "string", ctx);
    checkType(s, "imageWidth", "number", ctx);
    checkType(s, "imageHeight", "number", ctx);
    checkType(s, "imageLoading", "string", ctx);
    checkType(s, "about", "array", ctx);
    checkType(s, "consider", "array", ctx);
    checkType(s, "steps", "array", ctx);
    checkType(s, "discuss", "array", ctx);
    checkType(s, "faqs", "array", ctx);
    checkType(s, "related", "array", ctx);

    // Image reference check
    if (s.image && !s.image.startsWith("images/") && !isUrl(s.image)) {
      warn(`${ctx}: image "${s.image}" is not a local path or absolute URL`);
    }

    slugs.push(s.slug);
  }
  checkUnique(list, "slug", "services.json");
  console.log(`services.json: ${list.length} records validated`);
}

// ---------- departments.json ----------

function validateDepartments() {
  const data = readJson("departments.json");
  if (!data) return;
  const list = Array.isArray(data) ? data : [];
  for (const d of list) {
    const ctx = `departments.json[${d.slug || "(unknown slug)"}]`;
    checkRequired(d, ["slug", "name"], ctx);
    checkType(d, "enabled", "boolean", ctx);
    checkType(d, "id", "string", ctx);
    checkType(d, "shortName", "string", ctx);
    checkType(d, "icon", "string", ctx);
    checkType(d, "seoTitle", "string", ctx);
    checkType(d, "metaDescription", "string", ctx);
    checkType(d, "intro", "string", ctx);
    checkType(d, "blurb", "string", ctx);
    checkType(d, "approach", "array", ctx);
    checkType(d, "categories", "array", ctx);
    checkType(d, "doctors", "array", ctx);
    checkType(d, "faqs", "array", ctx);
    checkType(d, "schemaSpecialty", "array", ctx);
  }
  checkUnique(list, "slug", "departments.json");
  console.log(`departments.json: ${list.length} records validated`);
}

// ---------- doctors.json ----------

function validateDoctors() {
  const data = readJson("doctors.json");
  if (!data) return;
  const list = Array.isArray(data) ? data : [];
  for (const dr of list) {
    const ctx = `doctors.json[${dr.slug || "(unknown slug)"}]`;
    checkRequired(dr, ["slug", "name"], ctx);
    checkType(dr, "enabled", "boolean", ctx);
    checkType(dr, "id", "string", ctx);
    checkType(dr, "qualifications", "array", ctx);
    checkType(dr, "specialization", "string", ctx);
    checkType(dr, "experienceYears", "number", ctx);
    checkType(dr, "department", "string", ctx);
    checkType(dr, "photo", "string", ctx);
    checkType(dr, "photoAlt", "string", ctx);
    checkType(dr, "bio", "string", ctx);
  }
  checkUnique(list, "slug", "doctors.json");
  console.log(`doctors.json: ${list.length} records validated`);
}

// ---------- locations.json ----------

function validateLocations() {
  const data = readJson("locations.json");
  if (!data) return;
  const list = Array.isArray(data) ? data : [];
  for (const l of list) {
    const ctx = `locations.json[${l.slug || "(unknown slug)"}]`;
    checkRequired(l, ["slug", "name"], ctx);
    checkType(l, "enabled", "boolean", ctx);
    checkType(l, "id", "string", ctx);
    checkType(l, "title", "string", ctx);
    checkType(l, "description", "string", ctx);
    checkType(l, "seoTitle", "string", ctx);
    checkType(l, "seoDescription", "string", ctx);
    checkType(l, "image", "string", ctx);
    checkType(l, "appointmentUrl", "string", ctx);
  }
  checkUnique(list, "slug", "locations.json");
  console.log(`locations.json: ${list.length} records validated`);
}

// ---------- branches.json ----------

function validateBranches() {
  const data = readJson("branches.json");
  if (!data) return;
  const list = Array.isArray(data) ? data : [];
  const slugs = new Set();
  const ids = new Set();
  const phones = new Set();
  const canonicals = new Set();
  const doctors = readJson("doctors.json") || [];
  const departments = readJson("departments.json") || [];
  const services = readJson("services.json") || [];
  const sList = Array.isArray(services) ? services : services.services || [];
  const dList = Array.isArray(departments) ? departments : [];
  const drList = Array.isArray(doctors) ? doctors : [];

  const deptSlugs = new Set(dList.map(d => d.slug));
  const doctorSlugs = new Set(drList.map(dr => dr.slug));
  const serviceSlugs = new Set(sList.map(s => s.slug));
  const branchIds = new Set(list.map(b => b.id));

  // Collect branchIds referenced by doctors
  const doctorBranchIds = new Set();
  for (const dr of drList) {
    for (const bid of (dr.branchIds || [])) {
      doctorBranchIds.add(bid);
    }
  }

  for (const b of list) {
    const ctx = `branches.json[${b.slug || "(unknown slug)"}]`;
    checkRequired(b, ["slug", "name"], ctx);
    checkType(b, "enabled", "boolean", ctx);
    checkType(b, "id", "string", ctx);
    checkType(b, "address", "string", ctx);
    checkType(b, "city", "string", ctx);
    checkType(b, "state", "string", ctx);
    checkType(b, "pincode", "string", ctx);
    checkType(b, "latitude", "number", ctx);
    checkType(b, "longitude", "number", ctx);
    checkType(b, "phone", "string", ctx);
    checkType(b, "googleMapLink", "string", ctx);
    checkType(b, "googleDirectionLink", "string", ctx);
    checkType(b, "doctors", "array", ctx);
    checkType(b, "departments", "array", ctx);
    checkType(b, "services", "array", ctx);
    checkType(b, "appointmentUrl", "string", ctx);
    checkType(b, "image", "string", ctx);
    checkType(b, "imageAlt", "string", ctx);
    checkType(b, "imageWidth", "number", ctx);
    checkType(b, "imageHeight", "number", ctx);
    checkType(b, "seoTitle", "string", ctx);
    checkType(b, "seoDescription", "string", ctx);
    checkType(b, "canonicalUrl", "string", ctx);
    checkType(b, "noindex", "boolean", ctx);
    checkType(b, "displayOrder", "number", ctx);
    checkType(b, "translations", "object", ctx);

    // Image reference check
    if (b.image && !b.image.startsWith("images/") && !isUrl(b.image)) {
      warn(`${ctx}: image "${b.image}" is not a local path or absolute URL`);
    }

    // URL checks
    if (b.canonicalUrl && !isUrl(b.canonicalUrl)) {
      warn(`${ctx}: canonicalUrl "${b.canonicalUrl}" is not a valid URL`);
    }
    if (b.googleMapLink && !isUrl(b.googleMapLink)) {
      warn(`${ctx}: googleMapLink "${b.googleMapLink}" is not a valid URL`);
    }
    if (b.googleDirectionLink && !isUrl(b.googleDirectionLink)) {
      warn(`${ctx}: googleDirectionLink "${b.googleDirectionLink}" is not a valid URL`);
    }

    // Relationship integrity
    for (const drSlug of (b.doctors || [])) {
      if (!doctorSlugs.has(drSlug)) {
        err(`${ctx}: references unknown doctor "${drSlug}"`);
      }
    }
    for (const deptSlug of (b.departments || [])) {
      if (!deptSlugs.has(deptSlug)) {
        err(`${ctx}: references unknown department "${deptSlug}"`);
      }
    }
    for (const svcSlug of (b.services || [])) {
      if (!serviceSlugs.has(svcSlug)) {
        err(`${ctx}: references unknown service "${svcSlug}"`);
      }
    }

    slugs.add(b.slug);
    ids.add(b.id);
    if (b.phone) phones.add(b.phone);
    if (b.canonicalUrl) canonicals.add(b.canonicalUrl);
  }
  checkUnique(list, "slug", "branches.json");
  checkUnique(list, "id", "branches.json");

  // Doctor branchIds must reference existing branches
  for (const bid of doctorBranchIds) {
    if (!branchIds.has(bid)) {
      err(`doctors.json: references unknown branchId "${bid}"`);
    }
  }

  console.log(`branches.json: ${list.length} records validated`);
}

// ---------- testimonials.json ----------

function validateTestimonials() {
  const data = readJson("testimonials.json");
  if (!data) return;
  const list = Array.isArray(data) ? data : [];
  for (const t of list) {
    const ctx = `testimonials.json[${t.id || "(unknown id)"}]`;
    checkType(t, "enabled", "boolean", ctx);
    checkType(t, "approved", "boolean", ctx);
    checkType(t, "rating", "number", ctx);
    checkType(t, "name", "string", ctx);
    checkType(t, "text", "string", ctx);
    checkType(t, "image", "string", ctx);
  }
  checkUnique(list, "id", "testimonials.json");
  console.log(`testimonials.json: ${list.length} records validated`);
}

// ---------- gallery.json ----------

function validateGallery() {
  const data = readJson("gallery.json");
  if (!data) return;
  const list = Array.isArray(data) ? data : [];
  for (const g of list) {
    const ctx = `gallery.json[${g.id || "(unknown id)"}]`;
    checkType(g, "enabled", "boolean", ctx);
    checkType(g, "title", "string", ctx);
    checkType(g, "image", "string", ctx);
    checkType(g, "category", "string", ctx);
    checkType(g, "displayOrder", "number", ctx);
  }
  checkUnique(list, "id", "gallery.json");
  console.log(`gallery.json: ${list.length} records validated`);
}

// ---------- site.json ----------

function validateSite() {
  const data = readJson("site.json");
  if (!data) return;
  const ctx = "site.json";
  checkRequired(data, ["name", "shortName", "url"], ctx);
  checkType(data, "year", "number", ctx);
  checkType(data, "gstn", "string", ctx);
  checkType(data, "contact", "object", ctx);
  checkType(data, "branding", "object", ctx);
  checkType(data, "seo", "object", ctx);
  checkType(data, "hero", "object", ctx);
  checkType(data, "integrations", "object", ctx);
  checkType(data, "features", "object", ctx);

  if (data.contact) {
    checkType(data.contact, "phone", "string", ctx + ".contact");
    checkType(data.contact, "email", "string", ctx + ".contact");
    checkType(data.contact, "address", "string", ctx + ".contact");
    checkType(data.contact, "latitude", "number", ctx + ".contact");
    checkType(data.contact, "longitude", "number", ctx + ".contact");
    checkType(data.contact, "googleMapLink", "string", ctx + ".contact");
    checkType(data.contact, "googleDirectionLink", "string", ctx + ".contact");
    if (data.contact.googleMapLink && !isUrl(data.contact.googleMapLink)) {
      warn(`${ctx}.contact: googleMapLink "${data.contact.googleMapLink}" is not a valid URL`);
    }
    if (data.contact.googleDirectionLink && !isUrl(data.contact.googleDirectionLink)) {
      warn(`${ctx}.contact: googleDirectionLink "${data.contact.googleDirectionLink}" is not a valid URL`);
    }
  }

  if (data.url && !isUrl(data.url)) {
    warn(`${ctx}: url "${data.url}" is not a valid URL`);
  }

  console.log(`site.json: validated`);
}

// ---------- links.json ----------

function validateLinks() {
  const data = readJson("links.json");
  if (!data) return;
  const list = Array.isArray(data) ? data : [];
  const keywords = new Set();
  const urls = new Set();
  for (const l of list) {
    const ctx = `links.json[${l.id || "(unknown id)"}]`;
    checkType(l, "enabled", "boolean", ctx);
    checkType(l, "id", "string", ctx);
    checkType(l, "keyword", "string", ctx);
    checkType(l, "url", "string", ctx);
    checkType(l, "title", "string", ctx);
    checkType(l, "nofollow", "boolean", ctx);
    checkType(l, "priority", "number", ctx);
    if (l.url && !isUrl(l.url)) {
      warn(`${ctx}: url "${l.url}" is not a valid URL`);
    }
    if (l.keyword) {
      if (keywords.has(l.keyword)) {
        warn(`${ctx}: duplicate keyword "${l.keyword}"`);
      }
      keywords.add(l.keyword);
    }
    if (l.url) {
      if (urls.has(l.url)) {
        warn(`${ctx}: duplicate url "${l.url}"`);
      }
      urls.add(l.url);
    }
  }
  console.log(`links.json: ${list.length} records validated`);
}

// ---------- blog.json ----------

function validateBlog() {
  const data = readJson("blog.json");
  if (!data) return;
  const list = Array.isArray(data) ? data : [];
  for (const b of list) {
    const ctx = `blog.json[${b.slug || "(unknown slug)"}]`;
    checkRequired(b, ["slug", "title"], ctx);
    checkType(b, "enabled", "boolean", ctx);
    checkType(b, "date", "string", ctx);
    checkType(b, "department", "string", ctx);
    checkType(b, "answer", "string", ctx);
    checkType(b, "sections", "array", ctx);
    checkType(b, "related", "array", ctx);
  }
  checkUnique(list, "slug", "blog.json");
  console.log(`blog.json: ${list.length} records validated`);
}

// ---------- Cross-reference checks ----------

function validateRelationships() {
  const services = readJson("services.json") || [];
  const departments = readJson("departments.json") || [];
  const doctors = readJson("doctors.json") || [];
  const blog = readJson("blog.json") || [];
  const sList = Array.isArray(services) ? services : services.services || [];
  const dList = Array.isArray(departments) ? departments : [];
  const drList = Array.isArray(doctors) ? doctors : [];
  const bList = Array.isArray(blog) ? blog : [];

  const deptSlugs = new Set(dList.map(d => d.slug));
  const doctorSlugs = new Set(drList.map(dr => dr.slug));

  // Service department references
  for (const s of sList) {
    if (s.department && !deptSlugs.has(s.department)) {
      err(`services.json[${s.slug}]: references unknown department "${s.department}"`);
    }
    // Related service references
    for (const rel of (s.related || [])) {
      if (!sList.some(x => x.slug === rel)) {
        err(`services.json[${s.slug}]: references unknown related service "${rel}"`);
      }
    }
  }

  // Doctor department references
  for (const dr of drList) {
    if (dr.department && !deptSlugs.has(dr.department)) {
      err(`doctors.json[${dr.slug}]: references unknown department "${dr.department}"`);
    }
  }

  // Blog department references
  for (const b of bList) {
    if (b.department && !deptSlugs.has(b.department)) {
      err(`blog.json[${b.slug}]: references unknown department "${b.department}"`);
    }
    // Blog related treatment references
    for (const rel of (b.related || [])) {
      if (!sList.some(x => x.slug === rel)) {
        err(`blog.json[${b.slug}]: references unknown related service "${rel}"`);
      }
    }
  }

  // Department doctor references
  for (const d of dList) {
    for (const drSlug of (d.doctors || [])) {
      if (!doctorSlugs.has(drSlug)) {
        err(`departments.json[${d.slug}]: references unknown doctor "${drSlug}"`);
      }
    }
  }

  console.log("relationships: validated");
}

// ---------- Run all validations ----------

validateServices();
validateDepartments();
validateDoctors();
validateLocations();
validateBranches();
validateTestimonials();
validateGallery();
validateLinks();
validateSite();
validateBlog();
validateRelationships();

console.log("");
if (errors.length > 0) {
  console.log(`VALIDATION FAILED: ${errors.length} error(s)`);
  for (const e of errors) console.log(`  ERROR: ${e}`);
  process.exit(1);
} else {
  console.log(`VALIDATION PASSED: 0 errors`);
  if (warnings.length > 0) {
    console.log(`Warnings (${warnings.length}):`);
    for (const w of warnings) console.log(`  WARN: ${w}`);
  }
}
