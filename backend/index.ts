import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
const server = createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
  transports: ["websocket"], // skip HTTP long-polling for lower latency
});

io.on("connection", (socket) => {
  console.log(`+ ${socket.id}`);

  // Relay stroke segments to all other clients
  socket.on("stroke", (data: unknown) => {
    socket.broadcast.emit("stroke", data);
  });

  // Relay clear events
  socket.on("clear", () => {
    socket.broadcast.emit("clear");
  });

  socket.on("disconnect", () => {
    console.log(`- ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Socket.IO server on :${PORT}`);
});
