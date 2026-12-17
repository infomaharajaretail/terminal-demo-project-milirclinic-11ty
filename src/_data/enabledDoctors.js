/**
 * Global data file: returns only enabled doctors from doctors.json.
 * Disabled doctors (enabled: false) never generate public pages or appear
 * in listings.
 */
module.exports = function () {
  const doctors = require("./doctors.json");
  return Array.isArray(doctors) ? doctors.filter((d) => d.enabled !== false) : [];
};
