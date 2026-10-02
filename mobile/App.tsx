import { StatusBar } from "expo-status-bar";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Image,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { WebView, type WebViewMessageEvent, type WebViewNavigation } from "react-native-webview";

// The whole app is the live website: anything changed on the site shows up
// here straight away, with no new app release.
//
// This has to be the real domain, not the *.vercel.app address: the API only
// allows requests from https://www.jbmbuildcare.com (CORS), so on any other
// address the page loads but every product/data request is blocked. Using
// the real domain also puts site and API (api.jbmbuildcare.com) on the same
// registrable domain, so login cookies are first-party.
const SITE_URL = "https://www.jbmbuildcare.com/";
const SITE_HOST = new URL(SITE_URL).host;

// Google refuses to show its sign-in page inside an embedded browser, so the
// site's own Google button can't work here. When the page is told it's running
// inside the app (NATIVE_FLAG_JS), it swaps that button for one that asks this
// app to run Google's native sign-in and hands the resulting ID token back —
// the same token, for the same client, that the website's button produces, so
// the backend login is unchanged. This is the WEB client ID (the one the
// backend verifies tokens against), not the Android one; the Android client
// (package + signing-key fingerprint) only has to exist in the same Google
// Cloud project.
const GOOGLE_WEB_CLIENT_ID = "184134439419-3ipbn13r7vmdvdme7fbmdre0ooeg5mke.apps.googleusercontent.com";
GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });

const NATIVE_FLAG_JS = `window.__JBM_NATIVE_APP__ = { googleSignIn: true }; true;`;

// Safety net for a page that ever sticks out past the right edge. The site
// paints the root element brand blue (so the area under the footer isn't
// white); if content overflows, Android zooms the whole page OUT to fit it and
// the strip beyond the shrunken page shows that blue as a column down the
// right side. (The header overflow that caused it in practice is fixed on the
// site itself; this stops any future one from doing the same.)
//
// Injected at document start:
//  - pins the viewport (no zoom-out below 1x, no pinch zoom);
//  - `overflow-x: clip` on html/body, which unlike `hidden` removes overflow
//    from the scrollable area and doesn't turn <body> into a scroll container
//    (so sticky headers keep working).
// The site's own scripts replace the <head> while hydrating, taking the meta
// tag and style with them, so the script watches the whole document and
// re-applies itself. Checked against the live site in headless Edge.
const FIT_SCREEN_JS = `
  (function () {
    if (window.__jbmFit) return;
    window.__jbmFit = true;

    var CONTENT = "width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no";
    var CSS = "html,body{overflow-x:clip !important;max-width:100% !important;}";

    function apply() {
      var head = document.head;
      if (!head) return;

      var meta = head.querySelector('meta[name="viewport"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", "viewport");
        head.appendChild(meta);
      }
      if (meta.getAttribute("content") !== CONTENT) meta.setAttribute("content", CONTENT);

      if (!document.getElementById("jbm-fit-style")) {
        var style = document.createElement("style");
        style.id = "jbm-fit-style";
        style.appendChild(document.createTextNode(CSS));
        head.appendChild(style);
      }
    }

    var queued = false;
    function schedule() {
      if (queued) return;
      queued = true;
      setTimeout(function () {
        queued = false;
        apply();
      }, 0);
    }

    // The site's own scripts replace the head while hydrating (and re-render
    // it later), taking the meta tag and style with it, so a watcher on the
    // original head isn't enough. Watch the whole document, re-reading
    // document.head each time; the work per pass is two lookups, coalesced
    // to one per tick.
    apply();
    new MutationObserver(schedule).observe(document, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["content"],
    });
  })();
  true;
`;

const BRAND = "#214B8F";

// Links that belong in another app (maps, WhatsApp, social) rather than
// inside this window. Everything else http(s) stays in, on purpose: paying
// through a bank or UPI page redirects through hosts we can't list in advance,
// and pulling one of those out of the app would break the payment.
const EXTERNAL_HOSTS = [
  "wa.me",
  "api.whatsapp.com",
  "maps.app.goo.gl",
  "goo.gl",
  "g.page",
  "instagram.com",
  "www.instagram.com",
  "facebook.com",
  "www.facebook.com",
  "youtube.com",
  "www.youtube.com",
  "youtu.be",
  "linkedin.com",
  "www.linkedin.com",
];

// Staff (admin/manager) notifications — new orders, and a reminder if one
// sits unfulfilled too long. Foreground display is on, since this app has no
// in-page toast of its own and a staff member looking at some other screen
// should still see it land.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Obtains this device's Expo push token, asking for notification permission
 * first if it hasn't been granted or denied yet. Returns null on a simulator
 * (no push capability), if permission is refused, or if anything about the
 * request fails — the app works fine without it, just without that one
 * device getting pushed to.
 */
async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (!Device.isDevice) return null;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: BRAND,
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  let status = existing.status;
  if (status !== "granted") {
    status = (await Notifications.requestPermissionsAsync()).status;
  }
  if (status !== "granted") return null;

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) return null;

  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return data;
  } catch {
    return null;
  }
}

const isExternal = (url: string): boolean => {
  const match = /^([a-z][a-z0-9+.-]*):/i.exec(url);
  const scheme = match?.[1].toLowerCase();

  if (!scheme) return false;
  // tel:, mailto:, whatsapp:, upi:, intent:, geo:, market:, sms: … all belong to other apps.
  if (scheme !== "http" && scheme !== "https") {
    return !["about", "data", "blob", "javascript"].includes(scheme);
  }

  try {
    const { host, pathname } = new URL(url);
    if (host === SITE_HOST) return false;
    if (host === "www.google.com" && pathname.startsWith("/maps")) return true;
    if (host === "maps.google.com") return true;
    return EXTERNAL_HOSTS.includes(host);
  } catch {
    return false;
  }
};

function Shell() {
  const insets = useSafeAreaInsets();
  const webRef = useRef<WebView>(null);
  const canGoBack = useRef(false);

  const [firstLoadDone, setFirstLoadDone] = useState(false);
  const [failed, setFailed] = useState(false);

  // Android's back button walks back through the site's own history, and only
  // leaves the app once there's nowhere left to go.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBack.current) {
        webRef.current?.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, []);

  const currentUrl = useRef(SITE_URL);
  const pushToken = useRef<string | null>(null);

  const isOurSite = (url: string) => {
    try {
      return new URL(url).host === SITE_HOST;
    } catch {
      return false;
    }
  };

  // Only our own pages may receive data pushed from the native side: the
  // WebView also loads bank and payment pages, and none of those should be
  // able to read a sign-in result or a push token meant for our backend.
  const sendEventToPage = useCallback((name: string, detail: Record<string, unknown>) => {
    if (!isOurSite(currentUrl.current)) return;
    webRef.current?.injectJavaScript(
      `window.dispatchEvent(new CustomEvent(${JSON.stringify(name)}, { detail: ${JSON.stringify(detail)} })); true;`
    );
  }, []);

  const onNavigationStateChange = useCallback(
    (nav: WebViewNavigation) => {
      canGoBack.current = nav.canGoBack;
      currentUrl.current = nav.url;
      // Re-sent on every page load of our own site (the page-side registrar
      // ignores a repeat of the same token), so it reaches the backend as
      // soon as someone's actually logged in, whichever order the login and
      // the token request happen to finish in.
      if (pushToken.current) sendEventToPage("jbm-push-token", { token: pushToken.current });
    },
    [sendEventToPage]
  );

  const replyToPage = useCallback(
    (detail: Record<string, unknown>) => sendEventToPage("jbm-google-result", detail),
    [sendEventToPage]
  );

  // Obtained once per app launch.
  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      pushToken.current = token;
      if (token) sendEventToPage("jbm-push-token", { token });
    });
  }, [sendEventToPage]);

  const onMessage = useCallback(
    async (event: WebViewMessageEvent) => {
      if (!isOurSite(event.nativeEvent.url)) return;

      let message: { type?: string } | null = null;
      try {
        message = JSON.parse(event.nativeEvent.data);
      } catch {
        return;
      }
      if (message?.type !== "google-signin") return;

      try {
        await GoogleSignin.hasPlayServices();
        const result = await GoogleSignin.signIn();

        if (result.type === "success" && result.data.idToken) {
          replyToPage({ idToken: result.data.idToken });
        } else {
          replyToPage({ cancelled: true });
        }
      } catch (error) {
        // Backing out of the account picker isn't a failure worth a message.
        if (isErrorWithCode(error) && error.code === statusCodes.SIGN_IN_CANCELLED) {
          replyToPage({ cancelled: true });
        } else {
          replyToPage({ error: isErrorWithCode(error) ? String(error.code) : "unknown" });
        }
      }
    },
    [replyToPage]
  );

  const openExternally = useCallback((url: string) => {
    Linking.openURL(url).catch(() => undefined);
  }, []);

  const retry = () => {
    setFailed(false);
    webRef.current?.reload();
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <StatusBar style="dark" />

      <WebView
        ref={webRef}
        source={{ uri: SITE_URL }}
        style={styles.web}
        // Login uses cookies set by the API on a different domain, so both
        // storage and third-party cookies have to be allowed.
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        pullToRefreshEnabled
        // Send EVERY link through onShouldStartLoadWithRequest below. By
        // default the library only lets http(s) through to it and, for any
        // other scheme (tel:, mailto:, upi:), asks Linking.canOpenURL first —
        // which on Android 11+ answers "no" for schemes the app hasn't
        // declared in its manifest, so call and email links did nothing.
        // Our handler opens them with Linking.openURL directly.
        originWhitelist={["*"]}
        // Honour the page's own viewport rules (turning this off makes
        // Android ignore them and pick its own shrink-to-fit), and keep
        // text at the site's designed size regardless of the phone's font
        // setting, which otherwise widens the header past the screen.
        scalesPageToFit
        textZoom={100}
        setBuiltInZoomControls={false}
        injectedJavaScriptBeforeContentLoaded={NATIVE_FLAG_JS + FIT_SCREEN_JS}
        // Payment pages may call window.open; keep those inside this window.
        setSupportMultipleWindows={false}
        allowsBackForwardNavigationGestures
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback
        onNavigationStateChange={onNavigationStateChange}
        onMessage={onMessage}
        onShouldStartLoadWithRequest={(request) => {
          if (isExternal(request.url)) {
            openExternally(request.url);
            return false;
          }
          return true;
        }}
        onLoadEnd={() => setFirstLoadDone(true)}
        onLoad={() => setFailed(false)}
        onError={() => setFailed(true)}
        onHttpError={(e) => {
          // Only a broken page load counts; a failed background API call
          // inside the site is the site's own business.
          if (e.nativeEvent.url.replace(/\/$/, "") === SITE_URL.replace(/\/$/, "")) setFailed(true);
        }}
      />

      {!firstLoadDone && !failed && (
        <View style={styles.splash}>
          <Image source={require("./assets/splash-icon.png")} style={styles.splashLogo} resizeMode="contain" />
          <ActivityIndicator color={BRAND} style={{ marginTop: 8 }} />
        </View>
      )}

      {failed && (
        <View style={styles.splash}>
          <Text style={styles.errorTitle}>Can't reach JBM Buildcare</Text>
          <Text style={styles.errorText}>Check your internet connection and try again.</Text>
          <Pressable style={styles.retry} onPress={retry}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Shell />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFFFFF" },
  web: { flex: 1, backgroundColor: "#FFFFFF" },
  splash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  splashLogo: { width: 160, height: 160 },
  errorTitle: { fontSize: 18, fontWeight: "700", color: "#0F172A" },
  errorText: { fontSize: 14, color: "#64748B", marginTop: 6, textAlign: "center" },
  retry: { marginTop: 20, backgroundColor: BRAND, borderRadius: 12, paddingHorizontal: 22, paddingVertical: 12 },
  retryText: { color: "#FFFFFF", fontWeight: "700" },
});
