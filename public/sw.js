/* Celora service worker: web push only (no caching, so it can never serve a stale site). */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch { d = { title: "Celora", body: event.data ? event.data.text() : "" }; }
  const title = String(d.title || "Celora").slice(0, 120);
  event.waitUntil(
    self.registration.showNotification(title, {
      body: String(d.body || "").slice(0, 300),
      icon: d.icon || "/favicon.svg",
      badge: "/favicon.svg",
      image: d.image || undefined,
      tag: d.topic || "celora",
      renotify: false,
      data: { url: typeof d.url === "string" && d.url.startsWith("/") ? d.url : "/", c: d.c || "" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const { url = "/", c = "" } = event.notification.data || {};
  // the page reports the click (?pc=<campaign>) so the worker never needs to know the API address
  const target = new URL(url, self.location.origin);
  if (c) target.searchParams.set("pc", c);
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const w of list) {
        if ("focus" in w && w.url.startsWith(self.location.origin)) { w.navigate(target.href); return w.focus(); }
      }
      return self.clients.openWindow(target.href);
    })
  );
});
