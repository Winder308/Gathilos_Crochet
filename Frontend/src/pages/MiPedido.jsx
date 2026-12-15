// ----------------------------------------------------------
// 📄 Mi Pedido
// Lista de pedidos del cliente + Generar Ticket PDF
// Con Web Worker (hilos reales)
// ----------------------------------------------------------

import { useEffect, useState } from "react";
import { db, auth } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

export default function MiPedido() {
  const [pedidos, setPedidos] = useState([]);
  const [mensaje, setMensaje] = useState("");

  const pedidosRef = collection(db, "pedidos");

  // Obtener SOLO pedidos del cliente actual
  const obtenerMisPedidos = async () => {
    const emailCliente = auth.currentUser?.email;

    const q = query(pedidosRef, where("cliente", "==", emailCliente));
    const data = await getDocs(q);

    setPedidos(data.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    obtenerMisPedidos();
  }, []);

  // Generar ticket PDF usando Web Worker
  const generarTicket = (pedido) => {
    const worker = new Worker(
        new URL("../workers/ticketWorker.js", import.meta.url),
        { type: "module" }
    );


    worker.postMessage(pedido);

    worker.onmessage = (event) => {
      console.log("PDF generado:", event.data);

      const blob = new Blob([event.data], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `ticket_${pedido.id}.pdf`;
      a.click();

      worker.terminate();
    };

    setMensaje("Generando ticket...");

    setTimeout(() => setMensaje(""), 2000);
  };

  return (
    <div className="p-6 bg-pink-100 min-h-screen">
      <h1 className="text-4xl font-bold text-center text-pink-600 mb-8">
        Mis Pedidos
      </h1>

      {mensaje && (
        <div className="bg-purple-300 text-purple-800 text-center p-2 rounded-lg mb-4 font-semibold">
          {mensaje}
        </div>
      )}

      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {pedidos.map((p) => (
          <div
            key={p.id}
            className="bg-white p-5 rounded-xl shadow-lg border border-pink-300"
          >
            <img
              src={p.imagen}
              className="w-full h-40 object-cover rounded-xl mb-3"
            />

            <h2 className="text-xl font-bold text-pink-600">{p.producto}</h2>
            <p className="text-gray-700">Cantidad: {p.cantidad}</p>
            <p className="text-gray-800 font-semibold">Total: ${p.total}</p>
            <p className="text-gray-600">Estado: {p.estado}</p>
            <p className="text-gray-500 text-sm mt-1">
              Fecha: {new Date(p.fecha).toLocaleString()}
            </p>

            <button
              onClick={() => generarTicket(p)}
              className="mt-4 w-full bg-pink-500 hover:bg-pink-600 text-white py-2 rounded-lg font-semibold"
            >
              Descargar Ticket (PDF)
            </button>
          </div>
        ))}
      </div>

      {pedidos.length === 0 && (
        <p className="text-center text-gray-600 font-semibold mt-10">
          Aún no tienes pedidos realizados.
        </p>
      )}
    </div>
  );
}
