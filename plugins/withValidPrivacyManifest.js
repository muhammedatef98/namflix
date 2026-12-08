/**
 * Expo writes ios/<App>/PrivacyInfo.xcprivacy with default keys even when
 * app.json leaves them out: NSPrivacyTracking, an empty
 * NSPrivacyTrackingDomains array and an empty NSPrivacyAccessedAPITypes array.
 *
 * App Store Connect rejects empty arrays there (TN3181). Build 19 (1.0.1) came
 * back "Invalid Binary" with ITMS-91064 because the manifest had
 * NSPrivacyTracking=true with NSPrivacyTrackingDomains=[].
 *
 * The app's own code connects to no tracking domains (the Google Mobile Ads
 * SDK ships its own manifest), so per TN3181 both tracking keys are removed,
 * and so is any other empty array. Collected data types are kept as declared.
 */
const fs = require('fs');
const path = require('path');
const plist = require('@expo/plist').default;
const { withFinalizedMod } = require('expo/config-plugins');

module.exports = function withValidPrivacyManifest(config) {
  return withFinalizedMod(config, [
    'ios',
    async (cfg) => {
      const { platformProjectRoot, projectName } = cfg.modRequest;
      const file = path.join(platformProjectRoot, projectName, 'PrivacyInfo.xcprivacy');
      if (!fs.existsSync(file)) return cfg;

      const manifest = plist.parse(fs.readFileSync(file, 'utf8'));
      const domains = manifest.NSPrivacyTrackingDomains;
      if (!Array.isArray(domains) || domains.length === 0) {
        delete manifest.NSPrivacyTracking;
        delete manifest.NSPrivacyTrackingDomains;
      }
      for (const key of Object.keys(manifest)) {
        if (Array.isArray(manifest[key]) && manifest[key].length === 0) {
          delete manifest[key];
        }
      }
      fs.writeFileSync(file, plist.build(manifest));
      return cfg;
    },
  ]);
};
