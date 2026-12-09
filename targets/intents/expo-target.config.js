/** Siri & Shortcuts: "Play Namflix" opens the app on the last sound. iOS 18+. */
/** @type {import('@bacons/apple-targets/app.plugin').Config} */
module.exports = {
  type: 'app-intent',
  name: 'NamflixIntents',
  displayName: 'Namflix',
  deploymentTarget: '18.0',
  bundleIdentifier: '.intents',
  frameworks: ['AppIntents'],
};
