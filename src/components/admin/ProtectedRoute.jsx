import { Navigate } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext";

export default function ProtectedRoute({ children }) {
    const { estaLogueado } = useAdminAuth();
    if (!estaLogueado) return <Navigate to="/admin/login" replace />;
    return children;
}