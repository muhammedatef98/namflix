/** Siri & Shortcuts: "Play Namflix" (last sound) and "Start sleep routine" (dim sleep screen). iOS 18+. */
/** @type {import('@bacons/apple-targets/app.plugin').Config} */
module.exports = {
  type: 'app-intent',
  name: 'NamflixIntents',
  displayName: 'Namflix',
  deploymentTarget: '18.0',
  bundleIdentifier: '.intents',
  frameworks: ['AppIntents'],
};
