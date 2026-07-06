const { withAppBuildGradle, withMainApplication, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

/**
 * Recursively copies a directory tree from src to dest.
 */
function copyRecursive(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  for (const item of fs.readdirSync(src)) {
    const srcPath = path.join(src, item);
    const destPath = path.join(dest, item);
    if (fs.statSync(srcPath).isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

const withMatterAndroid = (config) => {
  // ── 1. Add Google Home SDK + coroutine dependencies to app/build.gradle ──
  config = withAppBuildGradle(config, (mod) => {
    if (!mod.modResults.contents.includes('play-services-home')) {
      mod.modResults.contents = mod.modResults.contents.replace(
        /dependencies\s*\{/,
        `dependencies {\n    implementation 'com.google.android.gms:play-services-home:16.0.0'\n    implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.3'\n    implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-play-services:1.7.3'`
      );
    }
    return mod;
  });

  // ── 2. Copy Kotlin source files into android/app/src/ ──
  //    Avoids a separate Gradle library module so settings.gradle is never touched.
  //    The sources live in modules/matter-commissioner/android/src/ (permanent, in git)
  //    and are copied to the generated android/app/src/ on every prebuild.
  config = withDangerousMod(config, [
    'android',
    async (mod) => {
      const kotlinSrcDir = path.join(
        mod.modRequest.projectRoot,
        'modules',
        'matter-commissioner',
        'android',
        'src',
      );
      const appSrcDir = path.join(
        mod.modRequest.platformProjectRoot, // android/
        'app',
        'src',
      );

      if (fs.existsSync(kotlinSrcDir)) {
        copyRecursive(kotlinSrcDir, appSrcDir);
        console.log('[withMatterAndroid] ✅ Copied MatterCommissioner Kotlin sources → android/app/src/');
      } else {
        console.warn('[withMatterAndroid] ⚠️  Kotlin source dir not found:', kotlinSrcDir);
      }

      return mod;
    },
  ]);

  // ── 3. Register the package in MainApplication.kt ──
  config = withMainApplication(config, (mod) => {
    if (!mod.modResults.contents.includes('MatterCommissionerPackage')) {
      mod.modResults.contents = mod.modResults.contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(com.electromation.mattercommissioner.MatterCommissionerPackage())`
      );
    }
    return mod;
  });

  return config;
};

module.exports = withMatterAndroid;


