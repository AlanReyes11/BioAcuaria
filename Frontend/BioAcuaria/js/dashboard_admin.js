import { apiRequest } from "../js/main.js";


const user = JSON.parse(localStorage.getItem("user"));
if (!user || user.role !== "Admin") window.location.href = "../index.html";

// Logout
document.getElementById("logoutBtn").onclick = () => {
  localStorage.clear();
  window.location.href = "../screens/login.html";
};

document.getElementById("usersCardBtn").onclick = () => {
  window.location.href = "./admin_users.html";
};
document.getElementById("groupsCardBtn").onclick = () => {
  window.location.href = "./admin_groups.html";
};

async function loadDashboardInfo() {
  try {
    const users = await apiRequest("admin/listar-usuarios", "GET");
    const groups = await apiRequest("group/listar-grupos", "GET");

    document.getElementById("userCount").textContent = users.length;
    document.getElementById("groupCount").textContent = groups.length;
  } catch (err) {
    console.error("Error al cargar info del dashboard:", err);
  }
}

window.addEventListener("DOMContentLoaded", loadDashboardInfo);
