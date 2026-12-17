/**
 * Global data file: returns only enabled gallery entries from gallery.json.
 * Disabled (enabled: false) gallery entries never appear publicly.
 */
module.exports = function () {
  const gallery = require("./gallery.json");
  return Array.isArray(gallery) ? gallery.filter((g) => g.enabled !== false) : [];
};
