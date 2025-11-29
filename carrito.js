// =====================
//   Obtener token del usuario autenticado
// =====================
function getToken() {
  return localStorage.getItem("token");
}

// =====================
//   Cargar carrito desde backend
// =====================
async function cargarCarrito() {
  try {
    const token = getToken();
    const res = await fetch("http://localhost:8000/carrito/", {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("No se pudo obtener el carrito");

    const carrito = await res.json();
    const tbody = document.getElementById("carrito-body");
    tbody.innerHTML = "";

    let total = 0;

    carrito.items.forEach(item => {
      const subtotal = item.precio * item.cantidad;
      total += subtotal;
      

      const imagen = item.imagen
  ? `http://127.0.0.1:8000${item.imagen}`
  : "images/queso-placeholder.png";

      tbody.innerHTML += `
    <tr>
      <td>
        <img src="${imagen}" 
             alt="${item.nombre}" 
             style="width:50px;height:50px;object-fit:cover" 
             class="me-2 rounded shadow-sm"/>
        ${item.nombre}
      </td>
      <td>$${item.precio}</td>
      <td>
        <input type="number" class="form-control form-control-sm w-50" 
               value="${item.cantidad}" min="1"
               onchange="actualizarCantidad('${item.idProducto}', this.value)" />
      </td>
      <td>$${subtotal}</td>
      <td>
        <button class="btn btn-sm btn-outline-danger" 
                onclick="eliminarItem('${item.idProducto}')">
          Cancelar
        </button>
      </td>
    </tr>`;
    });




    document.getElementById("carrito-total").textContent = `$${total}`;
  } catch (error) {
    console.error("Error al cargar carrito:", error);
    document.getElementById("carrito-body").innerHTML =
      `<tr><td colspan="5" class="text-center">No se pudo cargar el carrito</td></tr>`;
  }
}

// =====================
//   Actualizar cantidad
// =====================
async function actualizarCantidad(idProducto, cantidad) {
  try {
    const token = getToken();

    // Primero eliminamos el producto
    await fetch(`http://localhost:8000/carrito/remove?idProducto=${idProducto}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    });

    // Luego lo volvemos a agregar con la nueva cantidad
    await fetch(`http://localhost:8000/carrito/add?idProducto=${idProducto}&cantidad=${cantidad}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    });

    cargarCarrito();
  } catch (error) {
    console.error("Error al actualizar cantidad:", error);
  }
}

// =====================
//   Eliminar item
// =====================
async function eliminarItem(idProducto) {
  try {
    const token = getToken();
    await fetch(`http://localhost:8000/carrito/remove?idProducto=${idProducto}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    });
    cargarCarrito();
    actualizarCarritoCount();

  } catch (error) {
    console.error("Error al eliminar producto:", error);
  }
}

// =====================
//   Confirmar pedido (modal)
// =====================
document.getElementById("confirmarPedidoModal").addEventListener("show.bs.modal", async () => {
  const total = document.getElementById("carrito-total").textContent;
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  const nombre = usuario?.perfil?.nombre || "Cliente";
  const direccion = usuario?.perfil?.direccion || "No especificada";

  document.querySelector("#confirmarPedidoModal .modal-body ul").innerHTML = `
    <li><strong>Pedido N°:</strong> ${pedidoId}</li>
    <li><strong>Cliente:</strong> ${nombre}</li>
    <li><strong>Dirección:</strong> ${direccion}</li>
    <li><strong>Total:</strong> ${total}</li>
  `;
});


// =====================
//   Inicialización segura
// =====================
document.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Debes iniciar sesión para ver tu carrito.");
    window.location.href = "login.html";
    return;
  }

  try {
    const res = await fetch("http://localhost:8000/carrito/", {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (res.status === 401) {
      alert("Tu sesión ha expirado. Inicia sesión nuevamente.");
      window.location.href = "login.html";
      return;
    }

    // ✅ Usa tu función centralizada
    await cargarCarrito();
  } catch (error) {
    console.error("Error al cargar carrito:", error);
    document.getElementById("carrito-body").innerHTML =
      `<tr><td colspan="5" class="text-center">No se pudo cargar el carrito</td></tr>`;
  }
});

