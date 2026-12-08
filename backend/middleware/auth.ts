import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AdminPayload {
    id: number;
    nombre: string;
    usuario: string;
}

export interface AuthenticatedRequest extends Request {
    admin?: AdminPayload;
}

export function authRequired(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
) {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
        return res.status(401).json({ error: "No autorizado" });
    }
    try {
        const payload = jwt.verify(
            header.slice(7),
            process.env.JWT_SECRET as string
        ) as AdminPayload;
        req.admin = payload;
        next();
    } catch {
        return res.status(401).json({ error: "Token inválido o expirado" });
    }
}