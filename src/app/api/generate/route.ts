import { NextRequest, NextResponse } from "next/server";
import { FALLBACK_SCENE } from "@/lib/fallback-scene";

const SYSTEM_PROMPT = `You are a 3D website architect AI. Convert user descriptions into 3D spatial website scenes. Return ONLY valid raw JSON matching this exact schema. No markdown. No code blocks. No explanation. Just JSON.

Schema:
{"title":"string","theme":{"primaryColor":"hex","secondaryColor":"hex","accentColor":"hex","backgroundColor":"hex — very dark, like #050510","particleColor":"hex","fogColor":"hex","atmosphere":"nebula|space|forest|ocean|void|city"},"camera":{"startPosition":{"x":0,"y":2,"z":10},"fov":70},"sections":[{"id":"unique_string","label":"string","type":"hero|about|work|contact|gallery|pricing","position":{"x":number,"y":number,"z":number},"rotation":{"x":0,"y":0,"z":0},"size":{"width":4,"height":2.5},"panelStyle":"glass|solid|wireframe|holographic|neon","content":{"headline":"string","subheadline":"string","body":"string","cta":"string or null"},"glowColor":"hex"}],"connections":[{"from":"id","to":"id","style":"beam|pulse"}],"particles":{"enabled":true,"count":1500,"size":0.02,"speed":0.3,"shape":"sphere|cube|ring|galaxy"},"ambientObjects":[{"type":"torus|sphere|cube|ring","position":{"x":number,"y":number,"z":number},"size":0.5,"rotationSpeed":{"x":0.003,"y":0.005,"z":0.001},"color":"hex","wireframe":true}]}

Rules: 4-6 sections arranged in real 3D space (vary x,y,z creatively), beautiful colors matching the vibe, 2-3 ambient objects, particles always enabled, connections between 2-3 section pairs.`;

async function callGroq(prompt: string, retry = false): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY not configured");
  }

  const userMessage = retry
    ? `Return ONLY raw JSON, no other text. Create a 3D website world for: ${prompt}`
    : `Create a 3D website world for: ${prompt}`;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      max_tokens: 2000,
      temperature: 0.8,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

function parseSceneJSON(raw: string) {
  let cleaned = raw.trim();
  // Remove potential markdown code blocks
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  }
  return JSON.parse(cleaned);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, style } = body;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { success: false, error: "invalid_prompt", message: "A prompt is required." },
        { status: 400 }
      );
    }

    if (prompt.length > 1000) {
      return NextResponse.json(
        { success: false, error: "invalid_prompt", message: "Prompt must be under 1000 characters." },
        { status: 400 }
      );
    }

    const fullPrompt = style && style !== "default"
      ? `${prompt}. Style: ${style}`
      : prompt;

    const startTime = Date.now();

    try {
      // First attempt
      const rawResponse = await callGroq(fullPrompt);
      try {
        const scene = parseSceneJSON(rawResponse);
        return NextResponse.json({
          success: true,
          scene,
          generationTime: Date.now() - startTime,
        });
      } catch {
        // Retry with stricter prompt
        const retryResponse = await callGroq(fullPrompt, true);
        try {
          const scene = parseSceneJSON(retryResponse);
          return NextResponse.json({
            success: true,
            scene,
            generationTime: Date.now() - startTime,
          });
        } catch {
          // Return fallback scene
          return NextResponse.json({
            success: true,
            scene: {
              ...FALLBACK_SCENE,
              title: prompt.slice(0, 50),
            },
            generationTime: Date.now() - startTime,
            fallback: true,
          });
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      if (message.includes("429") || message.includes("rate")) {
        return NextResponse.json(
          {
            success: false,
            error: "rate_limited",
            message: "High demand right now. Please try again in a few seconds.",
            retryAfter: 2000,
          },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { success: false, error: "ai_error", message: "Something went wrong generating your world. Please try again." },
        { status: 500 }
      );
    }
  } catch {
    return NextResponse.json(
      { success: false, error: "ai_error", message: "Invalid request format." },
      { status: 400 }
    );
  }
}
