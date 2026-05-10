"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { SceneJSON } from "@/lib/types";
import { exportToHTML } from "@/lib/export";
import LoadingOverlay from "@/components/LoadingOverlay";
import {
  Download,
  Share2,
  Maximize,
  RefreshCw,
  Sparkles,
} from "lucide-react";

const SceneViewer = dynamic(() => import("@/components/SceneViewer"), {
  ssr: false,
});

const STYLE_PRESETS = [
  { label: "Default", value: "default" },
  { label: "Minimal", value: "minimal" },
  { label: "Cyberpunk", value: "cyberpunk" },
  { label: "Nature", value: "nature" },
  { label: "Luxury", value: "luxury" },
];

function EditorContent() {
  const searchParams = useSearchParams();
  const initialPrompt = searchParams.get("prompt") || "";

  const [prompt, setPrompt] = useState(initialPrompt);
  const [style, setStyle] = useState("default");
  const [sceneData, setSceneData] = useState<SceneJSON | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("Untitled World");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [particlesOn, setParticlesOn] = useState(true);
  const [postProcessingOn, setPostProcessingOn] = useState(true);

  const generateScene = useCallback(async (promptText: string, styleValue: string) => {
    if (!promptText.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText, style: styleValue }),
      });

      const data = await res.json();

      if (data.success) {
        setSceneData(data.scene);
        setTitle(data.scene.title || promptText.slice(0, 50));
      } else {
        setError(data.message || "Failed to generate scene");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialPrompt) {
      generateScene(initialPrompt, "default");
    }
  }, [initialPrompt, generateScene]);

  const handleBuild = () => {
    generateScene(prompt, style);
  };

  const handleExport = () => {
    if (sceneData) {
      exportToHTML({ ...sceneData, title });
    }
  };

  const handleShare = async () => {
    if (sceneData) {
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert("Link copied to clipboard!");
      } catch {
        alert("Could not copy link.");
      }
    }
  };

  const handleFullscreen = () => {
    const el = document.getElementById("scene-canvas-container");
    if (el) {
      if (!document.fullscreenElement) {
        el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#080810]">
      {/* Top Bar */}
      <div className="h-14 border-b border-white/[0.06] flex items-center px-4 justify-between flex-shrink-0">
        <Link href="/" className="text-lg font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
          SketchSite
        </Link>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent border-none text-white/80 text-sm text-center focus:outline-none focus:text-white w-48"
          />
        </div>
        <div className="flex items-center gap-2">
          {sceneData && (
            <>
              <button
                onClick={handleExport}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-white/[0.06] border border-white/[0.08] text-white/70 hover:text-white hover:bg-white/[0.1] transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                Export HTML
              </button>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-white/[0.06] border border-white/[0.08] text-white/70 hover:text-white hover:bg-white/[0.1] transition-all"
              >
                <Share2 className="w-3.5 h-3.5" />
                Share
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel */}
        {!isFullscreen && (
          <div className="w-[380px] border-r border-white/[0.06] flex flex-col p-5 gap-5 overflow-y-auto flex-shrink-0">
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
                Describe your world
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A dark cyberpunk portfolio with 5 floating panels..."
                maxLength={1000}
                rows={4}
                className="w-full bg-[#0F0F1A] border border-white/[0.15] rounded-xl p-3 text-white placeholder-white/30 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-sm"
              />
              <div className="text-right text-[10px] text-white/20 mt-1">
                {prompt.length}/1000
              </div>
            </div>

            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
                Style preset
              </label>
              <div className="flex flex-wrap gap-2">
                {STYLE_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    onClick={() => setStyle(preset.value)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                      style === preset.value
                        ? "bg-purple-500/20 border-purple-500/40 text-purple-300"
                        : "bg-white/[0.04] border-white/[0.08] text-white/50 hover:text-white/80"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleBuild}
              disabled={!prompt.trim() || loading}
              className="w-full py-3 rounded-full bg-gradient-to-r from-purple-600 to-purple-500 text-white font-semibold hover:from-purple-500 hover:to-purple-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? "Generating..." : "Build My World"}
            </button>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
                {error}
              </div>
            )}

            {sceneData && (
              <>
                <div className="border-t border-white/[0.06] pt-4">
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-3 block">
                    Scene controls
                  </label>

                  <button
                    onClick={() => generateScene(prompt, style)}
                    disabled={loading}
                    className="w-full mb-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/60 hover:text-white hover:bg-white/[0.08] transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Regenerate
                  </button>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-white/50">Particles</span>
                      <button
                        onClick={() => setParticlesOn(!particlesOn)}
                        className={`w-10 h-5 rounded-full transition-all ${
                          particlesOn ? "bg-purple-500" : "bg-white/10"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full bg-white transition-transform ${
                            particlesOn ? "translate-x-5" : "translate-x-0.5"
                          }`}
                        />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-white/50">Post-processing</span>
                      <button
                        onClick={() => setPostProcessingOn(!postProcessingOn)}
                        className={`w-10 h-5 rounded-full transition-all ${
                          postProcessingOn ? "bg-purple-500" : "bg-white/10"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full bg-white transition-transform ${
                            postProcessingOn ? "translate-x-5" : "translate-x-0.5"
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Scene Info */}
                <div className="border-t border-white/[0.06] pt-4">
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
                    Scene info
                  </label>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-lg bg-white/[0.02]">
                      <div className="text-lg font-semibold text-purple-300">
                        {sceneData.sections.length}
                      </div>
                      <div className="text-[10px] text-white/30">Sections</div>
                    </div>
                    <div className="p-2 rounded-lg bg-white/[0.02]">
                      <div className="text-lg font-semibold text-cyan-300">
                        {sceneData.particles.count}
                      </div>
                      <div className="text-[10px] text-white/30">Particles</div>
                    </div>
                    <div className="p-2 rounded-lg bg-white/[0.02]">
                      <div className="text-lg font-semibold text-pink-300">
                        {sceneData.ambientObjects.length}
                      </div>
                      <div className="text-[10px] text-white/30">Objects</div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Right Panel - 3D Canvas */}
        <div className="flex-1 relative" id="scene-canvas-container">
          {loading && <LoadingOverlay />}
          {sceneData && (
            <>
              <SceneViewer
                sceneData={sceneData}
                interactive={true}
                particlesEnabled={particlesOn}
                postProcessingEnabled={postProcessingOn}
                style={{ width: "100%", height: "100%" }}
              />
              {/* Floating controls */}
              <div className="absolute top-4 right-4 flex gap-2 z-10">
                <button
                  onClick={handleExport}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-black/40 backdrop-blur border border-white/[0.1] text-white/70 hover:text-white transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export
                </button>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-black/40 backdrop-blur border border-white/[0.1] text-white/70 hover:text-white transition-all"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share
                </button>
                <button
                  onClick={handleFullscreen}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-black/40 backdrop-blur border border-white/[0.1] text-white/70 hover:text-white transition-all"
                >
                  <Maximize className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}
          {!sceneData && !loading && (
            <div className="flex items-center justify-center h-full text-white/20 text-lg">
              Describe your world and hit &quot;Build My World&quot; to start
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={
      <div className="h-screen flex items-center justify-center bg-[#080810]">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    }>
      <EditorContent />
    </Suspense>
  );
}
