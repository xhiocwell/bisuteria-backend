import { useCarrito } from "../context/CarritoContext";
import "./CarritoFlotante.css";

export default function CarritoFlotante() {
    const { totalItems, totalPrecio, abrirCarrito, items } = useCarrito();

    if (items.length === 0) return null;

    return (
        <button
            className="carrito-flotante"
            onClick={abrirCarrito}
            aria-label={`Abrir carrito (${totalItems} productos)`}
        >
            <span className="carrito-flotante-icono">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
                    stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="9" cy="21" r="1" />
                    <circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                <span className="carrito-flotante-badge">{totalItems}</span>
            </span>
            <span className="carrito-flotante-info">
                <small>Mi carrito</small>
                <strong>Bs. {totalPrecio.toFixed(2)}</strong>
            </span>
        </button>
    );
}