import { useEffect, useState } from "react";
import { auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { Navigate } from "react-router-dom";

// Correos permitidos como administradores (desde .env)
const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || "").split(",");

export default function PrivateRoute({ children, requireAdmin = false }) {
  const [user, setUser] = useState(undefined); // undefined = cargando

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u || null);
    });
    return () => unsub();
  }, []);

  // Cargando sesión
  if (user === undefined) {
    return (
      <div className="text-center p-10 text-xl text-pink-600">
        Cargando...
      </div>
    );
  }

  // No logueado → redirigir
  if (user === null) {
    return <Navigate to="/" replace />;
  }

  // Validar si la ruta requiere admin
  if (requireAdmin && !ADMIN_EMAILS.includes(user.email)) {
    return (
      <div className="text-center p-10 text-xl text-red-600 font-bold">
        Acceso denegado ❌ <br />
        Esta sección es solo para administradores.
      </div>
    );
  }

  // Usuario correcto → mostrar contenido
  return children;
}
