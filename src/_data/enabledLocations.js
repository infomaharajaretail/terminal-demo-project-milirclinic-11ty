/**
 * Global data file: returns only enabled locations from locations.json.
 * Used by location page pagination so disabled locations
 * (enabled: false) never generate public HTML pages.
 */
module.exports = function () {
  const locations = require("./locations.json");
  return Array.isArray(locations) ? locations.filter((l) => l.enabled !== false) : [];
};
