import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface CooperativeScene3DProps {
  lowDataMode?: boolean;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const CooperativeScene3D: React.FC<CooperativeScene3DProps> = ({
  lowDataMode = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    if (lowDataMode) {
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 380;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b1120, 0.045);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 1.35, 6.2);
    camera.lookAt(0, 0.15, 0);

    // Procedural Studio Reflection Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.2);
    keyLight.position.set(4.5, 6.5, 4.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 20;
      const d = 3.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.45);
    rimLight.position.set(-4.5, 2.5, -4.5);
    scene.add(rimLight);

    // Track disposable geometries & materials
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // Materials with calibrated PBR roughness/metalness contrast
    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    });
    const cobaltSteelMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e40af,
      metalness: 0.85,
      roughness: 0.28,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
    });
    const anodizedSlateMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.55,
      roughness: 0.52,
    });
    const satinCeramicMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.1,
      roughness: 0.35,
    });
    const threadSilverMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.88,
      roughness: 0.22,
    });
    const nodePalette = [0x10b981, 0x38bdf8, 0xf59e0b, 0x60a5fa, 0x34d399, 0xfbbf24];
    const nodeMaterials = nodePalette.map(
      (hex) =>
        new THREE.MeshPhysicalMaterial({
          color: hex,
          metalness: 0.35,
          roughness: 0.22,
          clearcoat: 1.0,
          clearcoatRoughness: 0.1,
        })
    );
    materials.push(
      brushedGoldMat,
      cobaltSteelMat,
      anodizedSlateMat,
      satinCeramicMat,
      threadSilverMat,
      ...nodeMaterials
    );

    // Root Emblem Assembly
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Grounded Architectural Pedestal Base (Bottom-Center at y = -1.35)
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.y = -1.35;
    rootGroup.add(pedestalGroup);

    const baseDiscGeo = new THREE.CylinderGeometry(1.75, 1.95, 0.14, 48);
    geometries.push(baseDiscGeo);
    const baseDisc = new THREE.Mesh(baseDiscGeo, anodizedSlateMat);
    baseDisc.position.y = 0.07;
    baseDisc.receiveShadow = !isSoftwareGl;
    pedestalGroup.add(baseDisc);

    const inlayRingGeo = new THREE.TorusGeometry(1.62, 0.028, 16, 64);
    geometries.push(inlayRingGeo);
    const inlayRing = new THREE.Mesh(inlayRingGeo, brushedGoldMat);
    inlayRing.rotation.x = Math.PI / 2;
    inlayRing.position.y = 0.15;
    pedestalGroup.add(inlayRing);

    const innerCapGeo = new THREE.CylinderGeometry(1.22, 1.32, 0.08, 48);
    geometries.push(innerCapGeo);
    const innerCap = new THREE.Mesh(innerCapGeo, satinCeramicMat);
    innerCap.position.y = 0.16;
    innerCap.receiveShadow = !isSoftwareGl;
    pedestalGroup.add(innerCap);

    // Soft radial contact shadow plane below pedestal
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(64, 64, 8, 64, 64, 64);
      grad.addColorStop(0, 'rgba(2, 6, 23, 0.65)');
      grad.addColorStop(0.6, 'rgba(2, 6, 23, 0.22)');
      grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlaneGeo = new THREE.PlaneGeometry(4.8, 4.8);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    geometries.push(shadowPlaneGeo);
    materials.push(shadowPlaneMat);
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.34;
    rootGroup.add(shadowPlane);

    // 2. Sculpted Cooperative Hub Assembly (Floating gently above pedestal)
    const hubGroup = new THREE.Group();
    hubGroup.position.y = 0.25;
    rootGroup.add(hubGroup);

    // Central Woven Sutradhar Knot (Primary Silhouette)
    const knotGeo = new THREE.TorusKnotGeometry(0.62, 0.16, 128, 24, 2, 3);
    geometries.push(knotGeo);
    const knotMesh = new THREE.Mesh(knotGeo, brushedGoldMat);
    knotMesh.castShadow = !isSoftwareGl;
    hubGroup.add(knotMesh);

    // Outer Beveled Hexagonal Cooperative Ring (Secondary Read)
    const hexShape = new THREE.Shape();
    const outerR = 1.48;
    const innerR = 1.24;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.cos(a) * outerR;
      const y = Math.sin(a) * outerR;
      if (i === 0) hexShape.moveTo(x, y);
      else hexShape.lineTo(x, y);
    }
    hexShape.closePath();
    const hexHole = new THREE.Path();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.cos(a) * innerR;
      const y = Math.sin(a) * innerR;
      if (i === 0) hexHole.moveTo(x, y);
      else hexHole.lineTo(x, y);
    }
    hexHole.closePath();
    hexShape.holes.push(hexHole);

    const hexGeo = new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    hexGeo.center();
    geometries.push(hexGeo);
    const hexRing = new THREE.Mesh(hexGeo, cobaltSteelMat);
    hexRing.rotation.x = Math.PI * 0.16;
    hexRing.castShadow = !isSoftwareGl;
    hubGroup.add(hexRing);

    // 3. Tilted Orbital Ring + 6 Service Nodes Connected via Curved Threads (Accent Detail)
    const orbitalGroup = new THREE.Group();
    orbitalGroup.rotation.z = -0.22;
    orbitalGroup.rotation.x = 0.34;
    hubGroup.add(orbitalGroup);

    const orbitTrackGeo = new THREE.TorusGeometry(1.75, 0.018, 12, 96);
    geometries.push(orbitTrackGeo);
    const orbitTrack = new THREE.Mesh(orbitTrackGeo, threadSilverMat);
    orbitTrack.rotation.x = Math.PI / 2;
    orbitalGroup.add(orbitTrack);

    const nodeGeo = new THREE.OctahedronGeometry(0.14, 1);
    const collarGeo = new THREE.TorusGeometry(0.17, 0.02, 10, 24);
    geometries.push(nodeGeo, collarGeo);

    const satellites: THREE.Group[] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const nx = Math.cos(angle) * 1.75;
      const nz = Math.sin(angle) * 1.75;

      const nodeWrap = new THREE.Group();
      nodeWrap.position.set(nx, 0, nz);

      const pod = new THREE.Mesh(nodeGeo, nodeMaterials[i]);
      pod.castShadow = !isSoftwareGl;
      nodeWrap.add(pod);

      const collar = new THREE.Mesh(collarGeo, brushedGoldMat);
      collar.rotation.x = Math.PI / 2;
      nodeWrap.add(collar);

      orbitalGroup.add(nodeWrap);
      satellites.push(nodeWrap);

      // Thread connecting node to inner core
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(nx * 0.5, i % 2 === 0 ? 0.22 : -0.22, nz * 0.5),
        new THREE.Vector3(nx, 0, nz),
      ]);
      const threadGeo = new THREE.TubeGeometry(curve, 16, 0.014, 8, false);
      geometries.push(threadGeo);
      const threadMesh = new THREE.Mesh(threadGeo, threadSilverMat);
      orbitalGroup.add(threadMesh);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Event listeners
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const onPointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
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
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        knotMesh.rotation.y += delta * 0.42;
        knotMesh.rotation.x += delta * 0.18;
        hexRing.rotation.z -= delta * 0.2;
        orbitalGroup.rotation.y += delta * 0.32;
        hubGroup.position.y = 0.25 + Math.sin(elapsed * 1.4) * 0.08;

        for (let i = 0; i < satellites.length; i++) {
          satellites[i].rotation.y += delta * 0.9;
        }
      }

      // Smooth pointer parallax damping
      const targetRotY = pointerRef.current.x * 0.35;
      const targetRotX = pointerRef.current.y * 0.18;
      rootGroup.rotation.y = THREE.MathUtils.damp(
        rootGroup.rotation.y,
        targetRotY,
        4.5,
        delta
      );
      rootGroup.rotation.x = THREE.MathUtils.damp(
        rootGroup.rotation.x,
        targetRotX,
        4.5,
        delta
      );

      renderer.render(scene, camera);

      if (prefersReducedMotion) {
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [lowDataMode]);

  if (lowDataMode || webglUnavailable) {
    return (
      <div
        aria-label="Sutradhar cooperative emblem"
        className="w-full h-[280px] sm:h-[340px] rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-[#0f1c3f] to-slate-950 flex items-center justify-center p-6"
      >
        <div className="relative w-44 h-44 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-amber-400/40" />
          <div className="absolute inset-4 rounded-full border-2 border-blue-400/50 rotate-45" />
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg flex items-center justify-center text-slate-950 font-bold text-2xl">
            S
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[300px] sm:h-[360px] lg:h-[400px] select-none">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
    </div>
  );
};
