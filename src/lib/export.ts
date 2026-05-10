import { SceneJSON } from "./types";

export function exportToHTML(sceneJSON: SceneJSON) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${sceneJSON.title} — Built with SketchSite</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: ${sceneJSON.theme.backgroundColor}; overflow: hidden; font-family: 'Inter', system-ui, sans-serif; }
    canvas { display: block; }
    .scene-panel-text {
      position: absolute;
      pointer-events: none;
      text-align: center;
      max-width: 200px;
      transform: translate(-50%, -50%);
      z-index: 1;
    }
    .badge {
      position: fixed;
      bottom: 16px;
      right: 16px;
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: 8px;
      padding: 6px 12px;
      color: rgba(255,255,255,0.5);
      font-size: 11px;
      text-decoration: none;
      z-index: 10;
      backdrop-filter: blur(8px);
      transition: opacity 0.2s;
    }
    .badge:hover { opacity: 0.8; }
  </style>
</head>
<body>
  <div id="container" style="width:100vw;height:100vh;position:relative;"></div>
  <a href="https://sketchsite.app" target="_blank" class="badge">Built with SketchSite</a>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>
  <script>
    const SCENE = ${JSON.stringify(sceneJSON).replace(/<\//g, '<\/')};

    (function() {
      const container = document.getElementById('container');
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(SCENE.theme.fogColor, 0.015);

      const camera = new THREE.PerspectiveCamera(
        SCENE.camera.fov,
        window.innerWidth / window.innerHeight,
        0.1, 1000
      );
      camera.position.set(
        SCENE.camera.startPosition.x,
        SCENE.camera.startPosition.y,
        SCENE.camera.startPosition.z
      );

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
      container.appendChild(renderer.domElement);

      const ambient = new THREE.AmbientLight(0xffffff, 0.3);
      scene.add(ambient);
      const directional = new THREE.DirectionalLight(0xffffff, 0.5);
      directional.position.set(5, 10, 7);
      scene.add(directional);

      const panelMeshes = [];
      const panels = [];
      const panelOriginalY = [];
      const textOverlays = [];

      SCENE.sections.forEach(function(section) {
        const group = new THREE.Group();
        const geometry = new THREE.PlaneGeometry(section.size.width, section.size.height);
        let opacity = section.panelStyle === 'glass' ? 0.1 : section.panelStyle === 'neon' ? 0.05 : section.panelStyle === 'solid' ? 0.8 : 0.15;
        const wireframe = section.panelStyle === 'wireframe';
        const material = new THREE.MeshPhongMaterial({
          color: new THREE.Color(section.glowColor),
          transparent: true, opacity: opacity,
          side: THREE.DoubleSide, wireframe: wireframe
        });
        const plane = new THREE.Mesh(geometry, material);
        plane.userData = { section: section };
        group.add(plane);
        panelMeshes.push(plane);

        const edges = new THREE.EdgesGeometry(geometry);
        const lineMat = new THREE.LineBasicMaterial({
          color: new THREE.Color(section.glowColor),
          transparent: true, opacity: 0.8
        });
        group.add(new THREE.LineSegments(edges, lineMat));

        const light = new THREE.PointLight(section.glowColor, 0.5, 3);
        light.position.set(0, 0, 0.5);
        group.add(light);

        group.position.set(section.position.x, section.position.y, section.position.z);
        group.rotation.set(section.rotation.x, section.rotation.y, section.rotation.z);
        scene.add(group);
        panels.push(group);
        panelOriginalY.push(section.position.y);

        const div = document.createElement('div');
        div.className = 'scene-panel-text';
        div.innerHTML = '<h3 style="font-size:16px;font-weight:700;margin:0 0 4px;color:white;">' + section.content.headline + '</h3>'
          + '<p style="font-size:11px;color:rgba(255,255,255,0.7);margin:0 0 6px;">' + section.content.subheadline + '</p>'
          + '<p style="font-size:10px;color:rgba(255,255,255,0.5);margin:0 0 8px;line-height:1.4;">' + section.content.body + '</p>'
          + (section.content.cta ? '<span style="font-size:10px;padding:4px 12px;border:1px solid rgba(255,255,255,0.3);border-radius:12px;color:white;display:inline-block;">' + section.content.cta + '</span>' : '');
        container.appendChild(div);
        textOverlays.push(div);
      });

      // Particles
      if (SCENE.particles.enabled) {
        const count = Math.min(SCENE.particles.count, 3000);
        const pGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          if (SCENE.particles.shape === 'galaxy') {
            const arm = Math.floor(Math.random() * 3);
            const armAngle = (arm / 3) * Math.PI * 2;
            const dist = Math.random() * 15;
            const spread = dist * 0.3;
            const angle = armAngle + dist * 0.3;
            positions[i3] = Math.cos(angle) * dist + (Math.random() - 0.5) * spread;
            positions[i3 + 1] = (Math.random() - 0.5) * 2;
            positions[i3 + 2] = Math.sin(angle) * dist + (Math.random() - 0.5) * spread;
          } else {
            positions[i3] = (Math.random() - 0.5) * 30;
            positions[i3 + 1] = (Math.random() - 0.5) * 30;
            positions[i3 + 2] = (Math.random() - 0.5) * 30;
          }
        }
        pGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const pMaterial = new THREE.PointsMaterial({
          color: SCENE.theme.particleColor,
          size: SCENE.particles.size,
          transparent: true, opacity: 0.8, sizeAttenuation: true
        });
        const particles = new THREE.Points(pGeometry, pMaterial);
        scene.add(particles);
      }

      // Ambient objects
      SCENE.ambientObjects.forEach(function(obj) {
        let geo;
        if (obj.type === 'torus') geo = new THREE.TorusGeometry(obj.size, obj.size * 0.3, 16, 32);
        else if (obj.type === 'sphere') geo = new THREE.IcosahedronGeometry(obj.size, 1);
        else if (obj.type === 'cube') geo = new THREE.BoxGeometry(obj.size, obj.size, obj.size);
        else if (obj.type === 'ring') geo = new THREE.TorusGeometry(obj.size, obj.size * 0.05, 8, 64);
        else geo = new THREE.ConeGeometry(obj.size, obj.size * 1.5, 4);
        const mat = new THREE.MeshBasicMaterial({ color: obj.color, wireframe: obj.wireframe, transparent: true, opacity: 0.6 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(obj.position.x, obj.position.y, obj.position.z);
        mesh.userData.rotationSpeed = obj.rotationSpeed;
        scene.add(mesh);
      });

      // Connections
      const connectionDots = [];
      SCENE.connections.forEach(function(conn) {
        const fromS = SCENE.sections.find(function(s) { return s.id === conn.from; });
        const toS = SCENE.sections.find(function(s) { return s.id === conn.to; });
        if (!fromS || !toS) return;
        const start = new THREE.Vector3(fromS.position.x, fromS.position.y, fromS.position.z);
        const end = new THREE.Vector3(toS.position.x, toS.position.y, toS.position.z);
        const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
        mid.y += 1;
        const curve = new THREE.CatmullRomCurve3([start, mid, end]);
        const points = curve.getPoints(50);
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        const lineMat = new THREE.LineBasicMaterial({ color: SCENE.theme.accentColor, transparent: true, opacity: 0.3 });
        scene.add(new THREE.Line(lineGeo, lineMat));
        const dotGeo = new THREE.SphereGeometry(0.05, 8, 8);
        const dotMat = new THREE.MeshBasicMaterial({ color: SCENE.theme.accentColor });
        const dot = new THREE.Mesh(dotGeo, dotMat);
        scene.add(dot);
        connectionDots.push({ mesh: dot, curve: curve, t: 0 });
      });

      // Controls (simple orbit)
      let isDragging = false;
      let prevX = 0, prevY = 0;
      let rotX = 0, rotY = 0;
      renderer.domElement.addEventListener('mousedown', function(e) { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
      renderer.domElement.addEventListener('mousemove', function(e) {
        if (!isDragging) return;
        rotY += (e.clientX - prevX) * 0.005;
        rotX += (e.clientY - prevY) * 0.005;
        rotX = Math.max(-Math.PI/3, Math.min(Math.PI/3, rotX));
        prevX = e.clientX; prevY = e.clientY;
      });
      renderer.domElement.addEventListener('mouseup', function() { isDragging = false; });
      renderer.domElement.addEventListener('wheel', function(e) {
        camera.position.z += e.deltaY * 0.01;
        camera.position.z = Math.max(3, Math.min(30, camera.position.z));
      });

      // Click to navigate
      const raycaster = new THREE.Raycaster();
      const mouse = new THREE.Vector2();
      renderer.domElement.addEventListener('click', function(e) {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(panelMeshes);
        if (intersects.length > 0) {
          const s = intersects[0].object.userData.section;
          gsap.to(camera.position, {
            x: s.position.x, y: s.position.y, z: s.position.z + 4,
            duration: 1.2, ease: "power2.inOut"
          });
        }
      });

      window.addEventListener('resize', function() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      const clock = new THREE.Clock();
      function animate() {
        requestAnimationFrame(animate);
        const delta = clock.getDelta();
        const elapsed = clock.getElapsedTime();

        // Auto orbit
        if (!isDragging) {
          rotY += 0.001;
        }
        const dist = camera.position.z;
        camera.position.x = SCENE.camera.startPosition.x + Math.sin(rotY) * dist;
        camera.position.y = SCENE.camera.startPosition.y + Math.sin(rotX) * 3;
        camera.lookAt(0, 0, -3);

        // Animate ambient objects
        scene.traverse(function(obj) {
          if (obj.userData && obj.userData.rotationSpeed) {
            obj.rotation.x += obj.userData.rotationSpeed.x;
            obj.rotation.y += obj.userData.rotationSpeed.y;
            obj.rotation.z += obj.userData.rotationSpeed.z;
          }
        });

        // Connection dots
        connectionDots.forEach(function(d) {
          d.t = (d.t + delta * 0.2) % 1;
          var p = d.curve.getPoint(d.t);
          d.mesh.position.copy(p);
        });

        // Animate panels
        panels.forEach(function(panel, i) {
          panel.position.y = panelOriginalY[i] + Math.sin(elapsed * 0.5 + i) * 0.1;
        });

        // Update text overlays
        panels.forEach(function(group, index) {
          var div = textOverlays[index];
          if (!div) return;
          var worldPos = new THREE.Vector3();
          group.getWorldPosition(worldPos);
          var screenPos = worldPos.clone().project(camera);
          var x = screenPos.x * window.innerWidth / 2 + window.innerWidth / 2;
          var y = -(screenPos.y * window.innerHeight / 2) + window.innerHeight / 2;
          var distance = camera.position.distanceTo(worldPos);
          var scale = Math.max(0.5, Math.min(1.2, 8 / distance));
          if (screenPos.z > 1 || distance > 30) {
            div.style.display = 'none';
          } else {
            div.style.display = 'block';
            div.style.left = x + 'px';
            div.style.top = y + 'px';
            div.style.opacity = Math.max(0, Math.min(1, 1 - (distance - 5) / 20));
            div.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
          }
        });

        renderer.render(scene, camera);
      }
      animate();
    })();
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${sceneJSON.title.replace(/\s+/g, "-").toLowerCase()}.html`;
  a.click();
  URL.revokeObjectURL(url);
}
