# JBM Buildcare — Android app

A thin app shell (Expo + `react-native-webview`) that opens the live website,
`https://jbm-buildcare-products-frontend.vercel.app/`. Website changes show up in
the app immediately; the app only needs rebuilding to change the shell itself
(icon, name, the site URL in `App.tsx`, link handling).

## Build an installable APK (Windows)

Needs Node, Android Studio (its SDK + bundled JDK).

```bash
cd mobile
npm install
npx expo prebuild --platform android --clean --no-install   # generates ./android (git-ignored)
```

Then, from `mobile/android`:

1. Create `local.properties` with **forward slashes**:
   `sdk.dir=C:/Users/<you>/AppData/Local/Android/Sdk`
   (backslashes make Gradle fail with "Invalid file path").
2. Point at Android Studio's JDK and build (arm64 only covers current phones):

```bash
export JAVA_HOME="/c/Program Files/Android/Android Studio/jbr"
export ANDROID_HOME="/c/Users/<you>/AppData/Local/Android/Sdk"
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

The APK is `android/app/build/outputs/apk/release/app-release.apk`. It is signed
with the debug key, which is fine for sideloading but **not** for the Play
Store — a Play release needs its own upload keystore.

## Known limits of a website-in-an-app

- Google sign-in is blocked by Google inside embedded browsers; email + password works.
- Blob/client-generated file downloads (e.g. PDF invoices) may not work in the WebView.
