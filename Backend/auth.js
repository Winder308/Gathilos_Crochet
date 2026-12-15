// -------------------------------------------------------------
//  auth.js
//  Manejo de inicio de sesión usando Firebase Authentication
//  desde Node.js (backend).
//
//  Flujo completo:
//  1. Verifica correo y contraseña en Firebase Auth
//  2. Obtiene UID del usuario
//  3. Busca documento en Firestore (nombre, rol, correo)
//  4. Devuelve datos seguros al frontend
// -------------------------------------------------------------

const { db } = require("./firebase");

// Necesario para AUTH desde backend (SDK Cliente)
const { initializeApp } = require("firebase/app");
const { getAuth, signInWithEmailAndPassword } = require("firebase/auth");

// -------------------------------------------------------------
//  Configuración de Firebase Cliente
//  (ESTO ES DIFERENTE a firebase-admin del backend)
// -------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyCG3nRreU767RUpf0kVw58jM0LyHLKZcVc",
  authDomain: "gathilos-crochet.firebaseapp.com",
  projectId: "gathilos-crochet",
  storageBucket: "gathilos-crochet.firebasestorage.app",
};

// Inicializamos Firebase Cliente
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// -------------------------------------------------------------
//  LOGIN — Verificar usuario + cargar rol desde Firestore
// -------------------------------------------------------------
async function loginUser(correo, password) {
  try {
    // 1. Autenticar usuario en Firebase Auth
    const userCredential = await signInWithEmailAndPassword(auth, correo, password);
    const user = userCredential.user;

    // UID único del usuario
    const uid = user.uid;

    // 2. Buscar rol en Firestore
    const userDoc = await db.collection("users").doc(uid).get();

    if (!userDoc.exists) {
      return { ok: false, error: "El usuario no tiene perfil en Firestore." };
    }

    const data = userDoc.data();

    // 3. Respuesta final al frontend
    return {
      ok: true,
      uid,
      nombre: data.nombre,
      correo: data.correo,
      rol: data.rol,
      telefono: data.telefono || null
    };

  } catch (error) {
    return { ok: false, error: error.message };
  }
}

module.exports = { loginUser };
