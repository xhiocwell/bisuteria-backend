import { createContext, useContext, useEffect, useState } from "react";

export const NUMERO_WHATSAPP = "59177590392";

const CarritoContext = createContext();

export function CarritoProvider({ children }) {
    const [items, setItems] = useState(() => {
        try {
            const guardado = localStorage.getItem("carrito");
            return guardado ? JSON.parse(guardado) : [];
        } catch {
            return [];
        }
    });

    const [abierto, setAbierto] = useState(false);

    useEffect(() => {
        localStorage.setItem("carrito", JSON.stringify(items));
    }, [items]);

    useEffect(() => {
        document.body.style.overflow = abierto ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [abierto]);

    useEffect(() => {
        if (!abierto) return;
        const handler = (e) => { if (e.key === "Escape") setAbierto(false); };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [abierto]);

    // ---------------------------------------------
    // CLAVE ÚNICA: id_producto + id_imagen
    // ---------------------------------------------
    const claveDe = (idProducto, idImagen) =>
        idImagen ? `${idProducto}-${idImagen}` : `${idProducto}`;

    const agregar = (producto, cantidad = 1) => {
        const clave = claveDe(producto.id_producto, producto.id_imagen);

        setItems((prev) => {
            const stockMax = Number(producto.stock) || 99;
            const existe = prev.find((i) => i.clave === clave);

            if (existe) {
                return prev.map((i) =>
                    i.clave === clave
                        ? { ...i, cantidad: Math.min(i.cantidad + cantidad, stockMax) }
                        : i
                );
            }

            return [
                ...prev,
                {
                    clave,
                    id_producto: producto.id_producto,
                    id_imagen: producto.id_imagen ?? null,
                    nombre: producto.nombre,
                    codigo_producto: producto.codigo_producto || "",
                    precio_venta: Number(producto.precio_venta),
                    imagen: producto.imagen || "",
                    stock: stockMax,
                    cantidad: Math.min(cantidad, stockMax),
                },
            ];
        });
    };

    const quitar = (clave) =>
        setItems((prev) => prev.filter((i) => i.clave !== clave));

    const cambiarCantidad = (clave, cantidad) => {
        if (cantidad < 1) return;
        setItems((prev) =>
            prev.map((i) =>
                i.clave === clave
                    ? { ...i, cantidad: Math.min(cantidad, i.stock) }
                    : i
            )
        );
    };

    const vaciar = () => setItems([]);

    const abrirCarrito = () => setAbierto(true);
    const cerrarCarrito = () => setAbierto(false);

    const totalItems = items.reduce((acc, i) => acc + i.cantidad, 0);
    const totalPrecio = items.reduce(
        (acc, i) => acc + i.precio_venta * i.cantidad,
        0
    );

    return (
        <CarritoContext.Provider
            value={{
                items, agregar, quitar, cambiarCantidad, vaciar,
                totalItems, totalPrecio,
                abierto, abrirCarrito, cerrarCarrito,
            }}
        >
            {children}
        </CarritoContext.Provider>
    );
}

export function useCarrito() {
    const ctx = useContext(CarritoContext);
    if (!ctx) throw new Error("useCarrito debe usarse dentro de <CarritoProvider>");
    return ctx;
}