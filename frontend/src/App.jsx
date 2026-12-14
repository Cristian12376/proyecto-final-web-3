import Home from "./componentes/Home";
import Header from "./componentes/Header";
import Carta from "./componentes/Carta";
import Reservas from "./componentes/Reservas";
import Footer from "./componentes/Footer";
import RutaProtegida from "./componentes/RutaProtegida";
import ScrollArriba from "./componentes/ScrollArriba";

import Login from "./paginas/Login";
import Registro from "./paginas/Registro";
import OlvidePassword from "./paginas/OlvidePassword";
import RestablecerPassword from "./paginas/RestablecerPassword";
import Panel from "./paginas/Panel";
import AdminPlatos from "./paginas/AdminPlatos";
import AdminUsuarios from "./paginas/AdminUsuarios";
import AdminLogs from "./paginas/AdminLogs";

import { AuthProvider } from "./contexto/AuthContext";

import "./estilos/tema.css";
import "./estilos/header.css";
import "./estilos/home.css";
import "./estilos/servicios.css";
import "./estilos/carta.css";
import "./estilos/reservas.css";
import "./estilos/footer.css";
import "./estilos/app.css";
import "./estilos/miccos.css";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

export default function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AuthProvider>
          <ScrollArriba />
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/Carta" element={<Carta />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/olvide-password" element={<OlvidePassword />} />
            <Route path="/restablecer/:token" element={<RestablecerPassword />} />

            <Route path="/Reservas" element={<RutaProtegida><Reservas /></RutaProtegida>} />

            <Route path="/panel" element={<RutaProtegida roles={["admin", "mesero"]}><Panel /></RutaProtegida>} />

            <Route path="/admin/platos" element={<RutaProtegida roles={["admin"]}><AdminPlatos /></RutaProtegida>} />
            <Route path="/admin/usuarios" element={<RutaProtegida roles={["admin"]}><AdminUsuarios /></RutaProtegida>} />
            <Route path="/admin/logs" element={<RutaProtegida roles={["admin"]}><AdminLogs /></RutaProtegida>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Footer />
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}
