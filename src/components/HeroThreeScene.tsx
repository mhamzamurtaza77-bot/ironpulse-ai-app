import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function createKnurlTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#888888";
    ctx.fillRect(0, 0, size, size);
    const step = 8;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const even = ((x / step + y / step) & 1) === 0;
        ctx.fillStyle = even ? "#b5b5b5" : "#565656";
        ctx.beginPath();
        ctx.moveTo(x + step * 0.5, y);
        ctx.lineTo(x + step, y + step * 0.5);
        ctx.lineTo(x + step * 0.5, y + step);
        ctx.lineTo(x, y + step * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 3);
  return tex;
}

function createOctagonPlateGeometry(
  outerRadius: number,
  depth: number,
  bevelSize: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const sides = 8;
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(angle) * outerRadius;
    const y = Math.sin(angle) * outerRadius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export function HeroThreeScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement("canvas");
        const gl = probe.getContext("webgl2") || probe.getContext("webgl");
        if (!gl) return true;
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || "");
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 228;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "pan-y";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 0.25, 5.2);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // 3-point studio lighting + Volt Lime & Solar Flame Orange rim lights
    const hemiLight = new THREE.HemisphereLight(0xcbd5e1, 0x121316, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.8);
    keyLight.position.set(3.5, 4.5, 4.0);
    scene.add(keyLight);

    const limeRimLight = new THREE.PointLight(0xc8ff00, 6.5, 14, 1.6);
    limeRimLight.position.set(-2.6, 1.5, 2.2);
    scene.add(limeRimLight);

    const orangeRimLight = new THREE.PointLight(0xff6b00, 4.5, 14, 1.6);
    orangeRimLight.position.set(2.8, -1.4, -1.8);
    scene.add(orangeRimLight);

    // Master interactive rig
    const heroRig = new THREE.Group();
    heroRig.position.set(0, 0.24, 0);
    scene.add(heroRig);

    // Materials
    const knurlTex = createKnurlTexture();
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0xd4dae3,
      metalness: 0.92,
      roughness: 0.24,
      roughnessMap: knurlTex,
      bumpMap: knurlTex,
      bumpScale: 0.018,
    });

    const chromeCollarMat = new THREE.MeshStandardMaterial({
      color: 0xe6ebf2,
      metalness: 0.96,
      roughness: 0.14,
    });

    const obsidianPlateMat = new THREE.MeshStandardMaterial({
      color: 0x1b1f27,
      metalness: 0.35,
      roughness: 0.54,
    });

    const graphitePlateMat = new THREE.MeshStandardMaterial({
      color: 0x262b35,
      metalness: 0.62,
      roughness: 0.34,
    });

    const voltLimeGlowMat = new THREE.MeshStandardMaterial({
      color: 0xc8ff00,
      emissive: 0xc8ff00,
      emissiveIntensity: 1.25,
      metalness: 0.3,
      roughness: 0.2,
    });

    const solarOrangeMat = new THREE.MeshStandardMaterial({
      color: 0xff6b00,
      emissive: 0xff6b00,
      emissiveIntensity: 0.9,
      metalness: 0.35,
      roughness: 0.25,
    });

    // 1. Multi-part Luxury Dumbbell Group
    const dumbbellGroup = new THREE.Group();
    dumbbellGroup.rotation.set(0.24, -0.45, 0.22);
    heroRig.add(dumbbellGroup);

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [
      titaniumMat,
      chromeCollarMat,
      obsidianPlateMat,
      graphitePlateMat,
      voltLimeGlowMat,
      solarOrangeMat,
    ];

    // Knurled center shaft
    const shaftGeo = new THREE.CylinderGeometry(0.115, 0.115, 1.56, 28);
    shaftGeo.rotateZ(Math.PI / 2);
    geometriesToDispose.push(shaftGeo);
    const shaftMesh = new THREE.Mesh(shaftGeo, titaniumMat);
    dumbbellGroup.add(shaftMesh);

    // Ergonomic flared collars + weight plate assemblies on both sides
    const collarGeo = new THREE.CylinderGeometry(0.165, 0.125, 0.14, 24);
    collarGeo.rotateZ(Math.PI / 2);
    const accentRingGeo = new THREE.TorusGeometry(0.42, 0.018, 12, 32);
    accentRingGeo.rotateY(Math.PI / 2);
    const innerPlateGeo = createOctagonPlateGeometry(0.62, 0.18, 0.035);
    innerPlateGeo.rotateY(Math.PI / 2);
    const outerPlateGeo = createOctagonPlateGeometry(0.52, 0.15, 0.03);
    outerPlateGeo.rotateY(Math.PI / 2);
    const endCapGeo = new THREE.CylinderGeometry(0.22, 0.24, 0.08, 24);
    endCapGeo.rotateZ(Math.PI / 2);
    const hexBoltGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.04, 6);
    hexBoltGeo.rotateZ(Math.PI / 2);

    geometriesToDispose.push(
      collarGeo,
      accentRingGeo,
      innerPlateGeo,
      outerPlateGeo,
      endCapGeo,
      hexBoltGeo
    );

    [-1, 1].forEach((side) => {
      const collar = new THREE.Mesh(collarGeo, chromeCollarMat);
      collar.position.x = side * 0.68;
      if (side < 0) collar.rotation.y = Math.PI;
      dumbbellGroup.add(collar);

      const innerPlate = new THREE.Mesh(innerPlateGeo, obsidianPlateMat);
      innerPlate.position.x = side * 0.87;
      dumbbellGroup.add(innerPlate);

      const limeRing = new THREE.Mesh(accentRingGeo, voltLimeGlowMat);
      limeRing.position.x = side * 0.99;
      dumbbellGroup.add(limeRing);

      const outerPlate = new THREE.Mesh(outerPlateGeo, graphitePlateMat);
      outerPlate.position.x = side * 1.1;
      dumbbellGroup.add(outerPlate);

      const endCap = new THREE.Mesh(endCapGeo, chromeCollarMat);
      endCap.position.x = side * 1.21;
      dumbbellGroup.add(endCap);

      const bolt = new THREE.Mesh(hexBoltGeo, voltLimeGlowMat);
      bolt.position.x = side * 1.25;
      dumbbellGroup.add(bolt);
    });

    // 2. Electric Volt Lime Biometric Orbital Ring Group
    const ringGroup = new THREE.Group();
    ringGroup.rotation.set(0.45, 0.2, -0.18);
    heroRig.add(ringGroup);

    const mainTorusGeo = new THREE.TorusGeometry(1.62, 0.022, 16, 96);
    geometriesToDispose.push(mainTorusGeo);
    const mainTorus = new THREE.Mesh(mainTorusGeo, voltLimeGlowMat);
    ringGroup.add(mainTorus);

    const innerArcGeo = new THREE.TorusGeometry(
      1.44,
      0.014,
      12,
      64,
      Math.PI * 1.15
    );
    geometriesToDispose.push(innerArcGeo);
    const innerArc = new THREE.Mesh(innerArcGeo, solarOrangeMat);
    innerArc.rotation.z = 0.6;
    ringGroup.add(innerArc);

    // Instanced biometric tick markers around the ring
    const tickGeo = new THREE.BoxGeometry(0.035, 0.09, 0.035);
    geometriesToDispose.push(tickGeo);
    const tickCount = 24;
    const tickInstanced = new THREE.InstancedMesh(
      tickGeo,
      voltLimeGlowMat,
      tickCount
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tickCount; i++) {
      const theta = (i / tickCount) * Math.PI * 2;
      const r = 1.62;
      dummy.position.set(Math.cos(theta) * r, Math.sin(theta) * r, 0);
      dummy.rotation.set(0, 0, theta + Math.PI / 2);
      const s = i % 3 === 0 ? 1.35 : 0.75;
      dummy.scale.set(1, s, 1);
      dummy.updateMatrix();
      tickInstanced.setMatrixAt(i, dummy.matrix);
    }
    tickInstanced.instanceMatrix.needsUpdate = true;
    tickInstanced.computeBoundingSphere();
    ringGroup.add(tickInstanced);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer drag rotation state (smooth exponential damping)
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetDragY = 0;
    let targetDragX = 0;
    let currentDragY = 0;
    let currentDragX = 0;

    const canvasEl = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetDragY += dx * 0.009;
      targetDragX = THREE.MathUtils.clamp(
        targetDragX + dy * 0.006,
        -0.55,
        0.55
      );
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    canvasEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 228;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation loop with software WebGL pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === "function") {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!isDragging) {
        targetDragX = THREE.MathUtils.damp(targetDragX, 0, 2.2, delta);
      }
      currentDragX = THREE.MathUtils.damp(currentDragX, targetDragX, 7, delta);
      currentDragY = THREE.MathUtils.damp(currentDragY, targetDragY, 7, delta);

      // Float & slowly rotate dumbbell + geometric biometric ring
      dumbbellGroup.position.y = Math.sin(elapsed * 1.45) * 0.075;
      dumbbellGroup.rotation.y = -0.45 + elapsed * 0.38 + currentDragY;
      dumbbellGroup.rotation.x = 0.24 + Math.sin(elapsed * 0.8) * 0.06 + currentDragX;

      ringGroup.rotation.z = elapsed * 0.28;
      ringGroup.rotation.y = 0.2 + currentDragY * 0.55;
      ringGroup.rotation.x = 0.45 + currentDragX * 0.55;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      canvasEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);

      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      knurlTex.dispose();
      envRT.dispose();
      renderer.dispose();

      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D IronPulse biometric dumbbell showcase"
      className="h-full w-full cursor-grab active:cursor-grabbing"
    />
  );
}
