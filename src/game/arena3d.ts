import * as THREE from 'three';
import {getSoftGlowTexture} from './fighter3d';
import {StageConfig, SwordMove} from './types';

export interface ArenaTheme3D {
  fogColor: number;
  fogDensity: number;
  skyTop: number;
  skyMid: number;
  skyHorizon: number;
  moonColor: number;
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
  silhouetteFar: number;
  silhouetteMid: number;
  mistColor: number;
}

// Authentic Shadow Knight (Fansipan) Play Store chapter palettes:
// Deep midnight zenith -> LUMINOUS backlit mist horizon so obsidian silhouettes POP with razor clarity!
export function getArenaTheme3D(stage: StageConfig): ArenaTheme3D {
  switch (stage.id) {
    case 'citadel': // Infernal Ruined Citadel — Blood Eclipse & Molten Ash
      return {
        fogColor: 0x3b0f12,
        fogDensity: 0.025,
        skyTop: 0x0b0308,
        skyMid: 0x451218,
        skyHorizon: 0xbe3a24,
        moonColor: 0xff6b35,
        keyColor: 0xffb38a,
        keyInt: 1.15,
        hemiSky: 0xff6e4a,
        hemiGround: 0x0d0407,
        hemiInt: 0.65,
        rimColor: 0xff3b30,
        rimInt: 3.4,
        lanternColor: 0xff7b29,
        stoneTint: '#1a1214',
        weatherColor: 0xff9e44,
        silhouetteFar: 0x24090c,
        silhouetteMid: 0x0c0407,
        mistColor: 0xe05232,
      };
    case 'storm': // Abyssal Storm Keep — Electric Cobalt-Violet Mist
      return {
        fogColor: 0x101c3a,
        fogDensity: 0.024,
        skyTop: 0x040714,
        skyMid: 0x1a2858,
        skyHorizon: 0x4e66c8,
        moonColor: 0x93c5fd,
        keyColor: 0xb8d9ff,
        keyInt: 1.05,
        hemiSky: 0x60a5fa,
        hemiGround: 0x050814,
        hemiInt: 0.68,
        rimColor: 0x38bdf8,
        rimInt: 3.6,
        lanternColor: 0x38bdf8,
        stoneTint: '#111622',
        weatherColor: 0x7dd3fc,
        silhouetteFar: 0x0b122b,
        silhouetteMid: 0x040711,
        mistColor: 0x4f75e8,
      };
    case 'sakura': // Twilight Amethyst Ruin — Magenta-Indigo Dark Fantasy
      return {
        fogColor: 0x2b102d,
        fogDensity: 0.023,
        skyTop: 0x090412,
        skyMid: 0x431842,
        skyHorizon: 0xc2497c,
        moonColor: 0xf9a8d4,
        keyColor: 0xfbcfe8,
        keyInt: 1.15,
        hemiSky: 0xf472b6,
        hemiGround: 0x0b0510,
        hemiInt: 0.68,
        rimColor: 0xf43f5e,
        rimInt: 3.2,
        lanternColor: 0xf472b6,
        stoneTint: '#19101a',
        weatherColor: 0xf9a8d4,
        silhouetteFar: 0x1e0921,
        silhouetteMid: 0x09030b,
        mistColor: 0xc94f86,
      };
    default: // bamboo -> Cursed Moonlit Grove (iconic Shadow Knight teal-cyan moonlit fog!)
      return {
        fogColor: 0x0e2a38,
        fogDensity: 0.022,
        skyTop: 0x030a12,
        skyMid: 0x123e4f,
        skyHorizon: 0x3ea0b8,
        moonColor: 0xcffafe,
        keyColor: 0xa5f3fc,
        keyInt: 1.0,
        hemiSky: 0x38bdf8,
        hemiGround: 0x040a10,
        hemiInt: 0.62,
        rimColor: 0x22d3ee,
        rimInt: 3.5,
        lanternColor: 0x22d3ee,
        stoneTint: '#0e141b',
        weatherColor: 0x67e8f9,
        silhouetteFar: 0x081b26,
        silhouetteMid: 0x03080e,
        mistColor: 0x38a5bd,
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
  rctx.fillStyle = '#484848'; // wet dark obsidian sheen!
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
      const shade = (Math.random() - 0.5) * 18;
      ctx.fillStyle =
        shade > 0
          ? `rgba(180,210,235,${(shade / 255) * 0.25})`
          : `rgba(0,0,0,${(-shade / 255) * 0.7})`;
      ctx.fillRect(x + 3, y + 3, rw - 6, rh - 6);

      // Wet rain puddles reflecting glowing slashes
      const rv = Math.floor(38 + Math.random() * 88);
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.fillRect(x + 3, y + 3, rw - 6, rh - 6);

      // Dark cracked gothic seam
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.lineWidth = 5;
      ctx.strokeRect(x + 1, y + 1, rw - 2, rh - 2);
      rctx.strokeStyle = '#d4d4d4';
      rctx.lineWidth = 5;
      rctx.strokeRect(x + 1, y + 1, rw - 2, rh - 2);
    }
  }

  for (let i = 0; i < 650; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(200,230,255,0.035)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(x, y, 3, 2);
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

function makeGothicArchGroup(mat: THREE.Material, glowColor: number): THREE.Group {
  const g = new THREE.Group();
  // Ruined gothic pointed cathedral archway silhouette (distinctly Shadow Knight Harmonia!)
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.2, 0.65), mat);
  pillarL.position.set(-2.2, 2.6, 0);
  const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.4, 0.65), mat);
  pillarR.position.set(2.2, 2.2, 0);
  // Pointed spire caps
  const spireL = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.4, 4), mat);
  spireL.position.set(-2.2, 6.2, 0);
  spireL.rotation.y = Math.PI * 0.25;
  const spireR = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.5, 4), mat);
  spireR.position.set(2.2, 4.9, 0);
  spireR.rotation.y = Math.PI * 0.25;
  // Broken pointed arch ribs reaching toward apex
  const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.1, 0.52), mat);
  ribL.position.set(-1.35, 5.7, 0);
  ribL.rotation.z = -0.52;
  const ribR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.2, 0.48), mat);
  ribR.position.set(1.55, 5.15, 0);
  ribR.rotation.z = 0.56;
  // Subtle hanging iron chain + glowing soul brazier inside arch
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 5), mat);
  chain.position.set(-1.45, 4.1, 0.2);
  const orb = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getSoftGlowTexture(),
      color: glowColor,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );
  orb.scale.set(1.1, 1.1, 1);
  orb.position.set(-1.45, 3.15, 0.2);
  g.add(pillarL, pillarR, spireL, spireR, ribL, ribR, chain, orb);
  return g;
}

function makeGnarledDeadTree(mat: THREE.Material, height: number): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.34, height, 6), mat);
  trunk.position.y = height * 0.5;
  trunk.rotation.z = (Math.random() - 0.5) * 0.14;
  g.add(trunk);

  // Twisted gothic dead branches silhouetted sharply against the moonlit mist
  const branches = [
    {y: height * 0.65, len: 2.3, ang: 0.85},
    {y: height * 0.72, len: 2.1, ang: -0.92},
    {y: height * 0.86, len: 1.6, ang: 0.62},
    {y: height * 0.9, len: 1.5, ang: -0.58},
  ];
  for (const b of branches) {
    const br = new THREE.Mesh(new THREE.ConeGeometry(0.09, b.len, 5), mat);
    br.position.set(Math.sin(b.ang) * (b.len * 0.35), b.y, 0);
    br.rotation.z = -b.ang;
    g.add(br);
  }
  return g;
}

function makeJaggedSkylineMesh(width: number, height: number, mat: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-width * 0.5, 0);
  const segs = 28;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = -width * 0.5 + t * width;
    // Tall gothic spires & jagged dark mountain crags framing sides, leaving center lower for Moon!
    const edgeWeight = Math.abs(t - 0.5) * 2;
    const spire = i % 5 === 0 ? 1.45 + Math.random() * 1.15 : 0;
    const y =
      1.6 +
      edgeWeight * height * 0.58 +
      Math.sin(t * Math.PI * 7) * 1.3 +
      Math.random() * 1.4 +
      spire;
    shape.lineTo(x, y);
  }
  shape.lineTo(width * 0.5, 0);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  return new THREE.Mesh(geo, mat);
}

// Tapered razor-sharp Shadow Knight crescent sword-wave geometry!
function makeCrescentBladeGeo(radius: number, thick: number, arcAngle: number): THREE.BufferGeometry {
  const segs = 22;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = (t - 0.5) * arcAngle;
    // Fat blazing belly in the middle tapering to needle-sharp horns at both ends!
    const w = Math.sin(t * Math.PI) * thick;
    const rOut = radius + w * 0.58;
    const rIn = radius - w * 0.42;
    positions.push(Math.cos(a) * rIn, Math.sin(a) * rIn, 0);
    positions.push(Math.cos(a) * rOut, Math.sin(a) * rOut, 0);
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
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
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
  mistLayers: THREE.Mesh[];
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

  // 3-stop luminous backlit sky dome shader (BRIGHT misty horizon directly behind dark fighters!)
  const skyGeo = new THREE.SphereGeometry(58, 22, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: {value: new THREE.Color(theme.skyTop)},
      midColor: {value: new THREE.Color(theme.skyMid)},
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
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      varying vec3 vPos;
      void main() {
        float h = clamp(normalize(vPos).y * 1.65 + 0.08, 0.0, 1.0);
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.36, h));
        col = mix(col, topColor, smoothstep(0.32, 0.92, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  group.add(new THREE.Mesh(skyGeo, skyMat));

  // Subtle dark wet obsidian combat floor reflecting slash glow & moonlit horizon
  const {map, roughnessMap} = createStoneTextures(renderer, theme.stoneTint);
  const groundMat = new THREE.MeshStandardMaterial({
    map,
    roughnessMap,
    roughness: 0.34,
    metalness: 0.48,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(82, 18), groundMat);
  ground.rotation.x = -Math.PI * 0.5;
  ground.position.set(0, 0, -1);
  ground.receiveShadow = true;
  group.add(ground);

  const outerFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 100),
    new THREE.MeshBasicMaterial({color: theme.silhouetteMid})
  );
  outerFloor.rotation.x = -Math.PI * 0.5;
  outerFloor.position.set(0, -0.35, -18);
  group.add(outerFloor);

  // Subtle distant texture plane blended very lightly so procedural gothic parallax stays hero
  const backdropMat = new THREE.MeshBasicMaterial({
    color: theme.skyHorizon,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  const backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(52, 22), backdropMat);
  backdropMesh.position.set(0, 7.5, -22);
  group.add(backdropMesh);

  // Colossal luminous Moon / Eclipse directly behind duelists for dramatic silhouette framing!
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(4.1, 40),
    new THREE.MeshBasicMaterial({color: theme.moonColor, fog: false})
  );
  moonDisc.position.set(0.4, 4.4, -17.5);
  group.add(moonDisc);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getSoftGlowTexture(),
      color: theme.skyHorizon,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      fog: false,
    })
  );
  moonHalo.scale.set(22, 22, 1);
  moonHalo.position.set(0.4, 4.4, -17.8);
  group.add(moonHalo);

  // Soft low horizon glow billboard right behind ground Y=1.4 so jet-black fighter legs pop!
  const horizonGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getSoftGlowTexture(),
      color: theme.mistColor,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      fog: false,
    })
  );
  horizonGlow.scale.set(34, 9.5, 1);
  horizonGlow.position.set(0, 1.5, -10.5);
  group.add(horizonGlow);

  // Diagonal volumetric light shafts slicing through the mist
  const rayMat = new THREE.MeshBasicMaterial({
    color: theme.moonColor,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0.04,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 3; i++) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 18), rayMat);
    ray.position.set(-4.6 + i * 4.8, 5.4, -4.5);
    ray.rotation.z = -0.34;
    group.add(ray);
  }

  // Far parallax jagged gothic castle skyline & crag silhouette
  const farMat = new THREE.MeshBasicMaterial({color: theme.silhouetteFar, fog: true});
  const farSkyline = makeJaggedSkylineMesh(54, 7.5, farMat);
  farSkyline.position.set(0, -0.4, -13.5);
  group.add(farSkyline);

  // Glowing rim edge along the arena floor lip
  const floorRim = new THREE.Mesh(
    new THREE.BoxGeometry(82, 0.06, 0.14),
    new THREE.MeshBasicMaterial({
      color: theme.rimColor,
      transparent: true,
      opacity: 0.52,
    })
  );
  floorRim.position.set(0, 0.04, -3.35);
  group.add(floorRim);

  // Dark craggy midground parapet silhouettes
  const scrollObjects: THREE.Object3D[] = [];
  const lanternLights: THREE.PointLight[] = [];
  const midMat = new THREE.MeshBasicMaterial({color: theme.silhouetteMid});
  const stoneMat = new THREE.MeshStandardMaterial({color: 0x090b10, roughness: 0.78, metalness: 0.2});

  // 3 monumental ruined Gothic Cathedral Arches (replaces red Torii gates!)
  for (let i = 0; i < 3; i++) {
    const arch = makeGothicArchGroup(midMat, theme.lanternColor);
    arch.position.set(-14 + i * 15, 0, -5.8);
    group.add(arch);
    scrollObjects.push(arch);
  }

  // 10 Gnarled dead twisted gothic trees framing the misty skyline
  for (let i = 0; i < 10; i++) {
    const tree = makeGnarledDeadTree(midMat, 4.4 + (i % 3) * 1.45);
    tree.position.set(-20 + i * 4.4 + (Math.random() - 0.5) * 0.9, 0, -6.5 - (i % 2) * 2.1);
    group.add(tree);
    scrollObjects.push(tree);
  }

  // 8 Tilted Gothic Obelisks / Gravestones & Soul Braziers lining the floor edge
  for (let i = 0; i < 8; i++) {
    const prop = new THREE.Group();
    prop.position.set(-18 + i * 5.2, 0, -3.85);
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.95 + (i % 3) * 0.55, 0.22),
      stoneMat
    );
    slab.position.y = (0.95 + (i % 3) * 0.55) * 0.5;
    slab.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.12;
    prop.add(slab);

    if (i % 2 === 0) {
      const brazierGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: getSoftGlowTexture(),
          color: theme.lanternColor,
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.62,
          depthWrite: false,
        })
      );
      brazierGlow.scale.set(1.8, 1.8, 1);
      brazierGlow.position.set(0, 1.55, 0.12);
      prop.add(brazierGlow);
    }
    group.add(prop);
    scrollObjects.push(prop);

    if (!isSoftwareGl && (i === 2 || i === 5)) {
      const pl = new THREE.PointLight(theme.lanternColor, 3.2, 10, 2);
      pl.position.set(0, 1.7, 0.8);
      prop.add(pl);
      lanternLights.push(pl);
    }
  }

  // Drifting low luminous ground mist bands behind fighters
  const mistLayers: THREE.Mesh[] = [];
  const mistMat = new THREE.MeshBasicMaterial({
    color: theme.mistColor,
    transparent: true,
    opacity: 0.11,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 3.2), mistMat);
    m.position.set(-14 + i * 11, 1.05 + (i % 2) * 0.55, -3.1 - (i % 2) * 1.4);
    group.add(m);
    mistLayers.push(m);
  }

  // Foreground dark framing rocky silhouette spikes along extreme bottom lip (2.5D depth!)
  for (let i = 0; i < 7; i++) {
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(0.45 + Math.random() * 0.3, 0.8 + Math.random() * 0.5, 4),
      midMat
    );
    spike.position.set(-14 + i * 4.8, 0.18, 3.4);
    spike.rotation.z = (Math.random() - 0.5) * 0.25;
    group.add(spike);
    scrollObjects.push(spike);
  }

  // GPU Instanced Weather Particles (glowing embers, electric rain, spirit wisps, dark petals)
  const wCount = stage.weather === 'rain' ? 140 : 72;
  const wGeo =
    stage.weather === 'rain'
      ? new THREE.BoxGeometry(0.025, 0.62, 0.025)
      : stage.weather === 'petals'
        ? new THREE.PlaneGeometry(0.16, 0.09)
        : new THREE.SphereGeometry(stage.weather === 'mist' ? 0.14 : 0.065, 6, 6);
  const wMat = new THREE.MeshBasicMaterial({
    color: theme.weatherColor,
    transparent: true,
    opacity: stage.weather === 'mist' ? 0.38 : 0.88,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const weatherMesh = new THREE.InstancedMesh(wGeo, wMat, wCount);
  weatherMesh.frustumCulled = false;
  const weatherData: ArenaPropSet['weatherData'] = [];
  for (let i = 0; i < wCount; i++) {
    weatherData.push({
      x: (Math.random() - 0.5) * 28,
      y: Math.random() * 8.5,
      z: (Math.random() - 0.5) * 9 - 1.5,
      vx: stage.weather === 'rain' ? -2.6 : stage.weather === 'petals' ? -1.5 : (Math.random() - 0.5) * 0.8,
      vy:
        stage.weather === 'rain'
          ? -13.5
          : stage.weather === 'embers'
            ? 1.9 + Math.random() * 1.6
            : stage.weather === 'petals'
              ? -1.2 - Math.random() * 0.9
              : 0.32 + Math.random() * 0.35,
      rot: Math.random() * Math.PI * 2,
      scale: 0.72 + Math.random() * 0.6,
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
    mistLayers,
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
    } else if ((obj as THREE.Sprite).isSprite) {
      (obj as THREE.Sprite).material?.dispose();
    }
  });
}

// ---------- 3D Shadow Knight Crescent Slash VFX & Sparks ----------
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
  kind: 'arc' | 'cross' | 'ring' | 'bolt' | 'nova' | 'wave' | 'rain' | 'ghost';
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
  const mult = tierLabel === 'rare' ? 1.55 : tierLabel === 'flawless_special' ? 1.3 : 1.08;

  let kind: SlashEffect3D['kind'] = 'arc';

  const makeMat = (col: THREE.Color, op = 0.96) =>
    new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: op,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

  // Always add a blinding hit-impact center flare sprite for explosive Shadow Knight punch!
  const flash = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getSoftGlowTexture(),
      color: c2,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })
  );
  flash.scale.set(2.8 * mult, 2.8 * mult, 1);
  g.add(flash);

  if (move.pattern === 'lightning_strike' || move.pattern === 'chain_lightning') {
    kind = 'bolt';
    const count = move.pattern === 'chain_lightning' ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 10, 5), makeMat(i === 0 ? new THREE.Color(0xffffff) : c1));
      bolt.position.set((i - (count - 1) * 0.5) * 1.15, 3.6, (Math.random() - 0.5) * 0.5);
      bolt.rotation.z = (Math.random() - 0.5) * 0.22;
      g.add(bolt);
    }
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85 * mult, 1.55 * mult, 28), makeMat(c2));
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = -y + 0.05;
    g.add(ring);
  } else if (move.pattern === 'eclipse_nova' || move.pattern === 'meteor_drop') {
    kind = 'nova';
    const outer = new THREE.Mesh(new THREE.SphereGeometry(1.15 * mult, 16, 12), makeMat(c1, 0.62));
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.55 * mult, 12, 10), makeMat(new THREE.Color(0xffffff), 0.95));
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.3 * mult, 1.9 * mult, 32), makeMat(c2));
    ring.rotation.x = Math.PI * 0.35;
    g.add(outer, core, ring);
  } else if (move.pattern === 'ground_shatter' || move.pattern === 'ink_ring') {
    kind = 'ring';
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.95 * mult, 1.75 * mult, 28), makeMat(c1));
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = -y + 0.06;
    g.add(ring);
    // Jagged dark obsidian shockwave spikes bursting upward!
    const shardMat = new THREE.MeshBasicMaterial({color: 0x05070c});
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.16 * mult, 1.25 * mult, 4), i % 2 === 0 ? shardMat : makeMat(c2));
      shard.position.set(Math.cos(a) * 1.15 * mult, -y + 0.55 * mult, Math.sin(a) * 0.55);
      shard.rotation.z = -Math.cos(a) * 0.45;
      g.add(shard);
    }
  } else if (move.pattern === 'double_cross' || move.pattern === 'dimension_cut') {
    kind = 'cross';
    const cuts = move.pattern === 'dimension_cut' ? 6 : 2;
    for (let i = 0; i < cuts; i++) {
      const ang = -0.95 + (i / Math.max(1, cuts - 1)) * 1.9;
      const blade = new THREE.Mesh(makeCrescentBladeGeo(2.0 * mult, 0.34 * mult, Math.PI * 0.72), makeMat(i % 2 === 0 ? c1 : c2));
      blade.rotation.z = ang;
      blade.position.z = 0.25 + i * 0.04;
      g.add(blade);
      const hot = new THREE.Mesh(makeCrescentBladeGeo(2.0 * mult, 0.12 * mult, Math.PI * 0.62), makeMat(new THREE.Color(0xffffff)));
      hot.rotation.z = ang;
      hot.position.z = 0.28 + i * 0.04;
      g.add(hot);
    }
  } else if (move.pattern === 'blade_rain') {
    kind = 'rain';
    for (let i = 0; i < 8; i++) {
      const sword = new THREE.Mesh(new THREE.ConeGeometry(0.09, 1.9, 4), makeMat(i % 2 === 0 ? c1 : c2));
      sword.position.set((i - 3.5) * 0.52, 2.0 + (i % 3) * 0.65, (Math.random() - 0.5) * 0.6);
      sword.rotation.z = -2.42;
      g.add(sword);
    }
  } else if (move.pattern === 'spinning_vortex' || move.pattern === 'petal_storm') {
    kind = 'ring';
    for (let i = 0; i < 3; i++) {
      const swirl = new THREE.Mesh(makeCrescentBladeGeo((1.25 + i * 0.42) * mult, 0.38 * mult, Math.PI * 1.35), makeMat(i % 2 === 0 ? c1 : c2));
      swirl.rotation.x = Math.PI * 0.42 + (i - 1) * 0.35;
      swirl.rotation.z = i * 1.3;
      g.add(swirl);
    }
  } else {
    // Huge sweeping jagged Shadow Knight crescent sword-wave!
    kind = 'arc';
    const rot = -0.55 + (Math.random() - 0.5) * 1.65;
    const outerArc = new THREE.Mesh(makeCrescentBladeGeo(1.78 * mult, 0.58 * mult, Math.PI * 0.98), makeMat(c2, 0.92));
    outerArc.rotation.z = rot;
    outerArc.position.x = -0.45;
    g.add(outerArc);

    const innerHot = new THREE.Mesh(makeCrescentBladeGeo(1.84 * mult, 0.2 * mult, Math.PI * 0.85), makeMat(new THREE.Color(0xffffff), 0.98));
    innerHot.rotation.z = rot;
    innerHot.position.x = -0.42;
    innerHot.position.z = 0.06;
    g.add(innerHot);
  }

  scene.add(g);
  return {
    group: g,
    elapsed: 0,
    duration: Math.max(0.34, Math.min(0.68, move.duration * 0.88)),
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
  const c = new THREE.Color(colorHex);
  const arc = new THREE.Mesh(
    makeCrescentBladeGeo(1.55, 0.44, Math.PI * 0.92),
    new THREE.MeshBasicMaterial({
      color: c,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  arc.rotation.z = Math.PI * 0.95;
  arc.position.x = 0.5;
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
    } else if ((obj as THREE.Sprite).isSprite) {
      (obj as THREE.Sprite).material?.dispose();
    }
  });
}
