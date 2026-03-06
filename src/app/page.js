"use client"
import { useState } from "react";
import ObjectDetection from "./objectDetection";
import ImageRecognition from "./recog/page";

const MODES = [
  {
    id: "camera",
    label: "Live Detection",
    icon: "📷",
    badge: "LIVE",
    badgeColor: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    description: "Detect objects in real-time using your webcam",
  },
  {
    id: "upload",
    label: "Image Recognition",
    icon: "🧠",
    badge: "UPLOAD",
    badgeColor: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10",
    description: "Upload an image and classify what's in it",
  },
];

export default function Home() {
  const [activeMode, setActiveMode] = useState(null);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">

      {/* Navbar */}
      <nav className="border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <span className="font-mono text-cyan-400 font-bold text-lg tracking-widest">
          ⚡ VISION.AI
        </span>
        {activeMode && (
          <button
            onClick={() => setActiveMode(null)}
            className="text-xs font-mono text-gray-500 hover:text-cyan-400 transition-colors"
          >
            ← BACK TO HOME
          </button>
        )}
      </nav>

      {/* ── HOME / Mode Picker ── */}
      {!activeMode && (
        <>
          {/* Hero */}
          <section className="flex flex-col items-center text-center px-6 py-20 gap-6">
            <div className="text-xs font-mono tracking-[0.4em] text-cyan-500 border border-cyan-500/30 px-4 py-1.5 rounded-full bg-cyan-500/5">
              TENSORFLOW.JS • NEXT.JS • REAL-TIME AI
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
              <span className="text-white">See the World</span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                Through AI
              </span>
            </h1>

            <p className="text-gray-400 max-w-lg text-lg leading-relaxed">
              Real-time object detection and image recognition powered by TensorFlow.js —
              running entirely in your browser, no server needed.
            </p>

            <p className="text-sm font-mono text-gray-500 animate-pulse tracking-widest">
              ↓ CHOOSE A MODE BELOW ↓
            </p>
          </section>

          {/* Mode Cards */}
          <section className="px-6 pb-24 flex flex-col items-center gap-4 max-w-3xl mx-auto w-full">
            <div className="grid md:grid-cols-2 gap-5 w-full">
              {MODES.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setActiveMode(mode.id)}
                  className="group text-left bg-gray-900 border border-white/5 hover:border-cyan-500/40
                    rounded-2xl p-7 flex flex-col gap-5 transition-all duration-300
                    hover:shadow-[0_0_35px_rgba(0,255,255,0.12)] hover:-translate-y-1 cursor-pointer"
                >
                  {/* Icon + Badge */}
                  <div className="flex items-start justify-between">
                    <span className="text-5xl">{mode.icon}</span>
                    <span className={`text-xs font-mono px-2 py-1 rounded-full border tracking-widest ${mode.badgeColor}`}>
                      {mode.badge}
                    </span>
                  </div>

                  {/* Text */}
                  <div>
                    <h3 className="text-lg font-bold font-mono text-white group-hover:text-cyan-400 transition-colors mb-1">
                      {mode.label}
                    </h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{mode.description}</p>
                  </div>

                  {/* CTA */}
                  <div className="flex items-center gap-2 text-xs font-mono text-gray-600 group-hover:text-cyan-400 transition-colors mt-auto">
                    <span>Launch</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </>
      )}

      {/* ── ACTIVE MODE ── */}
      {activeMode && (
        <div className="flex-1 flex flex-col items-center px-4 py-10 gap-6">

          {/* Mode Header */}
          <div className="w-full max-w-3xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">
                {MODES.find(m => m.id === activeMode)?.icon}
              </span>
              <div>
                <h2 className="text-lg font-bold font-mono text-cyan-400 tracking-widest">
                  {MODES.find(m => m.id === activeMode)?.label.toUpperCase()}
                </h2>
                <p className="text-xs text-gray-500 font-mono">
                  {MODES.find(m => m.id === activeMode)?.description}
                </p>
              </div>
            </div>

            {/* Mode switcher pill */}
            <div className="hidden md:flex items-center gap-1 bg-gray-900 border border-white/10 rounded-xl p-1">
              {MODES.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setActiveMode(mode.id)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-mono tracking-wider transition-all ${
                    activeMode === mode.id
                      ? "bg-cyan-500 text-gray-950 font-bold shadow-[0_0_12px_rgba(0,255,255,0.4)]"
                      : "text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {mode.icon} {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Component */}
          <div className="w-full max-w-3xl">
            {activeMode === "camera" && <ObjectDetection />}
            {activeMode === "upload" && <ImageRecognition />}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-4 text-center text-xs font-mono text-gray-600">
        VISION.AI — Running entirely in your browser with TensorFlow.js
      </footer>
    </div>
  );
}