"use client"
import { useRef, useEffect, useState, useCallback } from "react";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";

const renderPredictions = (predictions, canvasRef, videoRef) => {
  const ctx = canvasRef.current.getContext("2d");
  const canvas = canvasRef.current;
  const video = videoRef.current;

  const scaleX = canvas.offsetWidth / video.videoWidth;
  const scaleY = canvas.offsetHeight / video.videoHeight;

  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const font = "14px monospace";
  ctx.font = font;
  ctx.textBaseline = "top";

  predictions.forEach(prediction => {
    const [x, y, width, height] = prediction.bbox;
    const sx = x * scaleX;
    const sy = y * scaleY;
    const sw = width * scaleX;
    const sh = height * scaleY;
    const label = `${prediction.class} ${Math.round(prediction.score * 100)}%`;

    ctx.strokeStyle = "#00FFFF";
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, sy, sw, sh);

    const textWidth = ctx.measureText(label).width;
    const textHeight = parseInt(font, 10);
    const labelY = sy > textHeight + 4 ? sy - textHeight - 4 : sy;

    ctx.fillStyle = "rgba(0, 255, 255, 0.85)";
    ctx.fillRect(sx, labelY, textWidth + 8, textHeight + 4);

    ctx.fillStyle = "#000000";
    ctx.fillText(label, sx + 4, labelY + 2);
  });
};

export default function ObjectDetection() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const [status, setStatus] = useState("idle"); // idle | loading | running
  const [detectedCount, setDetectedCount] = useState(0);

  const handleVideoLoad = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
  };

  const startDetection = useCallback(async () => {
    setStatus("loading");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoRef.current.srcObject = stream;
      const model = await cocoSsd.load();
      setStatus("running");

      const detect = async () => {
        if (videoRef.current?.readyState === 4) {
          const predictions = await model.detect(videoRef.current);
          setDetectedCount(predictions.length);
          renderPredictions(predictions, canvasRef, videoRef);
        }
        animFrameRef.current = requestAnimationFrame(detect);
      };
      detect();
    } catch (err) {
      console.error(err);
      setStatus("idle");
    }
  }, []);

  const stopDetection = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    const stream = videoRef.current?.srcObject;
    stream?.getTracks().forEach(t => t.stop());
    videoRef.current.srcObject = null;
    canvasRef.current
      .getContext("2d")
      .clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setStatus("idle");
    setDetectedCount(0);
  }, []);

  // cleanup on unmount
  useEffect(() => {
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      const stream = videoRef.current?.srcObject;
      stream?.getTracks().forEach(t => t.stop());
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-6 w-full">

      {/* Camera Viewport */}
      <div className="relative w-full max-w-3xl rounded-2xl overflow-hidden border border-cyan-500/30 shadow-[0_0_40px_rgba(0,255,255,0.15)] bg-gray-900 aspect-video flex items-center justify-center">

        {/* Idle placeholder */}
        {status === "idle" && (
          <div className="flex flex-col items-center gap-3 text-gray-600 font-mono text-sm z-10">
            <span className="text-5xl">📷</span>
            <span className="tracking-wider">Camera feed will appear here</span>
          </div>
        )}

        {/* Loading overlay */}
        {status === "loading" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gray-950/80 z-30">
            <svg className="animate-spin h-8 w-8 text-cyan-400" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            <span className="font-mono text-cyan-400 text-sm tracking-widest animate-pulse">
              LOADING MODEL...
            </span>
          </div>
        )}

        {/* HUD corner brackets */}
        {[
          "top-0 left-0 border-t-2 border-l-2 rounded-tl-2xl",
          "top-0 right-0 border-t-2 border-r-2 rounded-tr-2xl",
          "bottom-0 left-0 border-b-2 border-l-2 rounded-bl-2xl",
          "bottom-0 right-0 border-b-2 border-r-2 rounded-br-2xl",
        ].map((cls, i) => (
          <div key={i} className={`absolute w-6 h-6 border-cyan-400 z-20 ${cls}`} />
        ))}

        {/* Object count */}
        {status === "running" && (
          <div className="absolute top-3 left-3 z-20 bg-black/60 border border-cyan-500/30 px-3 py-1 rounded-full font-mono text-xs text-cyan-400">
            {detectedCount} object{detectedCount !== 1 ? "s" : ""} detected
          </div>
        )}

        {/* LIVE badge */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-2 bg-black/50 px-2 py-1 rounded-full">
          <div className={`w-2 h-2 rounded-full ${status === "running" ? "bg-red-500 animate-pulse" : "bg-gray-600"}`} />
          <span className="text-xs font-mono text-gray-400">LIVE</span>
        </div>

        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay
          muted
          playsInline
          onLoadedMetadata={handleVideoLoad}
        />
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>

      {/* Controls */}
      {status !== "running" ? (
        <button
          onClick={startDetection}
          disabled={status === "loading"}
          className="px-8 py-3 bg-cyan-500 hover:bg-cyan-400 disabled:bg-gray-700 disabled:text-gray-500
            text-gray-950 font-mono font-bold rounded-xl transition-all
            shadow-[0_0_20px_rgba(0,255,255,0.3)] disabled:shadow-none text-sm tracking-wider"
        >
          ▶ START CAMERA
        </button>
      ) : (
        <button
          onClick={stopDetection}
          className="px-8 py-3 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40
            text-red-400 font-mono font-bold rounded-xl transition-all text-sm tracking-wider"
        >
          ⏹ STOP
        </button>
      )}
    </div>
  );
}