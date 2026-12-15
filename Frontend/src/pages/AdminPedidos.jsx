// ------------------------------------------------------
// 📄 AdminPedidos.jsx
// Página del panel de administrador para gestionar pedidos
// Permite:
//  ✔ Ver la lista de pedidos ordenados por fecha
//  ✔ Visualizar datos del cliente, total, cantidad y fecha
//  ✔ Ver el estado actual del pedido (pendiente, proceso, entregado)
//  ✔ Cambiar el estado del pedido desde un menú desplegable
// ------------------------------------------------------

import { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  orderBy,
  query,
} from "firebase/firestore";

export default function AdminPedidos() {
  // Lista de pedidos obtenidos desde Firestore
  const [pedidos, setPedidos] = useState([]);

  // Mensaje de confirmación o error para mostrar al admin
  const [mensaje, setMensaje] = useState("");

  const pedidosRef = collection(db, "pedidos");

  // ------------------------------------------------------
  // 🔄 Obtener pedidos desde Firestore (solo lectura)
  // Se ordenan por fecha de más reciente a más antiguo
  // ------------------------------------------------------
  const obtenerPedidos = async () => {
    try {
      const q = query(pedidosRef, orderBy("fecha", "desc"));
      const snap = await getDocs(q);

      // Convertir documentos en objetos manejables
      const lista = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setPedidos(lista);
    } catch (error) {
      console.error("Error al obtener pedidos:", error);
      setMensaje("Error al cargar pedidos.");
    }
  };

  // Cargar pedidos automáticamente al abrir la página
  useEffect(() => {
    obtenerPedidos();
  }, []);

  // ------------------------------------------------------
  // 🔧 Cambiar estado del pedido en Firestore
  // Actualiza:
  //  - Firestore
  //  - El estado del frontend (sin recargar)
  // ------------------------------------------------------
  const cambiarEstado = async (idPedido, nuevoEstado) => {
    try {
      const ref = doc(db, "pedidos", idPedido);

      // Actualizar en Firestore
      await updateDoc(ref, { estado: nuevoEstado });

      setMensaje("Estado actualizado correctamente ✅");

      // Actualizar visualmente en tabla sin volver a consultar
      setPedidos((prev) =>
        prev.map((p) =>
          p.id === idPedido ? { ...p, estado: nuevoEstado } : p
        )
      );

      setTimeout(() => setMensaje(""), 3000);
    } catch (error) {
      console.error("Error al cambiar estado:", error);
      setMensaje("Error al cambiar el estado.");
      setTimeout(() => setMensaje(""), 3000);
    }
  };

  // ------------------------------------------------------
  // 🎨 Asignar color visual dependiendo del estado del pedido
  // ------------------------------------------------------
  const obtenerColorEstado = (estado) => {
    switch (estado) {
      case "pendiente":
        return "bg-yellow-200 text-yellow-800";
      case "en proceso":
        return "bg-blue-200 text-blue-800";
      case "entregado":
        return "bg-green-200 text-green-800";
      default:
        return "bg-gray-200 text-gray-800";
    }
  };

  // ------------------------------------------------------
  // 🖥️ Render principal de la página
  // ------------------------------------------------------
  return (
    <div className="p-6 bg-pink-50 min-h-screen">
      <h1 className="text-3xl font-bold text-pink-600 mb-4 text-center">
        Gestión de Pedidos (ADMIN)
      </h1>

      {/* Mensaje de confirmación o error */}
      {mensaje && (
        <div className="mb-4 text-center bg-green-100 text-green-800 py-2 rounded-lg font-semibold">
          {mensaje}
        </div>
      )}

      {/* Si no hay pedidos */}
      {pedidos.length === 0 ? (
        <p className="text-center text-gray-600">
          No hay pedidos registrados todavía.
        </p>
      ) : (
        <div className="overflow-x-auto max-w-5xl mx-auto">
          <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
            {/* Encabezados de tabla */}
            <thead className="bg-pink-200">
              <tr>
                <th className="py-2 px-3 text-left text-sm font-semibold text-pink-800">
                  Cliente
                </th>
                <th className="py-2 px-3 text-left text-sm font-semibold text-pink-800">
                  Producto
                </th>
                <th className="py-2 px-3 text-center text-sm font-semibold text-pink-800">
                  Cant
                </th>
                <th className="py-2 px-3 text-center text-sm font-semibold text-pink-800">
                  Total
                </th>
                <th className="py-2 px-3 text-center text-sm font-semibold text-pink-800">
                  Fecha
                </th>
                <th className="py-2 px-3 text-center text-sm font-semibold text-pink-800">
                  Estado
                </th>
                <th className="py-2 px-3 text-center text-sm font-semibold text-pink-800">
                  Acción
                </th>
              </tr>
            </thead>

            {/* Filas con datos */}
            <tbody>
              {pedidos.map((p) => {
                // Si el pedido es viejo y no tiene estado, se asigna "pendiente"
                const estadoActual = p.estado || "pendiente";

                return (
                  <tr key={p.id} className="border-b hover:bg-pink-50">
                    <td className="py-2 px-3 text-sm">{p.cliente}</td>
                    <td className="py-2 px-3 text-sm">{p.producto}</td>
                    <td className="py-2 px-3 text-center text-sm">
                      {p.cantidad}
                    </td>
                    <td className="py-2 px-3 text-center text-sm">
                      ${p.total}
                    </td>

                    {/* Fecha legible */}
                    <td className="py-2 px-3 text-center text-xs text-gray-600">
                      {p.fecha
                        ? new Date(p.fecha).toLocaleString()
                        : "Sin fecha"}
                    </td>

                    {/* Estado del pedido */}
                    <td className="py-2 px-3 text-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${obtenerColorEstado(
                          estadoActual
                        )}`}
                      >
                        {estadoActual.replace("_", " ")}
                      </span>
                    </td>

                    {/* Select para cambiar estado */}
                    <td className="py-2 px-3 text-center">
                      <select
                        value={estadoActual}
                        onChange={(e) =>
                          cambiarEstado(p.id, e.target.value)
                        }
                        className="border rounded-lg px-2 py-1 text-sm"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="en proceso">En proceso</option>
                        <option value="entregado">Entregado</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
