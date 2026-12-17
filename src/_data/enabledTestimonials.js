/**
 * Global data file: returns only approved, enabled testimonials from testimonials.json.
 * Disabled (enabled: false) or unapproved (approved: false) testimonials
 * never appear publicly.
 */
module.exports = function () {
  const testimonials = require("./testimonials.json");
  return Array.isArray(testimonials)
    ? testimonials.filter((t) => t.enabled !== false && t.approved === true)
    : [];
};
