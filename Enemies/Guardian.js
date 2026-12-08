import { death, mouse } from "../entityHost.js";
import {
  playSound,
  passageGoldPattern,
  uldm,
  ESP,
  WORLD_WIDTH,
  WORLD_HEIGHT,
} from "../main.js";
import { createAssetReady } from "./assetReady.js";

const Guardian_Idle_Animation = [];
const GuardianSHOOT = [];
const GuardianEnragedIdle = [];
const assetsReady = createAssetReady("Guardian", Guardian_Idle_Animation);
async function loadAssets() {
  if (Guardian_Idle_Animation.length) return;
  const loadBatch = async (target, folder, count) => {
    const promises = [];
    for (let i = 1; i <= count; i++) {
      const img = new Image();
      target.push(img);
      promises.push(
        new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
          img.src = `./ASSET/Enemies/Guardian/${folder}/Layer ${i}.png`;
        }),
      );
    }
    await Promise.all(promises);
  };
  await loadBatch(Guardian_Idle_Animation, "Guardian_Idle_Animation", 16);
  loadBatch(GuardianSHOOT, "GuardianSHOOT", 23);
  loadBatch(GuardianEnragedIdle, "GuardianEnragedIdle", 16);
}

export let shotgunGuardianActive = [false];
export let spreadshotActive = [false];
export function setup(host, hardMode) {
  loadAssets();
  const state = {
    x: 0,
    y: 0,
    opacity: 1,
    layers: Guardian_Idle_Animation,
    enemy: null,
    layer: 0,
    layerChange: [false, false],
    enrage: false,

    DASH_TIME: 3,
    IDLE_SHOOT_TIME: 1,
    IDLE_TIME: 1,

    mode: "move",
    timer: 0,

    dashStartX: 0,
    dashStartY: 0,
    dashTargetX: 0,
    dashTargetY: 0,

    shootCirc: 30,
    pellets: [],
    shotsFired: 0,
    shootDuration: 0,

    laserFan: {
      offsets: [],
      baseAngle: 0,
      hit: false,
    },

    bulletSound: null,
  };

  const DASH_RADIUS = 640;
  const LASER_GROW_TIME = 0.333;
  const LASER_TRACK_END = 0.667;
  const LASER_WHITE_END = 1;
  const LASER_ACTIVE_END = 1.1;
  const LASER_BASE_WIDTH = 2;
  const LASER_TAPER = 0.02;

  function startMove() {
    state.mode = "move";
    state.timer = 0;

    state.dashStartX = state.x;
    state.dashStartY = state.y;

    const a = Math.random() * Math.PI * 2;
    const r = DASH_RADIUS * (0.4 + Math.random() * 0.6);

    state.dashTargetX = mouse.x + Math.cos(a) * r;
    state.dashTargetY = mouse.y + Math.sin(a) * r;
    let moveSound = [
      "./ASSET/Sound/Enemies/Guardian/Patch5_Guardian_Move.ogg",
      "./ASSET/Sound/Enemies/Guardian/Patch5_Guardian_Move_2.ogg",
      "./ASSET/Sound/Enemies/Guardian/Patch5_Guardian_Move_3.ogg",
    ];
    playSound(moveSound[Math.floor(Math.random() * 3)], 0.75);
  }

  function startIdleShoot() {
    state.mode = "idleShoot";
    state.timer = 0;
  }

  function startShoot() {
    state.mode = "shoot";
    state.timer = 0;
    state.shotsFired = 0;
    state.shootDuration = state.enrage
      ? 0.5 + Math.random()
      : 1 + Math.random();
  }

  function startIdle() {
    state.mode = "idle";
    state.timer = 0;
  }

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function startLaserFan() {
    state.mode = "laserFan";
    state.timer = 0;
    state.laserFan.offsets = state.enrage
      ? [-Math.PI / 4, -Math.PI / 8, 0, Math.PI / 8, Math.PI / 4]
      : [-Math.PI / 8, 0, Math.PI / 8];
    state.laserFan.baseAngle = Math.atan2(mouse.y - state.y, mouse.x - state.x);
    state.laserFan.hit = false;
  }

  function beamToWorldEdge(x, y, dx, dy) {
    let t = Infinity;
    if (dx > 1e-9) t = Math.min(t, (WORLD_WIDTH - x) / dx);
    else if (dx < -1e-9) t = Math.min(t, -x / dx);
    if (dy > 1e-9) t = Math.min(t, (WORLD_HEIGHT - y) / dy);
    else if (dy < -1e-9) t = Math.min(t, -y / dy);
    if (!Number.isFinite(t) || t < 0) t = 0;
    return { x: x + dx * t, y: y + dy * t, length: t };
  }

  function laserGrowth() {
    return easeOut(Math.min(1, state.timer / LASER_GROW_TIME));
  }

  function cursorTouchesLaser(angle) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const edge = beamToWorldEdge(state.x, state.y, dx, dy);
    const mx = mouse.x - state.x;
    const my = mouse.y - state.y;
    const along = mx * dx + my * dy;
    if (along < 0 || along > edge.length) return false;
    const perpendicular = Math.abs(mx * -dy + my * dx);
    const halfWidth =
      (LASER_BASE_WIDTH + along * LASER_TAPER * laserGrowth()) / 2;
    return perpendicular <= halfWidth;
  }

  function drawLaserFan(ctx) {
    const growth = laserGrowth();
    const color =
      state.timer < LASER_TRACK_END || state.timer >= LASER_WHITE_END
        ? "#ff0000"
        : "#ffffff";
    ctx.save();
    ctx.globalAlpha = 1;

    for (const offset of state.laserFan.offsets) {
      const angle = state.laserFan.baseAngle + offset;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const edge = beamToWorldEdge(state.x, state.y, dx, dy);
      const nx = -dy;
      const ny = dx;
      const startHalf = LASER_BASE_WIDTH / 2;
      const endHalf =
        (LASER_BASE_WIDTH + edge.length * LASER_TAPER * growth) / 2;
      ctx.beginPath();
      ctx.moveTo(state.x + nx * startHalf, state.y + ny * startHalf);
      ctx.lineTo(edge.x + nx * endHalf, edge.y + ny * endHalf);
      ctx.lineTo(edge.x - nx * endHalf, edge.y - ny * endHalf);
      ctx.lineTo(state.x - nx * startHalf, state.y - ny * startHalf);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.restore();
  }

  function firePellet(
    offsetAngle = null,
    indicator = true,
    trailActive = true,
  ) {
    const dx = mouse.x - state.x;
    const dy = mouse.y - state.y - 20;
    const len = Math.hypot(dx, dy) || 1;

    const speed = hardMode ? 945 : 630;

    const pellet = {
      x: state.x,
      y: state.y + 20,
      startX: state.x,
      startY: state.y + 20,
      vx: (dx / len) * speed,
      vy: (dy / len) * speed,
      born: performance.now(),
      trail: [],
      indicator: indicator,
      trailActive: trailActive,
    };

    if (offsetAngle === null) {
      state.centerPellet = pellet;
    } else {
      pellet.centerX = pellet.x;
      pellet.centerY = pellet.y;
      pellet.centerVx = pellet.vx;
      pellet.centerVy = pellet.vy;
      pellet.offsetAngle = offsetAngle;
    }

    state.pellets.push(pellet);
    if (state.bulletSound) {
      state.bulletSound();
      state.bulletSound = null;
    }
    state.bulletSound = playSound(
      "./ASSET/Sound/Enemies/Guardian/Patch5_Guardian_BulletRadius.ogg",
      undefined,
      undefined,
      undefined,
      () => {
        state.bulletSound = null;
      },
    );
  }

  function update(dt) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;

    state.timer += dt;
    // if (hardMode) {
    //   state.opacity -= dt;
    //   if (state.opacity < 0) state.opacity = 0;
    // }
    state.layer++;
    if (state.layer > state.layers.length) state.layer = 1;
    state.enemy = state.layers[state.layer - 1];
    if (state.shootCirc < 30) state.shootCirc += 4;

    if (passageGoldPattern > 0 && !state.enrage) {
      state.enrage = true;
      state.DASH_TIME = 1.5;
      state.IDLE_SHOOT_TIME = 0.5;
      state.IDLE_TIME = 0.5;
      playSound("./ASSET/Sound/Enemies/Guardian/Guardian_Enrage.ogg");
    }

    /* ===== MOVE ===== */
    if (state.mode === "move") {
      state.opacity += dt * 4;
      if (state.opacity > 1) state.opacity = 1;
      const t = Math.min(state.timer / state.DASH_TIME, 1);
      const e = easeOut(t);

      state.x = state.dashStartX + (state.dashTargetX - state.dashStartX) * e;
      state.y = state.dashStartY + (state.dashTargetY - state.dashStartY) * e;

      if (t >= 1) {
        startIdleShoot();
        playSound("./ASSET/Sound/Enemies/Guardian/Guardian_Indicator.ogg");
      }
    } else if (state.mode === "idleShoot") {
      /* ===== IDLE SHOOT (SPARK) ===== */
      if (state.timer >= state.IDLE_SHOOT_TIME) {
        startShoot();
      }
    } else if (state.mode === "shoot") {
      /* ===== SHOOT ===== */
      const interval =
        state.shootDuration /
        ((hardMode ? 4 : 3) - (shotgunGuardianActive[0] ? 1 : 0));

      if (
        state.shotsFired <
          (hardMode ? 4 : 3) - (shotgunGuardianActive[0] ? 1 : 0) &&
        state.timer >= interval * state.shotsFired
      ) {
        state.opacity = 1;
        if (shotgunGuardianActive[0]) {
          const aimAngle = Math.atan2(
            mouse.y - state.y - 20,
            mouse.x - state.x,
          );
          firePellet((2 * Math.PI * 2) / 4 + aimAngle, false);
          firePellet((3 * Math.PI * 2) / 4 + aimAngle);
          firePellet(null, false, false);
          firePellet((1 * Math.PI * 2) / 4 + aimAngle);
          firePellet((0 * Math.PI * 2) / 4 + aimAngle, true, false);
        } else {
          firePellet();
        }
        state.shootCirc = 0;
        if (!state.layerChange[0]) {
          state.layers = GuardianSHOOT;
          state.layer = state.layers.length;
          if (state.shotsFired == (hardMode ? 4 : 3))
            state.layerChange[0] = true;
        }
        if (shotgunGuardianActive[0]) {
          playSound("./ASSET/Sound/Enemies/Guardian/GuardianShotgun.ogg");
        } else {
          playSound("./ASSET/Sound/Enemies/Guardian/Patch5_Guardian_Shoot.ogg");
        }
        state.shotsFired++;
      }

      if (state.timer >= state.shootDuration) {
        if (spreadshotActive[0]) startLaserFan();
        else startIdle();
        if (!state.layerChange[1]) {
          state.layers = state.enrage
            ? GuardianEnragedIdle
            : Guardian_Idle_Animation;
          state.layer = state.layers.length;
          state.layerChange[1] = true;
        }
      }
    } else if (state.mode === "laserFan") {
      /* ===== SPREADSHOT LASERS ===== */
      if (state.timer < LASER_TRACK_END) {
        state.laserFan.baseAngle = Math.atan2(
          mouse.y - state.y,
          mouse.x - state.x,
        );
      }
      if (
        state.timer >= LASER_WHITE_END &&
        state.timer < LASER_ACTIVE_END &&
        !state.laserFan.hit
      ) {
        for (const offset of state.laserFan.offsets) {
          if (cursorTouchesLaser(state.laserFan.baseAngle + offset)) {
            state.laserFan.hit = true;
            death("Guardian");
            break;
          }
        }
      }
      if (state.timer >= LASER_ACTIVE_END) startIdle();
    } else if (state.mode === "idle") {
      /* ===== IDLE ===== */
      if (state.timer >= state.IDLE_TIME) {
        state.layerChange[0] = false;
        state.layerChange[1] = false;
        startMove();
      }
    }

    /* ===== PELLETS ===== */
    const now = performance.now();
    for (let i = state.pellets.length - 1; i >= 0; i--) {
      const p = state.pellets[i];
      const age = now - p.born;

      if (age < 13000 && p.trailActive) {
        p.trail.push({
          x: p.x,
          y: p.y,
          life: 1,
        });
      }

      for (let i = p.trail.length - 1; i >= 0; i--) {
        const t = p.trail[i];
        t.life -= dt * 2;

        if (t.life <= 0) {
          p.trail.splice(i, 1);
        }
      }

      if (age < 13000) {
        if (p.offsetAngle !== undefined) {
          const t = (now - p.born) / 1000;
          const r = Math.min(64 * t, 32);
          p.x = p.centerX + p.centerVx * t + Math.cos(p.offsetAngle) * r;
          p.y = p.centerY + p.centerVy * t + Math.sin(p.offsetAngle) * r;
        } else {
          const t = (now - p.born) / 1000;
          p.x = p.startX + p.vx * t;
          p.y = p.startY + p.vy * t;
        }
      } else if (age > 13500) {
        state.pellets.splice(i, 1);
        continue;
      }

      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const size = shotgunGuardianActive[0] ? 18 : 12;
      if (dx * dx + dy * dy < size * size && age < 13000) {
        p.born = now - 13000;
        playSound(
          "./ASSET/Sound/Enemies/Guardian/Patch5_Guardian_BulletCollide.ogg",
        );
        if (state.pellets.length === 1 && state.bulletSound) {
          state.bulletSound();
          state.bulletSound = null;
        }
        death("Guardian");
      }
    }
  }

  function draw(ctx) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;

    ctx.save();
    ctx.globalAlpha = state.opacity;

    if (state.mode === "idleShoot") {
      ctx.save();
      const t = Math.min(state.timer / state.IDLE_SHOOT_TIME, 1);
      const alpha = (1 - t) * 0.5;

      const rOuter = 36;
      const rInner = 10;

      ctx.translate(Math.round(state.x), Math.round(state.y));

      ctx.beginPath();
      ctx.moveTo(0, -rOuter * 2);
      ctx.lineTo(rInner, -rInner);
      ctx.lineTo(rOuter, 0);
      ctx.lineTo(rInner, rInner);
      ctx.lineTo(0, rOuter * 2);
      ctx.lineTo(-rInner, rInner);
      ctx.lineTo(-rOuter, 0);
      ctx.lineTo(-rInner, -rInner);
      ctx.closePath();
      ctx.fillStyle = `rgba(255,130,220,${alpha})`;
      ctx.fill();

      if (!uldm) {
        ctx.beginPath();
        ctx.moveTo(0, -rInner);
        ctx.lineTo(rInner, 0);
        ctx.lineTo(0, rInner);
        ctx.lineTo(-rInner, 0);
        ctx.closePath();
        ctx.fillStyle = `rgba(210,140,255,${alpha})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,130,220,${alpha})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.restore();
    }

    ESP(state.x, state.y, 100, "guardian");
    if (state.enemy && state.enemy.complete && state.enemy.naturalWidth > 0) {
      ctx.drawImage(
        state.enemy,
        Math.round(state.x - 50),
        Math.round(state.y - 50),
        100,
        100,
      );
    }

    if (state.mode === "laserFan") {
      drawLaserFan(ctx);
    }

    if (state.shootCirc < 30 && !uldm) {
      ctx.beginPath();
      ctx.arc(
        Math.round(state.x - 5),
        Math.round(state.y + 20),
        state.shootCirc,
        0,
        Math.PI * 2,
      );
      ctx.strokeStyle = `rgba(255,255,255,${(30 - state.shootCirc) / 30})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    const now = performance.now();
    for (const p of state.pellets) {
      const age = now - p.born;
      ctx.globalAlpha = 1;
      if (!uldm) {
        for (const t of p.trail) {
          ctx.beginPath();
          ctx.arc(
            Math.round(t.x),
            Math.round(t.y),
            (1.25 - t.life / 2) * (shotgunGuardianActive[0] ? 12 : 8),
            0,
            Math.PI * 2,
          );
          ctx.strokeStyle = `rgba(255,255,255,${t.life / 2})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      const grad = ctx.createRadialGradient(
        Math.round(p.x),
        Math.round(p.y),
        0,
        Math.round(p.x),
        Math.round(p.y),
        shotgunGuardianActive[0] ? 12 : 8,
      );
      grad.addColorStop(0, "#f48");
      grad.addColorStop(0.8, "#f00");
      grad.addColorStop(1, "#f24");
      ctx.fillStyle = grad;
      ctx.strokeStyle = `#f${Math.floor(Math.random() * 5)}${Math.floor(Math.random() * 5)}`;
      ctx.lineWidth = 2;
      if (age < 13000) {
        if (p.indicator) {
          const vx = p.offsetAngle !== undefined ? p.centerVx : p.vx;
          const vy = p.offsetAngle !== undefined ? p.centerVy : p.vy;
          const angle = Math.atan2(vy, vx);
          ctx.save();
          ctx.translate(Math.round(p.x), Math.round(p.y));
          ctx.rotate(angle);
          const indicatorLength = 200;
          const indicatorWidth = (shotgunGuardianActive[0] ? 12 : 8) * 3;
          const indicatorStart = -4;
          const indicatorEnd = indicatorLength;
          const indicatorRadiusX = (indicatorEnd - indicatorStart) / 2;
          const indicatorRadiusY = indicatorWidth / 2;
          const indicatorCanvas = document.createElement("canvas");
          indicatorCanvas.width = indicatorEnd - indicatorStart;
          indicatorCanvas.height = indicatorWidth;
          const indicatorCtx = indicatorCanvas.getContext("2d");
          const horizontalGrad = indicatorCtx.createLinearGradient(
            0,
            0,
            indicatorCanvas.width,
            0,
          );
          horizontalGrad.addColorStop(0, "rgba(255,64,128,0.25)");
          horizontalGrad.addColorStop(0.5, "rgba(255,64,128,0.25)");
          horizontalGrad.addColorStop(1, "rgba(255,64,128,0)");
          indicatorCtx.fillStyle = horizontalGrad;
          indicatorCtx.beginPath();
          indicatorCtx.ellipse(
            indicatorCanvas.width / 2,
            indicatorCanvas.height / 2,
            indicatorRadiusX,
            indicatorRadiusY,
            0,
            0,
            Math.PI * 2,
          );
          indicatorCtx.fill();
          const verticalGrad = indicatorCtx.createLinearGradient(
            0,
            0,
            0,
            indicatorCanvas.height,
          );
          verticalGrad.addColorStop(0, "rgba(0,0,0,0)");
          verticalGrad.addColorStop(0.5, "rgba(0,0,0,1)");
          verticalGrad.addColorStop(1, "rgba(0,0,0,0)");
          indicatorCtx.globalCompositeOperation = "destination-in";
          indicatorCtx.fillStyle = verticalGrad;
          indicatorCtx.fillRect(
            0,
            0,
            indicatorCanvas.width,
            indicatorCanvas.height,
          );
          ctx.drawImage(indicatorCanvas, indicatorStart, -indicatorWidth / 2);
          if (!uldm) {
            const now = performance.now();
            const movementSpeed = 8;
            const movement = (now / movementSpeed) % indicatorLength;
            ctx.save();
            const lineGrad = ctx.createLinearGradient(0, 0, indicatorLength, 0);
            lineGrad.addColorStop(0, "rgba(255,64,128,0)");
            lineGrad.addColorStop(0.1, "rgba(255,64,128,0.5)");
            lineGrad.addColorStop(0.75, "rgba(255,64,128,0.5)");
            lineGrad.addColorStop(1, "rgba(255,64,128,0)");
            ctx.strokeStyle = lineGrad;
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (
              let offset = -indicatorLength;
              offset <= indicatorLength;
              offset += indicatorLength
            ) {
              const startX = offset + movement;
              ctx.moveTo(startX, -indicatorWidth * 0.2);
              ctx.bezierCurveTo(
                startX + indicatorRadiusX * 0.45,
                -indicatorWidth * 0.2,
                startX + indicatorLength - indicatorRadiusX * 0.45,
                indicatorWidth * 0.2,
                startX + indicatorLength,
                indicatorWidth * 0.2,
              );
              ctx.moveTo(startX + indicatorLength, -indicatorWidth * 0.2);
              ctx.bezierCurveTo(
                startX + indicatorLength - indicatorRadiusX * 0.45,
                -indicatorWidth * 0.2,
                startX + indicatorRadiusX * 0.45,
                indicatorWidth * 0.2,
                startX,
                indicatorWidth * 0.2,
              );
            }
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
        }

        ctx.beginPath();
        ctx.arc(
          Math.round(p.x),
          Math.round(p.y),
          shotgunGuardianActive[0] ? 12 : 8,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      } else {
        const progress = (age - 13000) / 500;
        ctx.globalAlpha = 1 - progress;
        ctx.beginPath();
        ctx.arc(
          Math.round(p.x),
          Math.round(p.y),
          progress * 40,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  startMove();

  const unregister = host.register({ update, draw, name: "Guardian" });
  return unregister;
}
