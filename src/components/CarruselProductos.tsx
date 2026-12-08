
import { useEffect, useRef, useState } from "react";
import "./CarruselProductos.css";
import ModalProducto from "./ModalProducto";

interface Producto {
    id_producto: number;
    nombre: string;
    precio_venta: number;
    id_categoria: number;
    imagen: string | null;
}

function CarruselProductos() {
    const [productos, setProductos] = useState<Producto[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    // Producto seleccionado para mostrar el modal
    const [productoSeleccionado, setProductoSeleccionado] =
        useState<Producto | null>(null);

    const carruselRef = useRef<HTMLDivElement>(null);
    const posicionRef = useRef(0);
    const pausaRef = useRef(false);

    // CARGAR PRODUCTOS
    useEffect(() => {
        const cargarProductos = async () => {
            try {
                const respuesta = await fetch(
                    "http://localhost:3000/api/productos"
                );

                if (!respuesta.ok) {
                    throw new Error(`Error HTTP: ${respuesta.status}`);
                }

                const datos: Producto[] = await respuesta.json();

                const productosValidos = datos.filter(
                    (producto) => producto.imagen
                );

                setProductos(productosValidos);

            } catch (error) {
                console.error("Error cargando productos:", error);
                setError("No se pudieron cargar los productos.");
            } finally {
                setCargando(false);
            }
        };

        cargarProductos();
    }, []);

    // CARRUSEL AUTOMÁTICO
    useEffect(() => {
        const carrusel = carruselRef.current;

        if (!carrusel || productos.length === 0) return;

        let animacion: number;
        let anterior = 0;

        const velocidad = 45;

        const animar = (tiempo: number) => {
            if (anterior === 0) anterior = tiempo;

            const diferencia = Math.min(tiempo - anterior, 50);
            anterior = tiempo;

            const mitad = carrusel.scrollWidth / 2;

            if (mitad > 0 && !pausaRef.current) {
                posicionRef.current += velocidad * (diferencia / 1000);

                if (posicionRef.current >= mitad) {
                    posicionRef.current -= mitad;
                }

                carrusel.scrollLeft = posicionRef.current;
            }

            animacion = requestAnimationFrame(animar);
        };

        animacion = requestAnimationFrame(animar);

        return () => cancelAnimationFrame(animacion);

    }, [productos]);

    // BOTONES MANUALES
    const moverCarrusel = (direccion: number) => {
        const carrusel = carruselRef.current;

        if (!carrusel) return;

        const mitad = carrusel.scrollWidth / 2;

        if (!mitad) return;

        posicionRef.current += direccion * 280;

        posicionRef.current =
            ((posicionRef.current % mitad) + mitad) % mitad;

        carrusel.scrollTo({
            left: posicionRef.current,
            behavior: "smooth"
        });
    };

    // ABRIR MODAL
    const abrirModal = (producto: Producto) => {
        pausaRef.current = true;
        setProductoSeleccionado(producto);
    };

    // CERRAR MODAL
    const cerrarModal = () => {
        setProductoSeleccionado(null);
        pausaRef.current = false;
    };

    // DUPLICAR PRODUCTOS
    const productosDuplicados = [...productos, ...productos];

    return (
        <>
            <section className="mas-vendidos">

                <div className="mas-vendidos-header">
                    <div>
                        <span className="subtitulo-seccion">
                            NUESTRA SELECCIÓN
                        </span>

                        <h2>Más vendidos</h2>

                        <p>Descubre los favoritos de nuestra tienda.</p>
                    </div>

                    <div className="carrusel-controles">
                        <button
                            className="carrusel-btn"
                            onClick={() => moverCarrusel(-1)}
                            aria-label="Productos anteriores"
                        >
                            &#10094;
                        </button>

                        <button
                            className="carrusel-btn"
                            onClick={() => moverCarrusel(1)}
                            aria-label="Productos siguientes"
                        >
                            &#10095;
                        </button>
                    </div>
                </div>

                {cargando ? (
                    <p className="mensaje-carrusel">
                        Cargando productos...
                    </p>
                ) : error ? (
                    <p className="mensaje-carrusel">
                        {error}
                    </p>
                ) : productos.length === 0 ? (
                    <p className="mensaje-carrusel">
                        No hay productos disponibles.
                    </p>
                ) : (
                    <div
                        className="productos-carrusel"
                        ref={carruselRef}
                    >
                        {productosDuplicados.map((producto, index) => (
                            <article
                                className="producto-card"
                                key={`${producto.id_producto}-${index}`}
                                onClick={() => abrirModal(producto)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        abrirModal(producto);
                                    }
                                }}
                                onMouseEnter={() => {
                                    pausaRef.current = true;
                                }}
                                onMouseLeave={() => {
                                    if (!productoSeleccionado) {
                                        pausaRef.current = false;
                                    }
                                }}
                            >
                                <div className="producto-imagen">
                                    <img
                                        src={producto.imagen || ""}
                                        alt={producto.nombre}
                                        loading="lazy"
                                    />
                                </div>

                                <div className="producto-info">
                                    <h3>{producto.nombre}</h3>

                                    <span className="producto-precio">
                                        Bs. {Number(
                                            producto.precio_venta
                                        ).toFixed(2)}
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

            </section>

            {/* MODAL DE DETALLES */}
            {productoSeleccionado && (
                <ModalProducto
                    producto={productoSeleccionado}
                    onClose={cerrarModal}
                />
            )}
        </>
    );
}

export default CarruselProductos;
