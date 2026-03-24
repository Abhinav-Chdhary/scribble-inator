import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ["websocket"], // match server — skip polling for lower latency
    });
  }
  return socket;
}

export interface StrokeSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  c: string;  // color
  w: number;  // line width
}
