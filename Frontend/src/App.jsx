import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Navbar from "./components/Navbar";
import Productos from "./pages/Productos";
import PrivateRoute from "./components/PrivateRoute";
import Catalogo from "./pages/Catalogo";
import MiPedido from "./pages/MiPedido";
import AdminPedidos from "./pages/AdminPedidos";
import Inventario from "./pages/Inventario";
import ScanQR from "./pages/ScanQR";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* Login */}
        <Route path="/" element={<Login />} />

        {/* ADMIN */}
        <Route
          path="/productos"
          element={
            <PrivateRoute>
              <Productos />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/pedidos"
          element={
            <PrivateRoute role="admin">
              <AdminPedidos />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/inventario"
          element={
            <PrivateRoute role="admin">
              <Inventario />
            </PrivateRoute>
          }
        />  

        {/* CLIENTES */}
        <Route
          path="/catalogo"
          element={
            <PrivateRoute>
              <Catalogo />
            </PrivateRoute>
          }
        />

        <Route
          path="/mipedido"
          element={
          <PrivateRoute>
            <MiPedido />
          </PrivateRoute>
          }
        />

        <Route 
          path="/scan" 
          element={
            <ScanQR />
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
