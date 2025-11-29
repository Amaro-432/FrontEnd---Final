document.addEventListener("DOMContentLoaded", async () => {
    const usuario = JSON.parse(localStorage.getItem("usuario"));
    if (!usuario) {
        alert("No hay sesión activa");
        window.location.href = "login.html";
        return;
    }

    // Si es edd → mostrar solo sus órdenes
    if (usuario.rol === "edd") {
        await cargarOrdenesEncargado(usuario.id);
    } else {
        // Admin/dueno → historial completo
        await cargarHistorial();
    }
});

async function cargarHistorial() {
    try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:8000/despacho/historial", {
            headers: { "Authorization": `Bearer ${token}` }
        });

        const ordenes = await res.json();
        renderizarTabla(ordenes);
    } catch (error) {
        console.error("Error al cargar historial:", error);
    }
}

async function cargarOrdenesEncargado(idUsuario) {
    try {
        const token = localStorage.getItem("token");
        const res = await fetch(`http://localhost:8000/despacho/encargado/${idUsuario}`, {
            headers: { "Authorization": `Bearer ${token}` }
        });

        const ordenes = await res.json();
        renderizarTabla(ordenes);
    } catch (error) {
        console.error("Error al cargar órdenes del encargado:", error);
    }
}

function renderizarTabla(ordenes) {
    const tbody = document.getElementById("tablaOrdenes");
    tbody.innerHTML = "";

    ordenes.forEach(o => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
      <td>${o.numeroPedido || "N/A"}</td>
      <td>${o.clienteNombre || "N/A"}</td>
      
      <td>${o.direccion || "<em>Sin dirección</em>"}</td>


      <td>${o.estado}</td>
      <td>
  <a href="orden-despacho.html?id=${o._id}" class="btn btn-sm btn-warning">Editar</a>
</td>



    `;

        tbody.appendChild(tr);
    });
}

async function confirmarOrden(idDespacho) {
    const token = localStorage.getItem("token");
    await fetch(`http://localhost:8000/despacho/confirmar/${idDespacho}`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` }
    });
    location.reload();
}

async function cambiarEstado(idDespacho, estado) {
    const token = localStorage.getItem("token");
    await fetch(`http://localhost:8000/despacho/estado/${idDespacho}?estado=${estado}`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` }
    });
    location.reload();
}

function filtrarOrdenes() {
    const filtro = document.getElementById("filtroOrden").value.toLowerCase();
    const filas = document.querySelectorAll("#tablaOrdenes tr");
    filas.forEach(fila => {
        fila.style.display = fila.innerText.toLowerCase().includes(filtro) ? "" : "none";
    });
}

function verDetalleOrden(idDespacho, numeroPedido, cliente, direccion, producto) {
  const orden = {
    idDespacho,
    pedido: numeroPedido,
    cliente,
    direccion,
    producto
  };
  localStorage.setItem("ordenDespacho", JSON.stringify(orden));
  window.location.href = "orden-despacho.html";
}

