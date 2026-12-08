import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { adminApi } from "../../context/AdminAuthContext";
import "./admin.css";

export default function AdminProductos() {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const [searchParams, setSearchParams] = useSearchParams();
    const location = useLocation();

    // ---------- Filtros derivados de la URL ----------
    const filtros = {
        q: searchParams.get("q") || "",
        categoria: searchParams.get("categoria") || "",
        estado: searchParams.get("estado") || "",
        novedad: searchParams.get("novedad") || "",
        stock: searchParams.get("stock") || "",
        precioMin: searchParams.get("precioMin") || "",
        precioMax: searchParams.get("precioMax") || "",
        orden: searchParams.get("orden") || "recientes",
    };

    const setFiltro = (key, value) => {
        const next = new URLSearchParams(searchParams);
        if (value === "" || value === null || value === undefined) {
            next.delete(key);
        } else {
            next.set(key, value);
        }
        setSearchParams(next, { replace: true });
    };

    const limpiarFiltros = () => {
        setSearchParams({}, { replace: true });
    };

    const hayFiltrosActivos =
        filtros.q ||
        filtros.categoria ||
        filtros.estado ||
        filtros.novedad ||
        filtros.stock ||
        filtros.precioMin ||
        filtros.precioMax ||
        (filtros.orden && filtros.orden !== "recientes");

    // ---------- Carga ----------
    const cargar = () => {
        setCargando(true);
        Promise.all([adminApi.productos(), adminApi.categorias()])
            .then(([prods, cats]) => {
                setProductos(prods);
                setCategorias(cats);
            })
            .catch((e) => setError(e.message))
            .finally(() => setCargando(false));
    };

    useEffect(() => {
        cargar();
    }, []);

    const handleEliminar = async (p) => {
        if (!confirm(`¿Eliminar "${p.nombre}"?\nTambién se borrarán sus imágenes de Cloudinary.`)) return;
        try {
            await adminApi.eliminarProducto(p.id_producto);
            cargar();
        } catch (e) {
            alert("Error: " + e.message);
        }
    };

    // ---------- Filtrado + orden ----------
    const filtrados = useMemo(() => {
        let lista = [...productos];

        if (filtros.q) {
            const t = filtros.q.toLowerCase();
            lista = lista.filter((p) =>
                (p.nombre + " " + p.codigo_producto).toLowerCase().includes(t)
            );
        }

        if (filtros.categoria) {
            lista = lista.filter((p) => String(p.id_categoria) === filtros.categoria);
        }

        if (filtros.estado) {
            lista = lista.filter((p) => p.estado === filtros.estado);
        }

        if (filtros.novedad) {
            lista = lista.filter((p) => p.novedad === filtros.novedad);
        }

        if (filtros.stock) {
            lista = lista.filter((p) => {
                const s = Number(p.stock) || 0;
                if (filtros.stock === "bajo") return s > 0 && s < 5;
                if (filtros.stock === "agotado") return s === 0;
                if (filtros.stock === "con") return s > 0;
                return true;
            });
        }

        if (filtros.precioMin) {
            const min = Number(filtros.precioMin);
            lista = lista.filter((p) => Number(p.precio_venta) >= min);
        }
        if (filtros.precioMax) {
            const max = Number(filtros.precioMax);
            lista = lista.filter((p) => Number(p.precio_venta) <= max);
        }

        switch (filtros.orden) {
            case "nombre":
                lista.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
                break;
            case "precio-asc":
                lista.sort((a, b) => Number(a.precio_venta) - Number(b.precio_venta));
                break;
            case "precio-desc":
                lista.sort((a, b) => Number(b.precio_venta) - Number(a.precio_venta));
                break;
            case "stock-asc":
                lista.sort((a, b) => Number(a.stock) - Number(b.stock));
                break;
            default:
                break;
        }

        return lista;
    }, [
        productos,
        filtros.q,
        filtros.categoria,
        filtros.estado,
        filtros.novedad,
        filtros.stock,
        filtros.precioMin,
        filtros.precioMax,
        filtros.orden,
    ]);

    // URL para volver del form con los filtros intactos
    const returnUrl = location.pathname + location.search;

    if (error) return <div className="admin-alert admin-alert-error">{error}</div>;

    return (
        <div className="admin-productos">
            <header className="admin-page-header admin-page-header-flex">
                <div>
                    <h1>Productos</h1>
                    <p>
                        {filtrados.length} de {productos.length} producto
                        {productos.length !== 1 ? "s" : ""}
                        {hayFiltrosActivos && " · filtrados"}
                    </p>
                </div>
                <Link
                    to={`/admin/productos/nuevo?return=${encodeURIComponent(returnUrl)}`}
                    className="admin-btn admin-btn-primary"
                >
                    + Nuevo producto
                </Link>
            </header>

            {/* BARRA DE FILTROS */}
            <div className="admin-filtros">
                <input
                    className="admin-search"
                    type="text"
                    placeholder="🔍 Buscar por nombre o código..."
                    value={filtros.q}
                    onChange={(e) => setFiltro("q", e.target.value)}
                />

                <div className="admin-filtros-row">
                    <select
                        className="admin-filtro-select"
                        value={filtros.categoria}
                        onChange={(e) => setFiltro("categoria", e.target.value)}
                    >
                        <option value="">Todas las categorías</option>
                        {categorias.map((c) => (
                            <option key={c.id_categoria} value={c.id_categoria}>
                                {c.nombre_categoria}
                            </option>
                        ))}
                    </select>

                    <select
                        className="admin-filtro-select"
                        value={filtros.estado}
                        onChange={(e) => setFiltro("estado", e.target.value)}
                    >
                        <option value="">Todos los estados</option>
                        <option value="Disponible">Disponible</option>
                        <option value="Agotado">Agotado</option>
                    </select>

                    <select
                        className="admin-filtro-select"
                        value={filtros.novedad}
                        onChange={(e) => setFiltro("novedad", e.target.value)}
                    >
                        <option value="">Todas las novedades</option>
                        <option value="activo">Solo novedades</option>
                        <option value="inactivo">Sin novedad</option>
                    </select>

                    <select
                        className="admin-filtro-select"
                        value={filtros.stock}
                        onChange={(e) => setFiltro("stock", e.target.value)}
                    >
                        <option value="">Todo el stock</option>
                        <option value="con">Con stock</option>
                        <option value="bajo">Stock bajo (&lt; 5)</option>
                        <option value="agotado">Agotado (0)</option>
                    </select>

                    <div className="admin-filtro-precio">
                        <input
                            type="number"
                            min="0"
                            placeholder="Precio mín."
                            value={filtros.precioMin}
                            onChange={(e) => setFiltro("precioMin", e.target.value)}
                        />
                        <span>—</span>
                        <input
                            type="number"
                            min="0"
                            placeholder="Precio máx."
                            value={filtros.precioMax}
                            onChange={(e) => setFiltro("precioMax", e.target.value)}
                        />
                    </div>

                    <select
                        className="admin-filtro-select"
                        value={filtros.orden}
                        onChange={(e) => setFiltro("orden", e.target.value)}
                    >
                        <option value="recientes">Más recientes</option>
                        <option value="nombre">Nombre A-Z</option>
                        <option value="precio-asc">Precio: menor a mayor</option>
                        <option value="precio-desc">Precio: mayor a menor</option>
                        <option value="stock-asc">Stock: menor a mayor</option>
                    </select>

                    {hayFiltrosActivos && (
                        <button
                            type="button"
                            className="admin-btn admin-btn-ghost admin-filtro-limpiar"
                            onClick={limpiarFiltros}
                        >
                            ✕ Limpiar filtros
                        </button>
                    )}
                </div>
            </div>

            {cargando ? (
                <p className="admin-loading">Cargando...</p>
            ) : filtrados.length === 0 ? (
                <div className="admin-empty">
                    <p>No hay productos que coincidan con los filtros.</p>
                    {hayFiltrosActivos && (
                        <button className="admin-btn admin-btn-ghost" onClick={limpiarFiltros}>
                            Limpiar filtros
                        </button>
                    )}
                </div>
            ) : (
                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Imagen</th>
                                <th>Código</th>
                                <th>Nombre</th>
                                <th>Categoría</th>
                                <th>P. Venta</th>
                                <th>Stock</th>
                                <th>Estado</th>
                                <th>Novedad</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtrados.map((p) => (
                                <tr key={p.id_producto}>
                                    <td>
                                        {p.imagen_principal ? (
                                            <img src={p.imagen_principal} alt={p.nombre} className="admin-thumb" />
                                        ) : (
                                            <div className="admin-thumb admin-thumb-empty">—</div>
                                        )}
                                    </td>
                                    <td><code>{p.codigo_producto}</code></td>
                                    <td className="admin-td-nombre">{p.nombre}</td>
                                    <td>{p.nombre_categoria || "—"}</td>
                                    <td>Bs. {Number(p.precio_venta).toFixed(2)}</td>
                                    <td>
                                        <span className={p.stock < 5 ? "admin-stock-bajo" : ""}>{p.stock}</span>
                                    </td>
                                    <td>
                                        <span className={`admin-badge ${p.estado === "Disponible" ? "admin-badge-ok" : "admin-badge-off"}`}>
                                            {p.estado}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`admin-badge ${p.novedad === "activo" ? "admin-badge-novedad" : "admin-badge-off"}`}>
                                            {p.novedad === "activo" ? "Novedad" : "—"}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="admin-acciones">
                                            <Link
                                                to={`/admin/productos/${p.id_producto}/editar?return=${encodeURIComponent(returnUrl)}`}
                                                className="admin-btn-icon"
                                                title="Editar"
                                            >
                                                ✏️
                                            </Link>
                                            <button
                                                onClick={() => handleEliminar(p)}
                                                className="admin-btn-icon admin-btn-peligro"
                                                title="Eliminar"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}