function crearControladorAuth(servicioUsuarios) {
  function mostrarRegistro(req, res) {
    res.render("auth/registro", {
      titulo: "Registro de usuario",
      error: null,
      valores: {},
    });
  }

  function mostrarLogin(req, res) {
    res.render("auth/login", {
      titulo: "Iniciar sesión",
      error: null,
      valores: {},
    });
  }

  async function registrar(req, res, next) {
    const esApi = req.originalUrl.startsWith("/api/");

    try {
      const usuario = await servicioUsuarios.registrar(req.body);

      if (esApi) {
        return res.status(201).json({ usuario });
      }

      return res.redirect(303, "/auth/login");
    } catch (error) {
      if (
        error.codigo === "DATOS_INVALIDOS" ||
        error.codigo === "EMAIL_DUPLICADO"
      ) {
        const estado = error.codigo === "EMAIL_DUPLICADO" ? 409 : 400;

        if (esApi) {
          return res.status(estado).json({ error: error.message });
        }

        return res.status(estado).render("auth/registro", {
          titulo: "Registro de usuario",
          error: error.message,
          valores: { email: req.body.email ?? "" },
        });
      }

      return next(error);
    }
  }

  async function iniciarSesion(req, res, next) {
    const esApi = req.originalUrl.startsWith("/api/");

    try {
      const usuario = await servicioUsuarios.autenticar(req.body);

      req.session.regenerate((error) => {
        if (error) return next(error);

        req.session.usuario = usuario;

        req.session.save((errorGuardado) => {
          if (errorGuardado) return next(errorGuardado);

          if (esApi) {
            return res.status(200).json({ usuario });
          }

          return res.redirect(303, "/reservas");
        });
      });
    } catch (error) {
      if (
        error.codigo === "DATOS_INVALIDOS" ||
        error.codigo === "CREDENCIALES_INVALIDAS"
      ) {
        const estado = error.codigo === "DATOS_INVALIDOS" ? 400 : 401;

        if (esApi) {
          return res.status(estado).json({ error: error.message });
        }

        return res.status(estado).render("auth/login", {
          titulo: "Iniciar sesión",
          error: error.message,
          valores: { email: req.body.email ?? "" },
        });
      }

      return next(error);
    }
  }

  function consultarSesion(req, res) {
    const usuario = req.session?.usuario;

    if (!usuario) {
      return res.status(401).json({
        error: "No hay una sesión activa.",
      });
    }

    return res.status(200).json({ usuario });
  }

  function cerrarSesion(req, res, next) {
    const esApi = req.originalUrl.startsWith("/api/");

    req.session.destroy((error) => {
      if (error) return next(error);

      res.clearCookie("reservas.sid", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });

      if (esApi) {
        return res.status(204).end();
      }

      return res.redirect(303, "/");
    });
  }

  return {
    mostrarRegistro,
    mostrarLogin,
    registrar,
    iniciarSesion,
    consultarSesion,
    cerrarSesion,
  };
}

module.exports = { crearControladorAuth };
