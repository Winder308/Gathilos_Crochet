// -------------------------------------------------------------
//  authMiddleware.js
// -------------------------------------------------------------
//  Este archivo contiene los "middlewares" encargados de:
//   - Verificar si el usuario está autenticado mediante UID.
//   - Cargar los datos del usuario desde Firestore.
//   - Restringir acceso según el rol del usuario (admin/cliente).
//
//  Los middlewares se colocan entre la petición del cliente
//  y la función final del endpoint.
//
//  Ejemplo:
//     app.get("/admin/panel",
//             verificarUsuario,
//             soloAdmin,
//             (req, res) => res.send("Hola admin"));
//
//  IMPORTANTE:
//  El frontend o Thunder Client debe enviar el UID en los HEADERS:
//       uid: <uid-del-usuario>
// -------------------------------------------------------------

const { db } = require("../firebase");


// -------------------------------------------------------------
//  MIDDLEWARE 1: verificarUsuario
// -------------------------------------------------------------
//  - Verifica que el cliente envió el UID en los headers
//  - Busca en Firestore el documento del usuario
//  - Guarda los datos del usuario en req.usuario
//  - Si no existe o es inválido → acceso denegado
// -------------------------------------------------------------
async function verificarUsuario(req, res, next) {
  
  // El frontend debe enviar el UID del usuario en los headers.
  const uid = req.headers.uid;

  // Si no envió UID en los headers → acceso denegado
  if (!uid) {
    return res.status(401).json({
      ok: false,
      error: "No se envió UID en los headers. Acceso denegado."
    });
  }

  try {
    // Buscar usuario en Firestore
    const snap = await db.collection("users").doc(uid).get();

    // Si el documento NO existe → el UID no corresponde a ningún usuario
    if (!snap.exists) {
      return res.status(401).json({
        ok: false,
        error: "El usuario no existe en Firestore"
      });
    }

    // Guardamos los datos del usuario en la petición
    req.usuario = snap.data();
    req.usuario.uid = uid;

    // Todo correcto → pasar al siguiente middleware o ruta
    next();

  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: "Error interno al verificar usuario",
      details: error.message
    });
  }
}


// -------------------------------------------------------------
//  MIDDLEWARE 2: soloAdmin
// -------------------------------------------------------------
//  - Solo permite continuar si req.usuario.rol === "admin"
//  - Si no es admin → acceso denegado
// -------------------------------------------------------------
function soloAdmin(req, res, next) {
  
  if (req.usuario.rol !== "admin") {
    return res.status(403).json({
      ok: false,
      error: "Acceso denegado: Esta ruta es solo para administradores"
    });
  }

  next();
}


// -------------------------------------------------------------
//  MIDDLEWARE 3: soloCliente
// -------------------------------------------------------------
//  - Solo permite continuar si req.usuario.rol === "cliente"
//  - Si es admin o no está definido → acceso denegado
// -------------------------------------------------------------
function soloCliente(req, res, next) {

  if (req.usuario.rol !== "cliente") {
    return res.status(403).json({
      ok: false,
      error: "Acceso denegado: Esta ruta es solo para clientes"
    });
  }

  next();
}


// -------------------------------------------------------------
//  Exportar los middlewares para usarlos en server.js
// -------------------------------------------------------------
module.exports = {
  verificarUsuario,
  soloAdmin,
  soloCliente
};
