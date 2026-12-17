const CACHE_NAME = "djassa-abidjan-v6";
const CACHE_IMAGES = "djassa-images-v6";
const ASSETS_ESSENTIELS = ["/", "/annonces", "/offline.html", "/logo-djassa.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_ESSENTIELS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== CACHE_IMAGES)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);

  // 1. Cache Stale-While-Revalidate pour les photos d'annonces Supabase Storage
  if (
    url.hostname.endsWith("supabase.co") &&
    url.pathname.includes("/storage/v1/object/public/")
  ) {
    event.respondWith(
      caches.open(CACHE_IMAGES).then((cache) =>
        cache.match(event.request).then((cached) => {
          const fetchPromise = fetch(event.request)
            .then((networkRes) => {
              if (networkRes && networkRes.status === 200) {
                cache.put(event.request, networkRes.clone());
              }
              return networkRes;
            })
            .catch(() => cached);
          return cached || fetchPromise;
        })
      )
    );
    return;
  }
// --- FIN PARTIE 1 / 3 — PARTIE 1 OK ---
  if (url.origin !== self.location.origin) return;

  // Ne jamais mettre en cache les routes API, Admin ou Auth
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/auth") ||
    url.pathname.startsWith("/connexion") ||
    url.pathname.startsWith("/mon-compte")
  ) {
    return;
  }

  // 2. Navigation HTML : Network-First avec bascule rapide (2.5s) vers le cache sur 3G lente
  if (event.request.mode === "navigate") {
    event.respondWith(
      new Promise((resolve) => {
        let repondu = false;
        const timerFallback = setTimeout(() => {
          caches.match(event.request).then((cached) => {
            if (cached && !repondu) {
              repondu = true;
              resolve(cached);
            }
          });
        }, 2500);

        fetch(event.request)
          .then((res) => {
            clearTimeout(timerFallback);
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            if (!repondu) {
              repondu = true;
              resolve(res);
            }
          })
          .catch(() => {
            clearTimeout(timerFallback);
            if (!repondu) {
              repondu = true;
              caches
                .match(event.request)
                .then((r) => r || caches.match("/offline.html"))
                .then((fallback) => resolve(fallback));
            }
          });
      })
    );
    return;
  }

  // 3. Assets Next.js (_next/static) et icônes : Cache-First ultra-rapide
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname === "/offline.html" ||
    url.pathname === "/logo-djassa.png"
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        return (
          cached ||
          fetch(event.request).then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            return res;
          })
        );
      })
    );
  }
});
// --- FIN PARTIE 2 / 3 — PARTIE 2 OK ---
// --- WEB PUSH DJASSA ---
self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(data.title || "DJASSA", {
      body: data.body || "",
      icon: "/logo-djassa.png",
      badge: "/logo-djassa.png",
      tag: data.tag || "djassa-alert",
      renotify: true,
      requireInteraction: data.priority === "P0",
      data: { url: data.url || "/" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(targetUrl) && "focus" in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    self.registration.pushManager
      .subscribe(event.oldSubscription ? event.oldSubscription.options : { userVisibleOnly: true })
      .then((newSub) =>
        fetch("/api/push-refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            oldEndpoint: event.oldSubscription ? event.oldSubscription.endpoint : null,
            newSubscription: newSub.toJSON(),
          }),
        })
      )
      .catch(() => {})
  );
});
// --- FIN PARTIE 3 / 3 — PARTIE 3 OK ---
