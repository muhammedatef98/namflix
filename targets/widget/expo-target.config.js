/** iOS home-screen widget: the last sound, tap to play (namflix://resume). */
/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: 'widget',
  name: 'NamflixWidget',
  displayName: 'Namflix',
  deploymentTarget: '17.0',
  bundleIdentifier: '.widget',
  frameworks: ['SwiftUI', 'WidgetKit'],
  colors: { $accent: '#C24E1A', $widgetBackground: '#1A0B05' },
  entitlements: {
    'com.apple.security.application-groups': config.ios.entitlements['com.apple.security.application-groups'],
  },
});
