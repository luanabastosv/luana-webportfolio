import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Runs the Vercel functions in /api during `npm run dev`, so the Spotify
// widget works locally. Credentials come from .env.local (never committed).
function localApi(env) {
  return {
    name: "local-api",
    configureServer(server) {
      Object.assign(process.env, env);
      server.middlewares.use("/api/now-playing", async (req, res) => {
        const send = (code, body) => {
          res.statusCode = code;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        };
        if (!env.SPOTIFY_REFRESH_TOKEN) {
          return send(200, { active: false, reason: "missing-credentials" });
        }
        const { default: handler } = await server.ssrLoadModule("/api/now-playing.js");
        const vres = {
          setHeader: (k, v) => res.setHeader(k, v),
          status(code) { return { json: (body) => send(code, body) }; },
        };
        await handler(req, vres);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "SPOTIFY_");
  return {
    plugins: [react(), localApi(env)],
    base: "/",
  };
});
