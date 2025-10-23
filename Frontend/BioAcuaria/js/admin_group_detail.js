import { apiRequest } from "../js/main.js";

const params = new URLSearchParams(window.location.search);
const idGrupo = params.get("idGrupo");

const userRole = localStorage.getItem("userRole") || "Maestro"; 

if (!idGrupo) {
  alert("No se especificó un grupo válido");
  window.location.href = "../screens/admin_groups.html";
}


const nombreInput = document.getElementById("nombreGrupo");
const descripcionInput = document.getElementById("descripcionGrupo");
const btnGuardarGrupo = document.getElementById("btnGuardarGrupo");
const maestroInfo = document.getElementById("maestroInfo");
const correoMaestroInput = document.getElementById("correoMaestro");
const btnAsignarMaestro = document.getElementById("btnAsignarMaestro");
const maestroExtraActions = document.getElementById("maestroExtraActions");
const listaAlumnos = document.getElementById("listaAlumnos");
const correoAlumnoInput = document.getElementById("correoAlumno");
const btnAgregarAlumno = document.getElementById("btnAgregarAlumno");


function actualizarMaestroUI(maestro) {
  if (!maestro || !maestro.nombre) {
    maestroInfo.innerText = "Sin maestro asignado";
    correoMaestroInput.value = "";
    maestroExtraActions.innerHTML = "";
    return;
  }

  maestroInfo.innerText = `${maestro.nombre} (${maestro.correo || "-"})`;
  correoMaestroInput.value = maestro.correo || "";


  if (userRole === "Admin") {
    maestroExtraActions.innerHTML = `
      <button id="btnQuitarMaestro" class="btn danger"> Quitar Maestro</button>
    `;

    document.getElementById("btnQuitarMaestro").onclick = async () => {
      if (!confirm("¿Seguro que quieres quitar al maestro de este grupo?")) return;

      try {
        const res = await apiRequest("group/quitar-maestro", "POST", { idGrupo });
        alert(res.message || "Maestro eliminado correctamente");
        await cargarGrupo();
      } catch (err) {
        console.error("Error al quitar maestro:", err);
        alert(err.message || "No se pudo quitar el maestro.");
      }
    };
  } else {
    maestroExtraActions.innerHTML = ""; 
  }
}

function actualizarAlumnosUI(alumnos) {
  listaAlumnos.innerHTML = "";
  if (Array.isArray(alumnos) && alumnos.length > 0) {
    alumnos.forEach(a => {
      const li = document.createElement("li");
      li.textContent = `${a.nombre} (${a.correo || "-"})`;

      const btnQuitar = document.createElement("button");
      btnQuitar.textContent = "Quitar";
      btnQuitar.classList.add("btn", "danger");

      btnQuitar.onclick = async () => {
        if (!confirm(`¿Quitar al alumno ${a.nombre}?`)) return;

        try {
          const res = await apiRequest("group/quitar-alumno", "POST", {
            idGrupo,
            uidAlumno: a.uid,
          });
          alert(res.message || "Alumno eliminado correctamente");
          await cargarGrupo();
        } catch (err) {
          console.error("Error al quitar alumno:", err);
          alert(err.message || "No se pudo quitar el alumno.");
        }
      };

      li.appendChild(btnQuitar);
      listaAlumnos.appendChild(li);
    });
  } else {
    listaAlumnos.innerHTML = "<li>No hay alumnos en este grupo</li>";
  }
}

// ======== Cargar datos del grupo ========
async function cargarGrupo() {
  try {
    const grupo = await apiRequest(`group/obtener-grupo/${idGrupo}`, "GET");
    if (!grupo) throw new Error("Grupo no encontrado");

    nombreInput.value = grupo.nombre || "";
    descripcionInput.value = grupo.descripcion || "";

    actualizarMaestroUI(grupo.maestro || { nombre: grupo.nombreMaestro, correo: grupo.correoMaestro });
    actualizarAlumnosUI(grupo.alumnos);
  } catch (err) {
    console.error("Error al cargar grupo:", err);
    alert(err.message || "Error al obtener la información del grupo.");
    window.location.href = "../screens/admin_groups.html";
  }
}

// ======== Guardar cambios ========
btnGuardarGrupo.onclick = async () => {
  const nombre = nombreInput.value.trim();
  const descripcion = descripcionInput.value.trim();

  if (!nombre || !descripcion) return alert("Debes completar todos los campos.");

  try {
    const res = await apiRequest("group/editar-grupo", "PUT", { idGrupo, nombre, descripcion });
    alert(res.message || "Grupo actualizado correctamente");
    await cargarGrupo();
  } catch (err) {
    console.error("Error al actualizar grupo:", err);
    alert(err.message || "No se pudo actualizar el grupo.");
  }
};

// ======== Asignar maestro ========
btnAsignarMaestro.onclick = async () => {
  const correo = correoMaestroInput.value.trim();
  if (!correo) return alert("Ingresa el correo del maestro");

  try {
    const res = await apiRequest("group/asignar-maestro", "POST", { idGrupo, correoMaestro: correo });
    alert(res.message || "Maestro asignado correctamente");
    await cargarGrupo();
  } catch (err) {
    console.error("Error al asignar maestro:", err);
    alert(err.message || "No se pudo asignar el maestro.");
  }
};

// ======== Agregar alumno ========
btnAgregarAlumno.onclick = async () => {
  const correo = correoAlumnoInput.value.trim();
  if (!correo) return alert("Ingresa el correo del alumno");

  try {
    const res = await apiRequest("group/agregar-alumno", "POST", { idGrupo, correoAlumno: correo });
    alert(res.message || "Alumno agregado correctamente");
    correoAlumnoInput.value = "";
    await cargarGrupo();
  } catch (err) {
    console.error("Error al agregar alumno:", err);
    alert(err.message || "No se pudo agregar el alumno.");
  }
};

// ======== Inicializar ========
window.addEventListener("DOMContentLoaded", cargarGrupo);
