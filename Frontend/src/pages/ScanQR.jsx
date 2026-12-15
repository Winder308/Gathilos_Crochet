import { auth, db } from "../firebase";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import Webcam from "react-webcam";
import jsQR from "jsqr";
import { useEffect, useRef, useState } from "react";

export default function ScanQR() {
  const webcamRef = useRef(null);
  const navigate = useNavigate();
  const [qrData, setQrData] = useState("");

  const videoConstraints = {
    facingMode: "environment",
  };

  useEffect(() => {
    const interval = setInterval(() => {
      scan();
    }, 600);

    return () => clearInterval(interval);
  }, []);

  const scan = () => {
    const cam = webcamRef.current;
    if (!cam) return;

    const image = cam.getScreenshot();
    if (!image) return;

    const img = new Image();
    img.src = image;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = img.width;
      canvas.height = img.height;

      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, canvas.width, canvas.height);

      if (code && code.data !== qrData) {
        setQrData(code.data);
        procesarCodigo(code.data);
      }
    };
  };

  const procesarCodigo = async (codigoLeido) => {
    // 🔥 Lista de códigos válidos
    const CODIGOS_VALIDOS = ["GATHILOS-DESCUENTO-10"];

    // ¿El QR está en la lista?
    if (!CODIGOS_VALIDOS.includes(codigoLeido.trim())) {
      alert("❌ QR inválido");
      return;
    }

    // Usuario actual
    const user = auth.currentUser;
    if (!user) {
      alert("Debes iniciar sesión");
      return;
    }

    try {
      const ref = doc(db, "users", user.uid);

      await updateDoc(ref, {
        descuentoActivo: true,
      });

      alert("🎉 ¡Descuento activado correctamente!");
      navigate("/catalogo");

    } catch (error) {
      console.error(error);
      alert("Error al activar el descuento");
    }
  };

  return (
    <div className="p-4 text-center">
      <h1 className="text-xl font-bold mb-4">Escanea tu QR de descuento</h1>

      <Webcam
        ref={webcamRef}
        audio={false}
        screenshotFormat="image/png"
        videoConstraints={videoConstraints}
        className="rounded-lg border w-full max-w-md mx-auto"
      />

      {qrData && (
        <p className="mt-4 text-green-600 font-semibold">
          QR Detectado: {qrData}
        </p>
      )}
    </div>
  );
}
