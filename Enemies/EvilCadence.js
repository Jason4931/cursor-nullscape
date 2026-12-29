import { death, mouse } from "../entityHost.js";
import {
  pickRandomPlaced4or5,
  moveCamera,
  playSound,
  uldm,
  WORLD_WIDTH,
  WORLD_HEIGHT,
} from "../main.js";
import { createAssetReady } from "./assetReady.js";

const INSTRUMENT_SOUND_RANGE = 1000;
const Cadence_idle_patch_5 = [];
const Cadence_enraged_opening = [];
const CadenceEnragedPatch5 = [];
const violin = new Image();
const harp = new Image();
const assetsReady = createAssetReady(
  "EvilCadence",
  Cadence_idle_patch_5,
  violin,
  harp,
);
async function loadAssets() {
  if (Cadence_idle_patch_5.length) return;
  const loadBatch = async (target, folder, count) => {
    const promises = [];
    for (let i = 1; i <= count; i++) {
      const img = new Image();
      target.push(img);
      promises.push(
        new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
          img.src = `./ASSET/Enemies/Cadence/${folder}/Layer ${i}.png`;
        }),
      );
    }
    await Promise.all(promises);
  };
  await loadBatch(Cadence_idle_patch_5, "Cadence_idle_patch_5", 12);
  loadBatch(Cadence_enraged_opening, "Cadence_enraged_opening", 10);
  loadBatch(CadenceEnragedPatch5, "CadenceEnragedPatch5", 24);
  violin.src = "./ASSET/Misc/Violin.png";
  harp.src = "./ASSET/Misc/Harp.png";
}

export function setup(host, hardMode) {
  loadAssets();

  const state = {
    x: WORLD_WIDTH / 2 - 200,
    y: WORLD_HEIGHT / 2 - 200,
    layers: Cadence_idle_patch_5,
    enemy: null,
    layer: 0,
    layerChange: [false, false],
    layerspeed: 100,

    mode: "idle",
    timer: 0,
    nextDelay: 0,

    phase: 0,
    instruments: [],

    agroTimer: 0,

    soundState: 0,
    sound: null,
    instrumentSounds: [null, null, null],
  };

  const SPAWN_MIN = 9.5;
  const SPAWN_MAX = 10.5;
  const AGRO_SPEED = hardMode ? 1350 : 900;
  const PICKUP_RADIUS = 56;

  function rollDelay() {
    state.nextDelay = SPAWN_MIN + Math.random() * (SPAWN_MAX - SPAWN_MIN);
    state.timer = 0;
  }

  function spawnInstrument() {
    playSound(
      "./ASSET/Sound/Enemies/Cadence/Cad_Instrument.wav",
      undefined,
      undefined,
      undefined,
      undefined,
      true,
    );
    const pos = pickRandomPlaced4or5(500);
    state.instruments.push({
      x: pos.x,
      y: pos.y,
      img: Math.random() < 0.5 ? violin : harp,
    });
  }

  function instrumentCollected() {
    state.phase++;

    if (state.phase >= (hardMode ? 3 : 4)) {
      state.phase = hardMode ? 3 : 4;

      state.mode = "agro";
      state.agroTimer = 60;

      playSound(
        "./ASSET/Sound/Enemies/Cadence/Cadence_ChaseImpact.ogg",
        undefined,
        undefined,
        undefined,
        undefined,
        true,
      );

      if (!state.layerChange[0]) {
        state.layers = Cadence_enraged_opening;
        state.layer = state.layers.length;
        state.layerChange[0] = true;
        state.layerChange[1] = false;

        setTimeout(() => {
          state.layers = CadenceEnragedPatch5;
          state.layer = state.layers.length;
        }, 500);
      }
    }

    rollDelay();
  }

  function update(dt) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;
    state.layerspeed += dt;
    if (
      state.layerspeed >= 1 / Math.pow(state.phase + 1, 2) ||
      state.mode == "agro"
    ) {
      state.layer++;
      if (state.layer > state.layers.length) state.layer = 1;
      state.enemy = state.layers[state.layer - 1];
      state.layerspeed = 0;
    }

    state.timer += dt;

    for (let i = state.instruments.length - 1; i >= 0; i--) {
      const it = state.instruments[i];
      const dx = it.x - mouse.x;
      const dy = it.y - mouse.y;
      if (it.pickedUp) {
        it.pickTimer += dt;
        if (it.pickTimer >= 1) {
          const idx = state.instruments.indexOf(it);
          if (idx !== -1) state.instruments.splice(idx, 1);
        }
        if (state.instrumentSounds[i]) {
          state.instrumentSounds[i]();
          state.instrumentSounds[i] = null;
        }
      } else {
        if (dx * dx + dy * dy < PICKUP_RADIUS * PICKUP_RADIUS) {
          it.pickedUp = true;
          it.pickTimer = 0;
          if (it.img === harp)
            playSound("./ASSET/Sound/Enemies/Cadence/CollectHarp.wav");
          else playSound("./ASSET/Sound/Enemies/Cadence/CollectViolin.wav");
          instrumentCollected();
        }
        const inSoundRange =
          dx * dx + dy * dy <= INSTRUMENT_SOUND_RANGE * INSTRUMENT_SOUND_RANGE;
        if (!inSoundRange && state.instrumentSounds[i]) {
          state.instrumentSounds[i]();
          state.instrumentSounds[i] = null;
        } else if (inSoundRange && !state.instrumentSounds[i]) {
          state.instrumentSounds[i] = playSound(
            `./ASSET/Sound/Enemies/Cadence/${it.img === harp ? "Harp" : "Violin"}Ambience.wav`,
            undefined,
            undefined,
            undefined,
            () => {
              state.instrumentSounds[i] = null;
            },
            "400",
          );
        }
      }
    }

    if (state.mode === "idle") {
      if (state.timer >= state.nextDelay) {
        state.timer = 0;
        state.nextDelay = SPAWN_MIN + Math.random() * (SPAWN_MAX - SPAWN_MIN);

        if (state.phase > 0) {
          state.phase--;
        }

        spawnInstrument();
      }
    }

    if (state.mode === "agro") {
      const dx = mouse.x - state.x;
      const dy = mouse.y - state.y;
      const len = Math.hypot(dx, dy) || 1;

      state.x += (dx / len) * AGRO_SPEED * dt;
      state.y += (dy / len) * AGRO_SPEED * dt;

      if (len < 100) {
        death("Cadence");
      }

      state.agroTimer -= dt;

      if (state.agroTimer <= 0) {
        state.mode = "idle";

        state.phase = 0;
        state.timer = 0;
        rollDelay();

        state.layers = Cadence_idle_patch_5;
        state.layer = state.layers.length;
        state.enemy = state.layers[state.layer - 1];
        state.layerChange[0] = false;
        state.layerChange[1] = true;

        playSound(
          "./ASSET/Sound/Enemies/Cadence/Cadence_ChaseStop.ogg",
          undefined,
          undefined,
          undefined,
          undefined,
          true,
        );
      }
    }

    if (state.mode === "idle") {
      if (state.soundState != state.phase && state.sound) {
        state.sound();
        state.sound = null;
      }
      state.soundState = state.phase;
      if (!state.sound)
        state.sound = playSound(
          `./ASSET/Sound/Enemies/Cadence/Cad_lv${state.phase + (hardMode ? 2 : 1)}.wav`,
          undefined,
          undefined,
          undefined,
          () => {
            state.sound = null;
          },
          true,
        );
    } else {
      if (state.soundState != (hardMode ? 3 : 4) && state.sound) {
        state.sound();
        state.sound = null;
      }
      state.soundState = hardMode ? 3 : 4;
      if (!state.sound)
        state.sound = playSound(
          "./ASSET/Sound/Enemies/Cadence/CadenceChase.ogg",
          undefined,
          undefined,
          undefined,
          () => {
            state.sound = null;
          },
          true,
        );
    }
  }

  const LINK_R = 5;
  const DASH_W = 12;
  const DASH_H = 3;
  const STEP = 14;

  function drawChain(ctx, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 1;

    const angle = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(angle);

    const ropeWidth = LINK_R * 2;

    const grad = ctx.createLinearGradient(0, -ropeWidth / 2, 0, ropeWidth / 2);
    grad.addColorStop(0, "#270000");
    grad.addColorStop(0.5, "#5a0000");
    grad.addColorStop(1, "#270000");

    ctx.fillStyle = grad;
    ctx.fillRect(0, -ropeWidth / 2, dist, ropeWidth);

    if (!uldm) {
      const twistSpacing = 6;
      const twistWidth = ropeWidth * 0.15;

      for (let d = 0; d < dist; d += twistSpacing) {
        const t = d / dist;

        const offset = Math.sin(d * 0.2) * (ropeWidth * 0.25);

        const twistGrad = ctx.createLinearGradient(
          d,
          offset - twistWidth,
          d,
          offset + twistWidth,
        );
        twistGrad.addColorStop(0, "rgba(255,0,0,0)");
        twistGrad.addColorStop(0.5, "rgba(255,0,0,0.25)");
        twistGrad.addColorStop(1, "rgba(255,0,0,0)");

        ctx.fillStyle = twistGrad;
        ctx.fillRect(d, offset - twistWidth, twistSpacing, twistWidth * 2);
      }
    }

    ctx.restore();
  }

  function draw(ctx) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;
    ctx.save();

    if (state.mode === "agro") {
      const strength = 6;
      const sx = (Math.random() * 2 - 1) * strength;
      const sy = (Math.random() * 2 - 1) * strength;
      moveCamera(sx, sy, true);
    }

    const sx = Math.round(state.x);
    const sy = Math.round(state.y);

    for (const it of state.instruments) {
      drawChain(ctx, sx, sy, it.x, it.y);
    }

    if (!uldm) {
      const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, 150);
      grad.addColorStop(0, "rgba(128,0,0,1)");
      grad.addColorStop(0.6, "rgba(128,0,0,1)");
      grad.addColorStop(1, "rgba(128,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, 150, 0, Math.PI * 2);
      ctx.fill();
    }

    const size = state.layers == CadenceEnragedPatch5 ? 400 : 200;
    ctx.save();
    ctx.filter = "sepia(100%) saturate(5000%) hue-rotate(-5deg)";
    if (state.enemy && state.enemy.complete && state.enemy.naturalWidth > 0) {
      ctx.drawImage(state.enemy, sx - size / 2, sy - size / 2, size, size);
    }
    ctx.restore();
    // const exportCanvas = document.createElement("canvas");
    // exportCanvas.width = size;
    // exportCanvas.height = size;
    // const exportCtx = exportCanvas.getContext("2d");
    // exportCtx.filter = "sepia(100%) saturate(2500%) hue-rotate(-5deg)";
    // exportCtx.drawImage(state.enemy, 0, 0, size, size);
    // const a = document.createElement("a");
    // a.download = "cadence.png";
    // a.href = exportCanvas.toDataURL("image/png");
    // a.click();

    for (const it of state.instruments) {
      const ix = Math.round(it.x);
      const iy = Math.round(it.y - 10);

      if (it.pickedUp) {
        const t = it.pickTimer;
        const rOuter = Math.round(40 - 10 * t);
        const rInner = Math.round(15 - 10 * t);
        const alpha = 1 - t;

        ctx.save();
        ctx.globalAlpha = alpha;
        if (!uldm) {
          const g = ctx.createRadialGradient(ix, iy, 0, ix, iy, 50);
          g.addColorStop(0, "rgba(128,0,0,1)");
          g.addColorStop(0.4, "rgba(128,0,0,1)");
          g.addColorStop(1, "rgba(128,0,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ix, iy, 50, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.filter = "sepia(100%) saturate(3000%) hue-rotate(-5deg)";
        ctx.drawImage(it.img, ix - 50, iy - 65, 100, 100);
        ctx.restore();

        if (!uldm) {
          ctx.save();
          ctx.globalAlpha = alpha * 0.5;
          ctx.translate(ix, iy);
          ctx.beginPath();
          ctx.moveTo(0, -rOuter);
          ctx.lineTo(rInner, -rInner);
          ctx.lineTo(rOuter, 0);
          ctx.lineTo(rInner, rInner);
          ctx.lineTo(0, rOuter);
          ctx.lineTo(-rInner, rInner);
          ctx.lineTo(-rOuter, 0);
          ctx.lineTo(-rInner, -rInner);
          ctx.closePath();
          ctx.fillStyle = "red";
          ctx.fill();
          ctx.restore();
        }
      } else {
        if (!uldm) {
          const g = ctx.createRadialGradient(ix, iy, 0, ix, iy, 50);
          g.addColorStop(0, "rgba(128,0,0,1)");
          g.addColorStop(0.4, "rgba(128,0,0,1)");
          g.addColorStop(1, "rgba(128,0,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ix, iy, 50, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.filter = "sepia(100%) saturate(3000%) hue-rotate(-5deg)";
        ctx.drawImage(it.img, ix - 50, iy - 65, 100, 100);
      }
    }

    ctx.restore();
  }

  rollDelay();
  const unregister = host.register({ update, draw, name: "EvilCadence" });
  return unregister;
}
