import express from "express";
import { WebSocketServer } from "ws";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = createServer(app);

// Serve static React files
app.use(express.static(path.join(__dirname, "public")));

// Handle SPA routing (React Router etc.)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// WebSocket setup
const wss = new WebSocketServer({ server });

let rooms = {};

wss.on("connection", (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const room = url.searchParams.get("room") || "default";

  if (!rooms[room]) rooms[room] = [];
  rooms[room].push(ws);

  ws.on("message", (msg) => {
    rooms[room].forEach((client) => {
      if (client.readyState === ws.OPEN) client.send(msg.toString());
    });
  });

  ws.on("close", () => {
    rooms[room] = rooms[room].filter((c) => c !== ws);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});