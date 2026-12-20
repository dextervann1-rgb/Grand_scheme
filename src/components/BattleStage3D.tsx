import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BoardLaneId, BoardLaneOwner, ElementWeakpoint, TacticalStance } from '../types';

export type StageTheme = 'gold' | 'cyan' | 'violet' | 'crimson' | 'orange';

interface BattleStage3DProps {
  theme: StageTheme;
  isPhase2: boolean;
  isFever: boolean;
  combo?: number;
  stance?: TacticalStance;
  isExecutionReady?: boolean;
  isStaggered: boolean;
  isBossCharging?: boolean;
  hasHeroAegis?: boolean;
  hasBossShield?: boolean;
  shieldBreakPulseId?: number;
  hasBonusAction?: boolean;
  tagPulseId?: number;
  launchPulseId?: number;
  launchTag?: ElementWeakpoint | 'ULTIMATE';
  impactPulseId: number;
  enemyStrikeId: number;
  reactionPulseId?: number;
  executionPulseId?: number;
  boardLanes?: [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner];
  activeLaneIndex?: BoardLaneId;
  bossTargetLane?: BoardLaneId;
  boardPulseId?: number;
  reactiveTrapActive?: boolean;
  reactiveClashPulseId?: number;
  weakpoint: ElementWeakpoint;
  pointerX?: number;
  pointerY?: number;
}

const THEME_HEX: Record<StageTheme, number> = {
  gold: 0xfbbf24,
  cyan: 0x22d3ee,
  violet: 0xc084fc,
  crimson: 0xf43f5e,
  orange: 0xfb923c,
};

const WEAKPOINT_HEX: Record<ElementWeakpoint, number> = {
  SHATTER: 0xfbbf24,
  SONIC: 0x38bdf8,
  THUNDER: 0x22d3ee,
  FIRE: 0xf97316,
  PIERCE: 0xe879f9,
};

const STANCE_HEX: Record<TacticalStance, number> = {
  ASSAULT: 0xf43f5e,
  AEGIS: 0x22d3ee,
  OVERCLOCK: 0xe879f9,
};

// Reusable scratch objects (zero per-frame GC allocations)
const _dummy = new THREE.Object3D();
const _targetColor = new THREE.Color();
const _targetWeakColor = new THREE.Color();
const _bossLightColor = new THREE.Color();
const _stanceColor = new THREE.Color();
const _laneTargetColor = new THREE.Color();

interface ShardSpec {
  angle: number;
  radius: number;
  yBase: number;
  speed: number;
  spin: number;
  scale: number;
}

interface SparkParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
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

function buildEnergyPylon(
  accentHex: number,
  metalMat: THREE.MeshStandardMaterial,
  obsidianMat: THREE.MeshStandardMaterial
): { group: THREE.Group; crown: THREE.Mesh; finial: THREE.Mesh; coreMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();

  const coreMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.85,
    roughness: 0.16,
    metalness: 0.45,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.64, 0.24, 8), obsidianMat);
  base.position.y = -1.65;
  group.add(base);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.12, 8), metalMat);
  collar.position.y = -1.48;
  group.add(collar);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 2.35, 6), obsidianMat);
  shaft.position.y = -0.26;
  group.add(shaft);

  const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.5, 6), coreMat);
  conduit.position.y = -0.2;
  group.add(conduit);

  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.032, 10, 28), metalMat);
  crown.rotation.x = Math.PI * 0.5;
  crown.position.y = 1.18;
  group.add(crown);

  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), coreMat);
  finial.position.y = 1.54;
  group.add(finial);

  return { group, crown, finial, coreMat };
}

function writeLightningSegment(
  positions: Float32Array,
  segments: number,
  startX: number,
  startY: number,
  startZ: number,
  endX: number,
  endY: number,
  endZ: number,
  jitter: number
) {
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const envelope = Math.sin(t * Math.PI);
    positions[i * 3] = startX + (endX - startX) * t + (Math.random() - 0.5) * jitter * envelope;
    positions[i * 3 + 1] = startY + (endY - startY) * t + (Math.random() - 0.5) * jitter * 0.6 * envelope;
    positions[i * 3 + 2] = startZ + (endZ - startZ) * t + (Math.random() - 0.5) * jitter * 0.5 * envelope;
  }
}

export const BattleStage3D: React.FC<BattleStage3DProps> = ({
  theme,
  isPhase2,
  isFever,
  combo = 0,
  stance = 'ASSAULT',
  isExecutionReady = false,
  isStaggered,
  isBossCharging = false,
  hasHeroAegis = false,
  hasBossShield = false,
  shieldBreakPulseId = 0,
  hasBonusAction = false,
  tagPulseId = 0,
  launchPulseId = 0,
  launchTag = 'SHATTER',
  impactPulseId,
  enemyStrikeId,
  reactionPulseId = 0,
  executionPulseId = 0,
  boardLanes = ['HERO', 'NEUTRAL', 'CORRUPTED'],
  activeLaneIndex = 1,
  bossTargetLane = 0,
  boardPulseId = 0,
  reactiveTrapActive = false,
  reactiveClashPulseId = 0,
  weakpoint,
  pointerX = 0,
  pointerY = 0,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<BattleStage3DProps>({
    theme,
    isPhase2,
    isFever,
    combo,
    stance,
    isExecutionReady,
    isStaggered,
    isBossCharging,
    hasHeroAegis,
    hasBossShield,
    shieldBreakPulseId,
    hasBonusAction,
    tagPulseId,
    launchPulseId,
    launchTag,
    impactPulseId,
    enemyStrikeId,
    reactionPulseId,
    executionPulseId,
    boardLanes,
    activeLaneIndex,
    bossTargetLane,
    boardPulseId,
    reactiveTrapActive,
    reactiveClashPulseId,
    weakpoint,
    pointerX,
    pointerY,
  });

  useEffect(() => {
    stateRef.current = {
      theme,
      isPhase2,
      isFever,
      combo,
      stance,
      isExecutionReady,
      isStaggered,
      isBossCharging,
      hasHeroAegis,
      hasBossShield,
      shieldBreakPulseId,
      hasBonusAction,
      tagPulseId,
      launchPulseId,
      launchTag,
      impactPulseId,
      enemyStrikeId,
      reactionPulseId,
      executionPulseId,
      boardLanes,
      activeLaneIndex,
      bossTargetLane,
      boardPulseId,
      reactiveTrapActive,
      reactiveClashPulseId,
      weakpoint,
      pointerX,
      pointerY,
    };
  }, [
    theme,
    isPhase2,
    isFever,
    combo,
    stance,
    isExecutionReady,
    isStaggered,
    isBossCharging,
    hasHeroAegis,
    hasBossShield,
    shieldBreakPulseId,
    hasBonusAction,
    tagPulseId,
    launchPulseId,
    launchTag,
    impactPulseId,
    enemyStrikeId,
    reactionPulseId,
    executionPulseId,
    boardLanes,
    activeLaneIndex,
    bossTargetLane,
    boardPulseId,
    reactiveTrapActive,
    reactiveClashPulseId,
    weakpoint,
    pointerX,
    pointerY,
  ]);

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

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050816, 0.036);

    // PBR Environment Reflections via RoomEnvironment + PMREMGenerator
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.95;
    pmrem.dispose();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 70);
    camera.position.set(0, 0.45, 7.6);
    camera.lookAt(0, 0, 0);

    // Cyber-Cathedral Three-Point + Accent Lighting
    const hemiLight = new THREE.HemisphereLight(0x99d6ff, 0x1a0e2e, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.35);
    keyLight.position.set(2.5, 5.4, 4.8);
    scene.add(keyLight);

    const heroLight = new THREE.PointLight(0xfbbf24, 6.0, 16);
    heroLight.position.set(-4.0, 0.6, 2.4);
    scene.add(heroLight);

    const bossLight = new THREE.PointLight(0xa855f7, 6.0, 16);
    bossLight.position.set(4.0, 0.6, 2.4);
    scene.add(bossLight);

    // Shared PBR Materials
    const brushedGoldMat = new THREE.MeshStandardMaterial({
      color: 0xf5c84c,
      metalness: 0.94,
      roughness: 0.19,
      emissive: 0x4d3100,
      emissiveIntensity: 0.3,
    });

    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x121830,
      metalness: 0.74,
      roughness: 0.28,
    });

    const cyanRingMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.45,
      metalness: 0.78,
      roughness: 0.18,
    });

    const coreShellMat = new THREE.MeshPhysicalMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.95,
      metalness: 0.25,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.94,
    });

    const innerWireMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    });

    // =========================================================================
    // 1. 3D VAULTED CYBER-CATHEDRAL ARCHES, MONOLITHS & VOLUMETRIC LIGHT SHAFTS
    // =========================================================================
    const cathedralGroup = new THREE.Group();
    cathedralGroup.position.set(0, -1.6, -3.2);
    scene.add(cathedralGroup);

    for (let i = 0; i < 3; i++) {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(4.1 + i * 0.95, 0.06, 10, 48, Math.PI),
        i === 0 ? brushedGoldMat : obsidianMat
      );
      arch.position.z = -i * 1.35;
      cathedralGroup.add(arch);
    }

    // Distant obsidian cathedral nave columns framing depth
    const colGeo = new THREE.BoxGeometry(0.32, 6.2, 0.32);
    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const depth = Math.floor(i / 2);
      const col = new THREE.Mesh(colGeo, obsidianMat);
      col.position.set(side * (4.6 + depth * 0.85), 0.7, -2.8 - depth * 2.2);
      scene.add(col);
    }

    // Volumetric golden-cyan god-ray shafts angling from upper vault
    const shaftMat = new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.062,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const shaftGeo = new THREE.ConeGeometry(1.18, 7.5, 16, 1, true);
    const leftShaft = new THREE.Mesh(shaftGeo, shaftMat);
    leftShaft.position.set(-2.2, 1.35, -2.5);
    leftShaft.rotation.z = -0.28;
    scene.add(leftShaft);

    const rightShaft = new THREE.Mesh(shaftGeo, shaftMat);
    rightShaft.position.set(2.2, 1.35, -2.5);
    rightShaft.rotation.z = 0.28;
    scene.add(rightShaft);

    // 1B. 3D GOTHIC STAINED-GLASS ROSE WINDOW (Sacred Cyber-Cathedral Centerpiece Backdrop)
    const roseWindowGroup = new THREE.Group();
    roseWindowGroup.position.set(0, 0.22, -2.85);
    scene.add(roseWindowGroup);

    const roseGlowMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const roseOuterRim = new THREE.Mesh(new THREE.TorusGeometry(2.72, 0.048, 10, 48), brushedGoldMat);
    const roseInnerRim = new THREE.Mesh(new THREE.TorusGeometry(1.96, 0.03, 10, 40), cyanRingMat);
    const roseGlassDisc = new THREE.Mesh(new THREE.RingGeometry(0.65, 2.65, 24), roseGlowMat);
    roseWindowGroup.add(roseOuterRim, roseInnerRim, roseGlassDisc);

    const spokeGeo = new THREE.BoxGeometry(0.032, 5.32, 0.032);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(spokeGeo, brushedGoldMat);
      spoke.rotation.z = (i * Math.PI) / 6;
      roseWindowGroup.add(spoke);
    }

    // 1C. CUSTOM GLSL LIVING SANCTUARY FLOOR SHADER WITH IMPACT SHOCKWAVE RIPPLES!
    const shaderFloorMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPrimary: { value: new THREE.Color(0xfbbf24) },
        uSecondary: { value: new THREE.Color(0x22d3ee) },
        uRippleOrigin: { value: new THREE.Vector2(1.8, 0.0) },
        uRippleRadius: { value: 12.0 },
        uRippleStrength: { value: 0.0 },
        uPhase2: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vWorldXZ;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldXZ = wp.xz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uPrimary;
        uniform vec3 uSecondary;
        uniform vec2 uRippleOrigin;
        uniform float uRippleRadius;
        uniform float uRippleStrength;
        uniform float uPhase2;
        varying vec2 vWorldXZ;

        void main() {
          vec2 p = vWorldXZ;
          float dist = length(p);

          // Perspective energy grid
          vec2 gCoord = p * 1.25;
          vec2 grid = abs(fract(gCoord - 0.5) - 0.5) / fwidth(gCoord);
          float gridLine = 1.0 - min(min(grid.x, grid.y), 1.0);

          // Concentric sacred arena rune rings
          float ring1 = smoothstep(0.06, 0.0, abs(dist - 2.1));
          float ring2 = smoothstep(0.05, 0.0, abs(dist - 3.6));
          float energyPulse = sin(dist * 2.8 - uTime * 2.6) * 0.5 + 0.5;
          float pulseMask = smoothstep(0.84, 0.99, energyPulse);

          // Physical impact shockwave ripple radiating across floor!
          float rDist = length(p - uRippleOrigin);
          float rippleRing = exp(-pow((rDist - uRippleRadius) * 2.6, 2.0)) * uRippleStrength;

          // Edge radial fade
          float edgeFade = exp(-dist * 0.22);

          vec3 baseCol = mix(uSecondary, uPrimary, clamp(ring1 + pulseMask * 0.65 + uPhase2 * 0.45, 0.0, 1.0));
          vec3 finalCol = baseCol + vec3(1.0, 0.96, 0.85) * rippleRing * 1.4;
          float alpha = (gridLine * 0.24 + ring1 * 0.45 + ring2 * 0.28 + pulseMask * 0.14 + rippleRing * 0.85) * edgeFade;

          gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.9));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const shaderFloor = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), shaderFloorMat);
    shaderFloor.rotation.x = -Math.PI / 2;
    shaderFloor.position.set(0, -1.8, -0.45);
    scene.add(shaderFloor);

    // =========================================================================
    // 2. CENTRAL 3D SACRED OMEGA ASTROLABE (Composite Multi-Part THREE.Group)
    // =========================================================================
    const astrolabeGroup = new THREE.Group();
    astrolabeGroup.position.set(0, 0.12, -0.45);
    scene.add(astrolabeGroup);

    const outerGimbal = new THREE.Group();
    outerGimbal.add(new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.048, 14, 56), brushedGoldMat));

    const finialGeo = new THREE.OctahedronGeometry(0.12, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const node = new THREE.Mesh(finialGeo, cyanRingMat);
      node.position.set(Math.cos(a) * 1.78, Math.sin(a) * 1.78, 0);
      outerGimbal.add(node);
    }
    astrolabeGroup.add(outerGimbal);

    const midGimbal = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.034, 12, 48), cyanRingMat);
    astrolabeGroup.add(midGimbal);

    const innerGimbal = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.024, 10, 40), brushedGoldMat);
    astrolabeGroup.add(innerGimbal);

    const coreGroup = new THREE.Group();
    coreGroup.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), coreShellMat));
    coreGroup.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), innerWireMat));
    astrolabeGroup.add(coreGroup);

    // Hero Stance Ground Halo (visualizes Assault / Aegis / Overclock in 3D!)
    const stanceRingMat = new THREE.MeshBasicMaterial({
      color: STANCE_HEX.ASSAULT,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const stanceRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.18, 36), stanceRingMat);
    stanceRing.rotation.x = -Math.PI / 2;
    stanceRing.position.set(-2.45, -1.74, 0.35);
    scene.add(stanceRing);

    const bridgeTrim = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 0.06, 0.72),
      obsidianMat
    );
    bridgeTrim.position.set(0, -1.86, -0.45);
    scene.add(bridgeTrim);

    // =========================================================================
    // 3. DUAL FLANKING CYBER-CATHEDRAL ENERGY PYLONS + 3D SHIELD DOMES
    // =========================================================================
    const leftPylon = buildEnergyPylon(0xfbbf24, brushedGoldMat, obsidianMat);
    leftPylon.group.position.set(-3.45, -0.05, -1.55);
    leftPylon.group.scale.setScalar(0.84);
    scene.add(leftPylon.group);

    const rightPylon = buildEnergyPylon(0xc084fc, brushedGoldMat, obsidianMat);
    rightPylon.group.position.set(3.45, -0.05, -1.55);
    rightPylon.group.scale.setScalar(0.84);
    scene.add(rightPylon.group);

    // Hero 3D Golden-Cyan Aegis Hex Dome
    const aegisDomeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const aegisDome = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 1), aegisDomeMat);
    aegisDome.position.set(-2.55, 0.05, 0.35);
    scene.add(aegisDome);

    // Hero 3D Bonus Action ("ACT AGAIN!") Radiant Orbit Halo
    const bonusHaloMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bonusHalo = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.045, 10, 40), bonusHaloMat);
    bonusHalo.position.set(-2.55, 0.05, 0.45);
    scene.add(bonusHalo);

    // Hero 3D Tag-In Assist Vertical Summon Beam
    const tagBeamMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const tagBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.85, 6.2, 16, 1, true), tagBeamMat);
    tagBeam.position.set(-2.4, 0.45, 0.55);
    scene.add(tagBeam);

    // Boss 3D Cataclysm / Heavy Slam Charging Telegraph Vortex Ring
    const bossChargeMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bossChargeRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.055, 10, 40), bossChargeMat);
    bossChargeRing.position.set(2.4, 0.08, 0.45);
    scene.add(bossChargeRing);

    // Boss 3D Crystalline Gloom Shield Dome
    const bossShieldMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      wireframe: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bossShieldDome = new THREE.Mesh(new THREE.IcosahedronGeometry(1.26, 1), bossShieldMat);
    bossShieldDome.position.set(2.48, 0.06, 0.36);
    scene.add(bossShieldDome);

    // Boss 3D Exposed Weakpoint / Execution Floating Lock-On Reticle Diamond
    const weakReticleMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const weakReticle = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 8, 4), weakReticleMat);
    weakReticle.position.set(2.38, 1.34, 0.62);
    scene.add(weakReticle);

    // =========================================================================
    // 4. REAL-TIME 3D FIGHT-SCENE ABILITY VFX (Lance, Heaven Pillar, Lightning Arcs, Shockwaves)
    // =========================================================================
    // 4A. 3D Energy Lance Comet
    const lanceGroup = new THREE.Group();
    const lanceCoreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lanceAuraMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lanceTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 10), lanceCoreMat);
    lanceTip.rotation.z = -Math.PI / 2;
    const lanceTail = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.02, 2.35, 10), lanceAuraMat);
    lanceTail.rotation.z = Math.PI / 2;
    lanceTail.position.x = -1.25;
    lanceGroup.add(lanceTip);
    lanceGroup.add(lanceTail);
    lanceGroup.position.set(-3.0, 0.1, 0.8);
    scene.add(lanceGroup);

    // 4B. 3D Descending Heaven Lightning / Ultimate Pillar
    const pillarMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const heavenPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.68, 6.4, 16, 1, true), pillarMat);
    heavenPillar.position.set(1.85, 0.6, 0.65);
    scene.add(heavenPillar);

    // 4B-2. Procedural Jagged 3D Lightning Bolt (Vault -> Boss strike + Pylon Fever Arc!)
    const BOLT_SEGMENTS = 14;
    const boltPositions = new Float32Array((BOLT_SEGMENTS + 1) * 3);
    const boltGeo = new THREE.BufferGeometry();
    boltGeo.setAttribute('position', new THREE.BufferAttribute(boltPositions, 3));
    const boltMat = new THREE.LineBasicMaterial({
      color: 0xa5f3fc,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const lightningBolt = new THREE.Line(boltGeo, boltMat);
    scene.add(lightningBolt);

    const arcPositions = new Float32Array((BOLT_SEGMENTS + 1) * 3);
    const arcGeo = new THREE.BufferGeometry();
    arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPositions, 3));
    const arcMat = new THREE.LineBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const feverArc = new THREE.Line(arcGeo, arcMat);
    scene.add(feverArc);

    // 4C. Dual 3D Expanding Impact Shockwave Torus Rings
    const shockwaveMat1 = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockwaveMesh1 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.058, 10, 40), shockwaveMat1);
    shockwaveMesh1.position.set(1.55, 0.1, 0.65);
    scene.add(shockwaveMesh1);

    const shockwaveMat2 = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockwaveMesh2 = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.036, 10, 36), shockwaveMat2);
    shockwaveMesh2.position.set(1.55, 0.1, 0.72);
    scene.add(shockwaveMesh2);

    // 4D. Enemy Counter Strike Wave
    const enemyWaveMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const enemyWaveMesh = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.052, 10, 36), enemyWaveMat);
    enemyWaveMesh.position.set(-1.45, 0.1, 0.65);
    scene.add(enemyWaveMesh);

    // 4E. Dual-Element Resonance Reaction Twin-Helix Vortex (Converges on Boss)
    const reactionVortexGroup = new THREE.Group();
    const reactionRingAMat = new THREE.MeshBasicMaterial({
      color: 0xe879f9,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const reactionRingBMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const reactionRingA = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.055, 10, 44), reactionRingAMat);
    const reactionRingB = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.055, 10, 44), reactionRingBMat);
    reactionRingA.rotation.x = Math.PI / 3;
    reactionRingB.rotation.x = -Math.PI / 3;
    reactionRingB.rotation.y = Math.PI / 3;
    reactionVortexGroup.add(reactionRingA, reactionRingB);
    reactionVortexGroup.position.set(1.92, 0.18, 0.7);
    scene.add(reactionVortexGroup);

    // 4F. Dynamic 3-Lane Sanctuary Board Control Composite 3D Conduits (Vanguard / Altar / Bastion)
    const LANE_X: [number, number, number] = [-1.06, 0.0, 1.06];
    const LANE_Z: [number, number, number] = [0.32, 0.48, 0.32];
    const laneConduits: Array<{
      group: THREE.Group;
      crystal: THREE.Mesh;
      crystalMat: THREE.MeshStandardMaterial;
      ring: THREE.Mesh;
      ringMat: THREE.MeshBasicMaterial;
    }> = [];
    const lanePedestalGeo = new THREE.CylinderGeometry(0.24, 0.32, 0.14, 8);
    const lanePedestalMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.72,
      metalness: 0.28,
    });
    const laneCrystalGeo = new THREE.OctahedronGeometry(0.14, 0);
    const laneRingGeo = new THREE.TorusGeometry(0.28, 0.022, 8, 28);

    for (let i = 0; i < 3; i++) {
      const group = new THREE.Group();
      const pedestal = new THREE.Mesh(lanePedestalGeo, lanePedestalMat);
      pedestal.position.y = 0.07;
      group.add(pedestal);

      const crystalMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xfbbf24,
        emissiveIntensity: 1.4,
        roughness: 0.16,
        metalness: 0.72,
      });
      const crystal = new THREE.Mesh(laneCrystalGeo, crystalMat);
      crystal.position.y = 0.36;
      group.add(crystal);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(laneRingGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.16;
      group.add(ring);

      group.position.set(LANE_X[i], -1.82, LANE_Z[i]);
      scene.add(group);
      laneConduits.push({ group, crystal, crystalMat, ring, ringMat });
    }

    // Lane Capture / Purify Vertical Conduit Beam
    const laneBeamMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const laneBeamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 4.8, 12, 1, true), laneBeamMat);
    laneBeamMesh.position.set(0, 0.45, 0.42);
    scene.add(laneBeamMesh);

    // 4G. Hero Reactive Counter-Seal Halo + Clash Wave
    const trapSealMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const trapSealRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.035, 8, 6), trapSealMat);
    trapSealRing.position.set(-2.15, 0.1, 0.55);
    scene.add(trapSealRing);

    const clashWaveMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const clashWaveMesh = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.065, 10, 40), clashWaveMat);
    clashWaveMesh.position.set(0, 0.15, 0.72);
    scene.add(clashWaveMesh);

    // =========================================================================
    // 5. INSTANCED 3D SACRED LIGHT SHARDS + BALLISTIC SPARK FOUNTAIN
    // =========================================================================
    const SHARD_COUNT = isSoftwareGl ? 24 : 52;
    const shardGeo = new THREE.OctahedronGeometry(0.068, 0);
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.85,
      metalness: 0.84,
      roughness: 0.16,
    });
    const shardMesh = new THREE.InstancedMesh(shardGeo, shardMat, SHARD_COUNT);
    shardMesh.frustumCulled = false;

    const shards: ShardSpec[] = [];
    const shardColor = new THREE.Color();
    for (let i = 0; i < SHARD_COUNT; i++) {
      const ratio = i / SHARD_COUNT;
      shards.push({
        angle: ratio * Math.PI * 2,
        radius: 1.55 + (i % 5) * 0.62,
        yBase: -2.0 + ((i * 0.73) % 4.0),
        speed: 0.25 + (i % 4) * 0.11,
        spin: (i % 2 === 0 ? 1 : -1) * (0.8 + (i % 3) * 0.45),
        scale: 0.65 + (i % 4) * 0.24,
      });
      if (i % 3 === 0) shardColor.setHex(0xfbbf24);
      else if (i % 3 === 1) shardColor.setHex(0x22d3ee);
      else shardColor.setHex(0xe879f9);
      shardMesh.setColorAt(i, shardColor);
    }
    if (shardMesh.instanceColor) shardMesh.instanceColor.needsUpdate = true;
    scene.add(shardMesh);

    const SPARK_COUNT = isSoftwareGl ? 18 : 40;
    const sparkGeo = new THREE.OctahedronGeometry(0.056, 0);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, SPARK_COUNT);
    sparkMesh.frustumCulled = false;
    const sparks: SparkParticle[] = Array.from({ length: SPARK_COUNT }, () => ({
      x: 0,
      y: -99,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.6,
      scale: 0,
    }));
    const spawnImpactSparks = (originX: number, originY: number, hexColor: number, power = 1.0) => {
      sparkMat.color.setHex(hexColor);
      for (let i = 0; i < SPARK_COUNT; i++) {
        const angle = (i / SPARK_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const speed = (2.1 + Math.random() * 3.5) * power;
        sparks[i].x = originX + (Math.random() - 0.5) * 0.25;
        sparks[i].y = originY + (Math.random() - 0.5) * 0.25;
        sparks[i].z = 0.65 + (Math.random() - 0.5) * 0.3;
        sparks[i].vx = Math.cos(angle) * speed;
        sparks[i].vy = Math.sin(angle) * speed + 1.25;
        sparks[i].vz = (Math.random() - 0.5) * 2.8;
        sparks[i].maxLife = 0.42 + Math.random() * 0.34;
        sparks[i].life = sparks[i].maxLife;
        sparks[i].scale = (0.75 + Math.random() * 0.85) * power;
      }
    };
    scene.add(sparkMesh);

    // WebGL Context Loss Safety
    let contextLost = false;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);

    // Responsive ResizeObserver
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
              timerId = window.setTimeout(next, 80);
            } else {
              timerId = window.setTimeout(poll, 16);
            }
          };
          timerId = window.setTimeout(poll, 16);
          return;
        }
      }
      if (isSoftwareGl) {
        timerId = window.setTimeout(next, 90);
      } else {
        rafId = window.requestAnimationFrame(next);
      }
    }

    let lastTime = performance.now();
    let elapsed = 0;
    let lastLaunchId = stateRef.current.launchPulseId || 0;
    let lastTagId = stateRef.current.tagPulseId || 0;
    let lastShieldBreakId = stateRef.current.shieldBreakPulseId || 0;
    let lastImpactId = stateRef.current.impactPulseId;
    let lastEnemyId = stateRef.current.enemyStrikeId;
    let lastReactionId = stateRef.current.reactionPulseId || 0;
    let lastExecutionId = stateRef.current.executionPulseId || 0;
    let lastBoardPulseId = stateRef.current.boardPulseId || 0;
    let lastClashPulseId = stateRef.current.reactiveClashPulseId || 0;
    let lanceProgress = 1;
    let tagBeamProgress = 1;
    let shieldBreakProgress = 1;
    let reactionProgress = 1;
    let laneBeamProgress = 1;
    let clashProgress = 1;
    let shockProgress = 1;
    let pillarProgress = 1;
    let boltProgress = 1;
    let enemyProgress = 1;
    let floorRippleProgress = 1;
    let cameraKick = 0;
    let cameraFovKick = 0;
    let cameraRollKick = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (document.hidden || contextLost) {
        timerId = window.setTimeout(tick, 250);
        return;
      }

      elapsed += dt;
      const s = stateRef.current;

      // Detect Hero Tag-In Assist -> Fire Cyan-Gold Vertical Summon Pillar!
      if ((s.tagPulseId || 0) !== lastTagId && (s.tagPulseId || 0) > 0) {
        lastTagId = s.tagPulseId || 0;
        tagBeamProgress = 0;
        floorRippleProgress = 0;
        shaderFloorMat.uniforms.uRippleOrigin.value.set(-2.3, 0.3);
        cameraFovKick = -1.8;
      }

      // Detect Card Launch -> Fire 3D Energy Lance from Hero to Boss!
      if ((s.launchPulseId || 0) !== lastLaunchId && (s.launchPulseId || 0) > 0) {
        lastLaunchId = s.launchPulseId || 0;
        lanceProgress = 0;
        const themeHex = THEME_HEX[s.theme] || 0xfbbf24;
        lanceAuraMat.color.setHex(themeHex);
        cameraFovKick = -2.2;
      }

      // Detect Boss Shield Shatter -> Explode 3D Boss Shield Dome + Lightning Bolt + Floor Ripple!
      if ((s.shieldBreakPulseId || 0) !== lastShieldBreakId && (s.shieldBreakPulseId || 0) > 0) {
        lastShieldBreakId = s.shieldBreakPulseId || 0;
        shieldBreakProgress = 0;
        boltProgress = 0;
        floorRippleProgress = 0;
        shaderFloorMat.uniforms.uRippleOrigin.value.set(2.2, 0.2);
        boltMat.color.setHex(0xe879f9);
        cameraRollKick = 0.048;
        spawnImpactSparks(2.2, 0.15, 0xe879f9, 1.4);
      }

      // Detect Impact Burst -> Trigger Double Shockwaves + Heaven Pillar + Lightning + Floor Ripple!
      if (s.impactPulseId !== lastImpactId && s.impactPulseId > 0) {
        lastImpactId = s.impactPulseId;
        shockProgress = 0;
        pillarProgress = 0;
        boltProgress = 0;
        floorRippleProgress = 0;
        shaderFloorMat.uniforms.uRippleOrigin.value.set(1.9, 0.2);
        cameraKick = 0.34;
        cameraFovKick = 3.2;
        cameraRollKick = (Math.random() > 0.5 ? 1 : -1) * 0.03;
        const hex = THEME_HEX[s.theme] || 0xfbbf24;
        shockwaveMat1.color.setHex(hex);
        pillarMat.color.setHex(hex);
        boltMat.color.setHex(s.launchTag === 'ULTIMATE' ? 0xfde047 : hex);
        spawnImpactSparks(1.85, 0.15, hex, s.isFever ? 1.35 : 1.05);
      }

      // Detect Boss Counter Strike
      if (s.enemyStrikeId !== lastEnemyId && s.enemyStrikeId > 0) {
        lastEnemyId = s.enemyStrikeId;
        enemyProgress = 0;
        floorRippleProgress = 0;
        shaderFloorMat.uniforms.uRippleOrigin.value.set(-2.0, 0.2);
        cameraKick = -0.26;
        cameraRollKick = -0.025;
        spawnImpactSparks(-1.85, 0.1, 0xf43f5e, 0.95);
      }

      // Detect Dual-Element Resonance Reaction -> Spin & detonate Twin-Helix Plasma Vortex!
      if ((s.reactionPulseId || 0) !== lastReactionId && (s.reactionPulseId || 0) > 0) {
        lastReactionId = s.reactionPulseId || 0;
        reactionProgress = 0;
        floorRippleProgress = 0;
        shaderFloorMat.uniforms.uRippleOrigin.value.set(1.9, 0.2);
        cameraFovKick = 3.8;
        cameraRollKick = 0.036;
        spawnImpactSparks(1.95, 0.2, 0xe879f9, 1.45);
      }

      // Detect Omega Execution Finisher -> Golden-Crimson Heaven Pillar + Heavy Lightning + Shockwave!
      if ((s.executionPulseId || 0) !== lastExecutionId && (s.executionPulseId || 0) > 0) {
        lastExecutionId = s.executionPulseId || 0;
        pillarProgress = 0;
        boltProgress = 0;
        shockProgress = 0;
        floorRippleProgress = 0;
        shaderFloorMat.uniforms.uRippleOrigin.value.set(1.95, 0.2);
        pillarMat.color.setHex(0xfde047);
        boltMat.color.setHex(0xf43f5e);
        shockwaveMat1.color.setHex(0xfde047);
        cameraKick = 0.44;
        cameraFovKick = 4.6;
        cameraRollKick = -0.052;
        spawnImpactSparks(1.95, 0.25, 0xfde047, 1.65);
      }

      // Detect Board Lane Capture / Purify / Dominion Surge -> Erupt Vertical Beam at Active Conduit!
      if ((s.boardPulseId || 0) !== lastBoardPulseId && (s.boardPulseId || 0) > 0) {
        lastBoardPulseId = s.boardPulseId || 0;
        laneBeamProgress = 0;
        const laneIdx = s.activeLaneIndex ?? 1;
        const lx = LANE_X[laneIdx];
        const lz = LANE_Z[laneIdx];
        laneBeamMesh.position.set(lx, 0.45, lz);
        const lanesArr = s.boardLanes || ['HERO', 'NEUTRAL', 'CORRUPTED'];
        const isDom = lanesArr.every((o) => o === 'HERO');
        const beamHex = isDom ? 0xfde047 : 0x38bdf8;
        laneBeamMat.color.setHex(beamHex);
        floorRippleProgress = 0;
        shaderFloorMat.uniforms.uRippleOrigin.value.set(lx, lz);
        spawnImpactSparks(lx, -1.2, beamHex, isDom ? 1.5 : 1.05);
      }

      // Detect Reactive Counter-Trap Clash Reversal -> Center Cyan-Gold Shockwave + Camera Kick!
      if ((s.reactiveClashPulseId || 0) !== lastClashPulseId && (s.reactiveClashPulseId || 0) > 0) {
        lastClashPulseId = s.reactiveClashPulseId || 0;
        clashProgress = 0;
        boltProgress = 0;
        floorRippleProgress = 0;
        shaderFloorMat.uniforms.uRippleOrigin.value.set(0.0, 0.45);
        boltMat.color.setHex(0x22d3ee);
        cameraKick = 0.28;
        cameraFovKick = 2.6;
        cameraRollKick = 0.032;
        spawnImpactSparks(0.0, 0.15, 0x22d3ee, 1.35);
      }

      const speedMult = s.isStaggered ? 0.35 : s.isFever ? 1.95 : s.isPhase2 ? 1.45 : 1.0;

      // Smooth PBR & Shader Color Transitions
      _targetColor.setHex(THEME_HEX[s.theme] || 0xfbbf24);
      _targetWeakColor.setHex(WEAKPOINT_HEX[s.weakpoint] || 0x22d3ee);
      _bossLightColor.setHex(s.isPhase2 ? 0xf43f5e : s.isStaggered ? 0xfbbf24 : 0xa855f7);
      _stanceColor.setHex(STANCE_HEX[s.stance || 'ASSAULT']);

      coreShellMat.emissive.lerp(_targetColor, Math.min(1, dt * 4.5));
      cyanRingMat.emissive.lerp(_targetWeakColor, Math.min(1, dt * 4.5));
      cyanRingMat.color.lerp(_targetWeakColor, Math.min(1, dt * 4.5));
      bossLight.color.lerp(_bossLightColor, Math.min(1, dt * 4.0));
      rightPylon.coreMat.color.lerp(_bossLightColor, Math.min(1, dt * 4.0));
      rightPylon.coreMat.emissive.lerp(_bossLightColor, Math.min(1, dt * 4.0));
      shaftMat.color.lerp(s.isPhase2 ? _bossLightColor : _targetColor, Math.min(1, dt * 2.5));
      roseGlowMat.color.lerp(s.isPhase2 ? _bossLightColor : _targetColor, Math.min(1, dt * 3.0));
      weakReticleMat.color.lerp(
        s.isExecutionReady ? _bossLightColor : _targetWeakColor,
        Math.min(1, dt * 5.0)
      );
      stanceRingMat.color.lerp(_stanceColor, Math.min(1, dt * 6.0));
      stanceRing.rotation.z += dt * (s.stance === 'OVERCLOCK' ? 2.4 : 0.9);
      stanceRingMat.opacity = 0.34 + Math.sin(elapsed * 3.6) * 0.1;

      // Update Living GLSL Sanctuary Floor Shader
      shaderFloorMat.uniforms.uTime.value = elapsed;
      shaderFloorMat.uniforms.uPrimary.value.lerp(_targetColor, Math.min(1, dt * 3.2));
      shaderFloorMat.uniforms.uSecondary.value.lerp(_targetWeakColor, Math.min(1, dt * 3.2));
      shaderFloorMat.uniforms.uPhase2.value = THREE.MathUtils.damp(
        shaderFloorMat.uniforms.uPhase2.value,
        s.isPhase2 ? 1.0 : 0.0,
        3.0,
        dt
      );
      if (floorRippleProgress < 1) {
        floorRippleProgress = Math.min(1, floorRippleProgress + dt * 1.45);
        shaderFloorMat.uniforms.uRippleRadius.value = 0.3 + floorRippleProgress * 8.5;
        shaderFloorMat.uniforms.uRippleStrength.value = Math.sin(floorRippleProgress * Math.PI) * 1.1;
      } else {
        shaderFloorMat.uniforms.uRippleStrength.value = 0;
      }

      // Animate Gothic Rose Window Backdrop
      roseWindowGroup.rotation.z += dt * (s.isFever ? 0.24 : 0.08);
      roseGlowMat.opacity = (s.isFever ? 0.24 : 0.14) + Math.sin(elapsed * 2.4) * 0.035;

      // Animate Sacred Omega Astrolabe
      outerGimbal.rotation.z += dt * 0.32 * speedMult;
      outerGimbal.rotation.x = Math.sin(elapsed * 0.55) * 0.24;
      outerGimbal.rotation.y = Math.cos(elapsed * 0.4) * 0.28;

      midGimbal.rotation.x += dt * 0.56 * speedMult;
      midGimbal.rotation.y -= dt * 0.44 * speedMult;

      innerGimbal.rotation.y += dt * 0.82 * speedMult;
      innerGimbal.rotation.z -= dt * 0.52 * speedMult;

      coreGroup.rotation.y += dt * 0.98 * speedMult;
      coreGroup.rotation.x = Math.sin(elapsed * 1.1) * 0.22;
      const corePulse = 1 + Math.sin(elapsed * (s.isFever ? 5.2 : 2.6)) * 0.08 + (1 - shockProgress) * 0.42;
      coreGroup.scale.setScalar(corePulse);
      astrolabeGroup.position.y = 0.12 + Math.sin(elapsed * 1.3) * 0.09;

      // Animate Flanking Pylons
      leftPylon.crown.rotation.z += dt * 0.95;
      leftPylon.finial.rotation.y += dt * 1.35;
      leftPylon.finial.position.y = 1.54 + Math.sin(elapsed * 2.0) * 0.08;

      rightPylon.crown.rotation.z -= dt * (s.isPhase2 ? 1.65 : 0.95);
      rightPylon.finial.rotation.y -= dt * (s.isPhase2 ? 2.25 : 1.35);
      rightPylon.finial.position.y = 1.54 + Math.cos(elapsed * 2.1) * 0.08;

      // Hero Aegis 3D Hex Dome
      const targetAegisOpacity = s.hasHeroAegis ? 0.22 + Math.sin(elapsed * 3.0) * 0.06 : 0;
      aegisDomeMat.opacity = THREE.MathUtils.damp(aegisDomeMat.opacity, targetAegisOpacity, 6, dt);
      if (aegisDomeMat.opacity > 0.005) {
        aegisDome.rotation.y += dt * 0.45;
        aegisDome.rotation.x += dt * 0.2;
      }

      // Hero Bonus Action Radiant Orbit Halo
      const targetHaloOpacity = s.hasBonusAction ? 0.65 + Math.sin(elapsed * 7.5) * 0.16 : 0;
      bonusHaloMat.opacity = THREE.MathUtils.damp(bonusHaloMat.opacity, targetHaloOpacity, 7, dt);
      if (bonusHaloMat.opacity > 0.01) {
        bonusHalo.rotation.z += dt * 3.4;
        bonusHalo.rotation.x = Math.sin(elapsed * 3.5) * 0.4;
        bonusHalo.scale.setScalar(1 + Math.sin(elapsed * 6.0) * 0.07);
      }

      // Hero Tag-In Assist Vertical Summon Beam
      if (tagBeamProgress < 1) {
        tagBeamProgress = Math.min(1, tagBeamProgress + dt * 2.1);
        const beamWidth = 1.35 - tagBeamProgress * 0.85;
        tagBeam.scale.set(beamWidth, 1, beamWidth);
        tagBeam.rotation.y += dt * 7;
        tagBeamMat.opacity = Math.sin(tagBeamProgress * Math.PI) * 0.65;
      } else {
        tagBeamMat.opacity = 0;
      }

      // Boss Cataclysm Charging Telegraph Vortex Ring
      const targetChargeOpacity = s.isBossCharging && !s.isStaggered ? 0.5 + Math.sin(elapsed * 6.5) * 0.18 : 0;
      bossChargeMat.opacity = THREE.MathUtils.damp(bossChargeMat.opacity, targetChargeOpacity, 6, dt);
      if (bossChargeMat.opacity > 0.01) {
        bossChargeRing.rotation.z -= dt * 3.8;
        bossChargeRing.rotation.y = Math.cos(elapsed * 2.4) * 0.35;
        const pulseScale = 1.2 - ((elapsed * 1.4) % 0.45);
        bossChargeRing.scale.setScalar(pulseScale);
      }

      // Boss 3D Crystalline Shield Dome + Shatter Expansion
      if (shieldBreakProgress < 1) {
        shieldBreakProgress = Math.min(1, shieldBreakProgress + dt * 2.6);
        const expand = 1 + shieldBreakProgress * 2.2;
        bossShieldDome.scale.setScalar(expand);
        bossShieldDome.rotation.y += dt * 4.8;
        bossShieldMat.opacity = (1 - shieldBreakProgress) * 0.68;
      } else {
        bossShieldDome.scale.setScalar(1 + Math.sin(elapsed * 2.8) * 0.03);
        const targetBossShieldOp = s.hasBossShield ? 0.28 + Math.sin(elapsed * 3.2) * 0.06 : 0;
        bossShieldMat.opacity = THREE.MathUtils.damp(bossShieldMat.opacity, targetBossShieldOp, 6, dt);
        if (bossShieldMat.opacity > 0.005) {
          bossShieldDome.rotation.y -= dt * 0.42;
          bossShieldDome.rotation.x += dt * 0.18;
        }
      }

      // Boss 3D Weakpoint / Execution Lock-On Reticle Diamond
      weakReticle.rotation.z = elapsed * (s.isExecutionReady ? 3.8 : 1.8);
      weakReticle.rotation.y = Math.sin(elapsed * 2.2) * 0.45;
      weakReticle.position.y = 1.34 + Math.sin(elapsed * 3.0) * 0.08;
      weakReticle.scale.setScalar((s.isExecutionReady ? 1.32 : 1.0) + Math.sin(elapsed * 5.0) * 0.09);

      // 3D Energy Lance Projectile Flight
      if (lanceProgress < 1) {
        lanceProgress = Math.min(1, lanceProgress + dt * 2.4);
        const eased = 1 - Math.pow(1 - lanceProgress, 2);
        lanceGroup.position.x = THREE.MathUtils.lerp(-2.8, 1.9, eased);
        lanceGroup.position.y = 0.12 + Math.sin(lanceProgress * Math.PI) * 0.35;
        lanceGroup.rotation.x += dt * 12;
        const fade = lanceProgress < 0.8 ? 0.94 : (1 - lanceProgress) * 4.7;
        lanceCoreMat.opacity = fade;
        lanceAuraMat.opacity = fade * 0.75;
      } else {
        lanceCoreMat.opacity = 0;
        lanceAuraMat.opacity = 0;
      }

      // 3D Heaven Lightning Bolt + Pillar
      if (boltProgress < 1) {
        boltProgress = Math.min(1, boltProgress + dt * 3.2);
        writeLightningSegment(boltPositions, BOLT_SEGMENTS, 1.55, 3.6, 0.5, 2.05, -0.35, 0.65, 0.55);
        boltGeo.attributes.position.needsUpdate = true;
        boltMat.opacity = (1 - boltProgress) * 0.95;
      } else {
        boltMat.opacity = 0;
      }

      // Combo Fever Electric Arc crackling between the two flanking pylons!
      if ((s.combo || 0) >= 3 || s.isFever) {
        writeLightningSegment(arcPositions, BOLT_SEGMENTS, -3.45, 1.25, -1.55, 3.45, 1.25, -1.55, 0.42);
        arcGeo.attributes.position.needsUpdate = true;
        arcMat.opacity = 0.28 + Math.sin(elapsed * 18) * 0.18;
      } else {
        arcMat.opacity = 0;
      }

      if (pillarProgress < 1) {
        pillarProgress = Math.min(1, pillarProgress + dt * 2.2);
        const scaleX = 1.4 - pillarProgress * 0.85;
        heavenPillar.scale.set(scaleX, 1, scaleX);
        heavenPillar.rotation.y += dt * 6;
        pillarMat.opacity = Math.sin(pillarProgress * Math.PI) * 0.58;
      } else {
        pillarMat.opacity = 0;
      }

      // 3D Double Impact Shockwave Rings
      if (shockProgress < 1) {
        shockProgress = Math.min(1, shockProgress + dt * 2.3);
        const eased = 1 - Math.pow(1 - shockProgress, 3);
        shockwaveMesh1.scale.setScalar(0.55 + eased * 4.9);
        shockwaveMesh1.rotation.z += dt * 4.2;
        shockwaveMat1.opacity = (1 - shockProgress) * 0.92;

        const delayed = Math.max(0, (shockProgress - 0.14) / 0.86);
        shockwaveMesh2.scale.setScalar(0.45 + delayed * 4.0);
        shockwaveMat2.opacity = (1 - delayed) * 0.78;
      } else {
        shockwaveMat1.opacity = 0;
        shockwaveMat2.opacity = 0;
      }

      // 3D Enemy Counter Wave
      if (enemyProgress < 1) {
        enemyProgress = Math.min(1, enemyProgress + dt * 2.6);
        const eased = 1 - Math.pow(1 - enemyProgress, 3);
        enemyWaveMesh.scale.setScalar(0.5 + eased * 4.1);
        enemyWaveMat.opacity = (1 - enemyProgress) * 0.8;
      } else {
        enemyWaveMat.opacity = 0;
      }

      // 3D Dual-Element Resonance Reaction Twin-Helix Vortex
      if (reactionProgress < 1) {
        reactionProgress = Math.min(1, reactionProgress + dt * 1.75);
        const eased = 1 - Math.pow(1 - reactionProgress, 3);
        const scale = 0.45 + eased * 3.1;
        reactionVortexGroup.scale.setScalar(scale);
        reactionVortexGroup.rotation.y += dt * 7.5;
        reactionRingA.rotation.z += dt * 5.2;
        reactionRingB.rotation.z -= dt * 5.8;
        const op = Math.sin(reactionProgress * Math.PI) * 0.92;
        reactionRingAMat.opacity = op;
        reactionRingBMat.opacity = op;
      } else {
        reactionRingAMat.opacity = 0;
        reactionRingBMat.opacity = 0;
      }

      // 3D Dynamic Board Control Conduits (Vanguard / Altar / Bastion)
      const lanesState = s.boardLanes || ['HERO', 'NEUTRAL', 'CORRUPTED'];
      const activeIdx = s.activeLaneIndex ?? 1;
      const bossTargetIdx = s.bossTargetLane ?? 0;
      const hasDominion3D = lanesState[0] === 'HERO' && lanesState[1] === 'HERO' && lanesState[2] === 'HERO';
      for (let i = 0; i < 3; i++) {
        const owner = lanesState[i];
        const conduit = laneConduits[i];
        const isSelectedLane = i === activeIdx;
        const isBossTargeted = i === bossTargetIdx && owner !== 'CORRUPTED';
        const targetHex =
          owner === 'HERO'
            ? hasDominion3D
              ? 0xfde047
              : 0xfbbf24
            : owner === 'CORRUPTED'
            ? 0xf43f5e
            : 0x64748b;
        _laneTargetColor.setHex(targetHex);
        conduit.crystalMat.color.lerp(_laneTargetColor, Math.min(1, dt * 6));
        conduit.crystalMat.emissive.lerp(_laneTargetColor, Math.min(1, dt * 6));
        conduit.crystalMat.emissiveIntensity = THREE.MathUtils.damp(
          conduit.crystalMat.emissiveIntensity,
          isSelectedLane ? 2.4 : hasDominion3D ? 2.1 : owner === 'NEUTRAL' ? 0.8 : 1.5,
          6,
          dt
        );
        const targetY = (isSelectedLane ? 0.5 : 0.36) + Math.sin(elapsed * (isSelectedLane ? 4.2 : 2.6) + i * 1.4) * 0.055;
        conduit.crystal.position.y = THREE.MathUtils.damp(conduit.crystal.position.y, targetY, 8, dt);
        conduit.crystal.rotation.y += dt * (isSelectedLane ? 3.4 : 1.5);
        conduit.ring.rotation.z += dt * (isSelectedLane ? 3.6 : 1.2);
        conduit.ringMat.color.setHex(isSelectedLane ? 0x38bdf8 : isBossTargeted ? 0xfb7185 : targetHex);
        conduit.ringMat.opacity = isSelectedLane ? 0.88 : isBossTargeted ? 0.72 : 0.45;
        const ringScale = isSelectedLane ? 1.26 : hasDominion3D ? 1.15 : 1.0;
        conduit.ring.scale.setScalar(THREE.MathUtils.damp(conduit.ring.scale.x, ringScale, 8, dt));
      }

      // Vertical Lane Capture / Purify Beam
      if (laneBeamProgress < 1) {
        laneBeamProgress = Math.min(1, laneBeamProgress + dt * 2.1);
        const bw = 1.25 - laneBeamProgress * 0.7;
        laneBeamMesh.scale.set(bw, 1, bw);
        laneBeamMesh.rotation.y += dt * 7.5;
        laneBeamMat.opacity = Math.sin(laneBeamProgress * Math.PI) * 0.72;
      } else {
        laneBeamMat.opacity = 0;
      }

      // Hero Armed Reactive Counter-Seal Halo
      const targetTrapOp = s.reactiveTrapActive ? 0.56 + Math.sin(elapsed * 4.5) * 0.14 : 0;
      trapSealMat.opacity = THREE.MathUtils.damp(trapSealMat.opacity, targetTrapOp, 7, dt);
      if (trapSealMat.opacity > 0.01) {
        trapSealRing.rotation.z += dt * 1.4;
        trapSealRing.rotation.y = Math.sin(elapsed * 1.8) * 0.35;
      }

      // Reactive Clash Reversal Wave
      if (clashProgress < 1) {
        clashProgress = Math.min(1, clashProgress + dt * 2.2);
        const eased = 1 - Math.pow(1 - clashProgress, 3);
        clashWaveMesh.scale.setScalar(0.5 + eased * 4.4);
        clashWaveMesh.rotation.z -= dt * 5;
        clashWaveMat.opacity = (1 - clashProgress) * 0.92;
      } else {
        clashWaveMat.opacity = 0;
      }

      // Instanced 3D Sacred Light Shards
      for (let i = 0; i < SHARD_COUNT; i++) {
        const sp = shards[i];
        const a = sp.angle + elapsed * sp.speed * (s.isFever ? 1.85 : 1.0);
        const yWrapped = ((sp.yBase + elapsed * (0.45 + sp.speed * 0.55) + 2.2) % 4.4) - 2.2;
        _dummy.position.set(
          Math.cos(a) * sp.radius,
          yWrapped,
          Math.sin(a) * sp.radius * 0.55 - 0.6
        );
        _dummy.rotation.set(elapsed * sp.spin, elapsed * sp.spin * 0.7, 0);
        _dummy.scale.setScalar(sp.scale * (s.isFever ? 1.32 : 1.0));
        _dummy.updateMatrix();
        shardMesh.setMatrixAt(i, _dummy.matrix);
      }
      shardMesh.instanceMatrix.needsUpdate = true;

      // Update 3D Ballistic Impact Sparks
      let anySparkAlive = false;
      for (let i = 0; i < SPARK_COUNT; i++) {
        const p = sparks[i];
        if (p.life > 0) {
          anySparkAlive = true;
          p.life = Math.max(0, p.life - dt);
          p.vy -= 5.8 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          const ratio = p.life / p.maxLife;
          _dummy.position.set(p.x, p.y, p.z);
          _dummy.rotation.set(elapsed * 9 + i, elapsed * 7 + i, 0);
          _dummy.scale.setScalar(p.scale * ratio);
          _dummy.updateMatrix();
          sparkMesh.setMatrixAt(i, _dummy.matrix);
        } else {
          _dummy.position.set(0, -99, 0);
          _dummy.scale.setScalar(0);
          _dummy.updateMatrix();
          sparkMesh.setMatrixAt(i, _dummy.matrix);
        }
      }
      if (anySparkAlive || shockProgress < 1 || shieldBreakProgress < 1) {
        sparkMesh.instanceMatrix.needsUpdate = true;
      }

      // Smooth Damped Camera Interactive Parallax, Recoil, Roll & FOV Impact Kick
      cameraKick = THREE.MathUtils.damp(cameraKick, 0, 8, dt);
      cameraFovKick = THREE.MathUtils.damp(cameraFovKick, 0, 7, dt);
      cameraRollKick = THREE.MathUtils.damp(cameraRollKick, 0, 9, dt);
      const targetFov = 42 + cameraFovKick;
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
      const parallaxX = (s.pointerX || 0) * 0.42;
      const parallaxY = -(s.pointerY || 0) * 0.24;
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        Math.sin(elapsed * 0.45) * 0.22 + parallaxX + cameraKick,
        5,
        dt
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        0.44 + Math.cos(elapsed * 0.35) * 0.11 + parallaxY,
        5,
        dt
      );
      camera.lookAt(parallaxX * 0.18, 0.05 + parallaxY * 0.12, -0.35);
      camera.rotation.z += cameraRollKick;

      renderer.render(scene, camera);
      afterDraw(tick);
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });

      shardGeo.dispose();
      shardMat.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      boltGeo.dispose();
      boltMat.dispose();
      arcGeo.dispose();
      arcMat.dispose();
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
      className="pointer-events-none absolute inset-0 z-[2] w-full h-full overflow-hidden"
    />
  );
};
