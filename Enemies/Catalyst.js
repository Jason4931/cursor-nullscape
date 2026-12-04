import { death, mouse } from "../entityHost.js";
import {
  despawnCatalyst,
  moveCamera,
  playSound,
  beaconed,
  collectedCount,
  setGiftMultiplier,
  uldm,
  ESP,
  WORLD_WIDTH,
  WORLD_HEIGHT,
} from "../main.js";
import { createAssetReady } from "./assetReady.js";

const CatalystOptim = [];
const Catalyst_Shock = [];
const assetsReady = createAssetReady("Catalyst", CatalystOptim);
async function loadAssets() {
  if (CatalystOptim.length) return;
  const loadBatch = async (target, folder, count) => {
    const promises = [];
    for (let i = 1; i <= count; i++) {
      const img = new Image();
      target.push(img);
      promises.push(
        new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
          img.src = `./ASSET/Enemies/Catalyst/${folder}/Layer ${i}.png`;
        }),
      );
    }
    await Promise.all(promises);
  };
  await loadBatch(CatalystOptim, "CatalystOptim", 8);
  loadBatch(Catalyst_Shock, "Catalyst_Shock", 4);
}

export let catalystPos = { x: 0, y: 0 };
export function setup(host) {
  loadAssets();
  const state = {
    phase: "initDarken",

    x: -1000,
    y: -1000,

    layers: CatalystOptim,
    enemy: null,
    layer: 0,
    layerChange: false,
    timer: 0,
    totalTimer: 0,
    nextScream: 14 + Math.random(),
    randomLaughT: 0,
    randomLaugh: 6 + Math.random() * 5,

    cycleTime: 0,
    cycleDuration: 0.5,

    auraTimer: 0,
    screaming: false,

    dashFromX: 0,
    dashFromY: 0,
    dashToX: 0,
    dashToY: 0,
    dashStarted: false,
    camShakeX: 0,
    camShakeY: 0,
    MAX_DASH_DIST: 800,

    beaconWaveRadius: 0,
    beaconWaveOpacity: 1,
    beaconTime: 0,

    squares: [
      {
        w: 50 + Math.random() * 200,
        h: 50 + Math.random() * 200,
        offsetX: (Math.random() - 0.5) * 200,
        offsetY: (Math.random() - 0.5) * 200,
      },
      {
        w: 50 + Math.random() * 200,
        h: 50 + Math.random() * 200,
        offsetX: (Math.random() - 0.5) * 200,
        offsetY: (Math.random() - 0.5) * 200,
      },
      {
        w: 50 + Math.random() * 200,
        h: 50 + Math.random() * 200,
        offsetX: (Math.random() - 0.5) * 200,
        offsetY: (Math.random() - 0.5) * 200,
      },
    ],
    pellets: [],
    extraTrail: [],
  };

  const BODY_RADIUS = 80;
  const PELLET_RADIUS = 12;

  function randNearCursor(r = 600) {
    const a = Math.random() * Math.PI * 2;
    const d = r * 0.75 + Math.random() * r * 0.25;
    return {
      x: mouse.x + Math.cos(a) * d,
      y: mouse.y + Math.sin(a) * d,
    };
  }

  function spawnPellet(x, y, vx, vy) {
    state.pellets.push({
      x,
      y,
      vx,
      vy,
      life: 10,
    });
  }

  function pelletToCursor(random = false) {
    let dx = mouse.x - state.x;
    let dy = mouse.y - state.y;
    let d = Math.hypot(dx, dy) || 1;

    if (random) {
      const a = Math.random() * Math.PI * 2;
      dx = Math.cos(a);
      dy = Math.sin(a);
      d = 1;
    }

    spawnPellet(
      state.x,
      state.y,
      (dx / d - 0.1 + Math.random() * 0.2) * 330,
      (dy / d - 0.1 + Math.random() * 0.2) * 330,
    );
  }

  function checkDeath(x, y, r) {
    const dx = mouse.x - x;
    const dy = mouse.y - y;
    if (dx * dx + dy * dy <= r * r) death("Catalyst", "#660000");
  }

  function update(dt) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;
    if (despawnCatalyst) return;

    if (state.phase === "initDarken" && state.timer < dt) {
      playSound(
        "./ASSET/Sound/Enemies/Catalyst/Level100Start_Final.ogg",
        undefined,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    if (beaconed) {
      state.phase = "scream";
      state.screaming = true;
      state.timer = 0;
      state.beaconWaveRadius += dt * 2000;
      if (state.beaconWaveRadius > 1000) {
        state.beaconWaveRadius = 1000;
        state.beaconWaveOpacity -= 0.1;
      }
    }

    for (let i = state.extraTrail.length - 1; i >= 0; i--) {
      const p = state.extraTrail[i];
      p.t += dt;

      if (p.t < 0.75) {
        const k = p.t / 0.75;
        const eased = 1 - (1 - k) * (1 - k);

        p.x = p.sx + (p.tx - p.sx) * eased;
        p.y = p.sy + (p.ty - p.sy) * eased;
      }

      if (p.t >= 1) {
        state.extraTrail.splice(i, 1);
      }
    }
    if (state.screaming) {
      state.extraTrail.push({
        x: state.x,
        y: state.y,
        sx: state.x,
        sy: state.y,
        tx: state.x + (Math.random() - 0.5) * 500,
        ty: state.y + (Math.random() - 0.5) * 500,
        t: 0,
      });
    }

    catalystPos = { x: state.x, y: state.y };
    state.layer++;
    if (state.layer > state.layers.length) state.layer = 1;
    state.enemy = state.layers[state.layer - 1];

    for (let i = state.pellets.length - 1; i >= 0; i--) {
      const p = state.pellets[i];

      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const d = Math.hypot(dx, dy) || 1;

      p.vx += (dx / d) * 18 * dt;
      p.vy += (dy / d) * 18 * dt;

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      checkDeath(p.x, p.y, PELLET_RADIUS);

      if (p.life <= 0) state.pellets.splice(i, 1);
    }

    state.timer += dt;
    if (state.phase === "chase") state.totalTimer += dt;
    state.randomLaughT += dt;
    if (state.randomLaughT >= state.randomLaugh) {
      state.randomLaughT = 0;
      state.randomLaugh = 5 + Math.random() * 5;
      playSound(
        "./ASSET/Sound/Enemies/Catalyst/CataLaughter.mp3",
        undefined,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    if (state.phase === "initDarken") {
      setGiftMultiplier(0.5);
      if (state.timer >= 3) {
        state.timer = 0;
        state.phase = "waitSpawn";
      }
      return;
    }

    if (state.phase === "waitSpawn") {
      setGiftMultiplier(0.5);
      if (state.timer >= 7) {
        setGiftMultiplier(1);
        const p = randNearCursor();
        state.x = p.x;
        state.y = p.y;
        state.timer = 0;
        state.phase = "scream";
        state.screaming = true;
        playSound(
          Math.random() < 0.5
            ? "./ASSET/Sound/Enemies/Catalyst/CataScream_v1.mp3"
            : "./ASSET/Sound/Enemies/Catalyst/CataScream_v2.mp3",
          undefined,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
      return;
    }

    const dxEnemy = mouse.x - state.x;
    const dyEnemy = mouse.y - state.y;
    const distEnemy = Math.hypot(dxEnemy, dyEnemy);

    const FORCE_SCREAM_RADIUS = 3000;

    if (state.phase !== "scream" && distEnemy > FORCE_SCREAM_RADIUS) {
      state.totalTimer = 0;
      state.phase = "scream";
      state.nextScream = 14 + Math.random();
      playSound(
        Math.random() < 0.5
          ? "./ASSET/Sound/Enemies/Catalyst/CataScream_v1.mp3"
          : "./ASSET/Sound/Enemies/Catalyst/CataScream_v2.mp3",
        undefined,
        undefined,
        undefined,
        undefined,
        "50",
      );
      state.timer = 0;
      state.screaming = true;
      state.cycleDuration *= 0.99;

      const p = randNearCursor();
      state.x = p.x;
      state.y = p.y;

      return;
    }

    if (state.phase === "scream") {
      state.auraTimer += dt * 6;

      const nx = -20 + Math.random() * 40;
      const ny = -20 + Math.random() * 40;

      moveCamera(-state.camShakeX, -state.camShakeY, true);

      moveCamera(nx, ny, true);

      state.camShakeX = nx;
      state.camShakeY = ny;

      if (state.timer >= 3) {
        state.timer = 0;
        state.phase = "chase";
        state.screaming = false;
        state.cycleTime = 0;
        state.dashStarted = false;
      }
      return;
    }

    state.cycleTime += dt;

    const t0 = 0.25 * state.cycleDuration;
    const t1 = t0 + 0.25 * state.cycleDuration;
    const t2 = t1 + 0.125 * state.cycleDuration;
    const t3 = t2 + 0.125 * state.cycleDuration;
    const t4 = t3 + 0.25 * state.cycleDuration;

    if (state.cycleTime < t0) {
      if (!state.dashStarted) {
        const p = randNearCursor();

        state.dashFromX = state.x;
        state.dashFromY = state.y;

        let dx = p.x - state.dashFromX;
        let dy = p.y - state.dashFromY;

        if (collectedCount >= 12500) {
          state.MAX_DASH_DIST = 10000;
          if (!state.layerChange) {
            state.layers = Catalyst_Shock;
            state.layer = state.layers.length;
            state.layerChange = true;
            setTimeout(() => {
              state.layers = CatalystOptim;
              state.layer = state.layers.length;
            }, 3000);
          }
        }
        const d = Math.hypot(dx, dy) || 1;

        if (d > state.MAX_DASH_DIST) {
          dx = (dx / d) * state.MAX_DASH_DIST;
          dy = (dy / d) * state.MAX_DASH_DIST;
        }

        state.dashToX = state.dashFromX + dx;
        state.dashToY = state.dashFromY + dy;

        state.dashStarted = true;
        playSound(
          "./ASSET/Sound/Enemies/Catalyst/CataDash.mp3",
          undefined,
          undefined,
          undefined,
          undefined,
          "50",
        );
        state.squares = [
          {
            w: 50 + Math.random() * 200,
            h: 50 + Math.random() * 200,
            offsetX: (Math.random() - 0.5) * 200,
            offsetY: (Math.random() - 0.5) * 200,
          },
          {
            w: 50 + Math.random() * 200,
            h: 50 + Math.random() * 200,
            offsetX: (Math.random() - 0.5) * 200,
            offsetY: (Math.random() - 0.5) * 200,
          },
          {
            w: 50 + Math.random() * 200,
            h: 50 + Math.random() * 200,
            offsetX: (Math.random() - 0.5) * 200,
            offsetY: (Math.random() - 0.5) * 200,
          },
        ];
      }

      const k = state.cycleTime / t0;
      const e = k * (2 - k);

      state.x = state.dashFromX + (state.dashToX - state.dashFromX) * e;
      state.y = state.dashFromY + (state.dashToY - state.dashFromY) * e;
    } else if (state.cycleTime < t1 && !state.fired1) {
      pelletToCursor(false);
      state.fired1 = true;
    } else if (state.cycleTime < t2 && !state.fired2) {
      pelletToCursor(true);
      state.fired2 = true;
    } else if (state.cycleTime < t3 && !state.fired3) {
      pelletToCursor(true);
      state.fired3 = true;
    } else if (state.cycleTime < t4 && !state.fired4) {
      pelletToCursor(false);
      state.fired4 = true;
    }

    if (state.cycleTime >= state.cycleDuration) {
      state.cycleTime = 0;
      state.dashStarted = false;
      state.fired1 = state.fired2 = state.fired3 = state.fired4 = false;
    }

    if (state.totalTimer >= state.nextScream) {
      state.totalTimer = 0;
      state.phase = "scream";
      state.nextScream = 14 + Math.random();
      playSound(
        Math.random() < 0.5
          ? "./ASSET/Sound/Enemies/Catalyst/CataScream_v1.mp3"
          : "./ASSET/Sound/Enemies/Catalyst/CataScream_v2.mp3",
        undefined,
        undefined,
        undefined,
        undefined,
        "50",
      );
      state.timer = 0;
      state.screaming = true;
      state.cycleDuration *= 0.99;
      const p = randNearCursor();
      state.x = p.x;
      state.y = p.y;
    }

    checkDeath(state.x, state.y, BODY_RADIUS);
  }

  function draw(ctx) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;
    if (despawnCatalyst) return;
    ctx.save();

    if (state.phase === "initDarken") {
      const t = state.timer;
      const a = t < 1 ? t : t > 2 ? 3 - t : 1;

      const mx = Math.round(mouse.x);
      const my = Math.round(mouse.y);

      const g = ctx.createRadialGradient(mx, my, 0, mx, my, 800);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, `rgba(0,0,0,${a})`);

      ctx.fillStyle = g;
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    }

    if (beaconed) {
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(Math.round(state.x), Math.round(state.y));

        const rx = 320;
        const ry = 30;
        const rot = Math.random() * Math.PI;

        ctx.rotate(rot);

        ctx.shadowBlur = 0;
        ctx.fillStyle = "#000";

        ctx.beginPath();
        const points = 24;
        for (let i = 0; i <= points; i++) {
          const a = (i / points) * Math.PI * 2;

          const distortion = 0.6 + Math.random() * 0.2;

          const x = Math.cos(a) * rx * distortion;
          const y = Math.sin(a) * ry * distortion;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.closePath();
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = "#111";
        ctx.stroke();

        ctx.restore();
      }
    }

    if (!uldm) {
      for (const p of state.extraTrail) {
        let r;

        if (p.t < 0.75) {
          r = 25;
        } else {
          const k = (p.t - 0.75) / 0.25;
          const eased = k * k;
          r = 25 * (1 - eased);
        }

        const glow = 25;
        const grad = ctx.createRadialGradient(p.x, p.y, r, p.x, p.y, r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + glow, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of state.extraTrail) {
        let r;

        if (p.t < 0.75) {
          r = 25;
        } else {
          const k = (p.t - 0.75) / 0.25;
          const eased = k * k;
          r = 25 * (1 - eased);
        }

        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(
          Math.round(p.x),
          Math.round(p.y),
          Math.round(r),
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }

    if (state.screaming) {
      const sx = Math.round(state.x);
      const sy = Math.round(state.y);

      for (let i = 0; i < 4; i++) {
        const r = Math.round((state.auraTimer * 250 + i * 200) % 2200);
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
        g.addColorStop(0, `rgba(0,0,0,${beaconed ? 0.1 : 0.35})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      }

      const speed = beaconed ? 1 : 0.5;
      const maxR = beaconed ? 300 : 3000;
      const r = Math.round((state.auraTimer * speed * maxR) % maxR);

      if (r > 1) {
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);

        g.addColorStop(0.0, "rgba(0,0,0,0)");
        g.addColorStop(0.49, "rgba(0,0,0,0)");
        g.addColorStop(0.5, "rgba(140,255,220,0.32)");
        g.addColorStop(0.675, "rgba(90,210,255,0.22)");
        g.addColorStop(0.8, "rgba(200,150,255,0.15)");
        g.addColorStop(0.925, "rgba(120,255,190,0.07)");
        g.addColorStop(1.0, "rgba(0,0,0,0)");

        ctx.fillStyle = g;
        ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      }
    }

    if (beaconed && state.beaconWaveRadius > 1) {
      const sx = Math.round(state.x);
      const sy = Math.round(state.y);
      const r = state.beaconWaveRadius;

      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);

      g.addColorStop(0.0, "rgba(0,0,0,0)");
      g.addColorStop(0.99, `rgba(0,0,0,${state.beaconWaveOpacity})`);
      g.addColorStop(1.0, "rgba(0,0,0,0)");

      ctx.fillStyle = g;
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    }

    if (!beaconed && state.layers != Catalyst_Shock && !uldm) {
      for (let i = 0; i < 3; i++) {
        ctx.save();

        ctx.globalAlpha = Math.random() < 0.1 ? 0 : 1;
        ctx.fillStyle = "black";
        ctx.fillRect(
          state.x - state.squares[i].w / 2 + state.squares[i].offsetX,
          state.y - state.squares[i].h / 2 + state.squares[i].offsetY,
          state.squares[i].w,
          state.squares[i].h,
        );

        ctx.restore();
      }
    }
    ESP(state.x, state.y, 200, "catalyst");
    if (state.enemy && state.enemy.complete && state.enemy.naturalWidth > 0) {
      ctx.drawImage(
        state.enemy,
        Math.round(state.x - 100),
        Math.round(state.y - 100),
        200,
        200,
      );
    }

    for (const p of state.pellets) {
      ctx.save();
      ctx.translate(
        Math.round(p.x + (-5 + Math.random() * 10)),
        Math.round(p.y + (-5 + Math.random() * 10)),
      );
      if (!uldm) {
        ctx.fillStyle = Math.random() < 0.5 ? "#111" : "#000";
        ctx.beginPath();
        ctx.arc(0, 0, PELLET_RADIUS, 0, Math.PI * 2);
        ctx.fill();
      }
      if (state.enemy && state.enemy.complete && state.enemy.naturalWidth > 0) {
        ctx.drawImage(
          state.enemy,
          -PELLET_RADIUS / 2,
          -PELLET_RADIUS / 2,
          PELLET_RADIUS,
          PELLET_RADIUS,
        );
      }
      ctx.restore();
    }

    ctx.restore();
  }

  return host.register({ update, draw, name: "Catalyst" });
}
