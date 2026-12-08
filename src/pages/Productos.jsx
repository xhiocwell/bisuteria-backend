
import { useEffect, useMemo, useState } from "react";
import "./Productos.css";
import ModalProducto from "../components/ModalProducto";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Categorías reales de MySQL
const CATEGORIAS = [
    { id: 0, nombre: "Todos" },
    { id: 1, nombre: "Joyería" },
    { id: 2, nombre: "Accesorios Cabello" },
    { id: 3, nombre: "Pañoletas" },
    { id: 4, nombre: "Cosméticos" },
    { id: 5, nombre: "Regalos" }
];

// Obtener nombre
const obtenerNombre = (producto) => {
    return producto.nombre || "Producto sin nombre";
};

// Obtener precio
const obtenerPrecio = (producto) => {
    return Number(producto.precio_venta) || 0;
};

// Obtener imagen principal de Cloudinary
const obtenerImagen = (producto) => {
    return producto.imagen || "";
};

function Productos() {
    const [productos, setProductos] = useState([]);

    const [busqueda, setBusqueda] = useState("");

    const [categoriaActiva, setCategoriaActiva] = useState(0);

    const [orden, setOrden] = useState("recientes");

    const [cargando, setCargando] = useState(true);

    const [error, setError] = useState("");

    // Producto seleccionado para abrir el modal
    const [productoSeleccionado, setProductoSeleccionado] = useState(null);

    // =====================================
    // CARGAR PRODUCTOS DESDE EXPRESS
    // =====================================

    useEffect(() => {
        const cargarProductos = async () => {
            try {
                setCargando(true);
                setError("");

                const url = `${API_URL}/api/productos`;

                console.log("Consultando API:", url);

                const respuesta = await fetch(url);

                console.log("Estado HTTP:", respuesta.status);

                if (!respuesta.ok) {
                    throw new Error(`Error HTTP: ${respuesta.status}`);
                }

                const datos = await respuesta.json();

                console.log("Productos recibidos:", datos);

                if (!Array.isArray(datos)) {
                    throw new Error("La API no devolvió una lista.");
                }

                setProductos(datos);

            } catch (err) {
                console.error("ERROR AL CARGAR PRODUCTOS:", err);
                setError(err.message || "No se pudieron cargar los productos.");
            } finally {
                setCargando(false);
            }
        };

        cargarProductos();
    }, []);

    // =====================================
    // BUSCAR, FILTRAR Y ORDENAR
    // =====================================

    const productosFiltrados = useMemo(() => {
        let resultado = [...productos];

        // Búsqueda por nombre
        if (busqueda.trim()) {
            const texto = busqueda.trim().toLowerCase();

            resultado = resultado.filter((producto) =>
                obtenerNombre(producto).toLowerCase().includes(texto)
            );
        }

        // Filtro por categoría
        if (categoriaActiva !== 0) {
            resultado = resultado.filter(
                (producto) =>
                    Number(producto.id_categoria) === categoriaActiva
            );
        }

        // Ordenamiento
        if (orden === "menor") {
            resultado.sort(
                (a, b) => obtenerPrecio(a) - obtenerPrecio(b)
            );
        }

        if (orden === "mayor") {
            resultado.sort(
                (a, b) => obtenerPrecio(b) - obtenerPrecio(a)
            );
        }

        if (orden === "nombre") {
            resultado.sort((a, b) =>
                obtenerNombre(a).localeCompare(obtenerNombre(b), "es")
            );
        }

        return resultado;

    }, [productos, busqueda, categoriaActiva, orden]);

    // =====================================
    // LIMPIAR FILTROS
    // =====================================

    const limpiarFiltros = () => {
        setBusqueda("");
        setCategoriaActiva(0);
        setOrden("recientes");
    };

    // =====================================
    // ABRIR MODAL
    // =====================================

    const abrirModal = (producto) => {
        setProductoSeleccionado(producto);
    };

    // =====================================
    // INTERFAZ
    // =====================================

    return (
        <main className="productos-page">

            {/* ENCABEZADO */}

            <section className="productos-hero">
                <div className="productos-hero-content">

                    <span className="productos-eyebrow">
                        NUESTRA COLECCIÓN
                    </span>

                    <h1>
                        Encuentra tu próximo <span>favorito.</span>
                    </h1>

                    <p>
                        Descubre nuestra selección de bisutería y accesorios
                        pensados para darle un toque especial a tu estilo.
                    </p>

                </div>
            </section>

            {/* CATÁLOGO */}

            <section className="catalogo-container">

                {/* TÍTULO */}

                <div className="catalogo-heading">

                    <div>
                        <span className="catalogo-subtitulo">
                            EXPLORA
                        </span>

                        <h2>Nuestros productos</h2>
                    </div>

                    <span className="productos-contador">
                        {productosFiltrados.length} productos
                    </span>

                </div>

                {/* BUSCADOR Y ORDENAMIENTO */}

                <div className="productos-toolbar">

                    <div className="productos-search">

                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                        >
                            <circle
                                cx="11"
                                cy="11"
                                r="7"
                                stroke="currentColor"
                                strokeWidth="1.7"
                            />

                            <path
                                d="m16 16 4 4"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                            />
                        </svg>

                        <input
                            type="text"
                            placeholder="Buscar un producto..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />

                        {busqueda && (
                            <button
                                className="limpiar-busqueda"
                                onClick={() => setBusqueda("")}
                                aria-label="Limpiar búsqueda"
                            >
                                ×
                            </button>
                        )}

                    </div>

                    <div className="productos-sort">

                        <label htmlFor="orden-productos">
                            Ordenar por:
                        </label>

                        <select
                            id="orden-productos"
                            value={orden}
                            onChange={(e) => setOrden(e.target.value)}
                        >
                            <option value="recientes">Destacados</option>
                            <option value="menor">Menor precio</option>
                            <option value="mayor">Mayor precio</option>
                            <option value="nombre">Nombre A-Z</option>
                        </select>

                    </div>

                </div>

                {/* CATEGORÍAS */}

                <div className="categorias-container">

                    <span className="categorias-label">
                        CATEGORÍAS
                    </span>

                    <div className="categorias-lista">

                        {CATEGORIAS.map((categoria) => (

                            <button
                                key={categoria.id}
                                className={`categoria-btn ${
                                    categoriaActiva === categoria.id ? "activo" : ""
                                }`}
                                onClick={() => setCategoriaActiva(categoria.id)}
                            >
                                {categoria.nombre}
                            </button>

                        ))}

                    </div>

                </div>

                {/* INFORMACIÓN DE RESULTADOS */}

                <div className="productos-resultados">

                    <span>
                        {busqueda
                            ? `Resultados para "${busqueda}"`
                            : categoriaActiva === 0
                                ? "Todos los productos"
                                : CATEGORIAS.find(
                                    (c) => c.id === categoriaActiva
                                )?.nombre
                        }
                    </span>

                    {(busqueda ||
                        categoriaActiva !== 0 ||
                        orden !== "recientes") && (

                            <button onClick={limpiarFiltros}>
                                Limpiar filtros <span>×</span>
                            </button>

                        )}

                </div>

                {/* ESTADO DE CARGA */}

                {cargando ? (

                    <div className="productos-loading">

                        <div className="loading-spinner"></div>

                        <p>Cargando nuestra colección...</p>

                    </div>

                ) : error ? (

                    /* ESTADO DE ERROR */

                    <div className="productos-vacio">

                        <span>!</span>

                        <h3>Algo salió mal</h3>

                        <p>{error}</p>

                        <button onClick={() => window.location.reload()}>
                            Intentar nuevamente
                        </button>

                    </div>

                ) : productosFiltrados.length > 0 ? (

                    /* MOSTRAR PRODUCTOS */

                    <div className="productos-grid">

                        {productosFiltrados.map((producto) => {

                            const imagen = obtenerImagen(producto);

                            return (

                                <article
                                    className="producto-card"
                                    key={producto.id_producto}
                                    onClick={() => abrirModal(producto)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            abrirModal(producto);
                                        }
                                    }}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`Ver detalles de ${obtenerNombre(producto)}`}
                                >

                                    {/* IMAGEN */}

                                    <div className="producto-imagen-container">

                                        {imagen ? (

                                            <img
                                                src={imagen}
                                                alt={obtenerNombre(producto)}
                                                className="producto-imagen"
                                                loading="lazy"
                                            />

                                        ) : (

                                            <div className="producto-sin-imagen">
                                                <span>Sin imagen</span>
                                            </div>

                                        )}

                                    </div>

                                    {/* INFORMACIÓN */}

                                    <div className="producto-info">

                                        <h3 title={obtenerNombre(producto)}>
                                            {obtenerNombre(producto)}
                                        </h3>

                                        <p className="producto-precio">
                                            Bs. {obtenerPrecio(producto).toFixed(2)}
                                        </p>

                                    </div>

                                </article>

                            );

                        })}

                    </div>

                ) : (

                    /* SIN RESULTADOS */

                    <div className="productos-vacio">

                        <span>⌕</span>

                        <h3>No encontramos productos</h3>

                        <p>
                            Prueba con otro nombre o selecciona una categoría diferente.
                        </p>

                        <button onClick={limpiarFiltros}>
                            Ver todos los productos
                        </button>

                    </div>

                )}

            </section>

            {/* MODAL DE DETALLES DEL PRODUCTO */}

            {productoSeleccionado && (
                <ModalProducto
                    producto={productoSeleccionado}
                    onClose={() => setProductoSeleccionado(null)}
                />
            )}

        </main>
    );
}

export default Productos;
