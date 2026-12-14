import type { MetadataRoute } from "next";

// Demo con proveedores ficticios: no indexar nada. Al lanzar con datos reales, abrir y agregar sitemap.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
