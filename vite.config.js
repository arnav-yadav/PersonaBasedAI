// Serves api/chat.js during `npm run dev`, so local development uses the
// same server-side key handling as the Vercel deployment.
import { defineConfig, loadEnv } from "vite";
import handler from "./api/chat.js";

export default defineConfig(({ mode }) => {
  // Load GEMINI_API_KEY from .env into process.env for the dev server only
  // (no VITE_ prefix, so it is never exposed to client code).
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));

  return {
    plugins: [
      {
        name: "dev-api-chat",
        configureServer(server) {
          server.middlewares.use("/api/chat", (req, res) => {
            let raw = "";
            req.on("data", (c) => (raw += c));
            req.on("end", () => {
              const shim = {
                status(code) { res.statusCode = code; return this; },
                setHeader: (k, v) => res.setHeader(k, v),
                json(obj) { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(obj)); },
              };
              let body = {};
              try { body = JSON.parse(raw || "{}"); } catch { return shim.status(400).json({ error: "Invalid JSON." }); }
              handler({ method: req.method, body }, shim);
            });
          });
        },
      },
    ],
  };
});
