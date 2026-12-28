import {
  ActiveEnemy,
  ActiveVfx,
  Afterimage,
  ArenaAmbient,
  FloatingText,
  Particle,
  StageConfig,
  SwordMove,
} from './types';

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
  const groundY = h * 0.84;

  ctx.save();
  ctx.translate(state.shakeX, state.shakeY);

  // 1. Background stage art (or graceful painted gradient fallback)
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

  // Subtle floor depth darkening scrim for crisp fighter silhouette contrast
  const floorScrim = ctx.createLinearGradient(0, groundY - h * 0.16, 0, h);
  floorScrim.addColorStop(0, 'rgba(8, 11, 16, 0)');
  floorScrim.addColorStop(0.55, stage.groundTint);
  floorScrim.addColorStop(1, 'rgba(10, 13, 18, 0.85)');
  ctx.fillStyle = floorScrim;
  ctx.fillRect(-20, groundY - h * 0.16, w + 40, h * 0.4);

  // Brief atmospheric screen flash on high-tier finishers
  if (state.screenFlash > 0.01) {
    ctx.fillStyle = hexToRgba(state.screenFlashColor, state.screenFlash * 0.28);
    ctx.fillRect(-20, -20, w + 40, h + 40);
  }

  // Ambient weather layer (behind fighters)
  drawAmbient(ctx, state.ambient, stage, time);

  // Subtle horizon combat line glow when combo is hot
  if (state.combo >= 5) {
    ctx.strokeStyle = hexToRgba(stage.accentColor, Math.min(0.45, state.combo * 0.025));
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, groundY + 1);
    ctx.lineTo(w * 0.92, groundY + 1);
    ctx.stroke();
  }

  // 2. Player afterimages
  for (const ghost of state.afterimages) {
    ctx.save();
    ctx.globalAlpha = ghost.alpha * 0.45;
    drawSwordsman(
      ctx,
      ghost.x,
      groundY,
      Math.min(w, h) * 0.0022,
      time,
      ghost.lean,
      0,
      -0.4,
      0,
      ghost.color,
      true
    );
    ctx.restore();
  }

  // 3. Enemy fighters (Soldiers & Bosses)
  const baseUnit = Math.max(0.72, Math.min(1.38, Math.min(w / 920, h / 410)));
  for (const enemy of state.enemies) {
    if (enemy.state === 'dead') continue;
    drawEnemy(ctx, enemy, groundY, baseUnit, time);
  }

  // 4. Hero Swordsman
  const px = state.playerX;
  const py = groundY - state.playerYOffset;
  drawSwordsman(
    ctx,
    px,
    py,
    baseUnit,
    time,
    state.playerLean,
    state.playerRotation,
    state.playerSwordAngle,
    state.playerHurtFlash,
    state.playerActiveColor,
    false
  );

  // 5. Active sword move VFX (all 18 distinct patterns powering 108 moves)
  for (const vfx of state.vfxList) {
    drawMoveVfx(ctx, vfx, baseUnit);
  }

  // 6. Combat particles (sparks, petals, ink drops, shards, rings)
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

function drawSwordsman(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  unit: number,
  time: number,
  lean: number,
  rotation: number,
  swordAngle: number,
  hurtFlash: number,
  glowColor: string,
  silhouetteOnly: boolean
): void {
  const s = 54 * unit;
  const breath = Math.sin(time * 4.2) * 2.2 * unit;

  // Contact shadow
  if (!silhouetteOnly) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.46)';
    ctx.beginPath();
    ctx.ellipse(x, groundY + 3 * unit, s * 0.72, s * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(x, groundY - s * 1.05);
  ctx.rotate(lean + rotation);

  const ink = silhouetteOnly ? glowColor : hurtFlash > 0.1 ? '#ef4444' : '#0f172a';
  const trim = silhouetteOnly ? glowColor : '#f59e0b';
  const scarf = silhouetteOnly ? glowColor : '#dc2626';

  // Flowing crimson scarf trailing left
  ctx.strokeStyle = scarf;
  ctx.lineWidth = Math.max(3, s * 0.14);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-s * 0.08, -s * 0.48 + breath);
  const wave1 = Math.sin(time * 8) * s * 0.16;
  const wave2 = Math.cos(time * 6.5) * s * 0.22;
  ctx.bezierCurveTo(
    -s * 0.65,
    -s * 0.56 + wave1,
    -s * 1.05,
    -s * 0.25 + wave2,
    -s * 1.48,
    -s * 0.34 - wave1 * 0.6
  );
  ctx.stroke();

  // Legs / Hakama stance
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(-s * 0.18, s * 0.15 + breath * 0.4);
  ctx.lineTo(s * 0.22, s * 0.15 + breath * 0.4);
  ctx.lineTo(s * 0.46, s * 1.04);
  ctx.lineTo(s * 0.12, s * 1.04);
  ctx.lineTo(0, s * 0.52);
  ctx.lineTo(-s * 0.16, s * 1.04);
  ctx.lineTo(-s * 0.48, s * 1.04);
  ctx.closePath();
  ctx.fill();

  // Torso haori coat
  ctx.fillStyle = silhouetteOnly ? glowColor : hurtFlash > 0.1 ? '#b91c1c' : '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-s * 0.24, -s * 0.46 + breath);
  ctx.lineTo(s * 0.24, -s * 0.46 + breath);
  ctx.lineTo(s * 0.32, s * 0.24 + breath * 0.4);
  ctx.lineTo(-s * 0.32, s * 0.24 + breath * 0.4);
  ctx.closePath();
  ctx.fill();

  // Gold sash obi
  if (!silhouetteOnly) {
    ctx.fillStyle = trim;
    ctx.fillRect(-s * 0.28, s * 0.12 + breath * 0.5, s * 0.56, s * 0.1);
  }

  // Head + Conical Ronin Hat (Kasa)
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(0, -s * 0.64 + breath, s * 0.19, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = silhouetteOnly ? glowColor : '#272019';
  ctx.beginPath();
  ctx.moveTo(-s * 0.66, -s * 0.66 + breath);
  ctx.lineTo(0, -s * 1.04 + breath);
  ctx.lineTo(s * 0.68, -s * 0.66 + breath);
  ctx.quadraticCurveTo(0, -s * 0.56 + breath, -s * 0.66, -s * 0.66 + breath);
  ctx.closePath();
  ctx.fill();

  if (!silhouetteOnly) {
    ctx.strokeStyle = 'rgba(245, 224, 179, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-s * 0.64, -s * 0.66 + breath);
    ctx.lineTo(0, -s * 1.03 + breath);
    ctx.lineTo(s * 0.66, -s * 0.66 + breath);
    ctx.stroke();

    // Glowing eye glint under hat brim
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(s * 0.08, -s * 0.62 + breath, s * 0.11, s * 0.032);
  }

  // Katana arm + gleaming curved blade
  ctx.save();
  ctx.translate(s * 0.18, -s * 0.24 + breath);
  ctx.rotate(swordAngle);

  // Hilt
  ctx.strokeStyle = silhouetteOnly ? glowColor : '#3f2e21';
  ctx.lineWidth = Math.max(3, s * 0.09);
  ctx.beginPath();
  ctx.moveTo(-s * 0.24, 0);
  ctx.lineTo(s * 0.08, 0);
  ctx.stroke();

  // Tsuba guard
  ctx.fillStyle = trim;
  ctx.fillRect(s * 0.06, -s * 0.1, s * 0.045, s * 0.2);

  // Curved steel blade with move color rim
  if (!silhouetteOnly) {
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 10;
  }
  ctx.strokeStyle = silhouetteOnly ? glowColor : '#f8fafc';
  ctx.lineWidth = Math.max(2.5, s * 0.075);
  ctx.beginPath();
  ctx.moveTo(s * 0.1, 0);
  ctx.quadraticCurveTo(s * 1.05, -s * 0.06, s * 1.72, -s * 0.24);
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.restore();
  ctx.restore();
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  enemy: ActiveEnemy,
  groundY: number,
  unit: number,
  time: number
): void {
  const {archetype} = enemy;
  const s = 54 * unit * archetype.scale;
  const bob = Math.sin(time * (archetype.kind === 'boss' ? 2.6 : 4.1) + enemy.uid) * 3 * unit;
  const isTelegraph = enemy.state === 'telegraph';
  const isAttack = enemy.state === 'attack';
  const x = enemy.x;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.beginPath();
  ctx.ellipse(x, groundY + 4 * unit, s * 0.8, s * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Telegraph danger ring on floor (non-hue-only cue + icon below)
  if (isTelegraph) {
    const pulse = 0.5 + Math.sin(time * 24) * 0.5;
    ctx.strokeStyle = `rgba(244, 63, 94, ${0.45 + pulse * 0.5})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(x, groundY + 2 * unit, s * (0.95 + pulse * 0.25), s * 0.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(x, groundY - s * 1.02);
  if (enemy.hurtFlash > 0.05) {
    ctx.translate(Math.sin(time * 90) * 6 * unit, 0);
  }
  const lean = isAttack ? -0.28 : isTelegraph ? 0.16 : 0;
  ctx.rotate(lean);

  const bodyColor = enemy.hurtFlash > 0.1 ? '#fef2f2' : archetype.primaryColor;
  const accent = archetype.accentColor;

  // Boss aura back-elements
  if (archetype.kind === 'boss') {
    if (archetype.id === 'crimson_kitsune') {
      // Glowing fox tails fanning behind
      for (let t = 0; t < 5; t++) {
        const ang = -0.3 - t * 0.28 + Math.sin(time * 3 + t) * 0.08;
        ctx.save();
        ctx.translate(s * 0.16, s * 0.1);
        ctx.rotate(ang);
        ctx.fillStyle = t % 2 === 0 ? accent : bodyColor;
        ctx.beginPath();
        ctx.ellipse(s * 0.65, 0, s * 0.68, s * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (archetype.id === 'shadow_wyrm' || archetype.id === 'storm_leviathan') {
      // Coiled aura ring behind serpent boss
      ctx.strokeStyle = hexToRgba(accent, 0.45);
      ctx.lineWidth = s * 0.12;
      ctx.beginPath();
      ctx.arc(s * 0.12, -s * 0.2, s * 0.85, 0.3, Math.PI * 1.45);
      ctx.stroke();
    } else if (archetype.id === 'obsidian_shogun') {
      // Flowing war cape
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.55 + bob);
      ctx.lineTo(s * 0.95, s * 0.95);
      ctx.lineTo(s * 0.22, s * 0.95);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Legs
  ctx.fillStyle = '#0b0f17';
  ctx.fillRect(-s * 0.3, s * 0.28, s * 0.24, s * 0.72);
  ctx.fillRect(s * 0.08, s * 0.28, s * 0.24, s * 0.72);

  // Armored Torso
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.moveTo(-s * 0.44, -s * 0.48 + bob);
  ctx.lineTo(s * 0.44, -s * 0.48 + bob);
  ctx.lineTo(s * 0.34, s * 0.36 + bob * 0.5);
  ctx.lineTo(-s * 0.34, s * 0.36 + bob * 0.5);
  ctx.closePath();
  ctx.fill();

  // Shoulder pauldrons
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.ellipse(-s * 0.42, -s * 0.36 + bob, s * 0.2, s * 0.16, -0.3, 0, Math.PI * 2);
  ctx.ellipse(s * 0.42, -s * 0.36 + bob, s * 0.2, s * 0.16, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Accent chest crest
  ctx.fillStyle = accent;
  ctx.fillRect(-s * 0.14, -s * 0.22 + bob, s * 0.28, s * 0.32);

  // Head + Helmet / Horns
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, -s * 0.68 + bob, s * 0.24, 0, Math.PI * 2);
  ctx.fill();

  if (archetype.kind === 'boss') {
    // Dramatic golden / crimson horns
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-s * 0.12, -s * 0.85 + bob);
    ctx.lineTo(-s * 0.42, -s * 1.32 + bob);
    ctx.lineTo(-s * 0.02, -s * 0.92 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.12, -s * 0.85 + bob);
    ctx.lineTo(s * 0.42, -s * 1.32 + bob);
    ctx.lineTo(s * 0.02, -s * 0.92 + bob);
    ctx.closePath();
    ctx.fill();
  } else {
    // Soldier kabuto crest
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-s * 0.34, -s * 0.72 + bob);
    ctx.lineTo(0, -s * 1.02 + bob);
    ctx.lineTo(s * 0.34, -s * 0.72 + bob);
    ctx.closePath();
    ctx.fill();
  }

  // Glowing menacing eyes
  ctx.fillStyle = isTelegraph ? '#fff' : accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = isTelegraph ? 14 : 6;
  ctx.fillRect(-s * 0.18, -s * 0.7 + bob, s * 0.12, s * 0.05);
  ctx.shadowBlur = 0;

  // Enemy Weapon
  ctx.save();
  ctx.translate(-s * 0.3, -s * 0.16 + bob);
  ctx.rotate(isTelegraph ? 1.15 : isAttack ? -1.45 : 0.25);

  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = Math.max(3, s * 0.08);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-s * 1.25, -s * 0.15);
  ctx.stroke();

  if (archetype.weapon === 'kanabo' || archetype.weapon === 'hammer') {
    ctx.fillStyle = accent;
    ctx.fillRect(-s * 1.4, -s * 0.32, s * 0.42, s * 0.34);
  } else if (archetype.weapon === 'shield') {
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.fillRect(-s * 0.36, -s * 0.45, s * 0.28, s * 0.92);
    ctx.strokeRect(-s * 0.36, -s * 0.45, s * 0.28, s * 0.92);
  } else if (archetype.weapon === 'trident' || archetype.weapon === 'spear') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-s * 1.18, -s * 0.15);
    ctx.lineTo(-s * 1.62, -s * 0.22);
    ctx.stroke();
  } else if (archetype.weapon === 'bow') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-s * 0.3, 0, s * 0.56, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();
  } else {
    ctx.strokeStyle = isTelegraph ? '#fb7185' : '#cbd5e1';
    ctx.lineWidth = Math.max(2.5, s * 0.06);
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, 0);
    ctx.lineTo(-s * 1.32, -s * 0.24);
    ctx.stroke();
  }
  ctx.restore();

  // Telegraph alert badge above head
  if (isTelegraph) {
    ctx.fillStyle = '#f43f5e';
    ctx.font = `700 ${Math.round(13 * unit)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('! INCOMING', 0, -s * 1.42 + bob);
  }

  ctx.restore();
}

function drawMoveVfx(ctx: CanvasRenderingContext2D, vfx: ActiveVfx, unit: number): void {
  const t = Math.min(1, vfx.elapsed / vfx.duration);
  const fade = 1 - t * t;
  const {move, x, y, targetX, targetY} = vfx;
  const c1 = move.color;
  const c2 = move.secondaryColor;

  ctx.save();
  ctx.globalAlpha = Math.max(0, fade);
  ctx.lineCap = 'round';
  ctx.shadowColor = c2;
  ctx.shadowBlur = 14;

  switch (move.pattern) {
    case 'slash_arc': {
      const r = 74 * unit + t * 44 * unit;
      ctx.strokeStyle = c2;
      ctx.lineWidth = (18 - t * 14) * unit;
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
      const len = (80 + t * 65) * unit;
      ctx.strokeStyle = c1;
      ctx.lineWidth = (12 - t * 10) * unit;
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
        ctx.lineWidth = (9 - t * 7) * unit;
        ctx.beginPath();
        ctx.moveTo(targetX + ox - Math.cos(ang) * 90 * unit, targetY + oy - Math.sin(ang) * 60 * unit);
        ctx.lineTo(targetX + ox + Math.cos(ang) * 105 * unit, targetY + oy + Math.sin(ang) * 60 * unit);
        ctx.stroke();
      }
      break;
    }

    case 'rising_upper': {
      const rise = t * 120 * unit;
      ctx.strokeStyle = c2;
      ctx.lineWidth = (18 - t * 12) * unit;
      ctx.beginPath();
      ctx.moveTo(targetX - 36 * unit, targetY + 54 * unit);
      ctx.quadraticCurveTo(targetX + 46 * unit, targetY - rise * 0.5, targetX + 12 * unit, targetY - 60 * unit - rise);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4 * unit;
      ctx.stroke();
      break;
    }

    case 'overhead_cleave': {
      const r = 115 * unit;
      ctx.strokeStyle = c2;
      ctx.lineWidth = (24 - t * 18) * unit;
      ctx.beginPath();
      ctx.arc(targetX - 24 * unit, targetY + 26 * unit, r, -Math.PI * 0.85, -0.1 + t * 0.45);
      ctx.stroke();
      break;
    }

    case 'spinning_vortex': {
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 0 ? c1 : c2;
        ctx.lineWidth = (8 - t * 5) * unit;
        ctx.beginPath();
        ctx.ellipse(
          targetX,
          targetY,
          (42 + i * 28 + t * 55) * unit,
          (20 + i * 10) * unit,
          t * 5 + i,
          0,
          Math.PI * 1.45
        );
        ctx.stroke();
      }
      break;
    }

    case 'blink_thrust': {
      const startX = Math.min(x, targetX - 180 * unit);
      ctx.strokeStyle = c2;
      ctx.lineWidth = (16 - t * 13) * unit;
      ctx.beginPath();
      ctx.moveTo(startX, targetY);
      ctx.lineTo(targetX + 95 * unit, targetY);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = (5 - t * 3.5) * unit;
      ctx.stroke();
      break;
    }

    case 'wave_projectile': {
      const wx = x + (targetX + 80 * unit - x) * Math.min(1, t * 1.4);
      ctx.strokeStyle = c1;
      ctx.lineWidth = (18 - t * 12) * unit;
      ctx.beginPath();
      ctx.arc(wx - 28 * unit, targetY, 64 * unit, -1.05, 1.05);
      ctx.stroke();
      ctx.strokeStyle = c2;
      ctx.lineWidth = 6 * unit;
      ctx.beginPath();
      ctx.arc(wx - 16 * unit, targetY, 54 * unit, -0.95, 0.95);
      ctx.stroke();
      break;
    }

    case 'lightning_strike': {
      ctx.strokeStyle = c1;
      ctx.lineWidth = (11 - t * 8) * unit;
      ctx.beginPath();
      ctx.moveTo(targetX + (vfx.seed - 0.5) * 30, 0);
      for (let i = 1; i <= 7; i++) {
        const ly = (targetY + 46 * unit) * (i / 7);
        const lx = targetX + Math.sin(i * 4.3 + vfx.seed * 12) * 32 * unit;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3 * unit;
      ctx.stroke();
      break;
    }

    case 'meteor_drop': {
      const mx = targetX - (1 - t) * 180 * unit;
      const my = targetY - (1 - t) * 280 * unit;
      const grad = ctx.createRadialGradient(mx, my, 4, mx, my, 64 * unit);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, c1);
      grad.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(mx, my, 64 * unit, 0, Math.PI * 2);
      ctx.fill();
      if (t > 0.55) {
        ctx.strokeStyle = c2;
        ctx.lineWidth = (10 - (t - 0.55) * 16) * unit;
        ctx.beginPath();
        ctx.ellipse(targetX, targetY + 46 * unit, (t - 0.4) * 220 * unit, 24 * unit, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'petal_storm': {
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + t * 4.8;
        const rad = (24 + t * 125) * unit;
        const px = targetX + Math.cos(ang) * rad;
        const py = targetY + Math.sin(ang) * rad * 0.55;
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
      ctx.lineWidth = (22 - t * 14) * unit;
      ctx.beginPath();
      ctx.moveTo(x - 20 * unit, targetY + 25 * unit);
      ctx.bezierCurveTo(
        x + 90 * unit,
        targetY - 120 * unit,
        targetX - 70 * unit,
        targetY + 80 * unit,
        targetX + 110 * unit,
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
        const hSpike = (1 - t) * (90 - Math.abs(i) * 18) * unit;
        ctx.fillStyle = i % 2 === 0 ? c2 : c1;
        ctx.beginPath();
        ctx.moveTo(gx - 12 * unit, targetY + 48 * unit);
        ctx.lineTo(gx, targetY + 48 * unit - hSpike);
        ctx.lineTo(gx + 12 * unit, targetY + 48 * unit);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'crescent_moon': {
      const r = 82 * unit + t * 28 * unit;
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
      ctx.lineWidth = (10 - t * 8) * unit;
      for (let i = 0; i < 2; i++) {
        const offset = (i === 0 ? -1 : 1) * (35 + t * 30) * unit;
        ctx.beginPath();
        ctx.arc(targetX + offset, targetY, 64 * unit, i === 0 ? -1.2 : 1.9, i === 0 ? 1.2 : 4.3);
        ctx.stroke();
      }
      break;
    }

    case 'spiral_lance': {
      const startX = x + 15 * unit;
      ctx.strokeStyle = c1;
      ctx.lineWidth = (9 - t * 6) * unit;
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const f = i / 20;
        const lx = startX + (targetX + 80 * unit - startX) * f;
        const ly = targetY + Math.sin(f * Math.PI * 6 - t * 14) * 26 * unit * (1 - f * 0.4);
        if (i === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.stroke();
      break;
    }

    case 'ink_ring': {
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = (26 - t * 18) * unit;
      ctx.beginPath();
      ctx.arc(targetX, targetY, (32 + t * 125) * unit, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = c1;
      ctx.lineWidth = (5 - t * 3) * unit;
      ctx.beginPath();
      ctx.arc(targetX, targetY, (32 + t * 125) * unit, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'eclipse_nova': {
      const r = (45 + t * 175) * unit;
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
    ctx.font = `700 ${Math.round(18 * ft.scale)}px "JetBrains Mono", monospace`;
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
