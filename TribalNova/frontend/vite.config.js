import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// The browser sees proxied calls as same-site, so the phone's LAN address in the Origin
// header is dropped instead of being refused by the backend's CORS list. Development only.
function sameSiteProxy(target, extra = {}) {
  return {
    target,
    changeOrigin: true,
    ...extra,
    configure(proxy) {
      proxy.on("proxyReq", (proxyRequest) => proxyRequest.removeHeader("origin"));
      proxy.on("proxyReqWs", (proxyRequest) => proxyRequest.removeHeader("origin"));
    },
  };
}

function backendOrigin(env) {
  try {
    return new URL(env.VITE_API_URL || "http://localhost:5000/api").origin;
  } catch {
    return "http://localhost:5000";
  }
}

// Render static sites answer unknown paths with 404.html. Making it a copy of the app lets
// links such as /login open directly even without a rewrite rule in the dashboard.
function spaFallbackPage() {
  let outDir;
  return {
    name: "spa-fallback-page",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const index = path.join(outDir, "index.html");
      if (existsSync(index)) copyFileSync(index, path.join(outDir, "404.html"));
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = backendOrigin(env);

  return {
    plugins: [react(), spaFallbackPage()],
    server: {
      // Listen on the local network so the site can be opened on a phone on the same Wi-Fi.
      host: true,
      // A phone cannot reach this computer's "localhost", so the app calls /api on the
      // dev server and these rules forward the calls to the backend.
      proxy: {
        "/api": sameSiteProxy(target),
        "/uploads": sameSiteProxy(target),
        "/socket.io": sameSiteProxy(target, { ws: true }),
      },
    },
    preview: {
      host: true,
    },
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
  };
});
