/** @type {import('next').NextConfig} */
import path from "path";
import { fileURLToPath } from "url";
import withPWAInit from "@ducanh2912/next-pwa";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  skipWaiting: true,
  // Las exclusiones ayudan a que no intente cachear la API/rutas dinámicas donde se usa Supabase,
  // y previene problemas de memoria
  publicExcludes: ['!noprecache/**/*'],
});

const nextConfig = {
  turbopack: {
    root: __dirname,
  },
  images: {
    unoptimized: true,
  },
};

export default withPWA(nextConfig);
