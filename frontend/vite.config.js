import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// /api calls are forwarded to the Node backend
const backendTarget = process.env.VITE_API_PROXY_TARGET || "http://localhost:5001";

export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": backendTarget } },
});
