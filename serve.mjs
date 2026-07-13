/* serve.mjs — a tiny zero-dependency static server for local use.
 * Optional: the site also works opened directly from the filesystem (file://).
 * Run: node serve.mjs   →   http://127.0.0.1:8099
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)));
const PORT = Number(process.env.PORT) || 8099;
const HOST = "127.0.0.1";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".map": "application/json; charset=utf-8"
};

createServer(async (req, res) => {
  try {
    let path = decodeURIComponent((req.url || "/").split("?")[0]);
    if (path.endsWith("/")) path += "index.html";
    // contain within ROOT
    const filePath = normalize(join(ROOT, path));
    if (!filePath.startsWith(ROOT)) { res.writeHead(403).end("Forbidden"); return; }
    const s = await stat(filePath).catch(() => null);
    if (!s || !s.isFile()) { res.writeHead(404, { "Content-Type": "text/html" }).end("<h1>404</h1><p>Not found. <a href='/'>Home</a></p>"); return; }
    const body = await readFile(filePath);
    res.writeHead(200, { "Content-Type": TYPES[extname(filePath).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(body);
  } catch (e) {
    res.writeHead(500).end("Server error");
  }
}).listen(PORT, HOST, () => {
  console.log(`Sentinel — Source-Code Security Academy`);
  console.log(`  serving ${ROOT}`);
  console.log(`  → http://${HOST}:${PORT}`);
  console.log(`  (Ctrl+C to stop)`);
});
