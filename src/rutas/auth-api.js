const express = require("express");

function crearRouterAuthApi(controladorAuth) {
  const router = express.Router();

  router.post("/registro", controladorAuth.registrar);
  router.post("/login", controladorAuth.iniciarSesion);
  router.get("/sesion", controladorAuth.consultarSesion);
  router.post("/salir", controladorAuth.cerrarSesion);

  return router;
}

module.exports = { crearRouterAuthApi };
