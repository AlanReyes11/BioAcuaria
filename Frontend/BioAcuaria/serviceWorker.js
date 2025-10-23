const CACHE_NAME = "bioacuaria-cache-v3";

const appShell = [
  "./index.html",
  "./manifest.json",
  "./screens/login.html",
  "./screens/dashboard_admin.html",
  "./screens/admin_groups.html",
  "./screens/admin_users.html",
  "./screens/home.html",
  "./styles.css",
  "./css/style_admin.css",
  "./css/style_login.css",
  "./css/dashboard_admin.css",
  "./css/style_home.css",
  "./js/main.js",
  "./js/login.js",
  "./js/admin_groups.js",
  "./js/dashboard_admin.js",
  "./js/admin_users.js",
  "./assets/logo.png",
  "./assets/fondo.jpg",
  "./assets/Fondo-mainpage.jpg",
  "./assets/icons/userIcon.svg",
  "./assets/icons/groupsIcon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  console.log("Instalando serviceWorker");
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const file of appShell) {
        try {
          await cache.add(file);
          console.log(`Almacenado: ${file}`);
        } catch (err) {
          console.warn(`No se pudo almacenar: ${file}`, err);
        }
      }
    })
  );
});

self.addEventListener("activate", (event) => {
  console.log("Service Worker activado");
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  return self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.url.includes("/api/")) {
    return;
  }

  event.respondWith(
    caches.match(request).then((response) => {
      return response || fetch(request);
    })
  );
});
