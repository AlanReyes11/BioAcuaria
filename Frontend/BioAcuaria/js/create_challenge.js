import { apiRequest } from "./main.js";

document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("formReto");
  const grupoInput = document.getElementById("grupoAsignado");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // 🔹 Verificar rol
  if (!["Admin", "Maestro"].includes(user.role)) {
    alert("❌ No tienes permiso para crear retos.");
    window.location.href = "./home.html";
    return;
  }

  // 🔹 Obtener grupo asignado del maestro
  try {
    const grupo = await apiRequest(`site/grupo/${user.uid}`);

    if (!grupo || !grupo.idGrupo) {
      grupoInput.value = "❌ No tienes grupo asignado";
      form.querySelector("button[type='submit']").disabled = true;
      return;
    }

    grupoInput.value = grupo.nombre || `Grupo ${grupo.idGrupo}`;
  } catch (err) {
    console.error("Error al cargar grupo:", err);
    grupoInput.value = "❌ Error al cargar grupo";
    form.querySelector("button[type='submit']").disabled = true;
  }

  // 🔹 Enviar formulario
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
      nombre: document.getElementById("titulo").value.trim(),
      descripcion: document.getElementById("descripcion").value.trim(),
      idGrupo: grupo.idGrupo, // se usa el ID real del grupo
      idSitio: document.getElementById("idSitio").value.trim() || null,
      fechaLimite: document.getElementById("fechaLimite").value || null,
    };

    if (!data.nombre || !data.descripcion || !data.idGrupo) {
      alert("Por favor completa todos los campos obligatorios.");
      return;
    }

    try {
      const res = await apiRequest("challenge/crear", "POST", data);
      alert("✅ Reto creado correctamente");
      console.log("Nuevo reto:", res);
      window.location.href = "./home.html";
    } catch (err) {
      console.error("Error al crear reto:", err);
      alert("❌ Error al crear el reto");
    }
  });
});
