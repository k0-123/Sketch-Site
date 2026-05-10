"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { SceneJSON } from "@/lib/types";
import { GALLERY_SCENES } from "@/lib/fallback-scene";

const SceneViewer = dynamic(() => import("@/components/SceneViewer"), {
  ssr: false,
});

export default function ViewPage() {
  const params = useParams();
  const id = params.id as string;
  const [sceneData, setSceneData] = useState<SceneJSON | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    // For now, try to match against gallery scenes by index
    const index = parseInt(id);
    if (!isNaN(index) && index >= 0 && index < GALLERY_SCENES.length) {
      setSceneData(GALLERY_SCENES[index]);
    } else {
      setNotFound(true);
    }
  }, [id]);

  if (notFound) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-[#080810] text-white">
        <h1 className="text-4xl font-bold mb-4">World Not Found</h1>
        <p className="text-slate-400 mb-8">
          This 3D world doesn&apos;t exist or may have expired.
        </p>
        <Link
          href="/"
          className="px-6 py-3 rounded-full bg-purple-500 text-white font-medium hover:bg-purple-400 transition-all"
        >
          Go Home
        </Link>
      </div>
    );
  }

  if (!sceneData) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#080810]">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen w-screen relative bg-[#080810]">
      <SceneViewer
        sceneData={sceneData}
        interactive={true}
        style={{ width: "100%", height: "100%" }}
      />
      <Link
        href="/"
        className="fixed bottom-4 right-4 z-10 px-3 py-1.5 text-[11px] bg-white/[0.06] border border-white/[0.1] rounded-lg text-white/40 hover:text-white/70 backdrop-blur-sm transition-all"
      >
        Built with SketchSite
      </Link>
    </div>
  );
}
