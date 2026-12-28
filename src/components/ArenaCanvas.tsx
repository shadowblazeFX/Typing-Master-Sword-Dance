import React, {useEffect, useImperativeHandle, useRef} from 'react';
import {
  ActiveEnemy,
  ActiveVfx,
  Afterimage,
  ArenaAmbient,
  EnemyArchetype,
  FloatingText,
  Particle,
  StageConfig,
  SwordMove,
} from '../game/types';
import {createAmbientPool, QuickSlashRibbon, renderArena} from '../game/renderer';
import {preloadAllGameSprites} from '../game/sprites';

export interface ArenaHandle {
  triggerStrike: (move: SwordMove, damage: number, isFinisher: boolean) => boolean;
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
  showHud: boolean;
  onPlayerDamaged: (damage: number) => void;
  onEnemyDefeated: (archetype: EnemyArchetype) => void;
  onEnemyHpChange: (hp: number, maxHp: number) => void;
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
      playerSpinTimer: number;
      playerSwordAngle: number;
      playerSwordTarget: number;
      playerHurtFlash: number;
      playerActiveColor: string;
      playerPose: string;
      motionTimer: number;
      shakeMag: number;
      cameraZoom: number;
      speedLines: number;
      screenFlash: number;
      screenFlashColor: string;
      enemies: ActiveEnemy[];
      vfxList: ActiveVfx[];
      quickSlashes: QuickSlashRibbon[];
      particles: Particle[];
      floatingTexts: FloatingText[];
      afterimages: Afterimage[];
      ambient: ArenaAmbient[];
      nextUid: number;
      reducedMotion: boolean;
      afterimageTick: number;
      slashToggle: number;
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
      playerSpinTimer: 0,
      playerSwordAngle: -0.45,
      playerSwordTarget: -0.45,
      playerHurtFlash: 0,
      playerActiveColor: '#f59e0b',
      playerPose: 'idle',
      motionTimer: 0,
      shakeMag: 0,
      cameraZoom: 1,
      speedLines: 0,
      screenFlash: 0,
      screenFlashColor: '#f59e0b',
      enemies: [],
      vfxList: [],
      quickSlashes: [],
      particles: [],
      floatingTexts: [],
      afterimages: [],
      ambient: [],
      nextUid: 1,
      reducedMotion: false,
      afterimageTick: 0,
      slashToggle: 0,
    });

    // Preload background stage art + chroma-keyed PC-game character sprites
    useEffect(() => {
      preloadAllGameSprites();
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
        const speed = 90 + Math.random() * 260;
        sim.particles.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 60,
          size: 3 + Math.random() * 4.5,
          color: i % 2 === 0 ? color : secondary,
          alpha: 1,
          life: 0.35 + Math.random() * 0.4,
          maxLife: 0.75,
          gravity: shape === 'petal' ? 45 : 340,
          shape,
          rotation: ang,
          vRot: (Math.random() - 0.5) * 10,
        });
      }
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
    };

    const spawnFloating = (x: number, y: number, text: string, color: string, scale = 1) => {
      simRef.current.floatingTexts.push({
        x,
        y,
        vy: -58,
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
        sim.vfxList = [];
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
        sim.shakeMag = 0;
        sim.cameraZoom = 1;
        sim.speedLines = 0;
        sim.screenFlash = 0;
      },

      clearEnemies() {
        simRef.current.enemies = [];
      },

      spawnEnemy(archetype: EnemyArchetype, hpMultiplier = 1) {
        const sim = simRef.current;
        const maxHp = Math.round(archetype.maxHp * hpMultiplier);
        const targetX = sim.width * (archetype.kind === 'boss' ? 0.72 : 0.7);
        sim.enemies = [
          {
            uid: sim.nextUid++,
            archetype,
            hp: maxHp,
            maxHp,
            x: sim.width + 100,
            targetX,
            state: 'approach',
            stateTimer: 0,
            attackTimer: archetype.attackInterval,
            hurtFlash: 0,
            shieldCharges: archetype.id === 'shield_bearer' ? 1 : 0,
          },
        ];
        propsRef.current.onEnemyHpChange(maxHp, maxHp);
      },

      triggerQuickSlash(color = '#f8fafc') {
        const sim = simRef.current;
        const enemy = sim.enemies.find((e) => e.state !== 'dead');
        const groundY = sim.height * 0.87;
        sim.playerSwordAngle = sim.playerSwordAngle > 0 ? -1.1 : 0.95;
        sim.playerTargetX = enemy ? Math.min(enemy.x - 108, sim.width * 0.56) : sim.playerHomeX + 82;
        sim.playerLean = 0.28;
        sim.motionTimer = 0.17;
        sim.playerActiveColor = color;
        sim.slashToggle = (sim.slashToggle + 1) % 3;

        const targetX = enemy ? enemy.x - 10 : sim.width * 0.65;
        const targetY = groundY - (enemy?.archetype.kind === 'boss' ? 96 : 68);
        const angle =
          sim.slashToggle === 0 ? -0.62 : sim.slashToggle === 1 ? 0.58 : -0.14;
        sim.quickSlashes.push({
          x: targetX + (Math.random() - 0.5) * 44,
          y: targetY + (Math.random() - 0.5) * 40,
          angle,
          length: 120 + Math.random() * 55,
          color,
          life: 0.2,
          maxLife: 0.2,
        });
        if (enemy) {
          spawnSparks(targetX, targetY, color, '#f59e0b', 6, 'spark');
        }
      },

      triggerStrike(move: SwordMove, damage: number, isFinisher: boolean): boolean {
        const sim = simRef.current;
        const enemy = sim.enemies.find((e) => e.state !== 'dead');
        const groundY = sim.height * 0.84;
        const targetX = enemy ? enemy.x : sim.width * 0.68;
        const targetY = groundY - (enemy?.archetype.kind === 'boss' ? 88 : 58);

        sim.playerActiveColor = move.color;
        sim.playerPose = move.motion;
        sim.motionTimer = move.duration;
        sim.shakeMag = Math.max(sim.shakeMag, sim.reducedMotion ? 0 : move.shake);
        sim.hitstop = Math.max(sim.hitstop, sim.reducedMotion ? 0 : move.hitstop);
        if (!sim.reducedMotion) {
          sim.cameraZoom = Math.max(
            sim.cameraZoom,
            isFinisher || move.tier >= 5 ? 1.075 : move.tier >= 3 ? 1.038 : 1.018
          );
          if (move.motion === 'dash' || move.motion === 'blink' || isFinisher) {
            sim.speedLines = isFinisher ? 1.0 : 0.65;
          }
        }

        // Motion choreography across all 8 styles
        switch (move.motion) {
          case 'dash':
            sim.playerTargetX = Math.max(sim.playerHomeX, targetX - 96);
            sim.playerLean = 0.34;
            break;
          case 'blink':
            sim.afterimages.push({
              x: sim.playerX,
              y: groundY,
              pose: 'dash',
              alpha: 0.9,
              color: move.color,
              lean: 0.3,
            });
            sim.playerX = Math.max(sim.playerHomeX, targetX - 110);
            sim.playerTargetX = Math.min(sim.width * 0.78, targetX + 75);
            sim.playerLean = 0.4;
            break;
          case 'leap':
          case 'vault':
            sim.playerTargetX = Math.max(sim.playerHomeX, targetX - 75);
            sim.playerVy = move.motion === 'vault' ? 420 : 340;
            sim.playerLean = 0.22;
            break;
          case 'spin':
            sim.playerTargetX = Math.max(sim.playerHomeX, targetX - 88);
            sim.playerSpinTimer = 0.38;
            sim.playerVy = 190;
            break;
          case 'backflip':
            sim.playerTargetX = Math.max(sim.width * 0.14, sim.playerHomeX - 45);
            sim.playerVy = 270;
            sim.playerSpinTimer = 0.32;
            sim.playerLean = -0.25;
            break;
          case 'glide':
          case 'stance':
            sim.playerTargetX = Math.max(sim.playerHomeX, targetX - 125);
            sim.playerLean = 0.18;
            break;
        }

        sim.playerSwordAngle = -1.25;
        sim.playerSwordTarget = 0.85;

        if (isFinisher || move.tier >= 5) {
          sim.screenFlash = 0.95;
          sim.screenFlashColor = move.secondaryColor;
        }

        // Spawn VFX
        sim.vfxList.push({
          id: sim.nextUid++,
          move,
          x: sim.playerX,
          y: groundY - 56,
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
          isFinisher ? 22 : 12,
          move.pattern === 'petal_storm' ? 'petal' : 'spark'
        );

        if (!enemy) return false;

        // Interrupt enemy telegraph if hit with strong strike!
        if (enemy.state === 'telegraph' && (isFinisher || damage >= 26)) {
          enemy.state = 'hurt';
          enemy.stateTimer = 0.35;
          enemy.attackTimer = Math.max(enemy.attackTimer, 1.4);
          spawnFloating(enemy.x, targetY - 68, 'PARRY!', '#fde047', 1.15);
        }

        enemy.hp = Math.max(0, enemy.hp - damage);
        enemy.hurtFlash = 0.22;
        spawnFloating(
          enemy.x + (Math.random() - 0.5) * 28,
          targetY - 34,
          `-${damage}`,
          isFinisher ? '#f59e0b' : move.color,
          isFinisher ? 1.35 : 1.05
        );
        propsRef.current.onEnemyHpChange(enemy.hp, enemy.maxHp);

        if (enemy.hp <= 0) {
          enemy.state = 'dead';
          spawnSparks(
            enemy.x,
            targetY,
            move.color,
            '#f43f5e',
            enemy.archetype.kind === 'boss' ? 42 : 20,
            'spark'
          );
          propsRef.current.onEnemyDefeated(enemy.archetype);
          return true;
        }
        return false;
      },
    }));

    // Main DPR-aware animation loop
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
        sim.playerHomeX = sim.width * 0.24;
        if (sim.motionTimer <= 0) {
          sim.playerTargetX = sim.playerHomeX;
          sim.playerX = sim.playerHomeX;
        }
        for (const e of sim.enemies) {
          e.targetX = sim.width * (e.archetype.kind === 'boss' ? 0.72 : 0.7);
          if (e.state !== 'approach') e.x = e.targetX;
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

            // Player motion & recovery
            sim.playerX += (sim.playerTargetX - sim.playerX) * Math.min(1, dt * 11);
            sim.playerSwordAngle +=
              (sim.playerSwordTarget - sim.playerSwordAngle) * Math.min(1, dt * 12);

            if (sim.playerYOffset > 0 || sim.playerVy > 0) {
              sim.playerYOffset += sim.playerVy * dt;
              sim.playerVy -= 1150 * dt;
              if (sim.playerYOffset <= 0) {
                sim.playerYOffset = 0;
                sim.playerVy = 0;
              }
            }

            if (sim.playerSpinTimer > 0) {
              sim.playerSpinTimer = Math.max(0, sim.playerSpinTimer - dt);
              sim.playerRotation += dt * Math.PI * 6;
            } else {
              sim.playerRotation *= Math.pow(0.02, dt);
            }

            if (sim.motionTimer > 0) {
              sim.motionTimer -= dt;
              sim.afterimageTick += dt;
              if (sim.afterimageTick > 0.05 && sim.motionTimer > 0.08) {
                sim.afterimageTick = 0;
                sim.afterimages.push({
                  x: sim.playerX,
                  y: sim.height * 0.84,
                  pose: sim.playerPose,
                  alpha: 0.75,
                  color: sim.playerActiveColor,
                  lean: sim.playerLean,
                });
              }
              if (sim.motionTimer <= 0) {
                sim.playerTargetX = sim.playerHomeX;
                sim.playerLean = 0;
                sim.playerSwordTarget = -0.45;
              }
            } else {
              sim.playerTargetX = sim.playerHomeX;
              sim.playerLean *= Math.pow(0.05, dt);
            }

            sim.playerHurtFlash = Math.max(0, sim.playerHurtFlash - dt * 3);
            sim.screenFlash = Math.max(0, sim.screenFlash - dt * 3.8);
            sim.shakeMag = Math.max(0, sim.shakeMag - dt * 28);
            sim.cameraZoom = 1 + (sim.cameraZoom - 1) * Math.pow(0.015, dt);
            sim.speedLines = Math.max(0, sim.speedLines - dt * 2.8);

            // Update enemies AI & attacks
            for (const enemy of sim.enemies) {
              if (enemy.state === 'dead') continue;
              enemy.hurtFlash = Math.max(0, enemy.hurtFlash - dt * 3);

              if (enemy.state === 'approach') {
                enemy.x += (enemy.targetX - enemy.x) * Math.min(1, dt * 6);
                if (Math.abs(enemy.x - enemy.targetX) < 6) {
                  enemy.x = enemy.targetX;
                  enemy.state = 'idle';
                }
              } else if (enemy.state === 'hurt') {
                enemy.stateTimer -= dt;
                if (enemy.stateTimer <= 0) enemy.state = 'idle';
              } else if (enemy.state === 'idle' && !p.zenMode && p.showHud) {
                enemy.attackTimer -= dt;
                if (enemy.attackTimer <= 0) {
                  enemy.state = 'telegraph';
                  enemy.stateTimer = enemy.archetype.kind === 'boss' ? 1.15 : 1.0;
                }
              } else if (enemy.state === 'telegraph') {
                enemy.stateTimer -= dt;
                if (enemy.stateTimer <= 0) {
                  enemy.state = 'attack';
                  enemy.stateTimer = 0.28;
                  enemy.x = Math.max(sim.playerHomeX + 85, enemy.targetX - 120);
                  sim.playerHurtFlash = 0.85;
                  sim.shakeMag = Math.max(sim.shakeMag, sim.reducedMotion ? 0 : 9);
                  spawnSparks(
                    sim.playerX + 18,
                    sim.height * 0.84 - 52,
                    '#f43f5e',
                    '#fb923c',
                    10
                  );
                  spawnFloating(
                    sim.playerX,
                    sim.height * 0.84 - 92,
                    `-${enemy.archetype.attackDamage}`,
                    '#fb7185',
                    1.15
                  );
                  p.onPlayerDamaged(enemy.archetype.attackDamage);
                }
              } else if (enemy.state === 'attack') {
                enemy.stateTimer -= dt;
                enemy.x += (enemy.targetX - enemy.x) * Math.min(1, dt * 9);
                if (enemy.stateTimer <= 0) {
                  enemy.state = 'idle';
                  enemy.attackTimer = enemy.archetype.attackInterval;
                }
              }
            }

            // Update VFX, quick slash ribbons, particles, floating texts, afterimages
            sim.vfxList = sim.vfxList.filter((v) => {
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

            // Ambient weather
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

        renderArena(ctx, {
          width: sim.width,
          height: sim.height,
          time: sim.time,
          stage: p.stage,
          bgImage: bgImageRef.current,
          playerX: sim.playerX,
          playerYOffset: sim.playerYOffset,
          playerLean: sim.playerLean,
          playerRotation: sim.playerRotation,
          playerSwordAngle: sim.playerSwordAngle,
          playerHurtFlash: sim.playerHurtFlash,
          playerActiveColor: sim.playerActiveColor,
          playerPose: sim.playerPose,
          enemies: sim.enemies,
          vfxList: sim.vfxList,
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

        {/* Clean unobtrusive in-arena combat meters (ZERO buttons here — only 2 buttons exist at top corners) */}
        {props.showHud && (
          <div className="pointer-events-none absolute top-0 left-0 right-0 pt-safe px-16 sm:px-20 flex items-start justify-between gap-4">
            {/* Player vitals */}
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
              <div className="flex items-center gap-2 text-[10px] text-[#f5f2eb]/70 font-mono-typing">
                <span>{props.modeLabel}</span>
                <span aria-hidden="true">·</span>
                <span>Wave {props.wave}</span>
                <span aria-hidden="true">·</span>
                <span>{props.wpm} WPM</span>
              </div>
            </div>

            {/* Center Combo readout */}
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

            {/* Enemy / Boss vitals */}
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

        {/* Transient Move Callout Banner */}
        {props.showHud && props.lastMoveName && (
          <div
            key={props.lastMoveKey}
            className="pointer-events-none absolute left-1/2 bottom-3 animate-callout text-center"
          >
            <div className="font-display text-sm sm:text-base font-bold tracking-wider text-[#f5f2eb] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] whitespace-nowrap">
              {props.lastMoveName}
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
