"use client";

import { getMessaging, getToken, isSupported, onMessage } from "firebase/messaging";
import { app } from "@/lib/firebase";
import { apiClient, getStoredUserToken } from "@/lib/api";

const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || "";

export async function isWebPushSupported() {
  if (typeof window === "undefined") return false;
  if (!("Notification" in window) || !("serviceWorker" in navigator)) return false;
  try {
    return await isSupported();
  } catch {
    return false;
  }
}

export function getNotificationPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}

export async function enableChromeWebPush() {
  const supported = await isWebPushSupported();
  if (!supported) {
    return {
      ok: false,
      reason: "unsupported",
      message: "Chrome push notifications are not supported in this browser.",
    };
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    return {
      ok: false,
      reason: permission,
      message:
        permission === "denied"
          ? "Notifications are blocked in Chrome site settings. Click the lock icon next to the URL to allow."
          : "Notification permission was dismissed.",
    };
  }

  if (!VAPID_KEY) {
    return {
      ok: false,
      reason: "missing_vapid_key",
      message:
        "Browser permission granted, but NEXT_PUBLIC_FIREBASE_VAPID_KEY is not configured yet for Chrome Web Push.",
    };
  }

  try {
    const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    const messaging = getMessaging(app);
    const fcmToken = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration,
    });

    if (!fcmToken) {
      return {
        ok: false,
        reason: "no_token",
        message: "Could not obtain a Chrome push token.",
      };
    }

    const userToken = getStoredUserToken();
    const headers = userToken ? { Authorization: `Bearer ${userToken}` } : undefined;
    await apiClient.post(
      "/preferences/web-push/subscribe",
      { fcmToken },
      headers ? { headers } : undefined
    );

    if (typeof window !== "undefined") {
      localStorage.setItem("dholera_web_push_enabled", "1");
    }

    return { ok: true, fcmToken };
  } catch (err) {
    return {
      ok: false,
      reason: "error",
      message: err?.message || "Failed to enable Chrome notifications.",
    };
  }
}

export async function subscribeForegroundWebPush(onPayload) {
  const supported = await isWebPushSupported();
  if (!supported || Notification.permission !== "granted" || !VAPID_KEY) {
    return () => {};
  }
  try {
    const messaging = getMessaging(app);
    return onMessage(messaging, (payload) => {
      if (typeof onPayload === "function") {
        onPayload(payload);
      }
    });
  } catch {
    return () => {};
  }
}
