
import { useState } from "react";
import "./Nosotros.css";

const fotografiasTienda = [
    "/imagenes/tienda1.jpeg",
    "/imagenes/tienda2.jpeg",
    "/imagenes/tienda3.jpeg",
    "/imagenes/tienda4.jpeg",
    "/imagenes/tienda5.jpeg",
    "/imagenes/tienda6.jpeg"
];

function Nosotros() {
    const [imagenActiva, setImagenActiva] = useState(null);

    // CAMBIA ESTOS DATOS POR LOS DE TU NEGOCIO
    const ubicacion = "La Paz, Bolivia";

    const mapaUrl = `https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3824.821188995135!2d-68.2067262248535!3d-16.53512248421394!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMTbCsDMyJzA2LjQiUyA2OMKwMTInMTQuOSJX!5e0!3m2!1ses!2sbo!4v1794862835289!5m2!1ses!2sbo"=${encodeURIComponent(
        ubicacion
    )}&output=embed`;

    const indicacionesUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        ubicacion
    )}`;

    return (
        <main className="nosotros-page">

            {/* PORTADA */}
            <section className="nosotros-hero">
                <div className="nosotros-hero-fondo"></div>

                <div className="nosotros-hero-contenido">
                    <span className="nosotros-etiqueta">
                        NUESTRA HISTORIA
                    </span>

                    <h1>
                        Más que accesorios,
                        <br />
                        <span>detalles que enamoran.</span>
                    </h1>

                    <p>
                        Un espacio creado para descubrir tu estilo,
                        encontrar esos pequeños detalles y expresar
                        lo que te hace única.
                    </p>

                    <a href="#nuestra-historia" className="nosotros-hero-btn">
                        Conoce nuestra historia
                        <span>→</span>
                    </a>
                </div>

                <div className="nosotros-hero-decoracion">
                    <span>✧</span>
                </div>
            </section>


            {/* HISTORIA */}
            <section
                className="nosotros-historia"
                id="nuestra-historia"
            >
                <div className="nosotros-historia-imagen">
                    <div className="historia-imagen-placeholder">
                        
                        <img src="/imagenes/logo.jpeg" width="470px" />
                    </div>

                    <div className="historia-sello">
                        <span>♡</span>
                        <p>Hecho con dedicación</p>
                    </div>
                </div>

                <div className="nosotros-historia-texto">
                    <span className="nosotros-subtitulo">
                        QUIÉNES SOMOS
                    </span>

                    <h2>
                        Cada detalle tiene
                        <span> una historia.</span>
                    </h2>

                    <p>
                        En nuestra tienda creemos que los accesorios
                        son mucho más que complementos: son una forma
                        de expresar personalidad, creatividad y estilo.
                    </p>

                    <p>
                        Nacimos con la ilusión de ofrecer una variedad
                        de productos y detalles especiales para acompañarte
                        en tus momentos cotidianos y ocasiones importantes.
                    </p>

                    <p>
                        Queremos que cada visita a nuestra tienda sea
                        una experiencia agradable, donde puedas descubrir
                        algo que realmente te encante.
                    </p>

                    <div className="historia-firma">
                        <span>Con cariño,</span>
                        <strong>Tu tienda de confianza ♡</strong>
                    </div>
                </div>
            </section>


            {/* GALERÍA DE LA TIENDA */}
            <section className="nosotros-galeria">
                <div className="nosotros-seccion-titulo">
                    <span className="nosotros-subtitulo">
                        UN ESPACIO PARA TI
                    </span>

                    <h2>Conoce nuestra tienda</h2>

                    <p>
                        Cada rincón está pensado para que encuentres
                        tus accesorios y detalles favoritos.
                    </p>
                </div>

                <div className="galeria-tienda">
                    {fotografiasTienda.map((foto, index) => (
                        <button
                            className={`galeria-tienda-item galeria-item-${index + 1}`}
                            key={foto}
                            onClick={() => setImagenActiva(foto)}
                            aria-label={`Ampliar fotografía ${index + 1}`}
                        >
                            <img
                                src={foto}
                                alt={`Interior de nuestra tienda ${index + 1}`}
                                loading="lazy"
                            />

                            <span className="galeria-overlay">
                                <span>+</span>
                            </span>
                        </button>
                    ))}
                </div>
            </section>


            {/* VALORES */}
            <section className="nosotros-valores">
                <div className="nosotros-seccion-titulo">
                    <span className="nosotros-subtitulo">
                        LO QUE NOS IDENTIFICA
                    </span>

                    <h2>Nuestra esencia</h2>

                    <p>
                        Queremos ofrecerte mucho más que productos.
                    </p>
                </div>

                <div className="valores-grid">

                    <article className="valor-card">
                        <div className="valor-icono">✧</div>

                        <h3>Estilo</h3>

                        <p>
                            Productos y accesorios que te permiten
                            expresar tu personalidad.
                        </p>
                    </article>

                    <article className="valor-card">
                        <div className="valor-icono">♡</div>

                        <h3>Calidad</h3>

                        <p>
                            Seleccionamos nuestros productos buscando
                            ofrecerte una experiencia satisfactoria.
                        </p>
                    </article>

                    <article className="valor-card">
                        <div className="valor-icono">◇</div>

                        <h3>Atención</h3>

                        <p>
                            Nos importa cada cliente y queremos
                            brindarte una atención cercana.
                        </p>
                    </article>

                </div>
            </section>


            {/* UBICACIÓN */}
            <section className="nosotros-ubicacion">
                <div className="ubicacion-texto">
                    <span className="nosotros-subtitulo">
                        ENCUÉNTRANOS
                    </span>

                    <h2>
                        Nos encantará
                        <span> recibirte.</span>
                    </h2>

                    <p>
                        Visítanos en nuestra tienda física y descubre
                        personalmente todo lo que tenemos para ti.
                    </p>

                    <div className="ubicacion-dato">
                        <span className="ubicacion-icono">⌖</span>

                        <div>
                            <strong>Nuestra tienda</strong>
                            <p>{ubicacion}</p>
                        </div>
                    </div>

                    <a
                        href={indicacionesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ubicacion-boton"
                    >
                        Cómo llegar
                        <span>↗</span>
                    </a>
                </div>

                <div className="ubicacion-mapa">
                    <div className="ubicacion-mapa">
    <iframe
        src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3824.821188995135!2d-68.2067262248535!3d-16.53512248421394!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMTbCsDMyJzA2LjQiUyA2OMKwMTInMTQuOSJX!5e0!3m2!1ses!2sbo!4v1794862835289!5m2!1ses!2sbo"
        width="100%"
        height="400"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        title="Ubicación de nuestra tienda"
    />
</div>
                </div>
            </section>


            {/* CIERRE */}
            <section className="nosotros-final">
                <span>✧</span>

                <h2>
                    Gracias por ser parte
                    <br />
                    de nuestra historia.
                </h2>

                <p>
                    Esperamos acompañarte en cada detalle.
                </p>
            </section>


            {/* VISOR DE FOTOGRAFÍAS */}
            {imagenActiva && (
                <div
                    className="galeria-lightbox"
                    onClick={() => setImagenActiva(null)}
                >
                    <button
                        className="lightbox-cerrar"
                        onClick={() => setImagenActiva(null)}
                        aria-label="Cerrar fotografía"
                    >
                        ×
                    </button>

                    <img
                        src={imagenActiva}
                        alt="Fotografía ampliada de la tienda"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}

        </main>
    );
}

export default Nosotros;
