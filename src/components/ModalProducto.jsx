import { useEffect, useState } from "react";
import "./ModalProducto.css";
import { useCarrito } from "../context/CarritoContext";

const API_URL = import.meta.env.VITE_API_URL ?? "";
const NUMERO_WHATSAPP = "59177590392";

export default function ModalProducto({ producto, onClose }) {
    const { agregar, abrirCarrito } = useCarrito();

    const [detalle, setDetalle] = useState(null);
    const [imagenSeleccionada, setImagenSeleccionada] = useState(0);
    const [cantidad, setCantidad] = useState(1);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    // CARGAR DETALLES DEL PRODUCTO
    useEffect(() => {
        if (!producto?.id_producto) return;

        let activo = true;

        async function cargarDetalle() {
            try {
                setCargando(true);
                setError("");
                setDetalle(null);
                setImagenSeleccionada(0);
                setCantidad(1);

                const respuesta = await fetch(
                    `${API_URL}/api/productos/${producto.id_producto}`
                );

                if (!respuesta.ok) {
                    throw new Error("No se pudo obtener el producto.");
                }

                const datos = await respuesta.json();

                if (activo) {
                    setDetalle(datos);
                }

            } catch (err) {
                if (activo) {
                    setError(err.message);
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        cargarDetalle();

        return () => {
            activo = false;
        };
    }, [producto?.id_producto]);

    // CERRAR CON ESCAPE Y BLOQUEAR SCROLL
    useEffect(() => {
        function manejarTecla(e) {
            if (e.key === "Escape") {
                onClose();
            }
        }

        document.addEventListener("keydown", manejarTecla);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", manejarTecla);
            document.body.style.overflow = "";
        };
    }, [onClose]);

    if (!producto) return null;

    const imagenes = detalle?.imagenes || [];
    const materiales = detalle?.materiales || [];

    const imagenActual = imagenes[imagenSeleccionada]?.ruta_imagen;

    // =====================================
    // AÑADIR AL CARRITO
    // =====================================
    const agregarAlCarrito = () => {
    if (!detalle) return;

    const imgElegida = imagenes[imagenSeleccionada];

    agregar(
        {
            id_producto: detalle.id_producto,
            id_imagen: imgElegida?.id_imagen ?? null,     // ← clave del fix
            nombre: detalle.nombre,
            codigo_producto: detalle.codigo_producto,
            precio_venta: detalle.precio_venta,
            imagen: imgElegida?.ruta_imagen || "",
            stock: detalle.stock,
        },
        cantidad
    );

    onClose();
    abrirCarrito();
};

    // =====================================
    // COMPRAR DIRECTO POR WHATSAPP (este producto solo)
    // =====================================
const comprarPorWhatsApp = () => {
    if (!detalle) return;

    const imagenElegida = imagenes[imagenSeleccionada]?.ruta_imagen;
    if (!imagenElegida) {
        alert("Este producto no tiene imagen disponible.");
        return;
    }

    const mensaje =
        `¡Hola! 👋 Quiero comprar este producto:\n\n` +
        `🛍️ ${detalle.nombre}\n` +
        `🔖 Código: ${detalle.codigo_producto}\n` +
        `💰 Precio: Bs. ${Number(detalle.precio_venta).toFixed(2)}\n` +
        `📦 Cantidad: ${cantidad}\n\n` +
        `${imagenElegida}\n\n` +
        `¿Está disponible?`;

    window.open(
        `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`,
        "_blank"
    );
};

    return (
        <div
            className="modal-producto-overlay"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                className="modal-producto"
                role="dialog"
                aria-modal="true"
                aria-label="Detalles del producto"
            >
                <button
                    className="modal-producto-cerrar"
                    onClick={onClose}
                    aria-label="Cerrar modal"
                >
                    ×
                </button>

                {cargando ? (
                    <div className="modal-producto-estado">
                        <div className="modal-producto-spinner"></div>
                        <p>Cargando detalles del producto...</p>
                    </div>

                ) : error ? (
                    <div className="modal-producto-estado">
                        <p>{error}</p>
                        <button onClick={onClose}>Cerrar</button>
                    </div>

                ) : detalle ? (
                    <div className="modal-producto-contenido">

                        {/* GALERÍA DE IMÁGENES */}
                        <div className="modal-producto-galeria">

                            <div className="modal-producto-imagen-principal">
                                {imagenActual ? (
                                    <img
                                        src={imagenActual}
                                        alt={detalle.nombre}
                                    />
                                ) : (
                                    <div className="modal-producto-sin-imagen">
                                        Sin fotografías disponibles
                                    </div>
                                )}
                            </div>

                            {imagenes.length > 0 && (
                                <div className="modal-producto-miniaturas">
                                    {imagenes.map((imagen, index) => (
                                        <button
                                            key={imagen.id_imagen}
                                            className={`modal-miniatura ${
                                                imagenSeleccionada === index
                                                    ? "seleccionada"
                                                    : ""
                                            }`}
                                            onClick={() =>
                                                setImagenSeleccionada(index)
                                            }
                                            aria-label={`Ver fotografía ${index + 1}`}
                                        >
                                            <img
                                                src={imagen.ruta_imagen}
                                                alt={`Vista ${index + 1}`}
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}

                            <span className="modal-producto-cantidad">
                                {imagenes.length} fotografías
                            </span>
                        </div>

                        {/* INFORMACIÓN DEL PRODUCTO */}
                        <div className="modal-producto-info">

                            <span className="modal-producto-etiqueta">
                                {detalle.nombre_categoria || "Colección"}
                            </span>

                            <h2>{detalle.nombre}</h2>

                            <p className="modal-producto-codigo">
                                Código: {detalle.codigo_producto}
                            </p>

                            <p className="modal-producto-precio">
                                Bs. {Number(detalle.precio_venta).toFixed(2)}
                            </p>

                            <div className="modal-producto-separador"></div>

                            {/* DESCRIPCIÓN */}
                            <section className="modal-producto-seccion">
                                <h3>Descripción</h3>
                                <p>
                                    {detalle.descripcion?.trim()
                                        ? detalle.descripcion
                                        : "Este producto no tiene una descripción disponible."
                                    }
                                </p>
                            </section>

                            {/* MATERIALES */}
                            <section className="modal-producto-seccion">
                                <h3>Material</h3>

                                {materiales.length > 0 ? (
                                    <div className="modal-producto-materiales">
                                        {materiales.map((material, index) => (
                                            <span key={index}>
                                                {material}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p>
                                        No hay información de materiales disponible.
                                    </p>
                                )}
                            </section>

                            {/* DISPONIBILIDAD */}
                            <div className="modal-producto-disponibilidad">
                                <span
                                    className={
                                        detalle.estado === "Disponible" &&
                                        detalle.stock > 0
                                            ? "disponible"
                                            : "agotado"
                                    }
                                ></span>

                                {detalle.estado === "Disponible" &&
                                detalle.stock > 0
                                    ? "Disponible"
                                    : "No disponible"}
                            </div>

                            <p className="modal-producto-stock">
                                {detalle.stock > 0
                                    ? `${detalle.stock} unidades disponibles`
                                    : "Sin existencias"}
                            </p>

                            {/* SELECTOR DE CANTIDAD + AÑADIR AL CARRITO */}
                            <div className="modal-producto-acciones">
                                <div className="modal-producto-cantidad-selector">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setCantidad((c) => Math.max(1, c - 1))
                                        }
                                        disabled={cantidad <= 1}
                                        aria-label="Reducir cantidad"
                                    >
                                        −
                                    </button>
                                    <span>{cantidad}</span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setCantidad((c) =>
                                                Math.min(detalle.stock, c + 1)
                                            )
                                        }
                                        disabled={cantidad >= detalle.stock}
                                        aria-label="Aumentar cantidad"
                                    >
                                        +
                                    </button>
                                </div>

                                <button
                                    className="modal-producto-boton"
                                    onClick={agregarAlCarrito}
                                    disabled={
                                        detalle.estado !== "Disponible" ||
                                        detalle.stock <= 0
                                    }
                                >
                                    Añadir al carrito
                                </button>
                            </div>

                            {/* COMPRAR DIRECTO POR WHATSAPP */}
                            <button
                                className="modal-producto-boton-wa"
                                onClick={comprarPorWhatsApp}
                                disabled={
                                    detalle.estado !== "Disponible" ||
                                    detalle.stock <= 0
                                }
                            >
                                Comprar ahora por WhatsApp
                            </button>

                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
}