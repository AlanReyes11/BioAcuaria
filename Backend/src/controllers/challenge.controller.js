import { getFirestore, FieldValue } from "firebase-admin/firestore";
const db = getFirestore();

/* ==========================================================
   🔹 Crear reto (solo maestro/admin)
   ========================================================== */
export const crearReto = async (req, res) => {
  try {
    const { nombre, descripcion, idSitio, idGrupo, fechaLimite } = req.body;
    if (!nombre || !idSitio || !idGrupo) {
      return res.status(400).json({ message: "Faltan datos obligatorios" });
    }

    // Obtener datos del grupo
    const grupoRef = db.collection("groups").doc(idGrupo);
    const grupoSnap = await grupoRef.get();
    if (!grupoSnap.exists) return res.status(404).json({ message: "Grupo no encontrado" });

    const grupoData = grupoSnap.data();

    // Agregar alumnos del grupo al reto
    const alumnosDatos = (grupoData.alumnos || []).map(a => ({
      uidAlumno: a.uid,
      nombre: a.nombre,
      correo: a.correo,
      fechaAsignacion: new Date().toISOString(),
      temperatura: null,
      turbidez: null
    }));

    // Agregar maestro
    const maestro = grupoData.idMaestro
      ? {
          uidMaestro: grupoData.idMaestro,
          nombreMaestro: grupoData.nombreMaestro,
          correoMaestro: grupoData.correoMaestro
        }
      : null;

    const nuevoReto = {
      nombre,
      descripcion,
      idSitio,
      idGrupo,
      fechaLimite: fechaLimite || null,
      alumnosDatos,
      maestro,
      fechaCreacion: new Date().toISOString()
    };

    const docRef = await db.collection("retos").add(nuevoReto);
    res.json({ message: "Reto creado correctamente", idReto: docRef.id });
  } catch (err) {
    console.error("Error al crear reto:", err);
    res.status(500).json({ message: "Error al crear el reto" });
  }
};


/* ==========================================================
   🔹 Listar retos de un alumno
   ========================================================== */
export const listarRetosAlumno = async (req, res) => {
  try {
    const { uidAlumno } = req.params;

    const snapshot = await db.collection("retos").get();
    const retosAlumno = snapshot.docs
      .filter(doc => doc.data().alumnosDatos.some(a => a.uidAlumno === uidAlumno))
      .map(doc => ({ idReto: doc.id, ...doc.data() }));

    res.json(retosAlumno);
  } catch (err) {
    console.error("Error al listar retos del alumno:", err);
    res.status(500).json({ message: "Error al listar retos del alumno" });
  }
};


/* ==========================================================
   🔹 Listar retos de un grupo
   ========================================================== */
export const listarRetosGrupo = async (req, res) => {
  try {
    const { idGrupo } = req.params;
    if (!idGrupo) {
      return res.status(400).json({ message: "El ID del grupo es requerido" });
    }

    const snapshot = await db
      .collection("retos")
      .where("idGrupo", "==", idGrupo)
      .get();

    const retos = snapshot.docs.map(doc => ({ idReto: doc.id, ...doc.data() }));
    res.json(retos);
  } catch (err) {
    console.error("Error al listar retos del grupo:", err);
    res.status(500).json({ message: "Error al listar retos del grupo" });
  }
};

/* ==========================================================
   🔹 Actualizar reto
   ========================================================== */
export const actualizarReto = async (req, res) => {
  try {
    const { idReto } = req.params;
    const { nombre, descripcion, fechaLimite } = req.body;

    const docRef = db.collection("retos").doc(idReto);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ message: "Reto no encontrado" });

    await docRef.update({ nombre, descripcion, fechaLimite });
    res.json({ message: "Reto actualizado correctamente" });
  } catch (err) {
    console.error("Error al actualizar reto:", err);
    res.status(500).json({ message: "Error al actualizar el reto" });
  }
};

/* ==========================================================
   🔹 Eliminar reto
   ========================================================== */
export const eliminarReto = async (req, res) => {
  try {
    const { idReto } = req.params;
    await db.collection("retos").doc(idReto).delete();
    res.json({ message: "Reto eliminado correctamente" });
  } catch (err) {
    console.error("Error al eliminar reto:", err);
    res.status(500).json({ message: "Error al eliminar el reto" });
  }
};

/* ==========================================================
   🔹 Agregar datos de un alumno a un reto
   ========================================================== */
export const agregarDatosReto = async (req, res) => {
  try {
    const { idReto } = req.params;
    const { uidAlumno, temperatura, turbidez } = req.body;

    if (!uidAlumno || temperatura == null || turbidez == null) {
      return res.status(400).json({ message: "Faltan datos del alumno o de medición" });
    }

    const docRef = db.collection("retos").doc(idReto);
    const retoSnap = await docRef.get();
    if (!retoSnap.exists) return res.status(404).json({ message: "Reto no encontrado" });

    const retoData = retoSnap.data();

    // Buscar alumno dentro del reto
    const index = retoData.alumnosDatos.findIndex(a => a.uidAlumno === uidAlumno);
    if (index === -1) return res.status(404).json({ message: "Alumno no asignado a este reto" });

    // Actualizar datos del alumno
    const alumnoActualizado = {
      ...retoData.alumnosDatos[index],
      temperatura,
      turbidez,
      fecha: new Date().toISOString()
    };

    // Reemplazar el alumno en el array
    const alumnosActualizados = [...retoData.alumnosDatos];
    alumnosActualizados[index] = alumnoActualizado;

    await docRef.update({ alumnosDatos: alumnosActualizados });

    res.json({ message: "Datos agregados correctamente al reto", alumno: alumnoActualizado });
  } catch (err) {
    console.error("Error al agregar datos al reto:", err);
    res.status(500).json({ message: "Error al agregar datos al reto" });
  }
};
