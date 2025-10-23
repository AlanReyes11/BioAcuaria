import { apiRequest } from "../js/main.js";

// Protección: solo Admin
const user = JSON.parse(localStorage.getItem("user"));
if (!user || user.role !== "Admin") window.location.href = "../index.html";

// Referencias del DOM
const groupModal = document.getElementById("groupModal");
const openGroupFormBtn = document.getElementById("openGroupFormBtn");
const closeGroupModal = document.getElementById("closeGroupModal");

// Abrir / cerrar modal
openGroupFormBtn.onclick = () => groupModal.classList.add("show");
closeGroupModal.onclick = () => groupModal.classList.remove("show");

// Logout
document.getElementById("logoutBtn").onclick = () => {
  localStorage.clear();
  window.location.href = "../screens/login.html";
};

// ======== CARGAR GRUPOS ========
window.addEventListener("DOMContentLoaded", async () => {
  await loadGroups();
});

async function loadGroups() {
  try {
    const data = await apiRequest("group/listar-grupos", "GET");
    const tbody = document.querySelector("#groupsTable tbody");
    tbody.innerHTML = "";

    data.forEach(g => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${g.nombre}</td>
        <td>${g.descripcion}</td>
        <td>${g.nombreMaestro || "-"}</td>
        <td>${g.correoMaestro || "-"}</td>
        <td>
          <button class="btn small primary" onclick="verGrupo('${g.id}')">Ver detalles</button>
          <button class="btn small delete" data-id="${g.id}">Eliminar</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Asignar eventos a eliminar
    document.querySelectorAll(".delete").forEach(btn => {
      btn.onclick = () => deleteGroup(btn.dataset.id);
    });

  } catch (err) {
    console.error("Error al cargar grupos:", err);
    alert(err.message || "No se pudieron cargar los grupos.");
  }
}

window.verGrupo = function(idGrupo) {
  window.location.href = `./admin_group_detail.html?idGrupo=${idGrupo}`;
};

// ======== CREAR GRUPO ========
document.getElementById("groupForm").addEventListener("submit", async e => {
  e.preventDefault();
  const nombre = document.getElementById("nombreGrupo").value;
  const descripcion = document.getElementById("descripcionGrupo").value;

  try {
    const res = await apiRequest("group/crear-grupo", "POST", { nombre, descripcion });
    alert(res.message || "Grupo creado correctamente");
    groupModal.classList.remove("show");
    e.target.reset();
    await loadGroups();
  } catch (err) {
    console.error("Error al crear grupo:", err);
    alert(err.message || "No se pudo crear el grupo.");
  }
});

async function deleteGroup(id) {
  if (!confirm("¿Seguro que deseas eliminar este grupo?")) return;
  try {
    const res = await apiRequest(`group/eliminar-grupo/${id}`, "DELETE");
    alert(res.message || "Grupo eliminado correctamente");
    await loadGroups();
  } catch (err) {
    console.error("Error al eliminar grupo:", err);
    alert(err.message || "No se pudo eliminar el grupo.");
  }
}
