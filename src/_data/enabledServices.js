/**
 * Global data file: returns only enabled services from services.json.
 * Used by service-detail.liquid pagination so disabled services
 * (enabled: false) never generate public HTML pages.
 */
module.exports = function () {
  const services = require("./services.json");
  const list = Array.isArray(services) ? services : services.services || [];
  return list.filter((s) => s.enabled !== false);
};
