const express = require("express");

function crearRouterAuth(controladorAuth) {
  const router = express.Router();

  // Formularios web
  router.get("/registro", controladorAuth.mostrarRegistro);
  router.get("/login", controladorAuth.mostrarLogin);

  // Operaciones web
  router.post("/registro", controladorAuth.registrar);
  router.post("/login", controladorAuth.iniciarSesion);
  router.post("/salir", controladorAuth.cerrarSesion);

  return router;
}

module.exports = { crearRouterAuth };
