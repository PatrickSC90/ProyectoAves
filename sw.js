const CACHE_NAME = "bird-guide-v1";

const urlsToCache = [
  "/",
  "/index.html",
  "/listado.html",
  "/ficha.html",
  "/opciones.html",
  "/configuracion.html",
  "/mapa_quijos.html",
  "/mapa_napo.html",
  "/css/styles.css",
  "/js/app.js",
  "/data/aves.json",
  "/manifest.json",
  "/img/icon-192.png",
  "/img/icon-512.png",
  "/img/aves/default.jpg",
  "/img/aves/gorrion_cuellirrubro.jpg",
  "/img/aves/aguila_andina.jpg",
  "/img/aves/gallo_pena_andino.jpg",
  "/img/aves/quetzal_crestado.jpg",
  "/img/aves/momoto_andino.jpg",
  "/img/aves/lechuza_san_isidro.jpg",
  "/img/aves/trogon_enmascarado.jpg",
  "/img/aves/quetzal_cabeza_dorada.jpg",
  "/img/aves/oropendola_lomo_rojizo.jpg",
  "/img/aves/urraca_verde.jpg",
  "/img/aves/avefria_tero.jpg",
  "/img/aves/pato_torrentero.jpg"
];

self.addEventListener("install", event => {
  console.log("[SW] Instalando...");
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
      .catch(err => console.error("[SW] Error cacheando archivos locales:", err))
  );
});

self.addEventListener("activate", event => {
  console.log("[SW] Activando...");
  event.waitUntil(
    caches.keys().then(keys => 
      Promise.all(
        keys.map(key => {
          if(key !== CACHE_NAME) return caches.delete(key);
        })
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const requestURL = new URL(event.request.url);

  if(!requestURL.protocol.startsWith("http")) return;

  // Tiles OSM: cache dinámico
  if(requestURL.origin.includes("tile.openstreetmap.org")) {
    event.respondWith(
      caches.match(event.request).then(response => {
        if(response) return response;

        return fetch(event.request).then(res => {
          if(!res || !res.ok) return res;

          const resClone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, resClone));

          return res;
        }).catch(() => new Response("Offline: tile no disponible", {status:503}));
      })
    );
    return;
  }

  // Resto: cache primero
  event.respondWith(
    caches.match(event.request, {ignoreSearch:true}).then(response => {
      if(response) return response;

      return fetch(event.request).then(res => {
        if(!res || !res.ok) return res;

        const resClone = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, resClone));

        return res;
      }).catch(() => {
        if(event.request.destination === "image") return caches.match("/img/aves/default.jpg");
        if(event.request.destination === "document") return caches.match("/index.html");
      });
    })
  );
});












