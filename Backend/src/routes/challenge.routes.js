import express from "express";
import {
  crearReto,
  listarRetosAlumno,
  listarRetosGrupo,
  actualizarReto,
  eliminarReto,
  agregarDatosReto,
} from "../controllers/challenge.controller.js";

const router = express.Router();


router.post("/crear", crearReto);
router.get("/alumno/:uidAlumno", listarRetosAlumno);
router.get("/grupo/:idGrupo", listarRetosGrupo);
router.put("/actualizar/:idReto", actualizarReto);
router.delete("/eliminar/:idReto", eliminarReto);
router.post("/agregar-datos/:idReto/datos", agregarDatosReto);

export default router;
