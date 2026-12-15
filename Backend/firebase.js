// -------------------------------------------------------------
//  firebase.js
//  Configuración del backend con Firebase Admin SDK
//  Permite conectar Firestore y Storage desde Node.js
//  Aunque Firebase Storage no esté activado en la consola,
//  este archivo fuerza la creación automática del bucket.
// -------------------------------------------------------------

// Importamos Firebase Admin
const admin = require("firebase-admin");

// Importamos la clave privada descargada desde Firebase Console
// IMPORTANTE: este archivo NO se debe subir a GitHub
const serviceAccount = require("./serviceAccountKey.json");

// Obtenemos el ID del proyecto desde la clave privada
const projectId = serviceAccount.project_id;

// Formamos el nombre del bucket usando el formato correcto
// <project-id>.appspot.com
const bucketName = `${projectId}.appspot.com`;

// Inicializamos Firebase Admin con Firestore y Storage
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: bucketName,
});

// Instancia de Firestore
const db = admin.firestore();

// Instancia del bucket de Storage
const bucket = admin.storage().bucket(bucketName);

// Mensaje de éxito en la conexión
console.log("Conexión con Firebase exitosa");

// Exportamos Firebase para usarlo en todo el backend
module.exports = { admin, db, bucket };
