// TribalNova service worker: lets saved pages (the Offline Knowledge Library, Notifications) open without
// a network. Pages are fetched from the network first and fall back to the saved app shell;
// built files and images are served from the cache once saved. API calls are never cached.

const APP_CACHE = "tribalnova-app-v1";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith("tribalnova-app-") && name !== APP_CACHE).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function savedShell() {
  const cache = await caches.open(APP_CACHE);
  return (await cache.match("/index.html", { ignoreVary: true })) || Response.error();
}

// Tapping an alert shown by the Notifications page opens (or focuses) that page.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/notifications", self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const existing = windows.find((client) => client.url.startsWith(self.location.origin));
    if (existing) {
      await existing.focus();
      if (existing.url !== target && "navigate" in existing) await existing.navigate(target);
      return;
    }
    await self.clients.openWindow(target);
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api")) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(APP_CACHE);
          await cache.put("/index.html", response.clone());
        }
        return response;
      } catch {
        return savedShell();
      }
    })());
    return;
  }

  if (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/images/")) {
    event.respondWith((async () => {
      const cache = await caches.open(APP_CACHE);
      // Built files have unique names, so a saved copy is always right (ignore "Vary: Origin").
      const saved = await cache.match(request, { ignoreVary: true });
      if (saved) return saved;
      const response = await fetch(request);
      if (response.ok && response.type === "basic") await cache.put(request, response.clone());
      return response;
    })());
  }
});
