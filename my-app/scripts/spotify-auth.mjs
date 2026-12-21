// One-time helper: gets a Spotify refresh token and saves it to .env.local.
//
// 1. In https://developer.spotify.com/dashboard, open your app and add this
//    Redirect URI:  http://127.0.0.1:8888/callback
// 2. Put SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in my-app/.env.local
// 3. Run:  npm run spotify:auth   and approve access in the browser.
//
// The token is written straight into .env.local and never printed.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { exec } from "node:child_process";

const ENV_FILE = path.resolve(process.cwd(), ".env.local");
const REDIRECT_URI = "http://127.0.0.1:8888/callback";
const SCOPES = "user-read-currently-playing user-read-recently-played";

function readEnv() {
  if (!fs.existsSync(ENV_FILE)) return {};
  return Object.fromEntries(
    fs.readFileSync(ENV_FILE, "utf8")
      .split("\n")
      .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
      .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
  );
}

function writeEnvValue(key, value) {
  let text = fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, "utf8") : "";
  const line = `${key}=${value}`;
  const re = new RegExp(`^${key}=.*$`, "m");
  text = re.test(text) ? text.replace(re, line) : `${text.replace(/\n?$/, "\n")}${line}\n`;
  fs.writeFileSync(ENV_FILE, text, { mode: 0o600 });
}

const env = readEnv();
const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = env;
if (!id || !secret) {
  console.error("Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET in my-app/.env.local");
  process.exit(1);
}

const state = Math.random().toString(36).slice(2);
const authUrl =
  "https://accounts.spotify.com/authorize?" +
  new URLSearchParams({
    response_type: "code",
    client_id: id,
    scope: SCOPES,
    redirect_uri: REDIRECT_URI,
    state,
  });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT_URI);
  if (url.pathname !== "/callback") { res.writeHead(404).end(); return; }

  const code = url.searchParams.get("code");
  if (!code || url.searchParams.get("state") !== state) {
    res.writeHead(400).end("Authorization failed. You can close this tab and run the script again.");
    console.error("Authorization failed:", url.searchParams.get("error") || "state mismatch");
    server.close();
    return;
  }

  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI }),
  });
  const data = await tokenRes.json();

  if (!data.refresh_token) {
    res.writeHead(500).end("Spotify did not return a refresh token. Check the terminal.");
    console.error("Token exchange failed:", data.error, data.error_description);
  } else {
    writeEnvValue("SPOTIFY_REFRESH_TOKEN", data.refresh_token);
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
      .end("<p style='font-family:sans-serif'>Done! Spotify is connected. You can close this tab.</p>");
    console.log("Saved SPOTIFY_REFRESH_TOKEN to .env.local. Restart `npm run dev` to use it.");
  }
  server.close();
});

server.listen(8888, "127.0.0.1", () => {
  console.log("Opening Spotify in your browser to approve access…");
  console.log("If it doesn't open, visit:\n" + authUrl);
  exec(`open "${authUrl}"`);
});
