// Serves the classroom files embedded in the Worker by scripts/stage.mjs.
// Same interface as Cloudflare's ASSETS binding: assets.fetch(request).

import { FILES } from "./assets.generated.js";

const decoded = new Map();
function bodyOf(file) {
  if (file.text !== undefined) return file.text;
  if (!decoded.has(file)) decoded.set(file, Uint8Array.from(atob(file.base64), c => c.charCodeAt(0)));
  return decoded.get(file);
}

export const embeddedAssets = {
  async fetch(request) {
    let path;
    try {
      path = decodeURIComponent(new URL(request.url).pathname);
    } catch {
      return new Response("Bad request", { status: 400 });
    }
    if (path.endsWith("/")) path += "index.html";
    const file = Object.hasOwn(FILES, path) ? FILES[path] : null;
    if (!file) return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    const headers = { "Content-Type": file.type, ETag: file.etag, "Cache-Control": "private, no-cache" };
    const match = request.headers.get("If-None-Match");
    if (match && match.split(",").map(s => s.trim().replace(/^W\//, "")).includes(file.etag)) {
      return new Response(null, { status: 304, headers });
    }
    return new Response(request.method === "HEAD" ? null : bodyOf(file), { headers });
  }
};
