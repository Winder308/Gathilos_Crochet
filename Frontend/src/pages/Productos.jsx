// --------------------------------------------
// CRUD de Productos (CON CIFRADO AES)
// Guarda productos encriptados en Firestore
// --------------------------------------------

import { useState, useEffect } from "react";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  doc,
} from "firebase/firestore";

// 🔐 AES
import CryptoJS from "crypto-js";

export default function Productos() {
  const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

  // Campos
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [categoria, setCategoria] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [imagen, setImagen] = useState("");
  const [stock, setStock] = useState("");

  const [listaProductos, setListaProductos] = useState([]);
  const [idEditando, setIdEditando] = useState(null);

  const productosRef = collection(db, "productos");

  // --------------------------------------------
  // DESENCRIPTAR para mostrar al ADMIN
  // --------------------------------------------
  const desencriptarProducto = (encrypted) => {
    try {
      const bytes = CryptoJS.AES.decrypt(encrypted, SECRET_KEY);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (err) {
      console.log("Error descifrando producto:", err);
      return null;
    }
  };

  // --------------------------------------------
  // Cargar productos
  // --------------------------------------------
  const obtenerProductos = async () => {
    const snap = await getDocs(productosRef);

    const lista = snap.docs.map((d) => {
      const data = d.data();

      // Producto cifrado
      if (data.data) {
        const dec = desencriptarProducto(data.data);
        return { id: d.id, ...dec };
      }

      // Productos antiguos sin cifrar
      return { id: d.id, ...data };
    });

    setListaProductos(lista);
  };

  useEffect(() => {
    obtenerProductos();
  }, []);

  // --------------------------------------------
  // ENCRIPTAR un producto
  // --------------------------------------------
  const cifrarProducto = () => {
    const obj = {
      nombre,
      precio: Number(precio),
      categoria,
      descripcion,
      imagen,
      stock: Number(stock),
    };

    return CryptoJS.AES.encrypt(JSON.stringify(obj), SECRET_KEY).toString();
  };

  // --------------------------------------------
  // CREAR PRODUCTO
  // --------------------------------------------
  const crearProducto = async () => {
    try {
      const encrypted = cifrarProducto();

      await addDoc(productosRef, {
        data: encrypted, // 🔐 guardar todo cifrado
      });

      setNombre("");
      setPrecio("");
      setCategoria("");
      setDescripcion("");
      setImagen("");
      setStock("");

      obtenerProductos();
    } catch (error) {
      console.error("Error al agregar producto: ", error);
    }
  };

  // --------------------------------------------
  // INICIAR EDICIÓN
  // --------------------------------------------
  const iniciarEdicion = (p) => {
    setIdEditando(p.id);
    setNombre(p.nombre);
    setPrecio(p.precio);
    setCategoria(p.categoria);
    setDescripcion(p.descripcion);
    setImagen(p.imagen);
    setStock(p.stock);
  };

  // --------------------------------------------
  // GUARDAR EDICIÓN (cifrar actualizado)
  // --------------------------------------------
  const guardarEdicion = async () => {
    const productoDoc = doc(db, "productos", idEditando);
    const encrypted = cifrarProducto();

    await updateDoc(productoDoc, { data: encrypted });

    setIdEditando(null);
    setNombre("");
    setPrecio("");
    setCategoria("");
    setDescripcion("");
    setImagen("");
    setStock("");

    obtenerProductos();
  };

  // --------------------------------------------
  // ELIMINAR
  // --------------------------------------------
  const eliminarProducto = async (id) => {
    await deleteDoc(doc(db, "productos", id));
    obtenerProductos();
  };

  // --------------------------------------------
  // UI
  // --------------------------------------------
  return (
    <div className="p-6 bg-pink-100 min-h-screen">
      <h1 className="text-4xl font-bold text-center text-pink-600 mb-8">
        Gestión de Productos (Cifrado)
      </h1>

      <div className="max-w-4xl mx-auto bg-white p-6 rounded-xl shadow-lg">

        <h2 className="text-2xl font-semibold text-pink-500 mb-4">
          {idEditando ? "Editar Producto" : "Agregar Producto"}
        </h2>

        <div className="grid grid-cols-2 gap-4">
          <input className="p-3 border rounded-lg" placeholder="Nombre"
            value={nombre} onChange={(e) => setNombre(e.target.value)} />

          <input className="p-3 border rounded-lg" type="number"
            placeholder="Precio" value={precio}
            onChange={(e) => setPrecio(e.target.value)} />

          <input className="p-3 border rounded-lg" placeholder="Categoría"
            value={categoria} onChange={(e) => setCategoria(e.target.value)} />

          <input className="p-3 border rounded-lg" type="number"
            placeholder="Stock" value={stock}
            onChange={(e) => setStock(e.target.value)} />

          <input className="col-span-2 p-3 border rounded-lg"
            placeholder="URL de la Imagen" value={imagen}
            onChange={(e) => setImagen(e.target.value)} />

          <textarea className="col-span-2 p-3 border rounded-lg"
            placeholder="Descripción"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)} ></textarea>
        </div>

        <button
          onClick={idEditando ? guardarEdicion : crearProducto}
          className="mt-4 w-full bg-pink-500 hover:bg-pink-600 text-white py-3 rounded-lg font-semibold">
          {idEditando ? "Guardar Cambios" : "Agregar Producto"}
        </button>
      </div>

      <h2 className="text-3xl font-bold text-pink-600 text-center mt-10 mb-4">
        Lista de Productos
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {listaProductos.map((p) => (
          <div key={p.id}
            className="bg-white p-4 rounded-xl shadow-lg border border-pink-200">

            {p.imagen && (
              <img src={p.imagen} className="w-full h-48 object-cover rounded-lg mb-3" />
            )}

            <h3 className="text-xl font-bold text-pink-600">{p.nombre}</h3>
            <p className="text-gray-700">${p.precio}</p>
            <p className="text-gray-500">Categoría: {p.categoria}</p>
            <p className="text-gray-500">Stock: {p.stock}</p>
            <p className="text-gray-700 mt-2">{p.descripcion}</p>

            <div className="flex gap-2 mt-4">
              <button onClick={() => iniciarEdicion(p)}
                className="flex-1 bg-purple-500 hover:bg-purple-600 text-white py-2 rounded-lg">
                Editar
              </button>

              <button onClick={() => eliminarProducto(p.id)}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg">
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
