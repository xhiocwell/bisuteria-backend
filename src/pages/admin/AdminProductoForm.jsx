import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { adminApi } from "../../context/AdminAuthContext";
import "./admin.css";

export default function AdminProductoForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const returnTo = searchParams.get("return") || "/admin/productos";
    const esEdicion = !!id;

    const [form, setForm] = useState({
        nombre: "",
        descripcion: "",
        precio_compra: "",
        cantidad_de_compra: "1",
        precio_venta: "",
        stock: "0",
        id_categoria: "",
        estado: "Disponible",
        novedad: "inactivo",
    });
    const [colores, setColores] = useState([]);
    const [colorNuevo, setColorNuevo] = useState("");
    const [materiales, setMateriales] = useState([]);
    const [materialNuevo, setMaterialNuevo] = useState("");
    const [imagenes, setImagenes] = useState([]);
    const [imgPrincipal, setImgPrincipal] = useState(null);
    const [imgsSecundarias, setImgsSecundarias] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([
            adminApi.categorias(),
            esEdicion ? adminApi.producto(id) : Promise.resolve(null),
        ])
            .then(([cats, prod]) => {
                setCategorias(cats);
                if (prod) {
                    setForm({
                        nombre: prod.nombre || "",
                        descripcion: prod.descripcion || "",
                        precio_compra: prod.precio_compra ?? "",
                        cantidad_de_compra: prod.cantidad_de_compra ?? 1,
                        precio_venta: prod.precio_venta ?? "",
                        stock: prod.stock ?? 0,
                        id_categoria: prod.id_categoria ?? "",
                        estado: prod.estado || "Disponible",
                        novedad: prod.novedad || "inactivo",
                    });
                    setColores(prod.colores || []);
                    setMateriales(prod.materiales || []);
                    setImagenes(prod.imagenes || []);
                }
            })
            .catch((e) => setError(e.message))
            .finally(() => setCargando(false));
    }, [id, esEdicion]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const agregarColor = () => {
        const c = colorNuevo.trim();
        if (c && !colores.includes(c)) setColores([...colores, c]);
        setColorNuevo("");
    };
    const quitarColor = (c) => setColores(colores.filter((x) => x !== c));

    const agregarMaterial = () => {
        const m = materialNuevo.trim();
        if (m && !materiales.includes(m)) setMateriales([...materiales, m]);
        setMaterialNuevo("");
    };
    const quitarMaterial = (m) => setMateriales(materiales.filter((x) => x !== m));

    const eliminarImagen = async (idImagen) => {
        if (!confirm("¿Eliminar esta imagen de Cloudinary?")) return;
        try {
            await adminApi.eliminarImagen(idImagen);
            setImagenes(imagenes.filter((i) => i.id_imagen !== idImagen));
        } catch (e) {
            alert(e.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setGuardando(true);

        try {
            const fd = new FormData();
            Object.entries(form).forEach(([k, v]) => fd.append(k, v));
            colores.forEach((c) => fd.append("colores", c));
            materiales.forEach((m) => fd.append("materiales", m));
            if (imgPrincipal) fd.append("imagen_principal", imgPrincipal);
            imgsSecundarias.forEach((f) => fd.append("imagenes_secundarias", f));

            if (esEdicion) await adminApi.actualizarProducto(id, fd);
            else await adminApi.crearProducto(fd);

            navigate(returnTo);
        } catch (err) {
            setError(err.message);
        } finally {
            setGuardando(false);
        }
    };

    if (cargando) return <p className="admin-loading">Cargando...</p>;

    return (
        <div className="admin-form-page">
            <header className="admin-page-header">
                <h1>{esEdicion ? "Editar producto" : "Nuevo producto"}</h1>
                <p>{esEdicion ? "Modifica los datos del producto" : "Completa los datos para crear un producto"}</p>
            </header>

            {error && <div className="admin-alert admin-alert-error">{error}</div>}

            <form className="admin-form" onSubmit={handleSubmit}>
                <section className="admin-form-section">
                    <h2>Datos básicos</h2>
                    <div className="admin-form-grid">
                        <label className="admin-form-full">
                            Nombre *
                            <input name="nombre" value={form.nombre} onChange={handleChange} required />
                        </label>
                        <label className="admin-form-full">
                            Descripción
                            <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={3} />
                        </label>
                        <label>
                            Categoría *
                            <select name="id_categoria" value={form.id_categoria} onChange={handleChange} required>
                                <option value="">— Selecciona —</option>
                                {categorias.map((c) => (
                                    <option key={c.id_categoria} value={c.id_categoria}>
                                        {c.nombre_categoria}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Estado
                            <select name="estado" value={form.estado} onChange={handleChange}>
                                <option value="Disponible">Disponible</option>
                                <option value="Agotado">Agotado</option>
                            </select>
                        </label>
                        <label>
                            Stock
                            <input type="number" min="0" name="stock" value={form.stock} onChange={handleChange} />
                        </label>
                        <label>
                            Novedad
                            <select name="novedad" value={form.novedad} onChange={handleChange}>
                                <option value="inactivo">Inactivo</option>
                                <option value="activo">Activo (aparece en Novedades)</option>
                            </select>
                        </label>
                    </div>
                </section>

                <section className="admin-form-section">
                    <h2>Precios</h2>
                    <div className="admin-form-grid">
                        <label>
                            Precio de compra
                            <input type="number" min="0" step="0.01" name="precio_compra" value={form.precio_compra} onChange={handleChange} />
                        </label>
                        <label>
                            Cantidad de compra
                            <input type="number" min="1" name="cantidad_de_compra" value={form.cantidad_de_compra} onChange={handleChange} />
                        </label>
                        <label>
                            Precio de venta *
                            <input type="number" min="0" step="0.01" name="precio_venta" value={form.precio_venta} onChange={handleChange} required />
                        </label>
                        <label>
                            Precio por unidad (auto)
                            <input
                                readOnly
                                value={
                                    form.precio_compra && form.cantidad_de_compra
                                        ? (Number(form.precio_compra) / Number(form.cantidad_de_compra || 1)).toFixed(2)
                                        : "0.00"
                                }
                            />
                        </label>
                    </div>
                </section>

                <section className="admin-form-section">
                    <h2>Colores</h2>
                    <div className="admin-chips-input">
                        <input
                            value={colorNuevo}
                            onChange={(e) => setColorNuevo(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); agregarColor(); } }}
                            placeholder="Ej: Dorado (Enter para añadir)"
                        />
                        <button type="button" onClick={agregarColor}>Añadir</button>
                    </div>
                    <div className="admin-chips">
                        {colores.map((c) => (
                            <span key={c} className="admin-chip">
                                {c}
                                <button type="button" onClick={() => quitarColor(c)}>×</button>
                            </span>
                        ))}
                    </div>
                </section>

                <section className="admin-form-section">
                    <h2>Materiales</h2>
                    <div className="admin-chips-input">
                        <input
                            value={materialNuevo}
                            onChange={(e) => setMaterialNuevo(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); agregarMaterial(); } }}
                            placeholder="Ej: Plata 925 (Enter para añadir)"
                        />
                        <button type="button" onClick={agregarMaterial}>Añadir</button>
                    </div>
                    <div className="admin-chips">
                        {materiales.map((m) => (
                            <span key={m} className="admin-chip">
                                {m}
                                <button type="button" onClick={() => quitarMaterial(m)}>×</button>
                            </span>
                        ))}
                    </div>
                </section>

                {esEdicion && imagenes.length > 0 && (
                    <section className="admin-form-section">
                        <h2>Imágenes actuales</h2>
                        <div className="admin-imagenes-grid">
                            {imagenes.map((img) => (
                                <div key={img.id_imagen} className="admin-imagen-item">
                                    <img src={img.ruta_imagen} alt="" />
                                    {img.principal === 1 && <span className="admin-imagen-principal">Principal</span>}
                                    <button type="button" className="admin-imagen-borrar" onClick={() => eliminarImagen(img.id_imagen)}>×</button>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                <section className="admin-form-section">
                    <h2>Subir imágenes nuevas</h2>
                    <div className="admin-form-grid">
                        <label className="admin-form-full">
                            Imagen principal {esEdicion && "(reemplaza a la actual)"}
                            <input type="file" accept="image/*" onChange={(e) => setImgPrincipal(e.target.files[0] || null)} />
                        </label>
                        <label className="admin-form-full">
                            Imágenes secundarias (puedes elegir varias)
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(e) => setImgsSecundarias(Array.from(e.target.files || []))}
                            />
                        </label>
                    </div>
                </section>

                <div className="admin-form-acciones">
                    <button type="button" className="admin-btn admin-btn-ghost" onClick={() => navigate(returnTo)}>
                        Cancelar
                    </button>
                    <button type="submit" className="admin-btn admin-btn-primary" disabled={guardando}>
                        {guardando ? "Guardando..." : esEdicion ? "Guardar cambios" : "Crear producto"}
                    </button>
                </div>
            </form>
        </div>
    );
}