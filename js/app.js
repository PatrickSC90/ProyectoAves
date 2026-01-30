/* ==========================
   Bird Digital Guide - app.js
   Versión corregida completa
========================== */

let todasLasAves = [];
let mapaActual = null; // mapa global

document.addEventListener("DOMContentLoaded", function() {
  console.log("=== app.js INICIADO ===");

  const contenido = document.getElementById("contenido");
  if (!contenido) {
    console.error("ERROR: No se encontró #contenido en esta página");
    return;
  }

  const idioma = localStorage.getItem("idioma") || "en";
  console.log("Idioma:", idioma);

  actualizarTitulos(idioma);

  fetch("data/aves.json")
    .then(res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(aves => {
      todasLasAves = aves;
      procesarPaginaActual(aves, idioma);
    })
    .catch(err => {
      console.error("ERROR cargando aves.json:", err);
      mostrarErrorCarga(idioma, err);
    });
});

/* ==========================
   Detectar página actual
========================== */
function procesarPaginaActual(aves, idioma) {
  const url = new URL(window.location.href);
  const pathname = url.pathname;
  const searchParams = url.searchParams;

  if (pathname.includes("listado") || pathname.endsWith("listado.html")) {
    mostrarListado(aves, idioma);
  } else if (pathname.includes("ficha") || pathname.endsWith("ficha.html")) {
    const id = searchParams.get("id");
    if (id === null) {
      mostrarMensajeError(idioma === "es" ? "No se especificó qué ave mostrar" : "No bird specified");
      return;
    }
    const idNum = parseInt(id);
    if (isNaN(idNum)) {
      mostrarMensajeError(idioma === "es" ? "ID debe ser un número" : "ID must be a number");
      return;
    }
    mostrarFicha(aves, idioma, idNum);
  } else {
    console.log("Página desconocida:", pathname);
  }
}

/* ==========================
   Mostrar listado
========================== */
function mostrarListado(aves, idioma) {
  const contenido = document.getElementById("contenido");
  contenido.innerHTML = "";

  const container = document.createElement("div");
  container.style.padding = "20px";

  const titulo = document.createElement("h2");
  titulo.textContent = idioma === "es" ? "Selecciona un ave:" : "Select a bird:";
  titulo.style.textAlign = "center";
  titulo.style.color = "#2e8b57";
  titulo.style.marginBottom = "30px";
  container.appendChild(titulo);

  const ul = document.createElement("ul");
  ul.style.listStyle = "none";
  ul.style.padding = "0";
  ul.style.maxWidth = "600px";
  ul.style.margin = "0 auto";

  aves.forEach((ave, index) => {
    const li = document.createElement("li");
    li.style.margin = "12px 0";
    li.style.padding = "15px 20px";
    li.style.backgroundColor = "#f0f9f0";
    li.style.borderRadius = "10px";
    li.style.cursor = "pointer";
    li.style.transition = "all 0.3s";
    li.style.boxShadow = "0 3px 10px rgba(0,0,0,0.1)";
    li.style.fontSize = "1.1em";
    li.style.display = "flex";
    li.style.alignItems = "center";
    li.style.gap = "15px";

    const icono = document.createElement("span");
    icono.textContent = "🐦";
    icono.style.fontSize = "1.3em";

    const nombre = document.createElement("span");
    nombre.textContent = idioma === "es" ? ave.nombre_es : ave.nombre_en;
    nombre.style.flex = "1";

    const flecha = document.createElement("span");
    flecha.textContent = "→";
    flecha.style.color = "#2e8b57";
    flecha.style.fontWeight = "bold";

    li.appendChild(icono);
    li.appendChild(nombre);
    li.appendChild(flecha);

    li.onmouseover = () => {
      li.style.backgroundColor = "#e0f2e0";
      li.style.transform = "translateX(5px)";
      li.style.boxShadow = "0 5px 15px rgba(0,0,0,0.15)";
    };
    li.onmouseout = () => {
      li.style.backgroundColor = "#f0f9f0";
      li.style.transform = "translateX(0)";
      li.style.boxShadow = "0 3px 10px rgba(0,0,0,0.1)";
    };

    li.onclick = () => window.location.href = `ficha.html?id=${index}`;

    ul.appendChild(li);
  });

  container.appendChild(ul);
  contenido.appendChild(container);
}

/* ==========================
   Mostrar ficha de ave
========================== */
function mostrarFicha(aves, idioma, id) {
  const contenido = document.getElementById("contenido");
  if (id < 0 || id >= aves.length) {
    mostrarMensajeError(idioma === "es" ? "Ave no encontrada" : "Bird not found");
    return;
  }

  const ave = aves[id];

  contenido.innerHTML = `
    <div class="ficha">
      <h2>${idioma === "es" ? ave.nombre_es : ave.nombre_en}</h2>
      <div style="text-align:center; margin:20px 0;">
        <img src="${ave.imagen}" 
             alt="${idioma === "es" ? ave.nombre_es : ave.nombre_en}" 
             style="max-width: 100%; max-height: 300px; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.2);"
             onerror="this.src='img/aves/default.jpg';">
      </div>
      <p><strong>${idioma === "es" ? 'Nombre científico' : 'Scientific name'}:</strong> ${ave.cientifico}</p>
      <p><strong>${idioma === "es" ? 'Descripción' : 'Description'}:</strong> ${idioma === "es" ? ave.descripcion_es : ave.descripcion_en}</p>
      <p><strong>${idioma === "es" ? 'Hábitat' : 'Habitat'}:</strong> ${idioma === "es" ? ave.habitat_es : ave.habitat_en}</p>
      <p><strong>${idioma === "es" ? 'Dónde observarla' : 'Where to see'}:</strong> ${idioma === "es" ? ave.observacion_es : ave.observacion_en}</p>
      <p><strong>${idioma === "es" ? 'Temporada' : 'Season'}:</strong> ${idioma === "es" ? ave.temporada_es : ave.temporada_en}</p>
      <p><strong>${idioma === "es" ? 'Población' : 'Population'}:</strong> ${idioma === "es" ? ave.poblacion_es : ave.poblacion_en}</p>

      <div class="btn-navegacion" style="text-align:center; margin-top:20px;">
        <button class="btn" onclick="navegarAveAnterior(${id})" ${id === 0 ? 'disabled' : ''}>← ${idioma === "es" ? "Anterior" : "Previous"}</button>
        <a href="listado.html" class="btn">${idioma === "es" ? "Volver al listado" : "Back to list"}</a>
        <button class="btn" onclick="navegarAveSiguiente(${id})" ${id === aves.length - 1 ? 'disabled' : ''}>${idioma === "es" ? "Siguiente" : "Next"} →</button>
      </div>

      <div style="text-align:center; margin-top:15px;">
        <button class="btn" id="btnMapa">${idioma === "es" ? "🗺️ Ver mapa de distribución" : "🗺️ View map"}</button>
        <div id="opcionesMapa" style="display:none; margin-top:10px;">
          <button class="btn" id="btnQuijos">🗺️ ${idioma === "es" ? "Mapa de Quijos" : "Quijos Map"}</button>
          <button class="btn" id="btnNapo">🌎 ${idioma === "es" ? "Mapa Napo" : "Napo Map"}</button>
          <button class="btn" id="btnOcultarmapa">❌ ${idioma === "es" ? "Cerrar mapa" : "Close Map"}</button>
        </div>
        <div id="mapaHotspots" style="display:none; height:350px; width:90%; max-width:700px; margin:15px auto; border-radius:12px; box-shadow:0 8px 20px rgba(0,0,0,0.15);"></div>
      </div>
    </div>
  `;

  // ===== Botones mapa =====
  document.getElementById("btnMapa").onclick = () => {
    const panel = document.getElementById("opcionesMapa");
    panel.style.display = panel.style.display === "none" ? "block" : "none";
  };
  document.getElementById("btnOcultarmapa").onclick = () => {
    document.getElementById("opcionesMapa").style.display = "none";
    document.getElementById("mapaHotspots").style.display = "none";
  };
  document.getElementById("btnQuijos").onclick = () => mostrarMapaHotspots("quijos", ave);
  document.getElementById("btnNapo").onclick = () => mostrarMapaHotspots("napo", ave);
}

/* ==========================
   Mostrar mapa de hotspots
========================== */
function mostrarMapaHotspots(region, ave) {
  const mapaDiv = document.getElementById("mapaHotspots");
  mapaDiv.style.display = "block";

  if (mapaActual) mapaActual.remove();

  const centro = region === "quijos" ? [-0.45, -77.88] : [-0.65, -77.7];
  const zoom = region === "quijos" ? 13 : 8;

  mapaActual = L.map("mapaHotspots").setView(centro, zoom);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
  }).addTo(mapaActual);

  const icons = {
    observacion: L.icon({
      iconUrl: '/img/icons/marker-icon-blue.png',
      iconSize: [25,41],
      iconAnchor: [12,41],
      popupAnchor: [1,-34],
      shadowUrl: '/img/icons/marker-icon-shadow.png',
      shadowSize: [41,41],
      shadowAnchor: [12,41]
    }),
    nido: L.icon({
      iconUrl: '/img/icons/marker-icon-red.png',
      iconSize: [25,41],
      iconAnchor: [12,41],
      popupAnchor: [1,-34],
      shadowUrl: '/img/icons/marker-icon-shadow.png',
      shadowSize: [41,41],
      shadowAnchor: [12,41]
    })
  };

  const markersGroup = L.featureGroup();

  if (Array.isArray(ave.hotspots)) {
    ave.hotspots.forEach(hs => {
      const tipo = hs.tipo === "nido" ? "nido" : "observacion";
      const marker = L.marker(hs.coordenadas, { icon: icons[tipo] })
        .bindPopup(`<b>${localStorage.getItem("idioma")==="es"?hs.nombre_es:hs.nombre_en}</b><br>
                    <a href="ficha.html?id=${hs.id_ave}">${localStorage.getItem("idioma")==="es"?'Ver ficha del ave':'View bird info'}</a>`);
      marker.addTo(mapaActual);
      markersGroup.addLayer(marker);
    });
  }

  if (markersGroup.getLayers().length > 0) {
    mapaActual.fitBounds(markersGroup.getBounds().pad(0.2));
  }

  // Ruta ejemplo
  if (region === "quijos") {
    const ruta=[[-0.4583,-77.8935],[-0.4630,-77.9080],[-0.4720,-77.9200]];
    L.polyline(ruta, {color:"green", weight:4, opacity:0.7, dashArray:"5,5"}).addTo(mapaActual).bindPopup("Ruta principal");
  }
}

/* ==========================
   Navegación aves
========================== */
function navegarAveAnterior(idActual) {
  if (idActual > 0) window.location.href = `ficha.html?id=${idActual - 1}`;
}
function navegarAveSiguiente(idActual) {
  if (idActual < todasLasAves.length - 1) window.location.href = `ficha.html?id=${idActual + 1}`;
}

/* ==========================
   Títulos y mensajes
========================== */
function actualizarTitulos(idioma) {
  const tituloHeader = document.getElementById("titulo-header");
  if (tituloHeader) tituloHeader.textContent = idioma === "es" ? "Ficha del Ave" : "Bird Info";
}

function mostrarMensajeError(mensaje) {
  const contenido = document.getElementById("contenido");
  contenido.innerHTML = `<div style="text-align:center; padding:40px; color:red;">
    <h3>Error</h3>
    <p>${mensaje}</p>
    <a href="listado.html" class="btn" style="margin-top:20px;">← Volver al listado</a>
  </div>`;
}

function mostrarErrorCarga(idioma, error) {
  const contenido = document.getElementById("contenido");
  contenido.innerHTML = `<div style="text-align:center; padding:40px; color:red;">
    <h3>${idioma === "es" ? "Error de conexión" : "Connection error"}</h3>
    <p>${idioma === "es" ? "No se pudieron cargar los datos." : "Could not load data."}</p>
    <p><strong>${idioma === "es" ? "Detalles:" : "Details:"}</strong> ${error.message}</p>
    <p>${idioma === "es" ? "Verifica que el archivo data/aves.json exista." : "Check that data/aves.json file exists."}</p>
    <a href="index.html" class="btn" style="margin-top:20px;">${idioma === "es" ? "Volver al inicio" : "Back to home"}</a>
  </div>`;
}

/* ==========================
   PWA Service Worker
========================== */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('Service Worker registrado', reg))
      .catch(err => console.log('Error registrando SW:', err));
  });
}




