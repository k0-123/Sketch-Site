"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { DEMO_SCENE } from "@/lib/fallback-scene";
import { Sparkles, Layers, Download, ArrowRight } from "lucide-react";

const SceneViewer = dynamic(() => import("@/components/SceneViewer"), {
  ssr: false,
});

const EXAMPLE_PROMPTS = [
  "Minimalist design studio — black and gold",
  "Futuristic SaaS product launch — electric blue",
  "Nature photographer portfolio — forest green",
  "Gaming clan website — red and dark",
];

const GALLERY_CARDS = [
  { title: "Cyberpunk Agency", gradient: "from-pink-600 to-cyan-500", tag: "Agency" },
  { title: "Nature Photography", gradient: "from-green-600 to-lime-400", tag: "Portfolio" },
  { title: "SaaS Product Launch", gradient: "from-blue-600 to-purple-500", tag: "Product" },
  { title: "Gaming Clan", gradient: "from-red-600 to-orange-500", tag: "Creative" },
  { title: "Luxury Brand", gradient: "from-yellow-600 to-amber-400", tag: "Agency" },
  { title: "Music Artist", gradient: "from-purple-600 to-pink-500", tag: "Creative" },
];

export default function HomePage() {
  const [prompt, setPrompt] = useState("");
  const router = useRouter();

  const handleBuild = () => {
    if (!prompt.trim()) return;
    const encoded = encodeURIComponent(prompt);
    router.push(`/editor?prompt=${encoded}`);
  };

  return (
    <div className="relative min-h-screen bg-[#080810]">
      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center px-4 overflow-hidden">
        {/* Background 3D Scene */}
        <div className="absolute inset-0 pointer-events-none opacity-40">
          <SceneViewer sceneData={DEMO_SCENE} interactive={false} style={{ width: "100%", height: "100%" }} />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 bg-gradient-to-r from-white via-purple-200 to-purple-400 bg-clip-text text-transparent">
            Build a World.
            <br />
            Not a Webpage.
          </h1>
          <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-xl mx-auto">
            Type a prompt. Watch an AI generate a living 3D website in seconds.
            Export as a single HTML file. Deploy anywhere.
          </p>

          {/* Input Area */}
          <div className="w-full max-w-2xl mx-auto">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A dark cyberpunk portfolio with 5 floating panels: Home, Projects, Skills, Blog, Contact. Purple and cyan neon accents. Galaxy particle background."
              maxLength={1000}
              rows={3}
              className="w-full bg-[#0F0F1A] border border-white/[0.15] rounded-xl p-4 text-white placeholder-white/30 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all text-sm md:text-base"
            />
            <div className="flex flex-wrap gap-2 mt-3 justify-center">
              {EXAMPLE_PROMPTS.map((example) => (
                <button
                  key={example}
                  onClick={() => setPrompt(example)}
                  className="text-xs px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-white/60 hover:text-white hover:bg-white/[0.08] transition-all"
                >
                  {example}
                </button>
              ))}
            </div>
            <button
              onClick={handleBuild}
              disabled={!prompt.trim()}
              className="w-full mt-4 py-3.5 rounded-full bg-gradient-to-r from-purple-600 to-purple-500 text-white font-semibold text-lg hover:from-purple-500 hover:to-purple-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              Build My World
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center pt-2">
            <div className="w-1 h-2 bg-white/40 rounded-full" />
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
            How it works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Sparkles className="w-8 h-8 text-purple-400" />,
                title: "Describe your world",
                desc: "Type a text prompt describing the 3D website you want. Be as creative as you like.",
              },
              {
                icon: <Layers className="w-8 h-8 text-cyan-400" />,
                title: "AI generates it in 3D",
                desc: "Our AI builds a fully interactive 3D scene with floating panels, particles, and ambient objects.",
              },
              {
                icon: <Download className="w-8 h-8 text-pink-400" />,
                title: "Export or share",
                desc: "Download as a single HTML file or share a live link. Your 3D world works anywhere, even offline.",
              },
            ].map((step, i) => (
              <div
                key={i}
                className="text-center p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.12] transition-all"
              >
                <div className="w-16 h-16 rounded-2xl bg-white/[0.04] flex items-center justify-center mx-auto mb-6">
                  {step.icon}
                </div>
                <h3 className="text-lg font-semibold mb-3">{step.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="py-24 px-4 bg-white/[0.01]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Explore example worlds
          </h2>
          <p className="text-slate-400 text-center mb-12 max-w-lg mx-auto">
            Get inspired by these AI-generated 3D websites. Click any to remix it in the editor.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {GALLERY_CARDS.map((card, i) => (
              <button
                key={i}
                onClick={() => router.push("/gallery")}
                className="group relative rounded-2xl overflow-hidden border border-white/[0.06] hover:border-white/[0.15] transition-all text-left"
              >
                <div
                  className={`h-48 bg-gradient-to-br ${card.gradient} opacity-60 group-hover:opacity-80 transition-opacity`}
                />
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                  <span className="text-[10px] uppercase tracking-wider text-white/50 mb-1 block">
                    {card.tag}
                  </span>
                  <h3 className="text-white font-semibold">{card.title}</h3>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Simple pricing
          </h2>
          <p className="text-slate-400 text-center mb-12">
            Start free. Upgrade when you need more.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {/* Free */}
            <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
              <h3 className="text-xl font-semibold mb-2">Free</h3>
              <p className="text-3xl font-bold mb-6">
                $0<span className="text-sm text-slate-400 font-normal">/month</span>
              </p>
              <ul className="space-y-3 text-sm text-slate-300">
                <li>10 world generations per day</li>
                <li>5 saved worlds</li>
                <li>HTML export with branding</li>
                <li>Shareable links</li>
                <li>Access to gallery</li>
              </ul>
            </div>
            {/* Pro */}
            <div className="p-8 rounded-2xl bg-gradient-to-b from-purple-500/10 to-transparent border border-purple-500/20">
              <h3 className="text-xl font-semibold mb-2 text-purple-300">Pro</h3>
              <p className="text-3xl font-bold mb-6">
                $15<span className="text-sm text-slate-400 font-normal">/month</span>
              </p>
              <ul className="space-y-3 text-sm text-slate-300">
                <li>Unlimited generations</li>
                <li>Unlimited saved worlds</li>
                <li>No branding on exports</li>
                <li>Priority generation queue</li>
                <li>Advanced themes & panel styles</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-slate-500">
          <span>SketchSite</span>
          <span>Build worlds, not webpages.</span>
        </div>
      </footer>
    </div>
  );
}
