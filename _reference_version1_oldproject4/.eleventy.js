  module.exports = function (eleventyConfig) {

  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/css/style.css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/favicon.ico");


  // Add a filter to convert keywords into smart links, INTERNAL LINKS
eleventyConfig.addFilter("smartLink", function(content, links) {

  if (!content) return "";

  links.forEach(link => {
    const regex = new RegExp(link.keyword, "gi");
    content = content.replace(
      regex,
      `<a href="${link.url}">${link.keyword}</a>`
    );
  });

  return content;
});
// INTERNAL LINKS ends

// Sitemap.xml starts here, to generate json urls to sitemap.xml, for services and locations, which are not generated from collections but from JSON data files. This is needed for SEO and sitemap generation.
  
  // Only include services.json entries, not collectionApi.getAll()
  eleventyConfig.addCollection("allServices", function() {
    return require("./src/_data/services.json").map(s => ({
      url: `/pages/seo/services/${s.slug}/`,
      data: s
    }));
  });

  // Only include locations.json entries, not collectionApi.getAll()
  eleventyConfig.addCollection("allLocations", function() {
    return require("./src/_data/locations.json").map(l => ({
      url: `/pages/seo/location/${l.slug}/`,
      data: l
    }));
  });

  // deduplicate URLs if somehow JSON itself contains duplicates urls
  eleventyConfig.addFilter("uniqueUrls", function(urls) {
    const seen = new Set();
    return urls.filter(u => {
      if (seen.has(u)) return false;
      seen.add(u);
      return true;
    });
  });
// Sitemap.xml ends here

  // Collection of enabled treatments from autopagecreateservices.json
  // Single source of truth for treatment detail pages, listings, and sitemap.
  // Respects the "enabled" flag and validates titles, slugs, and duplicates.
  eleventyConfig.addCollection("enabledTreatments", function() {
    const treatments = require("./src/_data/autopagecreateservices.json");
    const seenSlugs = new Set();
    const warnings = [];

    const enabled = treatments.filter((t) => t.enabled !== false);

    enabled.forEach((t, index) => {
      // Validate title
      if (!t.title || !String(t.title).trim()) {
        warnings.push(`Treatment #${index}: missing title (slug: ${t.slug || "none"})`);
      }
      // Validate slug
      if (!t.slug || typeof t.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t.slug)) {
        warnings.push(`Treatment #${index}: invalid slug "${t.slug}" (title: ${t.title || "none"})`);
      }
      // Validate duplicate slugs
      if (t.slug && seenSlugs.has(t.slug)) {
        warnings.push(`Treatment #${index}: duplicate slug "${t.slug}"`);
      }
      if (t.slug) seenSlugs.add(t.slug);
    });

    if (warnings.length) {
      warnings.forEach((w) => console.warn(`[eleventy:enabledTreatments] ${w}`));
    }

    return enabled;
  });

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site"
    }
  };
};