import {EnemyArchetype} from './types';

export type FighterPoseId =
  | 'idle'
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
  | 'sheathe';

export interface RigAngles {
  torsoLean: number;     // radians from upright (+ forward)
  hipDrop: number;       // 0..22 px crouch drop
  headTilt: number;
  frontThigh: number;    // angle from vertical down
  frontShin: number;     // relative knee bend
  backThigh: number;
  backShin: number;
  armShoulder: number;   // weapon arm angle (0 = forward right, -PI/2 = straight up)
  armElbow: number;      // forearm relative bend
  offShoulder: number;   // off-hand balance arm
  offElbow: number;
  swordWrist: number;    // katana angle relative to forearm
}

// Carefully choreographed Shadow Fight–style martial-arts keyframe poses
export const POSES: Record<FighterPoseId, RigAngles> = {
  idle: {
    torsoLean: 0.14, hipDrop: 6, headTilt: -0.06,
    frontThigh: 0.42, frontShin: 0.48, backThigh: -0.46, backShin: 0.34,
    armShoulder: 0.55, armElbow: -0.95, offShoulder: 0.9, offElbow: -0.7,
    swordWrist: -0.25,
  },
  dash: {
    torsoLean: 0.52, hipDrop: 12, headTilt: -0.24,
    frontThigh: 0.72, frontShin: 0.75, backThigh: -0.85, backShin: 0.25,
    armShoulder: 2.35, armElbow: -0.3, offShoulder: -0.5, offElbow: -0.6,
    swordWrist: 0.2,
  },
  slash_high: {
    torsoLean: 0.36, hipDrop: 10, headTilt: -0.14,
    frontThigh: 0.62, frontShin: 0.55, backThigh: -0.68, backShin: 0.28,
    armShoulder: -0.15, armElbow: -0.12, offShoulder: 2.2, offElbow: -0.45,
    swordWrist: 0.18,
  },
  slash_mid: {
    torsoLean: 0.42, hipDrop: 13, headTilt: -0.18,
    frontThigh: 0.66, frontShin: 0.62, backThigh: -0.72, backShin: 0.22,
    armShoulder: 0.12, armElbow: -0.08, offShoulder: 2.35, offElbow: -0.5,
    swordWrist: 0.05,
  },
  slash_low: {
    torsoLean: 0.56, hipDrop: 20, headTilt: -0.25,
    frontThigh: 0.92, frontShin: 0.88, backThigh: -0.92, backShin: 0.22,
    armShoulder: 0.48, armElbow: -0.1, offShoulder: 2.1, offElbow: -0.6,
    swordWrist: 0.15,
  },
  rising_cut: {
    torsoLean: -0.08, hipDrop: 4, headTilt: 0.08,
    frontThigh: 0.35, frontShin: 0.26, backThigh: -0.56, backShin: 0.4,
    armShoulder: -1.15, armElbow: -0.22, offShoulder: 1.85, offElbow: -0.6,
    swordWrist: -0.12,
  },
  overhead_windup: {
    torsoLean: -0.22, hipDrop: 8, headTilt: 0.14,
    frontThigh: 0.48, frontShin: 0.45, backThigh: -0.55, backShin: 0.35,
    armShoulder: -2.05, armElbow: -0.72, offShoulder: -1.75, offElbow: -0.65,
    swordWrist: -0.45,
  },
  overhead_chop: {
    torsoLean: 0.48, hipDrop: 16, headTilt: -0.2,
    frontThigh: 0.78, frontShin: 0.72, backThigh: -0.82, backShin: 0.2,
    armShoulder: 0.32, armElbow: -0.08, offShoulder: 0.45, offElbow: -0.35,
    swordWrist: 0.28,
  },
  thrust: {
    torsoLean: 0.58, hipDrop: 15, headTilt: -0.28,
    frontThigh: 0.82, frontShin: 0.72, backThigh: -0.95, backShin: 0.15,
    armShoulder: 0.0, armElbow: 0.0, offShoulder: 2.45, offElbow: -0.35,
    swordWrist: 0.0,
  },
  spin_cut: {
    torsoLean: 0.24, hipDrop: 12, headTilt: -0.1,
    frontThigh: 0.54, frontShin: 0.52, backThigh: -0.6, backShin: 0.35,
    armShoulder: -0.22, armElbow: -0.06, offShoulder: 2.55, offElbow: -0.35,
    swordWrist: 0.1,
  },
  jump_slash: {
    torsoLean: 0.38, hipDrop: 4, headTilt: -0.12,
    frontThigh: 0.92, frontShin: 1.12, backThigh: -0.58, backShin: 0.75,
    armShoulder: 0.18, armElbow: -0.1, offShoulder: 2.25, offElbow: -0.4,
    swordWrist: 0.22,
  },
  parry: {
    torsoLean: -0.06, hipDrop: 10, headTilt: 0.04,
    frontThigh: 0.55, frontShin: 0.52, backThigh: -0.6, backShin: 0.32,
    armShoulder: -0.62, armElbow: -0.82, offShoulder: -0.45, offElbow: -0.6,
    swordWrist: -1.15,
  },
  hurt: {
    torsoLean: -0.38, hipDrop: 10, headTilt: 0.32,
    frontThigh: 0.28, frontShin: 0.22, backThigh: -0.64, backShin: 0.5,
    armShoulder: 0.95, armElbow: -1.2, offShoulder: 1.5, offElbow: -0.9,
    swordWrist: 0.4,
  },
  sheathe: {
    torsoLean: 0.1, hipDrop: 8, headTilt: -0.02,
    frontThigh: 0.38, frontShin: 0.42, backThigh: -0.4, backShin: 0.3,
    armShoulder: 1.35, armElbow: -1.35, offShoulder: 1.85, offElbow: -1.1,
    swordWrist: 1.3,
  },
};

export interface BladeTrailSample {
  baseX: number;
  baseY: number;
  tipX: number;
  tipY: number;
  alpha: number;
}

export interface ScarfNode {
  x: number;
  y: number;
}

export interface FighterRigState {
  angles: RigAngles;
  targetPose: FighterPoseId;
  trail: BladeTrailSample[];
  scarf: ScarfNode[];
}

export function createRigState(x: number, y: number, scarfCount = 7): FighterRigState {
  const scarf: ScarfNode[] = [];
  for (let i = 0; i < scarfCount; i++) {
    scarf.push({x: x - i * 10, y});
  }
  return {
    angles: {...POSES.idle},
    targetPose: 'idle',
    trail: [],
    scarf,
  };
}

export function snapRigForStrike(
  rig: FighterRigState,
  fromPose: FighterPoseId,
  toPose: FighterPoseId
): void {
  // Briefly recoil blade/torso into a coiled windup so interpolation sweeps a wide curved blade trail
  const from = POSES[fromPose];
  (Object.keys(rig.angles) as (keyof RigAngles)[]).forEach((k) => {
    rig.angles[k] = rig.angles[k] * 0.28 + from[k] * 0.72;
  });
  rig.targetPose = toPose;
  // Clear stale trail segments from an unrelated prior angle
  if (rig.trail.length > 3) {
    rig.trail = rig.trail.slice(-2);
  }
}

export function stepRig(
  rig: FighterRigState,
  targetPose: FighterPoseId,
  dt: number,
  speed = 18
): void {
  rig.targetPose = targetPose;
  const tgt = POSES[targetPose];
  const blend = 1 - Math.exp(-speed * dt);
  (Object.keys(rig.angles) as (keyof RigAngles)[]).forEach((k) => {
    rig.angles[k] += (tgt[k] - rig.angles[k]) * blend;
  });

  // Fade blade motion-blur trail smoothly
  for (const s of rig.trail) {
    s.alpha -= dt * 4.8;
  }
  rig.trail = rig.trail.filter((s) => s.alpha > 0.04);
}

export function updateScarfPhysics(
  scarf: ScarfNode[],
  anchorX: number,
  anchorY: number,
  facing: number,
  time: number,
  dt: number,
  segLen = 11
): void {
  if (scarf.length === 0) return;
  scarf[0].x = anchorX;
  scarf[0].y = anchorY;
  const windX = -facing * 52;
  for (let i = 1; i < scarf.length; i++) {
    const prev = scarf[i - 1];
    const curr = scarf[i];
    const waveY = Math.sin(time * 9.5 - i * 0.85) * 44;
    curr.x += windX * dt;
    curr.y += (waveY + 18) * dt;
    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    curr.x = prev.x + (dx / dist) * segLen;
    curr.y = prev.y + (dy / dist) * segLen;
  }
}

export interface DrawnWeaponResult {
  baseX: number;
  baseY: number;
  tipX: number;
  tipY: number;
}

/**
 * Draws a razor-sharp Shadow Fight–style articulated martial-arts fighter
 * with layered armor silhouette, rim lighting, glowing eyes, flowing physics scarf/cape,
 * and returns exact world-space weapon base/tip coordinates for TRUE motion-blur trails.
 */
export function drawArticulatedFighter(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    groundY: number;
    scale: number;
    facing: 1 | -1;
    rig: FighterRigState;
    time: number;
    bodyColor: string;
    armorColor: string;
    rimColor: string;
    scarfColor: string;
    eyeColor: string;
    weaponColor: string;
    weaponGlow: string;
    hurtFlash: number;
    rotation?: number;
    isHero?: boolean;
    enemy?: EnemyArchetype;
    recordTrail?: boolean;
    dt?: number;
    grounded?: boolean;
    silhouetteOnly?: boolean;
  }
): DrawnWeaponResult {
  const {
    x,
    groundY,
    scale: s,
    facing,
    rig,
    time,
    bodyColor,
    armorColor,
    rimColor,
    scarfColor,
    eyeColor,
    weaponColor,
    weaponGlow,
    hurtFlash,
    rotation = 0,
    isHero = false,
    enemy,
    recordTrail = false,
    dt = 0.016,
    grounded = true,
    silhouetteOnly = false,
  } = opts;

  const a = rig.angles;
  const breath = Math.sin(time * (isHero ? 4.4 : 3.2)) * 1.8 * s;
  const isBoss = enemy?.kind === 'boss';
  const ink = hurtFlash > 0.14 ? '#fef2f2' : bodyColor;
  const plate = hurtFlash > 0.14 ? '#ffffff' : armorColor;

  const thighLen = 31 * s;
  const shinLen = 30 * s;
  const torsoLen = 38 * s;
  const upperArmLen = 22 * s;
  const foreArmLen = 22 * s;
  const headR = (isBoss ? 11.5 : 10) * s;

  // Precompute leg joint offsets relative to hip so lowest foot always plants solidly on groundY
  const bKnee = {
    x: Math.sin(a.backThigh) * thighLen,
    y: Math.cos(a.backThigh) * thighLen,
  };
  const bFoot = {
    x: bKnee.x + Math.sin(a.backThigh - a.backShin) * shinLen,
    y: bKnee.y + Math.cos(a.backThigh - a.backShin) * shinLen,
  };
  const fKnee = {
    x: Math.sin(a.frontThigh) * thighLen,
    y: Math.cos(a.frontThigh) * thighLen,
  };
  const fFoot = {
    x: fKnee.x + Math.sin(a.frontThigh - a.frontShin) * shinLen,
    y: fKnee.y + Math.cos(a.frontThigh - a.frontShin) * shinLen,
  };

  const maxFootY = Math.max(bFoot.y, fFoot.y);
  const footRadiusOffset = 4.5 * s;
  const hipX = x;
  const hipY = grounded
    ? groundY - maxFootY - footRadiusOffset + breath * 0.25
    : groundY - (thighLen + shinLen) * 0.88 + a.hipDrop * s * 0.45;

  // Joint helper in local facing space then mirrored into world space
  const toWorld = (lx: number, ly: number) => ({
    x: hipX + lx * facing,
    y: hipY + ly,
  });

  // Compute torso & shoulder positions in local facing space (before world facing flip)
  const cosR = Math.cos(rotation);
  const sinR = Math.sin(rotation);
  const rotLocal = (lx: number, ly: number) => ({
    x: lx * cosR - ly * sinR,
    y: lx * sinR + ly * cosR,
  });

  // Draw flowing cloth physics scarf / cape BEHIND the fighter
  if (!silhouetteOnly && rig.scarf.length > 1) {
    const neckRaw = {
      x: Math.sin(a.torsoLean) * torsoLen,
      y: -Math.cos(a.torsoLean) * torsoLen,
    };
    const neckRot = rotLocal(neckRaw.x, neckRaw.y);
    const neckWorld = toWorld(neckRot.x, neckRot.y);
    updateScarfPhysics(
      rig.scarf,
      neckWorld.x - facing * 4 * s,
      neckWorld.y + 4 * s,
      facing,
      time,
      Math.min(0.05, Math.max(0.008, dt)),
      (isBoss ? 14 : 11) * s
    );
    drawScarfRibbon(ctx, rig.scarf, scarfColor, (isBoss ? 12 : 7.5) * s, isHero || isBoss);
  }

  // Kitsune animated 5-tail spirit fan behind boss
  if (enemy?.id === 'crimson_kitsune') {
    for (let i = 0; i < 5; i++) {
      const ang = -0.35 - i * 0.3 + Math.sin(time * 3.8 + i * 0.9) * 0.14;
      ctx.save();
      ctx.translate(hipX - facing * 8 * s, hipY - 6 * s);
      ctx.scale(facing, 1);
      ctx.rotate(ang);
      ctx.fillStyle = i % 2 === 0 ? enemy.accentColor : enemy.primaryColor;
      ctx.beginPath();
      ctx.ellipse(-34 * s, 0, 38 * s, 7.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef2f2';
      ctx.beginPath();
      ctx.ellipse(-58 * s, 0, 14 * s, 4 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Draw grounded Shadow Fight motion-blur weapon trail BEHIND arm so foreground overlaps crisply
  if (!silhouetteOnly && rig.trail.length >= 2) {
    drawBladeTrail(ctx, rig.trail, weaponGlow, weaponColor);
  }

  // 1. Back leg (slightly darker silhouette depth)
  const backLimbColor = silhouetteOnly ? bodyColor : '#0b0e14';
  drawLimb(ctx, toWorld(0, 0), toWorld(bKnee.x, bKnee.y), 11 * s, backLimbColor, rimColor, false);
  drawLimb(ctx, toWorld(bKnee.x, bKnee.y), toWorld(bFoot.x, bFoot.y), 9.2 * s, backLimbColor, rimColor, false);

  // 2. Back balance arm
  const shoulderLocal = rotLocal(
    Math.sin(a.torsoLean) * (torsoLen * 0.88),
    -Math.cos(a.torsoLean) * (torsoLen * 0.88)
  );
  const shW = toWorld(shoulderLocal.x, shoulderLocal.y);
  const offElbowLocal = {
    x: shoulderLocal.x + Math.cos(a.offShoulder + rotation) * upperArmLen,
    y: shoulderLocal.y + Math.sin(a.offShoulder + rotation) * upperArmLen,
  };
  const offHandLocal = {
    x: offElbowLocal.x + Math.cos(a.offShoulder + a.offElbow + rotation) * foreArmLen,
    y: offElbowLocal.y + Math.sin(a.offShoulder + a.offElbow + rotation) * foreArmLen,
  };
  const backArmColor = silhouetteOnly ? bodyColor : '#0d1118';
  drawLimb(ctx, shW, toWorld(offElbowLocal.x, offElbowLocal.y), 8.5 * s, backArmColor, rimColor, false);
  drawLimb(ctx, toWorld(offElbowLocal.x, offElbowLocal.y), toWorld(offHandLocal.x, offHandLocal.y), 7.2 * s, backArmColor, rimColor, false);

  // 3. Front leg with armored greaves
  drawLimb(ctx, toWorld(0, 0), toWorld(fKnee.x, fKnee.y), 12 * s, ink, rimColor, !silhouetteOnly);
  drawLimb(ctx, toWorld(fKnee.x, fKnee.y), toWorld(fFoot.x, fFoot.y), 9.6 * s, plate, rimColor, !silhouetteOnly);

  // 4. Sculpted muscular/armored torso + hakama waist skirt
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.scale(facing, 1);
  ctx.rotate(a.torsoLean + rotation);

  // Hakama / armored tassets
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(-12 * s, -4 * s);
  ctx.lineTo(13 * s, -4 * s);
  ctx.lineTo(18 * s, 18 * s);
  ctx.lineTo(-17 * s, 18 * s);
  ctx.closePath();
  ctx.fill();

  // Chest armor cuirass
  const torsoWTop = (isBoss ? 18 : 13.5) * s;
  const torsoWBot = (isBoss ? 12 : 9.5) * s;
  ctx.fillStyle = plate;
  ctx.beginPath();
  ctx.moveTo(-torsoWTop, -torsoLen);
  ctx.lineTo(torsoWTop, -torsoLen);
  ctx.lineTo(torsoWBot, 0);
  ctx.lineTo(-torsoWBot, 0);
  ctx.closePath();
  ctx.fill();

  // Crisp metallic rim highlight along chest front
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  ctx.beginPath();
  ctx.moveTo(torsoWTop, -torsoLen);
  ctx.lineTo(torsoWBot, 0);
  ctx.stroke();

  // Samurai sash / belt
  ctx.fillStyle = scarfColor;
  ctx.fillRect(-torsoWBot - 1.5 * s, -4 * s, (torsoWBot + 1.5 * s) * 2, 6 * s);

  // Head + Helmet / Kasa / Horns
  ctx.save();
  ctx.translate(0, -torsoLen - headR * 0.9);
  ctx.rotate(a.headTilt);

  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(0, 0, headR, 0, Math.PI * 2);
  ctx.fill();

  if (isHero) {
    // Iconic Ronin woven Kasa hat with warm moon rim
    ctx.fillStyle = '#181410';
    ctx.beginPath();
    ctx.moveTo(-30 * s, -1.5 * s);
    ctx.lineTo(0, -18 * s);
    ctx.lineTo(31 * s, -1.5 * s);
    ctx.quadraticCurveTo(0, 3 * s, -30 * s, -1.5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = Math.max(1.2, 1.6 * s);
    ctx.beginPath();
    ctx.moveTo(-29 * s, -1.5 * s);
    ctx.lineTo(0, -17.5 * s);
    ctx.lineTo(30 * s, -1.5 * s);
    ctx.stroke();
  } else if (isBoss) {
    // Towering horned demon / shogun kabuto
    ctx.fillStyle = armorColor;
    ctx.beginPath();
    ctx.arc(0, -2 * s, headR * 1.15, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rimColor;
    ctx.beginPath();
    ctx.moveTo(headR * 0.25, -headR * 0.7);
    ctx.lineTo(headR * 1.4, -headR * 2.35);
    ctx.lineTo(headR * 0.55, -headR * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-headR * 0.2, -headR * 0.7);
    ctx.lineTo(-headR * 1.15, -headR * 2.1);
    ctx.lineTo(-headR * 0.45, -headR * 0.4);
    ctx.closePath();
    ctx.fill();
  } else {
    // Soldier kabuto crest helmet
    ctx.fillStyle = armorColor;
    ctx.beginPath();
    ctx.moveTo(-14 * s, -2 * s);
    ctx.lineTo(0, -13 * s);
    ctx.lineTo(14 * s, -2 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.4 * s;
    ctx.stroke();
  }

  // Intense Shadow Fight glowing eye slash!
  if (!silhouetteOnly) {
    ctx.fillStyle = eyeColor;
    ctx.shadowColor = eyeColor;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(2 * s, -1.5 * s);
    ctx.lineTo(headR * 0.85, -0.5 * s);
    ctx.lineTo(3 * s, 2 * s);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  ctx.restore(); // head
  ctx.restore(); // torso

  // 5. Foreground Weapon Arm + TRUE Articulated Weapon Blade!
  const fElbowLocal = {
    x: shoulderLocal.x + Math.cos(a.armShoulder + rotation) * upperArmLen,
    y: shoulderLocal.y + Math.sin(a.armShoulder + rotation) * upperArmLen,
  };
  const fHandLocal = {
    x: fElbowLocal.x + Math.cos(a.armShoulder + a.armElbow + rotation) * foreArmLen,
    y: fElbowLocal.y + Math.sin(a.armShoulder + a.armElbow + rotation) * foreArmLen,
  };
  const elbowW = toWorld(fElbowLocal.x, fElbowLocal.y);
  const handW = toWorld(fHandLocal.x, fHandLocal.y);

  drawLimb(ctx, shW, elbowW, 10 * s, ink, rimColor, !silhouetteOnly);
  drawLimb(ctx, elbowW, handW, 8.6 * s, plate, rimColor, !silhouetteOnly);

  // Armored shoulder pauldron for strong fighting-game silhouette
  if (!silhouetteOnly) {
    ctx.save();
    ctx.fillStyle = plate;
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = Math.max(1, 1.3 * s);
    ctx.beginPath();
    ctx.arc(shW.x, shW.y, (isBoss ? 10 : 7.5) * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Compute exact world-space weapon angle & base/tip
  const weaponWorldLocalAngle = a.armShoulder + a.armElbow + a.swordWrist + rotation;
  const bladeLen =
    enemy?.weapon === 'odachi'
      ? 98 * s
      : enemy?.weapon === 'spear' || enemy?.weapon === 'trident'
        ? 104 * s
        : enemy?.weapon === 'kanabo' || enemy?.weapon === 'hammer'
          ? 78 * s
          : isHero
            ? 84 * s
            : 68 * s;

  const baseW = {
    x: handW.x + Math.cos(weaponWorldLocalAngle) * 10 * s * facing,
    y: handW.y + Math.sin(weaponWorldLocalAngle) * 10 * s,
  };
  const tipW = {
    x: handW.x + Math.cos(weaponWorldLocalAngle) * bladeLen * facing,
    y: handW.y + Math.sin(weaponWorldLocalAngle) * bladeLen,
  };

  if (!silhouetteOnly) {
    drawWeapon(ctx, handW, baseW, tipW, weaponWorldLocalAngle, facing, s, weaponColor, weaponGlow, enemy);
  }

  // Record exact world blade coords into motion-blur ribbon buffer!
  if (recordTrail && !silhouetteOnly) {
    rig.trail.push({
      baseX: baseW.x,
      baseY: baseW.y,
      tipX: tipW.x,
      tipY: tipW.y,
      alpha: 0.96,
    });
    if (rig.trail.length > 14) {
      rig.trail.shift();
    }
  }

  return {
    baseX: baseW.x,
    baseY: baseW.y,
    tipX: tipW.x,
    tipY: tipW.y,
  };
}

function drawLimb(
  ctx: CanvasRenderingContext2D,
  from: {x: number; y: number},
  to: {x: number; y: number},
  thickness: number,
  fill: string,
  rim: string,
  highlight: boolean
): void {
  ctx.save();
  ctx.strokeStyle = fill;
  ctx.lineWidth = thickness;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();

  if (highlight) {
    ctx.strokeStyle = rim;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = Math.max(1, thickness * 0.16);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWeapon(
  ctx: CanvasRenderingContext2D,
  hand: {x: number; y: number},
  base: {x: number; y: number},
  tip: {x: number; y: number},
  angle: number,
  facing: number,
  s: number,
  color: string,
  glow: string,
  enemy?: EnemyArchetype
): void {
  ctx.save();
  ctx.lineCap = 'round';

  // Hilt handle
  ctx.strokeStyle = '#3f2e21';
  ctx.lineWidth = 4.6 * s;
  ctx.beginPath();
  ctx.moveTo(hand.x - Math.cos(angle) * 14 * s * facing, hand.y - Math.sin(angle) * 14 * s);
  ctx.lineTo(base.x, base.y);
  ctx.stroke();

  // Tsuba guard
  const nx = -Math.sin(angle) * 6.5 * s;
  const ny = Math.cos(angle) * 6.5 * s * facing;
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(base.x - nx, base.y - ny);
  ctx.lineTo(base.x + nx, base.y + ny);
  ctx.stroke();

  ctx.shadowColor = glow;
  ctx.shadowBlur = 14;

  if (enemy?.weapon === 'kanabo' || enemy?.weapon === 'hammer') {
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 10 * s;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
    ctx.strokeStyle = glow;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo((base.x + tip.x) * 0.5, (base.y + tip.y) * 0.5);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
  } else if (enemy?.weapon === 'fan') {
    const worldAngle = Math.atan2(Math.sin(angle), Math.cos(angle) * facing);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.arc(base.x, base.y, 44 * s, worldAngle - 0.55, worldAngle + 0.55);
    ctx.closePath();
    ctx.fill();
  } else if (enemy?.weapon === 'spear' || enemy?.weapon === 'trident') {
    // Long polearm shaft with glowing steel head
    ctx.strokeStyle = '#3f2e21';
    ctx.lineWidth = 4.2 * s;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
    const dx = Math.cos(angle) * facing;
    const dy = Math.sin(angle);
    const px = -dy;
    const py = dx;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(tip.x + dx * 12 * s, tip.y + dy * 12 * s);
    ctx.lineTo(tip.x - dx * 14 * s + px * 6 * s, tip.y - dy * 14 * s + py * 6 * s);
    ctx.lineTo(tip.x - dx * 14 * s - px * 6 * s, tip.y - dy * 14 * s - py * 6 * s);
    ctx.closePath();
    ctx.fill();
  } else {
    // Gleaming curved katana / odachi blade with symmetric curvature
    const midX = (base.x + tip.x) * 0.5 + Math.sin(angle) * 5.2 * s * facing;
    const midY = (base.y + tip.y) * 0.5 - Math.cos(angle) * 5.2 * s;
    ctx.strokeStyle = color;
    ctx.lineWidth = (enemy?.weapon === 'odachi' ? 6.8 : 5.2) * s;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.quadraticCurveTo(midX, midY, tip.x, tip.y);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.0 * s;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.quadraticCurveTo(midX, midY, tip.x, tip.y);
    ctx.stroke();
  }

  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawBladeTrail(
  ctx: CanvasRenderingContext2D,
  trail: BladeTrailSample[],
  glow: string,
  color: string
): void {
  if (trail.length < 2) return;
  ctx.save();
  for (let i = 1; i < trail.length; i++) {
    const p0 = trail[i - 1];
    const p1 = trail[i];
    const frac = i / trail.length;
    const a = Math.max(0, Math.min(1, p1.alpha)) * frac;
    ctx.globalAlpha = a * 0.78;
    ctx.fillStyle = i > trail.length - 3 ? color : glow;
    ctx.beginPath();
    ctx.moveTo(p0.baseX, p0.baseY);
    ctx.lineTo(p0.tipX, p0.tipY);
    ctx.lineTo(p1.tipX, p1.tipY);
    ctx.lineTo(p1.baseX, p1.baseY);
    ctx.closePath();
    ctx.fill();

    // Bright razor edge along the sweeping blade tip
    ctx.globalAlpha = a * 0.95;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6 + frac * 1.8;
    ctx.beginPath();
    ctx.moveTo(p0.tipX, p0.tipY);
    ctx.lineTo(p1.tipX, p1.tipY);
    ctx.stroke();
  }
  ctx.restore();
}

function drawScarfRibbon(
  ctx: CanvasRenderingContext2D,
  nodes: ScarfNode[],
  color: string,
  width: number,
  taper: boolean
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 1; i < nodes.length; i++) {
    const f = 1 - i / nodes.length;
    ctx.lineWidth = Math.max(1.5, taper ? width * (0.35 + f * 0.85) : width);
    ctx.beginPath();
    ctx.moveTo(nodes[i - 1].x, nodes[i - 1].y);
    ctx.lineTo(nodes[i].x, nodes[i].y);
    ctx.stroke();
  }
  ctx.restore();
}
