export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Size2D {
  width: number;
  height: number;
}

export interface SectionContent {
  headline: string;
  subheadline: string;
  body: string;
  cta: string | null;
}

export interface SceneSection {
  id: string;
  label: string;
  type: "hero" | "about" | "work" | "contact" | "gallery" | "pricing" | "blog" | "custom";
  position: Vec3;
  rotation: Vec3;
  size: Size2D;
  panelStyle: "glass" | "solid" | "wireframe" | "holographic" | "neon";
  content: SectionContent;
  glowColor: string;
}

export interface SceneConnection {
  from: string;
  to: string;
  style: "beam" | "dotted" | "pulse";
}

export interface SceneParticles {
  enabled: boolean;
  count: number;
  size: number;
  speed: number;
  shape: "sphere" | "cube" | "ring" | "galaxy";
}

export interface AmbientObject {
  type: "ring" | "cube" | "sphere" | "torus" | "pyramid";
  position: Vec3;
  size: number;
  rotationSpeed: Vec3;
  color: string;
  wireframe: boolean;
}

export interface SceneTheme {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  particleColor: string;
  fogColor: string;
  atmosphere: "nebula" | "space" | "forest" | "ocean" | "void" | "city";
}

export interface SceneCamera {
  startPosition: Vec3;
  fov: number;
}

export interface SceneJSON {
  title: string;
  theme: SceneTheme;
  camera: SceneCamera;
  sections: SceneSection[];
  connections: SceneConnection[];
  particles: SceneParticles;
  ambientObjects: AmbientObject[];
}
