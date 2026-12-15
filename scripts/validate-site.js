#!/usr/bin/env node
/**
 * Static-site validator (no dependencies). Run after a build:   npm run build && npm run validate
 * Usage: node scripts/validate-site.js [siteDir]      (default: _site)
 *
 * Checks every generated HTML page for: well-formed tags, <title>/description/canonical/robots,
 * Open Graph + Twitter tags, exactly one <h1>, image alt text, valid JSON-LD, unrendered Liquid,
 * duplicate titles/descriptions/H1s, broken internal links and anchors, tel:/mailto: links,
 * sitemap.xml / robots.txt / llms.txt consistency, and leftover terms from previous clients.
 * Exit code 1 if any ERROR is found (warnings do not fail).
 */
const fs = require("fs");
const path = require("path");

const SITE_DIR = path.resolve(process.argv[2] || "_site");
const ROOT = path.resolve(__dirname, "..");
const errors = [], warnings = [];
const err = (p, m) => errors.push(`${p}: ${m}`);
const warn = (p, m) => warnings.push(`${p}: ${m}`);

if (!fs.existsSync(SITE_DIR)) { console.error(`Site directory not found: ${SITE_DIR}. Run "npm run build" first.`); process.exit(1); }

// ---------- helpers ----------
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}
const rel = (p) => "/" + path.relative(SITE_DIR, p).split(path.sep).join("/");
const site = JSON.parse(fs.readFileSync(path.join(ROOT, "src/_data/site.json"), "utf8"));
const SITE_URL = site.url.replace(/\/$/, "");
const VOID = new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]);
const CHECK_TAGS = new Set(["div","section","article","main","nav","header","footer","aside","ul","ol","li","a","table","form","button","span","p","h1","h2","h3","h4","h5","h6","address","figure","blockquote","select","label","head","body","html"]);

function checkBalance(file, html) {
  const stripped = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, (m, t) => `<${t}></${t}>`);
  const re = /<\/?([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g; let m; const stack = [];
  while ((m = re.exec(stripped))) {
    const tag = m[1].toLowerCase(); const closing = m[0].startsWith("</");
    if (VOID.has(tag) || m[2] === "/") continue;
    if (!CHECK_TAGS.has(tag) && !["script","style","title","noscript","iframe","time","strong","em","small","i","b","h1","code","template"].includes(tag)) continue;
    if (!closing) stack.push(tag);
    else {
      const top = stack.pop();
      if (top !== tag) { err(file, `mismatched tags: expected </${top}> but found </${tag}> (near char ${m.index})`); return; }
    }
  }
  if (stack.length) err(file, `unclosed tags: ${stack.slice(-5).join(", ")}`);
}

function attr(tag, name) { const m = tag.match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i")); return m ? (m[2] !== undefined ? m[2] : m[3]) : null; }
function metaContent(html, key, val) {
  const re = /<meta\b[^>]*>/gi; let m;
  while ((m = re.exec(html))) if ((attr(m[0], key) || "").toLowerCase() === val.toLowerCase()) return attr(m[0], "content");
  return null;
}
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

// ---------- collect pages ----------
// ---------- stale build guard ----------
// sitemap.xml is rewritten on every successful build. If it is older than any source file, _site is stale
// (a previous build failed or was never run) and validating it would be meaningless.
(function staleGuard() {
  const sm = path.join(SITE_DIR, "sitemap.xml");
  if (!fs.existsSync(sm)) { console.error("ERROR: _site/sitemap.xml is missing. The build did not complete. Run: npm run build"); process.exit(1); }
  let newest = 0;
  const srcFiles = walk(path.join(ROOT, "src")).concat([path.join(ROOT, ".eleventy.js"), path.join(ROOT, "package.json")]);
  for (const f of srcFiles) { try { newest = Math.max(newest, fs.statSync(f).mtimeMs); } catch (e) {} }
  if (fs.statSync(sm).mtimeMs + 2000 < newest) {
    console.error("ERROR: _site is STALE (older than your source files). The last build probably failed.\n       Run: npm run build   (it cleans _site first), fix any Eleventy error, then validate again.");
    process.exit(1);
  }
})();

const files = walk(SITE_DIR);
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const fileSet = new Set(files.map(rel));
const pageInfo = {};   // url -> {ids, indexable}
const titles = {}, descs = {}, h1s = {};

function urlToFile(u) {
  u = u.split("#")[0].split("?")[0];
  if (u === "" ) return null;
  const cands = u.endsWith("/") ? [u + "index.html"] : [u, u + "/index.html", u + ".html"];
  return cands.find((c) => fileSet.has(c)) || null;
}

for (const f of htmlFiles) {
  const r = rel(f); const html = fs.readFileSync(f, "utf8");
  // "scan" = the page without <script>, <style> and comments, so JavaScript template strings
  // (e.g. `<a href="${url}">` inside the chatbot script) are never mistaken for real markup.
  const scan = html.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<style\b[\s\S]*?<\/style>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
  const url = r.endsWith("/index.html") ? r.slice(0, -10) : r;
  const robots = metaContent(html, "name", "robots") || "";
  const indexable = !/noindex/i.test(robots);
  const ids = new Set([...html.matchAll(/\sid\s*=\s*"([^"]+)"/g)].map((m) => m[1]));
  pageInfo[url] = { ids, indexable, file: r };
  if (r === "/debug-pages.html") continue;
  if (!/^<!DOCTYPE html>/i.test(html.trimStart())) err(r, "missing <!DOCTYPE html>");

  checkBalance(r, html);
  if (/\{\{|\{%/.test(html.replace(/<script type="application\/json"[\s\S]*?<\/script>/g, ""))) err(r, "unrendered Liquid syntax ({{ or {%) found");
  if (/\bundefined\b|\[object Object\]|\bNaN\b/.test(html.replace(/<script[\s\S]*?<\/script>/g, ""))) err(r, "contains 'undefined', 'NaN' or '[object Object]' text");

  const lang = (html.match(/<html[^>]*\blang="([^"]+)"/i) || [])[1];
  if (!lang) err(r, "missing <html lang>");
  const title = decode(((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || "").trim());
  if (!title) err(r, "missing <title>"); else {
    if (title.length > 65) warn(r, `title is ${title.length} chars (>65): "${title}"`);
    (titles[title] = titles[title] || []).push(r);
  }
  const desc = decode(metaContent(html, "name", "description") || "");
  if (!desc) err(r, "missing meta description"); else {
    if (desc.length > 165) warn(r, `meta description is ${desc.length} chars (>165)`);
    if (desc.length < 50) warn(r, `meta description is short (${desc.length} chars)`);
    (descs[desc] = descs[desc] || []).push(r);
  }
  const canon = (html.match(/<link\b[^>]*rel="canonical"[^>]*>/i) || [])[0];
  if (!canon) err(r, "missing canonical link"); else {
    const href = attr(canon, "href");
    if (!href.startsWith(SITE_URL + "/")) err(r, `canonical is not on ${SITE_URL}: ${href}`);
    if (indexable && href !== SITE_URL + url) err(r, `canonical ${href} != page URL ${SITE_URL + url}`);
  }
  if (indexable) {
    for (const p of ["og:title","og:description","og:url","og:image","og:type","og:site_name"]) if (!metaContent(html, "property", p)) err(r, `missing ${p}`);
    for (const n of ["twitter:card","twitter:title","twitter:description","twitter:image"]) if (!metaContent(html, "name", n)) err(r, `missing ${n}`);
    if (!/application\/ld\+json/.test(html)) err(r, "no JSON-LD structured data");
  }

  // headings
  const h1 = [...scan.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => decode(m[1].replace(/<[^>]+>/g, "").trim()));
  if (h1.length !== 1 && r !== "/404.html") err(r, `expected exactly 1 <h1>, found ${h1.length}`);
  if (h1[0]) (h1s[h1[0]] = h1s[h1[0]] || []).push(r);
  let last = 0;
  for (const m of scan.matchAll(/<h([1-6])\b/g)) { const l = +m[1]; if (last && l > last + 1) { warn(r, `heading level jumps from h${last} to h${l}`); break; } last = l; }
  if (!/<main\b/.test(scan)) err(r, "missing <main> landmark");
  if ((scan.match(/<main\b/g) || []).length > 1) err(r, "more than one <main>");

  // ids
  const idList = [...scan.matchAll(/\sid\s*=\s*"([^"]+)"/g)].map((m) => m[1]); const dup = idList.filter((x, i) => idList.indexOf(x) !== i);
  if (dup.length) err(r, `duplicate id(s): ${[...new Set(dup)].join(", ")}`);

  // images
  for (const m of scan.matchAll(/<img\b[^>]*>/gi)) if (attr(m[0], "alt") === null) err(r, `<img> without alt: ${m[0].slice(0, 80)}`);

  // JSON-LD
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      if (!j["@context"] || !j["@graph"]) err(r, "JSON-LD missing @context/@graph");
      const ids2 = new Set(j["@graph"].map((n) => n["@id"]).filter(Boolean));
      JSON.stringify(j, (k, v) => { if (k === "@id" && v && !ids2.has(v) && !v.includes("#") ) {} return v; });
      const refs = []; JSON.stringify(j, (k, v) => { if (v && typeof v === "object" && Object.keys(v).length === 1 && v["@id"]) refs.push(v["@id"]); return v; });
      for (const ref of refs) if (!ids2.has(ref)) err(r, `JSON-LD references unknown @id ${ref}`);
    } catch (e) { err(r, "invalid JSON-LD: " + e.message); }
  }
  for (const m of html.matchAll(/<script type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { err(r, "invalid inline JSON: " + e.message); } }

  // links
  for (const m of scan.matchAll(/<a\b[^>]*>/gi)) {
    const href = attr(m[0], "href"); if (href === null) continue;
    const h = decode(href);
    if (h.startsWith("tel:")) { if (!/^tel:\+?[0-9]{8,15}$/.test(h)) err(r, `bad tel link: ${h}`); continue; }
    if (h.startsWith("mailto:")) { if (!/^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/.test(h)) err(r, `bad mailto link: ${h}`); continue; }
    if (/^(https?:)?\/\//.test(h)) { if (/target="_blank"/.test(m[0]) && !/rel="[^"]*noopener/.test(m[0])) warn(r, `external _blank link without rel=noopener: ${h}`); continue; }
    if (h === "" || h.startsWith("javascript:")) { err(r, `empty/invalid href`); continue; }
    if (!h.startsWith("/") && !h.startsWith("#")) { warn(r, `relative link (use root-relative): ${h}`); }
    const [p, hash] = h.startsWith("#") ? [url, h.slice(1)] : (() => { const i = h.indexOf("#"); return i < 0 ? [h, ""] : [h.slice(0, i), h.slice(i + 1)]; })();
    pageInfo.__pending = pageInfo.__pending || []; pageInfo.__pending.push({ from: r, href: h, path: p, hash });
  }
}

// second pass for internal links (need all pages known)
for (const l of pageInfo.__pending || []) {
  const target = l.path.startsWith("/") || l.path === "" ? l.path : l.path;
  const file = urlToFile(target);
  if (!file && !fileSet.has(target)) { err(l.from, `broken internal link: ${l.href}`); continue; }
  if (l.hash) {
    const turl = target.endsWith("index.html") ? target.slice(0, -10) : (target.endsWith("/") ? target : target);
    const info = pageInfo[turl] || pageInfo[turl + "/"];
    if (info && !info.ids.has(l.hash)) err(l.from, `anchor not found on ${turl}: #${l.hash}`);
  }
}
delete pageInfo.__pending;

for (const [name, map] of [["title", titles], ["meta description", descs], ["h1", h1s]]) {
  for (const [k, v] of Object.entries(map)) if (v.length > 1) {
    const ind = v.filter((x) => { const u = x.endsWith("/index.html") ? x.slice(0, -10) : x; return pageInfo[u] && pageInfo[u].indexable; });
    if (ind.length > 1) err(ind.join(", "), `duplicate ${name}: "${k.slice(0, 70)}"`);
  }
}

// ---------- sitemap / robots / llms ----------
const need = ["/sitemap.xml", "/robots.txt", "/llms.txt", "/llms-full.txt", "/site.webmanifest", "/favicon.ico", "/favicon.svg", "/apple-touch-icon.png"];
for (const n of need) if (!fileSet.has(n)) err(n, "expected file is missing from the build");
if (fileSet.has("/sitemap.xml")) {
  const xml = fs.readFileSync(path.join(SITE_DIR, "sitemap.xml"), "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const set = new Set(locs);
  if (set.size !== locs.length) err("/sitemap.xml", "duplicate <loc> entries");
  for (const l of locs) {
    if (!l.startsWith(SITE_URL + "/")) { err("/sitemap.xml", `bad URL ${l}`); continue; }
    const u = l.slice(SITE_URL.length);
    if (!pageInfo[u]) err("/sitemap.xml", `lists a page that was not built: ${u}`);
    else if (!pageInfo[u].indexable) err("/sitemap.xml", `lists a noindex page: ${u}`);
  }
  for (const [u, info] of Object.entries(pageInfo)) if (info.indexable && !set.has(SITE_URL + u)) err("/sitemap.xml", `indexable page missing from sitemap: ${u}`);
}
if (fileSet.has("/robots.txt")) {
  const rb = fs.readFileSync(path.join(SITE_DIR, "robots.txt"), "utf8");
  if (!rb.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) err("/robots.txt", "Sitemap line missing or wrong domain");
  if (/Disallow:\s*\/\s*$/m.test(rb)) err("/robots.txt", "blocks the whole site (Disallow: /)");
}
if (fileSet.has("/llms.txt")) {
  const ll = fs.readFileSync(path.join(SITE_DIR, "llms.txt"), "utf8");
  if (!ll.startsWith("# ")) err("/llms.txt", "must start with an H1 (# Name)");
  for (const m of ll.matchAll(/\]\((https?:\/\/[^)]+)\)/g)) {
    if (!m[1].startsWith(SITE_URL)) continue;
    const u = m[1].slice(SITE_URL.length).split("#")[0] || "/";
    if (!pageInfo[u] && !fileSet.has(u)) err("/llms.txt", `links to a missing page: ${u}`);
  }
}

// ---------- cross-client leakage ----------
const termsFile = path.join(__dirname, "forbidden-terms.txt");
if (fs.existsSync(termsFile)) {
  const terms = fs.readFileSync(termsFile, "utf8").split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith("#"));
  for (const f of files) {
    if (!/\.(html|xml|txt|js|css|json|webmanifest)$/i.test(f)) continue;
    const text = fs.readFileSync(f, "utf8").toLowerCase();
    for (const t of terms) if (text.includes(t.toLowerCase())) err(rel(f), `contains previous-client term "${t}"`);
  }
}

// ---------- Report ----------
const indexable = Object.values(pageInfo).filter((p) => p.indexable).length;
console.log(`\nValidated ${htmlFiles.length} HTML files (${indexable} indexable) in ${SITE_DIR}`);
if (warnings.length) { console.log(`\nWARNINGS (${warnings.length}):`); warnings.slice(0, 60).forEach((w) => console.log("  - " + w)); if (warnings.length > 60) console.log(`  ... and ${warnings.length - 60} more`); }
if (errors.length) { console.log(`\nERRORS (${errors.length}):`); errors.slice(0, 120).forEach((e) => console.log("  x " + e)); if (errors.length > 120) console.log(`  ... and ${errors.length - 120} more`); console.log("\nRESULT: FAILED"); process.exit(1); }
console.log("\nRESULT: PASSED (0 errors)");
