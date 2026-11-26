import type { NextConfig } from "next";

const UPLOAD_BODY_LIMIT = "56mb";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  logging: {
    // En dev, Next imprime los argumentos de cada Server Action: expondría contraseñas y tokens.
    serverFunctions: false,
  },
  experimental: {
    serverActions: {
      // Logo (5 MB) + documentos de contexto (50 MB en total), límites de zewa-api, más el overhead de multipart.
      bodySizeLimit: UPLOAD_BODY_LIMIT,
    },
    // `proxy.ts` cubre /admin y bufferiza el cuerpo: por encima de este tope lo trunca en silencio.
    proxyClientMaxBodySize: UPLOAD_BODY_LIMIT,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
