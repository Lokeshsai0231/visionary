"use client"
import { useState, useRef } from "react";
import "@tensorflow/tfjs";
import * as mobilenet from "@tensorflow-models/mobilenet";

export default function ImageRecognition() {
  const [imageURL, setImageURL] = useState(null);
  const [loading, setLoading] = useState(false);
  const [predictions, setPredictions] = useState(null);
  const imageRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageURL(URL.createObjectURL(file));
      setPredictions(null);
    }
  };

  const handleClassify = async () => {
    if (!imageRef.current) return;
    try {
      setLoading(true);
      setPredictions(null);
      const model = await mobilenet.load();
      const results = await model.classify(imageRef.current);
      setPredictions(results);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getBarColor = (p) =>
    p > 0.7 ? "bg-emerald-500" : p > 0.4 ? "bg-yellow-500" : "bg-red-400";

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md mx-auto">

      {/* Upload Zone */}
      <label className="cursor-pointer w-full">
        <div className="border-2 border-dashed border-cyan-500/30 hover:border-cyan-400 transition-all
          rounded-2xl p-10 flex flex-col items-center gap-3 bg-gray-900 hover:bg-gray-800/80 group">
          <div className="text-5xl group-hover:scale-110 transition-transform">📁</div>
          <p className="text-cyan-400 font-mono text-sm tracking-wider">CLICK TO UPLOAD IMAGE</p>
          <p className="text-gray-600 text-xs font-mono">PNG · JPG · WEBP</p>
        </div>
        <input type="file" accept="image/*" hidden onChange={handleImageChange} />
      </label>

      {/* Preview */}
      {imageURL && (
        <div className="w-full rounded-2xl overflow-hidden border border-cyan-500/30 shadow-[0_0_30px_rgba(0,255,255,0.15)]">
          <img
            ref={imageRef}
            src={imageURL}
            alt="Uploaded"
            crossOrigin="anonymous"
            className="w-full object-cover max-h-72"
          />
        </div>
      )}

      {/* Classify Button */}
      {imageURL && (
        <button
          onClick={handleClassify}
          disabled={loading}
          className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 disabled:bg-gray-700
            disabled:text-gray-500 text-gray-950 font-mono font-bold rounded-xl transition-all
            shadow-[0_0_20px_rgba(0,255,255,0.3)] disabled:shadow-none text-sm tracking-wider"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              CLASSIFYING...
            </span>
          ) : "⚡ CLASSIFY IMAGE"}
        </button>
      )}

      {/* Results */}
      {predictions && (
        <div className="w-full bg-gray-900 border border-cyan-500/20 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,255,255,0.08)]">
          <h2 className="text-xs font-mono tracking-[0.3em] text-cyan-400 uppercase mb-5">
            Predictions
          </h2>
          <ul className="flex flex-col gap-5">
            {predictions.map((p, i) => (
              <li key={i}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-sm font-mono text-gray-200 capitalize">
                    {p.className.split(",")[0]}
                  </span>
                  <span className="text-xs font-mono text-cyan-400">
                    {(p.probability * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-700 ${getBarColor(p.probability)}`}
                    style={{ width: `${(p.probability * 100).toFixed(1)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}