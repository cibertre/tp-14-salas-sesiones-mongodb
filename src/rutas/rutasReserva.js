const express = require("express");

const {
  prepararAreaReservas,
  validarReserva,
} = require("../middlewares/reservas");

const { exigirSesion } = require("../middlewares/exigirSesion");

function crearRouterReservas(
  controladorReservas,
  salasPermitidas,
  turnosPermitidos,
) {
  const router = express.Router();

  router.use(prepararAreaReservas);

  // Consultas públicas
  router.get("/", controladorReservas.listar);

  // Formularios y operaciones protegidas
  router.get("/nueva", exigirSesion, controladorReservas.mostrarFormulario);
  router.post(
    "/",
    exigirSesion,
    validarReserva(salasPermitidas, turnosPermitidos),
    controladorReservas.crear,
  );

  router.get("/:id/editar", exigirSesion, controladorReservas.mostrarEdicion);
  router.post("/:id/editar", exigirSesion, controladorReservas.guardarEdicion);

  router.get(
    "/:id/estado",
    exigirSesion,
    controladorReservas.mostrarCambioParcial,
  );
  router.post(
    "/:id/estado",
    exigirSesion,
    controladorReservas.guardarCambioParcial,
  );

  router.get(
    "/:id/eliminar",
    exigirSesion,
    controladorReservas.mostrarEliminacion,
  );
  router.post("/:id/eliminar", exigirSesion, controladorReservas.eliminarWeb);

  // Detalle público: dejar al final
  router.get("/:id", controladorReservas.mostrarDetalle);
  return router;
}

module.exports = { crearRouterReservas };
