/**
 * Dynamic layer over app.json. Namflix ships with no advertising SDKs.
 * Two config plugins run last so they see Expo's generated output:
 * - withoutPushEntitlement: local notifications only; the App Store profile has
 *   no Push capability, so the `aps-environment` entitlement must not be added.
 * - withValidPrivacyManifest: drop empty/invalid keys from PrivacyInfo.xcprivacy
 *   (App Store Connect rejects them with ITMS-91064).
 * - withPodsMinDeploymentTarget: lift every pod to iOS 15.1 (Xcode 27 SDK
 *   refuses older deployment targets).
 */

module.exports = ({ config }) => ({
  ...config,
  // Mods of the same type run in reverse order of registration, so the
  // entitlement stripper is listed FIRST to run after expo-notifications adds it.
  plugins: [
    './plugins/withoutPushEntitlement',
    ...(config.plugins ?? []),
    './plugins/withValidPrivacyManifest',
    './plugins/withPodsMinDeploymentTarget',
  ],
});
