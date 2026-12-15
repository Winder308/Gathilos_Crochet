// ----------------------------------------------------------
// encryption.js — Cifrado AES-256 (CommonJS version)
// ----------------------------------------------------------

const crypto = require("crypto");

// Clave y vector inicial
const key = crypto.randomBytes(32); // 256-bit
const iv = crypto.randomBytes(16);  // 128-bit

// Cifrar
function cifrar(texto) {
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  let encrypted = cipher.update(texto, "utf8", "hex");
  encrypted += cipher.final("hex");
  return encrypted;
}

// Describir
function descifrar(textoCifrado) {
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  let decrypted = decipher.update(textoCifrado, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

module.exports = { cifrar, descifrar };
