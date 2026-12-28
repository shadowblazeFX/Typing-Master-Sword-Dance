import {
  ActiveEnemy,
  ActiveVfx,
  Afterimage,
  ArenaAmbient,
  EnemyAttackVfx,
  FloatingText,
  Particle,
  StageConfig,
} from './types';
import {
  ENEMY_SPRITE_MAP,
  getCachedSprite,
  getTintedSprite,
  HERO_SPRITE_URL,
  ProcessedSprite,
} from './sprites';

export interface QuickSlashRibbon {
  x: number;
  y: number;
  angle: number;
  length: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'blade' | 'arc' | 'cross' | 'thrust';
}

export interface RenderState {
  width: number;
  height: number;
  time: number;
  stage: StageConfig;
  bgImage: HTMLImageElement | null;
  playerX: number;
  playerYOffset: number;
  playerLean: number;
  playerRotation: number;
  playerSwordAngle: number;
  playerHurtFlash: number;
  playerActiveColor: string;
  playerPose: string;
  enemies: ActiveEnemy[];
  vfxList: ActiveVfx[];
  enemyAttackVfx: EnemyAttackVfx[];
  quickSlashes: QuickSlashRibbon[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  afterimages: Afterimage[];
  ambient: ArenaAmbient[];
  shakeX: number;
  shakeY: number;
  cameraZoom: number;
  speedLines: number;
  screenFlash: number;
  screenFlashColor: string;
  combo: number;
  reducedMotion: boolean;
}

export function createAmbientPool(stage: StageConfig, width: number, height: number): ArenaAmbient[] {
  const count = stage.weather === 'rain' ? 48 : stage.weather === 'mist' ? 18 : 26;
  const pool: ArenaAmbient[] = [];
  for (let i = 0; i < count; i++) {
    pool.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx:
        stage.weather === 'rain'
          ? -120 - Math.random() * 60
          : stage.weather === 'petals'
            ? -36 - Math.random() * 28
            : stage.weather === 'embers'
              ? (Math.random() - 0.5) * 28
              : 14 + Math.random() * 16,
      vy:
        stage.weather === 'rain'
          ? 380 + Math.random() * 160
          : stage.weather === 'embers'
            ? -34 - Math.random() * 44
            : stage.weather === 'petals'
              ? 24 + Math.random() * 28
              : (Math.random() - 0.5) * 6,
      size:
        stage.weather === 'mist'
          ? 42 + Math.random() * 55
          : stage.weather === 'rain'
            ? 14 + Math.random() * 12
            : 3 + Math.random() * 4,
      alpha: stage.weather === 'mist' ? 0.08 + Math.random() * 0.06 : 0.45 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return pool;
}

export function renderArena(ctx: CanvasRenderingContext2D, state: RenderState): void {
  const {width: w, height: h, stage, time} = state;
  const groundY = h * 0.87;

  ctx.save();
  // Smooth dynamic combat zoom centered on the clash point
  if (state.cameraZoom > 1.001) {
    ctx.translate(w * 0.5, h * 0.55);
    ctx.scale(state.cameraZoom, state.cameraZoom);
    ctx.translate(-w * 0.5, -h * 0.55);
  }
  ctx.translate(state.shakeX, state.shakeY);

  // 1. Background stage art (or painted gradient fallback)
  if (state.bgImage && state.bgImage.complete && state.bgImage.naturalWidth > 0) {
    const imgRatio = state.bgImage.naturalWidth / state.bgImage.naturalHeight;
    const canvasRatio = w / h;
    let drawW = w;
    let drawH = h;
    let offsetX = 0;
    let offsetY = 0;
    if (canvasRatio > imgRatio) {
      drawH = w / imgRatio;
      offsetY = (h - drawH) * 0.72;
    } else {
      drawW = h * imgRatio;
      offsetX = (w - drawW) * 0.5;
    }
    ctx.drawImage(state.bgImage, offsetX - 16, offsetY - 12, drawW + 32, drawH + 24);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (stage.id === 'citadel') {
      grad.addColorStop(0, '#2b1214');
      grad.addColorStop(0.65, '#4b1f1c');
      grad.addColorStop(1, '#1a1514');
    } else if (stage.id === 'storm') {
      grad.addColorStop(0, '#0a1420');
      grad.addColorStop(0.65, '#1a2b3f');
      grad.addColorStop(1, '#11161e');
    } else if (stage.id === 'sakura') {
      grad.addColorStop(0, '#3e2634');
      grad.addColorStop(0.65, '#7c4c43');
      grad.addColorStop(1, '#261e1c');
    } else {
      grad.addColorStop(0, '#0b1628');
      grad.addColorStop(0.65, '#17293c');
      grad.addColorStop(1, '#171c22');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(-30, -30, w + 60, h + 60);
  }

  // Subtle floor depth scrim so painted characters pop cleanly against stone
  const floorScrim = ctx.createLinearGradient(0, groundY - h * 0.22, 0, h);
  floorScrim.addColorStop(0, 'rgba(8, 11, 16, 0)');
  floorScrim.addColorStop(0.6, stage.groundTint);
  floorScrim.addColorStop(1, 'rgba(10, 13, 18, 0.84)');
  ctx.fillStyle = floorScrim;
  ctx.fillRect(-30, groundY - h * 0.22, w + 60, h * 0.48);

  // Action speed lines during dashes & Sovereign Finishers
  if (state.speedLines > 0.03) {
    drawSpeedLines(ctx, w, h, time, state.speedLines, state.playerActiveColor);
  }

  if (state.screenFlash > 0.01) {
    ctx.fillStyle = hexToRgba(state.screenFlashColor, state.screenFlash * 0.28);
    ctx.fillRect(-30, -30, w + 60, h + 60);
  }

  drawAmbient(ctx, state.ambient, stage, time);

  if (state.combo >= 5) {
    ctx.strokeStyle = hexToRgba(stage.accentColor, Math.min(0.45, state.combo * 0.022));
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(w * 0.06, groundY + 1);
    ctx.lineTo(w * 0.94, groundY + 1);
    ctx.stroke();
  }

  const charHeightBase = Math.max(122, Math.min(265, h * 0.56));
  const unit = Math.max(0.76, Math.min(1.42, Math.min(w / 900, h / 380)));
  const heroSprite = getCachedSprite(HERO_SPRITE_URL);

  // 2. Hero afterimages using the painted ronin sprite silhouette
  for (const ghost of state.afterimages) {
    ctx.save();
    ctx.globalAlpha = ghost.alpha * 0.42;
    if (heroSprite) {
      drawSpriteEntity(ctx, heroSprite, HERO_SPRITE_URL, ghost.x, groundY, charHeightBase * 1.02, {
        flipX: false,
        lean: ghost.lean,
        rotation: 0,
        squashX: 1,
        squashY: 1,
        flash: 0,
        tint: ghost.color,
        tintAlpha: 0.78,
      });
    }
    ctx.restore();
  }

  // 3. Enemy fighters (Soldiers & Towering Bosses)
  for (const enemy of state.enemies) {
    if (enemy.state === 'dead') continue;
    drawEnemy(ctx, enemy, groundY, charHeightBase, unit, time);
  }

  // 4. Hero Swordsman (PC-game painted Ronin)
  drawHero(ctx, heroSprite, state, groundY, charHeightBase, unit);

  // 5. Crisp quick-slash ribbons from every single typed keystroke
  drawQuickSlashes(ctx, state.quickSlashes, unit);

  // 6. Active signature sword move VFX (22 distinct cinematic patterns powering 120 moves)
  for (const vfx of state.vfxList) {
    drawMoveVfx(ctx, vfx, unit, w, h);
  }

  // 6b. Enemy fighting-game slash / slam / wave VFX
  for (const evfx of state.enemyAttackVfx) {
    drawEnemyAttackVfx(ctx, evfx, unit);
  }

  // 7. Combat sparks, petals, rings
  drawParticles(ctx, state.particles);

  // 8. Floating damage & parry numbers
  drawFloatingTexts(ctx, state.floatingTexts);

  ctx.restore();
}

function drawSpeedLines(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  intensity: number,
  color: string
): void {
  ctx.save();
  ctx.globalAlpha = Math.min(0.35, intensity * 0.35);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  const count = 18;
  for (let i = 0; i < count; i++) {
    const y = ((i * 53 + time * 120) % h);
    const len = 90 + ((i * 41) % 140);
    const x = ((i * 197 + time * 1800) % (w + len)) - len;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawQuickSlashes(
  ctx: CanvasRenderingContext2D,
  ribbons: QuickSlashRibbon[],
  unit: number
): void {
  for (const r of ribbons) {
    const p = r.life / r.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, p * 0.96);
    ctx.translate(r.x, r.y);
    ctx.rotate(r.angle);
    ctx.shadowColor = r.color;
    ctx.shadowBlur = 12;

    if (r.kind === 'arc') {
      drawBrushArc(ctx, -18 * unit, 0, (48 + (1 - p) * 28) * unit, -1.25, 1.05, (18 * p + 2) * unit, r.color);
    } else if (r.kind === 'cross') {
      const half = r.length * 0.46 * unit;
      const thick = (6 * p + 1.2) * unit;
      drawDiagonalBlade(ctx, 0, 0, -0.45, half, thick, r.color);
      drawDiagonalBlade(ctx, 0, 0, 0.45, half, thick, '#ffffff');
    } else if (r.kind === 'thrust') {
      const half = r.length * 0.62 * unit;
      const thick = (5.2 * p + 1) * unit;
      drawDiagonalBlade(ctx, 0, 0, 0, half, thick, r.color);
      drawHitFlare(ctx, half * 0.72, 0, (24 * p + 6) * unit, r.color, p);
    } else {
      const half = r.length * 0.52 * unit;
      const thick = (7.2 * p + 1.2) * unit;
      drawDiagonalBlade(ctx, 0, 0, 0, half, thick, r.color);
    }

    ctx.restore();
  }
}

function drawEnemyAttackVfx(
  ctx: CanvasRenderingContext2D,
  vfx: EnemyAttackVfx,
  unit: number
): void {
  const t = Math.min(1, vfx.elapsed / vfx.duration);
  const fade = 1 - t * t;
  ctx.save();
  ctx.globalAlpha = Math.max(0, fade);
  ctx.shadowColor = vfx.color;
  ctx.shadowBlur = 16;

  if (vfx.style === 'leap_slam') {
    drawBrushArc(ctx, vfx.x + 28 * unit, vfx.y + 16 * unit, (88 + t * 44) * unit, Math.PI * 0.75, Math.PI * 1.9, (30 - t * 20) * unit, vfx.color);
    ctx.strokeStyle = vfx.accent;
    ctx.lineWidth = (9 - t * 7) * unit;
    ctx.beginPath();
    ctx.ellipse(vfx.x, vfx.y + 52 * unit, (36 + t * 140) * unit, 18 * unit, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (vfx.style === 'spin_slash') {
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = i % 2 === 0 ? vfx.color : vfx.accent;
      ctx.lineWidth = (9 - t * 6) * unit;
      ctx.beginPath();
      ctx.ellipse(vfx.x, vfx.y, (38 + i * 24 + t * 55) * unit, (16 + i * 8) * unit, t * 8 + i, 0, Math.PI * 1.45);
      ctx.stroke();
    }
  } else if (vfx.style === 'wave') {
    const wx = vfx.x - t * 85 * unit;
    drawBrushArc(ctx, wx, vfx.y, 70 * unit, Math.PI - 1.05, Math.PI + 1.05, (26 - t * 16) * unit, vfx.color);
  } else {
    drawDiagonalBlade(ctx, vfx.x, vfx.y, vfx.angle, (92 + t * 46) * unit, (18 - t * 12) * unit, vfx.color);
    drawHitFlare(ctx, vfx.x - 16 * unit, vfx.y, 44 * unit * (1 - t * 0.5), vfx.accent, fade);
  }

  ctx.restore();
}

function drawBrushArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  startAng: number,
  endAng: number,
  thickness: number,
  color: string,
  coreWhite = true
): void {
  const steps = 18;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const a = startAng + (endAng - startAng) * f;
    const taper = Math.sin(f * Math.PI);
    const r = radius + taper * thickness * 0.5;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  for (let i = steps; i >= 0; i--) {
    const f = i / steps;
    const a = startAng + (endAng - startAng) * f;
    const taper = Math.sin(f * Math.PI);
    const r = radius - taper * thickness * 0.5;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();

  if (coreWhite) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.5, thickness * 0.16);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAng + (endAng - startAng) * 0.15, endAng - (endAng - startAng) * 0.15);
    ctx.stroke();
  }
}

function drawHitFlare(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  alpha: number
): void {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.lineTo(0, -size * 0.18);
  ctx.lineTo(size, 0);
  ctx.lineTo(0, size * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.8);
  ctx.lineTo(size * 0.16, 0);
  ctx.lineTo(0, size * 0.8);
  ctx.lineTo(-size * 0.16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAmbient(
  ctx: CanvasRenderingContext2D,
  pool: ArenaAmbient[],
  stage: StageConfig,
  time: number
): void {
  for (const p of pool) {
    ctx.save();
    if (stage.weather === 'rain') {
      ctx.strokeStyle = `rgba(186, 230, 253, ${p.alpha * 0.45})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - 6, p.y + p.size);
      ctx.stroke();
    } else if (stage.weather === 'mist') {
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
      grad.addColorStop(0, `rgba(203, 213, 225, ${p.alpha})`);
      grad.addColorStop(1, 'rgba(203, 213, 225, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage.weather === 'embers') {
      ctx.fillStyle = `rgba(251, 146, 60, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.translate(p.x, p.y);
      ctx.rotate(time * 1.4 + p.phase);
      ctx.fillStyle = `rgba(253, 164, 175, ${p.alpha * 0.8})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawSpriteEntity(
  ctx: CanvasRenderingContext2D,
  sprite: ProcessedSprite,
  spriteUrl: string,
  x: number,
  groundY: number,
  targetHeight: number,
  opts: {
    flipX: boolean;
    lean: number;
    rotation: number;
    squashX: number;
    squashY: number;
    flash: number;
    tint?: string;
    tintAlpha?: number;
    glowColor?: string;
    glowBlur?: number;
  }
): void {
  const aspect = sprite.width / Math.max(1, sprite.height);
  const drawH = targetHeight;
  const drawW = drawH * aspect;

  ctx.save();
  ctx.translate(x, groundY);
  if (opts.rotation !== 0) {
    ctx.translate(0, -drawH * 0.48);
    ctx.rotate(opts.rotation);
    ctx.translate(0, drawH * 0.48);
  }
  ctx.rotate(opts.lean);
  ctx.scale(opts.flipX ? -opts.squashX : opts.squashX, opts.squashY);

  if (opts.glowColor && opts.glowBlur) {
    ctx.shadowColor = opts.glowColor;
    ctx.shadowBlur = opts.glowBlur;
  }

  ctx.drawImage(sprite.canvas, -drawW * 0.5, -drawH, drawW, drawH);
  ctx.shadowBlur = 0;

  if (opts.tint && opts.tintAlpha && opts.tintAlpha > 0.01) {
    const tinted = getTintedSprite(sprite, spriteUrl, opts.tint);
    ctx.save();
    ctx.globalAlpha = opts.tintAlpha;
    ctx.drawImage(tinted, -drawW * 0.5, -drawH, drawW, drawH);
    ctx.restore();
  }

  if (opts.flash > 0.05) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.88, opts.flash);
    ctx.drawImage(sprite.flashCanvas, -drawW * 0.5, -drawH, drawW, drawH);
    ctx.restore();
  }

  ctx.restore();
}

function drawHero(
  ctx: CanvasRenderingContext2D,
  heroSprite: ProcessedSprite | undefined,
  state: RenderState,
  groundY: number,
  charHeightBase: number,
  unit: number
): void {
  const px = state.playerX;
  const py = groundY - state.playerYOffset;
  const breath = Math.sin(state.time * 4.2);
  const squashY = 1 + breath * 0.022;
  const squashX = 1 - breath * 0.014;
  const attackGlow = state.playerPose !== 'idle' && state.playerLean !== 0;

  const airFactor = Math.max(0.45, 1 - state.playerYOffset / 240);
  ctx.fillStyle = `rgba(0, 0, 0, ${0.52 * airFactor})`;
  ctx.beginPath();
  ctx.ellipse(px, groundY + 4 * unit, 68 * unit * airFactor, 12 * unit * airFactor, 0, 0, Math.PI * 2);
  ctx.fill();

  if (state.combo >= 8) {
    ctx.strokeStyle = hexToRgba(state.playerActiveColor, 0.42);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(px, groundY + 2 * unit, 76 * unit, 14 * unit, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (heroSprite) {
    drawSpriteEntity(ctx, heroSprite, HERO_SPRITE_URL, px, py, charHeightBase * 1.05, {
      flipX: false,
      lean: state.playerLean * 0.55,
      rotation: state.playerRotation,
      squashX,
      squashY,
      flash: state.playerHurtFlash,
      glowColor: attackGlow ? state.playerActiveColor : undefined,
      glowBlur: attackGlow ? 20 : 0,
    });
  } else {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px - 22, py - charHeightBase * 0.78, 44, charHeightBase * 0.78);
  }
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  enemy: ActiveEnemy,
  groundY: number,
  charHeightBase: number,
  unit: number,
  time: number
): void {
  const {archetype} = enemy;
  const spriteCfg = ENEMY_SPRITE_MAP[archetype.id];
  const sprite = getCachedSprite(spriteCfg.url);
  const isBoss = archetype.kind === 'boss';
  const isTelegraph = enemy.state === 'telegraph';
  const isAttack = enemy.state === 'attack';

  const targetHeight =
    charHeightBase * (isBoss ? 1.24 : 0.98) * (spriteCfg.scaleBoost ?? 1);
  const breath = Math.sin(time * (isBoss ? 2.6 : 4.0) + enemy.uid);
  const shakeX = enemy.hurtFlash > 0.05 ? Math.sin(time * 95) * 8 * unit : 0;
  const x = enemy.x + enemy.knockbackX + shakeX;
  const y = groundY - enemy.yOffset;
  const airScale = Math.max(0.45, 1 - enemy.yOffset / 240);

  ctx.fillStyle = `rgba(0, 0, 0, ${0.54 * airScale})`;
  ctx.beginPath();
  ctx.ellipse(x, groundY + 4 * unit, (isBoss ? 92 : 62) * unit * airScale, 13 * unit * airScale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isBoss) {
    ctx.strokeStyle = hexToRgba(archetype.accentColor, isTelegraph ? 0.85 : 0.3);
    ctx.lineWidth = isTelegraph ? 3 : 1.6;
    ctx.beginPath();
    ctx.ellipse(
      x,
      groundY + 2 * unit,
      (isTelegraph ? 108 : 96) * unit,
      16 * unit,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  if (isTelegraph) {
    const pulse = 0.5 + Math.sin(time * 24) * 0.5;
    ctx.strokeStyle = `rgba(245, 158, 11, ${0.45 + pulse * 0.5})`;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(x, groundY + 2 * unit, (72 + pulse * 28) * unit, 14 * unit, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const lean = isAttack ? -0.28 : isTelegraph ? 0.16 : enemy.hurtFlash > 0.08 ? 0.2 : 0;

  if (sprite) {
    drawSpriteEntity(ctx, sprite, spriteCfg.url, x, y, targetHeight, {
      flipX: spriteCfg.flipX,
      lean,
      rotation: 0,
      squashX: 1 - breath * 0.015,
      squashY: 1 + breath * 0.025,
      flash: enemy.hurtFlash,
      tint: spriteCfg.tint,
      tintAlpha: spriteCfg.tintAlpha,
      glowColor: isTelegraph ? '#f59e0b' : isAttack ? '#f43f5e' : isBoss ? archetype.accentColor : undefined,
      glowBlur: isTelegraph ? 22 : isAttack ? 20 : isBoss ? 12 : 0,
    });
  } else {
    ctx.fillStyle = archetype.primaryColor;
    ctx.fillRect(x - 28, y - targetHeight * 0.8, 56, targetHeight * 0.8);
  }

  if (isTelegraph) {
    ctx.fillStyle = '#09090b';
    ctx.font = `700 ${Math.round(13 * unit)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('! COUNTER', x + 1, y - targetHeight - 10 * unit + 1);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('! COUNTER', x, y - targetHeight - 10 * unit);
  }
}

function drawMoveVfx(
  ctx: CanvasRenderingContext2D,
  vfx: ActiveVfx,
  unit: number,
  w: number,
  h: number
): void {
  const t = Math.min(1, vfx.elapsed / vfx.duration);
  const fade = 1 - t * t;
  const hitFlash = Math.max(0, 1 - t * 2.6);
  const {move, x, targetX, targetY} = vfx;
  const c1 = move.color;
  const c2 = move.secondaryColor;

  ctx.save();
  ctx.globalAlpha = Math.max(0, fade);
  ctx.lineCap = 'round';
  ctx.shadowColor = c2;
  ctx.shadowBlur = 18;

  // Impact star-flare at exact strike point on entry frames
  drawHitFlare(ctx, targetX, targetY, (64 + move.tier * 10) * unit, c1, hitFlash * 0.9);

  switch (move.pattern) {
    case 'slash_arc': {
      const r = (92 + t * 58) * unit;
      drawBrushArc(ctx, targetX - 24 * unit, targetY, r, -1.45, 0.98, (32 - t * 22) * unit, c2);
      drawBrushArc(ctx, targetX - 18 * unit, targetY, r * 0.86, -1.2, 0.82, (16 - t * 10) * unit, c1);
      break;
    }

    case 'double_cross': {
      const len = (100 + t * 80) * unit;
      const th = (20 - t * 14) * unit;
      drawDiagonalBlade(ctx, targetX, targetY, -0.58, len, th, c2);
      drawDiagonalBlade(ctx, targetX, targetY, 0.58, len, th, c1);
      break;
    }

    case 'triple_flurry': {
      for (let i = 0; i < 6; i++) {
        const delay = i * 0.08;
        if (t < delay) continue;
        const lt = Math.min(1, (t - delay) / 0.55);
        const ang = -0.8 + i * 0.34 + vfx.seed * 0.25;
        const ox = ((i % 3) - 1) * 26 * unit;
        const oy = (i % 2 === 0 ? -1 : 1) * 28 * unit;
        drawDiagonalBlade(
          ctx,
          targetX + ox,
          targetY + oy,
          ang,
          (95 + lt * 55) * unit,
          (14 - lt * 10) * unit,
          i % 2 === 0 ? c1 : c2
        );
      }
      break;
    }

    case 'rising_upper': {
      const rise = t * 145 * unit;
      drawBrushArc(
        ctx,
        targetX - 14 * unit,
        targetY - rise * 0.25,
        (96 + t * 35) * unit,
        0.55,
        -1.95,
        (30 - t * 20) * unit,
        c2
      );
      drawBrushArc(
        ctx,
        targetX - 10 * unit,
        targetY - rise * 0.32,
        (78 + t * 28) * unit,
        0.4,
        -1.85,
        (16 - t * 10) * unit,
        c1
      );
      break;
    }

    case 'overhead_cleave': {
      const r = (126 + t * 28) * unit;
      drawBrushArc(
        ctx,
        targetX - 28 * unit,
        targetY + 32 * unit,
        r,
        -Math.PI * 0.9,
        -0.05 + t * 0.35,
        (36 - t * 24) * unit,
        c2
      );
      // Ground shock ring
      ctx.strokeStyle = c1;
      ctx.lineWidth = (8 - t * 6) * unit;
      ctx.beginPath();
      ctx.ellipse(targetX, targetY + 56 * unit, (45 + t * 165) * unit, 18 * unit, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'spinning_vortex': {
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
        ctx.lineWidth = (10 - t * 6.5) * unit;
        ctx.beginPath();
        ctx.ellipse(
          targetX,
          targetY,
          (42 + i * 28 + t * 70) * unit,
          (18 + i * 10) * unit,
          t * 6.5 + i * 0.8,
          0,
          Math.PI * 1.45
        );
        ctx.stroke();
      }
      break;
    }

    case 'blink_thrust': {
      const startX = Math.min(x, targetX - 220 * unit);
      drawDiagonalBlade(
        ctx,
        (startX + targetX + 100 * unit) * 0.5,
        targetY,
        0,
        (targetX + 120 * unit - startX) * 0.55,
        (22 - t * 16) * unit,
        c2
      );
      // Sonic pressure rings along thrust line
      for (let r = 0; r < 3; r++) {
        const rx = startX + ((targetX - startX) * (r + 1)) / 3.4;
        ctx.strokeStyle = c1;
        ctx.lineWidth = (5 - t * 3.5) * unit;
        ctx.beginPath();
        ctx.ellipse(rx, targetY, 10 * unit, (28 + r * 10 + t * 34) * unit, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'wave_projectile': {
      const wx = x + (targetX + 110 * unit - x) * Math.min(1, t * 1.35);
      drawBrushArc(ctx, wx - 36 * unit, targetY, 76 * unit, -1.15, 1.15, (28 - t * 16) * unit, c2);
      drawBrushArc(ctx, wx - 22 * unit, targetY, 62 * unit, -0.98, 0.98, (15 - t * 8) * unit, c1);
      break;
    }

    case 'lightning_strike':
    case 'chain_lightning': {
      const bolts = move.pattern === 'chain_lightning' ? 3 : 1;
      for (let b = 0; b < bolts; b++) {
        const bx = targetX + (b - (bolts - 1) * 0.5) * 44 * unit;
        ctx.strokeStyle = b === 0 ? c1 : c2;
        ctx.lineWidth = (12 - t * 9) * unit;
        ctx.beginPath();
        ctx.moveTo(bx + (vfx.seed - 0.5) * 40, 0);
        for (let i = 1; i <= 8; i++) {
          const ly = (targetY + 56 * unit) * (i / 8);
          const lx = bx + Math.sin(i * 4.7 + vfx.seed * 12 + b * 2.1 + t * 20) * 34 * unit;
          ctx.lineTo(lx, ly);
        }
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3 * unit;
        ctx.stroke();
      }
      break;
    }

    case 'meteor_drop': {
      const mx = targetX - (1 - t) * 200 * unit;
      const my = targetY - (1 - t) * 300 * unit;
      const grad = ctx.createRadialGradient(mx, my, 4, mx, my, 74 * unit);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, c1);
      grad.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(mx, my, 74 * unit, 0, Math.PI * 2);
      ctx.fill();
      if (t > 0.5) {
        ctx.strokeStyle = c2;
        ctx.lineWidth = (12 - (t - 0.5) * 18) * unit;
        ctx.beginPath();
        ctx.ellipse(targetX, targetY + 54 * unit, (t - 0.35) * 250 * unit, 26 * unit, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'petal_storm': {
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 + t * 5.4;
        const rad = (24 + t * 150) * unit;
        const px = targetX + Math.cos(ang) * rad;
        const py = targetY + Math.sin(ang) * rad * 0.55;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang + 1.2);
        ctx.fillStyle = i % 2 === 0 ? c1 : c2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 14 * unit, 5.5 * unit, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawBrushArc(ctx, targetX, targetY, (66 + t * 52) * unit, -1.5, 2.2, (16 - t * 11) * unit, c2);
      break;
    }

    case 'dragon_sweep':
    case 'twin_dragon': {
      const count = move.pattern === 'twin_dragon' ? 2 : 1;
      for (let d = 0; d < count; d++) {
        const sign = d === 0 ? 1 : -1;
        ctx.strokeStyle = d === 0 ? c2 : c1;
        ctx.lineWidth = (24 - t * 15) * unit;
        ctx.beginPath();
        ctx.moveTo(x - 20 * unit, targetY + 25 * unit * sign);
        ctx.bezierCurveTo(
          x + 110 * unit,
          targetY - 140 * unit * sign,
          targetX - 80 * unit,
          targetY + 100 * unit * sign,
          targetX + 125 * unit,
          targetY - 40 * unit * sign
        );
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4 * unit;
        ctx.stroke();
      }
      break;
    }

    case 'ground_shatter': {
      for (let i = -4; i <= 4; i++) {
        const gx = targetX + i * 28 * unit;
        const hSpike = (1 - t) * (108 - Math.abs(i) * 16) * unit;
        ctx.fillStyle = i % 2 === 0 ? c2 : c1;
        ctx.beginPath();
        ctx.moveTo(gx - 13 * unit, targetY + 56 * unit);
        ctx.lineTo(gx, targetY + 56 * unit - hSpike);
        ctx.lineTo(gx + 13 * unit, targetY + 56 * unit);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'crescent_moon': {
      drawBrushArc(ctx, targetX, targetY - 8 * unit, (88 + t * 44) * unit, -1.1, 2.05, (38 - t * 22) * unit, c1);
      break;
    }

    case 'mirror_clone': {
      drawBrushArc(ctx, targetX - (38 + t * 34) * unit, targetY, 72 * unit, -1.25, 1.25, (20 - t * 12) * unit, c1);
      drawBrushArc(ctx, targetX + (38 + t * 34) * unit, targetY, 72 * unit, 1.85, 4.35, (20 - t * 12) * unit, c2);
      break;
    }

    case 'spiral_lance': {
      const startX = x + 15 * unit;
      ctx.strokeStyle = c2;
      ctx.lineWidth = (12 - t * 8) * unit;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const f = i / 24;
        const lx = startX + (targetX + 95 * unit - startX) * f;
        const ly = targetY + Math.sin(f * Math.PI * 6 - t * 18) * 32 * unit * (1 - f * 0.35);
        if (i === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3 * unit;
      ctx.stroke();
      break;
    }

    case 'ink_ring': {
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = (30 - t * 20) * unit;
      ctx.beginPath();
      ctx.arc(targetX, targetY, (36 + t * 150) * unit, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = c1;
      ctx.lineWidth = (6 - t * 3.5) * unit;
      ctx.beginPath();
      ctx.arc(targetX, targetY, (36 + t * 150) * unit, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'dimension_cut': {
      // Judgment Cut: 7 converging razor-sharp screen slices
      for (let i = 0; i < 7; i++) {
        const ang = -1.2 + i * 0.42 + vfx.seed * 0.8;
        const span = Math.max(w, h) * 0.65;
        drawDiagonalBlade(
          ctx,
          targetX + Math.cos(ang * 2) * 18 * unit,
          targetY + Math.sin(ang * 2) * 18 * unit,
          ang,
          span * (0.4 + t * 0.35),
          (11 - t * 9) * unit,
          i % 2 === 0 ? c1 : c2
        );
      }
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = (4 - t * 3) * unit;
      ctx.beginPath();
      ctx.arc(targetX, targetY, (34 + t * 135) * unit, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'blade_rain': {
      // Barrage of 9 glowing spirit swords slamming diagonally into the enemy
      for (let i = 0; i < 9; i++) {
        const offsetX = (i - 4) * 26 * unit;
        const delay = (i % 4) * 0.08;
        const lt = Math.max(0, Math.min(1, (t - delay) / 0.45));
        const sx = targetX + offsetX - (1 - lt) * 120 * unit;
        const sy = targetY + 40 * unit - (1 - lt) * 260 * unit;
        drawDiagonalBlade(ctx, sx, sy, 1.12, 46 * unit, 8 * unit, i % 2 === 0 ? c1 : c2);
      }
      break;
    }

    case 'eclipse_nova': {
      const r = (52 + t * 200) * unit;
      const grad = ctx.createRadialGradient(targetX, targetY, r * 0.18, targetX, targetY, r);
      grad.addColorStop(0, '#09090b');
      grad.addColorStop(0.55, hexToRgba(c2, 0.88));
      grad.addColorStop(0.8, hexToRgba(c1, 0.92));
      grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(targetX, targetY, r, 0, Math.PI * 2);
      ctx.fill();

      drawDiagonalBlade(ctx, targetX, targetY, -0.28, r * 1.35, (18 - t * 14) * unit, '#ffffff');
      drawDiagonalBlade(ctx, targetX, targetY, 0.28, r * 1.1, (12 - t * 9) * unit, c1);
      break;
    }
  }

  ctx.restore();
}

function drawDiagonalBlade(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  angle: number,
  halfLen: number,
  thickness: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-halfLen, 0);
  ctx.quadraticCurveTo(0, -thickness, halfLen, 0);
  ctx.quadraticCurveTo(0, thickness, -halfLen, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-halfLen * 0.7, 0);
  ctx.quadraticCurveTo(0, -thickness * 0.34, halfLen * 0.7, 0);
  ctx.quadraticCurveTo(0, thickness * 0.34, -halfLen * 0.7, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (const p of particles) {
    const a = Math.max(0, (p.life / p.maxLife) * p.alpha);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    if (p.shape === 'ring') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (1 + (1 - p.life / p.maxLife) * 2.4), 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.shape === 'spark') {
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 1.8, -p.size * 0.35, p.size * 3.6, p.size * 0.7);
    } else if (p.shape === 'petal') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.25, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === 'dust') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (1 + (1 - p.life / p.maxLife) * 1.6), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawFloatingTexts(ctx: CanvasRenderingContext2D, texts: FloatingText[]): void {
  for (const ft of texts) {
    const a = Math.min(1, (ft.life / ft.maxLife) * 1.4);
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    ctx.font = `700 ${Math.round(19 * ft.scale)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#09090b';
    ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(245, 158, 11, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
