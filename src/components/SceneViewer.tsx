"use client";

import { useEffect, useRef, useCallback } from "react";
import { SceneJSON, SceneSection } from "@/lib/types";
import { SketchSiteRenderer } from "@/lib/renderer";

interface SceneViewerProps {
  sceneData: SceneJSON;
  interactive?: boolean;
  onPanelClick?: (section: SceneSection) => void;
  className?: string;
  style?: React.CSSProperties;
}

export default function SceneViewer({
  sceneData,
  interactive = true,
  onPanelClick,
  className = "",
  style,
}: SceneViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<SketchSiteRenderer | null>(null);

  const stableOnPanelClick = useCallback(
    (section: SceneSection) => {
      onPanelClick?.(section);
    },
    [onPanelClick]
  );

  useEffect(() => {
    if (!containerRef.current) return;

    if (rendererRef.current) {
      rendererRef.current.dispose();
    }

    rendererRef.current = new SketchSiteRenderer(containerRef.current, sceneData, {
      interactive,
      onPanelClick: stableOnPanelClick,
    });

    return () => {
      if (rendererRef.current) {
        rendererRef.current.dispose();
        rendererRef.current = null;
      }
    };
  }, [sceneData, interactive, stableOnPanelClick]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ position: "relative", overflow: "hidden", ...style }}
    />
  );
}
