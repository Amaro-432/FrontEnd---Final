// 🔥 ACTUALIZA EL NAVBAR SEGÚN LA SESIÓN
function actualizarNavbar() {
    const userMenu = document.getElementById("userMenu");
    const usuario = JSON.parse(localStorage.getItem("usuario"));
    const rol = localStorage.getItem("rol");

    userMenu.innerHTML = "";

    if (!usuario) {
        // Usuario no logueado
        userMenu.innerHTML = `
            <li><a class="dropdown-item" href="login.html">Identificarse</a></li>
        `;
        return;
    }

    // Usuario logueado → mostrar info
    userMenu.innerHTML += `
        <li class="dropdown-header">Hola, <strong>${usuario.nombre}</strong></li>
        <li><hr class="dropdown-divider"></li>
        <li><a class="dropdown-item" href="mi-perfil.html">Mi Cuenta</a></li>
    `;

    // Opciones por rol
    if (rol === "admin" || rol === "dueno") {
        userMenu.innerHTML += `
            <li><a class="dropdown-item" href="administrar-pedidos.html">Área de Administración</a></li>
        `;
    }

    if (rol === "edd") {
        userMenu.innerHTML += `
            <li><a class="dropdown-item" href="ordenes-despacho.html">Área de Despachos</a></li>
        `;
    }

    // Cerrar sesión
    userMenu.innerHTML += `
        <li><hr class="dropdown-divider"></li>
        <li><a class="dropdown-item text-danger" href="#" onclick="cerrarSesion()">Cerrar Sesión</a></li>
    `;
}

//FUNCIÓN DE CERRAR SESIÓN
function cerrarSesion() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    localStorage.removeItem("rol");

    window.location.href = "login.html";
}

//ACTUALIZA EL CONTADOR DEL CARRITO
async function actualizarCarritoCount() {
    const token = localStorage.getItem("token");
    if (!token) {
        document.getElementById("carrito-count").textContent = "0";
        return;
    }

    try {
        const res = await fetch("http://localhost:8000/carrito/", {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (res.status === 401) {
            cerrarSesion(); //fuerza logout si el token no es válido
            return;
        }

        const data = await res.json();
        const count = data.items.reduce((acc, item) => acc + Number(item.cantidad || 0), 0);
        const span = document.getElementById("carrito-count");
        if (span) {
            span.textContent = count;
        } else {
            console.warn("No se encontró el span #carrito-count");
        }



        
    } catch (error) {
        console.warn("Error al cargar el carrito:", error);
        document.getElementById("carrito-count").textContent = "0";
    }
}

// Ejecutar al cargar navbar
document.addEventListener("DOMContentLoaded", () => {
    actualizarNavbar();
    actualizarCarritoCount();
});
