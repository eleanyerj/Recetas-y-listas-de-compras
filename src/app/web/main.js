import { ListaDoblementeEnlazada } from '../../shared/structures/linked-list.ts';
import { HistorialAcciones } from '../../shared/structures/stack.ts';
import { Cola } from '../../shared/structures/queue.ts';
import { TablaHash } from '../../shared/structures/hash-table.ts';
import { exportarACsv, importarDesdeCsv } from '../../shared/csv-handler.ts';

const RECETAS_INICIALES = [
  {
    id: "arepas-reina-pepiada",
    titulo: "Arepas rellenas de pollo y aguacate",
    categoria: "Desayuno",
    tiempo: "25 min",
    porcionesBase: 4,
    imagen: "Captura de pantalla 2026-11-19 192224.png",
    resumen: "Arepas doradas por fuera y suaves por dentro con relleno cremoso.",
    ingredientes: [
      { cantidad: 2, unidad: "tazas", nombre: "harina de maíz precocida" },
      { cantidad: 2.5, unidad: "tazas", nombre: "agua" },
      { cantidad: 1, unidad: "cucharadita", nombre: "sal" },
      { cantidad: 2, unidad: "tazas", nombre: "pollo desmechado" },
      { cantidad: 1, unidad: "unidad", nombre: "aguacate maduro" }
    ],
    pasos: [
      "Mezcla el agua y la sal, agrega la harina poco a poco y amasa hasta que quede suave.",
      "Forma discos y ásalos en budare o sartén hasta dorar ambos lados.",
      "Mezcla el pollo desmechado con aguacate, abre las arepas y rellena al gusto."
    ]
  },
  {
    id: "pabellon-casero",
    titulo: "Pabellón criollo",
    categoria: "Almuerzo",
    tiempo: "45 min",
    porcionesBase: 4,
    imagen: "Captura de pantalla 2026-11-19 192137.png",
    resumen: "Plato completo con carne mechada, caraotas negras, arroz blanco y tajadas.",
    ingredientes: [
      { cantidad: 1.5, unidad: "tazas", nombre: "arroz blanco cocido" },
      { cantidad: 2, unidad: "tazas", nombre: "caraotas negras guisadas" },
      { cantidad: 300, unidad: "g", nombre: "carne desmechada guisada" },
      { cantidad: 2, unidad: "unidades", nombre: "plátanos maduros en tajadas" }
    ],
    pasos: [
      "Fríe las tajadas de plátano maduro hasta dorar y escúrrelas en papel absorbente.",
      "Calienta por separado el arroz, las caraotas y la carne guisada.",
      "Sirve todo junto en el plato acompañado de las tajadas."
    ]
  },
  {
    id: "cachapas-maiz",
    titulo: "Cachapas de maíz tierno con queso",
    categoria: "Cena",
    tiempo: "30 min",
    porcionesBase: 4,
    imagen: "Captura de pantalla 2026-11-19 192826.png",
    resumen: "Tortas dulces y jugosas de maíz con queso fresco rallado o en lonjas.",
    ingredientes: [
      { cantidad: 4, unidad: "tazas", nombre: "granos de maíz tierno" },
      { cantidad: 2, unidad: "cucharadas", nombre: "azúcar" },
      { cantidad: 1, unidad: "pizca", nombre: "sal" },
      { cantidad: 200, unidad: "g", nombre: "queso blanco suave" }
    ],
    pasos: [
      "Licúa o muele el maíz con el azúcar, la sal y un toque de líquido hasta lograr una mezcla espesa.",
      "Vierte cucharones en sartén caliente con un poco de mantequilla y cocina hasta que salgan burbujas.",
      "Voltea, coloca el queso encima y dobla antes de servir."
    ]
  }
];

// --- ESTRUCTURAS DE DATOS DEL SPRINT 3 ---
let recetas = [...RECETAS_INICIALES];
const listaEnlazadaRecetas = new ListaDoblementeEnlazada();
let tablaHashRecetas = new TablaHash(1024);
const historial = new HistorialAcciones();
const colaNotificaciones = new Cola();

function sincronizarEstructuras() {
  while (!listaEnlazadaRecetas.estaVacia()) {
    listaEnlazadaRecetas.eliminarPrimero();
  }
  tablaHashRecetas = new TablaHash(1024);
  for (const receta of recetas) {
    listaEnlazadaRecetas.agregarAlFinal(receta);
    tablaHashRecetas.set(receta.id, receta);
  }
}

sincronizarEstructuras();

// --- H3.3 COLA: Notificaciones FIFO ---
let mostrandoNotificacion = false;

function notificar(mensaje) {
  colaNotificaciones.encolar(mensaje);
  procesarColaNotificaciones();
}

function procesarColaNotificaciones() {
  if (mostrandoNotificacion || colaNotificaciones.estaVacia()) return;

  mostrandoNotificacion = true;
  const texto = colaNotificaciones.desencolar();

  let banner = document.getElementById("banner-notificacion");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "banner-notificacion";
    banner.style.cssText =
      "position:fixed;bottom:20px;right:20px;background:#1e293b;color:#fff;padding:12px 18px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.25);z-index:9999;font-size:14px;";
    document.body.appendChild(banner);
  }

  banner.textContent = texto;
  banner.style.display = "block";

  setTimeout(() => {
    banner.style.display = "none";
    mostrandoNotificacion = false;
    procesarColaNotificaciones();
  }, 2600);
}

// --- RENDERIZADO ---
function formatearCantidad(valor) {
  const redondeado = Math.round(valor * 100) / 100;
  return Number.isInteger(redondeado) ? String(redondeado) : String(redondeado);
}

function renderizarIngredientes(ingredientes, porcionesBase, porcionesElegidas) {
  const factor = porcionesElegidas / porcionesBase;
  return ingredientes
    .map((ing) => {
      const cantidadAjustada = formatearCantidad(ing.cantidad * factor);
      return `<li>${cantidadAjustada} ${ing.unidad} de ${ing.nombre}</li>`;
    })
    .join("");
}

function crearTarjetaHTML(receta) {
  return `
    <article class="tarjeta" draggable="true" data-id="${receta.id}">
      <img class="tarjeta-img" src="${receta.imagen}" alt="${receta.titulo}" />
      <div class="tarjeta-cuerpo">
        <span class="etiqueta">${receta.categoria} · ${receta.tiempo}</span>
        <h3>${receta.titulo}</h3>
        <p>${receta.resumen}</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
          <a class="boton" href="recetas.html?id=${encodeURIComponent(receta.id)}">Ver receta</a>
          <button type="button" class="boton btn-eliminar" data-id="${receta.id}" style="background:#dc2626; border:none; cursor:pointer;">Eliminar</button>
        </div>
      </div>
    </article>
  `;
}

function eliminarRecetaPorId(id) {
  if (!id) return;
  historial.registrarEstado([...recetas]);
  recetas = recetas.filter((r) => r.id !== id);
  sincronizarEstructuras();
  iniciarPortada();
  iniciarBusqueda();
  notificar("Receta eliminada (pulsa Ctrl+Z para deshacer)");
}

function iniciarPortada() {
  const contenedor = document.getElementById("catalogo-recetas");
  if (!contenedor) return;

  let barraHerramientas = document.getElementById("barra-sprint3");
  if (!barraHerramientas) {
    barraHerramientas = document.createElement("div");
    barraHerramientas.id = "barra-sprint3";
    barraHerramientas.style.cssText =
      "display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px;align-items:center;";
    barraHerramientas.innerHTML = `
      <button type="button" id="btn-exportar-csv" class="boton" style="cursor:pointer;">Exportar CSV</button>
      <label class="boton" style="cursor:pointer;">
        Importar CSV
        <input type="file" id="input-importar-csv" accept=".csv" style="display:none;" />
      </label>
      <button type="button" id="btn-deshacer" class="boton" style="background:#475569;cursor:pointer;">Deshacer (Ctrl+Z)</button>
      <button type="button" id="btn-rehacer" class="boton" style="background:#475569;cursor:pointer;">Rehacer (Ctrl+Y)</button>
      <button type="button" id="btn-carga-masiva" class="boton" style="background:#0f766e;cursor:pointer;">Cargar 10.000 (Tabla Hash)</button>
      <label class="boton" style="background:#7c3aed;cursor:pointer;">
        📷 Tomar foto (Cámara)
        <input type="file" id="input-camara" accept="image/*" capture="environment" style="display:none;" />
      </label> 
    `;

    const panelHash = document.createElement("div");
    panelHash.id = "panel-tabla-hash";
    panelHash.style.cssText = "margin-bottom:20px;";

    // H6.2 — Zona de Arrastre (Drag & Drop) para armar lista rápida
    const zonaLista = document.createElement("div");
    zonaLista.id = "zona-drop-compras";
    zonaLista.style.cssText =
      "border:2px dashed #0f766e;border-radius:10px;padding:14px;margin-bottom:18px;background:#f0fdfa;";
    zonaLista.innerHTML = `
      <strong>🛒 Arrastra una receta aquí para agregar sus ingredientes a la lista rápida</strong>
      <ul id="lista-rapida-compras" style="margin:10px 0 0 18px;"></ul>
    `;

    contenedor.parentElement?.insertBefore(barraHerramientas, contenedor);
    contenedor.parentElement?.insertBefore(panelHash, contenedor);
    contenedor.parentElement?.insertBefore(zonaLista, contenedor);

    zonaLista.addEventListener("dragover", (e) => {
      e.preventDefault();
      zonaLista.style.background = "#ccfbf1";
    });

    zonaLista.addEventListener("dragleave", () => {
      zonaLista.style.background = "#f0fdfa";
    });

    zonaLista.addEventListener("drop", (e) => {
      e.preventDefault();
      zonaLista.style.background = "#f0fdfa";
      const idReceta = e.dataTransfer?.getData("text/plain");
      const receta = idReceta ? tablaHashRecetas.get(idReceta) : null;
      if (!receta) return;

      const ul = document.getElementById("lista-rapida-compras");
      if (ul) {
        for (const ing of receta.ingredientes) {
          const li = document.createElement("li");
          li.textContent = `${ing.cantidad} ${ing.unidad} de ${ing.nombre} (${receta.titulo})`;
          ul.appendChild(li);
        }
      }
      notificar(`Ingredientes de "${receta.titulo}" agregados a la lista`);
    });

    // Exportar CSV
    document.getElementById("btn-exportar-csv")?.addEventListener("click", () => {
      const filas = recetas.map((r) => ({
        id: r.id,
        nombre: r.titulo,
        categoria: r.categoria,
        cantidad: `${r.porcionesBase} porciones`
      }));
      const csv = exportarACsv(filas);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "recetas.csv";
      a.click();
      URL.revokeObjectURL(url);
      notificar("Catálogo exportado a recetas.csv");
    });

    // Importar CSV
    document.getElementById("input-importar-csv")?.addEventListener("change", async (e) => {
      const archivo = e.target.files?.[0];
      if (!archivo) return;

      const texto = await archivo.text();
      const importados = importarDesdeCsv(texto);
      if (importados.length > 0) {
        historial.registrarEstado([...recetas]);
        for (const item of importados) {
          recetas.push({
            id: item.id || `receta-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
            titulo: item.nombre,
            categoria: item.categoria || "Almuerzo",
            tiempo: "20 min",
            porcionesBase: 4,
            imagen: "Captura de pantalla 2026-11-19 192224.png",
            resumen: `Importado desde CSV (${item.cantidad})`,
            ingredientes: [{ cantidad: 1, unidad: "porción", nombre: item.nombre }],
            pasos: ["Preparar según indicaciones importadas."]
          });
        }
        sincronizarEstructuras();
        iniciarPortada();
        notificar(`${importados.length} recetas importadas desde CSV`);
      }
      e.target.value = "";
    });

    document.getElementById("btn-deshacer")?.addEventListener("click", ejecutarDeshacer);
    document.getElementById("btn-rehacer")?.addEventListener("click", ejecutarRehacer);
    // H6.3 — Periférico real: Cámara (funciona en PC y teléfono)
    const contenedorFoto = document.createElement("div");
    contenedorFoto.id = "vista-previa-camara";
    contenedorFoto.style.cssText = "margin-bottom:16px;";
    contenedor.parentElement?.insertBefore(contenedorFoto, contenedor);

    document.getElementById("input-camara")?.addEventListener("change", (e) => {
      const archivo = e.target.files?.[0];
      if (!archivo) return;

      const urlFoto = URL.createObjectURL(archivo);
      contenedorFoto.innerHTML = `
        <div style="background:#f5f3ff;border:1px solid #c4b5fd;border-radius:10px;padding:12px;">
          <strong>Foto capturada desde la cámara:</strong><br/>
          <img src="${urlFoto}" alt="Foto del plato" style="max-width:300px;margin-top:8px;border-radius:8px;" />
        </div>
      `;
      notificar("Foto capturada con el periférico de cámara");
    });
    // H3.4 & Bonus H3.5: Cargar 10.000 registros en Tabla Hash
    document.getElementById("btn-carga-masiva")?.addEventListener("click", () => {
      const inicio = performance.now();
      for (let i = 0; i < 10000; i++) {
        tablaHashRecetas.set(`receta_hash_${i}`, {
          id: `receta_hash_${i}`,
          titulo: `Receta autogenerada #${i}`,
          categoria: i % 2 === 0 ? "Almuerzo" : "Cena"
        });
      }
      const fin = performance.now();
      const tiempoMs = (fin - inicio).toFixed(2);

      let filasMuestra = "";
      for (let i = 0; i < 10; i++) {
        const reg = tablaHashRecetas.get(`receta_hash_${i}`);
        filasMuestra += `
          <tr>
            <td style="padding:6px 10px;border:1px solid #cbd5e1;">${reg.id}</td>
            <td style="padding:6px 10px;border:1px solid #cbd5e1;">${reg.titulo}</td>
            <td style="padding:6px 10px;border:1px solid #cbd5e1;">${reg.categoria}</td>
          </tr>
        `;
      }

      panelHash.innerHTML = `
        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:16px;">
          <h3 style="margin-top:0;">H3.4 — Tabla Hash Cargada (10.000 registros)</h3>
          <p>
            <strong>Total en TablaHash:</strong> ${tablaHashRecetas.tamano} registros |
            <strong>Cubetas (buckets):</strong> 1024 (colisiones resueltas por encadenamiento) |
            <strong>Tiempo de inserción:</strong> ${tiempoMs} ms
          </p>
          <table style="width:100%;border-collapse:collapse;background:#fff;font-size:14px;">
            <thead>
              <tr style="background:#e2e8f0;text-align:left;">
                <th style="padding:6px 10px;border:1px solid #cbd5e1;">Clave (ID)</th>
                <th style="padding:6px 10px;border:1px solid #cbd5e1;">Valor (Título)</th>
                <th style="padding:6px 10px;border:1px solid #cbd5e1;">Categoría</th>
              </tr>
            </thead>
            <tbody>${filasMuestra}</tbody>
          </table>
        </div>
      `;

      notificar(`10.000 registros cargados en TablaHash en ${tiempoMs} ms`);
    });
  }

  if (recetas.length === 0) {
    contenedor.innerHTML = "<p>No quedan recetas. Pulsa <strong>Ctrl + Z</strong> o el botón <strong>Deshacer</strong> para recuperarlas.</p>";
  } else {
    contenedor.innerHTML = recetas.map(crearTarjetaHTML).join("");
  }

  // Delegación de eventos para el botón Eliminar
  contenedor.onclick = (e) => {
    const botonEliminar = e.target.closest(".btn-eliminar");
    if (botonEliminar) {
      eliminarRecetaPorId(botonEliminar.getAttribute("data-id"));
    }
  };

  // H6.2 — Arrastrar (dragstart) y Gesto táctil (swipe)
  contenedor.querySelectorAll(".tarjeta").forEach((tarjeta) => {
    tarjeta.addEventListener("dragstart", (e) => {
      const id = tarjeta.getAttribute("data-id") || "";
      e.dataTransfer?.setData("text/plain", id);
    });

    let inicioX = 0;
    tarjeta.addEventListener("touchstart", (e) => {
      inicioX = e.changedTouches[0].clientX;
    }, { passive: true });

    tarjeta.addEventListener("touchend", (e) => {
      const finX = e.changedTouches[0].clientX;
      if (finX - inicioX < -70) {
        eliminarRecetaPorId(tarjeta.getAttribute("data-id"));
      }
    }, { passive: true });
  });
}

function iniciarDetalle() {
  const contenedor = document.getElementById("detalle-receta");
  if (!contenedor) return;

  const params = new URLSearchParams(window.location.search);
  const idParam = params.get("id");

  const receta = (idParam && tablaHashRecetas.get(idParam)) || recetas[0];
  if (!receta) {
    contenedor.innerHTML = "<p>No hay recetas disponibles.</p>";
    return;
  }

  const porcionesIniciales = receta.porcionesBase || 4;

  let nodoActual = listaEnlazadaRecetas.cabeza;
  while (nodoActual && nodoActual.valor.id !== receta.id) {
    nodoActual = nodoActual.siguiente;
  }
  const recetaAnterior = nodoActual?.anterior?.valor;
  const recetaSiguiente = nodoActual?.siguiente?.valor;

  contenedor.innerHTML = `
    <div style="display:flex; justify-content:space-between; margin-bottom:12px;">
      ${recetaAnterior ? `<a class="boton" href="recetas.html?id=${encodeURIComponent(recetaAnterior.id)}">← ${recetaAnterior.titulo}</a>` : '<span></span>'}
      ${recetaSiguiente ? `<a class="boton" href="recetas.html?id=${encodeURIComponent(recetaSiguiente.id)}">${recetaSiguiente.titulo} →</a>` : '<span></span>'}
    </div>

    <span class="etiqueta">${receta.categoria} · ${receta.tiempo}</span>
    <h1>${receta.titulo}</h1>
    <p>${receta.resumen}</p>
    <img class="tarjeta-img" src="${receta.imagen}" alt="${receta.titulo}" style="max-width: 600px; margin-top: 12px; border-radius: 10px;" />

    <div style="margin-top: 18px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
      <label for="selector-porciones"><strong>Porciones:</strong></label>
      <select id="selector-porciones" style="padding: 8px 10px; border-radius: 8px; border: 1px solid #cbd5e1;">
        <option value="2">2 porciones</option>
        <option value="4" selected>4 porciones</option>
        <option value="6">6 porciones</option>
      </select>
    </div>

    <h2>Ingredientes</h2>
    <ul id="lista-ingredientes">
      ${renderizarIngredientes(receta.ingredientes, porcionesIniciales, porcionesIniciales)}
    </ul>

    <h2>Preparación</h2>
    <ol>
      ${receta.pasos.map((paso) => `<li>${paso}</li>`).join("")}
    </ol>
  `;

  const selectorPorciones = document.getElementById("selector-porciones");
  const listaIngredientes = document.getElementById("lista-ingredientes");

  if (selectorPorciones && listaIngredientes) {
    selectorPorciones.addEventListener("change", () => {
      const nuevasPorciones = Number(selectorPorciones.value) || porcionesIniciales;
      listaIngredientes.innerHTML = renderizarIngredientes(
        receta.ingredientes,
        porcionesIniciales,
        nuevasPorciones
      );
    });
  }
}

function iniciarBusqueda() {
  const formulario = document.getElementById("form-busqueda");
  const inputTexto = document.getElementById("input-busqueda");
  const selectCategoria = document.getElementById("select-categoria");
  const contenedor = document.getElementById("resultados-busqueda");
  if (!contenedor) return;

  function actualizarResultados() {
    const texto = inputTexto ? inputTexto.value.trim().toLowerCase() : "";
    const categoria = selectCategoria ? selectCategoria.value : "todas";

    const filtradas = recetas.filter((receta) => {
      const coincideCategoria = categoria === "todas" || receta.categoria === categoria;
      const coincideTexto =
        !texto ||
        receta.titulo.toLowerCase().includes(texto) ||
        receta.resumen.toLowerCase().includes(texto) ||
        receta.ingredientes.some((ing) => ing.nombre.toLowerCase().includes(texto));

      return coincideCategoria && coincideTexto;
    });

    if (filtradas.length === 0) {
      contenedor.innerHTML = "<p>No se encontraron recetas con ese filtro.</p>";
      return;
    }

    contenedor.innerHTML = filtradas.map(crearTarjetaHTML).join("");
  }

  if (formulario) {
    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      actualizarResultados();
    });
  }

  if (inputTexto) inputTexto.addEventListener("input", actualizarResultados);
  if (selectCategoria) selectCategoria.addEventListener("change", actualizarResultados);

  contenedor.onclick = (e) => {
    const botonEliminar = e.target.closest(".btn-eliminar");
    if (botonEliminar) {
      eliminarRecetaPorId(botonEliminar.getAttribute("data-id"));
    }
  };

  actualizarResultados();
}

// --- H3.2 PILA: Ctrl+Z y Ctrl+Y ---
function ejecutarDeshacer() {
  const previo = historial.deshacer([...recetas]);
  if (previo !== null) {
    recetas = previo;
    sincronizarEstructuras();
    iniciarPortada();
    iniciarBusqueda();
    notificar("Acción deshecha (Ctrl+Z)");
  }
}

function ejecutarRehacer() {
  const siguiente = historial.rehacer([...recetas]);
  if (siguiente !== null) {
    recetas = siguiente;
    sincronizarEstructuras();
    iniciarPortada();
    iniciarBusqueda();
    notificar("Acción rehecha (Ctrl+Y)");
  }
}

// --- H6.2: Atajos de teclado ---
document.addEventListener("keydown", (evento) => {
  if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === "z") {
    evento.preventDefault();
    ejecutarDeshacer();
  }

  if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === "y") {
    evento.preventDefault();
    ejecutarRehacer();
  }

  if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === "k") {
    const input = document.getElementById("input-busqueda");
    if (input) {
      evento.preventDefault();
      input.focus();
      notificar("Buscador enfocado (Ctrl+K)");
    }
  }

  if (evento.key === "Escape") {
    const input = document.getElementById("input-busqueda");
    if (input && input.value) {
      input.value = "";
      input.dispatchEvent(new Event("input"));
      notificar("Búsqueda limpiada (Escape)");
    }
  }
});

document.addEventListener("DOMContentLoaded", () => {
  iniciarPortada();
  iniciarDetalle();
  iniciarBusqueda();
});

const authBox = document.getElementById('auth-box');
const authTitle = document.getElementById('auth-title');
const authForm = document.getElementById('auth-form');
const authNombre = document.getElementById('auth-nombre');
const authEmail = document.getElementById('auth-email');
const authPassword = document.getElementById('auth-password');
const authSubmit = document.getElementById('auth-submit');
const authToggle = document.getElementById('auth-toggle');
const authMsg = document.getElementById('auth-msg');
const userBar = document.getElementById('user-bar');
const userLabel = document.getElementById('user-label');
const btnLogout = document.getElementById('btn-logout');

let modoRegistro = false;

function actualizarVistaSesion() {
  const token = localStorage.getItem('token');
  const usuario = localStorage.getItem('usuario');
  if (token && usuario) {
    authBox.style.display = 'none';
    userBar.style.display = 'block';
    userLabel.textContent = `Sesión iniciada: ${usuario}`;
  } else {
    authBox.style.display = 'block';
    userBar.style.display = 'none';
  }
}

authToggle?.addEventListener('click', () => {
  modoRegistro = !modoRegistro;
  authTitle.textContent = modoRegistro ? 'Crear cuenta' : 'Iniciar sesión';
  authNombre.style.display = modoRegistro ? 'block' : 'none';
  authSubmit.textContent = modoRegistro ? 'Registrarme' : 'Entrar';
  authToggle.textContent = modoRegistro
    ? '¿Ya tienes cuenta? Inicia sesión'
    : '¿No tienes cuenta? Regístrate';
  authMsg.textContent = '';
});

authForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  authMsg.textContent = 'Procesando...';

  const endpoint = modoRegistro ? '/api/auth/registro' : '/api/auth/login';
  const payload = modoRegistro
    ? {
        nombre: authNombre.value.trim(),
        email: authEmail.value.trim(),
        password: authPassword.value,
      }
    : {
        email: authEmail.value.trim(),
        password: authPassword.value,
      };

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      authMsg.textContent = data.error || data.message || 'Error en la solicitud';
      return;
    }

    if (modoRegistro) {
      authMsg.textContent = 'Cuenta creada. Ahora inicia sesión.';
      authToggle.click();
    } else {
      localStorage.setItem('token', data.token || '');
      localStorage.setItem('usuario', `${data.usuario.nombre} (${data.usuario.rol})`);
      actualizarVistaSesion();
    }
  } catch {
    authMsg.textContent = 'No se pudo conectar con el servidor.';
  }
});

btnLogout?.addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  actualizarVistaSesion();
});

if (authBox && userBar) {
  actualizarVistaSesion();
}