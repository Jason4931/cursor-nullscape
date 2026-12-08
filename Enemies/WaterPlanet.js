import { death, mouse } from "../entityHost.js";
import {
  playSound,
  soundStopped,
  ESP,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  moveCamera,
  higherGravity,
  gravityTime,
  lowerGravity,
} from "../main.js";
import { explodeMart, fasterMart, martSlideActive } from "./Mart.js";
import { createAssetReady } from "./assetReady.js";

const Waterplanetblue = [];
const Waterplanetpink = [];
const assetsReady = createAssetReady(
  "Waterplanet",
  Waterplanetblue,
  Waterplanetpink,
);
const REPEL_ACCEL_PER_PX = 8;
const MAX_REPEL_ACCEL = 2400;
const MAX_REPEL_SPEED = 700;
const REPEL_DAMPING = 2.5;
async function loadAssets() {
  if (Waterplanetblue.length) return;
  const loadBatch = async (target, folder, count) => {
    const promises = [];
    for (let i = 1; i <= count; i++) {
      const img = new Image();
      target.push(img);
      promises.push(
        new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
          img.src = `./ASSET/Enemies/WaterPlanet/${folder}/Layer ${i}.png`;
        }),
      );
    }
    await Promise.all(promises);
  };
  await loadBatch(Waterplanetblue, "Waterplanet-blue", 100);
  await loadBatch(Waterplanetpink, "Waterplanet-pink", 100);
}

const waterPlanetPositions = [];
export function setup(host, hardMode) {
  loadAssets();
  const state = {
    blueMart: {
      _speedMultiplier: 1 + fasterMart[0],
      opacity: 1,
      layers: Waterplanetblue,
      enemy: null,
      layer: 0,

      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      repelVx: 0,
      repelVy: 0,
      accel: 1000 * (1 + fasterMart[0]),
      friction: 1,
      overshootBrake: 0.99,
      maxSpeed: Infinity,
      martSlided: false,

      size: 500,
      speed: (hardMode ? 80 : 40) * (1 + fasterMart[0]),

      initialized: false,

      mode: "target",
      modeTimer: 0,

      randomDirX: 0,
      randomDirY: 0,

      sound: null,
      wobbleTime: 0,
      ovalRotation: 0,
      _targetDuration: 9 + Math.random(),
    },
    pinkMart: {
      _speedMultiplier: 1 + fasterMart[0],
      opacity: 1,
      layers: Waterplanetpink,
      enemy: null,
      layer: 0,

      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      repelVx: 0,
      repelVy: 0,
      accel: 1000 * (1 + fasterMart[0]),
      friction: 1,
      overshootBrake: 0.99,
      maxSpeed: Infinity,
      martSlided: false,

      size: 500,
      speed: (hardMode ? 80 : 40) * (1 + fasterMart[0]),

      initialized: false,

      mode: "target",
      modeTimer: 0,

      randomDirX: 0,
      randomDirY: 0,

      sound: null,
      wobbleTime: 0,
      ovalRotation: 0,
      _targetDuration: 9 + Math.random(),
    },
  };

  waterPlanetPositions.push(state);

  function applyMutualRepulsion(dt) {
    const ownMarts = [state.blueMart, state.pinkMart];
    const ownIndex = waterPlanetPositions.indexOf(state);

    function repel(first, second) {
      if (!first.initialized || !second.initialized) return;

      const dx = second.x - first.x;
      const dy = second.y - first.y;
      const dist = Math.hypot(dx, dy);
      const minDist = first.size * 0.5 + second.size * 0.5;
      if (dist >= minDist) return;

      let nx;
      let ny;
      if (dist < 0.001) {
        const angle = Math.random() * Math.PI * 2;
        nx = Math.cos(angle);
        ny = Math.sin(angle);
      } else {
        nx = dx / dist;
        ny = dy / dist;
      }
      const accel = Math.min(
        MAX_REPEL_ACCEL,
        (minDist - dist) * REPEL_ACCEL_PER_PX,
      );
      first.repelVx -= nx * accel * dt;
      first.repelVy -= ny * accel * dt;
      second.repelVx += nx * accel * dt;
      second.repelVy += ny * accel * dt;
    }

    repel(state.blueMart, state.pinkMart);
    for (let i = ownIndex + 1; i < waterPlanetPositions.length; i++) {
      const other = waterPlanetPositions[i];
      for (const ownMart of ownMarts) {
        for (const otherMart of [other.blueMart, other.pinkMart]) {
          repel(ownMart, otherMart);
        }
      }
    }

    const decay = Math.exp(-REPEL_DAMPING * dt);
    for (const mart of ownMarts) {
      const speed = Math.hypot(mart.repelVx, mart.repelVy);
      if (speed > MAX_REPEL_SPEED) {
        const scale = MAX_REPEL_SPEED / speed;
        mart.repelVx *= scale;
        mart.repelVy *= scale;
      }
      mart.x += mart.repelVx * dt;
      mart.y += mart.repelVy * dt;
      mart.repelVx *= decay;
      mart.repelVy *= decay;
    }
  }

  function update(dt) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;

    let s = state.blueMart;
    {
      const newMultiplier = 1 + fasterMart[0];
      if (newMultiplier !== s._speedMultiplier) {
        const ratio = newMultiplier / s._speedMultiplier;
        s.speed *= ratio;
        s.accel *= ratio;
        s._speedMultiplier = newMultiplier;
      }

      if (!s.initialized) {
        const cx = WORLD_WIDTH / 2;
        const cy = WORLD_HEIGHT / 2;

        const r = Math.random() * 400;
        const a = Math.random() * Math.PI * 2;

        s.x = cx + Math.cos(a) * r;
        s.y = cy + Math.sin(a) * r;
        s.initialized = true;
      }
      if (!s.martSlided && martSlideActive[0]) {
        s.martSlided = true;
        if (s.sound) {
          s.sound();
          s.sound = null;
        }
      }

      s.layer++;
      if (s.layer > s.layers.length) s.layer = 1;
      s.enemy = s.layers[s.layer - 1];

      s.ovalRotation += dt * 2;
      s.modeTimer += dt;
      s.wobbleTime += dt;

      if (s.mode === "target" && s.modeTimer >= s._targetDuration) {
        s.modeTimer = 0;

        if (Math.random() < 0.333 && !martSlideActive[0]) {
          s.mode = "random";

          const a = Math.random() * Math.PI * 2;
          s.randomDirX = Math.cos(a);
          s.randomDirY = Math.sin(a);
        }
        s._targetDuration = 9 + Math.random();
      }

      if (s.mode === "random" && s.modeTimer >= 10) {
        s.mode = "target";
        s.modeTimer = 0;
      }

      let dx = 0;
      let dy = 0;

      dx = mouse.x - s.x;
      dy = mouse.y - s.y;

      const dist = Math.hypot(dx, dy);
      if (dist <= s.size * 0.5) {
        if (gravityTime[0] == 0) {
          gravityTime[0] += 15;
          higherGravity[0] = true;
        }
        if (martSlideActive[0]) {
          moveCamera(-s.vx * dt, -s.vy * dt);
        }
        s.opacity = 0.5;
      } else {
        s.opacity = Math.min(1, Math.max(0.5, dist / (s.size * 1.5)));
      }

      if (s.mode === "target") {
        if (dist > 0.001) {
          dx /= dist;
          dy /= dist;
        } else {
          dx = dy = 0;
        }
      } else {
        dx = s.randomDirX;
        dy = s.randomDirY;
      }

      const wobble = Math.sin(s.wobbleTime * 3) * 0.3;
      const wx = -dy * wobble;
      const wy = dx * wobble;

      if (martSlideActive[0]) {
        const mx = dx + wx;
        const my = dy + wy;

        const len = Math.hypot(mx, my) || 1;
        const ax = mx / len;
        const ay = my / len;

        s.vx += ax * s.accel * dt;
        s.vy += ay * s.accel * dt;

        const dot = s.vx * ax + s.vy * ay;

        s.vx *= s.friction;
        s.vy *= s.friction;

        if (dot < 0) {
          s.vx *= s.overshootBrake;
          s.vy *= s.overshootBrake;
        }

        const speed = Math.hypot(s.vx, s.vy);
        if (speed > s.maxSpeed) {
          const s = s.maxSpeed / speed;
          s.vx *= s;
          s.vy *= s;
        }

        s.x += s.vx * dt;
        s.y += s.vy * dt;
      } else {
        s.vx = 0;
        s.vy = 0;

        s.x += (dx + wx) * s.speed * dt;
        s.y += (dy + wy) * s.speed * dt;
      }

      if (!soundStopped) {
        if (dist <= 1000) {
          if (!s.sound)
            s.sound = playSound(
              s.martSlided
                ? `./ASSET/Sound/Enemies/Mart/Mart_-_Slide_(loop).ogg`
                : `./ASSET/Sound/Enemies/WaterPlanet/Water_Planet_Ambience.ogg`,
              undefined,
              undefined,
              undefined,
              () => {
                s.sound = null;
              },
            );
        } else {
          if (s.sound) {
            s.sound();
            s.sound = null;
          }
        }
      } else {
        if (s.sound) {
          s.sound();
          s.sound = null;
        }
      }
    }

    s = state.pinkMart;
    {
      const newMultiplier = 1 + fasterMart[0];
      if (newMultiplier !== s._speedMultiplier) {
        const ratio = newMultiplier / s._speedMultiplier;
        s.speed *= ratio;
        s.accel *= ratio;
        s._speedMultiplier = newMultiplier;
      }

      if (!s.initialized) {
        const cx = WORLD_WIDTH / 2;
        const cy = WORLD_HEIGHT / 2;

        const r = Math.random() * 400;
        const a = Math.random() * Math.PI * 2;

        s.x = cx + Math.cos(a) * r;
        s.y = cy + Math.sin(a) * r;
        s.initialized = true;
      }
      if (!s.martSlided && martSlideActive[0]) {
        s.martSlided = true;
        if (s.sound) {
          s.sound();
          s.sound = null;
        }
      }

      s.layer++;
      if (s.layer > s.layers.length) s.layer = 1;
      s.enemy = s.layers[s.layer - 1];

      s.ovalRotation += dt * 2;
      s.modeTimer += dt;
      s.wobbleTime += dt;

      if (s.mode === "target" && s.modeTimer >= s._targetDuration) {
        s.modeTimer = 0;

        if (Math.random() < 0.333 && !martSlideActive[0]) {
          s.mode = "random";

          const a = Math.random() * Math.PI * 2;
          s.randomDirX = Math.cos(a);
          s.randomDirY = Math.sin(a);
        }
        s._targetDuration = 9 + Math.random();
      }

      if (s.mode === "random" && s.modeTimer >= 10) {
        s.mode = "target";
        s.modeTimer = 0;
      }

      let dx = 0;
      let dy = 0;

      dx = mouse.x - s.x;
      dy = mouse.y - s.y;

      const dist = Math.hypot(dx, dy);

      if (dist <= s.size * 0.5) {
        if (gravityTime[0] == 0) {
          gravityTime[0] += 15;
          lowerGravity[0] = true;
        }
        if (martSlideActive[0]) {
          moveCamera(-s.vx * dt, -s.vy * dt);
        }
        s.opacity = 0.5;
      } else {
        s.opacity = Math.min(1, Math.max(0.5, dist / (s.size * 1.5)));
      }

      if (s.mode === "target") {
        if (dist > 0.001) {
          dx /= dist;
          dy /= dist;
        } else {
          dx = dy = 0;
        }
      } else {
        dx = s.randomDirX;
        dy = s.randomDirY;
      }

      const wobble = Math.sin(s.wobbleTime * 3) * 0.3;
      const wx = -dy * wobble;
      const wy = dx * wobble;

      if (martSlideActive[0]) {
        const mx = dx + wx;
        const my = dy + wy;

        const len = Math.hypot(mx, my) || 1;
        const ax = mx / len;
        const ay = my / len;

        s.vx += ax * s.accel * dt;
        s.vy += ay * s.accel * dt;

        const dot = s.vx * ax + s.vy * ay;

        s.vx *= s.friction;
        s.vy *= s.friction;

        if (dot < 0) {
          s.vx *= s.overshootBrake;
          s.vy *= s.overshootBrake;
        }

        const speed = Math.hypot(s.vx, s.vy);
        if (speed > s.maxSpeed) {
          const s = s.maxSpeed / speed;
          s.vx *= s;
          s.vy *= s;
        }

        s.x += s.vx * dt;
        s.y += s.vy * dt;
      } else {
        s.vx = 0;
        s.vy = 0;

        s.x += (dx + wx) * s.speed * dt;
        s.y += (dy + wy) * s.speed * dt;
      }

      if (!soundStopped) {
        if (dist <= 1000) {
          if (!s.sound)
            s.sound = playSound(
              s.martSlided
                ? `./ASSET/Sound/Enemies/Mart/Mart_-_Slide_(loop).ogg`
                : `./ASSET/Sound/Enemies/WaterPlanet/Water_Planet_Ambience.ogg`,
              undefined,
              undefined,
              undefined,
              () => {
                s.sound = null;
              },
            );
        } else {
          if (s.sound) {
            s.sound();
            s.sound = null;
          }
        }
      } else {
        if (s.sound) {
          s.sound();
          s.sound = null;
        }
      }
    }
    applyMutualRepulsion(dt);
  }

  function draw(ctx) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;

    let s = state.blueMart;
    ctx.save();
    ctx.globalAlpha = s.opacity;
    {
      ctx.save();
      ctx.translate(Math.round(s.x), Math.round(s.y));
      ctx.rotate(s.ovalRotation);
      const w = s.size * 0.9;
      const h = s.size;
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(w, h) / 2);
      grad.addColorStop(0, "rgba(0,0,255,0)");
      grad.addColorStop(0.5, "rgba(0,0,255,0)");
      grad.addColorStop(1, "rgba(0,0,255,0.5)");
      ctx.beginPath();
      ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }
    ESP(s.x, s.y, s.size, "mart");
    if (s.enemy && s.enemy.complete && s.enemy.naturalWidth > 0) {
      ctx.drawImage(
        s.enemy,
        Math.round(s.x - s.size * 0.6),
        Math.round(s.y - s.size * 0.65),
        Math.round(s.size * 1.2),
        Math.round(s.size * 1.2),
      );
    }
    ctx.restore();

    s = state.pinkMart;
    ctx.save();
    ctx.globalAlpha = s.opacity;
    {
      ctx.save();
      ctx.translate(Math.round(s.x), Math.round(s.y));
      ctx.rotate(s.ovalRotation);
      const w = s.size * 0.9;
      const h = s.size;
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(w, h) / 2);
      grad.addColorStop(0, "rgba(255,0,255,0)");
      grad.addColorStop(0.5, "rgba(255,0,255,0)");
      grad.addColorStop(1, "rgba(255,0,255,0.5)");
      ctx.beginPath();
      ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }
    ESP(s.x, s.y, s.size, "mart");
    if (s.enemy && s.enemy.complete && s.enemy.naturalWidth > 0) {
      ctx.drawImage(
        s.enemy,
        Math.round(s.x - s.size * 0.6),
        Math.round(s.y - s.size * 0.65),
        Math.round(s.size * 1.2),
        Math.round(s.size * 1.2),
      );
    }
    ctx.restore();
  }

  const unregister = host.register({ update, draw, name: "WaterPlanet" });
  return () => {
    unregister();
    const index = waterPlanetPositions.indexOf(state);
    if (index !== -1) waterPlanetPositions.splice(index, 1);
  };
}
