import express from "express";
import cors from "cors";
import { db } from "./database";
import adminRoutes from "./routes/admin.routes";
import type { RowDataPacket } from "mysql2";
import path from "path";
import { fileURLToPath } from "url";

const app = express();

app.use(cors());
app.use(express.json());

// =====================================================
// INTERFACES
// =====================================================
interface ProductoDB extends RowDataPacket {
    id_producto: number;
    nombre: string;
    precio_venta: number;
    id_categoria: number;
    nombre_categoria: string;
    imagen: string | null;
}

interface DetalleProductoDB extends RowDataPacket {
    id_producto: number;
    codigo_producto: string;
    nombre: string;
    descripcion: string | null;
    precio_venta: number;
    stock: number;
    estado: string;
    id_categoria: number;
    nombre_categoria: string | null;
}

interface ImagenProductoDB extends RowDataPacket {
    id_imagen: number;
    ruta_imagen: string;
    principal: number;
}

interface MaterialProductoDB extends RowDataPacket {
    id_material: number;
    material: string;
}

// =====================================================
// PRUEBA
// =====================================================
app.get("/api/prueba", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 AS conexion");
        res.json({ mensaje: "Conexión exitosa con MySQL", resultado: rows });
    } catch (error) {
        console.error("ERROR MYSQL:", error);
        res.status(500).json({
            error: "Error al conectar con MySQL",
            detalle: error instanceof Error ? error.message : error
        });
    }
});

// =====================================================
// PRODUCTOS (listado)
// =====================================================
app.get("/api/productos", async (req, res) => {
    try {
        const consulta = `
            SELECT
                p.id_producto,
                p.nombre,
                p.precio_venta,
                p.id_categoria,
                c.nombre_categoria,
                (
                    SELECT ip.ruta_imagen
                    FROM imagenes_producto ip
                    WHERE ip.id_producto = p.id_producto
                    ORDER BY ip.principal DESC, ip.id_imagen ASC
                    LIMIT 1
                ) AS imagen
            FROM productos p
            LEFT JOIN categorias c
                ON p.id_categoria = c.id_categoria
            WHERE p.estado = 'Disponible'
              AND p.stock > 0
            ORDER BY p.fecha_registro DESC
        `;

        const [resultados] = await db.query<ProductoDB[]>(consulta);

        const productos = resultados.map((producto) => ({
            id_producto: producto.id_producto,
            nombre: producto.nombre,
            precio_venta: Number(producto.precio_venta),
            id_categoria: producto.id_categoria,
            nombre_categoria: producto.nombre_categoria,
            imagen: producto.imagen
        }));

        res.json(productos);

    } catch (error) {
        console.error("ERROR AL OBTENER PRODUCTOS:", error);
        res.status(500).json({
            error: "Error al obtener los productos",
            detalle: error instanceof Error ? error.message : error
        });
    }
});

// =====================================================
// PRODUCTOS DESTACADOS
// =====================================================
app.get("/api/productos/destacados", async (req, res) => {
    try {
        const consulta = `
            SELECT
                p.id_producto, p.nombre, p.precio_venta, p.id_categoria,
                (SELECT ip.ruta_imagen FROM imagenes_producto ip
                 WHERE ip.id_producto = p.id_producto
                 ORDER BY ip.principal DESC, ip.id_imagen ASC LIMIT 1) AS imagen
            FROM productos p
            WHERE p.estado = 'Disponible' AND p.stock > 0
              AND p.id_categoria IN (1, 2, 4)
            ORDER BY p.id_categoria, RAND()
        `;
        const [resultados] = await db.query<ProductoDB[]>(consulta);

        const productos = [];
        const categorias: Record<number, number> = {};
        for (const fila of resultados) {
            const categoria = fila.id_categoria;
            if (!categorias[categoria]) categorias[categoria] = 0;
            if (categorias[categoria] < 2) {
                productos.push({
                    id_producto: fila.id_producto,
                    nombre: fila.nombre,
                    precio_venta: Number(fila.precio_venta),
                    id_categoria: categoria,
                    imagen: fila.imagen,
                });
                categorias[categoria]++;
            }
        }
        res.json(productos);
    } catch (error) {
        console.error("ERROR PRODUCTOS DESTACADOS:", error);
        res.status(500).json({
            error: "Error al obtener productos destacados",
            detalle: error instanceof Error ? error.message : error
        });
    }
});

// =====================================================
// NOVEDADES (público)  ← ANTES de /:id
// =====================================================
app.get("/api/productos/novedades", async (req, res) => {
    try {
        const consulta = `
            SELECT
                p.id_producto, p.nombre, p.precio_venta, p.id_categoria,
                (SELECT ip.ruta_imagen FROM imagenes_producto ip
                 WHERE ip.id_producto = p.id_producto
                 ORDER BY ip.principal DESC, ip.id_imagen ASC LIMIT 1) AS imagen
            FROM productos p
            WHERE p.novedad = 'activo' AND p.estado = 'Disponible' AND p.stock > 0
            ORDER BY p.fecha_registro DESC
            LIMIT 12
        `;
        const [resultados] = await db.query<ProductoDB[]>(consulta);

        res.json(resultados.map((p) => ({
            id_producto: p.id_producto,
            nombre: p.nombre,
            precio_venta: Number(p.precio_venta),
            id_categoria: p.id_categoria,
            imagen: p.imagen,
        })));
    } catch (error) {
        console.error("ERROR AL OBTENER NOVEDADES:", error);
        res.status(500).json({
            error: "Error al obtener novedades",
            detalle: error instanceof Error ? error.message : error
        });
    }
});

// =====================================================
// DETALLE DE PRODUCTO
// =====================================================
app.get("/api/productos/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: "ID de producto no válido" });
        }

        const [productos] = await db.query<DetalleProductoDB[]>(
            `SELECT p.id_producto, p.codigo_producto, p.nombre, p.descripcion,
                    p.precio_venta, p.stock, p.estado, p.id_categoria, c.nombre_categoria
             FROM productos p
             LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
             WHERE p.id_producto = ? LIMIT 1`,
            [id]
        );

        if (productos.length === 0) {
            return res.status(404).json({ error: "Producto no encontrado" });
        }

        const [imagenes] = await db.query<ImagenProductoDB[]>(
            `SELECT id_imagen, ruta_imagen, principal
             FROM imagenes_producto WHERE id_producto = ?
             ORDER BY principal DESC, id_imagen ASC`,
            [id]
        );

        const [materiales] = await db.query<MaterialProductoDB[]>(
            `SELECT id_material, material FROM materiales_producto
             WHERE id_producto = ? ORDER BY id_material ASC`,
            [id]
        );

        res.json({
            ...productos[0],
            precio_venta: Number(productos[0].precio_venta),
            imagenes,
            materiales: materiales.map((m) => m.material),
        });
    } catch (error) {
        console.error("ERROR AL OBTENER DETALLE:", error);
        res.status(500).json({
            error: "Error al obtener el detalle del producto",
            detalle: error instanceof Error ? error.message : error
        });
    }
});

// =====================================================
// ADMIN ROUTER (login, stats, CRUD, imágenes)
// =====================================================
app.use("/api/admin", adminRoutes);

// =====================================================
// SERVIR FRONTEND (React build) EN PRODUCCIÓN
// =====================================================
if (process.env.NODE_ENV === "production") {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    // El dist/ está en la raíz del proyecto, un nivel arriba de backend/
    const distPath = path.resolve(__dirname, "../dist");

    // 1. Servir archivos estáticos (JS, CSS, imágenes)
    app.use(express.static(distPath));

    // 2. Catch-all: cualquier ruta que no sea /api devuelve index.html
    app.get("*", (req, res, next) => {
        if (req.path.startsWith("/api")) return next();
        res.sendFile(path.join(distPath, "index.html"));
    });
}

// =====================================================
// SERVIDOR
// =====================================================
const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
});