import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules[\\/](react|react-dom|scheduler|react-router|@remix-run[\\/]router)/.test(id)) return "react-vendor";
          if (/node_modules[\\/]framer-motion[\\/]/.test(id)) return "motion-vendor";
          if (/node_modules[\\/](i18next|react-i18next)[\\/]/.test(id)) return "i18n-vendor";
          if (/node_modules[\\/](socket.io-client|engine.io-client|socket.io-parser|@socket.io)[\\/]/.test(id)) return "realtime-vendor";
        },
      },
    },
  },
});

