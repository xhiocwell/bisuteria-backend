import { useEffect, useState } from "react";
import { adminApi } from "../../context/AdminAuthContext";
import "./admin.css";

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        adminApi.stats().then(setStats).catch((e) => setError(e.message));
    }, []);

    if (error) return <div className="admin-alert admin-alert-error">{error}</div>;
    if (!stats) return <p className="admin-loading">Cargando estadísticas...</p>;

    const tarjetas = [
        { label: "Total Productos", valor: stats.total_productos, icon: "🛍️", color: "#a9816e" },
        { label: "Categorías", valor: stats.total_categorias, icon: "📁", color: "#6d7861" },
        { label: "Bajo stock (< 5)", valor: stats.bajo_stock, icon: "⚠️", color: "#d4a02a" },
        { label: "Agotados", valor: stats.agotados, icon: "❌", color: "#c66b62" },
        { label: "Novedades activas", valor: stats.novedades, icon: "✨", color: "#9b7ed8" },
        { label: "Visitas totales", valor: stats.total_visitas, icon: "👁️", color: "#4a90c4" },
        { label: "Visitas hoy", valor: stats.visitas_hoy, icon: "📈", color: "#2e9e6b" },
    ];

    return (
        <div className="admin-dashboard">
            <header className="admin-page-header">
                <h1>Dashboard</h1>
                <p>Resumen general de tu tienda</p>
            </header>

            <div className="admin-stats-grid">
                {tarjetas.map((t) => (
                    <div key={t.label} className="admin-stat-card">
                        <span
                            className="admin-stat-icon"
                            style={{ background: t.color + "20", color: t.color }}
                        >
                            {t.icon}
                        </span>
                        <div>
                            <span className="admin-stat-valor">{t.valor}</span>
                            <span className="admin-stat-label">{t.label}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}