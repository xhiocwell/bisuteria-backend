import { createContext, useContext, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const TOKEN_KEY = "admin_token";
const ADMIN_KEY = "admin_info";

// ---------- Helpers de token ----------
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const getAdminInfo = () => {
    try {
        const raw = localStorage.getItem(ADMIN_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};
const setAuth = (token, admin) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
};
const clearAuth = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
};

// ---------- Fetch autenticado ----------
export async function adminFetch(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;

    if (options.body && !(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    const res = await fetch(`${API_URL}${path}`, { ...options, headers });

    if (res.status === 401) {
        clearAuth();
        window.location.href = "/admin/login";
        throw new Error("Sesión expirada");
    }

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Error ${res.status}`);
    }

    return res.json();
}

// ---------- Endpoints del admin ----------
export const adminApi = {
    async login(usuario, password) {
        const res = await fetch(`${API_URL}/api/admin/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usuario, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Error al iniciar sesión");
        setAuth(data.token, data.admin);
        return data;
    },
    stats: () => adminFetch("/api/admin/stats"),
    categorias: () => adminFetch("/api/admin/categorias"),
    productos: () => adminFetch("/api/admin/productos"),
    producto: (id) => adminFetch(`/api/admin/productos/${id}`),
    crearProducto: (fd) => adminFetch("/api/admin/productos", { method: "POST", body: fd }),
    actualizarProducto: (id, fd) => adminFetch(`/api/admin/productos/${id}`, { method: "PUT", body: fd }),
    eliminarProducto: (id) => adminFetch(`/api/admin/productos/${id}`, { method: "DELETE" }),
    eliminarImagen: (idImagen) => adminFetch(`/api/admin/imagenes/${idImagen}`, { method: "DELETE" }),
};

// ---------- Contexto de auth ----------
const AdminAuthContext = createContext();

export function AdminAuthProvider({ children }) {
    const [admin, setAdmin] = useState(() => (getToken() ? getAdminInfo() : null));

    const login = async (usuario, password) => {
        const data = await adminApi.login(usuario, password);
        setAdmin(data.admin);
    };

    const logout = () => {
        clearAuth();
        setAdmin(null);
    };

    return (
        <AdminAuthContext.Provider
            value={{ admin, login, logout, estaLogueado: !!admin }}
        >
            {children}
        </AdminAuthContext.Provider>
    );
}

export const useAdminAuth = () => useContext(AdminAuthContext);