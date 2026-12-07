/**
 * Dynamic layer over app.json — only for values that come from build-time env.
 * Namflix ships with no advertising SDKs; everything else lives in app.json.
 */

module.exports = ({ config }) => ({
  ...config,
});
