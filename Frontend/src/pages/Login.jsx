import { useState } from "react";
import { auth } from "../firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";


export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // LISTA DE CORREOS ADMINS Y CLIENTES (desde .env)
  const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || "").split(",");
  const CLIENT_EMAILS = (import.meta.env.VITE_CLIENT_EMAILS || "").split(",");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userEmail = userCredential.user.email;

      // SI ES ADMIN
      if (ADMIN_EMAILS.includes(userEmail)) {
        navigate("/productos");
        return;
      }

      // SI ES CLIENTE
      if (CLIENT_EMAILS.includes(userEmail)) {
        navigate("/catalogo");
        return;
      }

      // SI NO COINCIDE CON NINGUNO
      setError("Tu usuario no tiene rol asignado.");

    } catch (err) {
      setError("Correo o contraseña incorrectos.");
      console.error(err);
    }
  };

  return (
    <div className="h-screen flex justify-center items-center bg-pink-100">
      <div className="bg-white p-8 rounded-xl shadow-lg w-96">

        <h1 className="text-3xl font-bold text-center text-pink-600 mb-6">Iniciar Sesión</h1>

        <input
          type="email"
          placeholder="Correo"
          className="w-full p-3 mb-4 border rounded-lg focus:ring-2 focus:ring-pink-400"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Contraseña"
          className="w-full p-3 mb-4 border rounded-lg focus:ring-2 focus:ring-pink-400"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <p className="text-red-500 text-center mb-4">{error}</p>
        )}

        <button
          onClick={handleLogin}
          className="w-full bg-pink-500 hover:bg-pink-600 text-white py-3 rounded-lg font-semibold transition"
        >
          Entrar
        </button>
      </div>
    </div>
  );
}
