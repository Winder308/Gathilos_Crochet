// ------------------------------------------------------
// 📄 Inventario.jsx
// Inventario simple de productos (solo para ADMIN)
// Permite:
//  ✔ Ver listado de productos con su stock
//  ✔ Aumentar stock (+)
//  ✔ Disminuir stock (–)
//  ✔ Evitar stock negativo
// ------------------------------------------------------

import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";

export default function Inventario() {
  const [productos, setProductos] = useState([]);
  const [mensaje, setMensaje] = useState("");

  const productosRef = collection(db, "productos");

  // ------------------------------------------------------
  // 🔄 Obtener productos con su stock
  // ------------------------------------------------------
  const obtenerProductos = async () => {
    const snap = await getDocs(productosRef);
    const lista = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
    setProductos(lista);
  };

  useEffect(() => {
    obtenerProductos();
  }, []);

  // ------------------------------------------------------
  // ➕ Aumentar stock (+1)
  // ------------------------------------------------------
  const aumentarStock = async (producto) => {
    const ref = doc(db, "productos", producto.id);

    await updateDoc(ref, {
      stock: producto.stock + 1,
    });

    setMensaje("Stock aumentado ✔");
    setTimeout(() => setMensaje(""), 2000);

    // Actualizar visualmente
    setProductos((prev) =>
      prev.map((p) =>
        p.id === producto.id ? { ...p, stock: p.stock + 1 } : p
      )
    );
  };

  // ------------------------------------------------------
  // ➖ Disminuir stock (-1)
  // No permite bajar de cero
  // ------------------------------------------------------
  const disminuirStock = async (producto) => {
    if (producto.stock === 0) return;

    const ref = doc(db, "productos", producto.id);

    await updateDoc(ref, {
      stock: producto.stock - 1,
    });

    setMensaje("Stock disminuido ✔");
    setTimeout(() => setMensaje(""), 2000);

    // Actualizar visualmente
    setProductos((prev) =>
      prev.map((p) =>
        p.id === producto.id ? { ...p, stock: p.stock - 1 } : p
      )
    );
  };

  // ------------------------------------------------------
  // 🎨 Determinar color del stock (alertas visuales)
  // ------------------------------------------------------
  const colorStock = (stock) => {
    if (stock === 0) return "text-red-600 font-bold"; // Agotado
    if (stock <= 2) return "text-yellow-600 font-bold"; // Bajo
    return "text-green-700 font-semibold"; // OK
  };

  // ------------------------------------------------------
  // 🖥️ Render
  // ------------------------------------------------------
  return (
    <div className="p-6 bg-purple-50 min-h-screen">
      <h1 className="text-3xl font-bold text-purple-600 text-center mb-6">
        Inventario de Productos
      </h1>

      {mensaje && (
        <div className="bg-green-200 text-green-800 text-center py-2 mb-4 rounded-lg font-semibold">
          {mensaje}
        </div>
      )}

      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {productos.map((p) => (
          <div
            key={p.id}
            className="bg-white p-5 rounded-xl shadow-md border border-purple-200"
          >
            <h2 className="text-xl font-bold text-purple-700">{p.nombre}</h2>
            <p className="text-gray-600">{p.descripcion}</p>

            {/* Estado del stock con color */}
            <p className={`mt-2 ${colorStock(p.stock)}`}>
              Stock: {p.stock}
            </p>

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => disminuirStock(p)}
                className="flex-1 bg-red-400 hover:bg-red-500 text-white py-2 rounded-lg font-semibold"
              >
                –
              </button>

              <button
                onClick={() => aumentarStock(p)}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg font-semibold"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
