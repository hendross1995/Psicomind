const http = require("http");
const fs = require("fs");
const path = require("path");

const publicDir = path.join(__dirname, "public");
const port = Number(process.env.PORT) || 3100;
const host = process.env.HOST || (process.env.RENDER ? "0.0.0.0" : "127.0.0.1");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8"
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split("?")[0]);
  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  const requestedPath = safePath === "/" ? "/index.html" : safePath;
  const filePath = path.join(publicDir, requestedPath);

  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    res.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    res.end(content);
  });
});

server.on("error", error => {
  if (error.code === "EADDRINUSE") {
    console.error(`El puerto ${port} ya está en uso. Prueba con: PORT=3101 node server.js`);
    process.exit(1);
  }

  if (error.code === "EPERM") {
    console.error(`No se pudo abrir el servidor en http://${host}:${port}. Prueba con: PORT=3101 node server.js`);
    process.exit(1);
  }

  throw error;
});

server.listen(port, host, () => {
  console.log(`Psicomind disponible en http://${host}:${port}`);
  console.log("Abre esa dirección en tu navegador.");
});
