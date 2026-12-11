const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const mongoose = require("mongoose");

function crearManejadorSesion(secreto) {
  const clienteMongo = mongoose.connection.getClient();

  const almacenSesiones = MongoStore.create({
    client: clienteMongo,
    collectionName: "sesiones",
    ttl: 60 * 60,
    autoRemove: "native",
  });

  return session({
    name: "reservas.sid",
    secret: secreto,
    store: almacenSesiones,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 1000,
    },
  });
}

module.exports = { crearManejadorSesion };
