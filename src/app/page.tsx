"use client";

import { useRef, useEffect, useCallback } from "react";
import { getSocket, StrokeSegment } from "@/lib/socket";

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const brushColor = "#ffffff";
  const brushSize = 3;

  const getPos = (e: MouseEvent | TouchEvent): { x: number; y: number } => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      const touch = e.touches[0];
      return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
    }
    return { x: (e as MouseEvent).clientX - rect.left, y: (e as MouseEvent).clientY - rect.top };
  };

  // Draw a line segment on the canvas (used for both local and remote strokes)
  const drawSegment = useCallback((x1: number, y1: number, x2: number, y2: number, color: string, width: number) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }, []);

  const startDrawing = useCallback((e: MouseEvent | TouchEvent) => {
    e.preventDefault();
    isDrawing.current = true;
    lastPos.current = getPos(e);
  }, []);

  const draw = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!isDrawing.current || !lastPos.current) return;
      e.preventDefault();

      const pos = getPos(e);
      const { x: x1, y: y1 } = lastPos.current;
      const { x: x2, y: y2 } = pos;

      // Draw locally
      drawSegment(x1, y1, x2, y2, brushColor, brushSize);

      // Emit to other clients
      const segment: StrokeSegment = { x1, y1, x2, y2, c: brushColor, w: brushSize };
      getSocket().emit("stroke", segment);

      lastPos.current = pos;
    },
    [brushColor, brushSize, drawSegment]
  );

  const stopDrawing = useCallback(() => {
    isDrawing.current = false;
    lastPos.current = null;
  }, []);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    getSocket().emit("clear");
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const imageData = canvas.getContext("2d")?.getImageData(0, 0, canvas.width, canvas.height);
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (imageData) ctx.putImageData(imageData, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    // Mouse events
    canvas.addEventListener("mousedown", startDrawing);
    canvas.addEventListener("mousemove", draw);
    canvas.addEventListener("mouseup", stopDrawing);
    canvas.addEventListener("mouseleave", stopDrawing);

    // Touch events
    canvas.addEventListener("touchstart", startDrawing, { passive: false });
    canvas.addEventListener("touchmove", draw, { passive: false });
    canvas.addEventListener("touchend", stopDrawing);
    canvas.addEventListener("touchcancel", stopDrawing);

    // Socket.IO — listen for remote strokes
    const socket = getSocket();

    socket.on("stroke", (seg: StrokeSegment) => {
      drawSegment(seg.x1, seg.y1, seg.x2, seg.y2, seg.c, seg.w);
    });

    socket.on("clear", () => {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    });

    return () => {
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousedown", startDrawing);
      canvas.removeEventListener("mousemove", draw);
      canvas.removeEventListener("mouseup", stopDrawing);
      canvas.removeEventListener("mouseleave", stopDrawing);
      canvas.removeEventListener("touchstart", startDrawing);
      canvas.removeEventListener("touchmove", draw);
      canvas.removeEventListener("touchend", stopDrawing);
      canvas.removeEventListener("touchcancel", stopDrawing);
      socket.off("stroke");
      socket.off("clear");
    };
  }, [startDrawing, draw, stopDrawing, drawSegment]);

  return (
    <div className="relative h-screen w-screen">
      <canvas ref={canvasRef} className="block h-screen w-screen cursor-crosshair bg-black" />

      {/* Toolbar */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-10">
        <button className="btn btn-sm btn-error" onClick={clearCanvas} title="Clear canvas">
          Clear
        </button>
      </div>
    </div>
  );
}
