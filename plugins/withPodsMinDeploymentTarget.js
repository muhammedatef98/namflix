/**
 * Newer Xcode (iOS SDK 27+) rejects pods whose IPHONEOS_DEPLOYMENT_TARGET is
 * below 15 (RevenueCat, RNSVG, AsyncStorage…) and fails the archive. Raise
 * every pod to at least the app's own minimum in the Podfile's post_install.
 */
const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

const MIN = '15.1';
const MARKER = '# namflix: pods min deployment target';
const SNIPPET = `
    ${MARKER}
    installer.pods_project.targets.each do |t|
      t.build_configurations.each do |c|
        current = c.build_settings['IPHONEOS_DEPLOYMENT_TARGET']
        if current.nil? || Gem::Version.new(current) < Gem::Version.new('${MIN}')
          c.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '${MIN}'
        end
      end
    end
`;

module.exports = function withPodsMinDeploymentTarget(config) {
  return withDangerousMod(config, [
    'ios',
    (cfg) => {
      const file = path.join(cfg.modRequest.platformProjectRoot, 'Podfile');
      let src = fs.readFileSync(file, 'utf8');
      if (src.includes(MARKER)) return cfg;
      const hook = /post_install do \|installer\|\n/;
      if (!hook.test(src)) throw new Error('withPodsMinDeploymentTarget: no post_install block in Podfile');
      src = src.replace(hook, (m) => m + SNIPPET);
      fs.writeFileSync(file, src);
      return cfg;
    },
  ]);
};
