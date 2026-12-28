import React, {useEffect, useImperativeHandle, useRef} from 'react';
import {
  ActiveEnemy,
  ActiveVfx,
  Afterimage,
  ArenaAmbient,
  EnemyArchetype,
  EnemyAttackVfx,
  FloatingText,
  Particle,
  StageConfig,
  SwordMove,
} from '../game/types';
import {createAmbientPool, QuickSlashRibbon, renderArena} from '../game/renderer';
import {
  createRigState,
  FighterPoseId,
  FighterRigState,
  snapRigForStrike,
  stepRig,
} from '../game/fighterRig';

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

const SLASH_KINDS: QuickSlashRibbon['kind'][] = ['blade', 'arc', 'cross', 'thrust'];
const ENEMY_ATTACK_STYLES: ActiveEnemy['attackStyle'][] = [
  'lunge',
  'leap_slam',
  'spin_slash',
  'wave',
];
const QUICK_SLASH_COMBOS: {from: FighterPoseId; to: FighterPoseId}[] = [
  {from: 'overhead_windup', to: 'slash_high'},
  {from: 'overhead_windup', to: 'overhead_chop'},
  {from: 'slash_low', to: 'rising_cut'},
  {from: 'sheathe', to: 'slash_mid'},
  {from: 'parry', to: 'slash_low'},
  {from: 'dash', to: 'thrust'},
  {from: 'slash_high', to: 'spin_cut'},
];

function getHeroScale(height: number): number {
  return Math.max(0.95, Math.min(2.0, (height * 0.56) / 122));
}

function getStrikePoses(move: SwordMove): {from: FighterPoseId; to: FighterPoseId} {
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
  if (move.pattern === 'double_cross' || move.pattern === 'dimension_cut') {
    return Math.random() > 0.5
      ? {from: 'overhead_windup', to: 'slash_low'}
      : {from: 'slash_low', to: 'slash_high'};
  }
  return QUICK_SLASH_COMBOS[Math.floor(Math.random() * QUICK_SLASH_COMBOS.length)];
}

export const ArenaCanvas = React.forwardRef<ArenaHandle, ArenaCanvasProps>(
  function ArenaCanvas(props, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const propsRef = useRef(props);
    propsRef.current = props;

    const bgImageRef = useRef<HTMLImageElement | null>(null);
    const simRef = useRef<{
      width: number;
      height: number;
      time: number;
      hitstop: number;
      playerX: number;
      playerHomeX: number;
      playerTargetX: number;
      playerYOffset: number;
      playerVy: number;
      playerLean: number;
      playerRotation: number;
      playerHurtFlash: number;
      playerActiveColor: string;
      playerPose: string;
      heroRig: FighterRigState;
      heroTargetPose: FighterPoseId;
      heroPoseTimer: number;
      heroTrailTimer: number;
      lastSlashIdx: number;
      motionTimer: number;
      shakeMag: number;
      cameraZoom: number;
      speedLines: number;
      screenFlash: number;
      screenFlashColor: string;
      enemies: ActiveEnemy[];
      enemyRigs: Map<number, FighterRigState>;
      enemyPrevStates: Map<number, ActiveEnemy['state']>;
      vfxList: ActiveVfx[];
      enemyAttackVfx: EnemyAttackVfx[];
      quickSlashes: QuickSlashRibbon[];
      particles: Particle[];
      floatingTexts: FloatingText[];
      afterimages: Afterimage[];
      ambient: ArenaAmbient[];
      nextUid: number;
      reducedMotion: boolean;
      afterimageTick: number;
    }>({
      width: 960,
      height: 360,
      time: 0,
      hitstop: 0,
      playerX: 220,
      playerHomeX: 220,
      playerTargetX: 220,
      playerYOffset: 0,
      playerVy: 0,
      playerLean: 0,
      playerRotation: 0,
      playerHurtFlash: 0,
      playerActiveColor: '#f59e0b',
      playerPose: 'idle',
      heroRig: createRigState(220, 260, 8),
      heroTargetPose: 'idle',
      heroPoseTimer: 0,
      heroTrailTimer: 0,
      lastSlashIdx: -1,
      motionTimer: 0,
      shakeMag: 0,
      cameraZoom: 1,
      speedLines: 0,
      screenFlash: 0,
      screenFlashColor: '#f59e0b',
      enemies: [],
      enemyRigs: new Map(),
      enemyPrevStates: new Map(),
      vfxList: [],
      enemyAttackVfx: [],
      quickSlashes: [],
      particles: [],
      floatingTexts: [],
      afterimages: [],
      ambient: [],
      nextUid: 1,
      reducedMotion: false,
      afterimageTick: 0,
    });

    useEffect(() => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = props.stage.imageUrl;
      img.onload = () => {
        bgImageRef.current = img;
      };
      img.onerror = () => {
        bgImageRef.current = null;
      };
      const sim = simRef.current;
      sim.ambient = createAmbientPool(props.stage, sim.width, sim.height);
    }, [props.stage]);

    const spawnSparks = (
      x: number,
      y: number,
      color: string,
      secondary: string,
      count: number,
      shape: Particle['shape'] = 'spark'
    ) => {
      const sim = simRef.current;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const speed = shape === 'dust' ? 45 + Math.random() * 110 : 100 + Math.random() * 290;
        sim.particles.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: shape === 'dust' ? -25 - Math.random() * 45 : Math.sin(ang) * speed - 65,
          size: shape === 'dust' ? 6 + Math.random() * 8 : 3 + Math.random() * 4.5,
          color: shape === 'dust' ? 'rgba(203, 213, 225, 0.55)' : i % 2 === 0 ? color : secondary,
          alpha: shape === 'dust' ? 0.45 : 1,
          life: shape === 'dust' ? 0.38 : 0.35 + Math.random() * 0.4,
          maxLife: shape === 'dust' ? 0.38 : 0.75,
          gravity: shape === 'petal' ? 45 : shape === 'dust' ? -20 : 340,
          shape,
          rotation: ang,
          vRot: (Math.random() - 0.5) * 10,
        });
      }
      if (shape !== 'dust') {
        sim.particles.push({
          x,
          y,
          vx: 0,
          vy: 0,
          size: 16,
          color,
          alpha: 0.85,
          life: 0.28,
          maxLife: 0.28,
          gravity: 0,
          shape: 'ring',
          rotation: 0,
          vRot: 0,
        });
      }
    };

    const spawnFloating = (x: number, y: number, text: string, color: string, scale = 1) => {
      simRef.current.floatingTexts.push({
        x,
        y,
        vy: -62,
        text,
        color,
        life: 0.85,
        maxLife: 0.85,
        scale,
      });
    };

    useImperativeHandle(ref, () => ({
      resetArena() {
        const sim = simRef.current;
        sim.enemies = [];
        sim.enemyRigs.clear();
        sim.enemyPrevStates.clear();
        sim.vfxList = [];
        sim.enemyAttackVfx = [];
        sim.quickSlashes = [];
        sim.particles = [];
        sim.floatingTexts = [];
        sim.afterimages = [];
        sim.playerX = sim.playerHomeX;
        sim.playerTargetX = sim.playerHomeX;
        sim.playerYOffset = 0;
        sim.playerVy = 0;
        sim.playerLean = 0;
        sim.playerRotation = 0;
        sim.playerHurtFlash = 0;
        sim.heroTargetPose = 'idle';
        sim.heroPoseTimer = 0;
        sim.heroTrailTimer = 0;
        sim.heroRig = createRigState(sim.playerHomeX, sim.height * 0.72, 8);
        sim.shakeMag = 0;
        sim.cameraZoom = 1;
        sim.speedLines = 0;
        sim.screenFlash = 0;
      },

      clearEnemies() {
        const sim = simRef.current;
        sim.enemies = [];
        sim.enemyRigs.clear();
        sim.enemyPrevStates.clear();
      },

      spawnEnemy(archetype: EnemyArchetype, hpMultiplier = 1) {
        const sim = simRef.current;
        const maxHp = Math.round(archetype.maxHp * hpMultiplier);
        const uid = sim.nextUid++;
        const spawnX = sim.width + 110;
        // Tight true-duel spacing so extended katana tips clash cleanly in center arena
        const targetX = sim.width * (archetype.kind === 'boss' ? 0.63 : 0.61);
        sim.enemyRigs.set(uid, createRigState(spawnX, sim.height * 0.72, archetype.kind === 'boss' ? 9 : 6));
        sim.enemyPrevStates.set(uid, 'approach');
        sim.enemies = [
          {
            uid,
            archetype,
            hp: maxHp,
            maxHp,
            x: spawnX,
            targetX,
            yOffset: 0,
            vy: 0,
            knockbackX: 0,
            state: 'approach',
            stateTimer: 0,
            attackTimer: Math.max(2.6, archetype.attackInterval * 0.85),
            attackStyle: ENEMY_ATTACK_STYLES[0],
            hurtFlash: 0,
            shieldCharges: archetype.id === 'shield_bearer' ? 1 : 0,
            hasHitDuringAttack: false,
          },
        ];
        propsRef.current.onEnemyHpChange(maxHp, maxHp);
      },

      triggerQuickSlash(color = '#fde68a') {
        const sim = simRef.current;
        const enemy = sim.enemies.find((e) => e.state !== 'dead');
        const groundY = sim.height * 0.87;
        const heroScale = getHeroScale(sim.height);
        const clashDist = Math.round(112 * heroScale);
        const enemyX = enemy ? enemy.x + enemy.knockbackX : sim.width * 0.62;
        const targetY = groundY - (enemy?.archetype.kind === 'boss' ? 105 : 74) * Math.min(1.25, heroScale * 0.86);

        // Close directly to blade-tip clash range so katana EDGE cuts through enemy torso!
        const meleeX = Math.max(sim.playerHomeX, enemyX - clashDist);
        sim.playerX += (meleeX - sim.playerX) * 0.68;
        sim.playerTargetX = meleeX;
        sim.playerLean = 0.34;
        sim.motionTimer = 0.22;
        sim.playerActiveColor = color;

        // Pick a fresh martial-arts slash combo (never repeating the same swing twice in a row)
        let idx = Math.floor(Math.random() * QUICK_SLASH_COMBOS.length);
        if (idx === sim.lastSlashIdx) idx = (idx + 1) % QUICK_SLASH_COMBOS.length;
        sim.lastSlashIdx = idx;
        const combo = QUICK_SLASH_COMBOS[idx];
        snapRigForStrike(sim.heroRig, combo.from, combo.to);
        sim.heroTargetPose = combo.to;
        sim.heroPoseTimer = 0.28;
        sim.heroTrailTimer = 0.26;

        // Randomized slash style & angle on every keystroke so no two slashes look identical!
        const kind = SLASH_KINDS[Math.floor(Math.random() * SLASH_KINDS.length)];
        const angle = (Math.random() - 0.5) * 1.9;
        sim.quickSlashes.push({
          x: enemyX + (Math.random() - 0.5) * 28,
          y: targetY + (Math.random() - 0.5) * 34,
          angle,
          length: 118 + Math.random() * 58,
          color,
          life: 0.2,
          maxLife: 0.2,
          kind,
        });

        if (enemy) {
          enemy.hurtFlash = Math.max(enemy.hurtFlash, 0.12);
          enemy.knockbackX = Math.min(34, enemy.knockbackX + 7);
          spawnSparks(enemyX - 10, targetY, color, '#f59e0b', 7, 'spark');
          spawnSparks(sim.playerX, groundY - 6, '#e2e8f0', '#cbd5e1', 2, 'dust');
        }
      },

      triggerStrike(move: SwordMove, damage: number, tierLabel): {defeated: boolean; parried: boolean} {
        const sim = simRef.current;
        const enemy = sim.enemies.find((e) => e.state !== 'dead');
        const groundY = sim.height * 0.87;
        const heroScale = getHeroScale(sim.height);
        const clashDist = Math.round(112 * heroScale);
        const targetX = enemy ? enemy.x + enemy.knockbackX : sim.width * 0.62;
        const targetY = groundY - (enemy?.archetype.kind === 'boss' ? 105 : 74) * Math.min(1.25, heroScale * 0.86);
        const isHigh = tierLabel === 'flawless_special' || tierLabel === 'rare' || move.tier >= 5;

        sim.playerActiveColor = move.color;
        sim.playerPose = move.motion;
        sim.motionTimer = move.duration;
        sim.shakeMag = Math.max(sim.shakeMag, sim.reducedMotion ? 0 : move.shake);
        sim.hitstop = Math.max(sim.hitstop, sim.reducedMotion ? 0 : move.hitstop);

        // Coiled windup -> ferocious full-body Shadow Fight strike with live blade-tip ribbon!
        const strikePoses = getStrikePoses(move);
        snapRigForStrike(sim.heroRig, strikePoses.from, strikePoses.to);
        sim.heroTargetPose = strikePoses.to;
        sim.heroPoseTimer = Math.max(0.36, move.duration * 0.82);
        sim.heroTrailTimer = Math.max(0.34, move.duration * 0.78);

        if (!sim.reducedMotion) {
          sim.cameraZoom = Math.max(
            sim.cameraZoom,
            tierLabel === 'rare' ? 1.11 : isHigh ? 1.075 : move.tier >= 3 ? 1.04 : 1.022
          );
          if (move.motion === 'dash' || move.motion === 'blink' || isHigh) {
            sim.speedLines = tierLabel === 'rare' ? 1.0 : 0.78;
          }
        }

        // True blade-tip contact & cross-through motion choreography!
        switch (move.motion) {
          case 'dash':
            sim.playerX = Math.max(sim.playerHomeX, targetX - clashDist - 46);
            sim.playerTargetX = Math.max(sim.playerHomeX, targetX - clashDist + 8);
            sim.playerLean = 0.42;
            spawnSparks(sim.playerX, groundY - 6, '#e2e8f0', '#cbd5e1', 5, 'dust');
            break;
          case 'blink':
            sim.afterimages.push({
              x: sim.playerX,
              y: groundY,
              pose: 'dash',
              alpha: 0.95,
              color: move.color,
              lean: 0.35,
            });
            // Slice cleanly RIGHT THROUGH the enemy to the far side!
            sim.playerX = Math.max(sim.playerHomeX, targetX - clashDist);
            sim.playerTargetX = Math.min(sim.width * 0.86, targetX + clashDist * 0.95);
            sim.playerLean = 0.44;
            break;
          case 'leap':
          case 'vault':
            sim.playerTargetX = Math.max(sim.playerHomeX, targetX - clashDist * 0.9);
            sim.playerVy = move.motion === 'vault' ? 430 : 350;
            sim.playerLean = 0.28;
            break;
          case 'spin':
            sim.playerTargetX = Math.max(sim.playerHomeX, targetX - clashDist * 0.92);
            sim.playerVy = 210;
            sim.heroPoseTimer = 0.42;
            sim.playerRotation = 0.15;
            break;
          case 'backflip':
            sim.playerX = Math.max(sim.playerHomeX, targetX - clashDist);
            sim.playerTargetX = Math.max(sim.width * 0.16, sim.playerHomeX - 28);
            sim.playerVy = 285;
            sim.playerLean = -0.25;
            break;
          case 'glide':
          case 'stance':
            sim.playerTargetX = Math.max(sim.playerHomeX, targetX - clashDist);
            sim.playerLean = 0.26;
            break;
        }

        if (isHigh) {
          sim.screenFlash = tierLabel === 'rare' ? 1.0 : 0.72;
          sim.screenFlashColor = move.secondaryColor;
        }

        sim.vfxList.push({
          id: sim.nextUid++,
          move,
          x: sim.playerX,
          y: targetY,
          targetX,
          targetY,
          elapsed: 0,
          duration: move.duration,
          facing: 1,
          seed: Math.random(),
        });

        spawnSparks(
          targetX,
          targetY,
          move.color,
          move.secondaryColor,
          isHigh ? 26 : 14,
          move.pattern === 'petal_storm' ? 'petal' : 'spark'
        );
        spawnSparks(targetX, groundY - 4, '#e2e8f0', '#94a3b8', 5, 'dust');

        if (!enemy) return {defeated: false, parried: false};

        let parried = false;
        let finalDamage = damage;

        // True Fighting-Game Parry! Striking during enemy telegraph interrupts & stuns!
        if (enemy.state === 'telegraph' || (enemy.state === 'attack' && !enemy.hasHitDuringAttack)) {
          parried = true;
          finalDamage = Math.round(damage * 1.45);
          enemy.state = 'hurt';
          enemy.stateTimer = 0.85;
          enemy.yOffset = 0;
          enemy.vy = 0;
          enemy.attackTimer = Math.max(2.4, enemy.archetype.attackInterval * 0.9);
          enemy.knockbackX = Math.min(72, enemy.knockbackX + 46);
          snapRigForStrike(sim.heroRig, 'parry', 'rising_cut');
          sim.heroTargetPose = 'rising_cut';
          sim.heroPoseTimer = 0.34;
          sim.heroTrailTimer = 0.32;
          spawnSparks(targetX - 18, targetY, '#fde047', '#ffffff', 20, 'spark');
          spawnFloating(targetX, targetY - 76, 'PARRY! +45%', '#fde047', 1.28);
        } else {
          // Physical knockback push on every hit!
          enemy.knockbackX = Math.min(58, enemy.knockbackX + (isHigh ? 34 : 20));
        }

        enemy.hp = Math.max(0, enemy.hp - finalDamage);
        enemy.hurtFlash = 0.24;
        const dmgColor =
          tierLabel === 'rare' ? '#fde047' : tierLabel === 'flawless_special' ? '#f59e0b' : move.color;
        spawnFloating(
          targetX + (Math.random() - 0.5) * 28,
          targetY - 38,
          `-${finalDamage}${tierLabel === 'rare' ? '!' : ''}`,
          dmgColor,
          tierLabel === 'rare' ? 1.48 : isHigh ? 1.28 : 1.05
        );
        propsRef.current.onEnemyHpChange(enemy.hp, enemy.maxHp);

        if (enemy.hp <= 0) {
          enemy.state = 'dead';
          sim.screenFlash = 0.95;
          sim.screenFlashColor = '#fde047';
          spawnSparks(
            targetX,
            targetY,
            move.color,
            '#f43f5e',
            enemy.archetype.kind === 'boss' ? 48 : 24,
            'spark'
          );
          propsRef.current.onEnemyDefeated(enemy.archetype);
          return {defeated: true, parried};
        }
        return {defeated: false, parried};
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const sim = simRef.current;
      sim.reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const handleResize = () => {
        const parent = canvas.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        sim.width = Math.max(320, rect.width);
        sim.height = Math.max(180, rect.height);
        canvas.width = Math.round(sim.width * dpr);
        canvas.height = Math.round(sim.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sim.playerHomeX = sim.width * 0.33;
        if (sim.motionTimer <= 0) {
          sim.playerTargetX = sim.playerHomeX;
          sim.playerX = sim.playerHomeX;
        }
        for (const e of sim.enemies) {
          e.targetX = sim.width * (e.archetype.kind === 'boss' ? 0.63 : 0.61);
          if (e.state === 'idle') e.x = e.targetX;
        }
        if (sim.ambient.length === 0) {
          sim.ambient = createAmbientPool(propsRef.current.stage, sim.width, sim.height);
        }
      };

      handleResize();
      window.addEventListener('resize', handleResize);

      let rafId = 0;
      let lastTs = performance.now();

      const tick = (ts: number) => {
        const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
        lastTs = ts;
        const p = propsRef.current;

        if (!p.paused) {
          sim.time += rawDt;

          if (sim.hitstop > 0) {
            sim.hitstop = Math.max(0, sim.hitstop - rawDt);
          } else {
            const dt = rawDt;
            const groundY = sim.height * 0.87;
            const heroScale = getHeroScale(sim.height);

            // Player motion & recovery
            sim.playerX += (sim.playerTargetX - sim.playerX) * Math.min(1, dt * 13);

            if (sim.playerYOffset > 0 || sim.playerVy > 0) {
              sim.playerYOffset += sim.playerVy * dt;
              sim.playerVy -= 1150 * dt;
              if (sim.playerYOffset <= 0) {
                sim.playerYOffset = 0;
                sim.playerVy = 0;
                spawnSparks(sim.playerX, groundY - 4, '#e2e8f0', '#94a3b8', 4, 'dust');
              }
            }

            if (sim.playerPose === 'spin' || sim.playerPose === 'backflip') {
              if (sim.motionTimer > 0.08 && sim.playerYOffset > 4) {
                sim.playerRotation += dt * Math.PI * (sim.playerPose === 'backflip' ? -6 : 6);
              } else {
                sim.playerRotation *= Math.pow(0.02, dt);
              }
            } else {
              sim.playerRotation *= Math.pow(0.02, dt);
            }

            if (sim.motionTimer > 0) {
              sim.motionTimer -= dt;
              sim.afterimageTick += dt;
              if (sim.afterimageTick > 0.045 && sim.motionTimer > 0.08) {
                sim.afterimageTick = 0;
                sim.afterimages.push({
                  x: sim.playerX,
                  y: groundY - sim.playerYOffset,
                  pose: sim.playerPose,
                  alpha: 0.78,
                  color: sim.playerActiveColor,
                  lean: sim.playerLean,
                });
              }
              if (sim.motionTimer <= 0) {
                sim.playerTargetX = sim.playerHomeX;
                sim.playerLean = 0;
                sim.playerPose = 'idle';
              }
            } else {
              sim.playerTargetX = sim.playerHomeX;
              sim.playerLean *= Math.pow(0.05, dt);
            }

            // Smooth Shadow Fight full-body skeletal rig animation for Hero
            if (sim.heroPoseTimer > 0) {
              sim.heroPoseTimer = Math.max(0, sim.heroPoseTimer - dt);
              if (sim.heroPoseTimer <= 0) {
                sim.heroTargetPose = 'idle';
              }
            }
            sim.heroTrailTimer = Math.max(0, sim.heroTrailTimer - dt);
            stepRig(
              sim.heroRig,
              sim.heroTargetPose,
              dt,
              sim.heroTargetPose === 'idle' ? 9 : 25
            );

            sim.playerHurtFlash = Math.max(0, sim.playerHurtFlash - dt * 3);
            sim.screenFlash = Math.max(0, sim.screenFlash - dt * 3.8);
            sim.shakeMag = Math.max(0, sim.shakeMag - dt * 28);
            sim.cameraZoom = 1 + (sim.cameraZoom - 1) * Math.pow(0.014, dt);
            sim.speedLines = Math.max(0, sim.speedLines - dt * 2.8);

            // Real Fighting-Game Enemy AI: approach -> footwork -> ! COUNTER telegraph -> full attack lunge/leap/spin/wave -> recover!
            for (const enemy of sim.enemies) {
              if (enemy.state === 'dead') continue;
              enemy.hurtFlash = Math.max(0, enemy.hurtFlash - dt * 3);
              enemy.knockbackX *= Math.pow(0.018, dt);

              if (enemy.yOffset > 0 || enemy.vy > 0) {
                enemy.yOffset += enemy.vy * dt;
                enemy.vy -= 1050 * dt;
                if (enemy.yOffset <= 0) {
                  enemy.yOffset = 0;
                  enemy.vy = 0;
                  spawnSparks(enemy.x, groundY - 4, '#e2e8f0', '#94a3b8', 6, 'dust');
                }
              }

              if (enemy.state === 'approach') {
                enemy.x += (enemy.targetX - enemy.x) * Math.min(1, dt * 6.5);
                if (Math.abs(enemy.x - enemy.targetX) < 6) {
                  enemy.x = enemy.targetX;
                  enemy.state = 'idle';
                }
              } else if (enemy.state === 'hurt') {
                enemy.stateTimer -= dt;
                if (enemy.stateTimer <= 0) enemy.state = 'idle';
              } else if (enemy.state === 'idle' && !p.zenMode && p.showHud) {
                // Subtle fighting-game pacing footwork
                enemy.x += (enemy.targetX + Math.sin(sim.time * 2.2) * 14 - enemy.x) * Math.min(1, dt * 4);
                enemy.attackTimer -= dt;
                if (enemy.attackTimer <= 0) {
                  enemy.state = 'telegraph';
                  enemy.attackStyle =
                    ENEMY_ATTACK_STYLES[Math.floor(Math.random() * ENEMY_ATTACK_STYLES.length)];
                  enemy.stateTimer = enemy.archetype.kind === 'boss' ? 1.25 : 1.1;
                  enemy.hasHitDuringAttack = false;
                  // Pull back wind-up stance
                  enemy.knockbackX = 16;
                }
              } else if (enemy.state === 'telegraph') {
                enemy.stateTimer -= dt;
                if (enemy.stateTimer <= 0) {
                  enemy.state = 'attack';
                  enemy.stateTimer = enemy.attackStyle === 'leap_slam' ? 0.56 : 0.42;
                  if (enemy.attackStyle === 'leap_slam') {
                    enemy.vy = 340;
                  }
                  spawnSparks(enemy.x, groundY - 4, '#f43f5e', '#cbd5e1', 5, 'dust');
                }
              } else if (enemy.state === 'attack') {
                enemy.stateTimer -= dt;
                const impactX = sim.playerX + Math.round(108 * heroScale);
                enemy.x += (impactX - enemy.x) * Math.min(1, dt * 15);

                // Strike connects right at player's body with full enemy slash VFX & knockback!
                if (!enemy.hasHitDuringAttack && (Math.abs(enemy.x - impactX) < 42 || enemy.stateTimer < 0.22)) {
                  enemy.hasHitDuringAttack = true;
                  const hitY = groundY - 78 * Math.min(1.2, heroScale * 0.85);
                  sim.enemyAttackVfx.push({
                    x: sim.playerX + 14,
                    y: hitY,
                    color: '#ef4444',
                    accent: enemy.archetype.accentColor,
                    angle: enemy.attackStyle === 'lunge' ? 0.45 : -0.5,
                    elapsed: 0,
                    duration: 0.36,
                    style: enemy.attackStyle,
                  });
                  sim.playerHurtFlash = 0.9;
                  sim.heroTargetPose = 'hurt';
                  sim.heroPoseTimer = 0.26;
                  sim.playerX = Math.max(sim.width * 0.12, sim.playerX - 38);
                  sim.shakeMag = Math.max(sim.shakeMag, sim.reducedMotion ? 0 : 12);
                  spawnSparks(sim.playerX + 16, hitY, '#f43f5e', '#fb923c', 16, 'spark');
                  spawnFloating(
                    sim.playerX,
                    hitY - 56,
                    `-${enemy.archetype.attackDamage}`,
                    '#fb7185',
                    1.22
                  );
                  p.onPlayerDamaged(enemy.archetype.attackDamage);
                }

                if (enemy.stateTimer <= 0) {
                  enemy.state = 'recover';
                  enemy.stateTimer = 0.4;
                }
              } else if (enemy.state === 'recover') {
                enemy.stateTimer -= dt;
                enemy.x += (enemy.targetX - enemy.x) * Math.min(1, dt * 9);
                if (enemy.stateTimer <= 0) {
                  enemy.state = 'idle';
                  enemy.attackTimer = enemy.archetype.attackInterval;
                }
              }

              // Drive enemy Shadow Fight skeletal rig pose & weapon swing windup
              let rig = sim.enemyRigs.get(enemy.uid);
              if (!rig) {
                rig = createRigState(enemy.x, groundY - 40, enemy.archetype.kind === 'boss' ? 9 : 6);
                sim.enemyRigs.set(enemy.uid, rig);
              }
              const prevState = sim.enemyPrevStates.get(enemy.uid);
              let enemyPose: FighterPoseId = 'idle';
              if (enemy.state === 'approach') enemyPose = 'dash';
              else if (enemy.state === 'telegraph') enemyPose = 'overhead_windup';
              else if (enemy.state === 'attack') {
                enemyPose =
                  enemy.attackStyle === 'leap_slam'
                    ? enemy.yOffset > 18
                      ? 'jump_slash'
                      : 'overhead_chop'
                    : enemy.attackStyle === 'spin_slash'
                      ? 'spin_cut'
                      : enemy.attackStyle === 'wave'
                        ? 'slash_high'
                        : 'thrust';
                if (prevState !== 'attack') {
                  snapRigForStrike(rig, 'overhead_windup', enemyPose);
                }
              } else if (enemy.state === 'hurt') enemyPose = 'hurt';
              else if (enemy.state === 'recover') enemyPose = 'parry';
              sim.enemyPrevStates.set(enemy.uid, enemy.state);
              stepRig(rig, enemyPose, dt, enemy.state === 'attack' ? 24 : 11);
            }

            sim.vfxList = sim.vfxList.filter((v) => {
              v.elapsed += dt;
              return v.elapsed < v.duration;
            });

            sim.enemyAttackVfx = sim.enemyAttackVfx.filter((v) => {
              v.elapsed += dt;
              return v.elapsed < v.duration;
            });

            sim.quickSlashes = sim.quickSlashes.filter((q) => {
              q.life -= dt;
              return q.life > 0;
            });

            sim.afterimages = sim.afterimages.filter((g) => {
              g.alpha -= dt * 3.8;
              return g.alpha > 0;
            });

            sim.particles = sim.particles.filter((pt) => {
              pt.x += pt.vx * dt;
              pt.y += pt.vy * dt;
              pt.vy += pt.gravity * dt;
              pt.rotation += pt.vRot * dt;
              pt.life -= dt;
              return pt.life > 0;
            });

            sim.floatingTexts = sim.floatingTexts.filter((ft) => {
              ft.y += ft.vy * dt;
              ft.vy *= Math.pow(0.25, dt);
              ft.life -= dt;
              return ft.life > 0;
            });

            for (const a of sim.ambient) {
              a.x += a.vx * dt;
              a.y += a.vy * dt;
              if (a.x < -80) a.x = sim.width + 60;
              if (a.x > sim.width + 80) a.x = -60;
              if (a.y < -80) a.y = sim.height + 60;
              if (a.y > sim.height + 80) a.y = -60;
            }
          }
        }

        const shakeX = sim.shakeMag > 0.2 ? (Math.random() - 0.5) * sim.shakeMag * 2 : 0;
        const shakeY = sim.shakeMag > 0.2 ? (Math.random() - 0.5) * sim.shakeMag * 1.4 : 0;

        const enemyRecordTrailIds = new Set<number>();
        for (const e of sim.enemies) {
          if (e.state === 'attack') enemyRecordTrailIds.add(e.uid);
        }

        renderArena(ctx, {
          width: sim.width,
          height: sim.height,
          time: sim.time,
          dt: rawDt,
          stage: p.stage,
          bgImage: bgImageRef.current,
          playerX: sim.playerX,
          playerYOffset: sim.playerYOffset,
          playerLean: sim.playerLean,
          playerRotation: sim.playerRotation,
          playerHurtFlash: sim.playerHurtFlash,
          playerActiveColor: sim.playerActiveColor,
          playerPose: sim.playerPose,
          heroRig: sim.heroRig,
          heroRecordTrail: sim.heroTrailTimer > 0,
          enemies: sim.enemies,
          enemyRigs: sim.enemyRigs,
          enemyRecordTrailIds,
          vfxList: sim.vfxList,
          enemyAttackVfx: sim.enemyAttackVfx,
          quickSlashes: sim.quickSlashes,
          particles: sim.particles,
          floatingTexts: sim.floatingTexts,
          afterimages: sim.afterimages,
          ambient: sim.ambient,
          shakeX,
          shakeY,
          cameraZoom: sim.cameraZoom,
          speedLines: sim.speedLines,
          screenFlash: sim.screenFlash,
          screenFlashColor: sim.screenFlashColor,
          combo: p.combo,
          reducedMotion: sim.reducedMotion,
        });

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', handleResize);
      };
    }, []);

    const playerPct = Math.max(0, Math.min(100, (props.playerHp / props.playerMaxHp) * 100));
    const enemyPct =
      props.enemyMaxHp > 0
        ? Math.max(0, Math.min(100, (props.enemyHp / props.enemyMaxHp) * 100))
        : 0;

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#0a0d12]">
        <canvas ref={canvasRef} className="block w-full h-full" />

        {/* Minimal in-arena vitals strip — zero extra buttons */}
        {props.showHud && (
          <div className="pointer-events-none absolute top-0 left-0 right-0 pt-safe px-16 sm:px-20 flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1 w-[34%] max-w-[230px]">
              <div className="flex items-baseline justify-between text-[11px] font-semibold tracking-wide text-[#f5f2eb]/90">
                <span>Swordsman</span>
                <span className="font-mono-typing text-[#fbbf24]">
                  {props.zenMode ? 'ZEN' : `${props.playerHp}/${props.playerMaxHp}`}
                </span>
              </div>
              <div className="h-2 w-full bg-black/60 border border-[#b8925a]/35 overflow-hidden rounded-sm">
                <div
                  className="h-full bg-gradient-to-r from-[#059669] to-[#4ade80] transition-transform duration-150 origin-left"
                  style={{transform: `scaleX(${props.zenMode ? 1 : playerPct / 100})`}}
                />
              </div>
              <div className="flex items-center gap-2 text-[10px] text-[#f5f2eb]/75 font-mono-typing">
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
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#f5f2eb]/80">
                  Combo
                </span>
              </div>
            )}

            <div className="flex flex-col gap-1 w-[34%] max-w-[250px] items-end">
              <div className="flex items-baseline justify-between w-full text-[11px] font-semibold tracking-wide text-[#f5f2eb]/90 gap-2">
                <span className="font-mono-typing text-[#fb7185] shrink-0">
                  {props.enemyHp}/{props.enemyMaxHp}
                </span>
                <span className="truncate">
                  {props.enemyIsBoss ? `BOSS · ${props.enemyName}` : props.enemyName}
                </span>
              </div>
              <div className="h-2 w-full bg-black/60 border border-[#f43f5e]/40 overflow-hidden rounded-sm">
                <div
                  className={`h-full transition-transform duration-150 origin-right ${
                    props.enemyIsBoss
                      ? 'bg-gradient-to-l from-[#dc2626] via-[#f43f5e] to-[#f59e0b]'
                      : 'bg-gradient-to-l from-[#b91c1c] to-[#fb7185]'
                  }`}
                  style={{transform: `scaleX(${enemyPct / 100})`}}
                />
              </div>
              {props.enemyIsBoss && props.enemySubtitle && (
                <div className="text-[10px] text-[#f5f2eb]/65 truncate max-w-full">
                  {props.enemySubtitle}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Achievement Toast */}
        {props.achievementToast && (
          <div
            key={props.achievementToast.key}
            className="pointer-events-none absolute left-1/2 top-14 -translate-x-1/2 px-4 py-1.5 rounded-lg bg-[#0f141c]/90 border border-[#f59e0b]/70 shadow-xl text-center"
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
