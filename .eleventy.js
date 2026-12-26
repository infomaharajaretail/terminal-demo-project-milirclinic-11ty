/**
 * Eleventy configuration - reusable clinic starter (Liquid + JSON only).
 *
 * Client-specific data lives in src/_data/*.json. This file contains NO client data:
 * it only wires passthrough copies, filters and JSON-derived collections.
 * Input: src/   Output: _site/   (unchanged from the Client A project)
 */
const fs = require("fs");
const path = require("path");

// Read JSON fresh on every build so edits show up immediately under `npm start`.
function readData(name, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, "src", "_data", name), "utf8"));
  } catch (e) {
    return fallback;
  }
}

const escapeRegExp = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports = function (eleventyConfig) {
  // Eleventy 3 refuses to write extensionless files (CNAME, .nojekyll) unless allowed.
  // Guarded because configureErrorReporting() does not exist in Eleventy 2.
  if (typeof eleventyConfig.configureErrorReporting === "function") {
    eleventyConfig.configureErrorReporting({ allowMissingExtensions: true });
  }

  // ---------- Passthrough copies (static files copied as-is into _site) ----------
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/images");
  // Everything in src/static is copied to the ROOT of _site (favicon.ico, apple-touch-icon.png, ...)
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });

  // ---------- Filter: smartLink (automatic INTERNAL LINKS) ----------
  // Turns the first mention of a keyword into a link. Keywords come from links.json (manual
  // aliases, filtered by enabled) PLUS every service name in services.json (automatic).
  // Text inside existing tags or links is never touched, and each URL is linked only once
  // per piece of text. Supports links.json entries with { id, enabled, keyword, keywords[],
  // url, title, nofollow, priority }.
  eleventyConfig.addFilter("smartLink", function (content, links) {
    if (!content) return "";
    const services = readData("services.json", []);

    // Normalize manual links from links.json: filter by enabled, expand keywords[].
    const rawLinks = Array.isArray(links) ? links : [];
    const manual = [];
    for (const l of rawLinks) {
      if (!l || l.enabled === false) continue;
      const url = l.url;
      if (!url) continue;
      const keywords = l.keywords
        ? Array.isArray(l.keywords) ? l.keywords : [l.keywords]
        : l.keyword ? [l.keyword] : [];
      const nofollow = l.nofollow === true;
      for (const kw of keywords) {
        if (kw) manual.push({ keyword: kw, url, nofollow, title: l.title || "" });
      }
    }

    const auto = services
      .filter((s) => s.enabled !== false)
      .map((s) => ({ keyword: s.name, url: `/pages/${s.slug}/`, nofollow: false }));

    const all = manual
      .concat(auto)
      .filter((l) => l && l.keyword && l.url)
      .sort((a, b) => b.keyword.length - a.keyword.length);

    const parts = String(content).split(/(<a\b[^>]*>[\s\S]*?<\/a>|<[^>]+>)/gi);
    const linkedUrls = new Set();
    for (const link of all) {
      if (linkedUrls.has(link.url)) continue;
      const re = new RegExp("(^|[^\\w])(" + escapeRegExp(link.keyword) + ")(?![\\w])", "i");
      for (let i = 0; i < parts.length; i += 2) {
        // even indexes are plain text, odd indexes are tags / anchors
        if (re.test(parts[i])) {
          const rel = link.nofollow ? ' rel="nofollow"' : "";
          const title = link.title ? ` title="${link.title}"` : "";
          parts[i] = parts[i].replace(re, `$1<a href="${link.url}" class="smart-link"${rel}${title}>$2</a>`);
          linkedUrls.add(link.url);
          break;
        }
      }
    }
    return parts.join("");
  });

  // ---------- Filter: tokens ----------
  // Lets JSON text reference clinic details without copy-pasting them:
  //   "{name}", "{shortName}", "{phone}", "{email}", "{address}", "{url}"
  // Usage in Liquid:  {{ item.text | tokens: site }}
  eleventyConfig.addFilter("tokens", function (text, site) {
    if (text === undefined || text === null) return "";
    const s = site || {};
    const c = s.contact || {};
    const map = {
      name: s.name,
      shortName: s.shortName,
      phone: c.phoneDisplay || c.phone,
      email: c.email,
      address: c.address,
      url: s.url,
    };
    return String(text).replace(/\{(name|shortName|phone|email|address|url)\}/g, (m, k) => map[k] || "");
  });

  // ---------- Filter: jsonString ----------
  // Safe JSON string for JSON-LD / inline JSON (escapes < > & so </script> can never break out).
  eleventyConfig.addFilter("jsonString", function (value) {
    const v = value === undefined || value === null ? "" : value;
    return JSON.stringify(v)
      .replace(/</g, "\\u003c")
      .replace(/>/g, "\\u003e")
      .replace(/&/g, "\\u0026")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");
  });

  // ---------- Filter: published (centralized visibility control) ----------
  // Removes items whose `enabled` is false. Used by templates for cards, listings,
  // footer links, related treatments and chatbot recommendations so there is a
  // single, consistent enabled/disabled check across the whole site.
  eleventyConfig.addFilter("published", function (arr) {
    return (arr || []).filter((item) => item.enabled !== false);
  });

  // ---------- Filter: uniqueUrls (unchanged behaviour from Client A) ----------
  eleventyConfig.addFilter("uniqueUrls", function (urls) {
    const seen = new Set();
    return (urls || []).filter((u) => {
      if (seen.has(u)) return false;
      seen.add(u);
      return true;
    });
  });

  // ---------- Collections derived from JSON (used by llms.txt, llms-full.txt, internal linking) ----------
  // URL patterns here MUST match the permalinks of the paginated templates in src/pages/.
  // Every collection respects the `enabled` publishing control: disabled items are excluded
  // from public listings, generated pages, sitemap.xml and llms.txt.
  eleventyConfig.addCollection("allServices", () =>
    readData("services.json", [])
      .filter((s) => s.enabled !== false)
      .map((s) => ({ url: `/pages/${s.slug}/`, data: s }))
  );
  eleventyConfig.addCollection("allDepartments", () =>
    readData("departments.json", [])
      .filter((d) => d.enabled !== false)
      .map((d) => ({ url: `/pages/seo/services/${d.slug}/`, data: d }))
  );
  eleventyConfig.addCollection("allGuides", () =>
    readData("blog.json", [])
      .filter((b) => b.enabled !== false)
      .map((b) => ({ url: `/pages/seo/blog/${b.slug}/`, data: b }))
  );
  eleventyConfig.addCollection("allLocations", () =>
    readData("locations.json", [])
      .filter((l) => l.enabled !== false)
      .map((l) => ({ url: `/pages/seo/location/${l.slug}/`, data: l }))
  );
  eleventyConfig.addCollection("allDoctors", () =>
    readData("doctors.json", [])
      .filter((d) => d.enabled !== false)
      .map((d) => ({ url: `/pages/doctors/${d.slug}/`, data: d }))
  );
  eleventyConfig.addCollection("allBranches", () =>
    readData("branches.json", [])
      .filter((b) => b.enabled !== false)
      .map((b) => ({ url: `/pages/branches/${b.slug}/`, data: b }))
  );

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
  };
};
