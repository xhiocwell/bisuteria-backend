import { v2 as cloudinary } from "cloudinary";
import "dotenv/config";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

/** Sube un buffer a Cloudinary y devuelve la URL */
export function subirBuffer(
    buffer: Buffer,
    folder = "tienda_bisuteria/productos"
): Promise<{ url: string }> {
    return new Promise((resolve, reject) => {
        cloudinary.uploader
            .upload_stream(
                {
                    folder,
                    transformation: [{ width: 800, height: 800, crop: "limit" }],
                },
                (error, result) => {
                    if (error || !result) return reject(error);
                    resolve({ url: result.secure_url });
                }
            )
            .end(buffer);
    });
}

/** Extrae el public_id de una URL de Cloudinary */
export function extraerPublicId(url: string | null): string | null {
    if (!url) return null;
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^.]+$/);
    return match ? match[1] : null;
}

/** Borra una imagen de Cloudinary recibiendo su URL completa */
export async function borrarCloudinary(url: string | null) {
    if (!url) return;
    try {
        const publicId = extraerPublicId(url);
        if (!publicId) {
            console.warn("⚠️ No se pudo extraer public_id de:", url);
            return;
        }
        await cloudinary.uploader.destroy(publicId);
        console.log(`✅ Imagen borrada de Cloudinary: ${publicId}`);
    } catch (e: any) {
        console.warn("⚠️ No se pudo borrar de Cloudinary:", e.message);
    }
}

export default cloudinary;