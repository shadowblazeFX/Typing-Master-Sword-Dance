import * as THREE from 'three';
import {EnemyArchetype} from './types';

export type Pose3DId =
  | 'idle'
  | 'run'
  | 'dash'
  | 'slash_high'
  | 'slash_mid'
  | 'slash_low'
  | 'rising_cut'
  | 'overhead_windup'
  | 'overhead_chop'
  | 'thrust'
  | 'spin_cut'
  | 'jump_slash'
  | 'parry'
  | 'hurt'
  | 'ko';

interface Pose3D {
  pelvisY: number;
  pelvisRotX: number;
  pelvisRotY: number;
  pelvisRotZ: number;
  torsoRotX: number;
  torsoRotY: number;
  torsoRotZ: number;
  headRotY: number;
  headRotZ: number;
  hipLX: number;
  hipLZ: number;
  kneeLZ: number;
  hipRX: number;
  hipRZ: number;
  kneeRZ: number;
  shLX: number;
  shLY: number;
  shLZ: number;
  elLZ: number;
  shRX: number;
  shRY: number;
  shRZ: number;
  elRZ: number;
  wepX: number;
  wepY: number;
  wepZ: number;
}

// Fighters face +X in local space (mirror via model.rotation.y = Math.PI for enemies facing -X).
// High-drama aggressive Shadow Knight hack-and-slash silhouettes: low crouches, wide lunges, huge weapon arcs.
export const POSES_3D: Record<Pose3DId, Pose3D> = {
  idle: {
    pelvisY: 0.9, pelvisRotX: 0, pelvisRotY: -0.24, pelvisRotZ: -0.06,
    torsoRotX: 0.04, torsoRotY: 0.22, torsoRotZ: -0.18,
    headRotY: 0.08, headRotZ: 0.16,
    hipLX: -0.08, hipLZ: 0.44, kneeLZ: -0.58,
    hipRX: 0.08, hipRZ: -0.42, kneeRZ: -0.4,
    shLX: 0.28, shLY: 0.12, shLZ: 0.56, elLZ: 0.88,
    shRX: -0.24, shRY: -0.28, shRZ: -0.55, elRZ: 0.48,
    wepX: 0.08, wepY: 0.15, wepZ: -0.78,
  },
  run: {
    pelvisY: 0.84, pelvisRotX: 0, pelvisRotY: -0.16, pelvisRotZ: -0.32,
    torsoRotX: 0, torsoRotY: 0.2, torsoRotZ: -0.34,
    headRotY: 0, headRotZ: 0.42,
    hipLX: -0.06, hipLZ: 0.72, kneeLZ: -0.74,
    hipRX: 0.06, hipRZ: -0.72, kneeRZ: -0.48,
    shLX: 0.24, shLY: 0, shLZ: 0.7, elLZ: 0.7,
    shRX: -0.22, shRY: 0, shRZ: -0.95, elRZ: 0.42,
    wepX: 0, wepY: 0, wepZ: -0.72,
  },
  dash: {
    pelvisY: 0.76, pelvisRotX: 0, pelvisRotY: -0.34, pelvisRotZ: -0.42,
    torsoRotX: 0, torsoRotY: 0.38, torsoRotZ: -0.44,
    headRotY: -0.05, headRotZ: 0.54,
    hipLX: -0.08, hipLZ: 0.88, kneeLZ: -0.92,
    hipRX: 0.08, hipRZ: -0.92, kneeRZ: -0.22,
    shLX: 0.26, shLY: 0.22, shLZ: 0.96, elLZ: 0.48,
    shRX: -0.22, shRY: -0.15, shRZ: -1.32, elRZ: 0.22,
    wepX: 0, wepY: 0.08, wepZ: -0.42,
  },
  slash_high: {
    pelvisY: 0.84, pelvisRotX: 0, pelvisRotY: 0.34, pelvisRotZ: -0.22,
    torsoRotX: 0, torsoRotY: 0.58, torsoRotZ: -0.26,
    headRotY: -0.58, headRotZ: 0.28,
    hipLX: -0.08, hipLZ: 0.68, kneeLZ: -0.62,
    hipRX: 0.08, hipRZ: -0.68, kneeRZ: -0.28,
    shLX: 0.3, shLY: -0.3, shLZ: -0.72, elLZ: 0.58,
    shRX: -0.18, shRY: 0.48, shRZ: 1.58, elRZ: 0.1,
    wepX: 0.08, wepY: 0.08, wepZ: 0.1,
  },
  slash_mid: {
    pelvisY: 0.8, pelvisRotX: 0, pelvisRotY: 0.46, pelvisRotZ: -0.26,
    torsoRotX: 0, torsoRotY: 0.72, torsoRotZ: -0.3,
    headRotY: -0.74, headRotZ: 0.28,
    hipLX: -0.1, hipLZ: 0.76, kneeLZ: -0.72,
    hipRX: 0.1, hipRZ: -0.74, kneeRZ: -0.2,
    shLX: 0.28, shLY: -0.25, shLZ: -0.9, elLZ: 0.45,
    shRX: -0.16, shRY: 0.55, shRZ: 1.35, elRZ: 0.06,
    wepX: 0, wepY: 0, wepZ: 0.24,
  },
  slash_low: {
    pelvisY: 0.68, pelvisRotX: 0, pelvisRotY: 0.4, pelvisRotZ: -0.34,
    torsoRotX: 0.08, torsoRotY: 0.54, torsoRotZ: -0.4,
    headRotY: -0.56, headRotZ: 0.38,
    hipLX: -0.12, hipLZ: 1.04, kneeLZ: -1.1,
    hipRX: 0.12, hipRZ: -0.9, kneeRZ: -0.22,
    shLX: 0.25, shLY: -0.2, shLZ: -0.74, elLZ: 0.62,
    shRX: -0.24, shRY: 0.32, shRZ: 0.94, elRZ: 0.12,
    wepX: 0, wepY: -0.1, wepZ: 0.42,
  },
  rising_cut: {
    pelvisY: 0.98, pelvisRotX: 0, pelvisRotY: 0.28, pelvisRotZ: 0.14,
    torsoRotX: -0.05, torsoRotY: 0.48, torsoRotZ: 0.14,
    headRotY: -0.48, headRotZ: -0.12,
    hipLX: -0.08, hipLZ: 0.42, kneeLZ: -0.26,
    hipRX: 0.08, hipRZ: -0.58, kneeRZ: -0.36,
    shLX: 0.28, shLY: -0.1, shLZ: -0.48, elLZ: 0.68,
    shRX: -0.14, shRY: 0.3, shRZ: 2.42, elRZ: 0.16,
    wepX: 0, wepY: 0, wepZ: 0.22,
  },
  overhead_windup: {
    pelvisY: 0.88, pelvisRotX: 0, pelvisRotY: -0.52, pelvisRotZ: 0.2,
    torsoRotX: 0, torsoRotY: -0.58, torsoRotZ: 0.28,
    headRotY: 0.56, headRotZ: -0.22,
    hipLX: -0.1, hipLZ: 0.48, kneeLZ: -0.48,
    hipRX: 0.1, hipRZ: -0.52, kneeRZ: -0.38,
    shLX: 0.28, shLY: 0.42, shLZ: 2.32, elLZ: 0.8,
    shRX: -0.26, shRY: -0.42, shRZ: 2.58, elRZ: 0.88,
    wepX: 0, wepY: 0, wepZ: 0.92,
  },
  overhead_chop: {
    pelvisY: 0.74, pelvisRotX: 0, pelvisRotY: 0.24, pelvisRotZ: -0.34,
    torsoRotX: 0, torsoRotY: 0.36, torsoRotZ: -0.44,
    headRotY: -0.34, headRotZ: 0.44,
    hipLX: -0.1, hipLZ: 0.88, kneeLZ: -0.84,
    hipRX: 0.1, hipRZ: -0.82, kneeRZ: -0.2,
    shLX: 0.32, shLY: 0.18, shLZ: 0.95, elLZ: 0.32,
    shRX: -0.2, shRY: 0.16, shRZ: 1.06, elRZ: 0.08,
    wepX: 0, wepY: 0, wepZ: -0.16,
  },
  thrust: {
    pelvisY: 0.78, pelvisRotX: 0, pelvisRotY: 0.48, pelvisRotZ: -0.34,
    torsoRotX: 0, torsoRotY: 0.66, torsoRotZ: -0.44,
    headRotY: -0.7, headRotZ: 0.46,
    hipLX: -0.1, hipLZ: 0.92, kneeLZ: -0.82,
    hipRX: 0.1, hipRZ: -0.98, kneeRZ: -0.14,
    shLX: 0.3, shLY: -0.2, shLZ: -1.04, elLZ: 0.34,
    shRX: -0.12, shRY: 0.32, shRZ: 1.58, elRZ: 0.04,
    wepX: 0, wepY: 0, wepZ: 0.0,
  },
  spin_cut: {
    pelvisY: 0.84, pelvisRotX: 0, pelvisRotY: 0.68, pelvisRotZ: -0.18,
    torsoRotX: 0, torsoRotY: 0.9, torsoRotZ: -0.2,
    headRotY: -0.82, headRotZ: 0.18,
    hipLX: -0.08, hipLZ: 0.62, kneeLZ: -0.56,
    hipRX: 0.08, hipRZ: -0.62, kneeRZ: -0.32,
    shLX: 0.34, shLY: -0.3, shLZ: -0.98, elLZ: 0.42,
    shRX: -0.2, shRY: 0.72, shRZ: 1.52, elRZ: 0.04,
    wepX: 0, wepY: 0.18, wepZ: 0.12,
  },
  jump_slash: {
    pelvisY: 1.04, pelvisRotX: 0, pelvisRotY: 0.36, pelvisRotZ: -0.24,
    torsoRotX: 0, torsoRotY: 0.52, torsoRotZ: -0.26,
    headRotY: -0.48, headRotZ: 0.24,
    hipLX: -0.12, hipLZ: 1.12, kneeLZ: -1.24,
    hipRX: 0.12, hipRZ: -0.58, kneeRZ: -0.88,
    shLX: 0.32, shLY: -0.2, shLZ: -0.78, elLZ: 0.44,
    shRX: -0.18, shRY: 0.4, shRZ: 1.44, elRZ: 0.06,
    wepX: 0, wepY: 0, wepZ: 0.05,
  },
  parry: {
    pelvisY: 0.84, pelvisRotX: 0, pelvisRotY: -0.24, pelvisRotZ: 0.08,
    torsoRotX: 0, torsoRotY: 0.18, torsoRotZ: 0.06,
    headRotY: -0.1, headRotZ: -0.06,
    hipLX: -0.08, hipLZ: 0.58, kneeLZ: -0.6,
    hipRX: 0.08, hipRZ: -0.6, kneeRZ: -0.32,
    shLX: 0.28, shLY: 0.25, shLZ: 1.18, elLZ: 0.88,
    shRX: -0.22, shRY: -0.25, shRZ: 1.44, elRZ: 0.9,
    wepX: 0.25, wepY: 0.15, wepZ: 1.18,
  },
  hurt: {
    pelvisY: 0.86, pelvisRotX: 0, pelvisRotY: -0.2, pelvisRotZ: 0.3,
    torsoRotX: 0, torsoRotY: -0.26, torsoRotZ: 0.46,
    headRotY: 0.12, headRotZ: 0.28,
    hipLX: -0.06, hipLZ: 0.36, kneeLZ: -0.32,
    hipRX: 0.06, hipRZ: -0.66, kneeRZ: -0.54,
    shLX: 0.32, shLY: 0.1, shLZ: 0.62, elLZ: 1.1,
    shRX: -0.28, shRY: -0.1, shRZ: -0.28, elRZ: 1.15,
    wepX: 0, wepY: 0, wepZ: -0.38,
  },
  ko: {
    pelvisY: 0.32, pelvisRotX: 0, pelvisRotY: -0.15, pelvisRotZ: 1.32,
    torsoRotX: 0, torsoRotY: 0.0, torsoRotZ: 0.28,
    headRotY: 0, headRotZ: 0.22,
    hipLX: -0.12, hipLZ: 0.22, kneeLZ: -0.45,
    hipRX: 0.12, hipRZ: -0.18, kneeRZ: -0.2,
    shLX: 0.4, shLY: 0, shLZ: -0.35, elLZ: 0.55,
    shRX: -0.4, shRY: 0, shRZ: -0.45, elRZ: 0.4,
    wepX: 0, wepY: 0, wepZ: -0.9,
  },
};

const TRAIL_SEGMENTS = 18;
const _tmpBase = new THREE.Vector3();
const _tmpTip = new THREE.Vector3();
const _quatZero = new THREE.Quaternion();

export interface Fighter3D {
  root: THREE.Group;
  model: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  hipL: THREE.Group;
  kneeL: THREE.Group;
  hipR: THREE.Group;
  kneeR: THREE.Group;
  shL: THREE.Group;
  elL: THREE.Group;
  shR: THREE.Group;
  elR: THREE.Group;
  weaponPivot: THREE.Group;
  bladeBase: THREE.Object3D;
  bladeTip: THREE.Object3D;
  scarfSegments: THREE.Mesh[];
  kitsuneTails: THREE.Group[];
  shadowDisc: THREE.Mesh;
  hitFlashMaterials: THREE.MeshStandardMaterial[];
  baseEmissiveColors: number[];
  baseEmissiveInts: number[];
  rimShellMat: THREE.ShaderMaterial;
  bladeEdgeMat: THREE.MeshBasicMaterial | null;
  bladeAuraMat: THREE.MeshBasicMaterial | null;
  bladeGlowSprite: THREE.Sprite | null;
  eyeGlowSprite: THREE.Sprite;
  bossHalo: THREE.Group | null;
  trailMesh: THREE.Mesh;
  trailGeo: THREE.BufferGeometry;
  trailMat: THREE.MeshBasicMaterial;
  trailPoints: {bx: number; by: number; bz: number; tx: number; ty: number; tz: number; a: number}[];
  currentPose: Pose3D;
  targetPose: Pose3DId;
  hurtFlash: number;
  baseScale: number;
  isHero: boolean;
  facingDir: 1 | -1;
}

function makeCurvedGreatswordGeo(
  length: number,
  baseW: number,
  tipW: number,
  thickness: number,
  curve: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -baseW * 0.42);
  shape.quadraticCurveTo(length * 0.58, -tipW * 0.52 + curve * 0.4, length * 0.88, -tipW * 0.25 + curve * 0.82);
  shape.lineTo(length, curve + tipW * 0.35);
  shape.quadraticCurveTo(length * 0.62, tipW * 0.68 + curve * 0.55, 0, baseW * 0.46);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.42,
    bevelSize: baseW * 0.08,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.translate(0, 0, -thickness * 0.5);
  geo.rotateZ(Math.PI * 0.5);
  return geo;
}

function makeAngularPauldronGeo(scale = 1): THREE.BufferGeometry {
  // Swept jagged dark-fantasy knight pauldron (NOT a flat box!)
  const shape = new THREE.Shape();
  shape.moveTo(-0.14 * scale, 0.02 * scale);
  shape.lineTo(-0.04 * scale, 0.14 * scale);
  shape.lineTo(0.18 * scale, 0.11 * scale);
  shape.lineTo(0.28 * scale, 0.04 * scale);
  shape.lineTo(0.16 * scale, -0.04 * scale);
  shape.lineTo(0.24 * scale, -0.14 * scale);
  shape.lineTo(0.06 * scale, -0.12 * scale);
  shape.lineTo(-0.12 * scale, -0.1 * scale);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.15 * scale,
    bevelEnabled: true,
    bevelThickness: 0.028 * scale,
    bevelSize: 0.02 * scale,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.075 * scale);
  return geo;
}

function makeTaperedLimbGeo(len: number, rTop: number, rBot: number, radial = 10): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(rBot * 0.88, -len * 0.07),
    new THREE.Vector2(rBot, -len * 0.24),
    new THREE.Vector2((rBot + rTop) * 0.54, -len * 0.65),
    new THREE.Vector2(rTop, -len * 0.88),
    new THREE.Vector2(rTop * 0.84, -len),
    new THREE.Vector2(0.001, -len),
  ];
  pts.reverse();
  const geo = new THREE.LatheGeometry(pts, radial);
  geo.computeVertexNormals();
  return geo;
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
  g.addColorStop(0.5, 'rgba(0, 0, 0, 0.48)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let sharedShadowTex: THREE.CanvasTexture | null = null;
function getContactShadowTexture(): THREE.CanvasTexture {
  if (!sharedShadowTex) sharedShadowTex = makeContactShadowTexture();
  return sharedShadowTex;
}

let sharedGlowTex: THREE.CanvasTexture | null = null;
export function getSoftGlowTexture(): THREE.CanvasTexture {
  if (sharedGlowTex) return sharedGlowTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.18, 'rgba(255, 255, 255, 0.78)');
  g.addColorStop(0.48, 'rgba(255, 255, 255, 0.24)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  sharedGlowTex = new THREE.CanvasTexture(c);
  sharedGlowTex.colorSpace = THREE.SRGBColorSpace;
  return sharedGlowTex;
}

// Pure GLSL Fresnel rim-glow shader (100% version-safe across Three.js & SwiftShader)
// Gives every obsidian fighter razor-sharp backlit Shadow Knight silhouette glow!
function makeFresnelRimMaterial(colorHex: number, power = 2.6, intensity = 0.85): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: {value: new THREE.Color(colorHex)},
      uPower: {value: power},
      uIntensity: {value: intensity},
    },
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uPower;
      uniform float uIntensity;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        float rim = 1.0 - max(dot(vNormalView, vViewDir), 0.0);
        float a = pow(rim, uPower) * uIntensity;
        gl_FragColor = vec4(uColor * a, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

function addRimShell(mesh: THREE.Mesh, rimMat: THREE.ShaderMaterial, grow = 1.035): void {
  const shell = new THREE.Mesh(mesh.geometry, rimMat);
  shell.scale.setScalar(grow);
  mesh.add(shell);
}

export function buildFighter3D(opts: {
  isHero: boolean;
  enemy?: EnemyArchetype;
  facingDir: 1 | -1;
}): Fighter3D {
  const {isHero, enemy, facingDir} = opts;
  const isBoss = enemy?.kind === 'boss';
  // True Shadow Knight Play Store boss scale: towering demons dwarfing the agile hero!
  const baseScale = isHero
    ? 1.02
    : isBoss
      ? Math.min(1.66, (enemy?.scale ?? 1.5) * 1.06)
      : (enemy?.scale ?? 1.0) * 0.98;

  // Authentic Shadow Knight Play Store palette:
  // DEEP PITCH-BLACK OBSIDIAN silhouettes + razor-bright NEON energy eyes, rune rims, scarves & weapons!
  const obsidianBody = isHero ? 0x05070e : isBoss ? 0x07040a : 0x06080f;
  const underHex = 0x030408;
  const accentHex = isHero ? 0x22d3ee : new THREE.Color(enemy?.accentColor ?? '#ff2d55').getHex();
  const scarfHex = isHero ? 0xe11d48 : isBoss ? accentHex : new THREE.Color(enemy?.accentColor ?? '#dc2626').getHex();
  const rimHex = isHero ? 0x38bdf8 : isBoss ? accentHex : new THREE.Color(enemy?.accentColor ?? '#f43f5e').getHex();
  const eyeHex = isHero ? 0x38f9ff : isBoss ? 0xff2a55 : accentHex;

  // Deep matte-satin obsidian armor so bodies read as crisp dark silhouettes against bright mist
  const armorMat = new THREE.MeshStandardMaterial({
    color: obsidianBody,
    roughness: 0.42,
    metalness: 0.62,
  });
  const underMat = new THREE.MeshStandardMaterial({
    color: underHex,
    roughness: 0.72,
    metalness: 0.25,
  });
  const clothMat = new THREE.MeshStandardMaterial({
    color: scarfHex,
    emissive: scarfHex,
    emissiveIntensity: isHero ? 0.42 : isBoss ? 0.32 : 0.16,
    roughness: 0.65,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: isHero ? 0x1e293b : 0x1c1926,
    emissive: accentHex,
    emissiveIntensity: isHero ? 0.65 : isBoss ? 0.75 : 0.35,
    roughness: 0.28,
    metalness: 0.85,
  });
  const eyeMat = new THREE.MeshBasicMaterial({color: eyeHex});
  const bladeCoreMat = new THREE.MeshStandardMaterial({
    color: 0x0b0f19,
    emissive: accentHex,
    emissiveIntensity: isHero ? 0.45 : isBoss ? 0.55 : 0.28,
    roughness: 0.16,
    metalness: 0.94,
  });
  const bladeEdgeMat = new THREE.MeshBasicMaterial({
    color: isHero ? 0x67e8f9 : accentHex,
  });
  const hiltMat = new THREE.MeshStandardMaterial({
    color: 0x090a0f,
    roughness: 0.85,
    metalness: 0.1,
  });

  // Fresnel rim-glow shell gives iconic Shadow Knight glowing dark outline against misty skies!
  const rimShellMat = makeFresnelRimMaterial(rimHex, isHero ? 2.5 : 2.8, isHero ? 0.95 : isBoss ? 1.05 : 0.62);

  const hitFlashMaterials = [armorMat, underMat, clothMat, trimMat];
  const baseEmissiveColors = hitFlashMaterials.map((m) => m.emissive.getHex());
  const baseEmissiveInts = hitFlashMaterials.map((m) => m.emissiveIntensity);

  const root = new THREE.Group();
  const model = new THREE.Group();
  model.scale.setScalar(baseScale);
  model.rotation.y = facingDir === 1 ? 0 : Math.PI;
  root.add(model);

  // Soft pitch-black grounding shadow on Y=0.018
  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85 * baseScale, 0.95 * baseScale),
    new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.82,
    })
  );
  shadowDisc.rotation.x = -Math.PI * 0.5;
  shadowDisc.position.y = 0.018;
  root.add(shadowDisc);

  // PELVIS + tattered waist battle-skirt (faulds)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.9, 0);
  model.add(pelvis);

  const waistMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.22, 10), underMat);
  waistMesh.scale.set(0.84, 1, 1.12);
  waistMesh.castShadow = true;
  pelvis.add(waistMesh);

  const obiMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.205, 0.09, 10), trimMat);
  obiMesh.scale.set(0.88, 1, 1.16);
  obiMesh.position.y = 0.04;
  pelvis.add(obiMesh);

  // Glowing front belt rune diamond
  const buckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), eyeMat);
  buckle.scale.set(0.45, 1.15, 0.95);
  buckle.position.set(0.175, 0.04, 0);
  pelvis.add(buckle);

  // Tapered jagged dark-knight waist tassets (battle-coat tails)
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const tasset = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.52, 4), armorMat);
    tasset.scale.set(0.32, 1, 1.05);
    tasset.position.set(Math.cos(angle) * 0.18, -0.22, Math.sin(angle) * 0.2);
    tasset.rotation.x = Math.PI;
    tasset.rotation.y = angle;
    tasset.rotation.z = -0.22;
    tasset.castShadow = true;
    pelvis.add(tasset);
  }

  // Kitsune 5 glowing spirit tails
  const kitsuneTails: THREE.Group[] = [];
  if (enemy?.id === 'crimson_kitsune') {
    for (let i = 0; i < 5; i++) {
      const tailPivot = new THREE.Group();
      tailPivot.position.set(-0.22, 0.08, (i - 2) * 0.09);
      tailPivot.rotation.x = (i - 2) * 0.22;
      tailPivot.rotation.z = 0.6 + Math.abs(i - 2) * 0.12;
      const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.15, 1.28, 7), armorMat);
      tailMesh.scale.set(0.8, 1, 0.52);
      tailMesh.position.set(-0.34, 0.52, 0);
      tailMesh.rotation.z = 0.55;
      addRimShell(tailMesh, rimShellMat, 1.08);
      tailPivot.add(tailMesh);
      const tipMesh = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.36, 6), eyeMat);
      tipMesh.position.set(0, 0.56, 0);
      tailMesh.add(tipMesh);
      pelvis.add(tailPivot);
      kitsuneTails.push(tailPivot);
    }
  }

  // TORSO — sleek V-tapered Shadow Knight armored silhouette!
  const torso = new THREE.Group();
  torso.position.set(0, 0.1, 0);
  pelvis.add(torso);

  const chestShape = new THREE.Shape();
  chestShape.moveTo(-0.13, 0);
  chestShape.lineTo(0.13, 0);
  chestShape.lineTo(0.24, 0.44);
  chestShape.lineTo(0.17, 0.56);
  chestShape.lineTo(-0.17, 0.56);
  chestShape.lineTo(-0.23, 0.42);
  chestShape.closePath();
  const chestGeo = new THREE.ExtrudeGeometry(chestShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.036,
    bevelSegments: 2,
  });
  chestGeo.translate(0, 0, -0.13);
  chestGeo.rotateY(Math.PI * 0.5);
  const chestMesh = new THREE.Mesh(chestGeo, armorMat);
  chestMesh.castShadow = true;
  addRimShell(chestMesh, rimShellMat, 1.045);
  torso.add(chestMesh);

  // Sharp glowing chest rune core (signature Shadow Knight glowing chest ember)
  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), eyeMat);
  chestCore.scale.set(0.4, 1.5, 0.85);
  chestCore.position.set(0.21, 0.38, 0);
  torso.add(chestCore);

  // Jagged glowing back spines / wing fins for Bosses!
  if (isBoss) {
    for (const side of [-1, 1]) {
      for (let s = 0; s < 3; s++) {
        const wingSpike = new THREE.Mesh(new THREE.ConeGeometry(0.08 - s * 0.012, 0.92 - s * 0.14, 5), armorMat);
        wingSpike.position.set(-0.24 - s * 0.08, 0.52 - s * 0.1, side * (0.24 + s * 0.08));
        wingSpike.rotation.z = 0.78 + s * 0.24;
        wingSpike.rotation.x = side * (0.45 + s * 0.15);
        addRimShell(wingSpike, rimShellMat, 1.08);
        torso.add(wingSpike);
      }
    }
  }

  // Rotating arcane sigil halo behind Bosses (makes Play Store boss shots pop!)
  let bossHalo: THREE.Group | null = null;
  if (isBoss) {
    bossHalo = new THREE.Group();
    bossHalo.position.set(-0.34, 0.58, 0);
    bossHalo.rotation.y = Math.PI * 0.5;
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.03, 8, 32),
      new THREE.MeshBasicMaterial({
        color: accentHex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.018, 6, 6),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      })
    );
    bossHalo.add(outerRing, innerRing);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), eyeMat);
      orb.position.set(Math.cos(a) * 0.84, Math.sin(a) * 0.84, 0);
      bossHalo.add(orb);
    }
    torso.add(bossHalo);
  }

  // High collar scarf wrap around neck
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.195, 0.15, 10), isHero ? clothMat : trimMat);
  collar.position.set(0, 0.57, 0);
  torso.add(collar);

  // Iconic ultra-long billowing Shadow Knight SCARF (hero: crimson 7-segment streaming ribbon!)
  const scarfSegments: THREE.Mesh[] = [];
  const segCount = isHero ? 7 : isBoss ? 6 : 3;
  for (let i = 0; i < segCount; i++) {
    const segW = isBoss ? 0.56 + i * 0.06 : isHero ? 0.21 - i * 0.018 : 0.13 - i * 0.016;
    const segL = isBoss ? 0.42 : isHero ? 0.36 : 0.26;
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(segL, isHero ? 0.024 : 0.03, segW),
      clothMat
    );
    seg.position.set(-0.2 - i * (segL * 0.84), 0.56 - i * 0.07, 0);
    seg.rotation.z = 0.22 + i * 0.1;
    torso.add(seg);
    scarfSegments.push(seg);
  }

  // HEAD — sleek pointed Shadow Knight Hood/Helm (NO flat straw hat, NO boring sphere!)
  const head = new THREE.Group();
  head.position.set(0, 0.64, 0);
  torso.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), armorMat);
  cranium.scale.set(1.08, 1.15, 0.94);
  cranium.position.y = 0.15;
  addRimShell(cranium, rimShellMat, 1.07);
  head.add(cranium);

  // Razor-sharp glowing fighting-game slit eyes + bright horizontal flare sprite!
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.026, 0.075), eyeMat);
    eye.position.set(0.148, 0.16, side * 0.046);
    eye.rotation.x = side * -0.22;
    eye.rotation.z = 0.14;
    head.add(eye);
  }

  const eyeGlowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getSoftGlowTexture(),
      color: eyeHex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: isHero ? 0.92 : isBoss ? 0.95 : 0.65,
      depthWrite: false,
    })
  );
  eyeGlowSprite.scale.set(isHero ? 0.72 : isBoss ? 0.9 : 0.48, isHero ? 0.22 : 0.28, 1);
  eyeGlowSprite.position.set(0.19, 0.16, 0);
  head.add(eyeGlowSprite);

  if (isHero) {
    // Sleek Shadow Knight pointed dark-knight helm + twin swept energy blade-horns!
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.42, 4), armorMat);
    crest.scale.set(0.85, 1, 0.48);
    crest.position.set(-0.14, 0.3, 0);
    crest.rotation.z = 1.08;
    addRimShell(crest, rimShellMat, 1.08);
    head.add(crest);

    for (const side of [-1, 1]) {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.38, 4), armorMat);
      fin.scale.set(1, 1, 0.48);
      fin.position.set(-0.04, 0.31, side * 0.1);
      fin.rotation.z = 0.85;
      fin.rotation.x = side * -0.35;
      addRimShell(fin, rimShellMat, 1.1);
      head.add(fin);

      const finEdge = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.24, 0.018), eyeMat);
      finEdge.position.set(0.03, 0.06, 0);
      fin.add(finEdge);
    }

    // Glowing V-visor chin guard
    const visor = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.18, 4), armorMat);
    visor.position.set(0.075, 0.09, 0);
    visor.rotation.z = -Math.PI * 0.52;
    head.add(visor);
  } else if (enemy?.id === 'crimson_kitsune') {
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.32, 5), armorMat);
      ear.position.set(-0.01, 0.36, side * 0.095);
      ear.rotation.x = side * 0.22;
      ear.rotation.z = 0.18;
      addRimShell(ear, rimShellMat, 1.09);
      head.add(ear);
    }
  } else if (isBoss) {
    // Massive terrifying demonic Shadow Boss ram horns + crown spikes!
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 5), armorMat);
    crown.position.set(0, 0.36, 0);
    addRimShell(crown, rimShellMat, 1.08);
    head.add(crown);

    for (const side of [-1, 1]) {
      const hornBase = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.58, 6), armorMat);
      hornBase.position.set(0.06, 0.36, side * 0.14);
      hornBase.rotation.x = side * 0.55;
      hornBase.rotation.z = -0.32;
      addRimShell(hornBase, rimShellMat, 1.1);
      head.add(hornBase);

      const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.36, 6), eyeMat);
      hornTip.position.set(0.06, 0.32, 0);
      hornTip.rotation.z = -0.58;
      hornBase.add(hornTip);
    }
  } else {
    // Agile spiked shadow assassin/demon warrior hood
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.175, 0.44, 6), armorMat);
    hood.position.set(-0.1, 0.28, 0);
    hood.rotation.z = 0.72;
    addRimShell(hood, rimShellMat, 1.08);
    head.add(hood);

    for (const side of [-1, 1]) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.2, 5), trimMat);
      spike.position.set(0.04, 0.3, side * 0.095);
      spike.rotation.z = -0.35;
      spike.rotation.x = side * 0.38;
      head.add(spike);
    }
  }

  // Helper: sleek armored leg with pointed knee guard & razor greave
  const buildLeg = (side: 1 | -1) => {
    const hip = new THREE.Group();
    hip.position.set(0, -0.04, side * 0.14);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(makeTaperedLimbGeo(0.46, 0.125, 0.088, 10), underMat);
    thigh.castShadow = true;
    addRimShell(thigh, rimShellMat, 1.05);
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.45, 0);
    hip.add(knee);

    const kneeSpike = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.18, 4), trimMat);
    kneeSpike.position.set(0.085, 0.02, 0);
    kneeSpike.rotation.z = -1.25;
    knee.add(kneeSpike);

    const shin = new THREE.Mesh(makeTaperedLimbGeo(0.44, 0.092, 0.064, 10), armorMat);
    shin.castShadow = true;
    addRimShell(shin, rimShellMat, 1.06);
    knee.add(shin);

    const boot = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.32, 5), armorMat);
    boot.scale.set(0.75, 1, 1.15);
    boot.rotation.z = -Math.PI * 0.5;
    boot.position.set(0.11, -0.43, 0);
    knee.add(boot);

    return {hip, knee};
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // Helper: angular Shadow Knight arm with swept spiked pauldron & glowing rune bracer
  const pauldronGeo = makeAngularPauldronGeo(isBoss ? 1.22 : isHero ? 1.08 : 0.92);
  const buildArm = (side: 1 | -1) => {
    const sh = new THREE.Group();
    sh.position.set(0, 0.49, side * 0.27);
    torso.add(sh);

    const pauldron = new THREE.Mesh(pauldronGeo, armorMat);
    pauldron.position.set(0, 0.02, side * 0.07);
    pauldron.rotation.x = side * -0.42;
    pauldron.rotation.y = Math.PI * 0.5 * side;
    pauldron.castShadow = true;
    addRimShell(pauldron, rimShellMat, 1.08);
    sh.add(pauldron);

    const pRune = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.19), eyeMat);
    pRune.position.set(0.02, -0.02, 0);
    pauldron.add(pRune);

    const upperArm = new THREE.Mesh(makeTaperedLimbGeo(0.36, 0.082, 0.062, 10), underMat);
    addRimShell(upperArm, rimShellMat, 1.05);
    sh.add(upperArm);

    const el = new THREE.Group();
    el.position.set(0, -0.35, 0);
    sh.add(el);

    const foreArm = new THREE.Mesh(makeTaperedLimbGeo(0.34, 0.072, 0.052, 10), armorMat);
    addRimShell(foreArm, rimShellMat, 1.07);
    el.add(foreArm);

    const wristGlow = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 6, 12), eyeMat);
    wristGlow.rotation.x = Math.PI * 0.5;
    wristGlow.position.y = -0.28;
    el.add(wristGlow);

    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), armorMat);
    fist.position.set(0, -0.35, 0);
    el.add(fist);

    return {sh, el};
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // Off-hand jagged shadow shield for shield_bearer
  if (enemy?.weapon === 'shield') {
    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(-0.34, 0.54);
    shieldShape.lineTo(0.34, 0.54);
    shieldShape.lineTo(0.4, 0.08);
    shieldShape.lineTo(0, -0.58);
    shieldShape.lineTo(-0.4, 0.08);
    shieldShape.closePath();
    const sGeo = new THREE.ExtrudeGeometry(shieldShape, {depth: 0.07, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1});
    const shield = new THREE.Mesh(sGeo, armorMat);
    shield.position.set(0.06, -0.34, -0.1);
    shield.rotation.y = Math.PI * 0.5;
    addRimShell(shield, rimShellMat, 1.06);
    armL.el.add(shield);
  }

  // WEAPON — Oversized iconic Shadow Knight glowing greatsword / demon weapon!
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.35, 0);
  armR.el.add(weaponPivot);

  const bladeBase = new THREE.Object3D();
  const bladeTip = new THREE.Object3D();
  let bladeLength = isHero ? 2.02 : 1.55;

  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.42, 8), hiltMat);
  hilt.position.y = -0.09;
  weaponPivot.add(hilt);

  // Swept crossguard wings
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, 0.34), trimMat);
  guard.position.y = 0.11;
  weaponPivot.add(guard);

  const guardCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), eyeMat);
  guardCore.position.y = 0.11;
  weaponPivot.add(guardCore);

  let bladeAuraMat: THREE.MeshBasicMaterial | null = null;
  let bladeGlowSprite: THREE.Sprite | null = null;

  if (enemy?.weapon === 'kanabo' || enemy?.weapon === 'hammer') {
    bladeLength = 1.65;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 1.05, 8), hiltMat);
    shaft.position.y = 0.52;
    weaponPivot.add(shaft);
    const headMesh =
      enemy.weapon === 'hammer'
        ? new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.38), armorMat)
        : new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.08, 1.12, 8), armorMat);
    headMesh.position.y = enemy.weapon === 'hammer' ? 1.22 : 1.12;
    addRimShell(headMesh, rimShellMat, 1.08);
    weaponPivot.add(headMesh);
    const glowBand = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 8, 14), bladeEdgeMat);
    glowBand.rotation.x = Math.PI * 0.5;
    glowBand.position.y = 1.12;
    weaponPivot.add(glowBand);
  } else if (enemy?.weapon === 'spear' || enemy?.weapon === 'trident') {
    bladeLength = 2.25;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.85, 8), hiltMat);
    shaft.position.y = 0.92;
    weaponPivot.add(shaft);
    const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.56, 4), bladeEdgeMat);
    spearTip.scale.set(1, 1, 0.3);
    spearTip.position.y = 2.04;
    weaponPivot.add(spearTip);
  } else if (enemy?.weapon === 'fan') {
    bladeLength = 0.95;
    const fanMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.68, 12, Math.PI * 0.12, Math.PI * 0.76),
      bladeEdgeMat
    );
    fanMesh.position.y = 0.32;
    weaponPivot.add(fanMesh);
  } else {
    // Iconic wide obsidian-and-neon Shadow Knight greatsword / demon odachi!
    const isHeavy = isHero || enemy?.weapon === 'odachi' || enemy?.weapon === 'greatsword';
    bladeLength = isHero ? 2.04 : isBoss ? 2.25 : 1.48;
    const bladeGeo = makeCurvedGreatswordGeo(
      bladeLength,
      isHeavy ? 0.16 : 0.1,
      isHeavy ? 0.24 : 0.12,
      0.024,
      isHeavy ? 0.12 : 0.14
    );
    const bladeMesh = new THREE.Mesh(bladeGeo, bladeCoreMat);
    bladeMesh.position.y = 0.12;
    weaponPivot.add(bladeMesh);

    // Blazing razor energy edge line running full length of the blade
    const edgeStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, bladeLength * 0.98, 0.012),
      bladeEdgeMat
    );
    edgeStrip.position.set(0.095, bladeLength * 0.52 + 0.1, 0);
    edgeStrip.rotation.z = -0.055;
    weaponPivot.add(edgeStrip);
  }

  bladeBase.position.set(0, 0.14, 0);
  bladeTip.position.set(0, bladeLength + 0.1, 0);
  weaponPivot.add(bladeBase);
  weaponPivot.add(bladeTip);

  // Additive neon energy aura sheath + glowing blade tip bloom sprite
  bladeAuraMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: isHero ? 0.38 : isBoss ? 0.44 : 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const auraGeo = new THREE.CylinderGeometry(0.028, 0.095, bladeLength * 0.95, 8);
  const auraMesh = new THREE.Mesh(auraGeo, bladeAuraMat);
  auraMesh.position.y = bladeLength * 0.54 + 0.1;
  weaponPivot.add(auraMesh);

  bladeGlowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getSoftGlowTexture(),
      color: accentHex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: isHero ? 0.68 : isBoss ? 0.72 : 0.4,
      depthWrite: false,
    })
  );
  bladeGlowSprite.scale.set(isHero ? 1.15 : 1.0, isHero ? 1.15 : 1.0, 1);
  bladeGlowSprite.position.set(0, bladeLength * 0.78, 0);
  weaponPivot.add(bladeGlowSprite);

  // Live wide world-space 3D blade-ribbon trail mesh
  const trailPositions = new Float32Array(TRAIL_SEGMENTS * 2 * 3);
  const trailColors = new Float32Array(TRAIL_SEGMENTS * 2 * 3);
  const trailIndices: number[] = [];
  for (let i = 0; i < TRAIL_SEGMENTS - 1; i++) {
    const a = i * 2;
    const b = i * 2 + 1;
    const c = (i + 1) * 2;
    const d = (i + 1) * 2 + 1;
    trailIndices.push(a, b, c, b, d, c);
  }
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
  trailGeo.setAttribute('color', new THREE.BufferAttribute(trailColors, 3));
  trailGeo.setIndex(trailIndices);
  const trailMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const trailMesh = new THREE.Mesh(trailGeo, trailMat);
  trailMesh.frustumCulled = false;

  return {
    root,
    model,
    pelvis,
    torso,
    head,
    hipL: legL.hip,
    kneeL: legL.knee,
    hipR: legR.hip,
    kneeR: legR.knee,
    shL: armL.sh,
    elL: armL.el,
    shR: armR.sh,
    elR: armR.el,
    weaponPivot,
    bladeBase,
    bladeTip,
    scarfSegments,
    kitsuneTails,
    shadowDisc,
    hitFlashMaterials,
    baseEmissiveColors,
    baseEmissiveInts,
    rimShellMat,
    bladeEdgeMat,
    bladeAuraMat,
    bladeGlowSprite,
    eyeGlowSprite,
    bossHalo,
    trailMesh,
    trailGeo,
    trailMat,
    trailPoints: [],
    currentPose: {...POSES_3D.idle},
    targetPose: 'idle',
    hurtFlash: 0,
    baseScale,
    isHero,
    facingDir,
  };
}

export function snapFighterStrike3D(f: Fighter3D, fromPose: Pose3DId, toPose: Pose3DId): void {
  const from = POSES_3D[fromPose];
  (Object.keys(f.currentPose) as (keyof Pose3D)[]).forEach((k) => {
    f.currentPose[k] = f.currentPose[k] * 0.16 + from[k] * 0.84;
  });
  f.targetPose = toPose;
  if (f.trailPoints.length > 2) {
    f.trailPoints = f.trailPoints.slice(-1);
  }
}

export function updateFighter3D(
  f: Fighter3D,
  dt: number,
  time: number,
  opts: {
    pose: Pose3DId;
    speed: number;
    recordTrail: boolean;
    trailColor: THREE.Color;
    airY: number;
  }
): void {
  f.targetPose = opts.pose;
  const tgt = POSES_3D[opts.pose];
  const blend = 1 - Math.exp(-opts.speed * dt);
  (Object.keys(f.currentPose) as (keyof Pose3D)[]).forEach((k) => {
    f.currentPose[k] += (tgt[k] - f.currentPose[k]) * blend;
  });

  const p = f.currentPose;
  const breath = opts.pose === 'idle' ? Math.sin(time * (f.isHero ? 4.0 : 3.0)) * 0.032 : 0;

  f.pelvis.position.y = p.pelvisY + breath;
  f.pelvis.rotation.set(p.pelvisRotX, p.pelvisRotY, p.pelvisRotZ);
  f.torso.rotation.set(p.torsoRotX, p.torsoRotY, p.torsoRotZ + breath * 0.5);
  f.head.rotation.set(0, p.headRotY, p.headRotZ);

  f.hipL.rotation.set(p.hipLX, 0, p.hipLZ);
  f.kneeL.rotation.set(0, 0, p.kneeLZ);
  f.hipR.rotation.set(p.hipRX, 0, p.hipRZ);
  f.kneeR.rotation.set(0, 0, p.kneeRZ);

  f.shL.rotation.set(p.shLX, p.shLY, p.shLZ);
  f.elL.rotation.set(0, 0, p.elLZ);
  f.shR.rotation.set(p.shRX, p.shRY, p.shRZ);
  f.elR.rotation.set(0, 0, p.elRZ);
  f.weaponPivot.rotation.set(p.wepX, p.wepY, p.wepZ);

  // Dynamic billowing Shadow Knight scarf / cape physics
  const windBoost = opts.pose === 'dash' || opts.pose === 'run' || opts.recordTrail ? 0.34 : 0.08;
  for (let i = 0; i < f.scarfSegments.length; i++) {
    const seg = f.scarfSegments[i];
    const wave = Math.sin(time * 11.2 - i * 0.95) * (0.14 + i * 0.055);
    seg.rotation.z = 0.22 + i * 0.08 + wave + windBoost;
    seg.rotation.y = Math.cos(time * 6.4 - i * 0.72) * (0.09 + i * 0.03);
    seg.position.y = 0.56 - i * (f.isHero ? 0.052 : 0.075) + Math.sin(time * 10 - i) * 0.035;
  }

  for (let i = 0; i < f.kitsuneTails.length; i++) {
    f.kitsuneTails[i].rotation.x = (i - 2) * 0.24 + Math.sin(time * 4.2 + i * 0.85) * 0.16;
  }

  if (f.bossHalo) {
    f.bossHalo.rotation.z = time * 0.9;
  }

  // Sync hero/boss blade aura & Fresnel rim tint dynamically with active combo color!
  if (f.isHero) {
    f.rimShellMat.uniforms.uColor.value.copy(opts.trailColor);
    f.rimShellMat.uniforms.uIntensity.value = opts.recordTrail ? 1.45 : 0.95;
  }
  if (f.bladeEdgeMat) {
    f.bladeEdgeMat.color.copy(opts.trailColor);
  }
  if (f.bladeAuraMat) {
    f.bladeAuraMat.color.copy(opts.trailColor);
    f.bladeAuraMat.opacity = (opts.recordTrail ? 0.68 : 0.28) + Math.sin(time * 9) * 0.08;
  }
  if (f.bladeGlowSprite) {
    const sm = f.bladeGlowSprite.material as THREE.SpriteMaterial;
    sm.color.copy(opts.trailColor);
    sm.opacity = opts.recordTrail ? 0.95 : 0.5;
    const gs = opts.recordTrail ? 1.65 : 1.02;
    f.bladeGlowSprite.scale.set(gs, gs, 1);
  }

  // Contact shadow remains anchored firmly on floor Y = 0.018
  const airScale = Math.max(0.4, 1 - opts.airY * 0.24);
  f.shadowDisc.position.y = -opts.airY + 0.018;
  f.shadowDisc.scale.setScalar(airScale);
  (f.shadowDisc.material as THREE.MeshBasicMaterial).opacity = 0.82 * airScale;

  // Hit-flash white emissive pulse
  f.hurtFlash = Math.max(0, f.hurtFlash - dt * 4.8);
  for (let i = 0; i < f.hitFlashMaterials.length; i++) {
    const m = f.hitFlashMaterials[i];
    if (f.hurtFlash > 0.05) {
      m.emissive.setHex(0xffffff);
      m.emissiveIntensity = f.hurtFlash * 1.9;
    } else {
      m.emissive.setHex(f.baseEmissiveColors[i]);
      m.emissiveIntensity = f.baseEmissiveInts[i];
    }
  }

  // World-space swept 3D crescent ribbon trail
  f.root.updateMatrixWorld(true);
  f.bladeBase.getWorldPosition(_tmpBase);
  f.bladeTip.getWorldPosition(_tmpTip);

  for (const pt of f.trailPoints) {
    pt.a = Math.max(0, pt.a - dt * 4.6);
  }
  f.trailPoints = f.trailPoints.filter((pt) => pt.a > 0.02);

  if (opts.recordTrail) {
    f.trailPoints.push({
      bx: _tmpBase.x,
      by: _tmpBase.y,
      bz: _tmpBase.z,
      tx: _tmpTip.x,
      ty: _tmpTip.y,
      tz: _tmpTip.z,
      a: 1.0,
    });
    if (f.trailPoints.length > TRAIL_SEGMENTS) {
      f.trailPoints.shift();
    }
  }

  const posAttr = f.trailGeo.getAttribute('position') as THREE.BufferAttribute;
  const colAttr = f.trailGeo.getAttribute('color') as THREE.BufferAttribute;
  const n = f.trailPoints.length;
  if (n < 2) {
    f.trailMesh.visible = false;
  } else {
    f.trailMesh.visible = true;
    const c = opts.trailColor;
    for (let i = 0; i < TRAIL_SEGMENTS; i++) {
      const idx = Math.min(i, n - 1);
      const pt = f.trailPoints[idx];
      const vBase = i * 2;
      const vTip = i * 2 + 1;
      posAttr.setXYZ(vBase, pt.bx, pt.by, pt.bz);
      posAttr.setXYZ(vTip, pt.tx, pt.ty, pt.tz);
      const fade = i >= n ? 0 : pt.a * (i / Math.max(1, n - 1));
      colAttr.setXYZ(vBase, c.r * fade * 0.72, c.g * fade * 0.72, c.b * fade * 0.72);
      colAttr.setXYZ(
        vTip,
        Math.min(1, c.r * 0.45 + 0.62) * fade,
        Math.min(1, c.g * 0.45 + 0.62) * fade,
        Math.min(1, c.b * 0.45 + 0.62) * fade
      );
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  }
}

export function getBladeTipWorld(f: Fighter3D, out: THREE.Vector3): THREE.Vector3 {
  f.root.updateMatrixWorld(true);
  f.bladeTip.getWorldPosition(out);
  return out;
}

export function disposeFighter3D(f: Fighter3D): void {
  const seenGeo = new Set<THREE.BufferGeometry>();
  const seenMat = new Set<THREE.Material>();
  f.root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry && !seenGeo.has(mesh.geometry)) {
        seenGeo.add(mesh.geometry);
        mesh.geometry.dispose();
      }
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if (m && !seenMat.has(m)) {
          seenMat.add(m);
          m.dispose();
        }
      });
    } else if ((obj as THREE.Sprite).isSprite) {
      const sm = (obj as THREE.Sprite).material;
      if (sm && !seenMat.has(sm)) {
        seenMat.add(sm);
        sm.dispose();
      }
    }
  });
  f.trailGeo.dispose();
  f.trailMat.dispose();
  void _quatZero;
}
