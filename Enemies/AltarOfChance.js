import { mouse } from "../entityHost.js";
import {
  pickRandomPlaced4or5,
  activateChance,
  entityCanvas2,
  getCameraPos,
  collectedCount,
  onCelestial,
  playSound,
  altarWishCount,
} from "../main.js";

import { createAssetReady } from "./assetReady.js";

const altar = new Image();
const altarHigh = new Image();
const altarTweak = new Image();
const assetsReady = createAssetReady(
  "AltarOfChance",
  altar,
  altarHigh,
  altarTweak,
);
function loadAssets() {
  altar.src = "./ASSET/Misc/AltarOfChance.png";
  altarHigh.src = "./ASSET/Misc/AltarOfChanceHigh.png";
  altarTweak.src = "./ASSET/Misc/AltarOfChanceTweak.png";
}

export function setup(host, hardMode) {
  loadAssets();
  const state = {
    opacity: 1,
    x: 0,
    y: 0,
    size: 200,
    timer: 0,
    nextDelay: 19 + Math.random(),
    result: null,
    resultTweak: null,
    resultDet: null,
    resultDetTweak: null,
    resultTimer: 0,
    resultMode: "normal",
    mode: "normal",
    arrowOpacity: 1,
  };

  const RESULT_TEXT = {
    0: "No Tripmines For 1 Minute",
    1: `+{}x Gift Multiplier Increase`,
    2: "Flesh BEGONE",
    3: "Extra Shield",
    4: "Martpocalypse",
    5: "2 Random Enemies",
    6: "Mart and Springer",
    7: "It's Here",
    8: "{}% Less Jump Pads",
    9: "{}% More Seamines",
    10: "Oops, all Flesh!",
    11: "-0.25x Gift Multiplier",
    12: "Oh The Symphony (1 instrument)",
    100: "No Downsides",
  };
  const RESULT_TEXT_HIGH = {
    0: "No Tripmines For 1 Minute",
    1: "+{}x Gift Multiplier Increase",
    2: "Flesh BEGONE",
    3: "Extra Shield",
    4: "Martpocalypse",
    5: "4 Random Enemies",
    6: "Mart and Springer",
    7: "It's Here",
    8: "{}% Less Jump Pads",
    9: "{}% More Seamines",
    10: "Oops, all Flesh!",
    11: "-0.5x Gift Multiplier",
    12: "Oh The Symphony (2 instruments)",
    100: "No Downsides",
  };
  const RESULT_TEXT_TWEAK = {
    0: null,
    1: "+{}x Gift Multiplier Increase",
    2: "Flesh BEGONE",
    3: "Extra Shield",
    4: "Martpocalypse",
    5: "2 Random Enemies",
    6: "Mart and Springer",
    7: "It's Here",
    8: "{}% Less Jump Pads",
    9: "{}% More Seamines",
    10: "Oops, all Flesh!",
    11: "-0.25x Gift Multiplier",
    12: "Oh The Symphony (1 instrument)",
    100: "No Downsides",
  };

  const pos = pickRandomPlaced4or5(1000);
  state.x = pos.x;
  state.y = pos.y;

  function teleport() {
    const p = pickRandomPlaced4or5(1000);
    state.x = p.x;
    state.y = p.y;
    state.timer = 0;
    const randMode = Math.random();
    state.mode = randMode < 0.25 ? "high" : randMode < 0.5 ? "tweak" : "normal";
    state.nextDelay = 19 + Math.random();
    state.arrowOpacity = 1;
  }

  function onClick(e) {
    if (collectedCount >= 10000 || onCelestial) return;
    const rect = entityCanvas2.getBoundingClientRect();
    const clientX = Number.isFinite(e.clientX) ? e.clientX : mouse._clientX;
    const clientY = Number.isFinite(e.clientY) ? e.clientY : mouse._clientY;
    const cam = getCameraPos();
    const mx =
      (clientX - rect.left) * (entityCanvas2.width / rect.width) + cam.x;
    const my =
      (clientY - rect.top) * (entityCanvas2.height / rect.height) + cam.y;
    const left = state.x - state.size * 0.15;
    const right = state.x + state.size * 0.15;
    const top = state.y - state.size;

    if (mx >= left && mx <= right && my >= top && my <= state.y) {
      if (state.mode == "tweak") {
        const resPos = activateChance(state.mode, "positive");
        const resNeg = activateChance(state.mode, "negative");
        state.result = resPos[0];
        state.resultTweak = resNeg[0];
        if (resPos[1] != null) {
          state.resultDet = resPos[1];
        }
        if (resNeg[1] != null) {
          state.resultDetTweak = resNeg[1];
        }
      } else {
        const res = activateChance(state.mode);
        state.result = res[0];
        if (res[1] != null) {
          state.resultDet = res[1];
        }
      }
      playSound("./ASSET/Sound/Global/Main_Altar_sfx.ogg");
      state.resultMode = state.mode;
      state.resultTimer = 0;
      teleport();
    }
  }

  entityCanvas2.addEventListener("click", onClick);
  window.addEventListener("keydown", (e) => {
    if (e.key == "Enter" || e.key.toLowerCase() == "f") {
      onClick(e);
    }
  });

  function update(dt) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;
    if (collectedCount >= 10000 || onCelestial) return;

    state.timer += dt;
    if (state.result !== null) {
      state.resultTimer += dt;
      if (state.resultTimer >= 4) {
        state.result = null;
        state.resultTweak = null;
        state.resultTimer = 0;
      }
    }
    if (state.arrowOpacity > 0) {
      state.arrowOpacity -= dt;
      if (state.arrowOpacity < 0) state.arrowOpacity = 0;
    }

    if (state.timer <= 1) {
      state.opacity = 0;
    } else if (state.timer <= state.nextDelay - 1) {
      state.opacity = Math.min(1, state.timer - 1);
    } else {
      state.opacity = Math.max(0, state.nextDelay - state.timer);
    }

    if (state.timer >= state.nextDelay) {
      teleport();
    }
  }

  function draw(ctx) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;
    if (collectedCount >= 10000 || onCelestial) return;

    ctx.save();
    ctx.globalAlpha = state.opacity;

    const size = Math.round(state.size);
    ctx.drawImage(
      state.mode == "high"
        ? altarHigh
        : state.mode == "tweak"
          ? altarTweak
          : altar,
      Math.round(state.x - size * 0.15),
      Math.round(state.y - size),
      size * 0.3,
      size,
    );

    const camera = getCameraPos();
    const screenLeft = camera.x;
    const screenTop = camera.y;
    const screenRight = screenLeft + entityCanvas2.width;
    const screenBottom = screenTop + entityCanvas2.height;
    const altarLeft = state.x - size * 0.15;
    const altarRight = state.x + size * 0.15;
    const altarTop = state.y - size;
    const altarBottom = state.y;
    const offscreen =
      altarRight < screenLeft ||
      altarLeft > screenRight ||
      altarBottom < screenTop ||
      altarTop > screenBottom;

    if (offscreen) {
      const centerX = screenLeft + entityCanvas2.width / 2;
      const centerY = screenTop + entityCanvas2.height / 2;
      const dx = state.x - centerX;
      const dy = state.y - centerY;
      const scale = Math.min(
        (entityCanvas2.width / 2 - 48) / Math.abs(dx || 0.000001),
        (entityCanvas2.height / 2 - 48) / Math.abs(dy || 0.000001),
      );
      const markerX = centerX + dx * scale;
      const markerY = centerY + dy * scale;
      const radius = 18;

      ctx.save();
      ctx.globalAlpha = state.opacity;
      ctx.beginPath();
      ctx.moveTo(markerX, markerY - radius);
      ctx.lineTo(markerX + radius, markerY);
      ctx.lineTo(markerX, markerY + radius);
      ctx.lineTo(markerX - radius, markerY);
      ctx.closePath();
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 3;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (state.result !== null && state.resultTimer > 0) {
      const cam = getCameraPos();

      const boxHeight = 100;

      const screenW = window.innerWidth;
      const screenH = window.innerHeight;

      const boxX = cam.x + screenW * 0.25;
      const boxY = cam.y + screenH - boxHeight * 1.5;

      let alpha = 1;
      if (state.resultTimer < 0.5) {
        alpha = state.resultTimer / 0.5;
      } else if (state.resultTimer > 3.5) {
        alpha = (4 - state.resultTimer) / 0.5;
      }
      ctx.globalAlpha = alpha;

      ctx.fillStyle = "#0a3cff80";
      ctx.fillRect(boxX, boxY, screenW * 0.5, boxHeight);
      ctx.strokeStyle = "#0a3cff";
      ctx.strokeRect(boxX, boxY, screenW * 0.5, boxHeight);

      ctx.strokeStyle = "#0a3cff";
      ctx.lineWidth = 2;

      ctx.font = "30px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ff0";
      ctx.strokeText(
        "Altar of Chance",
        boxX + screenW * 0.25,
        boxY + boxHeight / 2 - 15,
      );
      ctx.fillText(
        "Altar of Chance",
        boxX + screenW * 0.25,
        boxY + boxHeight / 2 - 15,
      );

      ctx.font = "20px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff";
      if (state.resultTweak == null) {
        let text =
          state.resultMode == "high"
            ? RESULT_TEXT_HIGH[state.result]
            : RESULT_TEXT[state.result];
        if (text.includes("{}")) {
          text = text.replace("{}", state.resultDet);
        }
        let wished = text.includes("No Downsides");
        ctx.strokeText(
          `${text}${wished ? ` (${altarWishCount} Wishes left)` : ""}`,
          boxX + screenW * 0.25,
          boxY + boxHeight / 2 + 20,
        );
        ctx.fillText(
          `${text}${wished ? ` (${altarWishCount} Wishes left)` : ""}`,
          boxX + screenW * 0.25,
          boxY + boxHeight / 2 + 20,
        );
      } else {
        let text1 = RESULT_TEXT_TWEAK[state.result];
        let text2 = RESULT_TEXT_TWEAK[state.resultTweak];
        if (text1.includes("{}")) {
          text1 = text1.replace("{}", state.resultDet);
        }
        if (text2.includes("{}")) {
          text2 = text2.replace("{}", state.resultDetTweak);
        }
        let wished = text2.includes("No Downsides");
        ctx.strokeText(
          `${text1} and ${text2}${wished ? ` (${altarWishCount} Wishes left)` : ""}`,
          boxX + screenW * 0.25,
          boxY + boxHeight / 2 + 20,
        );
        ctx.fillText(
          `${text1} and ${text2}${wished ? ` (${altarWishCount} Wishes left)` : ""}`,
          boxX + screenW * 0.25,
          boxY + boxHeight / 2 + 20,
        );
      }
    }

    ctx.restore();
  }

  const unregister = host.register({ update, draw, name: "AltarOfChance" });

  return () => {
    entityCanvas2.removeEventListener("click", onClick);
    unregister();
  };
}
