import type { NextConfig } from "next";

// MVP mock: todo el contenido es local (public/photos + src/lib/data). Sin backend.
const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/fotografia", destination: "/foto-video", statusCode: 301 },
      { source: "/salones", destination: "/lugares", statusCode: 301 },
      { source: "/proveedores", destination: "/catalogo", statusCode: 301 },
      { source: "/buscar", destination: "/catalogo", statusCode: 301 },
      // Reseñas apagadas (ver src/lib/flags.ts): los enlaces viejos van al resumen.
      ...(process.env.NEXT_PUBLIC_FEATURE_REVIEWS === "on" ? [] : [{ source: "/panel/resenas", destination: "/panel", permanent: false }]),
    ];
  },
};

export default nextConfig;
