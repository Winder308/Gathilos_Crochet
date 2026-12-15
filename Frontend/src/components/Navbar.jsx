import { useEffect, useState } from "react";
import { auth } from "../firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { Link } from "react-router-dom";

export default function Navbar() {
  const [userEmail, setUserEmail] = useState(null);

  // Listener del usuario autenticado
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserEmail(user.email);
      } else {
        setUserEmail(null);
      }
    });

    return () => unsub();
  }, []);

  // Si no hay usuario → no mostrar navbar
  if (!userEmail) return null;

  const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || "").split(",");
  const esAdmin = ADMIN_EMAILS.includes(userEmail);

  const cerrarSesion = async () => {
    await signOut(auth);
    window.location.href = "/";
  };

  return (
    <nav className="bg-purple-600 text-white p-4 flex justify-between items-center">
      <h1 className="text-xl font-bold">Gathilos</h1>

      <div className="flex gap-4 text-lg">
        {esAdmin ? (
          <>
            <Link to="/productos" className="hover:text-pink-200">Productos</Link>
            <Link to="/admin/pedidos" className="hover:text-pink-200">Gestión de Pedidos</Link>
            <Link to="/admin/inventario" className="hover:text-pink-200">Inventario</Link>
          </>
        ) : (
          <>
            <Link to="/catalogo" className="hover:text-pink-200">Catálogo</Link>
            <Link to="/mipedido" className="hover:text-pink-200">Mi Pedido</Link>
            <Link to="/scan" className="hover:text-pink-200">Escanear QR</Link>
          </>
        )}
      </div>

      <button
        onClick={cerrarSesion}
        className="bg-pink-500 hover:bg-pink-600 px-3 py-1 rounded-lg font-semibold"
      >
        Cerrar sesión
      </button>
    </nav>
  );
}
