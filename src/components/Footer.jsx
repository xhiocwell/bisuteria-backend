
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
    return (
        <footer className="footer">

            <div className="footer-container">

                <div className="footer-brand">
                    <h2>✧ BISUTERÍA</h2>
                    <p>
                        Accesorios que resaltan tu estilo.
                        Encuentra piezas especiales para cada ocasión.
                    </p>
                </div>

                <div className="footer-column">
                    <h3>Navegación</h3>
                    <Link to="/">Inicio</Link>
                    <Link to="/productos">Productos</Link>
                    <Link to="/nosotros">Nosotros</Link>
                    <Link to="/contacto">Contacto</Link>
                </div>

                <div className="footer-column">
                    <h3>Atención</h3>
                    <a href="mailto:contacto@bisuteria.com">
                        Correo electrónico
                    </a>
                    <a href="https://wa.me/59170000000">
                        WhatsApp
                    </a>
                    <span>Bolivia</span>
                </div>

                <div className="footer-column">
                    <h3>Síguenos</h3>
                    <a href="https://instagram.com" target="_blank" rel="noreferrer">
                        Instagram
                    </a>
                    <a href="https://facebook.com" target="_blank" rel="noreferrer">
                        Facebook
                    </a>
                    <a href="https://tiktok.com" target="_blank" rel="noreferrer">
                        TikTok
                    </a>
                </div>

            </div>

            <div className="footer-bottom">
                <p>© 2026 Bisutería. Todos los derechos reservados.</p>
                <p>Diseñado con estilo ✧</p>
            </div>

        </footer>
    );
}

export default Footer;
