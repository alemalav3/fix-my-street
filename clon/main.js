const REPORTES = [
    {
        id: 101,
        titulo: "Bache profundo frente a parada principal",
        categoria: "Vías y pavimento",
        estado: "pendiente",
        estadoTexto: "Pendiente",
        zona: "Av. Francisco de Miranda, Chacao",
        coordenadas: "10.49580, -66.85370",
        fecha: "01/12/2026",
        descripcion: "Hundimiento de asfalto que ocupa medio canal derecho y dificulta el paso.",
        historial: [
            "01/12/2026 09:15 · Reporte recibido con fotografía y coordenadas GPS.",
            "01/12/2026 09:30 · En cola de moderación para validación."
        ]
    },
    {
        id: 102,
        titulo: "Luminaria pública apagada en esquina",
        categoria: "Alumbrado público",
        estado: "en_progreso",
        estadoTexto: "En progreso",
        zona: "Calle Sucre, Baruta",
        coordenadas: "10.43420, -66.87590",
        fecha: "30/11/2026",
        descripcion: "Poste sin iluminación nocturna en cruce peatonal.",
        historial: [
            "30/11/2026 19:40 · Reporte validado por moderación.",
            "01/12/2026 11:00 · Asignado a cuadrilla eléctrica."
        ]
    },
    {
        id: 103,
        titulo: "Rejilla de drenaje obstruida por sedimentos",
        categoria: "Drenajes y alcantarillas",
        estado: "resuelto",
        estadoTexto: "Resuelto",
        zona: "Av. Urdaneta, Libertador",
        coordenadas: "10.50610, -66.91460",
        fecha: "28/11/2026",
        descripcion: "Acumulación de agua tras lluvia ligera por obstrucción en sumidero.",
        historial: [
            "28/11/2026 14:10 · Reporte publicado.",
            "29/11/2026 16:45 · Limpieza completada y verificada en sitio."
        ]
    }
];

function iniciarInicio() {
    const btnGeo = document.getElementById("btn-geolocate");
    const inputUbicacion = document.getElementById("ubicacion");
    const estadoGeo = document.getElementById("estado-geo");
    const inputFoto = document.getElementById("foto");
    const previewFoto = document.getElementById("preview-foto");
    const formRapido = document.getElementById("form-rapido");

    if (!btnGeo) return;

    btnGeo.addEventListener("click", () => {
        if (!("geolocation" in navigator)) {
            estadoGeo.textContent = "Tu navegador no soporta geolocalización.";
            return;
        }

        estadoGeo.textContent = "Obteniendo coordenadas...";
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude.toFixed(5);
                const lng = pos.coords.longitude.toFixed(5);
                inputUbicacion.value = `${lat}, ${lng}`;
                estadoGeo.textContent = "Ubicación capturada.";
            },
            () => {
                estadoGeo.textContent = "No se pudo obtener el permiso de ubicación.";
            },
            { enableHighAccuracy: true, timeout: 8000 }
        );
    });

    let urlActual = null;
    if (inputFoto && previewFoto) {
        inputFoto.addEventListener("change", () => {
            const archivo = inputFoto.files && inputFoto.files[0];
            if (!archivo) return;
            if (urlActual) URL.revokeObjectURL(urlActual);
            urlActual = URL.createObjectURL(archivo);
            previewFoto.src = urlActual;
        });
    }

    if (formRapido) {
        formRapido.addEventListener("submit", (e) => {
            e.preventDefault();
            window.location.href = "./listado.html";
        });
    }
}

function iniciarListado() {
    const contenedor = document.getElementById("lista-reportes");
    const inputBusqueda = document.getElementById("filtro-busqueda");
    const selectEstado = document.getElementById("filtro-estado");

    if (!contenedor) return;

    function renderizar() {
        const texto = (inputBusqueda.value || "").toLowerCase().trim();
        const estado = selectEstado.value;

        const filtrados = REPORTES.filter((r) => {
            const coincideEstado = estado === "todos" || r.estado === estado;
            const coincideTexto =
                !texto ||
                r.titulo.toLowerCase().includes(texto) ||
                r.zona.toLowerCase().includes(texto) ||
                r.categoria.toLowerCase().includes(texto);
            return coincideEstado && coincideTexto;
        });

        if (filtrados.length === 0) {
            contenedor.innerHTML = `<article class="card"><p>No hay incidencias que coincidan con el filtro.</p></article>`;
            return;
        }

        contenedor.innerHTML = filtrados
            .map(
                (r) => `
        <article class="card">
          <span class="badge badge--${r.estado}">${r.estadoTexto}</span>
          <h2>${r.titulo}</h2>
          <p><strong>Categoría:</strong> ${r.categoria}</p>
          <p><strong>Zona:</strong> ${r.zona}</p>
          <p><strong>Coordenadas:</strong> ${r.coordenadas}</p>
          <a class="btn btn-primary" href="./detalle.html?id=${r.id}">Ver detalle</a>
        </article>
      `
            )
            .join("");
    }

    inputBusqueda.addEventListener("input", renderizar);
    selectEstado.addEventListener("change", renderizar);
    renderizar();
}

function iniciarDetalle() {
    const contenedor = document.getElementById("detalle-reporte");
    if (!contenedor) return;

    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id")) || 101;
    const reporte = REPORTES.find((r) => r.id === id);

    if (!reporte) {
        contenedor.innerHTML = `<article class="card"><h1>Incidencia no encontrada</h1><p>El reporte solicitado no existe.</p></article>`;
        return;
    }

    contenedor.innerHTML = `
    <article class="card">
      <span class="badge badge--${reporte.estado}">${reporte.estadoTexto}</span>
      <h1>${reporte.titulo}</h1>
      <p>${reporte.descripcion}</p>
      <p><strong>Categoría:</strong> ${reporte.categoria}</p>
      <p><strong>Zona:</strong> ${reporte.zona}</p>
      <p><strong>Coordenadas:</strong> ${reporte.coordenadas}</p>
      <p><strong>Fecha:</strong> ${reporte.fecha}</p>
    </article>
    <aside class="card">
      <h2>Seguimiento y moderación</h2>
      <ul>
        ${reporte.historial.map((paso) => `<li>${paso}</li>`).join("")}
      </ul>
    </aside>
  `;
}

iniciarInicio();
iniciarListado();
iniciarDetalle();