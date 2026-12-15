// -------------------------------------------------------------
//  server.js
//  Servidor backend con Express + Firebase Admin + Login
// -------------------------------------------------------------
const { cifrar, descifrar } = require ("./Security/encryption.js");

const express = require("express");
const app = express();

app.use(express.json());

// -------------------------------------------------------------
//  Importamos Firebase Admin (Firetore + Storage)
// -------------------------------------------------------------
const { db, bucket } = require("./firebase");

// -------------------------------------------------------------
//  Importamos el manejador de login
// -------------------------------------------------------------
const { loginUser } = require("./auth");

// 5. IMPORTAMOS LOS MIDDLEWARES
const { verificarUsuario, soloAdmin, soloCliente } = require("./middlewares/authMiddleware");

// -------------------------------------------------------------
//  Ruta para probar conexión con Firestore
// -------------------------------------------------------------
app.get("/test", async (req, res) => {
  try {
    const snapshot = await db.collection("users").get();
    res.send({
      ok: true,
      message: "Conexión exitosa con Firebase Firestore",
      total_usuarios: snapshot.size
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({
      ok: false,
      error: "Error al conectar con Firestore",
      details: error.message
    });
  }
});

// -------------------------------------------------------------
//  Ruta de LOGIN (POST /login)
// -------------------------------------------------------------
app.post("/login", async (req, res) => {
  const { correo, password } = req.body;

  const result = await loginUser(correo, password);

  if (!result.ok) {
    return res.status(400).json(result);
  }

  res.json(result);
});

// Ruta protegida solo para ADMIN
app.get("/admin-test", verificarUsuario, soloAdmin, (req, res) => {
  res.json({ ok: true, msg: "Bienvenido ADMIN", usuario: req.usuario });
});

// Ruta protegida solo para CLIENTE
app.get("/cliente-test", verificarUsuario, soloCliente, (req, res) => {
  res.json({ ok: true, msg: "Bienvenido CLIENTE", usuario: req.usuario });
});

// -------------------------------------------------------------
//  Iniciar servidor
// -------------------------------------------------------------
app.listen(3000, () => {
  console.log("Servidor backend funcionando en http://localhost:3000");
  console.log("Firebase inicializado correctamente");
});

// -------------------------------------------
// 🟣 PRUEBA DE CIFRADO EN BACKEND
// Esto es SOLO demostración para el profesor.
// -------------------------------------------

const dato = "Dato importante del sistema";

// Cifrar
const cifrado = cifrar(dato);
console.log("📌 [BACKEND] Texto cifrado (AES-256):", cifrado);

// Descifrar
const descifrado = descifrar(cifrado);
console.log("📌 [BACKEND] Texto descifrado:", descifrado);
// -------------------------------------------
