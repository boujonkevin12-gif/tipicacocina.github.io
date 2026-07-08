let carrito = [];

// PRECIOS DE MILANESAS
const precios = {

    "Milanesa Jamón y Queso": {
        Pollo: {
            "1 Persona": 7500,
            "2 Personas": 14000,
            "4 Personas": 22000
        },
        Carne: {
            "1 Persona": 7500,
            "2 Personas": 14000,
            "4 Personas": 22000
        }
    },

    "Milanesa Bacon": {
        Pollo: {
            "1 Persona": 9000,
            "2 Personas": 17000,
            "4 Personas": 24000
        },
        Carne: {
            "1 Persona": 9000,
            "2 Personas": 17000,
            "4 Personas": 24000
        }
    },

    "Milanesa a Caballo": {
        Pollo: {
            "1 Persona": 8500,
            "2 Personas": 16000,
            "4 Personas": 23500
        },
        Carne: {
            "1 Persona": 8500,
            "2 Personas": 16000,
            "4 Personas": 23500
        }
    },

    "Milanesa Napolitana": {
        Pollo: {
            "1 Persona": 8000,
            "2 Personas": 15000,
            "4 Personas": 23000
        },
        Carne: {
            "1 Persona": 8000,
            "2 Personas": 15000,
            "4 Personas": 23000
        }
    },

    "Milanesa de la Casa": {
        Pollo: {
            "1 Persona": 9500,
            "2 Personas": 18000,
            "4 Personas": 25000
        },
        Carne: {
            "1 Persona": 9500,
            "2 Personas": 18000,
            "4 Personas": 25000
        }
    }

};

// PRECIOS DE PAPAS
const preciosPapas = {

    "Papas Fritas Común": 9000,
    "Papas Fritas Cheddar": 10000,
    "Papas Fritas Bacon": 11000,
    "Papas Fritas a Caballo": 12000

};

function mostrarToast(nombre){
    const toast = document.getElementById("toast");
    toast.innerHTML = `✓ <span>${nombre}</span> agregado al pedido`;
    toast.classList.add("show");
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
}

// MILANESAS
function agregarPedido(nombre, boton){

    const card = boton.closest(".card");

    const tipo =
    card.querySelector(".tipo").value;

    const personas =
    card.querySelector(".personas").value;

    const precio =
    precios[nombre][tipo][personas];

    carrito.push({
        nombre,
        tipo,
        personas,
        precio
    });

    actualizarCarrito();
    mostrarToast(nombre);
}

// PAPAS
function agregarPapas(nombre){

    carrito.push({
        nombre,
        tipo: "-",
        personas: "-",
        precio: preciosPapas[nombre]
    });

    actualizarCarrito();
    mostrarToast(nombre);
}

function actualizarCarrito(){

    const lista =
    document.getElementById("listaPedido");

    lista.innerHTML = "";

    let total = 0;

    carrito.forEach((item,index)=>{

        total += item.precio;

        const detalle = item.personas !== "-"
            ? `<span class="item-detalle">${item.tipo} · ${item.personas}</span>`
            : "";

        lista.innerHTML += `
        <li>

            <strong>${item.nombre}</strong>

            ${detalle}

            <span class="item-precio">$${item.precio.toLocaleString()}</span>

            <button onclick="eliminar(${index})">
                Eliminar
            </button>

        </li>
        `;
    });

    document.getElementById("total").innerHTML =
    "$ " + total.toLocaleString();

    document.getElementById("cart-count").textContent =
    carrito.length;
}

function eliminar(index){

    carrito.splice(index,1);

    actualizarCarrito();
}

function vaciarCarrito(){

    carrito = [];

    actualizarCarrito();
}

function enviarWhatsApp(){

    if(carrito.length === 0){

        alert("No hay productos en el pedido");

        return;
    }

    let mensaje =
`Hola Típica Cocina.

Quiero pedir:

`;

    let total = 0;

    carrito.forEach(item=>{

        total += item.precio;

        mensaje +=
`• ${item.nombre}
  ${item.tipo}
  ${item.personas}
  $${item.precio}

`;
    });

    mensaje += `TOTAL: $${total}`;

    window.open(
        `https://wa.me/5493442466908?text=${encodeURIComponent(mensaje)}`,
        "_blank"
    );
}