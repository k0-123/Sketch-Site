"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GALLERY_SCENES } from "@/lib/fallback-scene";

const FILTERS = ["All", "Portfolio", "Product", "Agency", "Creative"];

const GALLERY_ITEMS = [
  { scene: GALLERY_SCENES[0], gradient: "from-pink-600 to-cyan-500", tag: "Agency" },
  { scene: GALLERY_SCENES[1], gradient: "from-green-600 to-lime-400", tag: "Portfolio" },
  { scene: GALLERY_SCENES[2], gradient: "from-blue-600 to-purple-500", tag: "Product" },
  { scene: GALLERY_SCENES[3], gradient: "from-red-600 to-orange-500", tag: "Creative" },
  { scene: GALLERY_SCENES[4], gradient: "from-yellow-600 to-amber-400", tag: "Agency" },
  { scene: GALLERY_SCENES[5], gradient: "from-purple-600 to-pink-500", tag: "Creative" },
];

export default function GalleryPage() {
  const [filter, setFilter] = useState("All");
  const router = useRouter();

  const filteredItems = filter === "All"
    ? GALLERY_ITEMS
    : GALLERY_ITEMS.filter((item) => item.tag === filter);

  const handleRemix = (sceneTitle: string) => {
    const prompt = `Remix of: ${sceneTitle}`;
    router.push(`/editor?prompt=${encodeURIComponent(prompt)}`);
  };

  return (
    <div className="min-h-screen bg-[#080810]">
      {/* Header */}
      <div className="border-b border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="text-lg font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent"
          >
            SketchSite
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/editor" className="text-sm text-white/50 hover:text-white transition-colors">
              Editor
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-center mb-4">Gallery</h1>
        <p className="text-slate-400 text-center mb-10 max-w-md mx-auto">
          Explore AI-generated 3D worlds. Click &quot;Remix&quot; to use any as a starting point.
        </p>

        {/* Filters */}
        <div className="flex justify-center gap-2 mb-10">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-sm px-4 py-1.5 rounded-full border transition-all ${
                filter === f
                  ? "bg-purple-500/20 border-purple-500/40 text-purple-300"
                  : "bg-white/[0.04] border-white/[0.08] text-white/50 hover:text-white/80"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, i) => (
            <div
              key={i}
              className="group relative rounded-2xl overflow-hidden border border-white/[0.06] hover:border-white/[0.15] transition-all"
            >
              <div
                className={`h-56 bg-gradient-to-br ${item.gradient} opacity-60 group-hover:opacity-80 transition-opacity`}
              />
              <div className="absolute inset-0 flex flex-col justify-between p-5">
                <span className="text-[10px] uppercase tracking-wider text-white/50 bg-black/30 px-2 py-1 rounded-full self-start backdrop-blur-sm">
                  {item.tag}
                </span>
                <div>
                  <h3 className="text-white font-semibold text-lg mb-2">
                    {item.scene.title}
                  </h3>
                  <p className="text-white/50 text-xs mb-3">
                    {item.scene.sections.length} sections · {item.scene.particles.count} particles
                  </p>
                  <button
                    onClick={() => handleRemix(item.scene.title)}
                    className="px-4 py-2 rounded-lg bg-purple-500/80 text-white text-sm font-medium hover:bg-purple-500 transition-all opacity-0 group-hover:opacity-100"
                  >
                    Remix This
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
