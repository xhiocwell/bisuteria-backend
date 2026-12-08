import { useCarrito } from "../context/CarritoContext";
import "./CarritoBoton.css";

export default function CarritoBoton() {
    const { totalItems, abrirCarrito } = useCarrito();

    return (
        <button
            className="carrito-boton"
            onClick={abrirCarrito}
            aria-label={`Abrir carrito (${totalItems} productos)`}
        >
            <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {totalItems > 0 && (
                <span className="carrito-boton-badge">{totalItems}</span>
            )}
        </button>
    );
}