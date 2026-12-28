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

// Fighters face +X in local space (mirror via root.rotation.y = Math.PI for enemies facing -X).
// All shoulder/hip angles use Z as the forward(+)/back(-) swing axis in side-scrolling Tekken plane,
// while Y adds real 3D martial-arts torso coil & depth!
export const POSES_3D: Record<Pose3DId, Pose3D> = {
  idle: {
    pelvisY: 0.94, pelvisRotX: 0, pelvisRotY: -0.28, pelvisRotZ: 0.04,
    torsoRotX: 0.06, torsoRotY: 0.22, torsoRotZ: -0.1,
    headRotY: 0.06, headRotZ: 0.08,
    hipLX: -0.1, hipLZ: 0.36, kneeLZ: -0.5,
    hipRX: 0.1, hipRZ: -0.34, kneeRZ: -0.38,
    shLX: 0.32, shLY: 0.1, shLZ: 0.48, elLZ: 0.95,
    shRX: -0.28, shRY: -0.35, shRZ: 0.25, elRZ: 1.05,
    wepX: 0.15, wepY: 0.2, wepZ: 0.55,
  },
  run: {
    pelvisY: 0.9, pelvisRotX: 0, pelvisRotY: -0.18, pelvisRotZ: -0.22,
    torsoRotX: 0, torsoRotY: 0.18, torsoRotZ: -0.28,
    headRotY: 0, headRotZ: 0.32,
    hipLX: -0.06, hipLZ: 0.65, kneeLZ: -0.68,
    hipRX: 0.06, hipRZ: -0.65, kneeRZ: -0.52,
    shLX: 0.25, shLY: 0, shLZ: 0.62, elLZ: 0.72,
    shRX: -0.22, shRY: 0, shRZ: -0.78, elRZ: 0.55,
    wepX: 0, wepY: 0, wepZ: -0.6,
  },
  dash: {
    pelvisY: 0.84, pelvisRotX: 0, pelvisRotY: -0.32, pelvisRotZ: -0.32,
    torsoRotX: 0, torsoRotY: 0.36, torsoRotZ: -0.36,
    headRotY: -0.05, headRotZ: 0.44,
    hipLX: -0.08, hipLZ: 0.78, kneeLZ: -0.82,
    hipRX: 0.08, hipRZ: -0.82, kneeRZ: -0.26,
    shLX: 0.28, shLY: 0.2, shLZ: 0.9, elLZ: 0.5,
    shRX: -0.22, shRY: -0.15, shRZ: -1.15, elRZ: 0.28,
    wepX: 0, wepY: 0.1, wepZ: -0.35,
  },
  slash_high: {
    pelvisY: 0.88, pelvisRotX: 0, pelvisRotY: 0.28, pelvisRotZ: -0.18,
    torsoRotX: 0, torsoRotY: 0.55, torsoRotZ: -0.22,
    headRotY: -0.55, headRotZ: 0.22,
    hipLX: -0.08, hipLZ: 0.62, kneeLZ: -0.58,
    hipRX: 0.08, hipRZ: -0.62, kneeRZ: -0.3,
    shLX: 0.3, shLY: -0.3, shLZ: -0.65, elLZ: 0.6,
    shRX: -0.22, shRY: 0.45, shRZ: 1.55, elRZ: 0.12,
    wepX: 0.08, wepY: 0.1, wepZ: 0.08,
  },
  slash_mid: {
    pelvisY: 0.84, pelvisRotX: 0, pelvisRotY: 0.42, pelvisRotZ: -0.22,
    torsoRotX: 0, torsoRotY: 0.68, torsoRotZ: -0.28,
    headRotY: -0.72, headRotZ: 0.25,
    hipLX: -0.1, hipLZ: 0.72, kneeLZ: -0.68,
    hipRX: 0.1, hipRZ: -0.68, kneeRZ: -0.24,
    shLX: 0.28, shLY: -0.25, shLZ: -0.85, elLZ: 0.5,
    shRX: -0.18, shRY: 0.52, shRZ: 1.32, elRZ: 0.08,
    wepX: 0, wepY: 0, wepZ: 0.22,
  },
  slash_low: {
    pelvisY: 0.72, pelvisRotX: 0, pelvisRotY: 0.38, pelvisRotZ: -0.3,
    torsoRotX: 0.08, torsoRotY: 0.52, torsoRotZ: -0.38,
    headRotY: -0.55, headRotZ: 0.35,
    hipLX: -0.12, hipLZ: 0.98, kneeLZ: -1.04,
    hipRX: 0.12, hipRZ: -0.85, kneeRZ: -0.24,
    shLX: 0.25, shLY: -0.2, shLZ: -0.7, elLZ: 0.65,
    shRX: -0.25, shRY: 0.3, shRZ: 0.92, elRZ: 0.14,
    wepX: 0, wepY: -0.1, wepZ: 0.42,
  },
  rising_cut: {
    pelvisY: 0.98, pelvisRotX: 0, pelvisRotY: 0.24, pelvisRotZ: 0.12,
    torsoRotX: -0.05, torsoRotY: 0.44, torsoRotZ: 0.12,
    headRotY: -0.45, headRotZ: -0.1,
    hipLX: -0.08, hipLZ: 0.38, kneeLZ: -0.28,
    hipRX: 0.08, hipRZ: -0.52, kneeRZ: -0.38,
    shLX: 0.28, shLY: -0.1, shLZ: -0.45, elLZ: 0.7,
    shRX: -0.16, shRY: 0.28, shRZ: 2.38, elRZ: 0.18,
    wepX: 0, wepY: 0, wepZ: 0.25,
  },
  overhead_windup: {
    pelvisY: 0.9, pelvisRotX: 0, pelvisRotY: -0.48, pelvisRotZ: 0.16,
    torsoRotX: 0, torsoRotY: -0.55, torsoRotZ: 0.24,
    headRotY: 0.55, headRotZ: -0.18,
    hipLX: -0.1, hipLZ: 0.45, kneeLZ: -0.45,
    hipRX: 0.1, hipRZ: -0.48, kneeRZ: -0.4,
    shLX: 0.28, shLY: 0.42, shLZ: 2.25, elLZ: 0.85,
    shRX: -0.26, shRY: -0.42, shRZ: 2.48, elRZ: 0.95,
    wepX: 0, wepY: 0, wepZ: 0.85,
  },
  overhead_chop: {
    pelvisY: 0.78, pelvisRotX: 0, pelvisRotY: 0.22, pelvisRotZ: -0.28,
    torsoRotX: 0, torsoRotY: 0.32, torsoRotZ: -0.38,
    headRotY: -0.32, headRotZ: 0.38,
    hipLX: -0.1, hipLZ: 0.82, kneeLZ: -0.78,
    hipRX: 0.1, hipRZ: -0.76, kneeRZ: -0.22,
    shLX: 0.32, shLY: 0.18, shLZ: 0.92, elLZ: 0.35,
    shRX: -0.22, shRY: 0.15, shRZ: 1.05, elRZ: 0.1,
    wepX: 0, wepY: 0, wepZ: -0.12,
  },
  thrust: {
    pelvisY: 0.82, pelvisRotX: 0, pelvisRotY: 0.44, pelvisRotZ: -0.3,
    torsoRotX: 0, torsoRotY: 0.62, torsoRotZ: -0.4,
    headRotY: -0.68, headRotZ: 0.42,
    hipLX: -0.1, hipLZ: 0.86, kneeLZ: -0.76,
    hipRX: 0.1, hipRZ: -0.92, kneeRZ: -0.16,
    shLX: 0.3, shLY: -0.2, shLZ: -0.98, elLZ: 0.38,
    shRX: -0.14, shRY: 0.32, shRZ: 1.56, elRZ: 0.04,
    wepX: 0, wepY: 0, wepZ: 0.0,
  },
  spin_cut: {
    pelvisY: 0.86, pelvisRotX: 0, pelvisRotY: 0.62, pelvisRotZ: -0.14,
    torsoRotX: 0, torsoRotY: 0.85, torsoRotZ: -0.16,
    headRotY: -0.78, headRotZ: 0.15,
    hipLX: -0.08, hipLZ: 0.56, kneeLZ: -0.52,
    hipRX: 0.08, hipRZ: -0.58, kneeRZ: -0.34,
    shLX: 0.34, shLY: -0.3, shLZ: -0.92, elLZ: 0.45,
    shRX: -0.22, shRY: 0.68, shRZ: 1.48, elRZ: 0.06,
    wepX: 0, wepY: 0.18, wepZ: 0.12,
  },
  jump_slash: {
    pelvisY: 1.02, pelvisRotX: 0, pelvisRotY: 0.32, pelvisRotZ: -0.18,
    torsoRotX: 0, torsoRotY: 0.48, torsoRotZ: -0.22,
    headRotY: -0.45, headRotZ: 0.2,
    hipLX: -0.12, hipLZ: 1.05, kneeLZ: -1.18,
    hipRX: 0.12, hipRZ: -0.52, kneeRZ: -0.82,
    shLX: 0.32, shLY: -0.2, shLZ: -0.72, elLZ: 0.48,
    shRX: -0.2, shRY: 0.38, shRZ: 1.38, elRZ: 0.08,
    wepX: 0, wepY: 0, wepZ: 0.05,
  },
  parry: {
    pelvisY: 0.88, pelvisRotX: 0, pelvisRotY: -0.22, pelvisRotZ: 0.08,
    torsoRotX: 0, torsoRotY: 0.16, torsoRotZ: 0.06,
    headRotY: -0.1, headRotZ: -0.06,
    hipLX: -0.08, hipLZ: 0.54, kneeLZ: -0.56,
    hipRX: 0.08, hipRZ: -0.56, kneeRZ: -0.34,
    shLX: 0.28, shLY: 0.25, shLZ: 1.15, elLZ: 0.88,
    shRX: -0.22, shRY: -0.25, shRZ: 1.42, elRZ: 0.92,
    wepX: 0.25, wepY: 0.15, wepZ: 1.18,
  },
  hurt: {
    pelvisY: 0.88, pelvisRotX: 0, pelvisRotY: -0.18, pelvisRotZ: 0.28,
    torsoRotX: 0, torsoRotY: -0.25, torsoRotZ: 0.42,
    headRotY: 0.12, headRotZ: 0.25,
    hipLX: -0.06, hipLZ: 0.32, kneeLZ: -0.28,
    hipRX: 0.06, hipRZ: -0.62, kneeRZ: -0.52,
    shLX: 0.32, shLY: 0.1, shLZ: 0.6, elLZ: 1.1,
    shRX: -0.28, shRY: -0.1, shRZ: -0.25, elRZ: 1.15,
    wepX: 0, wepY: 0, wepZ: -0.35,
  },
  ko: {
    pelvisY: 0.34, pelvisRotX: 0, pelvisRotY: -0.15, pelvisRotZ: 1.28,
    torsoRotX: 0, torsoRotY: 0.0, torsoRotZ: 0.25,
    headRotY: 0, headRotZ: 0.2,
    hipLX: -0.12, hipLZ: 0.22, kneeLZ: -0.45,
    hipRX: 0.12, hipRZ: -0.18, kneeRZ: -0.2,
    shLX: 0.4, shLY: 0, shLZ: -0.35, elLZ: 0.55,
    shRX: -0.4, shRY: 0, shRZ: -0.45, elRZ: 0.4,
    wepX: 0, wepY: 0, wepZ: -0.9,
  },
};

const TRAIL_SEGMENTS = 14;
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
  bladeGlowMat: THREE.MeshStandardMaterial;
  bladeAuraMat: THREE.MeshBasicMaterial | null;
  bladeGlowSprite: THREE.Sprite | null;
  bossHalo: THREE.Group | null;
  // Trail state
  trailMesh: THREE.Mesh;
  trailGeo: THREE.BufferGeometry;
  trailMat: THREE.MeshBasicMaterial;
  trailPoints: {bx: number; by: number; bz: number; tx: number; ty: number; tz: number; a: number}[];
  // Animation state
  currentPose: Pose3D;
  targetPose: Pose3DId;
  hurtFlash: number;
  baseScale: number;
  isHero: boolean;
  facingDir: 1 | -1;
}

function makeCurvedBladeGeo(length: number, width: number, thickness: number, curve: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -width * 0.45);
  shape.quadraticCurveTo(length * 0.55, -width * 0.5 + curve * 0.5, length, curve);
  shape.quadraticCurveTo(length * 0.55, width * 0.55 + curve * 0.55, 0, width * 0.45);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.45,
    bevelSize: width * 0.14,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.translate(0, 0, -thickness * 0.5);
  // Orient blade upward along +Y so hand grip connects cleanly to hilt
  geo.rotateZ(Math.PI * 0.5);
  return geo;
}

function makeTaperedLimbGeo(len: number, rTop: number, rBot: number, radial = 10): THREE.BufferGeometry {
  // Lathe silhouette for muscular contoured limbs rather than bare cylinders
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(rBot * 0.9, -len * 0.08),
    new THREE.Vector2(rBot, -len * 0.25),
    new THREE.Vector2((rBot + rTop) * 0.52, -len * 0.68),
    new THREE.Vector2(rTop, -len * 0.9),
    new THREE.Vector2(rTop * 0.85, -len),
    new THREE.Vector2(0.001, -len),
  ];
  // Re-order from bottom (-len) to top (0) for outward normals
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
  g.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  g.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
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
  g.addColorStop(0.22, 'rgba(255, 255, 255, 0.7)');
  g.addColorStop(0.55, 'rgba(255, 255, 255, 0.2)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  sharedGlowTex = new THREE.CanvasTexture(c);
  sharedGlowTex.colorSpace = THREE.SRGBColorSpace;
  return sharedGlowTex;
}

let sharedArmorTex: THREE.CanvasTexture | null = null;
function getArmorGrainTexture(): THREE.CanvasTexture {
  if (sharedArmorTex) return sharedArmorTex;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c8cfd8';
  ctx.fillRect(0, 0, size, size);
  // Subtle horizontal samurai lamellar armor bands + forged steel brush grain
  for (let y = 0; y < size; y += 24) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, y, size, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(0, y + 3, size, 2);
  }
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(Math.random() * size, Math.random() * size, 12 + Math.random() * 18, 1.5);
  }
  sharedArmorTex = new THREE.CanvasTexture(c);
  sharedArmorTex.colorSpace = THREE.SRGBColorSpace;
  sharedArmorTex.wrapS = THREE.RepeatWrapping;
  sharedArmorTex.wrapT = THREE.RepeatWrapping;
  return sharedArmorTex;
}

export function buildFighter3D(opts: {
  isHero: boolean;
  enemy?: EnemyArchetype;
  facingDir: 1 | -1;
}): Fighter3D {
  const {isHero, enemy, facingDir} = opts;
  const isBoss = enemy?.kind === 'boss';
  const baseScale = isHero ? 1.04 : isBoss ? Math.min(1.48, (enemy?.scale ?? 1.45) * 0.94) : (enemy?.scale ?? 1.0) * 0.96;

  // High-contrast Shadow Knight dark-fantasy palette: obsidian forged armor + blazing neon/gold emissives
  const armorHex = isHero ? 0x101724 : new THREE.Color(enemy?.primaryColor ?? '#283244').getHex();
  const accentHex = isHero ? 0xf59e0b : new THREE.Color(enemy?.accentColor ?? '#ef4444').getHex();
  const trimHex = isHero ? 0xf5b942 : isBoss ? 0xfbbf24 : 0x94a3b8;
  const underHex = isHero ? 0x070a10 : 0x0b0d12;
  const skinHex = isHero ? 0x131720 : isBoss ? 0x221216 : 0x1f222a;
  const eyeHex = isHero ? 0x38bdf8 : isBoss ? 0xff3b5c : accentHex;
  const bladeColorHex = isHero ? 0xf1f5f9 : isBoss ? 0xe0f2fe : 0xcbd5e1;

  const armorTex = getArmorGrainTexture();
  const armorMat = new THREE.MeshStandardMaterial({
    color: armorHex,
    map: armorTex,
    roughness: isHero ? 0.28 : 0.36,
    metalness: 0.82,
    emissive: isHero ? 0x0ea5e9 : isBoss ? accentHex : 0x000000,
    emissiveIntensity: isHero ? 0.08 : isBoss ? 0.14 : 0,
  });
  const underMat = new THREE.MeshStandardMaterial({
    color: underHex,
    roughness: 0.85,
    metalness: 0.08,
  });
  const clothMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: 0.78,
    metalness: 0.06,
    emissive: isBoss ? accentHex : 0x000000,
    emissiveIntensity: isBoss ? 0.16 : 0,
    side: THREE.DoubleSide,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: trimHex,
    roughness: 0.22,
    metalness: 0.94,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: skinHex,
    roughness: 0.65,
    metalness: 0.15,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: eyeHex,
    emissive: eyeHex,
    emissiveIntensity: 2.2,
    roughness: 0.2,
    metalness: 0.0,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: bladeColorHex,
    roughness: 0.14,
    metalness: 0.96,
    emissive: isHero ? 0xf59e0b : accentHex,
    emissiveIntensity: isHero ? 0.08 : 0.18,
  });
  const hiltMat = new THREE.MeshStandardMaterial({
    color: 0x3b2618,
    roughness: 0.88,
    metalness: 0.05,
  });

  const hitFlashMaterials = [armorMat, underMat, clothMat, trimMat, skinMat];
  const baseEmissiveColors = hitFlashMaterials.map((m) => m.emissive.getHex());
  const baseEmissiveInts = hitFlashMaterials.map((m) => m.emissiveIntensity);

  const root = new THREE.Group();
  const model = new THREE.Group();
  model.scale.setScalar(baseScale);
  model.rotation.y = facingDir === 1 ? 0 : Math.PI;
  root.add(model);

  // Soft contact shadow directly under fighter on Y=0.015
  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7 * baseScale, 0.92 * baseScale),
    new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.68,
    })
  );
  shadowDisc.rotation.x = -Math.PI * 0.5;
  shadowDisc.position.y = 0.018;
  root.add(shadowDisc);

  // PELVIS (Hips + Sash + Kusazuri Armored Thigh Skirts)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.94, 0);
  model.add(pelvis);

  const waistMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.21, 0.22, 12),
    underMat
  );
  waistMesh.scale.set(0.84, 1, 1.15);
  waistMesh.castShadow = true;
  pelvis.add(waistMesh);

  // Obi golden/crimson waist belt
  const obiMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.205, 0.215, 0.11, 12),
    clothMat
  );
  obiMesh.scale.set(0.86, 1, 1.18);
  obiMesh.position.y = 0.03;
  pelvis.add(obiMesh);

  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.12), trimMat);
  beltBuckle.position.set(0.175, 0.03, 0);
  pelvis.add(beltBuckle);

  // 4 layered kusazuri tasset armor plates around the waist
  for (let i = 0; i < 4; i++) {
    const tasset = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.24), armorMat);
    const angle = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    tasset.position.set(Math.cos(angle) * 0.19, -0.17, Math.sin(angle) * 0.22);
    tasset.rotation.y = -angle;
    tasset.rotation.z = 0.22;
    tasset.castShadow = true;
    pelvis.add(tasset);

    const trimStrip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.04, 0.25), trimMat);
    trimStrip.position.set(0, -0.14, 0);
    tasset.add(trimStrip);
  }

  // Kitsune 5 fanning 3D spirit tails!
  const kitsuneTails: THREE.Group[] = [];
  if (enemy?.id === 'crimson_kitsune') {
    for (let i = 0; i < 5; i++) {
      const tailPivot = new THREE.Group();
      tailPivot.position.set(-0.2, 0.06, (i - 2) * 0.08);
      tailPivot.rotation.x = (i - 2) * 0.22;
      tailPivot.rotation.z = 0.55 + Math.abs(i - 2) * 0.14;
      const tailMesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 1.05, 8),
        i % 2 === 0 ? clothMat : armorMat
      );
      tailMesh.scale.set(0.85, 1, 0.55);
      tailMesh.position.set(-0.28, 0.45, 0);
      tailMesh.rotation.z = 0.55;
      tailMesh.castShadow = true;
      tailPivot.add(tailMesh);

      const tipMesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.32, 8),
        new THREE.MeshStandardMaterial({
          color: 0xfef2f2,
          emissive: 0xfda4af,
          emissiveIntensity: 0.9,
          roughness: 0.4,
        })
      );
      tipMesh.position.set(0, 0.46, 0);
      tailMesh.add(tipMesh);

      pelvis.add(tailPivot);
      kitsuneTails.push(tailPivot);
    }
  }

  // TORSO (Layered Samurai Dō Cuirass + Chest Crest + Flowing Multi-Segment Cape/Scarf)
  const torso = new THREE.Group();
  torso.position.set(0, 0.11, 0);
  pelvis.add(torso);

  // Sculpted tapered chest core
  const chestShape = new THREE.Shape();
  chestShape.moveTo(-0.14, 0);
  chestShape.lineTo(0.14, 0);
  chestShape.lineTo(0.22, 0.42);
  chestShape.lineTo(0.16, 0.55);
  chestShape.lineTo(-0.16, 0.55);
  chestShape.lineTo(-0.22, 0.42);
  chestShape.closePath();
  const chestGeo = new THREE.ExtrudeGeometry(chestShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  chestGeo.translate(0, 0, -0.14);
  chestGeo.rotateY(Math.PI * 0.5);
  const chestMesh = new THREE.Mesh(chestGeo, armorMat);
  chestMesh.castShadow = true;
  chestMesh.receiveShadow = true;
  torso.add(chestMesh);

  // Layered chest rib plates & glowing Shadow Knight rune core!
  for (let r = 0; r < 3; r++) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.34 - r * 0.025), r === 1 ? trimMat : armorMat);
    plate.position.set(0.175, 0.42 - r * 0.11, 0);
    plate.castShadow = true;
    torso.add(plate);
  }
  const chestCrest = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.072, 0),
    isHero || isBoss ? eyeMat : trimMat
  );
  chestCrest.scale.set(0.45, 1.2, 1.15);
  chestCrest.position.set(0.215, 0.38, 0);
  torso.add(chestCrest);

  // Floating demonic spirit halo behind Boss shoulders!
  let bossHalo: THREE.Group | null = null;
  if (isBoss) {
    bossHalo = new THREE.Group();
    bossHalo.position.set(-0.28, 0.56, 0);
    bossHalo.rotation.y = Math.PI * 0.5;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.028, 8, 28),
      new THREE.MeshBasicMaterial({
        color: accentHex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.85,
      })
    );
    bossHalo.add(ring);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), eyeMat);
      orb.position.set(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0);
      bossHalo.add(orb);
    }
    torso.add(bossHalo);
  }

  // Collar gorget (nodowa)
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.19, 0.11, 10), trimMat);
  collar.position.set(0, 0.56, 0);
  torso.add(collar);

  // Dramatic 5-segment tattered Shadow Knight scarf / royal boss cape
  const scarfSegments: THREE.Mesh[] = [];
  const segCount = isHero || isBoss ? 5 : 3;
  for (let i = 0; i < segCount; i++) {
    const segW = isBoss ? 0.54 + i * 0.08 : isHero ? 0.24 - i * 0.022 : 0.16 - i * 0.02;
    const segL = isBoss ? 0.38 : isHero ? 0.34 : 0.26;
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(segL, 0.028, segW),
      i === 0 ? trimMat : clothMat
    );
    seg.position.set(-0.22 - i * (segL * 0.82), 0.5 - i * 0.08, 0);
    seg.rotation.z = 0.28 + i * 0.14;
    seg.castShadow = true;
    torso.add(seg);
    scarfSegments.push(seg);
  }

  // HEAD + Iconic Headgear (Ronin Kasa / Demon Kabuto / Shogun Crescent / Soldier Jingasa)
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0);
  torso.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), skinMat);
  cranium.scale.set(1.06, 1.14, 0.96);
  cranium.position.y = 0.14;
  cranium.castShadow = true;
  head.add(cranium);

  // Carved Menpo half-mask protecting lower face
  const menpo = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.105, 0.11, 10), armorMat);
  menpo.position.set(0.035, 0.07, 0);
  menpo.rotation.z = -0.15;
  head.add(menpo);

  // Razor-sharp glowing fighting-game eyes!
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.028, 0.055), eyeMat);
    eye.position.set(0.145, 0.155, side * 0.048);
    eye.rotation.x = side * -0.18;
    head.add(eye);
  }

  if (isHero) {
    // Iconic Shadow Knight conical Ronin Kasa hat + subtle blazing headband crest!
    const hatPts = [
      new THREE.Vector2(0.001, 0.24),
      new THREE.Vector2(0.14, 0.17),
      new THREE.Vector2(0.34, 0.055),
      new THREE.Vector2(0.49, -0.02),
      new THREE.Vector2(0.48, -0.048),
      new THREE.Vector2(0.14, 0.11),
      new THREE.Vector2(0.001, 0.14),
    ];
    const kasaGeo = new THREE.LatheGeometry(hatPts, 20);
    const kasa = new THREE.Mesh(
      kasaGeo,
      new THREE.MeshStandardMaterial({
        color: 0x16141a,
        map: armorTex,
        roughness: 0.62,
        metalness: 0.35,
      })
    );
    kasa.position.y = 0.22;
    kasa.castShadow = true;
    head.add(kasa);

    const kasaRim = new THREE.Mesh(new THREE.TorusGeometry(0.485, 0.017, 8, 24), trimMat);
    kasaRim.rotation.x = Math.PI * 0.5;
    kasaRim.position.y = 0.19;
    head.add(kasaRim);

    // Soft additive bloom halo around glowing Shadow Knight eyes
    const eyeGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getSoftGlowTexture(),
        color: eyeHex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    eyeGlow.scale.set(0.55, 0.28, 1);
    eyeGlow.position.set(0.18, 0.155, 0);
    head.add(eyeGlow);
  } else if (enemy?.id === 'crimson_kitsune') {
    // Glowing sculpted fox ears
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 6), clothMat);
      ear.position.set(0.02, 0.34, side * 0.09);
      ear.rotation.x = side * 0.22;
      ear.rotation.z = -0.18;
      head.add(ear);
    }
    const mask = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.22, 6), trimMat);
    mask.rotation.z = -Math.PI * 0.5;
    mask.position.set(0.14, 0.12, 0);
    head.add(mask);
  } else if (isBoss) {
    // Towering samurai Kabuto helmet with sweeping neckguard + golden horns / crescent crest
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.175, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
      armorMat
    );
    dome.position.y = 0.18;
    dome.castShadow = true;
    head.add(dome);

    const neckGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.16, 10, 1, true, Math.PI * 0.45, Math.PI * 1.1), armorMat);
    neckGuard.position.set(-0.04, 0.12, 0);
    neckGuard.rotation.y = Math.PI * 0.5;
    head.add(neckGuard);

    // Swept Oni horns OR Shogun crescent maedate
    if (enemy?.id === 'obsidian_shogun') {
      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 8, 18, Math.PI * 1.25), trimMat);
      crest.position.set(0.16, 0.34, 0);
      crest.rotation.y = Math.PI * 0.5;
      crest.rotation.z = -Math.PI * 0.12;
      head.add(crest);
    } else {
      for (const side of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.38, 8), trimMat);
        horn.position.set(0.11, 0.34, side * 0.12);
        horn.rotation.x = side * 0.42;
        horn.rotation.z = -0.35;
        horn.castShadow = true;
        head.add(horn);
      }
    }
  } else {
    // Soldier iron Jingasa helmet with golden brow badge
    const helm = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.17, 14), armorMat);
    helm.position.y = 0.28;
    helm.castShadow = true;
    head.add(helm);
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.08), trimMat);
    badge.position.set(0.15, 0.26, 0);
    head.add(badge);
  }

  // Helper to build articulated armored leg
  const buildLeg = (side: 1 | -1) => {
    const hip = new THREE.Group();
    hip.position.set(0, -0.04, side * 0.14);
    pelvis.add(hip);

    // Sculpted hakama thigh
    const thigh = new THREE.Mesh(makeTaperedLimbGeo(0.46, 0.13, 0.095, 10), underMat);
    thigh.scale.set(1.08, 1, 1.0);
    thigh.castShadow = true;
    hip.add(thigh);

    // Thigh armor strap
    const thighPlate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.14), armorMat);
    thighPlate.position.set(0.085, -0.22, side * 0.02);
    hip.add(thighPlate);

    const knee = new THREE.Group();
    knee.position.set(0, -0.45, 0);
    hip.add(knee);

    // Knee cap (hiza-yoroi)
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), trimMat);
    kneeCap.scale.set(0.85, 1.05, 0.9);
    kneeCap.position.set(0.04, 0.01, 0);
    knee.add(kneeCap);

    // Armored shin greave (suneate)
    const shin = new THREE.Mesh(makeTaperedLimbGeo(0.44, 0.095, 0.068, 10), armorMat);
    shin.castShadow = true;
    knee.add(shin);

    // Boot / sandal anchored solidly at bottom of shin
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.095, 0.13), underMat);
    boot.position.set(0.07, -0.44, 0);
    boot.castShadow = true;
    knee.add(boot);

    return {hip, knee};
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // Helper to build articulated armored arm with flared sode pauldron & kote gauntlet
  const buildArm = (side: 1 | -1) => {
    const sh = new THREE.Group();
    sh.position.set(0, 0.48, side * 0.26);
    torso.add(sh);

    // Layered samurai sode shoulder pauldron
    const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.14), armorMat);
    pauldron.position.set(0, -0.02, side * 0.07);
    pauldron.rotation.x = side * -0.28;
    pauldron.castShadow = true;
    sh.add(pauldron);

    const pauldronTrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.15), trimMat);
    pauldronTrim.position.set(0, -0.08, 0);
    pauldron.add(pauldronTrim);

    const upperArm = new THREE.Mesh(makeTaperedLimbGeo(0.36, 0.085, 0.068, 10), underMat);
    upperArm.castShadow = true;
    sh.add(upperArm);

    const el = new THREE.Group();
    el.position.set(0, -0.35, 0);
    sh.add(el);

    const elGuard = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), trimMat);
    el.add(elGuard);

    const foreArm = new THREE.Mesh(makeTaperedLimbGeo(0.34, 0.072, 0.056, 10), armorMat);
    foreArm.castShadow = true;
    el.add(foreArm);

    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), skinMat);
    fist.position.set(0, -0.35, 0);
    el.add(fist);

    return {sh, el};
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // Off-hand Iron Tower Shield for shield_bearer
  if (enemy?.weapon === 'shield') {
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.05, 0.62), armorMat);
    shield.position.set(0.08, -0.34, -0.08);
    shield.castShadow = true;
    const shieldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.64), trimMat);
    shieldTrim.position.set(0, 0.25, 0);
    shield.add(shieldTrim);
    armL.el.add(shield);
  }

  // WEAPON mounted directly in Right Hand with exact world-space base/tip markers!
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.35, 0);
  armR.el.add(weaponPivot);

  const bladeBase = new THREE.Object3D();
  const bladeTip = new THREE.Object3D();
  let bladeLength = 1.48;

  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.36, 8), hiltMat);
  hilt.position.y = -0.08;
  weaponPivot.add(hilt);

  const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.024, 12), trimMat);
  tsuba.position.y = 0.09;
  weaponPivot.add(tsuba);

  if (enemy?.weapon === 'kanabo' || enemy?.weapon === 'hammer') {
    bladeLength = 1.38;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.9, 8), hiltMat);
    shaft.position.y = 0.45;
    weaponPivot.add(shaft);
    const headMesh =
      enemy.weapon === 'hammer'
        ? new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.32), steelMat)
        : new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.07, 0.95, 10), armorMat);
    headMesh.position.y = enemy.weapon === 'hammer' ? 1.06 : 0.92;
    headMesh.castShadow = true;
    weaponPivot.add(headMesh);
    const glowBand = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 8, 14), steelMat);
    glowBand.rotation.x = Math.PI * 0.5;
    glowBand.position.y = 0.98;
    weaponPivot.add(glowBand);
  } else if (enemy?.weapon === 'spear' || enemy?.weapon === 'trident') {
    bladeLength = 1.95;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.65, 8), hiltMat);
    shaft.position.y = 0.85;
    weaponPivot.add(shaft);
    const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.42, 6), steelMat);
    spearTip.scale.set(1, 1, 0.35);
    spearTip.position.y = 1.82;
    spearTip.castShadow = true;
    weaponPivot.add(spearTip);
  } else if (enemy?.weapon === 'fan') {
    bladeLength = 0.85;
    const fanMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 12, Math.PI * 0.15, Math.PI * 0.7),
      clothMat
    );
    fanMesh.position.y = 0.25;
    fanMesh.rotation.z = Math.PI * 0.0;
    weaponPivot.add(fanMesh);
  } else {
    // Gleaming curved 3D katana / odachi / greatsword!
    const isOdachi = enemy?.weapon === 'odachi' || enemy?.weapon === 'greatsword';
    bladeLength = isHero ? 1.56 : isOdachi ? 1.82 : 1.38;
    const bladeGeo = makeCurvedBladeGeo(bladeLength, isOdachi ? 0.13 : 0.088, 0.022, isOdachi ? 0.09 : 0.11);
    const bladeMesh = new THREE.Mesh(bladeGeo, steelMat);
    bladeMesh.position.y = 0.1;
    bladeMesh.castShadow = true;
    weaponPivot.add(bladeMesh);
  }

  bladeBase.position.set(0, 0.12, 0);
  bladeTip.position.set(0, bladeLength + 0.08, 0);
  weaponPivot.add(bladeBase);
  weaponPivot.add(bladeTip);

  // Shadow Knight blazing emissive energy sheath + additive tip glow sprite!
  let bladeAuraMat: THREE.MeshBasicMaterial | null = null;
  let bladeGlowSprite: THREE.Sprite | null = null;
  if (isHero || isBoss) {
    bladeAuraMat = new THREE.MeshBasicMaterial({
      color: isHero ? 0x38bdf8 : accentHex,
      transparent: true,
      opacity: isHero ? 0.34 : 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const auraGeo = new THREE.CylinderGeometry(0.032, 0.068, bladeLength * 0.96, 8);
    const auraMesh = new THREE.Mesh(auraGeo, bladeAuraMat);
    auraMesh.position.y = bladeLength * 0.54 + 0.06;
    weaponPivot.add(auraMesh);

    bladeGlowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getSoftGlowTexture(),
        color: isHero ? 0x38bdf8 : accentHex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: isHero ? 0.55 : 0.65,
        depthWrite: false,
      })
    );
    bladeGlowSprite.scale.set(0.95, 0.95, 1);
    bladeGlowSprite.position.set(0, bladeLength * 0.78, 0);
    weaponPivot.add(bladeGlowSprite);
  }

  // Live 3D swept blade-ribbon trail mesh in world space (added directly to scene!)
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
    opacity: 0.85,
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
    bladeGlowMat: steelMat,
    bladeAuraMat,
    bladeGlowSprite,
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
    f.currentPose[k] = f.currentPose[k] * 0.2 + from[k] * 0.8;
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
  const breath = opts.pose === 'idle' ? Math.sin(time * (f.isHero ? 3.8 : 2.9)) * 0.028 : 0;

  f.pelvis.position.y = p.pelvisY + breath;
  f.pelvis.rotation.set(p.pelvisRotX, p.pelvisRotY, p.pelvisRotZ);
  f.torso.rotation.set(p.torsoRotX, p.torsoRotY, p.torsoRotZ + breath * 0.45);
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

  // Dynamic cape / scarf flutter physics
  for (let i = 0; i < f.scarfSegments.length; i++) {
    const seg = f.scarfSegments[i];
    const wave = Math.sin(time * 9.2 - i * 1.1) * (0.14 + i * 0.05);
    seg.rotation.z = 0.25 + i * 0.14 + wave + (opts.pose === 'dash' || opts.pose === 'run' ? 0.35 : 0);
    seg.rotation.y = Math.cos(time * 5.6 - i * 0.8) * 0.12;
  }

  // Kitsune animated waving spirit tails
  for (let i = 0; i < f.kitsuneTails.length; i++) {
    f.kitsuneTails[i].rotation.x = (i - 2) * 0.24 + Math.sin(time * 3.8 + i * 0.85) * 0.14;
  }

  // Rotate floating demonic spirit halo behind Bosses
  if (f.bossHalo) {
    f.bossHalo.rotation.z = time * 0.85;
  }

  // Pulse Shadow Knight weapon energy aura to match active slash color
  if (f.bladeAuraMat) {
    f.bladeAuraMat.color.copy(opts.trailColor);
    f.bladeAuraMat.opacity = (opts.recordTrail ? 0.62 : 0.24) + Math.sin(time * 7.5) * 0.08;
  }
  if (f.bladeGlowSprite) {
    const sm = f.bladeGlowSprite.material as THREE.SpriteMaterial;
    sm.color.copy(opts.trailColor);
    sm.opacity = opts.recordTrail ? 0.85 : 0.42;
    const gs = opts.recordTrail ? 1.35 : 0.82;
    f.bladeGlowSprite.scale.set(gs, gs, 1);
  }

  // Shadow stays firmly on ground plane Y = 0.018 regardless of jump height
  const airScale = Math.max(0.42, 1 - opts.airY * 0.24);
  f.shadowDisc.position.y = -opts.airY + 0.018;
  f.shadowDisc.scale.setScalar(airScale);
  (f.shadowDisc.material as THREE.MeshBasicMaterial).opacity = 0.68 * airScale;

  // Hit-flash white emissive pulse
  f.hurtFlash = Math.max(0, f.hurtFlash - dt * 4.5);
  for (let i = 0; i < f.hitFlashMaterials.length; i++) {
    const m = f.hitFlashMaterials[i];
    if (f.hurtFlash > 0.05) {
      m.emissive.setHex(0xffffff);
      m.emissiveIntensity = f.hurtFlash * 1.6;
    } else {
      m.emissive.setHex(f.baseEmissiveColors[i]);
      m.emissiveIntensity = f.baseEmissiveInts[i];
    }
  }

  // Update real world-space swept 3D blade-ribbon trail!
  f.root.updateMatrixWorld(true);
  f.bladeBase.getWorldPosition(_tmpBase);
  f.bladeTip.getWorldPosition(_tmpTip);

  for (const pt of f.trailPoints) {
    pt.a = Math.max(0, pt.a - dt * 5.5);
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
      // Inner blade colored, outer razor tip glowing white-hot!
      colAttr.setXYZ(vBase, c.r * fade * 0.65, c.g * fade * 0.65, c.b * fade * 0.65);
      colAttr.setXYZ(vTip, Math.min(1, c.r * 0.55 + 0.55) * fade, Math.min(1, c.g * 0.55 + 0.55) * fade, Math.min(1, c.b * 0.55 + 0.55) * fade);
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
    }
  });
  f.trailGeo.dispose();
  f.trailMat.dispose();
  void _quatZero;
}
