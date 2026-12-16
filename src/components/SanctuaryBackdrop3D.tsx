import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ScreenType } from '../types';

interface SanctuaryBackdrop3DProps {
  screen: ScreenType;
}

interface BackdropPalette {
  bg: number;
  primary: number;
  secondary: number;
  grid: number;
}

function getScreenPalette(screen: ScreenType): BackdropPalette {
  if (screen === 'upgrades' || screen === 'nodes') {
    return { bg: 0x070a18, primary: 0xf97316, secondary: 0x22d3ee, grid: 0xf59e0b };
  }
  if (screen === 'asc' || screen === 'samantha' || screen === 'john' || screen === 'silas' || screen === 'overlord' || screen === 'phantasm' || screen === 'nemesis') {
    return { bg: 0x08071a, primary: 0xc084fc, secondary: 0xfbbf24, grid: 0xa855f7 };
  }
  if (screen === 'market' || screen === 'shop' || screen === 'treasury') {
    return { bg: 0x051018, primary: 0x10b981, secondary: 0xfbbf24, grid: 0x34d399 };
  }
  if (screen === 'victory') {
    return { bg: 0x0c0916, primary: 0xfde047, secondary: 0x38bdf8, grid: 0xfbbf24 };
  }
  return { bg: 0x050816, primary: 0xfbbf24, secondary: 0x22d3ee, grid: 0x38bdf8 };
}

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /swiftshader|llvmpipe|softpipe|mesa|software|microsoft basic render/i.test(renderer);
  } catch {
    return false;
  }
}

const _dummy = new THREE.Object3D();
const _targetPrimary = new THREE.Color();
const _targetSecondary = new THREE.Color();
const _targetGrid = new THREE.Color();
const _targetBg = new THREE.Color();

export const SanctuaryBackdrop3D: React.FC<SanctuaryBackdrop3DProps> = ({ screen }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const screenRef = useRef<ScreenType>(screen);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!probeGl) return;
      isSoftwareGl = detectSoftwareWebGL(probeGl);
    } catch {
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialPalette = getScreenPalette(screenRef.current);
    const fog = new THREE.FogExp2(initialPalette.bg, 0.048);
    scene.fog = fog;
    scene.background = new THREE.Color(initialPalette.bg);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.7;
    pmrem.dispose();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 80);
    camera.position.set(0, 1.35, 9.8);
    camera.lookAt(0, 0.4, -4);

    // Three-point ambient + atmospheric accent lighting
    const hemi = new THREE.HemisphereLight(0x99d6ff, 0x0c0820, 0.85);
    scene.add(hemi);

    const primaryLight = new THREE.PointLight(initialPalette.primary, 9, 26);
    primaryLight.position.set(-4.5, 3.2, 2.5);
    scene.add(primaryLight);

    const secondaryLight = new THREE.PointLight(initialPalette.secondary, 8, 26);
    secondaryLight.position.set(4.5, 2.4, 2.0);
    scene.add(secondaryLight);

    // 1. Custom GLSL Flowing Celestial Aurora Backdrop Plane
    const auroraMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(initialPalette.primary) },
        uColorB: { value: new THREE.Color(initialPalette.secondary) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying vec2 vUv;

        void main() {
          vec2 uv = vUv;
          float wave1 = sin(uv.x * 5.2 + uTime * 0.45) * 0.14 + cos(uv.x * 2.8 - uTime * 0.3) * 0.09;
          float wave2 = cos(uv.x * 4.1 - uTime * 0.38) * 0.16 + sin(uv.x * 6.5 + uTime * 0.25) * 0.06;
          float band1 = exp(-pow((uv.y - (0.56 + wave1)) * 5.2, 2.0));
          float band2 = exp(-pow((uv.y - (0.42 + wave2)) * 6.0, 2.0));
          float radial = 1.0 - smoothstep(0.1, 0.85, distance(uv, vec2(0.5, 0.52)));
          vec3 col = uColorA * band1 * 0.42 + uColorB * band2 * 0.38 + mix(uColorA, uColorB, 0.5) * radial * 0.16;
          float alpha = clamp((band1 * 0.48 + band2 * 0.42 + radial * 0.2), 0.0, 0.72);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const auroraPlane = new THREE.Mesh(new THREE.PlaneGeometry(34, 16), auroraMat);
    auroraPlane.position.set(0, 2.2, -13.5);
    scene.add(auroraPlane);

    // 2. Custom GLSL Cyber-Cathedral Infinite Energy Floor Grid
    const floorMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uGridColor: { value: new THREE.Color(initialPalette.grid) },
        uAccentColor: { value: new THREE.Color(initialPalette.primary) },
      },
      vertexShader: `
        varying vec2 vWorldXZ;
        varying float vDist;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldXZ = worldPos.xz;
          vDist = length(worldPos.xz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uGridColor;
        uniform vec3 uAccentColor;
        varying vec2 vWorldXZ;
        varying float vDist;

        void main() {
          vec2 coord = vWorldXZ * 0.65;
          coord.y += uTime * 0.28;
          vec2 grid = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
          float line = 1.0 - min(min(grid.x, grid.y), 1.0);

          float ringWave = sin(vDist * 1.4 - uTime * 1.6) * 0.5 + 0.5;
          float pulse = smoothstep(0.82, 0.99, ringWave);
          float fade = exp(-vDist * 0.095);

          vec3 col = mix(uGridColor, uAccentColor, pulse * 0.75);
          float alpha = (line * 0.34 + pulse * 0.14) * fade;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, -3.2, -6);
    scene.add(floorMesh);

    // 3. Distant Monumental 3D Omega Halo & Vaulted Arches
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf5c84c,
      metalness: 0.92,
      roughness: 0.22,
      emissive: 0x3b2600,
      emissiveIntensity: 0.25,
    });
    const ringGlowMat = new THREE.MeshStandardMaterial({
      color: initialPalette.secondary,
      emissive: initialPalette.secondary,
      emissiveIntensity: 1.15,
      metalness: 0.75,
      roughness: 0.2,
    });

    const monumentGroup = new THREE.Group();
    monumentGroup.position.set(0, 0.9, -7.2);
    scene.add(monumentGroup);

    const outerHalo = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.05, 12, 64), goldMat);
    const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.035, 10, 56), ringGlowMat);
    const coreDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), goldMat);
    monumentGroup.add(outerHalo, innerHalo, coreDiamond);

    // Flanking architectural gothic monolith ribs
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x101730,
      metalness: 0.68,
      roughness: 0.34,
    });
    const pillarGeo = new THREE.BoxGeometry(0.42, 9.5, 0.42);
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const depthIdx = Math.floor(i / 2);
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(side * (6.4 + depthIdx * 1.1), 1.4, -4.0 - depthIdx * 3.8);
      scene.add(pillar);
    }

    // 4. Instanced 3D Ascending Sacred Light Crystals (zero GC)
    const CRYSTAL_COUNT = isSoftwareGl ? 24 : 52;
    const crystalGeo = new THREE.OctahedronGeometry(0.085, 0);
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: initialPalette.primary,
      emissiveIntensity: 0.9,
      metalness: 0.85,
      roughness: 0.16,
    });
    const crystalMesh = new THREE.InstancedMesh(crystalGeo, crystalMat, CRYSTAL_COUNT);
    crystalMesh.frustumCulled = false;

    const crystals = Array.from({ length: CRYSTAL_COUNT }, (_, i) => ({
      x: ((i * 7.13) % 16) - 8,
      yBase: ((i * 3.77) % 10) - 4,
      z: -2 - ((i * 4.31) % 11),
      speed: 0.18 + (i % 5) * 0.07,
      spin: (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 4) * 0.25),
      scale: 0.6 + (i % 4) * 0.25,
    }));
    const cColor = new THREE.Color();
    for (let i = 0; i < CRYSTAL_COUNT; i++) {
      cColor.setHex(i % 2 === 0 ? 0xfbbf24 : 0x38bdf8);
      crystalMesh.setColorAt(i, cColor);
    }
    if (crystalMesh.instanceColor) crystalMesh.instanceColor.needsUpdate = true;
    scene.add(crystalMesh);

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let contextLost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored, false);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    const gl = renderer.getContext();
    let timerId = 0;
    let rafId = 0;
    let disposed = false;

    function afterDraw(next: () => void) {
      if (disposed) return;
      if (isSoftwareGl && typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          const poll = () => {
            if (disposed) {
              gl.deleteSync(sync);
              return;
            }
            const status = gl.clientWaitSync(sync, 0, 0);
            if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
              gl.deleteSync(sync);
              timerId = window.setTimeout(next, 90);
            } else {
              timerId = window.setTimeout(poll, 16);
            }
          };
          timerId = window.setTimeout(poll, 16);
          return;
        }
      }
      if (isSoftwareGl) {
        timerId = window.setTimeout(next, 100);
      } else {
        rafId = window.requestAnimationFrame(next);
      }
    }

    let lastTime = performance.now();
    let elapsed = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (document.hidden || contextLost) {
        timerId = window.setTimeout(tick, 300);
        return;
      }

      elapsed += dt;
      const pal = getScreenPalette(screenRef.current);
      _targetPrimary.setHex(pal.primary);
      _targetSecondary.setHex(pal.secondary);
      _targetGrid.setHex(pal.grid);
      _targetBg.setHex(pal.bg);

      const lerpAlpha = Math.min(1, dt * 2.4);
      auroraMat.uniforms.uTime.value = elapsed;
      auroraMat.uniforms.uColorA.value.lerp(_targetPrimary, lerpAlpha);
      auroraMat.uniforms.uColorB.value.lerp(_targetSecondary, lerpAlpha);

      floorMat.uniforms.uTime.value = elapsed;
      floorMat.uniforms.uGridColor.value.lerp(_targetGrid, lerpAlpha);
      floorMat.uniforms.uAccentColor.value.lerp(_targetPrimary, lerpAlpha);

      primaryLight.color.lerp(_targetPrimary, lerpAlpha);
      secondaryLight.color.lerp(_targetSecondary, lerpAlpha);
      ringGlowMat.color.lerp(_targetSecondary, lerpAlpha);
      ringGlowMat.emissive.lerp(_targetSecondary, lerpAlpha);
      crystalMat.emissive.lerp(_targetPrimary, lerpAlpha);
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_targetBg, lerpAlpha);
      }
      fog.color.lerp(_targetBg, lerpAlpha);

      outerHalo.rotation.z += dt * 0.14;
      outerHalo.rotation.x = Math.sin(elapsed * 0.3) * 0.25;
      innerHalo.rotation.y -= dt * 0.28;
      innerHalo.rotation.x += dt * 0.16;
      coreDiamond.rotation.y += dt * 0.42;
      coreDiamond.rotation.x = Math.cos(elapsed * 0.5) * 0.3;
      monumentGroup.position.y = 0.9 + Math.sin(elapsed * 0.65) * 0.18;

      for (let i = 0; i < CRYSTAL_COUNT; i++) {
        const c = crystals[i];
        const yWrapped = ((c.yBase + elapsed * c.speed + 4.5) % 10.5) - 4.0;
        _dummy.position.set(c.x + Math.sin(elapsed * 0.4 + i) * 0.22, yWrapped, c.z);
        _dummy.rotation.set(elapsed * c.spin, elapsed * c.spin * 0.7, 0);
        _dummy.scale.setScalar(c.scale);
        _dummy.updateMatrix();
        crystalMesh.setMatrixAt(i, _dummy.matrix);
      }
      crystalMesh.instanceMatrix.needsUpdate = true;

      const targetCamX = pointerRef.current.x * 0.85 + Math.sin(elapsed * 0.22) * 0.25;
      const targetCamY = 1.35 - pointerRef.current.y * 0.42 + Math.cos(elapsed * 0.18) * 0.14;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.2, dt);
      camera.lookAt(0, 0.35, -5.5);

      renderer.render(scene, camera);
      afterDraw(tick);
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('pointermove', handlePointerMove);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });

      crystalGeo.dispose();
      crystalMat.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 w-full h-full overflow-hidden"
    />
  );
};
