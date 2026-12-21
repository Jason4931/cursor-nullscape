import { death, mouse } from "../entityHost.js";
import { TILE, playSound, uldm } from "../main.js";

export let carryMedal = false;
export function setup(host) {
  const state = {
    activated: false,
    medal: [],
    collectTimer: 0,
    circleRad: 0,
    circleX: 0,
    circleY: 0,
  };

  const MEDAL_SIZE = TILE;
  const MEDAL_DISTANCE = 2000;
  const MEDAL_MIN_ROTATION_SCALE = 0.1;
  const MEDAL_POSITION_EASING = 12;
  let rotationAngle = 0;

  function spawnMedal(cursorX, cursorY) {
    const a = Math.random() * Math.PI * 2;

    const cx = cursorX + Math.cos(a) * MEDAL_DISTANCE;
    const cy = cursorY + Math.sin(a) * MEDAL_DISTANCE;

    state.medal = [
      {
        x: cx - MEDAL_SIZE / 2,
        y: cy - MEDAL_SIZE / 2,
        opacity: 0.5,
      },
    ];
  }

  function update(dt) {
    rotationAngle = (rotationAngle + dt * Math.PI) % (Math.PI * 2);
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;

    if (state.medal.length === 0) {
      spawnMedal(mouse.x, mouse.y);
    } else {
      const p = state.medal[0];

      const dx = mouse.x - (p.x + MEDAL_SIZE / 2);
      const dy = mouse.y - (p.y + MEDAL_SIZE / 2);

      if (Math.hypot(dx, dy) > MEDAL_DISTANCE) {
        spawnMedal(mouse.x, mouse.y);
      }
    }

    if (state.activated) {
      state.collectTimer += dt;
      const p = state.medal[0];
      const easing = 1 - Math.exp(-MEDAL_POSITION_EASING * dt);
      const targetX = mouse.x - MEDAL_SIZE / 2;
      const targetY = mouse.y - MEDAL_SIZE * 3;
      p.x += (targetX - p.x) * easing;
      p.y += (targetY - p.y) * easing;
      if (state.collectTimer >= 20) {
        state.collectTimer = 0;
        state.activated = false;
        carryMedal = false;
        playSound(`./ASSET/Sound/Global/Medal_-_Beacon.ogg`);
        state.circleX = p.x;
        state.circleY = p.y;
        state.circleRad = 0;
        spawnMedal(mouse.x, mouse.y);
      }
    } else {
      state.circleRad += dt;
    }

    for (const p of state.medal) {
      if (
        mouse.x >= p.x &&
        mouse.x <= p.x + MEDAL_SIZE * 2 &&
        mouse.y >= p.y &&
        mouse.y <= p.y + MEDAL_SIZE * 2 &&
        !state.activated &&
        !carryMedal
      ) {
        state.activated = true;
        carryMedal = true;
        playSound(`./ASSET/Sound/Global/Medal_-_Collect.ogg`);
        break;
      }
    }
  }

  function draw(ctx) {
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;

    ctx.save();

    for (const m of state.medal) {
      if (m.opacity <= 0) continue;
      ctx.save();
      ctx.globalAlpha = m.opacity;
      ctx.fillStyle = "#fff8";
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 8;
      ctx.translate(m.x + MEDAL_SIZE / 2, m.y + MEDAL_SIZE / 2);
      const rotationScale = Math.max(
        MEDAL_MIN_ROTATION_SCALE,
        Math.abs(Math.cos(rotationAngle)),
      );
      ctx.scale(rotationScale, 1);
      ctx.beginPath();
      ctx.moveTo(0, -MEDAL_SIZE);
      ctx.lineTo((MEDAL_SIZE * 2) / 3, (-MEDAL_SIZE * 2) / 3);
      ctx.lineTo(MEDAL_SIZE, 0);
      ctx.lineTo((MEDAL_SIZE * 2) / 3, (MEDAL_SIZE * 2) / 3);
      ctx.lineTo(0, MEDAL_SIZE);
      ctx.lineTo((-MEDAL_SIZE * 2) / 3, (MEDAL_SIZE * 2) / 3);
      ctx.lineTo(-MEDAL_SIZE, 0);
      ctx.lineTo((-MEDAL_SIZE * 2) / 3, (-MEDAL_SIZE * 2) / 3);
      ctx.lineTo(0, -MEDAL_SIZE);
      ctx.lineTo((MEDAL_SIZE * 2) / 3, (-MEDAL_SIZE * 2) / 3);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.moveTo(0, -MEDAL_SIZE / 4);
      ctx.lineTo((MEDAL_SIZE * 2) / 12, (-MEDAL_SIZE * 2) / 12);
      ctx.lineTo(MEDAL_SIZE / 4, 0);
      ctx.lineTo((MEDAL_SIZE * 2) / 12, (MEDAL_SIZE * 2) / 12);
      ctx.lineTo(MEDAL_SIZE / 12, MEDAL_SIZE / 4);
      ctx.lineTo(MEDAL_SIZE / 12, MEDAL_SIZE);
      ctx.moveTo(-MEDAL_SIZE / 12, MEDAL_SIZE);
      ctx.lineTo(-MEDAL_SIZE / 12, MEDAL_SIZE / 4);
      ctx.lineTo((-MEDAL_SIZE * 2) / 12, (MEDAL_SIZE * 2) / 12);
      ctx.lineTo(-MEDAL_SIZE / 4, 0);
      ctx.lineTo((-MEDAL_SIZE * 2) / 12, (-MEDAL_SIZE * 2) / 12);
      ctx.lineTo(0, -MEDAL_SIZE / 4);
      ctx.lineTo((MEDAL_SIZE * 2) / 12, (-MEDAL_SIZE * 2) / 12);
      ctx.moveTo((MEDAL_SIZE * 2) / 12, (MEDAL_SIZE * 2) / 12);
      ctx.lineTo((MEDAL_SIZE * 2) / 4, (MEDAL_SIZE * 2) / 3);
      ctx.moveTo((-MEDAL_SIZE * 2) / 12, (MEDAL_SIZE * 2) / 12);
      ctx.lineTo((-MEDAL_SIZE * 2) / 4, (MEDAL_SIZE * 2) / 3);
      ctx.stroke();
      ctx.restore();
    }

    if (!uldm && state.circleRad < 1) {
      ctx.globalAlpha = 1 - state.circleRad;
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.translate(MEDAL_SIZE / 2, MEDAL_SIZE / 2);
      ctx.arc(
        Math.round(state.circleX),
        Math.round(state.circleY),
        Math.round(state.circleRad * 100),
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }

    ctx.restore();
  }

  const unregister = host.register({ update, draw, name: "Jumppad" });
  return unregister;
}
