import React, {useEffect, useImperativeHandle, useRef, useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  ArenaPropSet,
  buildArenaEnvironment,
  Debris3D,
  disposeArenaEnvironment,
  disposeSlashEffect3D,
  getArenaTheme3D,
  SlashEffect3D,
  Spark3D,
  spawnAfterimage3D,
  spawnEnemyWaveEffect3D,
  spawnMoveEffect3D,
  spawnQuickSlashVFX,
  spawnTelegraphVFX,
} from '../game/arena3d';
import {SOLDIER_ARCHETYPES} from '../game/enemies';
import {
  buildFighter3D,
  disposeFighter3D,
  Fighter3D,
  getBladeTipWorld,
  Pose3DId,
  snapFighterStrike3D,
  updateFighter3D,
} from '../game/fighter3d';
import {EnemyArchetype, StageConfig, SwordMove} from '../game/types';

export interface ArenaHandle {
  triggerStrike: (
    move: SwordMove,
    damage: number,
    tierLabel: 'normal' | 'flawless_special' | 'rare'
  ) => {defeated: boolean; parried: boolean};
  triggerQuickSlash: (color?: string) => void;
  spawnEnemy: (archetype: EnemyArchetype, hpMultiplier?: number) => void;
  clearEnemies: () => void;
  resetArena: () => void;
}

interface ArenaCanvasProps {
  stage: StageConfig;
  paused: boolean;
  zenMode: boolean;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  enemyName: string;
  enemySubtitle: string;
  enemyIsBoss: boolean;
  wave: number;
  modeLabel: string;
  combo: number;
  wpm: number;
  lastMoveName: string;
  lastMoveStyle: string;
  lastMoveKey: number;
  lastMoveRare: boolean;
  achievementToast: {title: string; description: string; key: number} | null;
  showHud: boolean;
  onPlayerDamaged: (damage: number) => void;
  onEnemyDefeated: (archetype: EnemyArchetype) => void;
  onEnemyHpChange: (hp: number, maxHp: number) => void;
}

interface UnitEnemy {
  uid: number;
  archetype: EnemyArchetype;
  fighter: Fighter3D;
  hp: number;
  maxHp: number;
  x: number;
  z: number;
  homeZ: number;
  y: number;
  vy: number;
  knockX: number;
  state: 'queue' | 'approach' | 'idle' | 'telegraph' | 'attack' | 'recover' | 'hurt' | 'ko';
  stateTimer: number;
  attackTimer: number;
  attackStyle: 'lunge' | 'leap_slam' | 'spin_slash' | 'wave';
  hasHit: boolean;
  koTimer: number;
  isLeader: boolean;
}

interface ScreenPopup {
  id: number;
  text: string;
  color: string;
  x: number;
  y: number;
  scale: number;
  life: number;
  maxLife: number;
  vx: number;
  vy: number;
  worldX: number;
  worldY: number;
  worldZ: number;
}

const SLASH_COMBOS: {from: Pose3DId; to: Pose3DId}[] = [
  {from: 'overhead_windup', to: 'slash_high'},
  {from: 'overhead_windup', to: 'overhead_chop'},
  {from: 'slash_low', to: 'rising_cut'},
  {from: 'idle', to: 'slash_mid'},
  {from: 'parry', to: 'slash_low'},
  {from: 'dash', to: 'thrust'},
  {from: 'slash_high', to: 'spin_cut'},
];

const AOE_PATTERNS = new Set([
  'spinning_vortex',
  'petal_storm',
  'dimension_cut',
  'blade_rain',
  'twin_dragon',
  'ground_shatter',
  'eclipse_nova',
  'wave_projectile',
  'chain_lightning',
]);

// Pre-allocated math helpers (zero GC inside animation loop)
const _v3 = new THREE.Vector3();
const _v3b = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _colA = new THREE.Color();
const _colB = new THREE.Color();
const MAX_SPARKS = 140;

function getStrikePoses(move: SwordMove): {from: Pose3DId; to: Pose3DId} {
  if (
    move.pattern === 'overhead_cleave' ||
    move.pattern === 'meteor_drop' ||
    move.pattern === 'ground_shatter'
  ) {
    return {from: 'overhead_windup', to: 'overhead_chop'};
  }
  if (move.pattern === 'rising_upper' || move.pattern === 'crescent_moon') {
    return {from: 'slash_low', to: 'rising_cut'};
  }
  if (move.pattern === 'blink_thrust' || move.pattern === 'spiral_lance') {
    return {from: 'dash', to: 'thrust'};
  }
  if (move.pattern === 'spinning_vortex' || move.pattern === 'petal_storm' || move.motion === 'spin') {
    return {from: 'slash_high', to: 'spin_cut'};
  }
  if (move.motion === 'leap' || move.motion === 'vault') {
    return {from: 'overhead_windup', to: 'jump_slash'};
  }
  return SLASH_COMBOS[Math.floor(Math.random() * SLASH_COMBOS.length)];
}

export const ArenaCanvas = React.forwardRef<ArenaHandle, ArenaCanvasProps>(
  function ArenaCanvas(props, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const overlayRef = useRef<HTMLDivElement | null>(null);
    const propsRef = useRef(props);
    propsRef.current = props;

    const [counterPos, setCounterPos] = useState<{x: number; y: number; visible: boolean}>({
      x: 0,
      y: 0,
      visible: false,
    });
    const [squadAliveCount, setSquadAliveCount] = useState(0);
    const [impactFx, setImpactFx] = useState<{key: number; color: string; speedLines: boolean} | null>(null);

    const worldRef = useRef<{
      scene: THREE.Scene | null;
      camera: THREE.PerspectiveCamera | null;
      renderer: THREE.WebGLRenderer | null;
      composer: EffectComposer | null;
      keyLight: THREE.DirectionalLight | null;
      hemiLight: THREE.HemisphereLight | null;
      rimLight: THREE.DirectionalLight | null;
      clashLight: THREE.PointLight | null;
      clashLightInt: number;
      envSet: ArenaPropSet | null;
      hero: Fighter3D | null;
      heroX: number;
      heroHomeX: number;
      heroTargetX: number;
      heroY: number;
      heroVy: number;
      heroPose: Pose3DId;
      heroPoseTimer: number;
      heroTrailTimer: number;
      heroTrailColor: THREE.Color;
      lastSlashIdx: number;
      enemies: UnitEnemy[];
      leaderArchetype: EnemyArchetype | null;
      waveCleared: boolean;
      sparksMesh: THREE.InstancedMesh | null;
      sparks: Spark3D[];
      debrisMesh: THREE.InstancedMesh | null;
      debris: Debris3D[];
      emberTimer: number;
      effects: SlashEffect3D[];
      popups: ScreenPopup[];
      popupLayer: HTMLDivElement | null;
      camTargetX: number;
      camZoomOffset: number;
      shakeMag: number;
      hitstop: number;
      journeyScroll: number;
      time: number;
      nextUid: number;
      width: number;
      height: number;
      reducedMotion: boolean;
      activeColor: string;
    }>({
      scene: null,
      camera: null,
      renderer: null,
      composer: null,
      keyLight: null,
      hemiLight: null,
      rimLight: null,
      clashLight: null,
      clashLightInt: 0,
      envSet: null,
      hero: null,
      heroX: -2.0,
      heroHomeX: -2.0,
      heroTargetX: -2.0,
      heroY: 0,
      heroVy: 0,
      heroPose: 'idle',
      heroPoseTimer: 0,
      heroTrailTimer: 0,
      heroTrailColor: new THREE.Color('#22d3ee'),
      lastSlashIdx: -1,
      enemies: [],
      leaderArchetype: null,
      waveCleared: false,
      sparksMesh: null,
      sparks: [],
      debrisMesh: null,
      debris: [],
      emberTimer: 0,
      effects: [],
      popups: [],
      popupLayer: null,
      camTargetX: 0,
      camZoomOffset: 0,
      shakeMag: 0,
      hitstop: 0,
      journeyScroll: 0,
      time: 0,
      nextUid: 1,
      width: 960,
      height: 360,
      reducedMotion: false,
      activeColor: '#22d3ee',
    });

    const triggerClashLight = (x: number, y: number, z: number, colorHex: string, intensity: number) => {
      const w = worldRef.current;
      if (!w.clashLight) return;
      w.clashLight.color.set(colorHex);
      w.clashLight.position.set(x, y, z + 0.8);
      w.clashLightInt = Math.max(w.clashLightInt, intensity);
    };

    const spawnDebris = (x: number, z: number, count: number) => {
      const w = worldRef.current;
      for (let i = 0; i < count; i++) {
        if (w.debris.length >= 42) w.debris.shift();
        w.debris.push({
          x: x + (Math.random() - 0.5) * 0.9,
          y: 0.16 + Math.random() * 0.35,
          z: z + (Math.random() - 0.5) * 0.8,
          vx: (Math.random() - 0.5) * 6.5,
          vy: 3.4 + Math.random() * 5.2,
          vz: (Math.random() - 0.5) * 3.8,
          rx: Math.random() * 6,
          ry: Math.random() * 6,
          vrx: (Math.random() - 0.5) * 14,
          vry: (Math.random() - 0.5) * 14,
          life: 0.75 + Math.random() * 0.45,
          maxLife: 1.2,
          scale: 0.1 + Math.random() * 0.14,
        });
      }
    };

    const spawnAfterimage = (x: number, y: number, colorHex: string) => {
      const w = worldRef.current;
      if (!w.scene || w.reducedMotion) return;
      w.effects.push(spawnAfterimage3D(w.scene, x, y, colorHex));
    };

    const spawnSparks = (x: number, y: number, z: number, colorHex: string, color2Hex: string, count: number) => {
      const w = worldRef.current;
      _colA.set(colorHex);
      _colB.set(color2Hex);
      for (let i = 0; i < count; i++) {
        if (w.sparks.length >= MAX_SPARKS) w.sparks.shift();
        const theta = Math.random() * Math.PI * 2;
        const speed = 2.8 + Math.random() * 6.5;
        w.sparks.push({
          x,
          y,
          z,
          vx: Math.cos(theta) * speed,
          vy: 1.5 + Math.random() * 4.8,
          vz: (Math.random() - 0.5) * 3.5,
          life: 0.28 + Math.random() * 0.28,
          maxLife: 0.56,
          scale: 0.7 + Math.random() * 0.9,
          color: (i % 2 === 0 ? _colA : _colB).clone(),
        });
      }
    };

    const spawnPopup = (x: number, y: number, z: number, text: string, color: string, scale = 1) => {
      const w = worldRef.current;
      w.popups.push({
        id: w.nextUid++,
        text,
        color,
        x: 0,
        y: 0,
        scale,
        life: 0.85,
        maxLife: 0.85,
        vx: (Math.random() - 0.5) * 14,
        vy: -48,
        worldX: x,
        worldY: y,
        worldZ: z,
      });
    };

    const clearEnemyUnits = () => {
      const w = worldRef.current;
      if (!w.scene) return;
      for (const e of w.enemies) {
        w.scene.remove(e.fighter.root);
        w.scene.remove(e.fighter.trailMesh);
        disposeFighter3D(e.fighter);
      }
      w.enemies = [];
      setSquadAliveCount(0);
    };

    const reportTotalHp = () => {
      const w = worldRef.current;
      let cur = 0;
      let max = 0;
      let alive = 0;
      for (const e of w.enemies) {
        max += e.maxHp;
        if (e.state !== 'ko') {
          cur += Math.max(0, e.hp);
          alive++;
        }
      }
      setSquadAliveCount(alive);
      if (max > 0) propsRef.current.onEnemyHpChange(Math.round(cur), Math.round(max));
    };

    const addEnemyUnit = (
      archetype: EnemyArchetype,
      maxHp: number,
      spawnX: number,
      z: number,
      isLeader: boolean,
      initialState: UnitEnemy['state']
    ) => {
      const w = worldRef.current;
      if (!w.scene) return;
      const fighter = buildFighter3D({isHero: false, enemy: archetype, facingDir: -1});
      fighter.root.position.set(spawnX, 0, z);
      w.scene.add(fighter.root);
      w.scene.add(fighter.trailMesh);

      w.enemies.push({
        uid: w.nextUid++,
        archetype,
        fighter,
        hp: maxHp,
        maxHp,
        x: spawnX,
        z,
        homeZ: z,
        y: 0,
        vy: 0,
        knockX: 0,
        state: initialState,
        stateTimer: 0,
        attackTimer: 2.2 + Math.random() * 1.6,
        attackStyle: 'lunge',
        hasHit: false,
        koTimer: 0,
        isLeader,
      });
    };

    useImperativeHandle(ref, () => ({
      resetArena() {
        const w = worldRef.current;
        clearEnemyUnits();
        if (w.scene) {
          for (const fx of w.effects) disposeSlashEffect3D(w.scene, fx);
        }
        w.effects = [];
        w.sparks = [];
        w.popups = [];
        w.heroX = w.heroHomeX;
        w.heroTargetX = w.heroHomeX;
        w.heroY = 0;
        w.heroVy = 0;
        w.heroPose = 'idle';
        w.heroPoseTimer = 0;
        w.heroTrailTimer = 0;
        w.waveCleared = false;
        w.shakeMag = 0;
        w.camZoomOffset = 0;
      },

      clearEnemies() {
        clearEnemyUnits();
      },

      spawnEnemy(archetype: EnemyArchetype, hpMultiplier = 1) {
        const w = worldRef.current;
        clearEnemyUnits();
        w.leaderArchetype = archetype;
        w.waveCleared = false;

        // True Shadow Knight 1-vs-Many Horde Wave!
        // Normal wave: Frontline duelist + 3 shadow warriors marching across the moonlit bridge
        // Boss wave: Towering Boss flanked by 2 Royal Guards
        const mainHp = Math.round(archetype.maxHp * hpMultiplier);
        if (archetype.kind === 'boss') {
          const guardArch = SOLDIER_ARCHETYPES[Math.floor(Math.random() * 3)];
          const guardHp = Math.round(guardArch.maxHp * 0.52 * hpMultiplier);
          addEnemyUnit(guardArch, guardHp, 5.2, -0.85, false, 'approach');
          addEnemyUnit(archetype, mainHp, 7.4, 0.0, true, 'queue');
          addEnemyUnit(guardArch, guardHp, 9.2, 0.9, false, 'queue');
        } else {
          const idxBase = Math.max(0, SOLDIER_ARCHETYPES.indexOf(archetype));
          const wingA = SOLDIER_ARCHETYPES[(idxBase + 1) % SOLDIER_ARCHETYPES.length];
          const wingB = SOLDIER_ARCHETYPES[(idxBase + 2) % SOLDIER_ARCHETYPES.length];
          const wingC = SOLDIER_ARCHETYPES[(idxBase + 3) % SOLDIER_ARCHETYPES.length];
          addEnemyUnit(archetype, mainHp, 5.1, 0.0, true, 'approach');
          addEnemyUnit(wingA, Math.round(mainHp * 0.6), 7.2, -1.05, false, 'queue');
          addEnemyUnit(wingB, Math.round(mainHp * 0.6), 8.9, 0.95, false, 'queue');
          addEnemyUnit(wingC, Math.round(mainHp * 0.55), 10.6, -0.35, false, 'queue');
        }

        // Scroll journey bridge forward slightly on each new wave
        w.journeyScroll += 4.5;
        reportTotalHp();
      },

      triggerQuickSlash(color = '#22d3ee') {
        const w = worldRef.current;
        const target = w.enemies.find((e) => e.state !== 'ko');
        const c = propsRef.current.combo;
        const auraHex = c >= 28 ? '#f43f5e' : c >= 18 ? '#a855f7' : c >= 10 ? '#38bdf8' : color === '#fde68a' ? '#22d3ee' : color;
        w.activeColor = auraHex;
        w.heroTrailColor.set(auraHex);

        const prevX = w.heroX;
        let idx = Math.floor(Math.random() * SLASH_COMBOS.length);
        if (idx === w.lastSlashIdx) idx = (idx + 1) % SLASH_COMBOS.length;
        w.lastSlashIdx = idx;
        const combo = SLASH_COMBOS[idx];
        if (w.hero) snapFighterStrike3D(w.hero, combo.from, combo.to);
        w.heroPose = combo.to;
        w.heroPoseTimer = 0.28;
        w.heroTrailTimer = 0.26;

        if (target) {
          const clashDist = target.archetype.kind === 'boss' ? 2.45 : 2.05;
          const desiredX = Math.max(w.heroHomeX, target.x - clashDist);
          w.heroX += (desiredX - w.heroX) * 0.65;
          w.heroTargetX = desiredX;
          if (Math.abs(w.heroX - prevX) > 0.18) spawnAfterimage(prevX, w.heroY, auraHex);

          target.fighter.hurtFlash = Math.max(target.fighter.hurtFlash, 0.42);
          target.knockX = Math.min(0.68, target.knockX + 0.14);
          if (w.scene) {
            w.effects.push(spawnQuickSlashVFX(w.scene, target.x - 0.1, 1.35 + (Math.random() - 0.5) * 0.4, target.z, auraHex));
          }
          triggerClashLight(target.x - 0.2, 1.4, target.z, auraHex, 5.5);
          if (w.hero) {
            getBladeTipWorld(w.hero, _v3);
            spawnSparks(_v3.x, _v3.y, _v3.z, auraHex, '#ffffff', 16);
          } else {
            spawnSparks(target.x - 0.3, 1.35, target.z, auraHex, '#ffffff', 16);
          }
          w.shakeMag = Math.max(w.shakeMag, w.reducedMotion ? 0 : 0.08);
        }
      },

      triggerStrike(move: SwordMove, damage: number, tierLabel): {defeated: boolean; parried: boolean} {
        const w = worldRef.current;
        const target = w.enemies.find((e) => e.state !== 'ko');
        const isHigh = tierLabel === 'flawless_special' || tierLabel === 'rare' || move.tier >= 5;

        w.activeColor = move.color;
        w.heroTrailColor.set(move.color);
        spawnAfterimage(w.heroX, w.heroY, move.color);
        const strike = getStrikePoses(move);
        if (w.hero) snapFighterStrike3D(w.hero, strike.from, strike.to);
        w.heroPose = strike.to;
        w.heroPoseTimer = Math.max(0.36, move.duration * 0.78);
        w.heroTrailTimer = Math.max(0.34, move.duration * 0.78);
        w.shakeMag = Math.max(w.shakeMag, w.reducedMotion ? 0 : Math.min(0.36, move.shake * 0.019));
        w.hitstop = Math.max(w.hitstop, w.reducedMotion ? 0 : Math.min(0.085, move.hitstop));
        if (!w.reducedMotion) {
          w.camZoomOffset = Math.max(w.camZoomOffset, tierLabel === 'rare' ? 1.65 : isHigh ? 1.15 : 0.48);
        }

        const clashDist = target?.archetype.kind === 'boss' ? 2.45 : 2.05;
        const tx = target ? target.x : 1.6;
        const tz = target ? target.z : 0;

        switch (move.motion) {
          case 'dash':
            w.heroTargetX = Math.max(w.heroHomeX, tx - clashDist + 0.15);
            break;
          case 'blink':
            spawnAfterimage(w.heroX + 0.9, w.heroY, move.secondaryColor);
            w.heroX = tx - clashDist * 0.9;
            w.heroTargetX = Math.min(4.6, tx + clashDist * 0.95);
            break;
          case 'leap':
          case 'vault':
            w.heroTargetX = Math.max(w.heroHomeX, tx - clashDist * 0.85);
            w.heroVy = move.motion === 'vault' ? 7.2 : 5.9;
            break;
          case 'spin':
            w.heroTargetX = Math.max(w.heroHomeX, tx - clashDist * 0.85);
            w.heroVy = 3.4;
            break;
          case 'backflip':
            w.heroTargetX = Math.max(-3.6, w.heroHomeX - 0.8);
            w.heroVy = 4.9;
            break;
          default:
            w.heroTargetX = Math.max(w.heroHomeX, tx - clashDist);
            break;
        }

        if (w.scene) {
          w.effects.push(spawnMoveEffect3D(w.scene, move, tx, 1.35, tz, tierLabel));
        }
        triggerClashLight(tx, 1.5, tz, move.color, tierLabel === 'rare' ? 14 : isHigh ? 10 : 7);
        spawnSparks(tx, 1.35, tz, move.color, move.secondaryColor, isHigh ? 34 : 20);
        if (isHigh || move.tier >= 3) spawnDebris(tx, tz, tierLabel === 'rare' ? 14 : 7);
        if (isHigh && !w.reducedMotion) {
          setImpactFx({key: w.nextUid++, color: move.color, speedLines: true});
        }

        if (!target) return {defeated: false, parried: false};

        let parried = false;
        let finalDamage = damage;

        // Fighting-game PARRY on enemy telegraph!
        if (target.state === 'telegraph' || (target.state === 'attack' && !target.hasHit)) {
          parried = true;
          finalDamage = Math.round(damage * 1.45);
          target.state = 'hurt';
          target.stateTimer = 0.85;
          target.y = 0;
          target.vy = 0;
          target.attackTimer = 2.6;
          target.knockX = Math.min(1.5, target.knockX + 0.95);
          if (w.hero) snapFighterStrike3D(w.hero, 'parry', 'rising_cut');
          triggerClashLight(tx - 0.3, 1.6, tz, '#fde047', 16);
          spawnSparks(tx - 0.4, 1.5, tz, '#fde047', '#ffffff', 28);
          spawnDebris(tx, tz, 9);
          if (!w.reducedMotion) setImpactFx({key: w.nextUid++, color: '#fde047', speedLines: true});
          spawnPopup(tx, 2.55, tz, 'PARRY! +45%', '#fde047', 1.25);
        }

        // Apply primary hit + AoE cleave across flanking squadmates!
        const isAoe = AOE_PATTERNS.has(move.pattern) || tierLabel === 'rare';
        const hitTargets = isAoe
          ? w.enemies.filter((e) => e.state !== 'ko' && Math.abs(e.x - tx) < 3.9)
          : [target];

        for (const e of hitTargets) {
          const appliedDmg = e.uid === target.uid ? finalDamage : Math.round(finalDamage * 0.48);
          e.hp = Math.max(0, e.hp - appliedDmg);
          e.fighter.hurtFlash = 0.95;
          e.knockX = Math.min(1.4, e.knockX + (isHigh ? 0.55 : 0.34));
          spawnPopup(
            e.x,
            e.archetype.kind === 'boss' ? 2.85 : 2.25,
            e.z,
            `-${appliedDmg}${tierLabel === 'rare' && e.uid === target.uid ? '!' : ''}`,
            tierLabel === 'rare' ? '#fde047' : tierLabel === 'flawless_special' ? '#f59e0b' : move.color,
            tierLabel === 'rare' ? 1.38 : isHigh ? 1.18 : 1.0
          );

          if (e.hp <= 0 && e.state !== 'ko') {
            e.state = 'ko';
            e.koTimer = 1.6;
            e.vy = 4.5;
            e.knockX = 1.9;
            spawnSparks(e.x, 1.3, e.z, move.color, '#ef4444', e.archetype.kind === 'boss' ? 48 : 26);
            spawnDebris(e.x, e.z, e.archetype.kind === 'boss' ? 18 : 8);
            triggerClashLight(e.x, 1.4, e.z, '#ff3b5c', e.archetype.kind === 'boss' ? 18 : 10);
          }
        }

        reportTotalHp();

        const remaining = w.enemies.filter((e) => e.state !== 'ko').length;
        if (remaining === 0 && !w.waveCleared) {
          w.waveCleared = true;
          propsRef.current.onEnemyDefeated(w.leaderArchetype ?? target.archetype);
          return {defeated: true, parried};
        }
        return {defeated: false, parried};
      },
    }));

    // Rebuild 3D stage environment cleanly whenever stage theme changes
    useEffect(() => {
      const w = worldRef.current;
      if (!w.scene || !w.renderer || !w.keyLight || !w.hemiLight || !w.rimLight) return;
      if (w.envSet) disposeArenaEnvironment(w.scene, w.envSet);

      const theme = getArenaTheme3D(props.stage);
      w.keyLight.color.setHex(theme.keyColor);
      w.keyLight.intensity = theme.keyInt;
      w.hemiLight.color.setHex(theme.hemiSky);
      w.hemiLight.groundColor.setHex(theme.hemiGround);
      w.hemiLight.intensity = theme.hemiInt;
      w.rimLight.color.setHex(theme.rimColor);
      w.rimLight.intensity = theme.rimInt;

      const isSoftwareGl = w.renderer.shadowMap.enabled === false;
      w.envSet = buildArenaEnvironment(w.scene, w.renderer, props.stage, isSoftwareGl);
    }, [props.stage]);

    // Main isolated Three.js WebGL initialization & render loop
    useEffect(() => {
      const mount = mountRef.current;
      if (!mount) return;
      const w = worldRef.current;
      w.reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Software WebGL guard reading GPU renderer string (never userAgent)
      const isSoftwareGl = (() => {
        try {
          const gl = document.createElement('canvas').getContext('webgl2');
          if (!gl) return true;
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
          const gpu = String(gl.getParameter(param));
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          return true;
        }
      })();

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();

      // Studio RoomEnvironment kept low (0.24) so Shadow Knight armor stays pitch-black obsidian silhouette while wet stone & blades still catch crisp reflections!
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = roomTex;
      scene.environmentIntensity = 0.24;
      pmrem.dispose();

      const rect = mount.getBoundingClientRect();
      w.width = Math.max(320, rect.width);
      w.height = Math.max(180, rect.height);
      renderer.setSize(w.width, w.height, false);

      const camera = new THREE.PerspectiveCamera(36, w.width / w.height, 0.2, 98);
      camera.position.set(0.2, 2.02, 9.8);
      camera.lookAt(0.2, 1.48, 0);

      // 3-point + dramatic rim studio lighting rig (Tekken/Shadow Fight contrast)
      const theme = getArenaTheme3D(propsRef.current.stage);
      const hemiLight = new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, theme.hemiInt);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(theme.keyColor, theme.keyInt);
      keyLight.position.set(-4.5, 9.5, 7.5);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -9;
      keyLight.shadow.camera.right = 9;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 26;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(theme.rimColor, theme.rimInt);
      rimLight.position.set(3.5, 5.2, -6.5);
      scene.add(rimLight);

      // Dynamic clash flash light that lights wet stone puddles & armor edges on every hit!
      const clashLight = new THREE.PointLight(0x22d3ee, 0, 12, 1.8);
      clashLight.position.set(0, 1.5, 1.0);
      scene.add(clashLight);

      // Real GPU Post-Processing UnrealBloomPass (skipped safely on software WebGL!)
      let composer: EffectComposer | null = null;
      if (!isSoftwareGl) {
        composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        const bloomPass = new UnrealBloomPass(
          new THREE.Vector2(w.width, w.height),
          0.78, // crisp glowing neon bleed without washing out silhouettes
          0.52,
          0.62
        );
        composer.addPass(bloomPass);
        composer.addPass(new OutputPass());
        composer.setSize(w.width, w.height);
      }

      // Initial stage environment
      const envSet = buildArenaEnvironment(scene, renderer, propsRef.current.stage, isSoftwareGl);

      // Hero 3D Shadow Knight
      const hero = buildFighter3D({isHero: true, facingDir: 1});
      hero.root.position.set(w.heroHomeX, 0, 0);
      scene.add(hero.root);
      scene.add(hero.trailMesh);

      // GPU-instanced spark pool
      const sparkGeo = new THREE.BoxGeometry(0.22, 0.045, 0.045);
      const sparkMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.98,
        depthWrite: false,
      });
      const sparksMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, MAX_SPARKS);
      sparksMesh.frustumCulled = false;
      sparksMesh.count = 0;
      scene.add(sparksMesh);

      // GPU-instanced bouncing obsidian rock debris shards!
      const debrisGeo = new THREE.OctahedronGeometry(1, 0);
      const debrisMat = new THREE.MeshStandardMaterial({
        color: 0x090c14,
        roughness: 0.55,
        metalness: 0.35,
      });
      const debrisMesh = new THREE.InstancedMesh(debrisGeo, debrisMat, 42);
      debrisMesh.frustumCulled = false;
      debrisMesh.count = 0;
      scene.add(debrisMesh);

      w.scene = scene;
      w.camera = camera;
      w.renderer = renderer;
      w.composer = composer;
      w.keyLight = keyLight;
      w.hemiLight = hemiLight;
      w.rimLight = rimLight;
      w.clashLight = clashLight;
      w.envSet = envSet;
      w.hero = hero;
      w.sparksMesh = sparksMesh;
      w.debrisMesh = debrisMesh;

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      const handleResize = () => {
        const r = mount.getBoundingClientRect();
        w.width = Math.max(320, r.width);
        w.height = Math.max(180, r.height);
        camera.aspect = w.width / w.height;
        camera.updateProjectionMatrix();
        renderer.setSize(w.width, w.height, false);
        if (w.composer) w.composer.setSize(w.width, w.height);
      };
      window.addEventListener('resize', handleResize);

      let frameId = 0;
      let disposed = false;
      let lastTs = performance.now();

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
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      }

      const updatePopupDOM = () => {
        const layer = overlayRef.current;
        if (!layer) return;
        let html = '';
        for (const pop of w.popups) {
          const alpha = Math.max(0, Math.min(1, (pop.life / pop.maxLife) * 1.4));
          html += `<div style="position:absolute;left:${pop.x.toFixed(1)}px;top:${pop.y.toFixed(1)}px;transform:translate(-50%,-50%) scale(${pop.scale.toFixed(2)});opacity:${alpha.toFixed(2)};color:${pop.color};font-family:'JetBrains Mono',monospace;font-weight:800;font-size:16px;text-shadow:0 2px 6px rgba(0,0,0,0.95);white-space:nowrap;">${pop.text}</div>`;
        }
        layer.innerHTML = html;
      };

      const tick = () => {
        if (disposed) return;
        const now = performance.now();
        const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;
        const p = propsRef.current;

        if (!p.paused) {
          w.time += rawDt;

          if (w.hitstop > 0) {
            w.hitstop = Math.max(0, w.hitstop - rawDt);
          } else {
            const dt = rawDt;

            // Smooth journey floor & prop scrolling when advancing waves
            if (w.journeyScroll > 0.02 && w.envSet) {
              const step = Math.min(w.journeyScroll, dt * 6.0);
              w.journeyScroll -= step;
              if (w.envSet.groundMat.map) {
                w.envSet.groundMat.map.offset.x += step * 0.18;
              }
              if (w.envSet.groundMat.roughnessMap) {
                w.envSet.groundMat.roughnessMap.offset.x += step * 0.18;
              }
              for (const prop of w.envSet.scrollObjects) {
                prop.position.x -= step * 1.25;
                if (prop.position.x < -24) prop.position.x += 48;
              }
            }

            // Hero movement & jump physics
            w.heroX = THREE.MathUtils.damp(w.heroX, w.heroTargetX, 11, dt);
            if (w.heroY > 0 || w.heroVy > 0) {
              w.heroY += w.heroVy * dt;
              w.heroVy -= 18 * dt;
              if (w.heroY <= 0) {
                w.heroY = 0;
                w.heroVy = 0;
              }
            }
            if (w.heroPoseTimer > 0) {
              w.heroPoseTimer -= dt;
              if (w.heroPoseTimer <= 0) {
                w.heroPose = 'idle';
                w.heroTargetX = w.heroHomeX;
              }
            }
            w.heroTrailTimer = Math.max(0, w.heroTrailTimer - dt);

            if (w.hero) {
              w.hero.root.position.set(w.heroX, w.heroY, 0);
              updateFighter3D(w.hero, dt, w.time, {
                pose: w.heroPose,
                speed: w.heroPose === 'idle' ? 9 : 24,
                recordTrail: w.heroTrailTimer > 0,
                trailColor: w.heroTrailColor,
                airY: w.heroY,
              });
            }

            // 1-vs-Many Enemy Squad AI: active duelist clashes while queue paces & steps up!
            const living = w.enemies.filter((e) => e.state !== 'ko');
            let activeDuelist: UnitEnemy | null = null;
            for (const e of living) {
              if (e.state !== 'queue') {
                activeDuelist = e;
                break;
              }
            }
            if (!activeDuelist && living.length > 0) {
              activeDuelist = living[0];
              activeDuelist.state = 'approach';
            }

            let showCounter = false;
            let counterX = 0;
            let counterY = 0;
            let queueIdx = 0;

            for (const e of w.enemies) {
              e.knockX *= Math.pow(0.025, dt);
              if (e.y > 0 || e.vy > 0) {
                e.y += e.vy * dt;
                e.vy -= 18 * dt;
                if (e.y <= 0) {
                  e.y = 0;
                  e.vy = 0;
                }
              }

              let pose: Pose3DId = 'idle';
              let recTrail = false;
              const isFront = activeDuelist?.uid === e.uid;

              if (e.state === 'ko') {
                e.koTimer -= dt;
                pose = 'ko';
                e.x += dt * 1.4;
              } else if (e.state === 'queue' && !isFront) {
                queueIdx++;
                const holdX = 3.2 + queueIdx * 1.65;
                e.x = THREE.MathUtils.damp(e.x, holdX, 4, dt);
                e.z = THREE.MathUtils.damp(e.z, e.homeZ + Math.sin(w.time * 1.6 + e.uid) * 0.16, 4, dt);
                pose = Math.abs(e.x - holdX) > 0.35 ? 'run' : 'idle';
              } else if (e.state === 'approach') {
                const duelX = e.archetype.kind === 'boss' ? 1.55 : 1.25;
                e.x = THREE.MathUtils.damp(e.x, duelX, 5.5, dt);
                e.z = THREE.MathUtils.damp(e.z, 0, 5, dt);
                pose = 'dash';
                if (Math.abs(e.x - duelX) < 0.14) {
                  e.state = 'idle';
                }
              } else if (e.state === 'hurt') {
                e.stateTimer -= dt;
                pose = 'hurt';
                if (e.stateTimer <= 0) e.state = 'idle';
              } else if (e.state === 'idle') {
                const duelX = e.archetype.kind === 'boss' ? 1.55 : 1.25;
                e.x = THREE.MathUtils.damp(e.x, duelX + Math.sin(w.time * 2.1 + e.uid) * 0.25, 3.5, dt);
                e.z = THREE.MathUtils.damp(e.z, 0, 5, dt);
                pose = 'idle';
                if (!p.zenMode && p.showHud && isFront) {
                  e.attackTimer -= dt;
                  if (e.attackTimer <= 0) {
                    e.state = 'telegraph';
                    const styles: UnitEnemy['attackStyle'][] = ['lunge', 'leap_slam', 'spin_slash', 'wave'];
                    e.attackStyle = styles[Math.floor(Math.random() * styles.length)];
                    e.stateTimer = e.archetype.kind === 'boss' ? 1.25 : 1.08;
                    e.hasHit = false;
                    if (w.scene) {
                      w.effects.push(spawnTelegraphVFX(w.scene, e.x, e.archetype.kind === 'boss' ? 2.1 : 1.65, e.z));
                    }
                    triggerClashLight(e.x, 1.8, e.z, '#ff2a55', 6.5);
                  }
                }
              } else if (e.state === 'telegraph') {
                e.stateTimer -= dt;
                pose = 'overhead_windup';
                showCounter = true;
                _v3.set(e.x + e.knockX, e.archetype.kind === 'boss' ? 3.2 : 2.5, e.z);
                _v3.project(camera);
                counterX = (_v3.x * 0.5 + 0.5) * w.width;
                counterY = (-_v3.y * 0.5 + 0.5) * w.height;
                if (e.stateTimer <= 0) {
                  e.state = 'attack';
                  e.stateTimer = e.attackStyle === 'leap_slam' ? 0.55 : 0.44;
                  if (e.attackStyle === 'leap_slam') e.vy = 5.4;
                  snapFighterStrike3D(
                    e.fighter,
                    'overhead_windup',
                    e.attackStyle === 'spin_slash' ? 'spin_cut' : e.attackStyle === 'lunge' ? 'thrust' : 'overhead_chop'
                  );
                }
              } else if (e.state === 'attack') {
                e.stateTimer -= dt;
                recTrail = true;
                pose =
                  e.attackStyle === 'leap_slam'
                    ? e.y > 0.3
                      ? 'jump_slash'
                      : 'overhead_chop'
                    : e.attackStyle === 'spin_slash'
                      ? 'spin_cut'
                      : e.attackStyle === 'wave'
                        ? 'slash_high'
                        : 'thrust';
                const strikeX = w.heroX + (e.archetype.kind === 'boss' ? 1.9 : 1.65);
                e.x = THREE.MathUtils.damp(e.x, strikeX, 13, dt);

                if (!e.hasHit && (Math.abs(e.x - strikeX) < 0.45 || e.stateTimer < 0.2)) {
                  e.hasHit = true;
                  if (w.scene) {
                    w.effects.push(spawnEnemyWaveEffect3D(w.scene, w.heroX + 0.4, 1.35, 0, '#ef4444'));
                  }
                  if (w.hero) {
                    w.hero.hurtFlash = 0.95;
                    w.heroPose = 'hurt';
                    w.heroPoseTimer = 0.28;
                  }
                  w.heroX = Math.max(-4.2, w.heroX - 0.65);
                  w.shakeMag = Math.max(w.shakeMag, w.reducedMotion ? 0 : 0.24);
                  triggerClashLight(w.heroX + 0.3, 1.35, 0, '#ff2a55', 11);
                  spawnSparks(w.heroX + 0.35, 1.35, 0, '#f43f5e', '#fb923c', 22);
                  spawnDebris(w.heroX, 0, 6);
                  if (!w.reducedMotion) setImpactFx({key: w.nextUid++, color: '#f43f5e', speedLines: false});
                  spawnPopup(w.heroX, 2.35, 0, `-${e.archetype.attackDamage}`, '#fb7185', 1.2);
                  p.onPlayerDamaged(e.archetype.attackDamage);
                }
                if (e.stateTimer <= 0) {
                  e.state = 'recover';
                  e.stateTimer = 0.42;
                }
              } else if (e.state === 'recover') {
                e.stateTimer -= dt;
                pose = 'parry';
                const duelX = e.archetype.kind === 'boss' ? 1.55 : 1.25;
                e.x = THREE.MathUtils.damp(e.x, duelX, 7, dt);
                if (e.stateTimer <= 0) {
                  e.state = 'idle';
                  e.attackTimer = e.archetype.attackInterval;
                }
              }

              e.fighter.root.position.set(e.x + e.knockX, e.y, e.z);
              _colB.set(e.state === 'attack' || e.state === 'telegraph' ? '#ef4444' : e.archetype.accentColor);
              updateFighter3D(e.fighter, dt, w.time, {
                pose,
                speed: e.state === 'attack' ? 24 : e.state === 'ko' ? 7 : 11,
                recordTrail: recTrail,
                trailColor: _colB,
                airY: e.y,
              });
            }

            setCounterPos((prev) =>
              prev.visible === showCounter && Math.abs(prev.x - counterX) < 1 && Math.abs(prev.y - counterY) < 1
                ? prev
                : {x: counterX, y: counterY, visible: showCounter}
            );

            // Decay dynamic clash light smoothly
            if (w.clashLight) {
              w.clashLightInt = THREE.MathUtils.damp(w.clashLightInt, 0, 12, dt);
              w.clashLight.intensity = w.clashLightInt;
            }

            // Continuous ambient blade energy embers drifting off Hero greatsword & Boss aura!
            w.emberTimer += dt;
            if (w.emberTimer > 0.08 && w.hero) {
              w.emberTimer = 0;
              getBladeTipWorld(w.hero, _v3);
              if (w.sparks.length < MAX_SPARKS - 4) {
                _colA.set(w.activeColor);
                w.sparks.push({
                  x: _v3.x + (Math.random() - 0.5) * 0.25,
                  y: _v3.y + (Math.random() - 0.5) * 0.25,
                  z: _v3.z,
                  vx: (Math.random() - 0.5) * 0.8,
                  vy: 1.2 + Math.random() * 1.4,
                  vz: (Math.random() - 0.5) * 0.6,
                  life: 0.32,
                  maxLife: 0.32,
                  scale: 0.45 + Math.random() * 0.35,
                  color: _colA.clone(),
                });
              }
            }

            // Update bouncing obsidian debris shards
            if (w.debrisMesh) {
              w.debris = w.debris.filter((d) => {
                d.life -= dt;
                d.x += d.vx * dt;
                d.y += d.vy * dt;
                d.z += d.vz * dt;
                d.vy -= 18 * dt;
                if (d.y < 0.08) {
                  d.y = 0.08;
                  d.vy = Math.abs(d.vy) * 0.38;
                  d.vx *= 0.72;
                  d.vz *= 0.72;
                }
                d.rx += d.vrx * dt;
                d.ry += d.vry * dt;
                return d.life > 0;
              });
              w.debrisMesh.count = w.debris.length;
              for (let i = 0; i < w.debris.length; i++) {
                const d = w.debris[i];
                const f = Math.min(1, d.life / 0.35);
                _dummy.position.set(d.x, d.y, d.z);
                _dummy.rotation.set(d.rx, d.ry, 0);
                _dummy.scale.setScalar(d.scale * f);
                _dummy.updateMatrix();
                w.debrisMesh.setMatrixAt(i, _dummy.matrix);
              }
              w.debrisMesh.instanceMatrix.needsUpdate = true;
            }

            // Update 3D move VFX arcs/bolts/novas/sigils
            if (w.scene) {
              w.effects = w.effects.filter((fx) => {
                fx.elapsed += dt;
                const t = Math.min(1, fx.elapsed / fx.duration);
                const fade = 1 - t * t;
                if (fx.kind === 'arc') {
                  fx.group.scale.setScalar(fx.baseScale * (0.85 + t * 0.65));
                  fx.group.rotation.z += dt * (fx.rotSpeed ?? 4.0);
                } else if (fx.kind === 'wave') {
                  fx.group.scale.setScalar(fx.baseScale * (0.88 + t * 0.48));
                  fx.group.position.x -= dt * 2.4;
                } else if (fx.kind === 'ghost') {
                  fx.group.position.x -= dt * 1.1;
                  fx.group.scale.setScalar(1 + t * 0.08);
                } else if (fx.kind === 'sigil') {
                  fx.group.scale.setScalar(fx.baseScale * (1.2 - t * 0.55));
                  fx.group.rotation.z += dt * (fx.rotSpeed ?? 3.5);
                } else if (fx.kind === 'ring') {
                  fx.group.scale.setScalar(fx.baseScale * (0.68 + t * 1.55));
                  fx.group.rotation.y += dt * 7.5;
                } else if (fx.kind === 'nova') {
                  fx.group.scale.setScalar(fx.baseScale * (0.45 + t * 1.75));
                } else if (fx.kind === 'rain') {
                  fx.group.position.y -= dt * 7.2;
                }
                fx.group.traverse((obj) => {
                  const m = (obj as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
                  if (m && 'opacity' in m) m.opacity = Math.max(0, fade * 0.96);
                });
                if (fx.elapsed >= fx.duration) {
                  disposeSlashEffect3D(w.scene!, fx);
                  return false;
                }
                return true;
              });
            }

            // Update instanced sparks
            if (w.sparksMesh) {
              w.sparks = w.sparks.filter((s) => {
                s.life -= dt;
                s.x += s.vx * dt;
                s.y += s.vy * dt;
                s.z += s.vz * dt;
                s.vy -= 14 * dt;
                return s.life > 0;
              });
              w.sparksMesh.count = w.sparks.length;
              for (let i = 0; i < w.sparks.length; i++) {
                const s = w.sparks[i];
                const f = s.life / s.maxLife;
                _dummy.position.set(s.x, Math.max(0.05, s.y), s.z);
                _dummy.rotation.set(0, Math.atan2(-s.vz, s.vx), Math.atan2(s.vy, Math.hypot(s.vx, s.vz)));
                _dummy.scale.set(s.scale * (0.6 + f * 1.6), s.scale * f, s.scale * f);
                _dummy.updateMatrix();
                w.sparksMesh.setMatrixAt(i, _dummy.matrix);
                w.sparksMesh.setColorAt(i, s.color);
              }
              w.sparksMesh.instanceMatrix.needsUpdate = true;
              if (w.sparksMesh.instanceColor) w.sparksMesh.instanceColor.needsUpdate = true;
            }

            // Update instanced weather particles
            if (w.envSet) {
              const wm = w.envSet.weatherMesh;
              const wd = w.envSet.weatherData;
              const weather = p.stage.weather;
              for (let i = 0; i < wd.length; i++) {
                const d = wd[i];
                d.x += d.vx * dt;
                d.y += d.vy * dt;
                d.rot += dt * 1.8;
                if (d.y < -0.5) d.y = 8.5;
                if (d.y > 9.2) d.y = 0.2;
                if (d.x < -14) d.x = 14;
                if (d.x > 14) d.x = -14;
                _dummy.position.set(d.x, d.y, d.z);
                _dummy.rotation.set(weather === 'rain' ? 0 : d.rot, d.rot * 0.7, weather === 'rain' ? -0.18 : 0);
                _dummy.scale.setScalar(d.scale);
                _dummy.updateMatrix();
                wm.setMatrixAt(i, _dummy.matrix);
              }
              wm.instanceMatrix.needsUpdate = true;

              // Drift luminous low mist bands softly across the horizon
              for (let i = 0; i < w.envSet.mistLayers.length; i++) {
                const ml = w.envSet.mistLayers[i];
                ml.position.x -= dt * (0.45 + (i % 2) * 0.28);
                if (ml.position.x < -22) ml.position.x += 44;
              }

              // Subtle flickering brazier glow
              for (let i = 0; i < w.envSet.lanternLights.length; i++) {
                w.envSet.lanternLights[i].intensity = 3.0 + Math.sin(w.time * 7.2 + i * 2.1) * 0.45;
              }
            }

            // Update floating 3D->2D damage numbers
            w.popups = w.popups.filter((pop) => {
              pop.life -= dt;
              pop.worldY += dt * 1.15;
              _v3b.set(pop.worldX, pop.worldY, pop.worldZ).project(camera);
              pop.x = (_v3b.x * 0.5 + 0.5) * w.width;
              pop.y = (-_v3b.y * 0.5 + 0.5) * w.height;
              return pop.life > 0;
            });
            updatePopupDOM();

            // Dynamic Shadow Knight side-scrolling silhouette camera framing the Moon & gothic skyline
            const focusX = activeDuelist ? (w.heroX + activeDuelist.x) * 0.5 : w.heroX + 1.0;
            w.camTargetX = THREE.MathUtils.damp(w.camTargetX, THREE.MathUtils.clamp(focusX, -1.5, 2.2), 5, dt);
            w.camZoomOffset = THREE.MathUtils.damp(w.camZoomOffset, 0, 4.5, dt);
            w.shakeMag = Math.max(0, w.shakeMag - dt * 0.85);
            const sx = w.shakeMag > 0.005 ? (Math.random() - 0.5) * w.shakeMag * 2 : 0;
            const sy = w.shakeMag > 0.005 ? (Math.random() - 0.5) * w.shakeMag * 1.4 : 0;
            camera.position.set(w.camTargetX + sx, 2.02 - w.camZoomOffset * 0.1 + sy, 9.8 - w.camZoomOffset);
            camera.lookAt(w.camTargetX, 1.48, 0);
          }
        }

        if (w.composer) w.composer.render();
        else renderer.render(scene, camera);
        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      };

      frameId = requestAnimationFrame(tick);

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.removeEventListener('resize', handleResize);
        clearEnemyUnits();
        if (w.hero) {
          scene.remove(w.hero.root);
          scene.remove(w.hero.trailMesh);
          disposeFighter3D(w.hero);
          w.hero = null;
        }
        if (w.envSet) {
          disposeArenaEnvironment(scene, w.envSet);
          w.envSet = null;
        }
        for (const fx of w.effects) disposeSlashEffect3D(scene, fx);
        w.effects = [];
        sparkGeo.dispose();
        sparkMat.dispose();
        debrisGeo.dispose();
        debrisMat.dispose();
        roomTex.dispose();
        if (w.composer) {
          w.composer.dispose();
          w.composer = null;
        }
        renderer.dispose();
        if (renderer.domElement.parentNode === mount) {
          mount.removeChild(renderer.domElement);
        }
      };
      // Mount Three.js scene exactly once
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const playerPct = Math.max(0, Math.min(100, (props.playerHp / props.playerMaxHp) * 100));
    const enemyPct =
      props.enemyMaxHp > 0
        ? Math.max(0, Math.min(100, (props.enemyHp / props.enemyMaxHp) * 100))
        : 0;

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#0a0d12]">
        {/* Isolated WebGL mount (zero React re-render teardown) */}
        <div ref={mountRef} className="absolute inset-0" />

        {/* Screen-edge impact vignette & radial anime speed-lines (zero backdrop-filter!) */}
        {impactFx && (
          <div key={impactFx.key} className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute inset-0 animate-impact-vignette"
              style={{
                background: `radial-gradient(circle at 50% 50%, transparent 45%, ${impactFx.color}66 100%)`,
              }}
            />
            {impactFx.speedLines && (
              <div
                className="absolute inset-0 animate-speedlines"
                style={{
                  background: `repeating-conic-gradient(from 0deg at 52% 52%, transparent 0deg 8deg, ${impactFx.color}44 8.5deg 10deg, transparent 10.5deg 20deg)`,
                  WebkitMaskImage: 'radial-gradient(circle at 52% 52%, transparent 32%, black 75%)',
                  maskImage: 'radial-gradient(circle at 52% 52%, transparent 32%, black 75%)',
                }}
              />
            )}
          </div>
        )}

        {/* Projected floating damage/parry labels */}
        <div ref={overlayRef} className="pointer-events-none absolute inset-0 overflow-hidden" />

        {/* Projected ! COUNTER telegraph alert */}
        {counterPos.visible && props.showHud && (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full px-2.5 py-0.5 rounded bg-[#0a0d12]/85 border border-[#f59e0b] text-[#fbbf24] font-bold text-xs tracking-wider shadow-lg"
            style={{left: counterPos.x, top: counterPos.y}}
          >
            ! COUNTER
          </div>
        )}

        {/* Minimal in-arena vitals strip — zero extra buttons, solid RGBA (no backdrop-filter over WebGL) */}
        {props.showHud && (
          <div className="pointer-events-none absolute top-0 left-0 right-0 pt-safe px-16 sm:px-20 flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1 w-[34%] max-w-[230px]">
              <div className="flex items-baseline justify-between text-[11px] font-semibold tracking-wide text-[#f5f2eb]/95">
                <span>Swordsman</span>
                <span className="font-mono-typing text-[#fbbf24]">
                  {props.zenMode ? 'ZEN' : `${props.playerHp}/${props.playerMaxHp}`}
                </span>
              </div>
              <div className="h-2 w-full bg-black/75 border border-[#b8925a]/45 overflow-hidden rounded-sm">
                <div
                  className="h-full bg-gradient-to-r from-[#059669] to-[#4ade80] transition-transform duration-150 origin-left"
                  style={{transform: `scaleX(${props.zenMode ? 1 : playerPct / 100})`}}
                />
              </div>
              <div className="flex items-center gap-2 text-[10px] text-[#f5f2eb]/80 font-mono-typing">
                <span>{props.modeLabel}</span>
                <span aria-hidden="true">·</span>
                <span>Wave {props.wave}</span>
                <span aria-hidden="true">·</span>
                <span>{props.wpm} WPM</span>
              </div>
            </div>

            {props.combo >= 2 && (
              <div className="flex flex-col items-center leading-none pt-0.5">
                <span className="font-display text-xl sm:text-2xl font-bold text-[#f59e0b] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] tabular-nums">
                  {props.combo}
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#f5f2eb]/85">
                  Combo
                </span>
              </div>
            )}

            <div className="flex flex-col gap-1 w-[34%] max-w-[250px] items-end">
              <div className="flex items-baseline justify-between w-full text-[11px] font-semibold tracking-wide text-[#f5f2eb]/95 gap-2">
                <span className="font-mono-typing text-[#fb7185] shrink-0">
                  {props.enemyHp}/{props.enemyMaxHp}
                </span>
                <span className="truncate">
                  {props.enemyIsBoss ? `BOSS · ${props.enemyName}` : props.enemyName}
                </span>
              </div>
              <div className="h-2 w-full bg-black/75 border border-[#f43f5e]/45 overflow-hidden rounded-sm">
                <div
                  className={`h-full transition-transform duration-150 origin-right ${
                    props.enemyIsBoss
                      ? 'bg-gradient-to-l from-[#dc2626] via-[#f43f5e] to-[#f59e0b]'
                      : 'bg-gradient-to-l from-[#b91c1c] to-[#fb7185]'
                  }`}
                  style={{transform: `scaleX(${enemyPct / 100})`}}
                />
              </div>
              <div className="text-[10px] text-[#f5f2eb]/75 truncate max-w-full font-mono-typing">
                {squadAliveCount > 1 ? `1 vs ${squadAliveCount}` : props.enemyIsBoss ? props.enemySubtitle : 'Final Duel'}
              </div>
            </div>
          </div>
        )}

        {/* Achievement Toast */}
        {props.achievementToast && (
          <div
            key={props.achievementToast.key}
            className="pointer-events-none absolute left-1/2 top-14 -translate-x-1/2 px-4 py-1.5 rounded-lg bg-[#0f141c]/95 border border-[#f59e0b]/75 shadow-xl text-center"
          >
            <div className="text-[10px] uppercase tracking-[0.14em] text-[#f59e0b] font-semibold">
              Achievement Unlocked · {props.achievementToast.title}
            </div>
          </div>
        )}

        {/* Transient Move Callout Banner */}
        {props.showHud && props.lastMoveName && (
          <div
            key={props.lastMoveKey}
            className="pointer-events-none absolute left-1/2 bottom-3 animate-callout text-center"
          >
            <div
              className={`font-display text-sm sm:text-base font-bold tracking-wider drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] whitespace-nowrap ${
                props.lastMoveRare ? 'text-[#fde047]' : 'text-[#f5f2eb]'
              }`}
            >
              {props.lastMoveRare ? `RARE · ${props.lastMoveName}` : props.lastMoveName}
            </div>
            <div className="text-[10px] text-[#f59e0b] tracking-[0.14em] uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
              {props.lastMoveStyle}
            </div>
          </div>
        )}
      </div>
    );
  }
);
