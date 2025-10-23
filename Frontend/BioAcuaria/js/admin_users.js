import { apiRequest } from "../js/main.js";


const user = JSON.parse(localStorage.getItem("user"));
if (!user || user.role !== "Admin") window.location.href = "../index.html";

// Logout
document.getElementById("logoutBtn").onclick = () => {
  localStorage.clear();
  window.location.href = "../screens/login.html";
};

const createModal = document.getElementById("userModal");
document.getElementById("openUserFormBtn").onclick = () => {
  createModal.classList.add("show");
  document.getElementById("userForm").reset();
};
document.getElementById("closeUserModal").onclick = () => createModal.classList.remove("show");

// Crear usuario
document.getElementById("userForm").addEventListener("submit", async e => {
  e.preventDefault();
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const role = document.getElementById("role").value;

  const res = await apiRequest("admin/create-user", "POST", { name, email, password, role });
  alert(res.message || "Usuario creado correctamente");
  createModal.classList.remove("show");
  loadUsers();
});


const editModalHTML = `
<div id="editUserModal" class="modal hidden">
  <div class="modal-content">
    <h3>Editar Usuario</h3>
    <form id="editUserForm">
      <input type="text" id="editName" placeholder="Nombre" required>
      <select id="editRole" required>
        <option value="">Selecciona un rol</option>
        <option value="Admin">Admin</option>
        <option value="Maestro">Maestro</option>
        <option value="Alumno">Alumno</option>
      </select>
      <button type="submit" class="btn success">Guardar cambios</button>
      <button type="button" id="closeEditModal" class="btn cancel">Cancelar</button>
    </form>
  </div>
</div>`;
document.body.insertAdjacentHTML("beforeend", editModalHTML);

const editModal = document.getElementById("editUserModal");
const editForm = document.getElementById("editUserForm");
const editName = document.getElementById("editName");
const editRole = document.getElementById("editRole");
let editUserId = null;

document.getElementById("closeEditModal").onclick = () => editModal.classList.remove("show");

// Editar usuario
editForm.addEventListener("submit", async e => {
  e.preventDefault();
  const name = editName.value;
  const role = editRole.value;

  const res = await apiRequest("admin/editar-usuario", "PUT", { uid: editUserId, name, role });
  alert(res.message || "Usuario actualizado correctamente");
  editModal.classList.remove("show");
  loadUsers();
});

/* ==========================================================
   FUNCIONES CARGAR / ELIMINAR USUARIOS
========================================================== */
async function loadUsers() {
  try {
    const data = await apiRequest("admin/listar-usuarios", "GET");
    const tbody = document.querySelector("#usersTable tbody");
    tbody.innerHTML = "";

    data.forEach(u => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.role}</td>
        <td>${u.createdAt ? new Date(u.createdAt._seconds * 1000).toLocaleDateString() : "-"}</td>
        <td>
          <button class="btn edit" data-uid="${u.uid}" data-name="${u.name}" data-role="${u.role}">Editar</button>
          <button class="btn cancel" data-uid="${u.uid}">Eliminar</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Eventos editar
    document.querySelectorAll(".btn.edit").forEach(btn => {
      btn.onclick = () => {
        editUserId = btn.dataset.uid;
        editName.value = btn.dataset.name;
        editRole.value = btn.dataset.role;
        editModal.classList.add("show");
      };
    });

    // Eventos eliminar
    document.querySelectorAll(".btn.cancel").forEach(btn => {
      btn.onclick = () => eliminarUsuario(btn.dataset.uid);
    });
  } catch (err) {
    console.error("Error al cargar usuarios:", err);
  }
}

async function eliminarUsuario(uid) {
  if (!confirm("¿Seguro que deseas eliminar este usuario?")) return;
  const res = await apiRequest(`admin/eliminar-usuario/${uid}`, "DELETE");
  alert(res.message || "Usuario eliminado correctamente");
  loadUsers();
}

// Cargar usuarios al inicio
window.addEventListener("DOMContentLoaded", loadUsers);
