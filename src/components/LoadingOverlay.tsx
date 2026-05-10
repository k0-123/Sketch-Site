"use client";

import { useEffect, useState } from "react";

const STEPS = [
  "Understanding your vision...",
  "Designing the 3D layout...",
  "Placing sections in space...",
  "Lighting your world...",
  "Rendering...",
];

export default function LoadingOverlay() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < STEPS.length - 1) return prev + 1;
        return prev;
      });
    }, 600);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#080810]/90 backdrop-blur-sm">
      <div className="w-12 h-12 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mb-8" />
      <p className="text-white/90 text-lg font-medium mb-6">
        AI is building your world...
      </p>
      <div className="space-y-2 text-sm">
        {STEPS.map((step, i) => (
          <div
            key={step}
            className={`flex items-center gap-2 transition-all duration-300 ${
              i <= currentStep ? "text-white/80" : "text-white/20"
            }`}
          >
            {i < currentStep ? (
              <span className="text-purple-400">●</span>
            ) : i === currentStep ? (
              <span className="text-purple-400 animate-pulse">◉</span>
            ) : (
              <span className="text-white/20">○</span>
            )}
            {step}
          </div>
        ))}
      </div>
    </div>
  );
}
