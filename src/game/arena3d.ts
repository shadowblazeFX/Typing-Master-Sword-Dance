import * as THREE from 'three';
import {getSoftGlowTexture} from './fighter3d';
import {StageConfig, SwordMove} from './types';

export interface ArenaTheme3D {
  fogColor: number;
  fogDensity: number;
  skyTop: number;
  skyHorizon: number;
  keyColor: number;
  keyInt: number;
  hemiSky: number;
  hemiGround: number;
  hemiInt: number;
  rimColor: number;
  rimInt: number;
  lanternColor: number;
  stoneTint: string;
  weatherColor: number;
  pillarColor: number;
  toriiColor: number;
}

export function getArenaTheme3D(stage: StageConfig): ArenaTheme3D {
  switch (stage.id) {
    case 'citadel':
      return {
        fogColor: 0x261010,
        fogDensity: 0.028,
        skyTop: 0x1a080a,
        skyHorizon: 0x5c1d18,
        keyColor: 0xffb38a,
        keyInt: 2.6,
        hemiSky: 0xff7b54,
        hemiGround: 0x241010,
        hemiInt: 0.9,
        rimColor: 0xff3b30,
        rimInt: 2.4,
        lanternColor: 0xff8833,
        stoneTint: '#463834',
        weatherColor: 0xff8a3d,
        pillarColor: 0x2e1f1c,
        toriiColor: 0x8f1d1d,
      };
    case 'storm':
      return {
        fogColor: 0x0b1524,
        fogDensity: 0.03,
        skyTop: 0x060c18,
        skyHorizon: 0x1c3654,
        keyColor: 0xc2e2ff,
        keyInt: 2.3,
        hemiSky: 0x5ca4e6,
        hemiGround: 0x101822,
        hemiInt: 0.95,
        rimColor: 0x38bdf8,
        rimInt: 2.6,
        lanternColor: 0x38bdf8,
        stoneTint: '#364152',
        weatherColor: 0xbae6fd,
        pillarColor: 0x1e293b,
        toriiColor: 0x334155,
      };
    case 'sakura':
      return {
        fogColor: 0x3b242c,
        fogDensity: 0.024,
        skyTop: 0x2a1828,
        skyHorizon: 0x8c5250,
        keyColor: 0xffe0b8,
        keyInt: 2.7,
        hemiSky: 0xf9a8d4,
        hemiGround: 0x352522,
        hemiInt: 1.0,
        rimColor: 0xfb7185,
        rimInt: 2.2,
        lanternColor: 0xfbbf24,
        stoneTint: '#594b44',
        weatherColor: 0xfda4af,
        pillarColor: 0x452d26,
        toriiColor: 0xb91c1c,
      };
    default: // bamboo
      return {
        fogColor: 0x0d1b2c,
        fogDensity: 0.026,
        skyTop: 0x07101c,
        skyHorizon: 0x1d3a56,
        keyColor: 0xfbe5be,
        keyInt: 2.5,
        hemiSky: 0x7fb4e0,
        hemiGround: 0x172024,
        hemiInt: 0.95,
        rimColor: 0xf59e0b,
        rimInt: 2.2,
        lanternColor: 0xffaa33,
        stoneTint: '#3e474e',
        weatherColor: 0xd9f99d,
        pillarColor: 0x1b3b2c,
        toriiColor: 0x991b1b,
      };
  }
}

export function createStoneTextures(
  renderer: THREE.WebGLRenderer,
  baseHex: string
): {map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture} {
  const size = 512;
  const col = document.createElement('canvas');
  col.width = size;
  col.height = size;
  const ctx = col.getContext('2d')!;

  const rgh = document.createElement('canvas');
  rgh.width = size;
  rgh.height = size;
  const rctx = rgh.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#9a9a9a';
  rctx.fillRect(0, 0, size, size);

  const rows = 4;
  const cols = 4;
  const rw = size / cols;
  const rh = size / rows;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : rw * 0.5;
    for (let c = -1; c <= cols; c++) {
      const x = c * rw + offset;
      const y = r * rh;
      const shade = (Math.random() - 0.5) * 26;
      ctx.fillStyle =
        shade > 0
          ? `rgba(255,250,240,${(shade / 255) * 0.7})`
          : `rgba(0,0,0,${(-shade / 255) * 0.85})`;
      ctx.fillRect(x + 3, y + 3, rw - 6, rh - 6);

      // Subtle glossy wet stone variance
      const rv = Math.floor(115 + Math.random() * 90);
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.fillRect(x + 3, y + 3, rw - 6, rh - 6);

      // Mortar seam
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 1, y + 1, rw - 2, rh - 2);
      rctx.strokeStyle = '#e5e5e5';
      rctx.lineWidth = 4;
      rctx.strokeRect(x + 1, y + 1, rw - 2, rh - 2);
    }
  }

  // Fine surface grain speckles
  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(x, y, 2.5, 2.5);
  }

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(14, 4);
  map.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const roughnessMap = new THREE.CanvasTexture(rgh);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(14, 4);
  roughnessMap.anisotropy = renderer.capabilities.getMaxAnisotropy();

  return {map, roughnessMap};
}

export interface ArenaPropSet {
  group: THREE.Group;
  groundMat: THREE.MeshStandardMaterial;
  backdropMesh: THREE.Mesh;
  lanternLights: THREE.PointLight[];
  skyMat: THREE.ShaderMaterial;
  weatherMesh: THREE.InstancedMesh;
  weatherData: {x: number; y: number; z: number; vx: number; vy: number; rot: number; scale: number}[];
  scrollObjects: THREE.Object3D[];
}

export function buildArenaEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  stage: StageConfig,
  isSoftwareGl: boolean
): ArenaPropSet {
  const theme = getArenaTheme3D(stage);
  const group = new THREE.Group();
  scene.add(group);

  scene.background = new THREE.Color(theme.fogColor);
  scene.fog = new THREE.FogExp2(theme.fogColor, theme.fogDensity);

  // Atmospheric gradient sky dome
  const skyGeo = new THREE.SphereGeometry(55, 20, 14);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: {value: new THREE.Color(theme.skyTop)},
      horizonColor: {value: new THREE.Color(theme.skyHorizon)},
    },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      varying vec3 vPos;
      void main() {
        float h = clamp(normalize(vPos).y * 1.45 + 0.12, 0.0, 1.0);
        gl_FragColor = vec4(mix(horizonColor, topColor, pow(h, 0.85)), 1.0);
      }
    `,
  });
  group.add(new THREE.Mesh(skyGeo, skyMat));

  // Textured stone courtyard bridge stretching smoothly into the distance
  const {map, roughnessMap} = createStoneTextures(renderer, theme.stoneTint);
  const groundMat = new THREE.MeshStandardMaterial({
    map,
    roughnessMap,
    roughness: 0.72,
    metalness: 0.12,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(76, 18), groundMat);
  ground.rotation.x = -Math.PI * 0.5;
  ground.position.set(0, 0, -1);
  ground.receiveShadow = true;
  group.add(ground);

  // Subtle dark outer valley floor extending beyond the bridge so world never looks like a floating strip
  const outerFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 100),
    new THREE.MeshStandardMaterial({color: theme.fogColor, roughness: 0.95, metalness: 0})
  );
  outerFloor.rotation.x = -Math.PI * 0.5;
  outerFloor.position.set(0, -0.35, -18);
  group.add(outerFloor);

  // Distant painted vista plane blending softly behind the bridge
  const backdropMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(46, 19), backdropMat);
  backdropMesh.position.set(0, 7.2, -16.5);
  group.add(backdropMesh);

  // Load painterly stage artwork onto distant parallax plane (optional graceful fallback if offline)
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  loader.load(stage.imageUrl, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    backdropMat.map = tex;
    backdropMat.needsUpdate = true;
  });

  // Shadow Knight signature massive glowing Moon / Blood Moon / Storm Moon with volumetric halo!
  const moonColor =
    stage.id === 'citadel'
      ? 0xff5a36
      : stage.id === 'storm'
        ? 0x7dd3fc
        : stage.id === 'sakura'
          ? 0xfecdd3
          : 0xfef3c7;
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 32),
    new THREE.MeshBasicMaterial({color: moonColor, fog: false})
  );
  moonDisc.position.set(1.5, 5.4, -15.4);
  group.add(moonDisc);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getSoftGlowTexture(),
      color: moonColor,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      fog: false,
    })
  );
  moonHalo.scale.set(18, 18, 1);
  moonHalo.position.set(1.5, 5.4, -15.5);
  group.add(moonHalo);

  // Diagonal volumetric moonbeam god-ray shafts sweeping across the duel zone
  const rayMat = new THREE.MeshBasicMaterial({
    color: moonColor,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0.048,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 3; i++) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 16), rayMat);
    ray.position.set(-4.5 + i * 4.8, 5.6, -2.5);
    ray.rotation.z = -0.34;
    group.add(ray);
  }

  // Etched glowing combat rune ring in the stone courtyard center
  const runeRing = new THREE.Mesh(
    new THREE.RingGeometry(2.65, 2.8, 48),
    new THREE.MeshBasicMaterial({
      color: theme.rimColor,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  runeRing.rotation.x = -Math.PI * 0.5;
  runeRing.position.set(0.2, 0.025, 0);
  group.add(runeRing);

  // Flanking stone bridge curbs
  const curbMat = new THREE.MeshStandardMaterial({color: 0x2b3038, roughness: 0.85, metalness: 0.08});
  for (const zPos of [-4.2, 2.8]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(76, 0.34, 0.55), curbMat);
    curb.position.set(0, 0.14, zPos);
    curb.receiveShadow = true;
    group.add(curb);
  }

  // Scrolling journey props: Torii gates, Stone Tōrō Lanterns, Bamboo / Pillars
  const scrollObjects: THREE.Object3D[] = [];
  const lanternLights: THREE.PointLight[] = [];
  const toriiMat = new THREE.MeshStandardMaterial({color: theme.toriiColor, roughness: 0.55, metalness: 0.15});
  const stoneMat = new THREE.MeshStandardMaterial({color: 0x4b5563, roughness: 0.9, metalness: 0.06});
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: theme.lanternColor,
    emissive: theme.lanternColor,
    emissiveIntensity: 3.0,
    roughness: 0.3,
  });
  const pillarMat = new THREE.MeshStandardMaterial({color: theme.pillarColor, roughness: 0.72, metalness: 0.08});

  // 3 monumental Vermilion Torii Gates spaced along the journey road
  for (let i = 0; i < 3; i++) {
    const gate = new THREE.Group();
    gate.position.set(-14 + i * 15, 0, -5.6);
    const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 6.4, 10), toriiMat);
    pL.position.set(-2.5, 3.2, 0);
    const pR = pL.clone();
    pR.position.x = 2.5;
    const beamTop = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.42, 0.52), toriiMat);
    beamTop.position.set(0, 6.35, 0);
    const beamMid = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.28, 0.34), toriiMat);
    beamMid.position.set(0, 5.25, 0);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.18, 0.66), curbMat);
    cap.position.set(0, 6.62, 0);
    gate.add(pL, pR, beamTop, beamMid, cap);
    group.add(gate);
    scrollObjects.push(gate);
  }

  // 6 Glowing Stone Tōrō Lanterns lining the courtyard
  for (let i = 0; i < 6; i++) {
    const lantern = new THREE.Group();
    lantern.position.set(-16 + i * 6.8, 0, -4.45);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.38, 6), stoneMat);
    base.position.y = 0.19;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.35, 6), stoneMat);
    post.position.y = 1.02;
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), lanternGlowMat);
    box.position.y = 1.88;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.36, 4), stoneMat);
    roof.position.y = 2.24;
    roof.rotation.y = Math.PI * 0.25;
    // Soft bloom flame halo on each stone lantern
    const lGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getSoftGlowTexture(),
        color: theme.lanternColor,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      })
    );
    lGlow.scale.set(2.4, 2.4, 1);
    lGlow.position.y = 1.9;
    lantern.add(base, post, box, roof, lGlow);
    group.add(lantern);
    scrollObjects.push(lantern);

    // Keep dynamic point lights tight (<= 2) for smooth phone WebGL performance
    if (!isSoftwareGl && (i === 2 || i === 4)) {
      const pl = new THREE.PointLight(theme.lanternColor, 3.8, 11, 2);
      pl.position.set(0, 2.0, 0.45);
      lantern.add(pl);
      lanternLights.push(pl);
    }
  }

  // Distant bamboo stalks / sakura trunks / storm pillars for layered depth parallax
  for (let i = 0; i < 16; i++) {
    const h = 6 + (i % 4) * 2.2;
    const r = stage.id === 'bamboo' ? 0.14 : 0.28;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, h, 7), pillarMat);
    stalk.position.set(-20 + i * 2.8 + (Math.random() - 0.5) * 0.6, h * 0.5, -7.2 - (i % 3) * 1.6);
    group.add(stalk);
    scrollObjects.push(stalk);

    if (stage.id === 'sakura') {
      const canopy = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.45, 0),
        new THREE.MeshStandardMaterial({color: 0xf472b6, roughness: 0.85, metalness: 0})
      );
      canopy.scale.set(1.4, 0.72, 1.0);
      canopy.position.set(0, h * 0.48, 0);
      stalk.add(canopy);
    }
  }

  // GPU Instanced Weather Particles (sakura petals, storm rain, citadel embers, bamboo mist)
  const wCount = stage.weather === 'rain' ? 120 : 64;
  const wGeo =
    stage.weather === 'rain'
      ? new THREE.BoxGeometry(0.025, 0.55, 0.025)
      : stage.weather === 'petals'
        ? new THREE.PlaneGeometry(0.16, 0.09)
        : new THREE.SphereGeometry(stage.weather === 'mist' ? 0.18 : 0.06, 6, 6);
  const wMat = new THREE.MeshBasicMaterial({
    color: theme.weatherColor,
    transparent: true,
    opacity: stage.weather === 'mist' ? 0.22 : 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const weatherMesh = new THREE.InstancedMesh(wGeo, wMat, wCount);
  weatherMesh.frustumCulled = false;
  const weatherData: ArenaPropSet['weatherData'] = [];
  for (let i = 0; i < wCount; i++) {
    weatherData.push({
      x: (Math.random() - 0.5) * 28,
      y: Math.random() * 9,
      z: (Math.random() - 0.5) * 10 - 1.5,
      vx: stage.weather === 'rain' ? -2.2 : stage.weather === 'petals' ? -1.4 : (Math.random() - 0.5) * 0.6,
      vy:
        stage.weather === 'rain'
          ? -12
          : stage.weather === 'embers'
            ? 1.6 + Math.random() * 1.4
            : stage.weather === 'petals'
              ? -1.1 - Math.random() * 0.8
              : 0.12,
      rot: Math.random() * Math.PI * 2,
      scale: 0.75 + Math.random() * 0.55,
    });
  }
  group.add(weatherMesh);

  return {
    group,
    groundMat,
    backdropMesh,
    lanternLights,
    skyMat,
    weatherMesh,
    weatherData,
    scrollObjects,
  };
}

export function disposeArenaEnvironment(scene: THREE.Scene, set: ArenaPropSet): void {
  scene.remove(set.group);
  set.groundMat.map?.dispose();
  set.groundMat.roughnessMap?.dispose();
  set.group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      mats.forEach((mat) => mat?.dispose());
    }
  });
}

// ---------- 3D Combat VFX & Impact Sparks ----------
export interface Spark3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
  color: THREE.Color;
}

export interface SlashEffect3D {
  group: THREE.Group;
  elapsed: number;
  duration: number;
  kind: 'arc' | 'cross' | 'ring' | 'bolt' | 'nova' | 'wave' | 'rain';
  baseScale: number;
}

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
  const mult = tierLabel === 'rare' ? 1.45 : tierLabel === 'flawless_special' ? 1.22 : 1.0;

  let kind: SlashEffect3D['kind'] = 'arc';

  const makeMat = (col: THREE.Color, op = 0.92) =>
    new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: op,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

  if (move.pattern === 'lightning_strike' || move.pattern === 'chain_lightning') {
    kind = 'bolt';
    const count = move.pattern === 'chain_lightning' ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 9, 6), makeMat(i === 0 ? c1 : c2));
      bolt.position.set((i - (count - 1) * 0.5) * 1.1, 3.2, (Math.random() - 0.5) * 0.5);
      bolt.rotation.z = (Math.random() - 0.5) * 0.18;
      g.add(bolt);
    }
    const core = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.08, 8, 24), makeMat(c2));
    core.rotation.x = Math.PI * 0.5;
    core.position.y = -y + 0.06;
    g.add(core);
  } else if (move.pattern === 'eclipse_nova' || move.pattern === 'meteor_drop') {
    kind = 'nova';
    const orb = new THREE.Mesh(new THREE.SphereGeometry(1.0 * mult, 16, 12), makeMat(c2, 0.65));
    g.add(orb);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.45 * mult, 0.12, 8, 28), makeMat(c1));
    halo.rotation.x = Math.PI * 0.35;
    g.add(halo);
  } else if (move.pattern === 'ground_shatter' || move.pattern === 'ink_ring') {
    kind = 'ring';
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25 * mult, 0.14, 8, 28), makeMat(c1));
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = -y + 0.08;
    g.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.85 * mult, 0.09, 8, 24), makeMat(c2));
    ring2.rotation.x = Math.PI * 0.5;
    ring2.position.y = -y + 0.12;
    g.add(ring2);
  } else if (move.pattern === 'double_cross' || move.pattern === 'dimension_cut') {
    kind = 'cross';
    const cuts = move.pattern === 'dimension_cut' ? 5 : 2;
    for (let i = 0; i < cuts; i++) {
      const ang = -0.8 + (i / Math.max(1, cuts - 1)) * 1.6;
      const blade = new THREE.Mesh(new THREE.PlaneGeometry(3.8 * mult, 0.18 * mult), makeMat(i % 2 === 0 ? c1 : c2));
      blade.rotation.z = ang;
      blade.position.z = 0.25 + i * 0.04;
      g.add(blade);
    }
  } else if (move.pattern === 'blade_rain') {
    kind = 'rain';
    for (let i = 0; i < 7; i++) {
      const sword = new THREE.Mesh(new THREE.ConeGeometry(0.08, 1.5, 5), makeMat(i % 2 === 0 ? c1 : c2));
      sword.position.set((i - 3) * 0.55, 1.8 + (i % 3) * 0.65, (Math.random() - 0.5) * 0.8);
      sword.rotation.z = -2.45;
      g.add(sword);
    }
  } else if (move.pattern === 'spinning_vortex' || move.pattern === 'petal_storm') {
    kind = 'ring';
    for (let i = 0; i < 3; i++) {
      const swirl = new THREE.Mesh(new THREE.TorusGeometry((1.05 + i * 0.35) * mult, 0.075, 8, 26, Math.PI * 1.55), makeMat(i % 2 === 0 ? c1 : c2));
      swirl.rotation.x = Math.PI * 0.48 + (i - 1) * 0.3;
      swirl.rotation.z = i * 1.1;
      g.add(swirl);
    }
  } else {
    kind = 'arc';
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.45 * mult, 0.14 * mult, 8, 22, Math.PI * 1.15), makeMat(c2));
    arc.rotation.z = -Math.PI * 0.32 + (Math.random() - 0.5) * 1.4;
    arc.scale.set(1.0, 1.0, 0.35);
    g.add(arc);
    const core = new THREE.Mesh(new THREE.TorusGeometry(1.48 * mult, 0.055 * mult, 6, 22, Math.PI * 0.95), makeMat(new THREE.Color(0xffffff)));
    core.rotation.z = arc.rotation.z + 0.08;
    g.add(core);
  }

  scene.add(g);
  return {
    group: g,
    elapsed: 0,
    duration: Math.max(0.32, Math.min(0.68, move.duration * 0.85)),
    kind,
    baseScale: mult,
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
  g.position.set(x, y, z);
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(colorHex),
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const arc = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.12, 8, 20, Math.PI * 1.1), mat);
  arc.rotation.z = Math.PI * 0.65;
  g.add(arc);
  scene.add(g);
  return {
    group: g,
    elapsed: 0,
    duration: 0.32,
    kind: 'wave',
    baseScale: 1,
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
    }
  });
}
