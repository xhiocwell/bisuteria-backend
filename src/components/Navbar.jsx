
import { NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
    return (
        <header className="navbar">
            <div className="navbar-container">

                <NavLink to="/" className="navbar-logo">
                    <span className="logo-icon">✧</span>
                    <span>
                        <img src="/imagenes/logo.jpeg" width="170px" />
                        
                    </span>
                </NavLink>

                <nav className="navbar-links">
                    <NavLink to="/" end>Inicio</NavLink>
                    <NavLink to="/productos">Productos</NavLink>
                    <NavLink to="/nosotros">Nosotros</NavLink>
                    <a href="https://wa.me/59177590392">Contacto</a>
                </nav>

                <NavLink to="/productos" className="navbar-button">
                    Ver colección
                </NavLink>

            </div>
        </header>
    );
}

export default Navbar;
