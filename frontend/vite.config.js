import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/ticket": "http://localhost:3000",
      "/tickets": "http://localhost:3000",
      "/notifications": "http://localhost:3000"
    }
  }
});