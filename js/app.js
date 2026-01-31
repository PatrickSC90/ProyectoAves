/* ==========================
   Bird Digital Guide - app.js
   Versión corregida completa y segura (2026)
========================== */

/* ==========================
   RESET SW y CACHE (temporal)
========================== */


/* ==========================
   Variables globales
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
   Actualizar títulos según idioma
========================== */
function actualizarTitulos(idioma) {
  const tituloLista = document.getElementById("titulo-lista");
  if (tituloLista) tituloLista.textContent = idioma === "es" ? "Listado de aves" : "Bird List";
}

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
    const idParam = searchParams.get("id");
    if (!idParam) {
      mostrarMensajeError(idioma === "es" ? "No se especificó qué ave mostrar" : "No bird specified");
      return;
    }
    const idNum = parseInt(idParam);
    if (isNaN(idNum)) {
      mostrarMensajeError(idioma === "es" ? "ID debe ser un número" : "ID must be a number");
      return;
    }

    const ave = aves.find(a => a.id_ave === idNum);
    if (!ave) {
      mostrarMensajeError(idioma === "es" ? "Ave no encontrada" : "Bird not found");
      return;
    }

    mostrarFicha(aves, idioma, ave);
  } else {
    console.log("Página desconocida:", pathname);
  }
}

/* ==========================
   Mostrar listado de aves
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

  aves.forEach((ave) => {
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

    li.onclick = () => window.location.href = `ficha.html?id=${ave.id_ave}`;

    ul.appendChild(li);
  });

  container.appendChild(ul);
  contenido.appendChild(container);
}

/* ==========================
   Mostrar ficha de ave
========================== */
function mostrarFicha(aves, idioma, ave) {
  const contenido = document.getElementById("contenido");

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
        <button class="btn" onclick="navegarAveAnterior(${ave.id_ave})">${idioma === "es" ? "← Anterior" : "← Previous"}</button>
        <a href="listado.html" class="btn">${idioma === "es" ? "Volver al listado" : "Back to list"}</a>
        <button class="btn" onclick="navegarAveSiguiente(${ave.id_ave})">${idioma === "es" ? "Siguiente →" : "Next →"}</button>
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
   Navegación por ave
========================== */
function navegarAveAnterior(id_ave) {
  const idx = todasLasAves.findIndex(a => a.id_ave === id_ave);
  if (idx > 0) window.location.href = `ficha.html?id=${todasLasAves[idx - 1].id_ave}`;
}
function navegarAveSiguiente(id_ave) {
  const idx = todasLasAves.findIndex(a => a.id_ave === id_ave);
  if (idx < todasLasAves.length - 1) window.location.href = `ficha.html?id=${todasLasAves[idx + 1].id_ave}`;
}

/* ==========================
   Mostrar mapa de hotspots (sin PNGs)
========================== */
function mostrarMapaHotspots(region, ave) {
  if (typeof L === "undefined") {
    alert(localStorage.getItem("idioma") === "es" ? "El mapa no está disponible" : "Map not available");
    return;
  }

  const mapaDiv = document.getElementById("mapaHotspots");
  mapaDiv.style.display = "block";

  if (mapaActual) {
    mapaActual.remove();
    mapaActual = null;
  }

  const centro = region === "quijos" ? [-0.45, -77.88] : [-0.65, -77.7];
  const zoom = region === "quijos" ? 13 : 8;

  mapaActual = L.map("mapaHotspots").setView(centro, zoom);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
  }).addTo(mapaActual);

  if (Array.isArray(ave.hotspots)) {
    const markersGroup = L.featureGroup();
    ave.hotspots.forEach(hs => {
      if (!Array.isArray(hs.coordenadas)) return;

      const color = hs.tipo === "nido" ? "red" : "blue";

      L.circleMarker(hs.coordenadas, {
        radius: 8,
        color: color,
        fillColor: color,
        fillOpacity: 0.7
      })
      .bindPopup(`<b>${localStorage.getItem("idioma") === "es" ? hs.nombre_es : hs.nombre_en}</b>
                  <br><a href="ficha.html?id=${hs.id_ave}">
                  ${localStorage.getItem("idioma") === "es" ? "Ver ficha del ave" : "View bird info"}</a>`)
      .addTo(mapaActual)
      .bringToFront();

      markersGroup.addLayer(L.circleMarker(hs.coordenadas, {radius:0})); // dummy para fitBounds
    });

    if (markersGroup.getLayers().length > 0) mapaActual.fitBounds(markersGroup.getBounds().pad(0.2));
  }

  if (region === "quijos") {
    const ruta = [
      [-0.4583, -77.8935],
      [-0.4630, -77.9080],
      [-0.4720, -77.9200]
    ];
    L.polyline(ruta, { weight: 4, opacity: 0.7, dashArray: "5,5" })
      .addTo(mapaActual)
      .bindPopup("Ruta principal");
  }
}

/* ==========================
   Mensajes de error
========================== */
function mostrarMensajeError(msg) {
  const contenido = document.getElementById("contenido");
  if (contenido) contenido.innerHTML = `<p style="text-align:center; color:red; margin-top:20px;">${msg}</p>`;
}
function mostrarErrorCarga(idioma, err) {
  const msg = idioma === "es" ? "Error cargando datos" : "Error loading data";
  mostrarMensajeError(`${msg}: ${err}`);
}

/* ==========================
   PWA Service Worker (nuevo registro)
========================== */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('Service Worker registrado', reg))
      .catch(err => console.log('Error registrando SW:', err));
  });
}





