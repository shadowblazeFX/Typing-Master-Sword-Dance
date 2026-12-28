import * as THREE from 'three';
import {SwordMove} from './types';
import {getSoftGlowTexture} from './fighter3d';

export interface SlashEffect3D {
  group: THREE.Group;
  elapsed: number;
  duration: number;
  kind: 'arc' | 'cross' | 'ring' | 'bolt' | 'nova' | 'wave' | 'rain' | 'ghost' | 'sigil';
  baseScale: number;
  rotSpeed?: number;
}

export interface Debris3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  vrx: number;
  vry: number;
  life: number;
  maxLife: number;
  scale: number;
}

// ---------- Cached Procedural Painted VFX Textures (Zero External 404s) ----------
let cachedSlashTex: THREE.CanvasTexture | null = null;
let cachedRingTex: THREE.CanvasTexture | null = null;
let cachedFlareTex: THREE.CanvasTexture | null = null;
let cachedRuneTex: THREE.CanvasTexture | null = null;

export function getPaintedSlashTexture(): THREE.CanvasTexture {
  if (cachedSlashTex) return cachedSlashTex;
  const w = 512;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Horizontal UV gradient: sharp bright leading edge tapering into wispy ink-energy tail
  const gradX = ctx.createLinearGradient(0, 0, w, 0);
  gradX.addColorStop(0.0, 'rgba(255,255,255,0)');
  gradX.addColorStop(0.18, 'rgba(255,255,255,0.45)');
  gradX.addColorStop(0.62, 'rgba(255,255,255,1)');
  gradX.addColorStop(0.92, 'rgba(255,255,255,0.92)');
  gradX.addColorStop(1.0, 'rgba(255,255,255,0)');

  // Vertical cross-section: razor white outer rim + streaked plasma belly
  const gradY = ctx.createLinearGradient(0, 0, 0, h);
  gradY.addColorStop(0.0, 'rgba(255,255,255,0)');
  gradY.addColorStop(0.35, 'rgba(255,255,255,0.5)');
  gradY.addColorStop(0.76, 'rgba(255,255,255,1)');
  gradY.addColorStop(0.9, 'rgba(255,255,255,1)');
  gradY.addColorStop(1.0, 'rgba(255,255,255,0)');

  ctx.fillStyle = gradY;
  ctx.fillRect(0, 0, w, h);

  // Carve organic energy streaks across the blade trail for authentic Unity/Unreal VFX feel
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 36; i++) {
    const sy = Math.random() * h * 0.72;
    const sx = Math.random() * w * 0.7;
    const sw = 40 + Math.random() * 140;
    const sh = 2 + Math.random() * 6;
    ctx.fillStyle = `rgba(0,0,0,${0.25 + Math.random() * 0.45})`;
    ctx.fillRect(sx, sy, sw, sh);
  }
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = gradX;
  ctx.fillRect(0, 0, w, h);

  // Add razor white-hot leading edge highlight
  ctx.globalCompositeOperation = 'lighter';
  const rim = ctx.createLinearGradient(0, h * 0.72, 0, h * 0.96);
  rim.addColorStop(0, 'rgba(255,255,255,0)');
  rim.addColorStop(0.5, 'rgba(255,255,255,0.95)');
  rim.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rim;
  ctx.fillRect(w * 0.25, h * 0.72, w * 0.7, h * 0.24);

  cachedSlashTex = new THREE.CanvasTexture(c);
  cachedSlashTex.colorSpace = THREE.SRGBColorSpace;
  return cachedSlashTex;
}

export function getShockwaveRingTexture(): THREE.CanvasTexture {
  if (cachedRingTex) return cachedRingTex;
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(s / 2, s / 2, s * 0.26, s / 2, s / 2, s * 0.5);
  g.addColorStop(0.0, 'rgba(255,255,255,0)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.35)');
  g.addColorStop(0.72, 'rgba(255,255,255,1)');
  g.addColorStop(0.84, 'rgba(255,255,255,0.85)');
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  cachedRingTex = new THREE.CanvasTexture(c);
  cachedRingTex.colorSpace = THREE.SRGBColorSpace;
  return cachedRingTex;
}

export function getStarFlareTexture(): THREE.CanvasTexture {
  if (cachedFlareTex) return cachedFlareTex;
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  ctx.translate(s / 2, s / 2);

  // Soft bloom core
  const core = ctx.createRadialGradient(0, 0, 2, 0, 0, 90);
  core.addColorStop(0, 'rgba(255,255,255,1)');
  core.addColorStop(0.2, 'rgba(255,255,255,0.75)');
  core.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, 90, 0, Math.PI * 2);
  ctx.fill();

  // Sharp 4-point anime hit cross spike
  for (let i = 0; i < 2; i++) {
    ctx.save();
    ctx.rotate(i * Math.PI * 0.5);
    const spike = ctx.createLinearGradient(-124, 0, 124, 0);
    spike.addColorStop(0, 'rgba(255,255,255,0)');
    spike.addColorStop(0.45, 'rgba(255,255,255,0.95)');
    spike.addColorStop(0.5, 'rgba(255,255,255,1)');
    spike.addColorStop(0.55, 'rgba(255,255,255,0.95)');
    spike.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spike;
    ctx.beginPath();
    ctx.moveTo(-124, 0);
    ctx.lineTo(0, -10);
    ctx.lineTo(124, 0);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  cachedFlareTex = new THREE.CanvasTexture(c);
  cachedFlareTex.colorSpace = THREE.SRGBColorSpace;
  return cachedFlareTex;
}

export function getArcaneRuneTexture(): THREE.CanvasTexture {
  if (cachedRuneTex) return cachedRuneTex;
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  ctx.translate(s / 2, s / 2);
  ctx.strokeStyle = '#ffffff';

  // Concentric arcane rings
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 198, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 132, 0, Math.PI * 2);
  ctx.stroke();

  // Hexagram / dark-fantasy seal geometry
  for (let pass = 0; pass < 2; pass++) {
    ctx.save();
    ctx.rotate(pass * (Math.PI / 3));
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const x = Math.cos(a) * 196;
      const y = Math.sin(a) * 196;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Radial rune ticks between outer rings
  ctx.lineWidth = 4;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 202, Math.sin(a) * 202);
    ctx.lineTo(Math.cos(a) * (i % 2 === 0 ? 222 : 213), Math.sin(a) * (i % 2 === 0 ? 222 : 213));
    ctx.stroke();
  }

  cachedRuneTex = new THREE.CanvasTexture(c);
  cachedRuneTex.colorSpace = THREE.SRGBColorSpace;
  return cachedRuneTex;
}

// Curved UV-mapped crescent energy ribbon geometry (textures stretch seamlessly along arc!)
function makeUVCrescentGeo(radius: number, width: number, arcAngle: number): THREE.BufferGeometry {
  const segs = 28;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = (t - 0.5) * arcAngle;
    const w = width * (0.35 + Math.sin(t * Math.PI) * 0.85);
    const rIn = radius - w * 0.55;
    const rOut = radius + w * 0.45;
    positions.push(Math.cos(a) * rIn, Math.sin(a) * rIn, 0);
    positions.push(Math.cos(a) * rOut, Math.sin(a) * rOut, 0);
    uvs.push(t, 0);
    uvs.push(t, 1);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Jagged zigzag 3D lightning bolt ribbon from sky to impact point
function makeJaggedLightningGeo(height: number, segs = 9, spread = 0.42): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  let px = 0;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = (1 - t) * height;
    const w = (1 - t * 0.35) * 0.14;
    if (i > 0 && i < segs) {
      px += (Math.random() - 0.5) * spread * 2;
    } else if (i === segs) {
      px = 0;
    }
    positions.push(px - w, y, 0);
    positions.push(px + w, y, 0);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  return geo;
}

function makeAddMat(col: THREE.Color, op = 0.96, map?: THREE.Texture): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color: col,
    map,
    transparent: true,
    opacity: op,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

// Snappy explosive painted slash crescent on EVERY SINGLE keystroke!
export function spawnQuickSlashVFX(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  colorHex: string
): SlashEffect3D {
  const g = new THREE.Group();
  g.position.set(x, y, z + 0.18);
  const c = new THREE.Color(colorHex);
  const ang = (Math.random() - 0.5) * 2.4;

  const arc = new THREE.Mesh(
    makeUVCrescentGeo(1.38, 0.58, Math.PI * 0.88),
    makeAddMat(c, 0.96, getPaintedSlashTexture())
  );
  arc.rotation.z = ang;
  arc.position.x = -0.35;
  g.add(arc);

  // Hot white starburst flare right at blade impact
  const flare = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getStarFlareTexture(),
      color: c,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    })
  );
  flare.scale.set(1.65, 1.65, 1);
  g.add(flare);

  scene.add(g);
  return {
    group: g,
    elapsed: 0,
    duration: 0.22,
    kind: 'arc',
    baseScale: 0.95,
    rotSpeed: ang > 0 ? 4.2 : -4.2,
  };
}

// Sculpted Shadow Knight ghost silhouette afterimage (helm, torso, cape, legs & sword!)
export function spawnAfterimage3D(
  scene: THREE.Scene,
  x: number,
  y: number,
  colorHex: string
): SlashEffect3D {
  const g = new THREE.Group();
  g.position.set(x, y, -0.14);
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(colorHex),
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const body = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.92, 5), mat);
  body.position.set(0, 1.05, 0);
  body.rotation.x = Math.PI;
  body.rotation.z = 0.22;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), mat);
  head.position.set(0.12, 1.62, 0);

  const helmFin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 4), mat);
  helmFin.position.set(-0.04, 1.78, 0);
  helmFin.rotation.z = 0.95;

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.1), mat);
  legL.position.set(-0.18, 0.4, 0);
  legL.rotation.z = -0.35;

  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.1), mat);
  legR.position.set(0.18, 0.4, 0);
  legR.rotation.z = 0.35;

  const cape = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.14, 0.04), mat);
  cape.position.set(-0.68, 1.48, 0);
  cape.rotation.z = 0.22;

  const sword = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.75, 0.02), mat);
  sword.position.set(0.55, 1.35, 0.06);
  sword.rotation.z = -0.82;

  g.add(body, head, helmFin, legL, legR, cape, sword);
  scene.add(g);
  return {
    group: g,
    elapsed: 0,
    duration: 0.28,
    kind: 'ghost',
    baseScale: 1,
  };
}

// Sekiro / Shadow Knight crimson counter danger flash ring when enemy telegraphs!
export function spawnTelegraphVFX(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number
): SlashEffect3D {
  const g = new THREE.Group();
  g.position.set(x, y, z + 0.3);
  const c = new THREE.Color('#ff2a55');
  const flare = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getStarFlareTexture(),
      color: c,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    })
  );
  flare.scale.set(2.1, 2.1, 1);
  const ring = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    makeAddMat(c, 0.85, getShockwaveRingTexture())
  );
  g.add(flare, ring);
  scene.add(g);
  return {
    group: g,
    elapsed: 0,
    duration: 0.36,
    kind: 'sigil',
    baseScale: 1.0,
    rotSpeed: 3.5,
  };
}

// Massive multi-layered AAA VFX for all 120 sword moves & rare finishers!
export function spawnMoveEffect3D(
  scene: THREE.Scene,
  move: SwordMove,
  x: number,
  y: number,
  z: number,
  tierLabel: 'normal' | 'flawless_special' | 'rare'
): SlashEffect3D {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const c1 = new THREE.Color(move.color);
  const c2 = new THREE.Color(move.secondaryColor);
  const white = new THREE.Color(0xffffff);
  const mult = tierLabel === 'rare' ? 1.65 : tierLabel === 'flawless_special' ? 1.35 : 1.12;
  const slashTex = getPaintedSlashTexture();
  const ringTex = getShockwaveRingTexture();
  const flareTex = getStarFlareTexture();

  let kind: SlashEffect3D['kind'] = 'arc';
  let rotSpeed = 3.8;

  // Blinding 4-point anime starburst + soft optical bloom sphere on every hit!
  const star = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: flareTex,
      color: c2,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
    })
  );
  star.scale.set(3.2 * mult, 3.2 * mult, 1);
  g.add(star);

  // Expanding camera-facing shockwave pulse ring
  const shockPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6 * mult, 2.6 * mult),
    makeAddMat(c1, 0.85, ringTex)
  );
  shockPlane.position.z = 0.22;
  g.add(shockPlane);

  // Ground arcane rune sigil on Flawless Specials, Rare Arts, or heavy patterns
  if (tierLabel !== 'normal' || move.tier >= 4) {
    const rune = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8 * mult, 3.8 * mult),
      makeAddMat(c2, 0.9, getArcaneRuneTexture())
    );
    rune.rotation.x = -Math.PI * 0.5;
    rune.position.y = -y + 0.04;
    g.add(rune);
  }

  if (move.pattern === 'lightning_strike' || move.pattern === 'chain_lightning') {
    kind = 'bolt';
    const count = move.pattern === 'chain_lightning' ? 4 : 2;
    for (let i = 0; i < count; i++) {
      const bolt = new THREE.Mesh(
        makeJaggedLightningGeo(8.5, 10, 0.52),
        makeAddMat(i === 0 ? white : i % 2 === 0 ? c1 : c2, 1.0)
      );
      bolt.position.set((i - (count - 1) * 0.5) * 0.9, -y, (Math.random() - 0.5) * 0.4);
      g.add(bolt);
    }
    const groundRing = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8 * mult, 3.8 * mult),
      makeAddMat(c2, 0.95, ringTex)
    );
    groundRing.rotation.x = -Math.PI * 0.5;
    groundRing.position.y = -y + 0.05;
    g.add(groundRing);
  } else if (move.pattern === 'eclipse_nova' || move.pattern === 'meteor_drop') {
    kind = 'nova';
    const outer = new THREE.Mesh(new THREE.SphereGeometry(1.15 * mult, 18, 14), makeAddMat(c1, 0.58));
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.58 * mult, 14, 12), makeAddMat(white, 0.96));
    const slashHalo = new THREE.Mesh(
      makeUVCrescentGeo(1.85 * mult, 0.65 * mult, Math.PI * 1.8),
      makeAddMat(c2, 0.95, slashTex)
    );
    slashHalo.rotation.x = Math.PI * 0.36;
    g.add(outer, core, slashHalo);
  } else if (move.pattern === 'ground_shatter' || move.pattern === 'ink_ring') {
    kind = 'ring';
    const ring = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4 * mult, 4.4 * mult),
      makeAddMat(c1, 0.96, ringTex)
    );
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = -y + 0.06;
    g.add(ring);
    // Dramatic obsidian shockwave spikes bursting out of the wet stone
    const shardMat = new THREE.MeshBasicMaterial({color: 0x05070d});
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const shard = new THREE.Mesh(
        new THREE.ConeGeometry(0.18 * mult, 1.5 * mult, 4),
        i % 2 === 0 ? shardMat : makeAddMat(c2, 0.92)
      );
      shard.position.set(Math.cos(a) * 1.25 * mult, -y + 0.68 * mult, Math.sin(a) * 0.55);
      shard.rotation.z = -Math.cos(a) * 0.48;
      g.add(shard);
    }
  } else if (move.pattern === 'double_cross' || move.pattern === 'dimension_cut') {
    kind = 'cross';
    const cuts = move.pattern === 'dimension_cut' ? 7 : 3;
    for (let i = 0; i < cuts; i++) {
      const ang = -1.1 + (i / Math.max(1, cuts - 1)) * 2.2;
      const arc = new THREE.Mesh(
        makeUVCrescentGeo((1.85 + (i % 2) * 0.28) * mult, 0.65 * mult, Math.PI * 0.92),
        makeAddMat(i % 2 === 0 ? c1 : c2, 0.95, slashTex)
      );
      arc.rotation.z = ang;
      arc.position.z = 0.2 + i * 0.05;
      g.add(arc);
    }
  } else if (move.pattern === 'blade_rain') {
    kind = 'rain';
    for (let i = 0; i < 10; i++) {
      const blade = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 2.2, 4),
        makeAddMat(i % 3 === 0 ? white : i % 2 === 0 ? c1 : c2, 0.96)
      );
      blade.position.set((i - 4.5) * 0.48, 2.2 + (i % 3) * 0.72, (Math.random() - 0.5) * 0.7);
      blade.rotation.z = -2.42;
      g.add(blade);
    }
  } else if (move.pattern === 'spinning_vortex' || move.pattern === 'petal_storm') {
    kind = 'ring';
    for (let i = 0; i < 4; i++) {
      const swirl = new THREE.Mesh(
        makeUVCrescentGeo((1.15 + i * 0.42) * mult, 0.68 * mult, Math.PI * 1.48),
        makeAddMat(i % 2 === 0 ? c1 : c2, 0.95, slashTex)
      );
      swirl.rotation.x = Math.PI * 0.4 + (i - 1.5) * 0.32;
      swirl.rotation.z = i * 1.15;
      g.add(swirl);
    }
  } else {
    // Dual-layer sweeping painted crescent wave with inner white-hot blade!
    kind = 'arc';
    const rot = -0.45 + (Math.random() - 0.5) * 1.85;
    rotSpeed = rot > 0 ? 4.4 : -4.4;
    const outerArc = new THREE.Mesh(
      makeUVCrescentGeo(1.92 * mult, 0.88 * mult, Math.PI * 1.08),
      makeAddMat(c2, 0.95, slashTex)
    );
    outerArc.rotation.z = rot;
    outerArc.position.x = -0.42;
    g.add(outerArc);

    const innerArc = new THREE.Mesh(
      makeUVCrescentGeo(1.98 * mult, 0.34 * mult, Math.PI * 0.96),
      makeAddMat(white, 0.98, slashTex)
    );
    innerArc.rotation.z = rot + 0.06;
    innerArc.position.set(-0.38, 0, 0.08);
    g.add(innerArc);
  }

  // Secondary bloom halo behind impact
  const softGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getSoftGlowTexture(),
      color: c1,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  softGlow.scale.set(4.6 * mult, 4.6 * mult, 1);
  g.add(softGlow);

  scene.add(g);
  return {
    group: g,
    elapsed: 0,
    duration: Math.max(0.36, Math.min(0.72, move.duration * 0.9)),
    kind,
    baseScale: mult,
    rotSpeed,
  };
}

export function spawnEnemyWaveEffect3D(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  colorHex: string
): SlashEffect3D {
  const g = new THREE.Group();
  g.position.set(x, y, z + 0.2);
  const c = new THREE.Color(colorHex);
  const arc = new THREE.Mesh(
    makeUVCrescentGeo(1.65, 0.72, Math.PI * 0.98),
    makeAddMat(c, 0.96, getPaintedSlashTexture())
  );
  arc.rotation.z = Math.PI * 0.92;
  arc.position.x = 0.55;
  const flare = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getStarFlareTexture(),
      color: c,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    })
  );
  flare.scale.set(2.4, 2.4, 1);
  g.add(arc, flare);
  scene.add(g);
  return {
    group: g,
    elapsed: 0,
    duration: 0.34,
    kind: 'wave',
    baseScale: 1.05,
  };
}

export function disposeSlashEffect3D(scene: THREE.Scene, fx: SlashEffect3D): void {
  scene.remove(fx.group);
  fx.group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      mats.forEach((mt) => mt?.dispose());
    } else if ((obj as THREE.Sprite).isSprite) {
      (obj as THREE.Sprite).material?.dispose();
    }
  });
}
