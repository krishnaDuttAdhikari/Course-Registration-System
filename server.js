const http = require("http");
const path = require("path");
const fs = require("fs");
const { students, courses } = require("./data");
const { allocateCourses } = require("./matcher");

const PORT = 3000;
const HOST = "127.0.0.1";
const frontendDir = path.join(__dirname, "..", "frontend");

const mimeTypes = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml"
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
  });
  response.end(JSON.stringify(payload));
}

function readRequestBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;
    });

    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function serveStaticFile(request, response) {
  const requestedPath = request.url === "/" ? "/index.html" : request.url;
  const safePath = path.normalize(decodeURIComponent(requestedPath)).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(frontendDir, safePath);

  if (!filePath.startsWith(frontendDir)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404);
      response.end("File not found");
      return;
    }

    const extension = path.extname(filePath);
    response.writeHead(200, {
      "Content-Type": mimeTypes[extension] || "application/octet-stream"
    });
    response.end(content);
  });
}

const server = http.createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    response.end();
    return;
  }

  if (request.url === "/api/students" && request.method === "GET") {
    sendJson(response, 200, { students });
    return;
  }

  if (request.url === "/api/courses" && request.method === "GET") {
    sendJson(response, 200, { courses });
    return;
  }

  if (request.url === "/api/allocate" && request.method === "POST") {
    try {
      const body = await readRequestBody(request);
      const creditLimit = Number(body.creditLimit || 8);

      if (!Number.isFinite(creditLimit) || creditLimit < 2) {
        sendJson(response, 400, { error: "Credit limit must be a number greater than or equal to 2." });
        return;
      }

      sendJson(response, 200, allocateCourses(students, courses, creditLimit));
    } catch (error) {
      sendJson(response, 400, { error: "Invalid JSON request body." });
    }
    return;
  }

  serveStaticFile(request, response);
});

server.listen(PORT, HOST, () => {
  console.log(`Smart Course Registration System running at http://${HOST}:${PORT}`);
});
