// ------------------------------------------------------
// 📄 Catálogo de Productos (para CLIENTES) con DESENCRIPTADO AES
// ------------------------------------------------------

import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { auth } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

// 🔐 CryptoJS para descifrar
import CryptoJS from "crypto-js";

export default function Catalogo() {
  const [productos, setProductos] = useState([]);

  // Estados para pedidos
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [mensaje, setMensaje] = useState("");

  // Descuento del usuario
  const [descuentoActivo, setDescuentoActivo] = useState(false);
  const [descuentoUsado, setDescuentoUsado] = useState(false);

  const productosRef = collection(db, "productos");
  const pedidosRef = collection(db, "pedidos");

  // 🔐 CLAVE SECRETA
  const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

  // Obtener descuento del usuario actual
  useEffect(() => {
    const cargarDescuento = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const refUser = doc(db, "users", user.uid);
      const snapUser = await getDoc(refUser);

      if (snapUser.exists()) {
        const d = snapUser.data().descuentoActivo;

        if (d === true) {
          setDescuentoActivo(true);
          setDescuentoUsado(false);
        }
      }
    };

    cargarDescuento();
  }, []);

  // Desaparecer mensaje “YA UTILIZASTE TU DESCUENTO”
  useEffect(() => {
    if (descuentoUsado) {
      const timer = setTimeout(() => {
        setDescuentoUsado(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [descuentoUsado]);

  // ------------------------------------------------------
  // 🔐 OBTENER PRODUCTOS Y DESENCRIPTARLOS
  // ------------------------------------------------------
  const obtenerProductos = async () => {
    const snap = await getDocs(productosRef);

    const lista = snap.docs.map((d) => {
      const data = d.data();

      // Firestore guarda: { data: "ENCRIPTADO" }
      const encrypted = data.data ?? null;

      if (!encrypted) {
        return { id: d.id, ...data }; // por si tienes productos sin cifrar aún
      }

      try {
        // 🔓 DESCIFRAR
        const bytes = CryptoJS.AES.decrypt(encrypted, SECRET_KEY);
        const decrypted = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));

        return { id: d.id, ...decrypted };
      } catch (err) {
        console.log("Error descifrando producto:", err);
        return null;
      }
    });

    setProductos(lista.filter((x) => x !== null));
  };

  useEffect(() => {
    obtenerProductos();
  }, []);

  // Guardar pedido
  const realizarPedido = async () => {
    if (!productoSeleccionado) return;

    const cliente = auth.currentUser?.email || "desconocido";

    const refProducto = doc(db, "productos", productoSeleccionado.id);
    const snapProducto = await getDoc(refProducto);

    if (!snapProducto.exists()) {
      setMensaje("Error: el producto ya no existe.");
      return;
    }

    const datosProducto = snapProducto.data();
    const stockActual = datosProducto.stock;

    if (Number(cantidad) > stockActual) {
      setMensaje(`Stock insuficiente. Solo quedan ${stockActual} unidades.`);
      setTimeout(() => setMensaje(""), 3000);
      return;
    }

    const precioOriginal = Number(productoSeleccionado.precio);
    const precioFinal = descuentoActivo ? precioOriginal * 0.9 : precioOriginal;
    const total = precioFinal * Number(cantidad);

    await addDoc(pedidosRef, {
      producto: productoSeleccionado.nombre,
      precioUnitario: precioFinal,
      cantidad,
      total,
      imagen: productoSeleccionado.imagen,
      fecha: new Date().toISOString(),
      idProducto: productoSeleccionado.id,
      cliente: cliente,
      estado: "pendiente",
      descuentoAplicado: descuentoActivo ? "10%" : "0%",
    });

    await updateDoc(refProducto, {
      stock: stockActual - Number(cantidad),
    });

    try {
      const user = auth.currentUser;
      if (user && descuentoActivo) {
        const refUser = doc(db, "users", user.uid);
        await updateDoc(refUser, {
          descuentoActivo: false,
        });

        setDescuentoActivo(false);
        setDescuentoUsado(true);
      }
    } catch (error) {
      console.log("Error desactivando descuento:", error);
    }

    setMensaje("Pedido realizado con éxito 🎉");
    setProductoSeleccionado(null);
    setCantidad(1);

    setTimeout(() => setMensaje(""), 3000);
  };

  // ------------------------------------------------------
  // 🔥 UI
  // ------------------------------------------------------
  return (
    <div className="p-6 bg-pink-100 min-h-screen">
      <h1 className="text-4xl font-bold text-center text-pink-600 mb-8">
        Catálogo de Productos
      </h1>

      {mensaje && (
        <div className="text-center bg-green-200 text-green-800 py-2 rounded-lg mb-4 font-semibold">
          {mensaje}
        </div>
      )}

      {descuentoActivo && (
        <div className="text-center bg-purple-200 text-purple-800 py-3 rounded-lg mb-6 font-bold text-lg">
          🎉 ¡Tienes un descuento del 10% activo!
        </div>
      )}

      {descuentoUsado && !descuentoActivo && (
        <div className="text-center bg-yellow-200 text-yellow-800 py-3 rounded-lg mb-6 font-bold text-lg">
          😢 Ya utilizaste tu descuento.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
        {productos.map((p) => {
          const precioOriginal = Number(p.precio);
          const precioDescuento = (precioOriginal * 0.9).toFixed(2);

          return (
            <div
              key={p.id}
              className="bg-white rounded-xl shadow-lg p-5 border border-pink-200"
            >
              {p.imagen && (
                <img
                  src={p.imagen}
                  alt={p.nombre}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              )}

              <h2 className="text-2xl font-bold text-pink-600">{p.nombre}</h2>

              {descuentoActivo ? (
                <p className="text-green-600 text-lg font-bold">
                  ${precioDescuento}
                  <span className="line-through text-gray-500 text-sm ml-2">
                    ${precioOriginal}
                  </span>
                </p>
              ) : (
                <p className="text-gray-600 text-lg font-semibold">
                  ${precioOriginal}
                </p>
              )}

              {p.stock > 0 ? (
                <p className="text-sm font-semibold text-pink-700">
                  Stock disponible: {p.stock}
                </p>
              ) : (
                <p className="text-sm font-semibold text-red-600">
                  ⚠️ Agotado temporalmente
                </p>
              )}

              <p className="text-gray-700 mt-2">{p.descripcion}</p>

              <button
                onClick={() => p.stock > 0 && setProductoSeleccionado(p)}
                disabled={p.stock === 0}
                className={`mt-4 w-full py-2 rounded-lg font-semibold text-white
                  ${
                    p.stock === 0
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-pink-500 hover:bg-pink-600"
                  }`}
              >
                {p.stock === 0 ? "Agotado" : "Hacer Pedido"}
              </button>
            </div>
          );
        })}
      </div>

      {productoSeleccionado && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-xl w-96 shadow-lg">
            <h2 className="text-2xl font-bold text-pink-600 mb-4">
              Pedido - {productoSeleccionado.nombre}
            </h2>

            <img
              src={productoSeleccionado.imagen}
              className="w-full h-40 object-cover rounded-lg mb-3"
            />

            <label className="font-semibold">Cantidad:</label>
            <input
              type="number"
              min="1"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              className="w-full p-3 border mt-1 rounded-lg"
            />

            <p className="mt-3 font-bold text-lg">
              Total: $
              {(
                (descuentoActivo
                  ? productoSeleccionado.precio * 0.9
                  : productoSeleccionado.precio) * cantidad
              ).toFixed(2)}
            </p>

            <div className="flex gap-3 mt-4">
              <button
                onClick={realizarPedido}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg font-semibold"
              >
                Confirmar
              </button>

              <button
                onClick={() => setProductoSeleccionado(null)}
                className="flex-1 bg-gray-400 hover:bg-gray-500 text-white py-2 rounded-lg font-semibold"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
