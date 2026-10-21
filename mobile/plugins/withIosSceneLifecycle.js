// iOS 27 asserts at launch unless the app adopts the UIScene life cycle (crash in
// _UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption). Expo 57 ships
// ExpoAppSceneDelegate for this, but the prebuild template doesn't wire it up yet.
const { withInfoPlist, withAppDelegate } = require("expo/config-plugins");

const SCENE_DELEGATE_CLASS = "EXExpoAppSceneDelegate";

function addSceneManifest(config) {
  return withInfoPlist(config, (cfg) => {
    cfg.modResults.UIApplicationSceneManifest = {
      UIApplicationSupportsMultipleScenes: false,
      UISceneConfigurations: {
        UIWindowSceneSessionRoleApplication: [
          {
            UISceneConfigurationName: "Default Configuration",
            UISceneDelegateClassName: SCENE_DELEGATE_CLASS,
          },
        ],
      },
    };
    return cfg;
  });
}

function patchAppDelegate(src) {
  let out = src;

  if (!out.includes("ExpoReactNativeFactoryProvider")) {
    const decl = "class AppDelegate: ExpoAppDelegate {";
    if (!out.includes(decl)) {
      throw new Error("withIosSceneLifecycle: AppDelegate declaration not found; template changed.");
    }
    out = out.replace(decl, "class AppDelegate: ExpoAppDelegate, ExpoReactNativeFactoryProvider {");
  }

  // The scene delegate creates the window and starts React Native; doing it here too would
  // start a second, windowless instance.
  const startBlock = /#if os\(iOS\) \|\| os\(tvOS\)\s*\n\s*window = UIWindow\(frame: UIScreen\.main\.bounds\)[\s\S]*?#endif\n?/;
  if (startBlock.test(out)) {
    out = out.replace(startBlock, "");
  } else if (out.includes("factory.startReactNative(")) {
    throw new Error("withIosSceneLifecycle: startReactNative block not found in expected form; template changed.");
  }

  return out;
}

function withIosSceneLifecycle(config) {
  config = addSceneManifest(config);
  return withAppDelegate(config, (cfg) => {
    if (cfg.modResults.language !== "swift") {
      throw new Error("withIosSceneLifecycle: expected a Swift AppDelegate.");
    }
    cfg.modResults.contents = patchAppDelegate(cfg.modResults.contents);
    return cfg;
  });
}

module.exports = withIosSceneLifecycle;
module.exports.patchAppDelegate = patchAppDelegate;
