const CACHE_NAME = "bird-info-cache-v2";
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
  "/img/icon-192.png",
  "/img/icon-512.png",
  "/img/icons/marker-icon-blue.png",
  "/img/icons/marker-icon-red.png",
  "/img/icons/marker-icon-shadow.png",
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
  "/img/aves/pato_torrentero.jpg",
  "/img/aves/default.png"
];

// Instalación SW
self.addEventListener("install", event => {
  console.log("SW: instalando...");
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .then(() => {
        console.log("SW: cache completo");
        return self.skipWaiting();
      })
      .catch(err => console.error("SW: error cacheando", err))
  );
});

// Activación
self.addEventListener("activate", event => {
  console.log("SW: activando...");
  event.waitUntil(
    caches.keys().then(keys => 
      Promise.all(keys.map(key => {
        if(key !== CACHE_NAME) return caches.delete(key);
      }))
    ).then(() => self.clients.claim())
  );
});

// Fetch
self.addEventListener("fetch", event => {
  const requestURL = new URL(event.request.url);

  // Tiles OpenStreetMap: cache dinámico
  if(requestURL.origin.includes("tile.openstreetmap.org")) {
    event.respondWith(
      caches.match(event.request).then(response => {
        return response || fetch(event.request).then(res =>
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, res.clone());
            return res;
          })
        ).catch(() => new Response("Offline: tile no disponible", {status:503}));
      })
    );
    return;
  }

  // Resto de requests: cache primero
  event.respondWith(
    caches.match(event.request).then(response => {
      if(response) return response;
      return fetch(event.request)
        .then(res => caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, res.clone());
          return res;
        }))
        .catch(() => {
          if(event.request.destination === "image") return caches.match("/img/aves/default.jpg");
          if(event.request.destination === "document") return caches.match("/index.html");
        });
    })
  );
});




