const express = require("express");
const { validarReserva } = require("../middlewares/reservas");
const {
  validarReemplazoReserva,
  validarActualizacionReserva,
} = require("../middlewares/cambios-reservas");
const { exigirSesion } = require("../middlewares/exigirSesion");

function crearRouterReservasApi(
  controlador,
  salasPermitidas,
  turnosPermitidos,
) {
  const router = express.Router();

  // Consultas públicas
  router.get("/estado", controlador.estadoApi);
  router.get("/", controlador.listarApi);
  router.get("/consulta", controlador.consultarApi);
  router.get("/:id", controlador.obtenerApi);

  // Operaciones protegidas
  router.post(
    "/",
    exigirSesion,
    validarReserva(salasPermitidas, turnosPermitidos),
    controlador.crearApi,
  );

  router.delete("/:id", exigirSesion, controlador.eliminarApi);

  router.put(
    "/:id",
    exigirSesion,
    validarReserva(salasPermitidas, turnosPermitidos),
    validarReemplazoReserva,
    controlador.reemplazarApi,
  );

  router.patch(
    "/:id",
    exigirSesion,
    validarActualizacionReserva,
    controlador.actualizarApi,
  );

  return router;
}

module.exports = { crearRouterReservasApi };
