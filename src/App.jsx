import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CarritoDropdown from "./components/CarritoDropdown";
import CarritoFlotante from "./components/CarritoFlotante";
import { CarritoProvider } from "./context/CarritoContext";

import Inicio from "./pages/Inicio";
import Productos from "./pages/Productos";
import Nosotros from "./pages/Nosotros";

import { AdminAuthProvider } from "./context/AdminAuthContext";
import ProtectedRoute from "./components/admin/ProtectedRoute";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProductos from "./pages/admin/AdminProductos";
import AdminProductoForm from "./pages/admin/AdminProductoForm";

function Contenido() {
    const location = useLocation();
    const esAdmin = location.pathname.startsWith("/admin");

    return (
        <>
            {!esAdmin && <Navbar />}

            <Routes>
                {/* Público */}
                <Route path="/" element={<Inicio />} />
                <Route path="/productos" element={<Productos />} />
                <Route path="/nosotros" element={<Nosotros />} />

                {/* Admin */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute>
                            <AdminLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<AdminDashboard />} />
                    <Route path="productos" element={<AdminProductos />} />
                    <Route path="productos/nuevo" element={<AdminProductoForm />} />
                    <Route path="productos/:id/editar" element={<AdminProductoForm />} />
                </Route>
            </Routes>

            {!esAdmin && <Footer />}
            {!esAdmin && <CarritoDropdown />}
            {!esAdmin && <CarritoFlotante />}
        </>
    );
}

function App() {
    return (
        <CarritoProvider>
            <AdminAuthProvider>
                <BrowserRouter>
                    <Contenido />
                </BrowserRouter>
            </AdminAuthProvider>
        </CarritoProvider>
    );
}

export default App;