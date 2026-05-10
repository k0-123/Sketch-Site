import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import gsap from "gsap";
import { SceneJSON, SceneSection, AmbientObject as AmbientObjectType } from "./types";

export class SketchSiteRenderer {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private composer: EffectComposer;
  private clock: THREE.Clock;
  private animationId: number | null = null;
  private panels: THREE.Group[] = [];
  private panelOriginalY: number[] = [];
  private panelMeshes: THREE.Mesh[] = [];
  private particles: THREE.Points | null = null;
  private particlePositions: Float32Array | null = null;
  private ambientObjects: THREE.Mesh[] = [];
  private connectionDots: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; t: number }[] = [];
  private raycaster: THREE.Raycaster;
  private mouse: THREE.Vector2;
  private mouseWorld: THREE.Vector3;
  private idleTimer: number = 0;
  private lastInteraction: number = Date.now();
  private container: HTMLElement;
  private sceneData: SceneJSON;
  private textOverlays: HTMLDivElement[] = [];
  private onPanelClick?: (section: SceneSection) => void;
  private disposed = false;
  private bloomPass: UnrealBloomPass;
  private particlesEnabled = true;
  private postProcessingEnabled = true;

  constructor(
    container: HTMLElement,
    sceneData: SceneJSON,
    options?: {
      interactive?: boolean;
      onPanelClick?: (section: SceneSection) => void;
    }
  ) {
    this.container = container;
    this.sceneData = sceneData;
    this.onPanelClick = options?.onPanelClick;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.mouseWorld = new THREE.Vector3();
    this.clock = new THREE.Clock();

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(sceneData.theme.fogColor, 0.015);

    const width = container.clientWidth;
    const height = container.clientHeight;

    this.camera = new THREE.PerspectiveCamera(
      sceneData.camera.fov,
      width / height,
      0.1,
      1000
    );
    this.camera.position.set(
      sceneData.camera.startPosition.x,
      sceneData.camera.startPosition.y,
      sceneData.camera.startPosition.z
    );

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxDistance = 50;
    this.controls.minDistance = 2;

    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.4,
      0.5,
      0.8
    );
    this.composer.addPass(this.bloomPass);

    this.addLighting();
    this.createPanels();
    this.createParticles();
    this.createAmbientObjects();
    this.createConnections();
    this.createTextOverlays();

    if (options?.interactive !== false) {
      this.renderer.domElement.addEventListener("click", this.handleClick);
      this.renderer.domElement.addEventListener("mousemove", this.handleMouseMove);
      this.renderer.domElement.addEventListener("pointerdown", this.handleInteraction);
      this.renderer.domElement.addEventListener("wheel", this.handleInteraction);
    }

    window.addEventListener("resize", this.handleResize);

    this.animate();
  }

  private addLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.3);
    this.scene.add(ambient);

    const directional = new THREE.DirectionalLight(0xffffff, 0.5);
    directional.position.set(5, 10, 7);
    this.scene.add(directional);
  }

  private createPanels() {
    this.sceneData.sections.forEach((section) => {
      const group = new THREE.Group();

      const geometry = new THREE.PlaneGeometry(section.size.width, section.size.height);

      let opacity = 0.1;
      let wireframe = false;
      const color = new THREE.Color(section.glowColor);

      switch (section.panelStyle) {
        case "glass":
          opacity = 0.1;
          break;
        case "solid":
          opacity = 0.8;
          break;
        case "wireframe":
          wireframe = true;
          opacity = 0.6;
          break;
        case "holographic":
          opacity = 0.15;
          break;
        case "neon":
          opacity = 0.05;
          break;
      }

      const material = new THREE.MeshPhongMaterial({
        color,
        transparent: true,
        opacity,
        side: THREE.DoubleSide,
        wireframe,
      });

      const plane = new THREE.Mesh(geometry, material);
      plane.userData = { section };
      group.add(plane);
      this.panelMeshes.push(plane);

      const edges = new THREE.EdgesGeometry(geometry);
      const edgeOpacity = section.panelStyle === "neon" ? 1.0 : 0.8;
      const lineMat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: edgeOpacity,
      });
      const border = new THREE.LineSegments(edges, lineMat);
      group.add(border);

      const light = new THREE.PointLight(section.glowColor, 0.5, 3);
      light.position.set(0, 0, 0.5);
      group.add(light);

      group.position.set(section.position.x, section.position.y, section.position.z);
      group.rotation.set(section.rotation.x, section.rotation.y, section.rotation.z);

      this.scene.add(group);
      this.panels.push(group);
      this.panelOriginalY.push(section.position.y);
    });
  }

  private createTextOverlays() {
    this.sceneData.sections.forEach((section, index) => {
      const div = document.createElement("div");
      div.className = "scene-panel-text";
      div.innerHTML = `
        <h3 style="font-size:16px;font-weight:700;margin:0 0 4px;color:white;">${section.content.headline}</h3>
        <p style="font-size:11px;color:rgba(255,255,255,0.7);margin:0 0 6px;">${section.content.subheadline}</p>
        <p style="font-size:10px;color:rgba(255,255,255,0.5);margin:0 0 8px;line-height:1.4;">${section.content.body}</p>
        ${section.content.cta ? `<span style="font-size:10px;padding:4px 12px;border:1px solid rgba(255,255,255,0.3);border-radius:12px;color:white;display:inline-block;">${section.content.cta}</span>` : ""}
      `;
      div.style.cssText = `
        position: absolute;
        pointer-events: none;
        text-align: center;
        max-width: 200px;
        transform: translate(-50%, -50%);
        z-index: 1;
      `;
      this.container.appendChild(div);
      this.textOverlays.push(div);

      void index;
    });
  }

  private updateTextOverlays() {
    this.panels.forEach((group, index) => {
      const div = this.textOverlays[index];
      if (!div) return;

      const worldPos = new THREE.Vector3();
      group.getWorldPosition(worldPos);

      const screenPos = worldPos.clone().project(this.camera);
      const halfWidth = this.container.clientWidth / 2;
      const halfHeight = this.container.clientHeight / 2;

      const x = screenPos.x * halfWidth + halfWidth;
      const y = -(screenPos.y * halfHeight) + halfHeight;

      const distance = this.camera.position.distanceTo(worldPos);
      const scale = Math.max(0.5, Math.min(1.2, 8 / distance));

      if (screenPos.z > 1 || distance > 30) {
        div.style.display = "none";
      } else {
        div.style.display = "block";
        div.style.left = `${x}px`;
        div.style.top = `${y}px`;
        div.style.opacity = `${Math.max(0, Math.min(1, 1 - (distance - 5) / 20))}`;
        div.style.transform = `translate(-50%, -50%) scale(${scale})`;
      }
    });
  }

  private createParticles() {
    const { particles } = this.sceneData;
    if (!particles.enabled) return;

    const count = Math.min(particles.count, 3000);
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    this.particlePositions = positions;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      switch (particles.shape) {
        case "sphere": {
          const r = 15 + Math.random() * 10;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          positions[i3] = r * Math.sin(phi) * Math.cos(theta);
          positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
          positions[i3 + 2] = r * Math.cos(phi);
          break;
        }
        case "cube": {
          positions[i3] = (Math.random() - 0.5) * 30;
          positions[i3 + 1] = (Math.random() - 0.5) * 30;
          positions[i3 + 2] = (Math.random() - 0.5) * 30;
          break;
        }
        case "ring": {
          const angle = Math.random() * Math.PI * 2;
          const radius = 10 + Math.random() * 5;
          positions[i3] = Math.cos(angle) * radius;
          positions[i3 + 1] = (Math.random() - 0.5) * 3;
          positions[i3 + 2] = Math.sin(angle) * radius;
          break;
        }
        case "galaxy": {
          const arm = Math.floor(Math.random() * 3);
          const armAngle = (arm / 3) * Math.PI * 2;
          const dist = Math.random() * 15;
          const spread = dist * 0.3;
          const galaxyAngle = armAngle + dist * 0.3;
          positions[i3] = Math.cos(galaxyAngle) * dist + (Math.random() - 0.5) * spread;
          positions[i3 + 1] = (Math.random() - 0.5) * 2;
          positions[i3 + 2] = Math.sin(galaxyAngle) * dist + (Math.random() - 0.5) * spread;
          break;
        }
      }
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: this.sceneData.theme.particleColor,
      size: particles.size,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  private createAmbientObjects() {
    this.sceneData.ambientObjects.forEach((obj: AmbientObjectType) => {
      let geometry: THREE.BufferGeometry;

      switch (obj.type) {
        case "torus":
          geometry = new THREE.TorusGeometry(obj.size, obj.size * 0.3, 16, 32);
          break;
        case "sphere":
          geometry = new THREE.IcosahedronGeometry(obj.size, 1);
          break;
        case "cube":
          geometry = new THREE.BoxGeometry(obj.size, obj.size, obj.size);
          break;
        case "ring":
          geometry = new THREE.TorusGeometry(obj.size, obj.size * 0.05, 8, 64);
          break;
        case "pyramid":
          geometry = new THREE.ConeGeometry(obj.size, obj.size * 1.5, 4);
          break;
        default:
          geometry = new THREE.IcosahedronGeometry(obj.size, 1);
      }

      const material = new THREE.MeshBasicMaterial({
        color: obj.color,
        wireframe: obj.wireframe,
        transparent: true,
        opacity: 0.6,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(obj.position.x, obj.position.y, obj.position.z);
      mesh.userData = { rotationSpeed: obj.rotationSpeed };

      this.scene.add(mesh);
      this.ambientObjects.push(mesh);
    });
  }

  private createConnections() {
    this.sceneData.connections.forEach((conn) => {
      const fromSection = this.sceneData.sections.find((s) => s.id === conn.from);
      const toSection = this.sceneData.sections.find((s) => s.id === conn.to);
      if (!fromSection || !toSection) return;

      const start = new THREE.Vector3(fromSection.position.x, fromSection.position.y, fromSection.position.z);
      const end = new THREE.Vector3(toSection.position.x, toSection.position.y, toSection.position.z);
      const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
      mid.y += 1;

      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const points = curve.getPoints(50);
      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);

      const lineMaterial = new THREE.LineBasicMaterial({
        color: this.sceneData.theme.accentColor,
        transparent: true,
        opacity: 0.3,
      });

      const line = new THREE.Line(lineGeometry, lineMaterial);
      this.scene.add(line);

      const dotGeometry = new THREE.SphereGeometry(0.05, 8, 8);
      const dotMaterial = new THREE.MeshBasicMaterial({
        color: this.sceneData.theme.accentColor,
      });
      const dot = new THREE.Mesh(dotGeometry, dotMaterial);
      this.scene.add(dot);

      this.connectionDots.push({ mesh: dot, curve, t: 0 });
    });
  }

  private handleClick = (event: MouseEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.panelMeshes);

    if (intersects.length > 0) {
      const section = intersects[0].object.userData.section as SceneSection;
      if (this.onPanelClick) {
        this.onPanelClick(section);
      }

      const target = new THREE.Vector3(
        section.position.x,
        section.position.y,
        section.position.z + 4
      );

      gsap.to(this.camera.position, {
        x: target.x,
        y: target.y,
        z: target.z,
        duration: 1.2,
        ease: "power2.inOut",
        onUpdate: () => {
          this.controls.target.set(
            section.position.x,
            section.position.y,
            section.position.z
          );
        },
      });
    }

    this.lastInteraction = Date.now();
  };

  private handleMouseMove = (event: MouseEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouseWorld.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseWorld.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.lastInteraction = Date.now();
  };

  private handleInteraction = () => {
    this.lastInteraction = Date.now();
    this.controls.autoRotate = false;
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
  };

  private animate = () => {
    if (this.disposed) return;
    this.animationId = requestAnimationFrame(this.animate);

    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    this.controls.update();

    // Auto-rotate after 3s idle
    if (Date.now() - this.lastInteraction > 3000) {
      this.controls.autoRotate = true;
      this.controls.autoRotateSpeed = 0.5;
    }

    // Animate particles
    if (this.particles && this.particlePositions && this.particlesEnabled) {
      const speed = this.sceneData.particles.speed;
      const positions = this.particlePositions;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(elapsed + positions[i]) * speed * delta * 0.5;
        positions[i] += Math.cos(elapsed + positions[i + 2]) * speed * delta * 0.3;
      }
      this.particles.geometry.attributes.position.needsUpdate = true;
    }

    // Animate ambient objects
    this.ambientObjects.forEach((obj) => {
      const speed = obj.userData.rotationSpeed;
      obj.rotation.x += speed.x;
      obj.rotation.y += speed.y;
      obj.rotation.z += speed.z;
    });

    // Animate connection dots
    this.connectionDots.forEach((dot) => {
      dot.t = (dot.t + delta * 0.2) % 1;
      const point = dot.curve.getPoint(dot.t);
      dot.mesh.position.copy(point);
    });

    // Animate panels (subtle float)
    this.panels.forEach((panel, i) => {
      panel.position.y = this.panelOriginalY[i] + Math.sin(elapsed * 0.5 + i) * 0.1;
    });

    // Update text overlays
    this.updateTextOverlays();

    if (this.postProcessingEnabled) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  };

  setParticlesEnabled(enabled: boolean) {
    this.particlesEnabled = enabled;
    if (this.particles) {
      this.particles.visible = enabled;
    }
  }

  setPostProcessingEnabled(enabled: boolean) {
    this.postProcessingEnabled = enabled;
  }

  dispose() {
    this.disposed = true;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    this.renderer.domElement.removeEventListener("click", this.handleClick);
    this.renderer.domElement.removeEventListener("mousemove", this.handleMouseMove);
    this.renderer.domElement.removeEventListener("pointerdown", this.handleInteraction);
    this.renderer.domElement.removeEventListener("wheel", this.handleInteraction);
    window.removeEventListener("resize", this.handleResize);

    this.textOverlays.forEach((div) => div.remove());
    this.textOverlays = [];

    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        if (Array.isArray(object.material)) {
          object.material.forEach((m) => m.dispose());
        } else {
          object.material.dispose();
        }
      }
    });

    this.renderer.dispose();
    this.composer.dispose();
    this.controls.dispose();

    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
