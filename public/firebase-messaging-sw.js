/* eslint-disable no-undef */
importScripts("https://www.gstatic.com/firebasejs/12.14.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.14.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBN6qClTk28er9L_AoQnko6M8weNp4bLZk",
  authDomain: "user-management-admin-1128f.firebaseapp.com",
  projectId: "user-management-admin-1128f",
  storageBucket: "user-management-admin-1128f.firebasestorage.app",
  messagingSenderId: "536387058166",
  appId: "1:536387058166:web:0fad3e8ce885fde06d2fd7",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload?.notification?.title || payload?.data?.title || "Dholera Platform";
  const body = payload?.notification?.body || "New Dholera SIR briefing & plot update.";
  const slug = payload?.data?.slug || "";
  const targetUrl =
    payload?.fcmOptions?.link ||
    payload?.data?.url ||
    (slug ? `/blogs/${slug}` : "/blogs");

  const options = {
    body,
    icon: payload?.notification?.icon || "/logo.png",
    badge: "/logo.png",
    image: payload?.notification?.image || payload?.data?.imageUrl || undefined,
    data: { url: targetUrl, slug },
  };

  self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || "/blogs";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
