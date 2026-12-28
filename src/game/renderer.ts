import {
  ActiveEnemy,
  ActiveVfx,
  Afterimage,
  ArenaAmbient,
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
  particles: Particle[];
  floatingTexts: FloatingText[];
  afterimages: Afterimage[];
  ambient: ArenaAmbient[];
  shakeX: number;
  shakeY: number;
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
    ctx.drawImage(state.bgImage, offsetX - 10, offsetY - 6, drawW + 20, drawH + 12);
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
    ctx.fillRect(-20, -20, w + 40, h + 40);
  }

  // Subtle floor depth scrim so painted characters pop cleanly against stone
  const floorScrim = ctx.createLinearGradient(0, groundY - h * 0.2, 0, h);
  floorScrim.addColorStop(0, 'rgba(8, 11, 16, 0)');
  floorScrim.addColorStop(0.6, stage.groundTint);
  floorScrim.addColorStop(1, 'rgba(10, 13, 18, 0.82)');
  ctx.fillStyle = floorScrim;
  ctx.fillRect(-20, groundY - h * 0.2, w + 40, h * 0.45);

  if (state.screenFlash > 0.01) {
    ctx.fillStyle = hexToRgba(state.screenFlashColor, state.screenFlash * 0.26);
    ctx.fillRect(-20, -20, w + 40, h + 40);
  }

  drawAmbient(ctx, state.ambient, stage, time);

  if (state.combo >= 5) {
    ctx.strokeStyle = hexToRgba(stage.accentColor, Math.min(0.42, state.combo * 0.022));
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.06, groundY + 1);
    ctx.lineTo(w * 0.94, groundY + 1);
    ctx.stroke();
  }

  // Scale characters generously to look like a real PC action game on landscape screens
  const charHeightBase = Math.max(122, Math.min(265, h * 0.56));
  const unit = Math.max(0.76, Math.min(1.42, Math.min(w / 900, h / 380)));

  const heroSprite = getCachedSprite(HERO_SPRITE_URL);

  // 2. Hero afterimages using the real painted ronin sprite silhouette
  for (const ghost of state.afterimages) {
    ctx.save();
    ctx.globalAlpha = ghost.alpha * 0.38;
    if (heroSprite) {
      drawSpriteEntity(ctx, heroSprite, HERO_SPRITE_URL, ghost.x, groundY, charHeightBase * 1.02, {
        flipX: false,
        lean: ghost.lean,
        rotation: 0,
        squashX: 1,
        squashY: 1,
        flash: 0,
        tint: ghost.color,
        tintAlpha: 0.72,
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

  // 5. Active sword move VFX (18 distinct patterns powering all 108 moves)
  for (const vfx of state.vfxList) {
    drawMoveVfx(ctx, vfx, unit);
  }

  // 6. Combat sparks, petals, rings
  drawParticles(ctx, state.particles);

  // 7. Floating damage & parry numbers
  drawFloatingTexts(ctx, state.floatingTexts);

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

  // True colored silhouette tint overlay for distinct archetype variants
  if (opts.tint && opts.tintAlpha && opts.tintAlpha > 0.01) {
    const tinted = getTintedSprite(sprite, spriteUrl, opts.tint);
    ctx.save();
    ctx.globalAlpha = opts.tintAlpha;
    ctx.drawImage(tinted, -drawW * 0.5, -drawH, drawW, drawH);
    ctx.restore();
  }

  // Crisp white impact flash when struck
  if (opts.flash > 0.05) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.85, opts.flash);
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

  // Ground contact shadow shrinks subtly when airborne
  const airFactor = Math.max(0.45, 1 - state.playerYOffset / 240);
  ctx.fillStyle = `rgba(0, 0, 0, ${0.52 * airFactor})`;
  ctx.beginPath();
  ctx.ellipse(px, groundY + 4 * unit, 68 * unit * airFactor, 12 * unit * airFactor, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle golden sword-aura ring under feet at high combo
  if (state.combo >= 8) {
    ctx.strokeStyle = hexToRgba(state.playerActiveColor, 0.38);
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
      glowBlur: attackGlow ? 18 : 0,
    });
  } else {
    // Minimal silhouette placeholder only for the first milliseconds before image finishes decoding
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
  const shakeX = enemy.hurtFlash > 0.05 ? Math.sin(time * 95) * 7 * unit : 0;
  const x = enemy.x + shakeX;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.54)';
  ctx.beginPath();
  ctx.ellipse(x, groundY + 4 * unit, (isBoss ? 92 : 62) * unit, 13 * unit, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boss menace aura ring on stone floor
  if (isBoss) {
    ctx.strokeStyle = hexToRgba(archetype.accentColor, isTelegraph ? 0.78 : 0.28);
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

  // Non-hue-only telegraph warning ring for incoming strike
  if (isTelegraph) {
    const pulse = 0.5 + Math.sin(time * 24) * 0.5;
    ctx.strokeStyle = `rgba(244, 63, 94, ${0.45 + pulse * 0.5})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(x, groundY + 2 * unit, (72 + pulse * 26) * unit, 14 * unit, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const lean = isAttack ? -0.18 : isTelegraph ? 0.1 : 0;

  if (sprite) {
    drawSpriteEntity(ctx, sprite, spriteCfg.url, x, groundY, targetHeight, {
      flipX: spriteCfg.flipX,
      lean,
      rotation: 0,
      squashX: 1 - breath * 0.015,
      squashY: 1 + breath * 0.025,
      flash: enemy.hurtFlash,
      tint: spriteCfg.tint,
      tintAlpha: spriteCfg.tintAlpha,
      glowColor: isTelegraph ? '#f43f5e' : isBoss ? archetype.accentColor : undefined,
      glowBlur: isTelegraph ? 22 : isBoss ? 10 : 0,
    });
  } else {
    ctx.fillStyle = archetype.primaryColor;
    ctx.fillRect(x - 28, groundY - targetHeight * 0.8, 56, targetHeight * 0.8);
  }

  // Telegraph alert label above enemy head
  if (isTelegraph) {
    ctx.fillStyle = '#09090b';
    ctx.font = `700 ${Math.round(13 * unit)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('! INCOMING', x + 1, groundY - targetHeight - 10 * unit + 1);
    ctx.fillStyle = '#fb7185';
    ctx.fillText('! INCOMING', x, groundY - targetHeight - 10 * unit);
  }
}

function drawMoveVfx(ctx: CanvasRenderingContext2D, vfx: ActiveVfx, unit: number): void {
  const t = Math.min(1, vfx.elapsed / vfx.duration);
  const fade = 1 - t * t;
  const {move, x, targetX, targetY} = vfx;
  const c1 = move.color;
  const c2 = move.secondaryColor;

  ctx.save();
  ctx.globalAlpha = Math.max(0, fade);
  ctx.lineCap = 'round';
  ctx.shadowColor = c2;
  ctx.shadowBlur = 16;

  switch (move.pattern) {
    case 'slash_arc': {
      const r = 82 * unit + t * 52 * unit;
      ctx.strokeStyle = c2;
      ctx.lineWidth = (20 - t * 15) * unit;
      ctx.beginPath();
      ctx.arc(targetX - 18 * unit, targetY, r, -1.35, 0.95);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = (6 - t * 4) * unit;
      ctx.beginPath();
      ctx.arc(targetX - 18 * unit, targetY, r, -1.15, 0.8);
      ctx.stroke();
      break;
    }

    case 'double_cross': {
      const len = (88 + t * 70) * unit;
      ctx.strokeStyle = c1;
      ctx.lineWidth = (13 - t * 10) * unit;
      ctx.beginPath();
      ctx.moveTo(targetX - len, targetY - len * 0.65);
      ctx.lineTo(targetX + len, targetY + len * 0.65);
      ctx.stroke();
      ctx.strokeStyle = c2;
      ctx.beginPath();
      ctx.moveTo(targetX - len, targetY + len * 0.65);
      ctx.lineTo(targetX + len, targetY - len * 0.65);
      ctx.stroke();
      break;
    }

    case 'triple_flurry': {
      for (let i = 0; i < 4; i++) {
        const ang = -0.7 + i * 0.45 + vfx.seed * 0.2;
        const ox = (i - 1.5) * 18 * unit;
        const oy = (i % 2 === 0 ? -1 : 1) * 24 * unit;
        ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
        ctx.lineWidth = (10 - t * 7) * unit;
        ctx.beginPath();
        ctx.moveTo(
          targetX + ox - Math.cos(ang) * 95 * unit,
          targetY + oy - Math.sin(ang) * 65 * unit
        );
        ctx.lineTo(
          targetX + ox + Math.cos(ang) * 112 * unit,
          targetY + oy + Math.sin(ang) * 65 * unit
        );
        ctx.stroke();
      }
      break;
    }

    case 'rising_upper': {
      const rise = t * 130 * unit;
      ctx.strokeStyle = c2;
      ctx.lineWidth = (20 - t * 14) * unit;
      ctx.beginPath();
      ctx.moveTo(targetX - 36 * unit, targetY + 56 * unit);
      ctx.quadraticCurveTo(
        targetX + 52 * unit,
        targetY - rise * 0.5,
        targetX + 12 * unit,
        targetY - 64 * unit - rise
      );
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4 * unit;
      ctx.stroke();
      break;
    }

    case 'overhead_cleave': {
      const r = 122 * unit;
      ctx.strokeStyle = c2;
      ctx.lineWidth = (26 - t * 19) * unit;
      ctx.beginPath();
      ctx.arc(targetX - 24 * unit, targetY + 28 * unit, r, -Math.PI * 0.85, -0.1 + t * 0.45);
      ctx.stroke();
      break;
    }

    case 'spinning_vortex': {
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 0 ? c1 : c2;
        ctx.lineWidth = (9 - t * 5.5) * unit;
        ctx.beginPath();
        ctx.ellipse(
          targetX,
          targetY,
          (48 + i * 28 + t * 62) * unit,
          (22 + i * 10) * unit,
          t * 5 + i,
          0,
          Math.PI * 1.45
        );
        ctx.stroke();
      }
      break;
    }

    case 'blink_thrust': {
      const startX = Math.min(x, targetX - 190 * unit);
      ctx.strokeStyle = c2;
      ctx.lineWidth = (18 - t * 14) * unit;
      ctx.beginPath();
      ctx.moveTo(startX, targetY);
      ctx.lineTo(targetX + 100 * unit, targetY);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = (5 - t * 3.5) * unit;
      ctx.stroke();
      break;
    }

    case 'wave_projectile': {
      const wx = x + (targetX + 90 * unit - x) * Math.min(1, t * 1.4);
      ctx.strokeStyle = c1;
      ctx.lineWidth = (20 - t * 13) * unit;
      ctx.beginPath();
      ctx.arc(wx - 28 * unit, targetY, 68 * unit, -1.05, 1.05);
      ctx.stroke();
      ctx.strokeStyle = c2;
      ctx.lineWidth = 6 * unit;
      ctx.beginPath();
      ctx.arc(wx - 16 * unit, targetY, 56 * unit, -0.95, 0.95);
      ctx.stroke();
      break;
    }

    case 'lightning_strike': {
      ctx.strokeStyle = c1;
      ctx.lineWidth = (12 - t * 8.5) * unit;
      ctx.beginPath();
      ctx.moveTo(targetX + (vfx.seed - 0.5) * 30, 0);
      for (let i = 1; i <= 7; i++) {
        const ly = (targetY + 52 * unit) * (i / 7);
        const lx = targetX + Math.sin(i * 4.3 + vfx.seed * 12) * 34 * unit;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3 * unit;
      ctx.stroke();
      break;
    }

    case 'meteor_drop': {
      const mx = targetX - (1 - t) * 190 * unit;
      const my = targetY - (1 - t) * 290 * unit;
      const grad = ctx.createRadialGradient(mx, my, 4, mx, my, 68 * unit);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, c1);
      grad.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(mx, my, 68 * unit, 0, Math.PI * 2);
      ctx.fill();
      if (t > 0.55) {
        ctx.strokeStyle = c2;
        ctx.lineWidth = (10 - (t - 0.55) * 16) * unit;
        ctx.beginPath();
        ctx.ellipse(targetX, targetY + 48 * unit, (t - 0.4) * 230 * unit, 24 * unit, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'petal_storm': {
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + t * 4.8;
        const rad = (26 + t * 135) * unit;
        const px = targetX + Math.cos(ang) * rad;
        const py = targetY + Math.sin(ang) * rad * 0.58;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang + 1.2);
        ctx.fillStyle = i % 2 === 0 ? c1 : c2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 12 * unit, 5 * unit, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'dragon_sweep': {
      ctx.strokeStyle = c2;
      ctx.lineWidth = (24 - t * 15) * unit;
      ctx.beginPath();
      ctx.moveTo(x - 20 * unit, targetY + 25 * unit);
      ctx.bezierCurveTo(
        x + 95 * unit,
        targetY - 125 * unit,
        targetX - 75 * unit,
        targetY + 85 * unit,
        targetX + 115 * unit,
        targetY - 40 * unit
      );
      ctx.stroke();
      ctx.strokeStyle = c1;
      ctx.lineWidth = 7 * unit;
      ctx.stroke();
      break;
    }

    case 'ground_shatter': {
      for (let i = -3; i <= 3; i++) {
        const gx = targetX + i * 32 * unit;
        const hSpike = (1 - t) * (95 - Math.abs(i) * 18) * unit;
        ctx.fillStyle = i % 2 === 0 ? c2 : c1;
        ctx.beginPath();
        ctx.moveTo(gx - 12 * unit, targetY + 54 * unit);
        ctx.lineTo(gx, targetY + 54 * unit - hSpike);
        ctx.lineTo(gx + 12 * unit, targetY + 54 * unit);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'crescent_moon': {
      const r = 88 * unit + t * 30 * unit;
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(targetX, targetY - 10 * unit, r, -0.7, 1.9);
      ctx.arc(targetX - 24 * unit, targetY - 16 * unit, r * 0.85, 1.85, -0.65, true);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'mirror_clone': {
      ctx.strokeStyle = c1;
      ctx.lineWidth = (11 - t * 8) * unit;
      for (let i = 0; i < 2; i++) {
        const offset = (i === 0 ? -1 : 1) * (38 + t * 32) * unit;
        ctx.beginPath();
        ctx.arc(targetX + offset, targetY, 68 * unit, i === 0 ? -1.2 : 1.9, i === 0 ? 1.2 : 4.3);
        ctx.stroke();
      }
      break;
    }

    case 'spiral_lance': {
      const startX = x + 15 * unit;
      ctx.strokeStyle = c1;
      ctx.lineWidth = (10 - t * 6.5) * unit;
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const f = i / 20;
        const lx = startX + (targetX + 85 * unit - startX) * f;
        const ly = targetY + Math.sin(f * Math.PI * 6 - t * 14) * 28 * unit * (1 - f * 0.4);
        if (i === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.stroke();
      break;
    }

    case 'ink_ring': {
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = (28 - t * 20) * unit;
      ctx.beginPath();
      ctx.arc(targetX, targetY, (36 + t * 135) * unit, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = c1;
      ctx.lineWidth = (5 - t * 3) * unit;
      ctx.beginPath();
      ctx.arc(targetX, targetY, (36 + t * 135) * unit, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'eclipse_nova': {
      const r = (48 + t * 185) * unit;
      const grad = ctx.createRadialGradient(targetX, targetY, r * 0.2, targetX, targetY, r);
      grad.addColorStop(0, '#09090b');
      grad.addColorStop(0.55, hexToRgba(c2, 0.85));
      grad.addColorStop(0.8, hexToRgba(c1, 0.9));
      grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(targetX, targetY, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = (10 - t * 8) * unit;
      ctx.beginPath();
      ctx.moveTo(targetX - r * 1.1, targetY - r * 0.4);
      ctx.lineTo(targetX + r * 1.1, targetY + r * 0.4);
      ctx.stroke();
      break;
    }
  }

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
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (1 + (1 - p.life / p.maxLife) * 2.2), 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.shape === 'spark') {
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 1.6, -p.size * 0.35, p.size * 3.2, p.size * 0.7);
    } else if (p.shape === 'petal') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.2, p.size * 0.55, 0, 0, Math.PI * 2);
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
