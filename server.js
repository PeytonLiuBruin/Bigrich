import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { request } from "./rooms.js";
const rooms = new Map();
const db = {
  read(code, now) {
    const entry = rooms.get(code);
    return entry?.expires > now ? structuredClone(entry.r) : null;
  },
  save(r, rev, expires) {
    if ((rooms.get(r.code)?.r.rev || 0) !== rev) return false;
    rooms.set(r.code, { r, expires });
    return true;
  },
};
setInterval(() => {
  for (const [code, e] of rooms) if (e.expires < Date.now()) rooms.delete(code);
}, 3600000).unref();
const types = {
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  svg: "image/svg+xml",
  webp: "image/webp",
  mp3: "audio/mpeg",
};
createServer(async (req, res) => {
  try {
    if (req.url === "/api/room" && req.method === "POST") {
      let data = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        data += chunk;
        if (data.length > 1024) throw Error();
      }
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify(await request(db, data)));
    }
    const path = req.url.split("?")[0].slice(1) || "index.html";
    if (!/^[a-z\d-]+\.(html|css|js|svg|webp|mp3)$/.test(path)) throw Error();
    res.setHeader(
      "Content-Type",
      types[path.split(".").at(-1)] + "; charset=utf-8",
    );
    res.end(await readFile(new URL("./public/" + path, import.meta.url)));
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(process.env.PORT || 4173, "127.0.0.1", () =>
  console.log("BigRich ready"),
);
