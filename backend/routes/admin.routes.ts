import { Router } from "express";
import jwt from "jsonwebtoken";
import multer from "multer";
import type { RowDataPacket } from "mysql2";
import { db } from "../database";
import { authRequired, type AuthenticatedRequest } from "../middleware/auth";
import { subirBuffer, borrarCloudinary } from "../config/cloudinary";

const router = Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

// =====================================================
// LOGIN
// =====================================================
router.post("/login", async (req, res) => {
    try {
        const { usuario, password } = req.body;
        if (!usuario || !password) {
            return res.status(400).json({ error: "Faltan credenciales" });
        }

        const [filas] = await db.query<any[]>(
            "SELECT id_admin, usuario, password, nombre FROM administradores WHERE usuario = ?",
            [usuario]
        );
        const admin = filas[0];
        if (!admin || admin.password !== password) {
            return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
        }

        const token = jwt.sign(
            { id: admin.id_admin, nombre: admin.nombre, usuario: admin.usuario },
            process.env.JWT_SECRET as string,
            { expiresIn: process.env.JWT_EXPIRES_IN || "12h" } as jwt.SignOptions
        );

        res.json({
            token,
            admin: { id: admin.id_admin, nombre: admin.nombre, usuario: admin.usuario },
        });
    } catch (error: any) {
        console.error("ERROR LOGIN:", error);
        res.status(500).json({ error: "Error interno al iniciar sesión" });
    }
});

// =====================================================
// STATS (dashboard)
// =====================================================
router.get("/stats", authRequired, async (_req, res) => {
    try {
        const [[totalP]]: any = await db.query("SELECT COUNT(*) AS total FROM productos");
        const [[totalC]]: any = await db.query("SELECT COUNT(*) AS total FROM categorias");
        const [[bajoStock]]: any = await db.query("SELECT COUNT(*) AS total FROM productos WHERE stock > 0 AND stock < 5");
        const [[agotados]]: any = await db.query("SELECT COUNT(*) AS total FROM productos WHERE estado = 'Agotado' OR stock = 0");
        const [[totalV]]: any = await db.query("SELECT COUNT(*) AS total FROM visitas").catch(() => [[{ total: 0 }]]);
        const [[hoyV]]: any = await db.query("SELECT COUNT(*) AS total FROM visitas WHERE fecha = CURDATE()").catch(() => [[{ total: 0 }]]);
        const [[novA]]: any = await db.query("SELECT COUNT(*) AS total FROM productos WHERE novedad = 'activo'").catch(() => [[{ total: 0 }]]);

        res.json({
            total_productos: Number(totalP.total),
            total_categorias: Number(totalC.total),
            bajo_stock: Number(bajoStock.total),
            agotados: Number(agotados.total),
            total_visitas: Number(totalV.total),
            visitas_hoy: Number(hoyV.total),
            novedades: Number(novA.total),
        });
    } catch (error: any) {
        console.error("ERROR STATS:", error);
        res.status(500).json({ error: "Error al obtener estadísticas" });
    }
});

// =====================================================
// CATEGORÍAS
// =====================================================
router.get("/categorias", authRequired, async (_req, res) => {
    try {
        const [cats] = await db.query(
            "SELECT id_categoria, nombre_categoria FROM categorias ORDER BY nombre_categoria"
        );
        res.json(cats);
    } catch (error: any) {
        console.error("ERROR CATEGORIAS:", error);
        res.status(500).json({ error: "Error al obtener categorías" });
    }
});

// =====================================================
// LISTAR PRODUCTOS
// =====================================================
router.get("/productos", authRequired, async (_req, res) => {
    try {
        const [productos] = await db.query<RowDataPacket[]>(`
            SELECT p.*, c.nombre_categoria,
                (SELECT i.ruta_imagen FROM imagenes_producto i
                 WHERE i.id_producto = p.id_producto
                 ORDER BY i.principal DESC, i.id_imagen ASC LIMIT 1) AS imagen_principal,
                (SELECT GROUP_CONCAT(color SEPARATOR ',') FROM colores_producto
                 WHERE id_producto = p.id_producto) AS colores,
                (SELECT GROUP_CONCAT(material SEPARATOR ',') FROM materiales_producto
                 WHERE id_producto = p.id_producto) AS materiales
            FROM productos p
            LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
            ORDER BY p.id_producto DESC
        `);
        res.json(productos);
    } catch (error: any) {
        console.error("ERROR LISTAR:", error);
        res.status(500).json({ error: "Error al listar productos", detalle: error.message });
    }
});

// =====================================================
// DETALLE DE UN PRODUCTO
// =====================================================
router.get("/productos/:id", authRequired, async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "ID inválido" });

        const [prods]: any = await db.query(
            `SELECT p.*, c.nombre_categoria FROM productos p
             LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
             WHERE p.id_producto = ? LIMIT 1`,
            [id]
        );
        if (!prods[0]) return res.status(404).json({ error: "No encontrado" });

        const [imagenes] = await db.query(
            `SELECT id_imagen, ruta_imagen, principal
             FROM imagenes_producto WHERE id_producto = ?
             ORDER BY principal DESC, id_imagen ASC`,
            [id]
        );
        const [colores] = await db.query(
            "SELECT color FROM colores_producto WHERE id_producto = ?",
            [id]
        );
        const [materiales] = await db.query(
            "SELECT material FROM materiales_producto WHERE id_producto = ?",
            [id]
        );

        res.json({
            ...prods[0],
            imagenes,
            colores: (colores as any[]).map((c) => c.color),
            materiales: (materiales as any[]).map((m) => m.material),
        });
    } catch (error: any) {
        console.error("ERROR DETALLE:", error);
        res.status(500).json({ error: "Error al obtener producto", detalle: error.message });
    }
});

// =====================================================
// HELPER: generar código por categoría
// =====================================================
async function generarCodigo(idCategoria: number): Promise<string> {
    const [cats]: any = await db.query(
        "SELECT nombre_categoria FROM categorias WHERE id_categoria = ?",
        [idCategoria]
    );
    const prefijos: Record<string, string> = {
        "Joyería": "JOY",
        "Accesorios Cabello": "ACC",
        "Pañoletas": "PAN",
        "Cosméticos": "COS",
        "Regalos": "REG",
    };
    const prefijo = prefijos[cats[0]?.nombre_categoria] || "GEN";

    const [ultimo]: any = await db.query(
        "SELECT codigo_producto FROM productos WHERE codigo_producto LIKE ? ORDER BY id_producto DESC LIMIT 1",
        [`${prefijo}%`]
    );

    let num = 1;
    if (ultimo[0]) num = parseInt(ultimo[0].codigo_producto.substring(3)) + 1;
    return `${prefijo}${String(num).padStart(3, "0")}`;
}

// =====================================================
// CREAR PRODUCTO
// =====================================================
router.post(
    "/productos",
    authRequired,
    upload.fields([
        { name: "imagen_principal", maxCount: 1 },
        { name: "imagenes_secundarias", maxCount: 10 },
    ]),
    async (req: AuthenticatedRequest, res) => {
        try {
            const b = req.body;

            const precio_compra = Number(b.precio_compra) || 0;
            const cantidad_de_compra = Number(b.cantidad_de_compra) || 1;
            const precio_unidad = cantidad_de_compra > 0
                ? Math.round((precio_compra / cantidad_de_compra) * 100) / 100
                : 0;
            const novedad = b.novedad === "activo" ? "activo" : "inactivo";

            if (!b.nombre || !b.id_categoria) {
                return res.status(400).json({ error: "Nombre y categoría son obligatorios" });
            }

            const codigo = await generarCodigo(Number(b.id_categoria));

            const [ins]: any = await db.query(
                `INSERT INTO productos
                 (codigo_producto, nombre, descripcion, precio_compra, cantidad_de_compra,
                  precio_unidad, precio_venta, stock, id_categoria, estado, novedad, fecha_registro)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
                [codigo, b.nombre, b.descripcion || "", precio_compra, cantidad_de_compra,
                 precio_unidad, Number(b.precio_venta) || 0, Number(b.stock) || 0,
                 Number(b.id_categoria), b.estado || "Disponible", novedad]
            );
            const idProducto = ins.insertId;

            // Colores
            const colores = Array.isArray(b.colores) ? b.colores : b.colores ? [b.colores] : [];
            for (const c of colores) {
                if (c?.trim()) {
                    await db.query(
                        "INSERT INTO colores_producto (id_producto, color) VALUES (?, ?)",
                        [idProducto, c.trim()]
                    );
                }
            }

            // Materiales
            const materiales = Array.isArray(b.materiales) ? b.materiales : b.materiales ? [b.materiales] : [];
            for (const m of materiales) {
                if (m?.trim()) {
                    await db.query(
                        "INSERT INTO materiales_producto (id_producto, material) VALUES (?, ?)",
                        [idProducto, m.trim()]
                    );
                }
            }

            // Imagen principal
            const files = (req as any).files || {};
            if (files.imagen_principal?.[0]) {
                const { url } = await subirBuffer(files.imagen_principal[0].buffer);
                await db.query(
                    "INSERT INTO imagenes_producto (id_producto, ruta_imagen, principal) VALUES (?, ?, 1)",
                    [idProducto, url]
                );
            }

            // Imágenes secundarias
            if (files.imagenes_secundarias) {
                for (const f of files.imagenes_secundarias) {
                    const { url } = await subirBuffer(f.buffer);
                    await db.query(
                        "INSERT INTO imagenes_producto (id_producto, ruta_imagen, principal) VALUES (?, ?, 0)",
                        [idProducto, url]
                    );
                }
            }

            res.status(201).json({ ok: true, id_producto: idProducto, codigo });
        } catch (error: any) {
            console.error("ERROR CREAR:", error);
            res.status(500).json({ error: "Error al crear producto", detalle: error.message });
        }
    }
);

// =====================================================
// ACTUALIZAR PRODUCTO
// =====================================================
router.put(
    "/productos/:id",
    authRequired,
    upload.fields([
        { name: "imagen_principal", maxCount: 1 },
        { name: "imagenes_secundarias", maxCount: 10 },
    ]),
    async (req, res) => {
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "ID inválido" });

            const b = req.body;
            const precio_compra = Number(b.precio_compra) || 0;
            const cantidad_de_compra = Number(b.cantidad_de_compra) || 1;
            const precio_unidad = cantidad_de_compra > 0
                ? Math.round((precio_compra / cantidad_de_compra) * 100) / 100
                : 0;

            // 1. Actualizar producto
            await db.query(
                `UPDATE productos SET nombre=?, descripcion=?, precio_compra=?,
                 cantidad_de_compra=?, precio_unidad=?, precio_venta=?, stock=?,
                 id_categoria=?, estado=?, novedad=? WHERE id_producto=?`,
                [b.nombre, b.descripcion || "", precio_compra, cantidad_de_compra,
                 precio_unidad, Number(b.precio_venta) || 0, Number(b.stock) || 0,
                 Number(b.id_categoria), b.estado || "Disponible",
                 b.novedad === "activo" ? "activo" : "inactivo", id]
            );

            // 2. Colores
            await db.query("DELETE FROM colores_producto WHERE id_producto=?", [id]);
            const colores = Array.isArray(b.colores) ? b.colores : b.colores ? [b.colores] : [];
            for (const c of colores) {
                if (c?.trim()) {
                    await db.query(
                        "INSERT INTO colores_producto (id_producto, color) VALUES (?, ?)",
                        [id, c.trim()]
                    );
                }
            }

            // 3. Materiales
            await db.query("DELETE FROM materiales_producto WHERE id_producto=?", [id]);
            const materiales = Array.isArray(b.materiales) ? b.materiales : b.materiales ? [b.materiales] : [];
            for (const m of materiales) {
                if (m?.trim()) {
                    await db.query(
                        "INSERT INTO materiales_producto (id_producto, material) VALUES (?, ?)",
                        [id, m.trim()]
                    );
                }
            }

            // 4. Imagen principal nueva (opcional)
            const files = (req as any).files || {};
            if (files.imagen_principal?.[0]) {
                await db.query("UPDATE imagenes_producto SET principal=0 WHERE id_producto=?", [id]);
                const { url } = await subirBuffer(files.imagen_principal[0].buffer);
                await db.query(
                    "INSERT INTO imagenes_producto (id_producto, ruta_imagen, principal) VALUES (?, ?, 1)",
                    [id, url]
                );
            }

            // 5. Imágenes secundarias nuevas (opcional)
            if (files.imagenes_secundarias) {
                for (const f of files.imagenes_secundarias) {
                    const { url } = await subirBuffer(f.buffer);
                    await db.query(
                        "INSERT INTO imagenes_producto (id_producto, ruta_imagen, principal) VALUES (?, ?, 0)",
                        [id, url]
                    );
                }
            }

            res.json({ ok: true });
        } catch (error: any) {
            console.error("ERROR EDITAR:", error);
            res.status(500).json({ error: "Error al actualizar producto", detalle: error.message });
        }
    }
);

// =====================================================
// ELIMINAR PRODUCTO (borra también imágenes de Cloudinary)
// =====================================================
router.delete("/productos/:id", authRequired, async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "ID inválido" });

        // Traer solo URLs de las imágenes
        const [imgs]: any = await db.query(
            "SELECT ruta_imagen FROM imagenes_producto WHERE id_producto=?",
            [id]
        );

        // Borrar de Cloudinary por URL
        for (const img of imgs) {
            await borrarCloudinary(img.ruta_imagen);
        }

        // Borrar filas de BD
        await db.query("DELETE FROM imagenes_producto WHERE id_producto=?", [id]);
        await db.query("DELETE FROM colores_producto WHERE id_producto=?", [id]);
        await db.query("DELETE FROM materiales_producto WHERE id_producto=?", [id]);
        await db.query("DELETE FROM productos WHERE id_producto=?", [id]);

        res.json({ ok: true });
    } catch (error: any) {
        console.error("ERROR ELIMINAR:", error);
        res.status(500).json({ error: "Error al eliminar producto", detalle: error.message });
    }
});

// =====================================================
// ELIMINAR IMAGEN individual
// =====================================================
router.delete("/imagenes/:id_imagen", authRequired, async (req, res) => {
    try {
        const idImagen = Number(req.params.id_imagen);
        const [imgs]: any = await db.query(
            "SELECT ruta_imagen FROM imagenes_producto WHERE id_imagen=?",
            [idImagen]
        );
        if (!imgs[0]) return res.status(404).json({ error: "No encontrada" });

        await borrarCloudinary(imgs[0].ruta_imagen);
        await db.query("DELETE FROM imagenes_producto WHERE id_imagen=?", [idImagen]);

        res.json({ ok: true });
    } catch (error: any) {
        console.error("ERROR ELIMINAR IMAGEN:", error);
        res.status(500).json({ error: "Error al eliminar imagen", detalle: error.message });
    }
});

// =====================================================
// TOGGLE NOVEDAD
// =====================================================
router.put("/productos/:id/novedad", authRequired, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { novedad } = req.body;
        if (novedad !== "activo" && novedad !== "inactivo") {
            return res.status(400).json({ error: "Valor inválido" });
        }
        await db.query("UPDATE productos SET novedad=? WHERE id_producto=?", [novedad, id]);
        res.json({ ok: true });
    } catch (error: any) {
        res.status(500).json({ error: "Error al actualizar novedad", detalle: error.message });
    }
});

export default router;