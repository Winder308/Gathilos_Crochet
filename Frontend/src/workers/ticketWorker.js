// Web Worker para generar PDFs con jsPDF
// (Funciona como un hilo separado del hilo principal)

import { jsPDF } from "jspdf";

onmessage = function (event) {
  const pedido = event.data;
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Ticket de Pedido - Gathilos Crochet", 10, 20);

  doc.setFontSize(12);
  doc.text(`Producto: ${pedido.producto}`, 10, 40);
  doc.text(`Cantidad: ${pedido.cantidad}`, 10, 50);
  doc.text(`Precio Unitario: $${pedido.precioUnitario}`, 10, 60);
  doc.text(`Total: $${pedido.total}`, 10, 70);
  doc.text(`Fecha: ${new Date(pedido.fecha).toLocaleString()}`, 10, 80);
  doc.text(`Cliente: ${pedido.cliente}`, 10, 90);

  const pdf = doc.output("arraybuffer");
  postMessage(pdf);
};
