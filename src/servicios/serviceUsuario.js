const { Buffer } = require("node:buffer");
const bcrypt = require("bcryptjs");
const { Usuario } = require("../modelos/usuarios");

function representarUsuario(usuario) {
  return {
    id: usuario._id ? usuario._id.toString() : usuario.id?.toString(),
    email: usuario.email,
  };
}

function crearServicioUsuariosMongo() {
  async function registrar(datos) {
    if (
      !datos ||
      typeof datos.email !== "string" ||
      typeof datos.clave !== "string"
    ) {
      const error = new Error("El email y la contraseña son obligatorios.");
      error.codigo = "DATOS_INVALIDOS";
      throw error;
    }

    const email = datos.email.trim().toLowerCase();
    const clave = datos.clave;

    if (!email || !email.includes("@")) {
      const error = new Error("El email no es válido.");
      error.codigo = "DATOS_INVALIDOS";
      throw error;
    }

    if (clave.length < 12 || Buffer.byteLength(clave, "utf8") > 72) {
      const error = new Error(
        "La contraseña debe tener al menos 12 caracteres y un máximo de 72 bytes.",
      );
      error.codigo = "DATOS_INVALIDOS";
      throw error;
    }

    const claveHash = await bcrypt.hash(clave, 12);

    try {
      const usuario = await Usuario.create({
        email,
        claveHash,
      });

      return representarUsuario(usuario);
    } catch (error) {
      if (error.code === 11000) {
        const duplicado = new Error("El email ya está registrado.");
        duplicado.codigo = "EMAIL_DUPLICADO";
        throw duplicado;
      }

      throw error;
    }
  }

  async function autenticar(datos) {
    if (
      !datos ||
      typeof datos.email !== "string" ||
      typeof datos.clave !== "string"
    ) {
      const error = new Error("El email y la contraseña son obligatorios.");
      error.codigo = "DATOS_INVALIDOS";
      throw error;
    }

    const email = datos.email.trim().toLowerCase();
    const clave = datos.clave;

    if (!email || !email.includes("@")) {
      const error = new Error("El email no es válido.");
      error.codigo = "DATOS_INVALIDOS";
      throw error;
    }

    if (clave.length < 12 || Buffer.byteLength(clave, "utf8") > 72) {
      const error = new Error("La contraseña no cumple los requisitos.");
      error.codigo = "DATOS_INVALIDOS";
      throw error;
    }

    const usuario = await Usuario.findOne({ email }).select("+claveHash");

    if (!usuario) {
      const error = new Error("Credenciales incorrectas.");
      error.codigo = "CREDENCIALES_INVALIDAS";
      throw error;
    }

    const coincide = await bcrypt.compare(clave, usuario.claveHash);

    if (!coincide) {
      const error = new Error("Credenciales incorrectas.");
      error.codigo = "CREDENCIALES_INVALIDAS";
      throw error;
    }

    return representarUsuario(usuario);
  }

  return {
    registrar,
    autenticar,
  };
}

module.exports = { crearServicioUsuariosMongo };
