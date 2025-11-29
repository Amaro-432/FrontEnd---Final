
const API_URL = "http://localhost:8000/usuario";
const token = localStorage.getItem("token"); // el token del admin

// Cargar clientes al iniciar
document.addEventListener("DOMContentLoaded", cargarClientes);

async function cargarClientes() {
    try {
        const res = await fetch(API_URL, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const usuarios = await res.json();

        // Filtrar solo clientes
        const clientes = usuarios.filter(u => u.rol?.toLowerCase() === "cliente");

        renderClientes(clientes);
    } catch (err) {
        console.error("Error cargando clientes:", err);
    }
}



function renderClientes(clientes) {
    const tabla = document.getElementById("tablaClientes");
    tabla.innerHTML = "";

    clientes.forEach(c => {
        const perfil = c.perfil || {};
        const fila = `
            <tr>
                <td>${c.nombre}</td>
                <td>${c.email}</td>
                <td>${perfil.telefono || "-"}</td>
                <td>${perfil.direccion || "-"}</td>
                <td>${perfil.comuna || "-"}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick='redirigirFormulario(${JSON.stringify(c)})'>Editar</button>

                    <button class="btn btn-sm btn-danger" onclick="eliminarCliente('${c._id}')">Eliminar</button>
                </td>
            </tr>
        `;
        tabla.innerHTML += fila;
    });
}

// Filtrar clientes
function filtrarClientes() {
    const filtro = document.getElementById("filtroCliente").value.toLowerCase();
    const filas = document.querySelectorAll("#tablaClientes tr");
    filas.forEach(fila => {
        const texto = fila.innerText.toLowerCase();
        fila.style.display = texto.includes(filtro) ? "" : "none";
    });
}

// Eliminar cliente
async function eliminarCliente(id) {
    if (!confirm("¿Seguro que deseas eliminar este cliente?")) return;
    try {
        await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
        });
        cargarClientes(); // refrescar tabla
    } catch (err) {
        console.error("Error eliminando cliente:", err);
    }
}

// Editar cliente (ejemplo simple)
async function editarCliente(id) {
    const nuevoNombre = prompt("Nuevo nombre:");
    if (!nuevoNombre) return;

    try {
        await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ nombre: nuevoNombre })
        });
        cargarClientes(); // refrescar tabla
    } catch (err) {
        console.error("Error actualizando cliente:", err);
    }
}

function redirigirFormulario(cliente) {
    // Guardar cliente en localStorage
    localStorage.setItem("clienteEditado", JSON.stringify(cliente));
    // Redirigir a formulario-cliente.html
    window.location.href = "formulario-cliente.html";
}

