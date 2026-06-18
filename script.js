const dolarReferencia = 1250;
const instagramUrl = "https://www.instagram.com/direct/t/17843303906282727/";

// CONFIGURACIÓN DE RUTAS GOOGLE SHEETS
const stockSheetUrl = "https://docs.google.com/spreadsheets/d/1HRPiK0KSvysVYEW15cDq862jaJcfgXtDGZ-Fjc7p8kA/export?format=csv&gid=551975215";

const URL_RIFAS = "https://docs.google.com/spreadsheets/d/1HRPiK0KSvysVYEW15cDq862jaJcfgXtDGZ-Fjc7p8kA/export?format=csv&gid=768167741"; 

const tiempoActualizacion = 30000;

// SISTEMA DE PAGINACIÓN
let paginaActual = 1;
const productosPorPagina = 12; 

const skinsLocales = [
    { nombre: "AK-47 | Herencia", precio: 185000, imagen: "img/ak-herencia.jpg", desgaste: "MW", float: "0.09", tipo: "Rifle" },
    { nombre: "Glock-18 | Gamma Doppler", precio: 95000, imagen: "img/glock.jpg", desgaste: "FN", float: "0.03", tipo: "Pistola" },
    { nombre: "Skeleton Knife | Fade", precio: 2250000, imagen: "img/skeletonfade.jpg", desgaste: "FN", float: "0.02", tipo: "Cuchillo" }
];

let skins = [...skinsLocales];
let carrito = [];

const listaProductos = document.getElementById("lista-productos");
const contadorProductos = document.getElementById("contador-productos");
const paginacionContainer = document.getElementById("paginacion");
const buscar = document.getElementById("buscar");
const precioMin = document.getElementById("precio-min");
const precioMax = document.getElementById("precio-max");
const ordenar = document.getElementById("ordenar");
const moneda = document.getElementById("moneda");
const desgasteBotones = document.querySelectorAll("[data-wear]");
const categoriaBotones = document.querySelectorAll("[data-category]");

const cartPanel = document.getElementById("cart-panel");
const cartOverlay = document.getElementById("cart-overlay");
const abrirCartBtn = document.getElementById("abrir-cart-btn");
const cerrarCartBtn = document.getElementById("cerrar-cart-btn");
const contadorCart = document.getElementById("contador-cart");
const cartItemsContainer = document.getElementById("cart-items");
const cartTotalPrecio = document.getElementById("cart-total-precio");
const tradeLinkInput = document.getElementById("trade-link-input");
const finalizarCompraBtn = document.getElementById("finalizar-compra-btn");

let desgasteActivo = "todos";
let categoriaActiva = "todos";

const formatoPesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
const formatoDolares = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function precioPrincipal(precio) {
    if (moneda && moneda.value === "USD") return formatoDolares.format(precio / dolarReferencia);
    return formatoPesos.format(precio);
}

function precioSecundario(precio) {
    if (moneda && moneda.value === "USD") return formatoPesos.format(precio);
    return formatoDolares.format(precio / dolarReferencia);
}

function normalizar(texto) { 
    return String(texto || "").toLowerCase().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); 
}

function normalizarCategoria(tipo) {
    const valor = normalizar(tipo);
    const categorias = {
        cuchillo: "cuchillos", cuchillos: "cuchillos", knife: "cuchillos", knives: "cuchillos",
        guante: "guantes", guantes: "guantes", glove: "guantes", gloves: "guantes",
        rifle: "rifles", rifles: "rifles", pistola: "pistolas", pistolas: "pistolas",
        subfusil: "subfusiles", subfusiles: "subfusiles", pesada: "pesadas", pesadas: "pesadas",
        agente: "agentes", agentes: "agentes", kit: "kits", kits: "kits", pines: "pines", pin: "pines"
    };
    return categorias[valor] || valor;
}

function categoriaPorNombre(nombre) {
    const valor = normalizar(nombre);
    const reglas = [
        { categoria: "cuchillos", palabras: ["knife", "cuchillo", "karambit", "bayonet", "butterfly", "talon", "stiletto"] },
        { categoria: "guantes", palabras: ["gloves", "guantes", "hand wraps", "sport gloves", "specialist", "moto", "driver"] },
        { categoria: "rifles", palabras: ["ak-47", "ak47", "m4a4", "m4a1", "awp", "aug", "sg 553", "famas", "galil", "ssg"] },
        { categoria: "pistolas", palabras: ["glock", "usp", "p2000", "deagle", "desert eagle", "p250", "five-seven", "tec-9"] },
        { categoria: "subfusiles", palabras: ["mp9", "mac-10", "mp7", "mp5", "ump-45", "p90", "bizon"] },
        { categoria: "pesadas", palabras: ["nova", "xm1014", "mag-7", "negev", "m249"] },
        { categoria: "agentes", palabras: ["agent", "agente", "operator"] },
        { categoria: "kits", palabras: ["kit", "music kit", "musica"] },
        { categoria: "pines", palabras: ["pin", "pins"] }
    ];
    const regla = reglas.find((item) => item.palabras.some((palabra) => valor.includes(palabra)));
    return regla?.categoria || "otros";
}

function categoriaSkin(skin) {
    const categoriaTipo = normalizarCategoria(skin.tipo);
    if (categoriaTipo && categoriaTipo !== "skin") return categoriaTipo;
    return categoriaPorNombre(skin.nombre);
}

function nombreCategoria(categoria) {
    const nombres = { cuchillos: "Cuchillo", guantes: "Guantes", rifles: "Rifle", pistolas: "Pistola", subfusiles: "Subfusil", pesadas: "Pesada", agentes: "Agente", kits: "Kit", pines: "Pin" };
    return nombres[categoria] || "Skin";
}

function parsearCSV(csv) {
    const filas = []; let fila = []; let celda = ""; let dentroDeComillas = false;
    for (let i = 0; i < csv.length; i++) {
        const caracter = csv[i]; const siguiente = csv[i + 1];
        if (caracter === '"' && dentroDeComillas && siguiente === '"') { celda += '"'; i++; }
        else if (caracter === '"') { dentroDeComillas = !dentroDeComillas; }
        else if (caracter === "," && !dentroDeComillas) { fila.push(celda); celda = ""; }
        else if ((caracter === "\n" || caracter === "\r") && !dentroDeComillas) {
            if (caracter === "\r" && siguiente === "\n") i++;
            fila.push(celda); filas.push(fila); fila = []; celda = "";
        } else { celda += caracter; }
    }
    if (celda || fila.length) { fila.push(celda); filas.push(fila); }
    return filas.filter((item) => item.some((valor) => valor.trim() !== ""));
}

// ADAPTADO COMPLETO A TUS EXCEL (Nombre, Exterior, Precio, Float, imágen)
function convertirStock(csv) {
    const filas = parsearCSV(csv);
    if (!filas.length) return [];
    
    const encabezados = filas.shift().map((item) => item.trim());
    
    return filas.map((fila) => {
        const item = {};
        encabezados.forEach((encabezado, index) => { 
            if (encabezado) item[encabezado] = fila[index]?.trim() || ""; 
        });
        
        const nombreS = item["Nombre"] || "";
        const desgasteS = item["Exterior"] || "-";
        const precioS = Number(String(item["Precio"] || "").replace(/[^\d]/g, "")) || 0;
        const floatS = item["Float"] || "-";
        const imagenS = item["imágen"] || ""; 

        return {
            nombre: nombreS,
            precio: precioS,
            imagen: imagenS,
            desgaste: String(desgasteS).toUpperCase(), 
            float: floatS,
            tipo: "Skin" 
        };
    }).filter((skin) => skin.nombre && skin.precio); 
}

async function cargarStockDesdeSheets() {
    if (!stockSheetUrl) return;
    try {
        const respuesta = await fetch(`${stockSheetUrl}&cache=${Date.now()}`);
        if (!respuesta.ok) throw new Error("Error HTTP");
        const csv = await respuesta.text();
        const stockActualizado = convertirStock(csv);
        if (stockActualizado.length > 0) { 
            skins = stockActualizado; 
            mostrarSkins(); 
        }
    } catch (error) { 
        console.warn("Usando stock local.", error); 
        mostrarSkins();
    }
}

async function cargarRifaActiva() {
    if (!URL_RIFAS) return;
    try {
        const respuesta = await fetch(`${URL_RIFAS}&cache=${Date.now()}`);
        if (!respuesta.ok) throw new Error("Error al conectar con las rifas");
        
        const datosCSV = await respuesta.text();
        const filas = parsearCSV(datosCSV); // Usa el parseador de celdas oficial
        
        if (filas.length < 2) return; // Si no hay datos abajo de los títulos, salta

        // Limpiamos los títulos de tu captura: "Titulo", "Descripcion", "LinkInstagram"
        const encabezados = filas[0].map(item => item.trim());
        const valores = filas[1];

        const itemRifa = {};
        encabezados.forEach((encabezado, index) => {
            if (encabezado) itemRifa[encabezado] = valores[index]?.trim() || "";
        });

        const titulo = itemRifa["Titulo"] || "";
        const descripcion = itemRifa["Descripcion"] || "";
        const linkInstagram = itemRifa["LinkInstagram"] || "";

        const contenedorRifa = document.getElementById("contenido-rifa");
        if (contenedorRifa && titulo) {
            contenedorRifa.innerHTML = `
                <div class="card-rifa-interior">
                    <h3>🎁 ${titulo}</h3>
                    <p>${descripcion}</p>
                    <a href="${linkInstagram}" target="_blank" rel="noopener" class="btn-rifa-instagram">
                        🎯 Participar en Instagram
                    </a>
                </div>
            `;
        }
    } catch (error) { 
        console.warn("Rifas en espera o cargando...", error); 
    }
}


function obtenerSkinsFiltradas() {
    const busqueda = buscar ? normalizar(buscar.value) : "";
    const minimo = precioMin ? Number(precioMin.value) || 0 : 0;
    const maximo = precioMax ? Number(precioMax.value) || Infinity : Infinity;

    const filtradas = skins.filter((skin) => {
        const coincideTexto = normalizar(skin.nombre).includes(busqueda) || normalizar(skin.tipo).includes(busqueda);
        const coincidePrecio = skin.precio >= minimo && skin.precio <= maximo;
        const coincideDesgaste = desgasteActivo === "todos" || skin.desgaste === desgasteActivo;
        const coincideCategoria = categoriaActiva === "todos" || categoriaSkin(skin) === categoriaActiva;
        return coincideTexto && coincidePrecio && coincideDesgaste && coincideCategoria;
    });

    if (ordenar) {
        if (ordenar.value === "mayor") return filtradas.sort((a, b) => b.precio - a.precio);
        if (ordenar.value === "menor") return filtradas.sort((a, b) => a.precio - b.precio);
        if (ordenar.value === "nombre") return filtradas.sort((a, b) => a.nombre.localeCompare(b.nombre));
    }
    return filtradas;
}

// MOSTRAR SKINS BLINDADO (No se rompe si falta algo en el HTML)
function mostrarSkins() {
    if (!listaProductos) return;
    const skinsFiltradas = obtenerSkinsFiltradas();

    if (contadorProductos) {
        contadorProductos.textContent = `${skinsFiltradas.length} producto${skinsFiltradas.length === 1 ? "" : "s"}`;
    }

    if (skinsFiltradas.length === 0) {
        listaProductos.innerHTML = `<div class="sin-resultados">No encontramos skins con esos filtros.</div>`;
        if (paginacionContainer) paginacionContainer.innerHTML = "";
        return;
    }

    const totalPaginas = Math.ceil(skinsFiltradas.length / productosPorPagina) || 1;
    if (paginaActual > totalPaginas) paginaActual = totalPaginas;

    const inicio = (paginaActual - 1) * productosPorPagina;
    const fin = inicio + productosPorPagina;
    const skinsVisibles = skinsFiltradas.slice(inicio, fin);

    listaProductos.innerHTML = skinsVisibles.map((skin) => `
        <article class="card">
            <div class="card-imagen"><img src="${skin.imagen}" alt="${skin.nombre}"></div>
            <div class="card-body">
                <h3>${skin.nombre}</h3>
                <div class="meta">
                    <span>${nombreCategoria(categoriaSkin(skin))}</span>
                    <span>${skin.desgaste}</span>
                </div>
                <div class="precio">${precioPrincipal(skin.precio)}</div>
                <div class="card-float">Float: ${skin.float}</div>
                <div class="botones">
                    <button class="agregar" type="button" data-compra="${skin.nombre}">+</button>
                    <button class="comprar" type="button" data-compra="${skin.nombre}">Comprar</button>
                </div>
            </div>
        </article>
    `).join("");

    if (paginacionContainer) {
        crearControlesPaginacion(totalPaginas);
    }
}

function crearControlesPaginacion(totalPaginas) {
    if (!paginacionContainer) return;
    if (totalPaginas <= 1) {
        paginacionContainer.innerHTML = "";
        return;
    }

    let htmlPaginacion = "";
    for (let i = 1; i <= totalPaginas; i++) {
        htmlPaginacion += `<button type="button" class="btn-pag ${i === paginaActual ? 'activo' : ''}" data-page="${i}">${i}</button>`;
    }
    paginacionContainer.innerHTML = htmlPaginacion;

    paginacionContainer.querySelectorAll("[data-page]").forEach(btn => {
        btn.addEventListener("click", (e) => {
            paginaActual = parseInt(e.target.dataset.page);
            mostrarSkins();
            const seccionProductos = document.getElementById("productos");
            if (seccionProductos) seccionProductos.scrollIntoView({ behavior: "smooth" });
        });
    });
}

function toggleCart() {
    if (cartPanel && cartOverlay) {
        cartPanel.classList.toggle("open");
        cartOverlay.classList.toggle("open");
    }
}

function actualizarCarritoUI() {
    if (contadorCart) contadorCart.textContent = carrito.length;
    if (!cartItemsContainer || !cartTotalPrecio) return;
    
    cartItemsContainer.innerHTML = "";
    let total = 0;
    const esDolar = moneda && moneda.value === "USD";

    carrito.forEach((item, index) => {
        const precioMostrado = esDolar ? item.precio / dolarReferencia : item.precio;
        total += precioMostrado;

        const itemElement = document.createElement("div");
        itemElement.classList.add("cart-item");
        itemElement.innerHTML = `
            <img src="${item.imagen}" alt="${item.nombre}">
            <div class="cart-item-info">
                <h4>${item.nombre}</h4>
                <p>${esDolar ? 'USD' : '$'} ${precioMostrado.toLocaleString('es-AR', { minimumFractionDigits: esDolar ? 2 : 0, maximumFractionDigits: esDolar ? 2 : 0 })}</p>
            </div>
            <button class="btn-remove-item" data-index="${index}">&times;</button>
        `;
        cartItemsContainer.appendChild(itemElement);
    });

    cartTotalPrecio.textContent = esDolar ? formatoDolares.format(total) : formatoPesos.format(total);
    
    cartItemsContainer.querySelectorAll(".btn-remove-item").forEach(btn => {
        btn.addEventListener("click", (e) => {
            carrito.splice(parseInt(e.target.dataset.index), 1);
            actualizarCarritoUI();
        });
    });
}

// EVENT LISTENERS
if (buscar) buscar.addEventListener("input", () => { paginaActual = 1; mostrarSkins(); });
if (precioMin) precioMin.addEventListener("input", () => { paginaActual = 1; mostrarSkins(); });
if (precioMax) precioMax.addEventListener("input", () => { paginaActual = 1; mostrarSkins(); });
if (ordenar) ordenar.addEventListener("change", () => { paginaActual = 1; mostrarSkins(); });
if (moneda) {
    moneda.addEventListener("change", () => {
        mostrarSkins();
        actualizarCarritoUI();
    });
}

desgasteBotones.forEach((boton) => {
    boton.addEventListener("click", () => {
        desgasteActivo = boton.dataset.wear;
        desgasteBotones.forEach((item) => item.classList.remove("activo"));
        boton.classList.add("activo");
        paginaActual = 1;
        mostrarSkins();
    });
});

categoriaBotones.forEach((boton) => {
    boton.addEventListener("click", () => {
        const esActiva = categoriaActiva === boton.dataset.category;
        categoriaActiva = esActiva ? "todos" : boton.dataset.category;
        categoriaBotones.forEach((item) => item.classList.remove("activo"));
        if (!esActiva) boton.classList.add("activo");
        paginaActual = 1;
        mostrarSkins();
    });
});

if (abrirCartBtn) abrirCartBtn.addEventListener("click", toggleCart);
if (cerrarCartBtn) cerrarCartBtn.addEventListener("click", toggleCart);
if (cartOverlay) cartOverlay.addEventListener("click", toggleCart);

if (listaProductos) {
    listaProductos.addEventListener("click", (evento) => {
        const botonCompra = evento.target.closest("[data-compra]");
        if (!botonCompra) return;

        const skinSeleccionada = skins.find((item) => item.nombre === botonCompra.dataset.compra);
        if (skinSeleccionada) {
            const yaExiste = carrito.some(item => item.nombre === skinSeleccionada.nombre && item.float === skinSeleccionada.float);
            if (!yaExiste) {
                carrito.push(skinSeleccionada);
                actualizarCarritoUI();
            }
            if (evento.target.classList.contains("comprar")) toggleCart();
        }
    });
}

if (finalizarCompraBtn) {
    finalizarCompraBtn.addEventListener("click", () => {
        if (carrito.length === 0) return alert("El carrito está vacío.");
        const tradeLinkVal = tradeLinkInput ? tradeLinkInput.value.trim() : "";
        if (!tradeLinkVal || !tradeLinkVal.includes("steamcommunity.com/tradeoffer/new")) {
            alert("Por favor, ingresa un Steam Trade Link válido.");
            if (tradeLinkInput) tradeLinkInput.focus();
            return;
        }

        let mensaje = "¡Hola Deivid Store! Quiero comprar:\n\n";
        carrito.forEach(item => { mensaje += `- ${item.nombre} (${item.desgaste}) | Float: ${item.float}\n`; });
        mensaje += `\n🔗 Mi Trade Link: ${tradeLinkVal}`;

        if (navigator.clipboard) {
            navigator.clipboard.writeText(mensaje).then(() => {
                alert("Pedido copiado. Se va a abrir el chat de Instagram para que lo pegues y lo envies.");
                window.open(instagramUrl, "_blank", "noopener");
            }).catch(() => window.open(instagramUrl, "_blank", "noopener"));
        } else {
            window.open(instagramUrl, "_blank", "noopener");
        }
    });
}

// ARRANQUE
mostrarSkins();
cargarStockDesdeSheets();
cargarRifaActiva();

setInterval(cargarStockDesdeSheets, tiempoActualizacion);