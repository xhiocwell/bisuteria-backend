import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext";
import "./admin.css";

export default function AdminLayout() {
    const { admin, logout } = useAdminAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/admin/login");
    };

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="admin-sidebar-brand">
                    <span>✧</span>
                    <strong>Tienda Admin</strong>
                </div>

                <nav className="admin-sidebar-nav">
                    <NavLink to="/admin" end className="admin-nav-link">
                        📊 Dashboard
                    </NavLink>
                    <NavLink to="/admin/productos" className="admin-nav-link">
                        🛍️ Productos
                    </NavLink>
                    <NavLink to="/" className="admin-nav-link">
                        🏠 Ver tienda
                    </NavLink>
                </nav>

                <div className="admin-sidebar-footer">
                    <span className="admin-usuario">👤 {admin?.nombre || "Admin"}</span>
                    <button className="admin-logout" onClick={handleLogout}>
                        Cerrar sesión
                    </button>
                </div>
            </aside>

            <main className="admin-content">
                <Outlet />
            </main>
        </div>
    );
}