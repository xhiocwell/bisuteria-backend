import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext";
import "./admin.css";

export default function AdminLogin() {
    const { login, estaLogueado } = useAdminAuth();
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);

    if (estaLogueado) return <Navigate to="/admin" replace />;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setCargando(true);
        try {
            await login(usuario, password);
            navigate("/admin");
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="admin-login-page">
            <form className="admin-login-card" onSubmit={handleSubmit}>
                <div className="admin-login-header">
                    <span className="admin-login-eyebrow">PANEL DE ADMINISTRACIÓN</span>
                    <h1>Iniciar sesión</h1>
                    <p>Accede con tu cuenta de administrador</p>
                </div>

                {error && <div className="admin-alert admin-alert-error">{error}</div>}

                <label>
                    Usuario
                    <input
                        type="text"
                        value={usuario}
                        onChange={(e) => setUsuario(e.target.value)}
                        required
                        autoComplete="username"
                        autoFocus
                    />
                </label>

                <label>
                    Contraseña
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                    />
                </label>

                <button type="submit" disabled={cargando}>
                    {cargando ? "Ingresando..." : "Entrar"}
                </button>
            </form>
        </div>
    );
}