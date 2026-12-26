/** Serves the built site from `out/` the way a static host does. Run `npm run build` first. */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";

const root = join(import.meta.dirname, "..", "out");
const port = Number(process.env.PORT ?? 4173);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".pdf": "application/pdf", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml" };
const isFile = (p) => existsSync(p) && statSync(p).isFile();

createServer((req, res) => {
  const path = normalize(join(root, decodeURIComponent(new URL(req.url, "http://localhost").pathname)));
  const inside = path === root || path.startsWith(root + sep);
  const file = inside && [path, `${path}.html`, join(path, "index.html")].find(isFile);
  res.writeHead(file ? 200 : 404, { "Content-Type": types[extname(file || "404.html")] ?? "application/octet-stream" });
  createReadStream(file || join(root, "404.html")).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
