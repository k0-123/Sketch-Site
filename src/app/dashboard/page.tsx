"use client";

import Link from "next/link";
import { GALLERY_SCENES } from "@/lib/fallback-scene";

const SAVED_WORLDS = GALLERY_SCENES.slice(0, 3).map((scene, i) => ({
  id: `world-${i}`,
  title: scene.title,
  createdAt: new Date(Date.now() - i * 86400000).toLocaleDateString(),
  viewCount: Math.floor(Math.random() * 100),
  gradient: ["from-purple-600 to-pink-500", "from-blue-600 to-cyan-500", "from-green-600 to-lime-400"][i],
}));

export default function DashboardPage() {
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
            <Link href="/gallery" className="text-sm text-white/50 hover:text-white transition-colors">
              Gallery
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Worlds</h1>
            <p className="text-slate-400 text-sm">
              Manage your saved 3D worlds
            </p>
          </div>
          <div className="text-sm text-white/40">
            {SAVED_WORLDS.length} / 5 worlds used
          </div>
        </div>

        {/* Usage bar */}
        <div className="w-full h-1.5 bg-white/[0.06] rounded-full mb-10">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full"
            style={{ width: `${(SAVED_WORLDS.length / 5) * 100}%` }}
          />
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SAVED_WORLDS.map((world) => (
            <div
              key={world.id}
              className="group rounded-2xl overflow-hidden border border-white/[0.06] hover:border-white/[0.15] transition-all"
            >
              <div
                className={`h-40 bg-gradient-to-br ${world.gradient} opacity-50 group-hover:opacity-70 transition-opacity`}
              />
              <div className="p-4">
                <h3 className="font-semibold text-white mb-1">{world.title}</h3>
                <div className="flex items-center gap-3 text-xs text-white/30 mb-4">
                  <span>{world.createdAt}</span>
                  <span>·</span>
                  <span>{world.viewCount} views</span>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/editor?prompt=${encodeURIComponent(world.title)}`}
                    className="text-xs px-3 py-1.5 rounded-lg bg-purple-500/20 border border-purple-500/30 text-purple-300 hover:bg-purple-500/30 transition-all"
                  >
                    Edit
                  </Link>
                  <button className="text-xs px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/50 hover:text-white transition-all">
                    Copy Link
                  </button>
                  <button className="text-xs px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/50 hover:text-red-300 transition-all">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* New world card */}
          <Link
            href="/editor"
            className="rounded-2xl border-2 border-dashed border-white/[0.08] hover:border-purple-500/30 flex items-center justify-center min-h-[280px] transition-all group"
          >
            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-white/[0.04] flex items-center justify-center mx-auto mb-3 group-hover:bg-purple-500/10 transition-all">
                <span className="text-2xl text-white/30 group-hover:text-purple-400 transition-colors">+</span>
              </div>
              <span className="text-sm text-white/30 group-hover:text-white/50 transition-colors">
                Create New World
              </span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
