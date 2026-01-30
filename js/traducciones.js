document.addEventListener("DOMContentLoaded", () => {
  const contenido = document.getElementById("contenido");
  if (!contenido) return;

  const idioma = localStorage.getItem("idioma") || "en";

  fetch("data/aves.json")
    .then(res => res.json())
    .then(aves => {
      if (window.location.pathname.includes("listado")) {
        mostrarListado(aves);
      }

      if (window.location.pathname.includes("ficha")) {
        mostrarFicha(aves);
      }
    })
    .catch(err => {
      contenido.innerHTML = "<p>Error cargando datos</p>";
      console.error(err);
    });

  // =====================
  // LISTADO
  // =====================
  function mostrarListado(aves) {
    const ul = document.createElement("ul");

    aves.forEach((ave, index) => {
      const li = document.createElement("li");

      const item = document.createElement("span");
      item.className = "item-ave";
      item.textContent = idioma === "es" ? ave.nombre_es : ave.nombre_en;

      item.onclick = () => {
        window.location.href = `ficha.html?id=${index}`;
      };

      li.appendChild(item);
      ul.appendChild(li);
    });

    contenido.appendChild(ul);
  }

  // =====================
  // FICHA
  // =====================
  function mostrarFicha(aves) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const ave = aves[id];

    if (!ave) {
      contenido.innerHTML =
        idioma === "es" ? "<p>Ave no encontrada</p>" : "<p>Bird not found</p>";
      return;
    }

    contenido.innerHTML = `
      <div class="ficha">
        <h2>${idioma === "es" ? ave.nombre_es : ave.nombre_en}</h2>

        <img src="${ave.imagen}" 
             alt="${idioma === "es" ? ave.nombre_es : ave.nombre_en}"
             onerror="this.style.display='none'">

        <p><strong>${idioma === "es" ? "Nombre científico" : "Scientific name"}:</strong> ${ave.cientifico}</p>

        <p><strong>${idioma === "es" ? "Descripción" : "Description"}:</strong>
        ${idioma === "es" ? ave.descripcion_es : ave.descripcion_en}</p>

        <p><strong>${idioma === "es" ? "Hábitat" : "Habitat"}:</strong>
        ${idioma === "es" ? ave.habitat_es : ave.habitat_en}</p>

        <p><strong>${idioma === "es" ? "Dónde observarla" : "Where to see"}:</strong>
        ${idioma === "es" ? ave.observacion_es : ave.observacion_en}</p>

        <div style="display:flex; justify-content:space-between; margin-top:25px;">
          <a href="listado.html" class="btn">${idioma === "es" ? "← Volver" : "← Back"}</a>
          <a href="index.html" class="btn">🏠 ${idioma === "es" ? "Inicio" : "Home"}</a>
        </div>
      </div>
    `;
  }
});

