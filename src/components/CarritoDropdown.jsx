import { useEffect, useRef } from "react";
import { useCarrito, NUMERO_WHATSAPP } from "../context/CarritoContext";
import "./CarritoDropdown.css";

export default function CarritoDropdown() {
    const {
        items, quitar, cambiarCantidad, vaciar,
        totalItems, totalPrecio,
        abierto, cerrarCarrito,
    } = useCarrito();

    const ref = useRef(null);

    useEffect(() => {
        if (!abierto) return;
        function fuera(e) {
            if (ref.current && !ref.current.contains(e.target)) {
                if (e.target.closest(".carrito-boton") ||
                    e.target.closest(".carrito-flotante")) return;
                cerrarCarrito();
            }
        }
        document.addEventListener("mousedown", fuera);
        return () => document.removeEventListener("mousedown", fuera);
    }, [abierto, cerrarCarrito]);

    if (!abierto) return null;

    const generarMensaje = () => {
            if (items.length === 0) return "";
            let t = "¡Hola! Quiero hacer este pedido:\n\n";
            items.forEach((it, i) => {
                const sub = (it.precio_venta * it.cantidad).toFixed(2);
                t += `${i + 1}) ${it.nombre}\n`;
                t += `Cantidad: ${it.cantidad} x Bs. ${it.precio_venta.toFixed(2)} = Bs. ${sub}\n`;
                if (it.imagen) t += `\n${it.imagen}\n`;
                t += "\n";
            });
            t += "───────────────\n";
            t += `*TOTAL: Bs. ${totalPrecio.toFixed(2)}*\n`;
            t += `*Productos: ${totalItems}*\n\n`;
            
            return t;
        };

    const finalizar = () => {
        const msg = generarMensaje();
        if (!msg) return;
        window.open(
            `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(msg)}`,
            "_blank"
        );
    };

    return (
        <div className="carrito-dropdown" ref={ref}>
            <div className="carrito-dropdown-arrow"></div>

            <header className="carrito-dropdown-header">
                <h3>Tu carrito ({totalItems})</h3>
                <button className="carrito-dropdown-cerrar" onClick={cerrarCarrito} aria-label="Cerrar">
                    ×
                </button>
            </header>

            {items.length === 0 ? (
                <div className="carrito-dropdown-vacio">
                    <span>🛍️</span>
                    <p>Tu carrito está vacío</p>
                </div>
            ) : (
                <>
                    <div className="carrito-dropdown-items">
                        {items.map((item) => (
                            <article key={item.clave} className="carrito-dropdown-item">
                                <div className="carrito-dropdown-item-img">
                                    {item.imagen
                                        ? <img src={item.imagen} alt={item.nombre} />
                                        : <div className="carrito-dropdown-item-sin-img">—</div>}
                                </div>
                                <div className="carrito-dropdown-item-info">
                                    <h4>{item.nombre}</h4>
                                    <span className="carrito-dropdown-item-precio">
                                        Bs. {item.precio_venta.toFixed(2)}
                                    </span>
                                    <div className="carrito-dropdown-item-cantidad">
                                        <button
                                            onClick={() => cambiarCantidad(item.clave, item.cantidad - 1)}
                                            disabled={item.cantidad <= 1}
                                        >−</button>
                                        <span>{item.cantidad}</span>
                                        <button
                                            onClick={() => cambiarCantidad(item.clave, item.cantidad + 1)}
                                            disabled={item.cantidad >= item.stock}
                                        >+</button>
                                    </div>
                                </div>
                                <button
                                    className="carrito-dropdown-item-quitar"
                                    onClick={() => quitar(item.clave)}
                                    aria-label={`Quitar ${item.nombre}`}
                                >×</button>
                            </article>
                        ))}
                    </div>

                    <footer className="carrito-dropdown-footer">
                        <div className="carrito-dropdown-total">
                            <span>Total</span>
                            <strong>Bs. {totalPrecio.toFixed(2)}</strong>
                        </div>
                        <button className="carrito-dropdown-checkout" onClick={finalizar}>
                            Finalizar por WhatsApp
                        </button>
                        <button className="carrito-dropdown-vaciar" onClick={vaciar}>
                            Vaciar carrito
                        </button>
                    </footer>
                </>
            )}
        </div>
    );
}