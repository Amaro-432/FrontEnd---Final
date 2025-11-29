
//   Cargar catálogo / destacados
async function cargarProductos(contenedorId, limite = null) {
  try {
    const res = await fetch("http://localhost:8000/productos/");
    const productos = await res.json();

    const lista = limite ? productos.slice(0, limite) : productos;

    renderizarProductos(lista, contenedorId);
  } catch (error) {
    console.error("Error al cargar productos:", error);
  }
}


//   Filtrar catálogo
document.getElementById("btn-filtrar").addEventListener("click", async () => {
  const categoria = document.getElementById("filtro-categoria").value;
  const precioDesde = document.getElementById("precio-desde").value;
  const precioHasta = document.getElementById("precio-hasta").value;

  // Construir URL con query params
  const url = new URL("http://localhost:8000/productos/");
  if (categoria && categoria !== "Todos") url.searchParams.append("categoria", categoria);
  if (precioDesde) url.searchParams.append("precio_min", precioDesde);
  if (precioHasta) url.searchParams.append("precio_max", precioHasta);

  try {
    const res = await fetch(url);
    const productos = await res.json();
    renderizarProductos(productos);
  } catch (error) {
    console.error("Error al filtrar productos:", error);
  }
});


//   Renderizar productos
function renderizarProductos(productos, contenedorId = "contenedor-productos") {
  const contenedor = document.getElementById(contenedorId);
  contenedor.innerHTML = "";

  if (!productos || productos.length === 0) {
    contenedor.innerHTML = `<div class="alert alert-warning">No se encontraron productos.</div>`;
    return;
  }

  productos.forEach(prod => {
    const imagen = prod.imagen ? `http://localhost:8000${prod.imagen}` : "images/queso-placeholder.png";

    contenedor.innerHTML += `
      <div class="col">
        <a href="producto.html?id=${prod._id}" class="text-decoration-none text-dark">
          <div class="card h-100 shadow-sm producto-card" data-id="${prod._id}" data-precio="${prod.precio}">
            <div class="icono-carrito"><i class="bi bi-cart-plus"></i></div>
            <img src="${imagen}" class="card-img-top" alt="${prod.nombre}" />
            <div class="card-body">
              <h5 class="card-title">${prod.nombre}</h5>
              <p class="card-text">${prod.descripcion}</p>
            </div>
            <div class="card-footer text-end">
              <span class="fw-bold text-success">$${prod.precio}</span>
            </div>
          </div>
        </a>
      </div>`;
  });

  activarCarrito();
}


//   Carrito
function activarCarrito() {
  const cards = document.querySelectorAll(".producto-card");

  cards.forEach(card => {
    const icono = card.querySelector(".icono-carrito");

    icono.addEventListener("click", async function (event) {
      event.preventDefault();
      event.stopPropagation();

      const idProducto = card.dataset.id;
      const nombre = card.querySelector(".card-title").textContent.trim();
      const precio = parseFloat(card.dataset.precio);
      const imagen = card.querySelector("img").getAttribute("src");

      const token = localStorage.getItem("token");

      if (token) {
        // Igual que el botón principal
        try {
          const res = await fetch(`http://localhost:8000/carrito/add?idProducto=${idProducto}&cantidad=1`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` }
          });
          if (!res.ok) throw new Error("Error al agregar al carrito en backend");
        } catch (err) {
          console.error("Error en backend:", err);
          alert("No se pudo agregar al carrito en el servidor.");
          return;
        }
      } else {
        // Usuario no autenticado → localStorage
        agregarAlCarrito({ id: idProducto, nombre, precio, imagen }, 1);
      }

      mostrarConfirmacion(`${nombre} agregado al carrito`);
      actualizarCarritoCount();
    });
  });
}


function agregarAlCarrito(producto) {
  let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

  let existente = carrito.find(p => p.id === producto.id);

  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({ ...producto, cantidad: 1 });
  }

  localStorage.setItem("carrito", JSON.stringify(carrito));
}

function mostrarConfirmacion(mensaje) {
  const alerta = document.createElement("div");
  alerta.className = "alert alert-success position-fixed top-0 end-0 m-3 shadow";
  alerta.textContent = mensaje;
  document.body.appendChild(alerta);

  setTimeout(() => alerta.remove(), 3000);
}

icono.addEventListener("click", async (event) => {
  event.preventDefault();
  event.stopPropagation();

  const productoId = card.dataset.id;
  const nombre = card.querySelector(".card-title").textContent.trim();
  const precio = parseFloat(card.dataset.precio);
  const imagen = card.querySelector("img").getAttribute("src");

  const token = localStorage.getItem("token");

  if (token) {
    // Usuario autenticado → guardar en backend
    try {
      const res = await fetch(`http://localhost:8000/carrito/add?idProducto=${productoId}&cantidad=1`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Error al agregar al carrito en backend");
    } catch (err) {
      console.error(err);
      alert("No se pudo agregar al carrito en el servidor");
    }
  } else {
    // Usuario no autenticado → guardar en localStorage
    agregarAlCarrito({ id: productoId, nombre, precio, imagen }, 1);
  }

  mostrarConfirmacion(`${nombre} agregado al carrito`);
  actualizarCarritoCount();
});


//   Inicialización catálogo
document.addEventListener("DOMContentLoaded", () => {
  // En catálogo: todos los productos
  if (document.body.contains(document.getElementById("contenedor-productos"))) {
    cargarProductos("contenedor-productos");
  }
});
