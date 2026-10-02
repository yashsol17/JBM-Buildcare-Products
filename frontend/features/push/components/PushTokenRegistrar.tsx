"use client";

import { useCallback, useEffect, useRef } from "react";

import { useAuth } from "@/features/auth/context/AuthContext";
import { registerPushToken } from "../api/push.api";

/**
 * The Android app wraps this site in a WebView and, once it has a device's
 * Expo push token, hands it to the page the same way it hands back a Google
 * sign-in result (see GoogleSignInButton): an injected CustomEvent, not a
 * request/response — the app may obtain the token before this component
 * mounts, or before anyone's logged in, so the token is cached in a ref and
 * (re-)sent to the backend as soon as a staff account is known.
 *
 *   app -> page: "jbm-push-token" event, detail { token }
 *
 * Renders nothing — mounted once in the staff shell (StaffTopBar) so it's
 * live on every admin/manager page without being tied to one screen.
 * No-ops entirely on the plain website, since the event never fires there.
 */
export default function PushTokenRegistrar() {
  const { user } = useAuth();
  const pendingToken = useRef<string | null>(null);
  const sentFor = useRef<string | null>(null);

  const trySend = useCallback(() => {
    const token = pendingToken.current;
    if (!token || !user || sentFor.current === token) return;

    sentFor.current = token;
    registerPushToken(token).catch(() => {
      // Best-effort — a failed registration just means this device won't get
      // the next push; nothing in the UI depends on it.
      sentFor.current = null;
    });
  }, [user]);

  useEffect(() => {
    const listener = (event: Event) => {
      const detail = (event as CustomEvent<{ token?: string }>).detail ?? {};
      if (detail.token) pendingToken.current = detail.token;
      trySend();
    };

    window.addEventListener("jbm-push-token", listener);
    return () => window.removeEventListener("jbm-push-token", listener);
  }, [trySend]);

  useEffect(() => {
    trySend();
  }, [trySend]);

  return null;
}
