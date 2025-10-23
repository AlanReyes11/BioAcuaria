import { apiRequest } from "./main.js";

const userName = document.getElementById("userName");
const retosPendientes = document.getElementById("retosPendientes");
const comentariosRecientes = document.getElementById("comentariosRecientes");
const btnCrearReto = document.getElementById("btnCrearReto");
const logoutBtn = document.getElementById("logoutBtn");

// ===== Obtener datos del usuario =====
const user = JSON.parse(localStorage.getItem("user") || "{}");
if (!user.uid) {
  alert("⚠️ Debes iniciar sesión.");
  window.location.href = "./login.html";
}

userName.textContent = user.name || "Usuario";

// Mostrar botón solo si es admin o maestro
if (["Admin", "Maestro"].includes(user.role)) {
  btnCrearReto.classList.remove("oculto");
}

// ===== Cerrar sesión =====
logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("user");
  window.location.href = "./login.html";
});

// ===== Cargar retos del alumno =====
async function cargarRetos() {
  try {
    const retos = await apiRequest(`challenge/alumno/${user.uid}`, "GET");
    retosPendientes.innerHTML = "";

    if (Array.isArray(retos) && retos.length > 0) {
      retos.forEach(r => {
        const li = document.createElement("li");
        li.textContent = `${r.nombre} - 🗓 ${r.fechaLimite || "Sin fecha límite"}`;
        retosPendientes.appendChild(li);
      });
    } else {
      retosPendientes.innerHTML = "<li>No tienes retos pendientes</li>";
    }
  } catch (err) {
    console.error("Error al cargar retos:", err);
    retosPendientes.innerHTML = "<li>Error al cargar los retos</li>";
  }
}

// ===== Cargar últimos comentarios =====
async function cargarComentarios() {
  try {
    const comentarios = await apiRequest("site/comments/recent", "GET");
    comentariosRecientes.innerHTML = "";

    if (Array.isArray(comentarios) && comentarios.length > 0) {
      comentarios.forEach(c => {
        const li = document.createElement("li");
        li.textContent = `${c.userName}: ${c.texto}`;
        comentariosRecientes.appendChild(li);
      });
    } else {
      comentariosRecientes.innerHTML = "<li>No hay comentarios recientes</li>";
    }
  } catch (err) {
    console.error("Error al cargar comentarios:", err);
    comentariosRecientes.innerHTML = "<li>Error al cargar comentarios</li>";
  }
}

// ===== Inicializar =====
window.addEventListener("DOMContentLoaded", () => {
  cargarRetos();
  cargarComentarios();
});
