/**
 * Global data file: returns only enabled branches from branches.json.
 * Disabled branches (enabled: false) never generate public pages or appear
 * in listings.
 */
module.exports = function () {
  const branches = require("./branches.json");
  return Array.isArray(branches) ? branches.filter((b) => b.enabled !== false) : [];
};
