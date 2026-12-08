
import { Link } from "react-router-dom";
import "./Inicio.css";
import CarruselProductos from "../components/CarruselProductos";
import CarruselNovedades from "../components/CarruselNovedades";

function Inicio() {
    return (
        <main className="inicio">

            <section className="inicio-hero">
                <div className="inicio-hero-content">
                    <span>DESCUBRE TU ESTILO</span>

                    <h1>
                        Pequeños detalles,
                        <br />
                        grandes momentos.
                    </h1>

                    <p>
                        Encuentra accesorios únicos que reflejan
                        tu personalidad y hacen especial cada ocasión.
                    </p>

                    <Link to="/productos" className="inicio-btn">
                        Explorar colección
                    </Link>
                </div>
            </section>

            <section className="inicio-categorias">
                <div className="inicio-titulo">
                    <span>EXPLORA</span>
                    <h2>Nuestras categorías</h2>
                    <p>Encuentra el accesorio perfecto para ti.</p>
                </div>

                <div className="categorias-grid">

                    <Link to="/productos" className="categoria-card categoria-joyas">
                        <div className="categoria-icon">✧</div>
                        <h3>Joyas</h3>
                        <p>Elegancia en cada detalle</p>
                    </Link>

                    <Link to="/productos" className="categoria-card categoria-accesorios">
                        <div className="categoria-icon">◇</div>
                        <h3>Accesorios</h3>
                        <p>Complementa tu estilo</p>
                    </Link>

                    <Link to="/productos" className="categoria-card categoria-regalos">
                        <div className="categoria-icon">♡</div>
                        <h3>Regalos</h3>
                        <p>Detalles para ocasiones especiales</p>
                    </Link>

                </div>
            </section>
            <CarruselNovedades />
            

            <section className="inicio-promocion">
                <div>
                    <span>UN DETALLE ESPECIAL</span>
                    <h2>Tu estilo comienza con los pequeños detalles.</h2>
                    <p>
                        Descubre nuestra colección y encuentra
                        ese accesorio que estabas buscando.
                    </p>
                    <Link to="/productos" className="inicio-btn">
                        Ver productos
                    </Link>
                </div>
            </section>

        </main>
    );
}

export default Inicio;
