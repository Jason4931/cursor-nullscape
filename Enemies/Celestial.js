import { death, mouse } from "../entityHost.js";
import { createAssetReady } from "./assetReady.js";
import {
  despawnCelestial,
  getCameraPos,
  canvas,
  moveCamera,
  playSound,
  soundStopped,
  collectedCount,
  startCelestialPhase4,
  setGiftMultiplier,
  uldm,
  WORLD_WIDTH,
  WORLD_HEIGHT,
} from "../main.js";

const CelestialFont = new FontFace(
  "CelestialFont",
  "url(./ASSET/Misc/CelestialFont.ttf)",
);
await CelestialFont.load();
document.fonts.add(CelestialFont);

const CelestialDeathFont = new FontFace(
  "CelestialDeathFont",
  "url(./ASSET/Misc/CelestialDeathFont.ttf)",
);
await CelestialDeathFont.load();
document.fonts.add(CelestialDeathFont);

const bladeCanvas = document.createElement("canvas");
bladeCanvas.width = 2200;
bladeCanvas.height = 2200;
const bctx = bladeCanvas.getContext("2d");
bctx.translate(bladeCanvas.width / 2, bladeCanvas.height / 2);
bctx.beginPath();
bctx.moveTo(-500, 0);
bctx.lineTo(-280, -40);
bctx.lineTo(-240, -240);
bctx.lineTo(-200, -40);
bctx.lineTo(-160, -30);
bctx.lineTo(-80, -40);
bctx.lineTo(30, -100);
bctx.lineTo(15, -65);
bctx.lineTo(80, -40);
bctx.lineTo(1000, 0);
bctx.lineTo(80, 40);
bctx.lineTo(15, 65);
bctx.lineTo(30, 100);
bctx.lineTo(-80, 40);
bctx.lineTo(-160, 30);
bctx.lineTo(-200, 40);
bctx.lineTo(-240, 240);
bctx.lineTo(-280, 40);
bctx.closePath();
bctx.fillStyle = "black";
bctx.fill();
const bladeGlowCanvas = document.createElement("canvas");
bladeGlowCanvas.width = bladeCanvas.width;
bladeGlowCanvas.height = bladeCanvas.height;
const gctx = bladeGlowCanvas.getContext("2d");
for (let i = 40; i >= 4; i -= 4) {
  gctx.filter = `blur(${i}px)`;
  gctx.globalAlpha = 1;
  gctx.drawImage(bladeCanvas, 0, 0);
}
gctx.filter = "none";
gctx.globalCompositeOperation = "source-in";
gctx.fillStyle = "#ff00cc";
gctx.fillRect(0, 0, bladeGlowCanvas.width, bladeGlowCanvas.height);
gctx.globalCompositeOperation = "source-over";

const Celestial_Idle = [];
const Celestial_CutterStart = [];
const Celestial_CutterLoop = [];
const Celestial_CutterEnd = [];
const Celestial_Swing = [];
const Celestial_SwingFlipped = [];
const Celestial_FinalSwing = [];
const assetsReady = createAssetReady("Celestial", Celestial_Idle);
async function loadAssets() {
  if (Celestial_Idle.length) return;
  const loadBatch = async (target, folder, count) => {
    const promises = [];
    for (let i = 1; i <= count; i++) {
      const img = new Image();
      target.push(img);
      promises.push(
        new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
          img.src = `./ASSET/Enemies/Celestial/${folder}/Layer ${i}.png`;
        }),
      );
    }
    await Promise.all(promises);
  };
  await loadBatch(Celestial_Idle, "Celestial_Idle", 25);
  loadBatch(Celestial_CutterStart, "Celestial_CutterStart", 60);
  loadBatch(Celestial_CutterLoop, "Celestial_CutterLoop", 60);
  loadBatch(Celestial_CutterEnd, "Celestial_CutterEnd", 60);
  loadBatch(Celestial_Swing, "Celestial_Swing", 25);
  loadBatch(Celestial_SwingFlipped, "Celestial_SwingFlipped", 25);
  loadBatch(Celestial_FinalSwing, "Celestial_FinalSwing", 25);
}

let phase = 1;
export function setup(
  host,
  casualMode,
  hardMode,
  truePattern = false,
  silenceOnly = false,
) {
  loadAssets();
  const patternFall = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("FALL.");
      },
    },
    {
      duration: casualMode ? 7 : 5.5,
      update: updateSlash,
      draw: drawSlash,
      drawFront: drawSlashFront,
      enter: enterSlash,
      hard: false,
    },
    {
      duration: 3,
      update: updateImplosion,
      draw: drawImplosion,
      drawFront: drawImplosionFront,
      enter: enterImplosion,
      hard: false,
    },
    {
      duration: 5.5,
      update: updateSlashImplosion,
      draw: drawSlashImplosion,
      drawFront: drawSlashImplosionFront,
      enter: enterSlashImplosion,
      hard: true,
    },
    {
      duration: 9,
      update: updatePizzaCutter,
      draw: drawPizzaCutter,
      drawFront: drawPizzaCutterFront,
      enter: enterPizzaCutter,
      hard: false,
    },
    {
      duration: 9,
      update: updatePizzaCutterCrumble,
      draw: drawPizzaCutterCrumble,
      drawFront: drawPizzaCutterCrumbleFront,
      enter: enterPizzaCutterCrumble,
      hard: true,
    },
  ];
  const patternFutile = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("FUTILE.");
      },
    },
    {
      duration: 13,
      update: updateFutile,
      draw: drawFutile,
      drawFront: drawFutileFront,
      enter: enterFutile,
      hard: false,
    },
    {
      duration: 13,
      update: updateFutile3Stars,
      draw: drawFutile3Stars,
      drawFront: drawFutile3StarsFront,
      enter: enterFutile3Stars,
      hard: true,
    },
    {
      duration: 3,
      update: updateImplosion,
      draw: drawImplosion,
      drawFront: drawImplosionFront,
      enter: enterImplosion,
      hard: false,
    },
    {
      duration: casualMode ? 7 : 5.5,
      update: updateSlash,
      draw: drawSlash,
      drawFront: drawSlashFront,
      enter: enterSlash,
      hard: false,
    },
    {
      duration: 5.5,
      update: updateSlashImplosion,
      draw: drawSlashImplosion,
      drawFront: drawSlashImplosionFront,
      enter: enterSlashImplosion,
      hard: true,
    },
  ];
  const patternFutilePhase3 = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("FUTILE.");
      },
    },
    {
      duration: 13,
      update: updateFutile,
      draw: drawFutile,
      drawFront: drawFutileFront,
      enter: enterFutile,
      hard: false,
    },
    {
      duration: 13,
      update: updateFutile3StarsBreakerBeams,
      draw: drawFutile3StarsBreakerBeams,
      drawFront: drawFutile3StarsBreakerBeamsFront,
      enter: enterFutile3StarsBreakerBeams,
      hard: true,
    },
  ];
  const patternSecondFutilePhase3 = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("FUTILE.");
      },
    },
    {
      duration: 13,
      update: updateFutile3Stars,
      draw: drawFutile3Stars,
      drawFront: drawFutile3StarsFront,
      enter: enterFutile3Stars,
    },
  ];
  const patternCrumble = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("CRUMBLE.");
      },
    },
    {
      duration: 3,
      update: updateCrumble,
      draw: drawCrumble,
      drawFront: drawCrumbleFront,
      enter: enterCrumble,
    },
    {
      duration: 3,
      update: updateImplosion,
      draw: drawImplosion,
      drawFront: drawImplosionFront,
      enter: enterImplosion,
      hard: false,
    },
    {
      duration: 5.5,
      update: updateSlashImplosion,
      draw: drawSlashImplosion,
      drawFront: drawSlashImplosionFront,
      enter: enterSlashImplosion,
      hard: true,
    },
    {
      duration: 9,
      update: updatePizzaCutter,
      draw: drawPizzaCutter,
      drawFront: drawPizzaCutterFront,
      enter: enterPizzaCutter,
      hard: false,
    },
    {
      duration: 9,
      update: updatePizzaCutterCrumble,
      draw: drawPizzaCutterCrumble,
      drawFront: drawPizzaCutterCrumbleFront,
      enter: enterPizzaCutterCrumble,
      hard: true,
    },
    {
      duration: 3,
      update: updateCrumbleImplosion,
      draw: drawCrumbleImplosion,
      drawFront: drawCrumbleImplosionFront,
      enter: enterCrumbleImplosion,
      hard: true,
    },
  ];
  const patternCrumblePhase2 = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("CRUMBLE.");
      },
    },
    {
      duration: 3.5,
      update: updateCrumbleBreaker,
      draw: drawCrumbleBreaker,
      drawFront: drawCrumbleBreakerFront,
      enter: enterCrumbleBreaker,
    },
    {
      duration: 9,
      update: updatePizzaCutterCrumbleBeams,
      draw: drawPizzaCutterCrumbleBeams,
      drawFront: drawPizzaCutterCrumbleBeamsFront,
      enter: enterPizzaCutterCrumbleBeams,
    },
  ];
  const patternBitter = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("BITTER.");
      },
    },
    {
      duration: 9,
      update: updateBitter,
      draw: drawBitter,
      drawFront: drawBitterFront,
      enter: enterBitter,
    },
    {
      duration: 3,
      update: updateImplosion,
      draw: drawImplosion,
      drawFront: drawImplosionFront,
      enter: enterImplosion,
      hard: false,
    },
    {
      duration: 3.5,
      update: updateImplosionBreaker,
      draw: drawImplosionBreaker,
      drawFront: drawImplosionBreakerFront,
      enter: enterImplosionBreaker,
      hard: true,
    },
  ];
  const patternBitterPhase3 = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("BITTER.");
      },
    },
    {
      duration: 9,
      update: updateBitter,
      draw: drawBitter,
      drawFront: drawBitterFront,
      enter: enterBitter,
      hard: false,
    },
    {
      duration: 9,
      update: updateBitterBeams,
      draw: drawBitterBeams,
      drawFront: drawBitterBeamsFront,
      enter: enterBitterBeams,
      hard: true,
    },
    {
      duration: casualMode ? 7 : 5.5,
      update: updateSlash,
      draw: drawSlash,
      drawFront: drawSlashFront,
      enter: enterSlash,
      hard: false,
    },
    {
      duration: 3,
      update: updateImplosion,
      draw: drawImplosion,
      drawFront: drawImplosionFront,
      enter: enterImplosion,
      hard: false,
    },
    {
      duration: 5.5,
      update: updateSlashImplosion,
      draw: drawSlashImplosion,
      drawFront: drawSlashImplosionFront,
      enter: enterSlashImplosion,
      hard: true,
    },
  ];
  const patternCease = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("CEASE.");
      },
    },
    {
      duration: 3,
      update: updateCease,
      draw: drawCease,
      drawFront: drawCeaseFront,
      enter: enterCease,
    },
    {
      duration: 2,
      update: updateBeams,
      draw: drawBeams,
      drawFront: drawBeamsFront,
      enter: enterBeams,
      hard: true,
    },
  ];
  const patternCeasePhase3 = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("CEASE.");
      },
    },
    {
      duration: 3,
      update: updateCease,
      draw: drawCease,
      drawFront: drawCeaseFront,
      enter: enterCease,
    },
    {
      duration: 9,
      update: updatePizzaCutterCrumble,
      draw: drawPizzaCutterCrumble,
      drawFront: drawPizzaCutterCrumbleFront,
      enter: enterPizzaCutterCrumble,
    },
    {
      duration: 3,
      update: updateImplosion,
      draw: drawImplosion,
      drawFront: drawImplosionFront,
      enter: enterImplosion,
      hard: false,
    },
    {
      duration: 12,
      update: updateImplosionBreaker3Stars,
      draw: drawImplosionBreaker3Stars,
      drawFront: drawImplosionBreaker3StarsFront,
      enter: enterImplosionBreaker3Stars,
      hard: true,
    },
  ];
  const patternSecondCeasePhase3 = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("CEASE.");
      },
    },
    {
      duration: 3,
      update: updateCease,
      draw: drawCease,
      drawFront: drawCeaseFront,
      enter: enterCease,
    },
    {
      duration: 9,
      update: updatePizzaCutterCrumble,
      draw: drawPizzaCutterCrumble,
      drawFront: drawPizzaCutterCrumbleFront,
      enter: enterPizzaCutterCrumble,
    },
    {
      duration: 9,
      update: updateBitter,
      draw: drawBitter,
      drawFront: drawBitterFront,
      enter: enterBitter,
    },
  ];
  const patternBoom = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("BOOM.");
      },
    },
    {
      duration: 3,
      update: updateImplosion,
      draw: drawImplosion,
      drawFront: drawImplosionFront,
      enter: enterImplosion,
      hard: false,
    },
    {
      duration: 5.5,
      update: updateSlashImplosion,
      draw: drawSlashImplosion,
      drawFront: drawSlashImplosionFront,
      enter: enterSlashImplosion,
      hard: true,
    },
  ];
  const patternDeathInBloom = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("DEATH IN BLOOM.");
      },
    },
    {
      duration: 23,
      update: updateDeathInBloom,
      draw: drawDeathInBloom,
      drawFront: drawDeathInBloomFront,
      enter: enterDeathInBloom,
      hard: false,
    },
    {
      duration: 23,
      update: updateDeathInBloom3Stars,
      draw: drawDeathInBloom3Stars,
      drawFront: drawDeathInBloom3StarsFront,
      enter: enterDeathInBloom3Stars,
      hard: true,
    },
    {
      duration: 3,
      update: updateImplosion,
      draw: drawImplosion,
      drawFront: drawImplosionFront,
      enter: enterImplosion,
      hard: false,
    },
    {
      duration: 5.5,
      update: updateSlashImplosion,
      draw: drawSlashImplosion,
      drawFront: drawSlashImplosionFront,
      enter: enterSlashImplosion,
      hard: true,
    },
  ];
  const loopPatternPhase1 = [...patternFall, ...patternCrumble];
  const loopPatternPhase2 = [
    ...patternFutile,
    ...(hardMode ? patternCrumblePhase2 : patternCrumble),
    ...patternBitter,
    ...patternCease,
  ];
  const loopPatternPhase3 = [
    ...patternDeathInBloom,
    ...patternFutilePhase3,
    ...patternCeasePhase3,
    ...patternBitterPhase3,
    ...(hardMode ? patternSecondFutilePhase3 : patternFutilePhase3),
    ...patternSecondCeasePhase3,
    ...patternBoom,
  ];
  const loopPatternPhase4 = [
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("NO ESCAPE.");
      },
    },
    {
      duration: 13,
      update: updateFutile,
      draw: drawFutile,
      drawFront: drawFutileFront,
      enter: enterFutile,
      hard: false,
    },
    {
      duration: 13,
      update: updateFutile3Stars,
      draw: drawFutile3Stars,
      drawFront: drawFutile3StarsFront,
      enter: enterFutile3Stars,
      hard: true,
    },
    {
      duration: 3,
      update: updateImplosion,
      draw: drawImplosion,
      drawFront: drawImplosionFront,
      enter: enterImplosion,
      hard: false,
    },
    {
      duration: 8,
      update: updateSuperPizzaCutter,
      draw: drawSuperPizzaCutter,
      drawFront: drawSuperPizzaCutterFront,
      enter: enterSuperPizzaCutter,
      hard: false,
    },
    {
      duration: 12,
      update: updateSuperPizzaCutter3StarsBreakerBeams,
      draw: drawSuperPizzaCutter3StarsBreakerBeams,
      drawFront: drawSuperPizzaCutter3StarsBreakerBeamsFront,
      enter: enterSuperPizzaCutter3StarsBreakerBeams,
      hard: true,
    },
    {
      duration: 3,
      update: updateCease,
      draw: drawCease,
      drawFront: drawCeaseFront,
      enter: enterCease,
    },
    {
      duration: 9,
      update: updateBitter,
      draw: drawBitter,
      drawFront: drawBitterFront,
      enter: enterBitter,
      hard: false,
    },
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("SILENCE.");
      },
    },
    {
      duration: 9,
      update: updateFirstSilence,
      draw: drawFirstSilence,
      drawFront: drawFirstSilenceFront,
      enter: enterFirstSilence,
      hard: false,
    },
    {
      duration: 9,
      update: updateFirstSilenceHard,
      draw: drawFirstSilenceHard,
      drawFront: drawFirstSilenceHardFront,
      enter: enterFirstSilenceHard,
      hard: true,
    },
    {
      duration: 3,
      update: updateImplosion,
      draw: drawImplosion,
      drawFront: drawImplosionFront,
      enter: enterImplosion,
      hard: false,
    },
    {
      duration: 13,
      update: updateFutile,
      draw: drawFutile,
      drawFront: drawFutileFront,
      enter: enterFutile,
      hard: false,
    },
    {
      duration: 13,
      update: updateFutileRandCutter,
      draw: drawFutileRandCutter,
      drawFront: drawFutileRandCutterFront,
      enter: enterFutileRandCutter,
      hard: true,
    },
    {
      duration: 3,
      update: updateCease,
      draw: drawCease,
      drawFront: drawCeaseFront,
      enter: enterCease,
      hard: false,
    },
    {
      duration: 3.5,
      update: updateCeaseBreaker,
      draw: drawCeaseBreaker,
      drawFront: drawCeaseBreakerFront,
      enter: enterCeaseBreaker,
      hard: true,
    },
    {
      duration: 5.5,
      update: updateSlashBeams,
      draw: drawSlashBeams,
      drawFront: drawSlashBeamsFront,
      enter: enterSlashBeams,
      hard: true,
    },
    {
      duration: 8,
      update: updateSuperPizzaCutter,
      draw: drawSuperPizzaCutter,
      drawFront: drawSuperPizzaCutterFront,
      enter: enterSuperPizzaCutter,
      hard: false,
    },
    {
      duration: 12,
      update: updateSuperPizzaCutter3StarsBreakerBeams,
      draw: drawSuperPizzaCutter3StarsBreakerBeams,
      drawFront: drawSuperPizzaCutter3StarsBreakerBeamsFront,
      enter: enterSuperPizzaCutter3StarsBreakerBeams,
      hard: true,
    },
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("BITTER.");
      },
    },
    {
      duration: hardMode ? 12 : 9,
      update: updateBitter3Stars,
      draw: drawBitter3Stars,
      drawFront: drawBitter3StarsFront,
      enter: enterBitter3Stars,
      hard: false,
    },
    {
      duration: 9,
      update: updateBitterImplosionBreakerBeams,
      draw: drawBitterImplosionBreakerBeams,
      drawFront: drawBitterImplosionBreakerBeamsFront,
      enter: enterBitterImplosionBreakerBeams,
      hard: true,
    },
    {
      duration: 13,
      update: updateFutile,
      draw: drawFutile,
      drawFront: drawFutileFront,
      enter: enterFutile,
      hard: false,
    },
    {
      duration: 13,
      update: updateFutile3Stars,
      draw: drawFutile3Stars,
      drawFront: drawFutile3StarsFront,
      enter: enterFutile3Stars,
      hard: true,
    },
    {
      duration: 3,
      update: updateCease,
      draw: drawCease,
      drawFront: drawCeaseFront,
      enter: enterCease,
    },
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("DEATH IN BLOOM.");
      },
    },
    {
      duration: 23,
      update: updateDeathInBloomCrumble,
      draw: drawDeathInBloomCrumble,
      drawFront: drawDeathInBloomCrumbleFront,
      enter: enterDeathInBloomCrumble,
      hard: false,
    },
    {
      duration: 23,
      update: updateDeathInBloomCrumbleBreakerBeams,
      draw: drawDeathInBloomCrumbleBreakerBeams,
      drawFront: drawDeathInBloomCrumbleBreakerBeamsFront,
      enter: enterDeathInBloomCrumbleBreakerBeams,
      hard: true,
    },
    {
      duration: 13,
      update: updateFutile,
      draw: drawFutile,
      drawFront: drawFutileFront,
      enter: enterFutile,
    },
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("CRUMBLE.");
      },
    },
    {
      duration: 3,
      update: updateImplosion,
      draw: drawImplosion,
      drawFront: drawImplosionFront,
      enter: enterImplosion,
      hard: false,
    },
    {
      duration: 8,
      update: updateSuperPizzaCutter,
      draw: drawSuperPizzaCutter,
      drawFront: drawSuperPizzaCutterFront,
      enter: enterSuperPizzaCutter,
      hard: false,
    },
    {
      duration: 8,
      update: updateSuperPizzaCutterImplosion,
      draw: drawSuperPizzaCutterImplosion,
      drawFront: drawSuperPizzaCutterImplosionFront,
      enter: enterSuperPizzaCutterImplosion,
      hard: true,
    },
    {
      duration: 3,
      update: updateCease,
      draw: drawCease,
      drawFront: drawCeaseFront,
      enter: enterCease,
    },
    {
      duration: 9,
      update: updateBitter,
      draw: drawBitter,
      drawFront: drawBitterFront,
      enter: enterBitter,
      hard: false,
    },
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText("SILENCE.");
      },
    },
    {
      duration: 3.5,
      update: updateImplosionBreaker,
      draw: drawImplosionBreaker,
      drawFront: drawImplosionBreakerFront,
      enter: enterImplosionBreaker,
      hard: false,
    },
    {
      duration: 18,
      update: updateSecondSilence,
      draw: drawSecondSilence,
      drawFront: drawSecondSilenceFront,
      enter: enterSecondSilence,
      hard: false,
    },
    {
      duration: 15,
      update: updateSecondSilenceHard,
      draw: drawSecondSilenceHard,
      drawFront: drawSecondSilenceHardFront,
      enter: enterSecondSilenceHard,
      hard: true,
    },
    {
      duration: 13,
      update: updateFutile3Stars,
      draw: drawFutile3Stars,
      drawFront: drawFutile3StarsFront,
      enter: enterFutile3Stars,
      hard: true,
    },
    {
      duration: 3,
      update: updateCease,
      draw: drawCease,
      drawFront: drawCeaseFront,
      enter: enterCease,
    },
    {
      duration: 9,
      update: updateBitter,
      draw: drawBitter,
      drawFront: drawBitterFront,
      enter: enterBitter,
      hard: false,
    },
    {
      duration: hardMode ? 12 : 9,
      update: updateBitter3Stars,
      draw: drawBitter3Stars,
      drawFront: drawBitter3StarsFront,
      enter: enterBitter3Stars,
      hard: true,
    },
    {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {
        showText(hardMode ? "DEATH." : "DEATH IN BLOOM.");
      },
    },
    {
      duration: 23,
      update: updateDeathInBloomCrumble,
      draw: drawDeathInBloomCrumble,
      drawFront: drawDeathInBloomCrumbleFront,
      enter: enterDeathInBloomCrumble,
      hard: false,
    },
    {
      duration: 23,
      update: updateDeathInBloomCrumbleBreakerBeams,
      draw: drawDeathInBloomCrumbleBreakerBeams,
      drawFront: drawDeathInBloomCrumbleBreakerBeamsFront,
      enter: enterDeathInBloomCrumbleBreakerBeams,
      hard: true,
    },
  ];
  const silenceOnlyPattern = [
    {
      duration: 9,
      update: updateFirstSilence,
      draw: drawFirstSilence,
      drawFront: drawFirstSilenceFront,
      enter: enterFirstSilence,
      hard: false,
    },
    {
      duration: 18,
      update: updateSecondSilence,
      draw: drawSecondSilence,
      drawFront: drawSecondSilenceFront,
      enter: enterSecondSilence,
      hard: false,
    },
    {
      duration: 9,
      update: updateFirstSilenceHard,
      draw: drawFirstSilenceHard,
      drawFront: drawFirstSilenceHardFront,
      enter: enterFirstSilenceHard,
      hard: true,
    },
    {
      duration: 15,
      update: updateSecondSilenceHard,
      draw: drawSecondSilenceHard,
      drawFront: drawSecondSilenceHardFront,
      enter: enterSecondSilenceHard,
      hard: true,
    },
  ];
  const specificDevOnly = [
    {
      duration: casualMode ? 7 : 5.5,
      update: updateSlash,
      draw: drawSlash,
      drawFront: drawSlashFront,
      enter: enterSlash,
    },
    {
      duration: 3,
      update: updateImplosion,
      draw: drawImplosion,
      drawFront: drawImplosionFront,
      enter: enterImplosion,
    },
    {
      duration: 9,
      update: updatePizzaCutter,
      draw: drawPizzaCutter,
      drawFront: drawPizzaCutterFront,
      enter: enterPizzaCutter,
    },
    {
      duration: 13,
      update: updateFutile,
      draw: drawFutile,
      drawFront: drawFutileFront,
      enter: enterFutile,
    },
    {
      duration: 3,
      update: updateCrumble,
      draw: drawCrumble,
      drawFront: drawCrumbleFront,
      enter: enterCrumble,
    },
    {
      duration: 9,
      update: updateBitter,
      draw: drawBitter,
      drawFront: drawBitterFront,
      enter: enterBitter,
    },
    {
      duration: 3,
      update: updateCease,
      draw: drawCease,
      drawFront: drawCeaseFront,
      enter: enterCease,
    },
    {
      duration: 9,
      update: updatePizzaCutterCrumble,
      draw: drawPizzaCutterCrumble,
      drawFront: drawPizzaCutterCrumbleFront,
      enter: enterPizzaCutterCrumble,
    },
    {
      duration: 23,
      update: updateDeathInBloom,
      draw: drawDeathInBloom,
      drawFront: drawDeathInBloomFront,
      enter: enterDeathInBloom,
    },
    {
      duration: 8,
      update: updateSuperPizzaCutter,
      draw: drawSuperPizzaCutter,
      drawFront: drawSuperPizzaCutterFront,
      enter: enterSuperPizzaCutter,
    },
    {
      duration: 9,
      update: updateFirstSilence,
      draw: drawFirstSilence,
      drawFront: drawFirstSilenceFront,
      enter: enterFirstSilence,
    },
    {
      duration: hardMode ? 12 : 9,
      update: updateBitter3Stars,
      draw: drawBitter3Stars,
      drawFront: drawBitter3StarsFront,
      enter: enterBitter3Stars,
    },
    {
      duration: 23,
      update: updateDeathInBloomCrumble,
      draw: drawDeathInBloomCrumble,
      drawFront: drawDeathInBloomCrumbleFront,
      enter: enterDeathInBloomCrumble,
    },
    {
      duration: 3.5,
      update: updateImplosionBreaker,
      draw: drawImplosionBreaker,
      drawFront: drawImplosionBreakerFront,
      enter: enterImplosionBreaker,
    },
    {
      duration: 18,
      update: updateSecondSilence,
      draw: drawSecondSilence,
      drawFront: drawSecondSilenceFront,
      enter: enterSecondSilence,
    },
    {
      duration: 5.5,
      update: updateSlashImplosion,
      draw: drawSlashImplosion,
      drawFront: drawSlashImplosionFront,
      enter: enterSlashImplosion,
    },
    {
      duration: 3,
      update: updateCrumbleImplosion,
      draw: drawCrumbleImplosion,
      drawFront: drawCrumbleImplosionFront,
      enter: enterCrumbleImplosion,
    },
    {
      duration: 13,
      update: updateFutile3Stars,
      draw: drawFutile3Stars,
      drawFront: drawFutile3StarsFront,
      enter: enterFutile3Stars,
    },
    {
      duration: 3.5,
      update: updateCrumbleBreaker,
      draw: drawCrumbleBreaker,
      drawFront: drawCrumbleBreakerFront,
      enter: enterCrumbleBreaker,
    },
    {
      duration: 9,
      update: updatePizzaCutterCrumbleBeams,
      draw: drawPizzaCutterCrumbleBeams,
      drawFront: drawPizzaCutterCrumbleBeamsFront,
      enter: enterPizzaCutterCrumbleBeams,
    },
    {
      duration: 2,
      update: updateBeams,
      draw: drawBeams,
      drawFront: drawBeamsFront,
      enter: enterBeams,
    },
    {
      duration: 9,
      update: updateBitterBeams,
      draw: drawBitterBeams,
      drawFront: drawBitterBeamsFront,
      enter: enterBitterBeams,
    },
    {
      duration: 13,
      update: updateFutile3StarsBreakerBeams,
      draw: drawFutile3StarsBreakerBeams,
      drawFront: drawFutile3StarsBreakerBeamsFront,
      enter: enterFutile3StarsBreakerBeams,
    },
    {
      duration: 12,
      update: updateImplosionBreaker3Stars,
      draw: drawImplosionBreaker3Stars,
      drawFront: drawImplosionBreaker3StarsFront,
      enter: enterImplosionBreaker3Stars,
    },
    {
      duration: 23,
      update: updateDeathInBloom3Stars,
      draw: drawDeathInBloom3Stars,
      drawFront: drawDeathInBloom3StarsFront,
      enter: enterDeathInBloom3Stars,
    },
    {
      duration: 12,
      update: updateSuperPizzaCutter3StarsBreakerBeams,
      draw: drawSuperPizzaCutter3StarsBreakerBeams,
      drawFront: drawSuperPizzaCutter3StarsBreakerBeamsFront,
      enter: enterSuperPizzaCutter3StarsBreakerBeams,
    },
    {
      duration: 13,
      update: updateFutileRandCutter,
      draw: drawFutileRandCutter,
      drawFront: drawFutileRandCutterFront,
      enter: enterFutileRandCutter,
    },
    {
      duration: 3.5,
      update: updateCeaseBreaker,
      draw: drawCeaseBreaker,
      drawFront: drawCeaseBreakerFront,
      enter: enterCeaseBreaker,
    },
    {
      duration: 5.5,
      update: updateSlashBeams,
      draw: drawSlashBeams,
      drawFront: drawSlashBeamsFront,
      enter: enterSlashBeams,
    },
    {
      duration: 9,
      update: updateBitterImplosionBreakerBeams,
      draw: drawBitterImplosionBreakerBeams,
      drawFront: drawBitterImplosionBreakerBeamsFront,
      enter: enterBitterImplosionBreakerBeams,
    },
    {
      duration: 23,
      update: updateDeathInBloomCrumbleBreakerBeams,
      draw: drawDeathInBloomCrumbleBreakerBeams,
      drawFront: drawDeathInBloomCrumbleBreakerBeamsFront,
      enter: enterDeathInBloomCrumbleBreakerBeams,
    },
    {
      duration: 8,
      update: updateSuperPizzaCutterImplosion,
      draw: drawSuperPizzaCutterImplosion,
      drawFront: drawSuperPizzaCutterImplosionFront,
      enter: enterSuperPizzaCutterImplosion,
    },
    {
      duration: 9,
      update: updateFirstSilenceHard,
      draw: drawFirstSilenceHard,
      drawFront: drawFirstSilenceHardFront,
      enter: enterFirstSilenceHard,
    },
    {
      duration: 15,
      update: updateSecondSilenceHard,
      draw: drawSecondSilenceHard,
      drawFront: drawSecondSilenceHardFront,
      enter: enterSecondSilenceHard,
    },
  ];
  const celestialDevOnly = true;
  const floatingText = {
    text: "",
    t: 0,
    duration: 1,
    active: false,
  };
  const state = {
    opacity: 1,
    sound: null,
    deathSound: false,
    lastPhase: 0,
    scream: false,
    screamT: 0,

    currentPattern: {
      duration: 0,
      update: () => {},
      draw: () => {},
      drawFront: () => {},
      enter: () => {},
    },
    patternTime: 0,
    patternIndex: -1,
    loopPattern: !truePattern
      ? silenceOnly
        ? silenceOnlyPattern
        : specificDevOnly
      : loopPatternPhase1,

    layers: Celestial_Idle,
    enemy: null,
    layer: 0,
    returnLayer: false,
    nextLayer: null,

    enemyX: mouse.x + 600,
    enemyY: mouse.y,
    lastAng: 0,
    ang: 0,
    enemyMode: "orbit",
    enemyT: 0,
    enemyOrbitTarget: { x: 0, y: 0 },
    enemyFixed: { x: 0, y: 0 },
    enemyScale: 1,
    enemyTransition: "none",
    enemyTransitionT: 0,
    enemyTrail: [],
    enemyOffscreen: false,

    shakeX: 0,
    shakeY: 0,
    shakeStrength: 0,
  };

  function changeEnemy(layer, loop = false, nextLayer) {
    state.layers = layer;
    state.layer = 0;
    state.returnLayer = !loop;
    state.nextLayer = nextLayer;
  }
  function checkDeath(text = "Celestial") {
    if (!state.deathSound) {
      playSound(
        Math.random() < 0.5
          ? `./ASSET/Sound/Enemies/Celestial/Celestial_Kill_Sound.ogg`
          : `./ASSET/Sound/Enemies/Celestial/Kill_Variation_2.ogg`,
        undefined,
        undefined,
        undefined,
        undefined,
        "50",
      );
      state.deathSound = true;
      setTimeout(() => {
        state.deathSound = false;
      }, 1000);
    }
    death(text);
  }
  function showText(text) {
    floatingText.text = text;
    floatingText.t = 0;
    floatingText.duration = 2;
    floatingText.active = true;
    playSound(
      `./ASSET/Sound/Enemies/Celestial/Talking/Celestial_Talk_${Math.floor(1 + Math.random() * 3)}.ogg`,
      undefined,
      undefined,
      undefined,
      undefined,
      "50",
    );
  }
  function shakeScreen() {
    state.shakeStrength = 1;
  }
  function enterFixed(x, y, transition = true, endFunc = null) {
    state.enemyMode = "fixed";
    state.enemyFixed.x = x;
    state.enemyFixed.y = y;

    if (transition == true) {
      state.enemyTransition = "shrink";
      state.enemyTransitionT = 0;
      if (endFunc) state.endFunc = endFunc;
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Teleport/Celestial_TP.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Teleport/Celestial_Chirp${1 + Math.floor(Math.random() * 4)}.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else {
      state.enemyX = state.enemyFixed.x;
      state.enemyY = state.enemyFixed.y;
      if (endFunc) endFunc();
    }
  }
  function enterOrbit(endFunc = null) {
    if (state.enemyMode == "fixed") {
      state.enemyMode = "orbit";
      state.enemyTransition = "shrink";
      state.enemyTransitionT = 0;
      if (endFunc) state.endFunc = endFunc;
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Teleport/Celestial_TP.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Teleport/Celestial_Chirp${1 + Math.floor(Math.random() * 4)}.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else {
      if (endFunc) endFunc();
    }
  }

  function compact(arr) {
    let j = 0;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].active) arr[j++] = arr[i];
    }
    arr.length = j;
  }
  const BEAM_RADIUS = 7000;
  function spawnBeam(x, y, baseAngle, armTime = 1) {
    const base = baseAngle ?? Math.random() * Math.PI * 2;
    return {
      x,
      y,
      angle: base,
      startAngle: base + ((Math.random() < 0.5 ? 1 : -1) * Math.PI) / 8,
      t: 0,
      width: 0,
      targetWidth: 150,
      active: true,
      armTime,
    };
  }
  function spawnImplosionCircle() {
    const angle = Math.random() * Math.PI * 2;
    const x = mouse.x + Math.cos(angle) * (0.667 + Math.random() * 0.667) * 800;
    const y = mouse.y + Math.sin(angle) * (0.667 + Math.random() * 0.667) * 800;

    return {
      x,
      y,
      t: 0,
      r: 0,
      targetR: 300,
      active: true,
      phase: 0,
      opacity: 0,
      rotation: 0,
      ringAngle: Math.random() * Math.PI * 2,
      burstT: 0,
      burstLines: null,
    };
  }
  function drawImplosionStar(ctx, radius) {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 2;
      const nextAngle = angle + Math.PI / 2;
      const controlAngle = angle + Math.PI / 4;
      if (i === 0)
        ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      ctx.quadraticCurveTo(
        Math.cos(controlAngle) * radius * 0.01,
        Math.sin(controlAngle) * radius * 0.01,
        Math.cos(nextAngle) * radius,
        Math.sin(nextAngle) * radius,
      );
    }
    ctx.closePath();
  }
  let implosionStarGlowCanvas;
  function getImplosionStarGlowCanvas() {
    if (implosionStarGlowCanvas) return implosionStarGlowCanvas;

    const size = 800;
    const starCanvas = document.createElement("canvas");
    starCanvas.width = size;
    starCanvas.height = size;
    const starCtx = starCanvas.getContext("2d");
    starCtx.translate(size / 2, size / 2);
    drawImplosionStar(starCtx, 300);
    starCtx.fillStyle = "black";
    starCtx.fill();

    implosionStarGlowCanvas = document.createElement("canvas");
    implosionStarGlowCanvas.width = size;
    implosionStarGlowCanvas.height = size;
    const glowCtx = implosionStarGlowCanvas.getContext("2d");
    for (let blur = 40; blur >= 4; blur -= 4) {
      glowCtx.filter = `blur(${blur}px)`;
      glowCtx.drawImage(starCanvas, 0, 0);
    }
    glowCtx.filter = "none";
    glowCtx.globalCompositeOperation = "source-in";
    glowCtx.fillStyle = "#ff00cc";
    glowCtx.fillRect(0, 0, size, size);
    glowCtx.globalCompositeOperation = "source-over";

    return implosionStarGlowCanvas;
  }
  function drawImplosionStarGlow(ctx, radius) {
    if (radius <= 0) return;
    const canvas = getImplosionStarGlowCanvas();
    ctx.save();
    ctx.scale(radius / 300, radius / 300);
    ctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
    ctx.restore();
  }
  function drawImplosionCircleBack(ctx, c) {
    ctx.save();
    ctx.globalAlpha *= c.opacity;
    ctx.translate(c.x, c.y);
    if (c.phase < 2) {
      const starRadius = c.targetR * Math.min(c.t / 1.5, 1);
      if (starRadius > 0) {
        ctx.save();
        ctx.rotate(c.rotation);
        drawImplosionStarGlow(ctx, starRadius);
        ctx.restore();
      }
      const p = Math.min(c.t / 0.25, 1);
      const radius = c.targetR * (1 - (1 - p) * (1 - p));
      if (radius > 0) {
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
        gradient.addColorStop(0, "rgba(255,0,192,0)");
        gradient.addColorStop(0.75, "rgba(255,0,192,0)");
        gradient.addColorStop(1, "rgba(255,0,192,0.5)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (c.burstT < 0.25) {
      ctx.globalAlpha = 1 - c.burstT / 0.25;
      ctx.fillStyle = "#ff00cc";
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        c.targetR + c.targetR * 0.5 * (c.burstT / 0.25),
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.restore();
  }
  function drawImplosionCircleFront(ctx, c) {
    ctx.save();
    ctx.globalAlpha *= c.opacity;
    ctx.translate(c.x, c.y);
    if (c.phase < 2) {
      const radius = c.targetR * Math.min(c.t / 1.5, 1) * 0.9;
      if (radius > 0) {
        ctx.rotate(c.rotation);
        const starRadius = radius * (0.5 + Math.random() * 0.5);
        drawImplosionStar(ctx, starRadius);
        ctx.fillStyle = "black";
        ctx.fill();
      }
    } else {
      if (c.burstT < 0.5) {
        const growth = Math.min(c.burstT / 0.5, 1);
        ctx.save();
        if (c.burstT > 0.25) {
          ctx.globalAlpha = 1 - (c.burstT - 0.25) / 0.25;
        }
        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 3;
        ctx.rotate(c.ringAngle);
        for (let i = 0; i < 2; i++) {
          ctx.beginPath();
          ctx.ellipse(
            0,
            0,
            c.targetR * 1.5 * growth,
            c.targetR * 0.42 * growth,
            0,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
          ctx.rotate(Math.PI / 2);
        }
        ctx.restore();
      }
      const starProgress = Math.max(0, 1 - c.burstT / 0.25);
      if (starProgress > 0) {
        ctx.save();
        ctx.rotate(c.rotation);
        drawImplosionStar(ctx, c.targetR * starProgress);
        ctx.fillStyle = "black";
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function spawnCircle(targetR = 1, maxdist = 1000) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * maxdist * targetR;

    const sx = mouse.x + (Math.random() - 0.5) * 5000;
    const sy = mouse.y + (Math.random() - 0.5) * 5000;

    return {
      x: sx,
      y: sy,

      sx,
      sy,
      tx: sx + Math.cos(angle) * dist,
      ty: sy + Math.sin(angle) * dist,

      t: 0,
      r: 0,
      targetR: (casualMode ? 125 : 150) / targetR,
      active: true,
    };
  }
  let lastPizzaAngle = Math.random() * Math.PI * 2;
  let lastPizzaDir = Math.random() < 0.5 ? 1 : -1;
  function spawnPizza(
    state = statePizzaCutter,
    startAngle = (Math.random() < 0.5 ? Math.PI : -Math.PI) * 2,
    center = ["cx", "cy"],
  ) {
    const dir =
      lastPizzaDir >= 0
        ? Math.random() < 0.333
          ? 1
          : -1
        : Math.random() < 0.333
          ? -1
          : 1;
    lastPizzaDir = dir;
    const rand = Math.random() * 0.7 + 0.3;
    const jitter = ((Math.random() < 0.5 ? rand : -rand) * Math.PI) / 6;
    const base = lastPizzaAngle + jitter;
    lastPizzaAngle = base;

    return {
      x: state[center[0]],
      y: state[center[1]],
      t: 0,
      dir,
      startAngle: base + startAngle,
      targetAngle: base,
      active: true,
      offset: 0,
    };
  }
  let lastBitterDir = Math.random() < 0.5 ? 1 : -1;
  function spawnBitter(count, state = stateBitter) {
    const base = Math.random() * Math.PI * 2;
    const dir =
      lastBitterDir >= 0
        ? Math.random() < 0.333
          ? 1
          : -1
        : Math.random() < 0.333
          ? -1
          : 1;
    lastBitterDir = dir;

    return {
      x: state.cx,
      y: state.cy,
      t: 0,
      baseAngle: base,
      angle: base,
      count,
      active: true,
      dirAngle: lastBitterDir,
      dirX: 0,
      dirY: 0,
      shot: false,
      turnLocked: false,
    };
  }
  function drawBitterRect(ctx, b) {
    if (b.t < 2) return;
    const directionLength = Math.hypot(b.dirX, b.dirY);
    if (directionLength < 0.001) return;
    const fade = b.t >= 4.75 ? Math.max(0, (5 - b.t) * 4) : 1;
    ctx.save();
    ctx.rotate(Math.atan2(b.dirY, b.dirX));
    ctx.globalAlpha = 0.1 * fade;
    const gradient = ctx.createLinearGradient(
      -50,
      0,
      2050 * Math.min(1, (b.t - 2) * 4),
      0,
    );
    gradient.addColorStop(0, "rgba(255,0,192,0)");
    gradient.addColorStop(0.024, "rgba(255,0,192,1)");
    gradient.addColorStop(0.488, "rgba(255,0,192,1)");
    gradient.addColorStop(1, "rgba(255,0,192,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(
      -50,
      -100 * Math.min(1, (b.t - 2) * 2),
      2050 * Math.min(1, (b.t - 2) * 4),
      200 * Math.min(1, (b.t - 2) * 2),
    );
    ctx.restore();

    const dirNormX = b.dirX / directionLength;
    const dirNormY = b.dirY / directionLength;
    const midLocal = (-50 + 2050 * Math.min(1, (b.t - 2) * 4)) / 2;
    const chevronX = dirNormX * midLocal;
    const chevronY = dirNormY * midLocal;
    const pointing = b.dirAngle === 1 ? 1 : -1;
    const arm = 14;
    const scale = 5 * Math.min(1, (b.t - 2) * 4);
    const spacing = arm * 3;
    for (const offset of [-spacing * 2, -spacing, 0]) {
      ctx.save();
      ctx.translate(chevronX, chevronY);
      ctx.rotate(Math.atan2(b.dirY, b.dirX) + Math.PI / 2);
      ctx.translate(-3 * pointing * scale, offset * scale);
      ctx.scale(scale, scale);
      ctx.globalAlpha = 0.1 * fade;
      ctx.strokeStyle = "white";
      ctx.lineWidth = 1.5 * scale;
      ctx.lineCap = "butt";
      ctx.lineJoin = "miter";
      ctx.miterLimit = 10;
      ctx.beginPath();
      ctx.moveTo(-pointing * arm, -arm);
      ctx.lineTo(pointing * arm, 0);
      ctx.lineTo(-pointing * arm, arm);
      ctx.stroke();
      ctx.restore();
    }
  }
  function spawnFutileRift() {
    const dist = 2000;
    const ang = Math.random() * Math.PI * 2;

    const x = mouse.x + Math.cos(ang) * dist;
    const y = mouse.y + Math.sin(ang) * dist;

    const dx = mouse.x - x;
    const dy = mouse.y - y;

    const scars = [-1, 0, 1].map((offset) => {
      const segments = 8;
      const length = 300 + Math.random() * 100;
      const points = [];
      const maxWidth = 20 + Math.random() * 5;
      const taperExponent = 0.8 + Math.random() * 0.4;

      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const jag = i === 0 || i === segments ? 0 : (Math.random() - 0.5) * 28;
        points.push({
          x: offset * 76 + jag,
          y: -length / 2 + t * length,
          width: maxWidth * Math.pow(Math.sin(t * Math.PI), taperExponent),
        });
      }

      return { points };
    });
    const glowCanvas = createFutileScarsGlow(scars);

    return {
      x,
      y,
      angle: Math.atan2(dy, dx),
      t: 0,
      scars,
      glowCanvas,
      scale: 0,
      indicatorT: 0,
    };
  }
  function drawFutileScarShapes(ctx, scars) {
    for (const scar of scars) {
      const left = [];
      const right = [];
      for (const point of scar.points) {
        left.push([point.x - point.width / 2, point.y]);
        right.push([point.x + point.width / 2, point.y]);
      }

      ctx.beginPath();
      ctx.moveTo(left[0][0], left[0][1]);
      for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1]);
      for (let i = right.length - 1; i >= 0; i--) {
        ctx.lineTo(right[i][0], right[i][1]);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
  function createFutileScarsGlow(scars) {
    const canvas = document.createElement("canvas");
    canvas.width = 500;
    canvas.height = 600;
    const ctx = canvas.getContext("2d");
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.fillStyle = "black";
    drawFutileScarShapes(ctx, scars);

    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = canvas.width;
    glowCanvas.height = canvas.height;
    const glowCtx = glowCanvas.getContext("2d");
    for (let blur = 40; blur >= 4; blur -= 4) {
      glowCtx.filter = `blur(${blur}px)`;
      glowCtx.drawImage(canvas, 0, 0);
    }
    glowCtx.filter = "none";
    glowCtx.globalCompositeOperation = "source-in";
    glowCtx.fillStyle = "#ff00cc";
    glowCtx.fillRect(0, 0, glowCanvas.width, glowCanvas.height);
    glowCtx.globalCompositeOperation = "source-over";
    return glowCanvas;
  }
  function drawRiftScars(ctx, rift, glow = false) {
    if (glow) {
      ctx.drawImage(
        rift.glowCanvas,
        -rift.glowCanvas.width / 2,
        -rift.glowCanvas.height / 2,
      );
      return;
    }

    ctx.fillStyle = "black";
    drawFutileScarShapes(ctx, rift.scars);
  }
  let bloodPoolCanvases;
  function getBloodPoolCanvases() {
    if (bloodPoolCanvases) return bloodPoolCanvases;

    const shapeCanvas = document.createElement("canvas");
    shapeCanvas.width = 600;
    shapeCanvas.height = 500;
    const shapeCtx = shapeCanvas.getContext("2d");
    shapeCtx.translate(shapeCanvas.width / 2, shapeCanvas.height / 2);
    shapeCtx.beginPath();
    shapeCtx.moveTo(-190, -105);
    shapeCtx.bezierCurveTo(-170, -165, -100, -190, -35, -170);
    shapeCtx.bezierCurveTo(20, -205, 100, -175, 125, -125);
    shapeCtx.bezierCurveTo(205, -145, 245, -70, 205, -5);
    shapeCtx.bezierCurveTo(275, 45, 245, 135, 170, 145);
    shapeCtx.bezierCurveTo(130, 200, 65, 195, 25, 165);
    shapeCtx.bezierCurveTo(-20, 215, -95, 195, -115, 150);
    shapeCtx.bezierCurveTo(-190, 175, -235, 115, -205, 55);
    shapeCtx.bezierCurveTo(-250, 0, -235, -75, -190, -105);
    shapeCtx.closePath();
    shapeCtx.fillStyle = "black";
    shapeCtx.fill();

    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = shapeCanvas.width;
    glowCanvas.height = shapeCanvas.height;
    const glowCtx = glowCanvas.getContext("2d");
    for (let blur = 40; blur >= 4; blur -= 4) {
      glowCtx.filter = `blur(${blur}px)`;
      glowCtx.drawImage(shapeCanvas, 0, 0);
    }
    glowCtx.filter = "none";
    glowCtx.globalCompositeOperation = "source-in";
    glowCtx.fillStyle = "#ff00cc";
    glowCtx.fillRect(0, 0, glowCanvas.width, glowCanvas.height);
    glowCtx.globalCompositeOperation = "source-over";

    bloodPoolCanvases = { shapeCanvas, glowCanvas };
    return bloodPoolCanvases;
  }
  function createBloodPoolState() {
    return { x: 0, y: 0, elapsed: 0, alpha: 0, active: false };
  }
  function startBloodPool(pool, rift) {
    pool.x = rift.x;
    pool.y = rift.y;
    pool.elapsed = 0;
    pool.alpha = 1;
    pool.active = true;
  }
  function updateBloodPool(pool, dt) {
    if (!pool.active) return;
    pool.elapsed = Math.min(3, pool.elapsed + dt);
    const progress = pool.elapsed / 3;
    pool.alpha = 1 - Math.pow(progress, 5);
  }
  function drawBloodPool(ctx, pool) {
    if (!pool.active || pool.alpha <= 0) return;
    const { shapeCanvas, glowCanvas } = getBloodPoolCanvases();
    ctx.save();
    ctx.globalAlpha = pool.alpha;
    ctx.translate(pool.x, pool.y);
    ctx.drawImage(glowCanvas, -glowCanvas.width / 2, -glowCanvas.height / 2);
    ctx.drawImage(shapeCanvas, -shapeCanvas.width / 2, -shapeCanvas.height / 2);
    ctx.restore();
  }
  function spawnSnake(rift) {
    const speed = 2500;

    return {
      x: rift.x,
      y: rift.y,
      vx: Math.cos(rift.angle) * speed,
      vy: Math.sin(rift.angle) * speed,
      active: true,
    };
  }

  const stateSlash = {
    beams: [],
    timer: 0,
    cycle: 0,
    prevMx: 0,
    prevMy: 0,
    flipped: 1,
    shaken: false,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),
  };
  function enterSlash() {
    enterOrbit(() => {
      stateSlash.beams = [];
      stateSlash.timer = 0;
      stateSlash.cycle = 0;
      stateSlash.shaken = false;
      stateSlash.prevMx = mouse.x;
      stateSlash.prevMy = mouse.y;
      stateSlash.predDirX = Math.cos(Math.random() * Math.PI * 2);
      stateSlash.predDirY = Math.sin(Math.random() * Math.PI * 2);
    });

    if (truePattern == false) showText("FALL.");
  }
  function updateSlash(dt) {
    const mx = mouse.x;
    const my = mouse.y;

    const mvx = mx - stateSlash.prevMx;
    const mvy = my - stateSlash.prevMy;
    const moveLen = Math.hypot(mvx, mvy);

    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      stateSlash.predDirX +=
        (tx - stateSlash.predDirX) * Math.min(1, dt * turnSpeed);
      stateSlash.predDirY +=
        (ty - stateSlash.predDirY) * Math.min(1, dt * turnSpeed);

      const d = Math.hypot(stateSlash.predDirX, stateSlash.predDirY) || 1;

      stateSlash.predDirX /= d;
      stateSlash.predDirY /= d;
    }

    stateSlash.prevMx = mx;
    stateSlash.prevMy = my;

    const predictionDistance = 100;
    const px = mx + stateSlash.predDirX * predictionDistance;
    const py = my + stateSlash.predDirY * predictionDistance;

    const cycle = stateSlash.cycle;

    if (stateSlash.timer === 0) {
      stateSlash.change = false;
      if (cycle === 3) {
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Slash/Fall_Final.ogg`,
          0.75,
          undefined,
          undefined,
          undefined,
          "50",
        );
        const base =
          Math.atan2(stateSlash.predDirY, stateSlash.predDirX) +
          ((Math.random() - 0.5) * Math.PI) / 3;
        const spread = Math.PI / 12 + (Math.PI / 2.667) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 2.667) * Math.random();

        stateSlash.beams.push(spawnBeam(px, py, base, 1.5));
        stateSlash.beams.push(spawnBeam(px, py, base + spread, 1.5));
        stateSlash.beams.push(spawnBeam(px, py, base - spread2, 1.5));
      } else if (cycle < 3) {
        if (!hardMode) {
          const base =
            Math.atan2(stateSlash.predDirY, stateSlash.predDirX) +
            ((Math.random() - 0.5) * Math.PI) / 3;
          stateSlash.beams.push(spawnBeam(px, py, base, 1));
        } else {
          const base =
            Math.atan2(stateSlash.predDirY, stateSlash.predDirX) +
            ((Math.random() - 0.5) * Math.PI) / 3;
          const spread = Math.PI / 12 + (Math.PI / 1.2) * Math.random();

          stateSlash.beams.push(spawnBeam(px, py, base));
          stateSlash.beams.push(spawnBeam(px, py, base + spread));
        }
      }
    }

    stateSlash.timer += dt;
    if (stateSlash.timer >= (cycle < 3 ? 0.25 : 0.75) && !stateSlash.change) {
      stateSlash.change = true;
      if (cycle === 3) {
        changeEnemy(Celestial_FinalSwing);
      } else if (cycle < 3) {
        stateSlash.flipped *= -1;
        changeEnemy(
          stateSlash.flipped < 0 ? Celestial_Swing : Celestial_SwingFlipped,
        );
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Slash/Fall_Variation_${Math.random() < 0.5 ? "1" : "2"}.ogg`,
          0.75,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
    }

    const DURATIONS =
      casualMode && phase != 4 ? [1.5, 1.5, 1.5, 1.5] : [1, 1, 1, 1.5];
    if (
      casualMode &&
      cycle < 3 &&
      !stateSlash.shaken &&
      stateSlash.timer >= 1
    ) {
      stateSlash.shaken = true;
      shakeScreen();
    }
    if (stateSlash.timer >= DURATIONS[cycle]) {
      stateSlash.timer = 0;
      stateSlash.cycle = cycle + 1;
      if (!casualMode || cycle === 3) shakeScreen();
      stateSlash.shaken = false;
    }

    let needsCompact = false;
    for (const b of stateSlash.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompact = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompact) compact(stateSlash.beams);
  }
  function drawSlash(ctx) {
    for (const b of stateSlash.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }
  function drawSlashFront(ctx) {
    for (const b of stateSlash.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }

  const stateSlashBeams = {
    beams: [],
    timer: 0,
    cycle: 0,
    prevMx: 0,
    prevMy: 0,
    flipped: 1,
    shaken: false,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),
    beamSpawn: false,
  };
  function enterSlashBeams() {
    enterOrbit(() => {
      stateSlashBeams.beams = [];
      stateSlashBeams.timer = 0;
      stateSlashBeams.cycle = 0;
      stateSlashBeams.shaken = false;
      stateSlashBeams.prevMx = mouse.x;
      stateSlashBeams.prevMy = mouse.y;
      stateSlashBeams.predDirX = Math.cos(Math.random() * Math.PI * 2);
      stateSlashBeams.predDirY = Math.sin(Math.random() * Math.PI * 2);
      stateSlashBeams.beamSpawn = false;
    });
  }
  function updateSlashBeams(dt) {
    const mx = mouse.x;
    const my = mouse.y;

    const mvx = mx - stateSlashBeams.prevMx;
    const mvy = my - stateSlashBeams.prevMy;
    const moveLen = Math.hypot(mvx, mvy);

    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      stateSlashBeams.predDirX +=
        (tx - stateSlashBeams.predDirX) * Math.min(1, dt * turnSpeed);
      stateSlashBeams.predDirY +=
        (ty - stateSlashBeams.predDirY) * Math.min(1, dt * turnSpeed);

      const d =
        Math.hypot(stateSlashBeams.predDirX, stateSlashBeams.predDirY) || 1;

      stateSlashBeams.predDirX /= d;
      stateSlashBeams.predDirY /= d;
    }

    stateSlashBeams.prevMx = mx;
    stateSlashBeams.prevMy = my;

    const predictionDistance = 100;
    const px = mx + stateSlashBeams.predDirX * predictionDistance;
    const py = my + stateSlashBeams.predDirY * predictionDistance;

    const cycle = stateSlashBeams.cycle;

    if (stateSlashBeams.timer === 0) {
      stateSlashBeams.change = false;
      if (cycle === 3) {
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Slash/Fall_Final.ogg`,
          0.75,
          undefined,
          undefined,
          undefined,
          "50",
        );
        const base =
          Math.atan2(stateSlashBeams.predDirY, stateSlashBeams.predDirX) +
          ((Math.random() - 0.5) * Math.PI) / 3;
        const spread = Math.PI / 12 + (Math.PI / 2.667) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 2.667) * Math.random();

        stateSlashBeams.beams.push(spawnBeam(px, py, base, 1.5));
        stateSlashBeams.beams.push(spawnBeam(px, py, base + spread, 1.5));
        stateSlashBeams.beams.push(spawnBeam(px, py, base - spread2, 1.5));
      } else if (cycle < 3) {
        if (!hardMode) {
          const base =
            Math.atan2(stateSlashBeams.predDirY, stateSlashBeams.predDirX) +
            ((Math.random() - 0.5) * Math.PI) / 3;
          stateSlashBeams.beams.push(spawnBeam(px, py, base, 1));
        } else {
          const base =
            Math.atan2(stateSlashBeams.predDirY, stateSlashBeams.predDirX) +
            ((Math.random() - 0.5) * Math.PI) / 3;
          const spread = Math.PI / 12 + (Math.PI / 1.2) * Math.random();

          stateSlashBeams.beams.push(spawnBeam(px, py, base));
          stateSlashBeams.beams.push(spawnBeam(px, py, base + spread));
        }
      }
    }
    if (
      stateSlashBeams.timer >= 0.75 &&
      cycle == 1 &&
      !stateSlashBeams.beamSpawn
    ) {
      stateSlashBeams.beamSpawn = true;
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Slash/Silence_Slash.ogg`,
        0.8,
        undefined,
        undefined,
        undefined,
        "50",
      );
      const base =
        Math.atan2(stateSlashBeams.predDirY, stateSlashBeams.predDirX) +
        ((Math.random() - 0.5) * Math.PI) / 3;
      if (hardMode && phase == 4) {
        const spread = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread3 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();
        const spread4 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();

        stateSlashBeams.beams.push(spawnBeam(px, py, base, 1.25));
        stateSlashBeams.beams.push(spawnBeam(px, py, base + spread, 1.25));
        stateSlashBeams.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        stateSlashBeams.beams.push(spawnBeam(px, py, base + spread3, 1.25));
        stateSlashBeams.beams.push(spawnBeam(px, py, base - spread4, 1.25));
      } else {
        const spread = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread3 = Math.PI / 2.571 + (Math.PI / 4.5) * Math.random();

        stateSlashBeams.beams.push(spawnBeam(px, py, base, 1.25));
        stateSlashBeams.beams.push(spawnBeam(px, py, base + spread, 1.25));
        stateSlashBeams.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        stateSlashBeams.beams.push(spawnBeam(px, py, base + spread3, 1.25));
      }
    }

    stateSlashBeams.timer += dt;
    if (
      stateSlashBeams.timer >= (cycle < 3 ? 0.25 : 0.75) &&
      !stateSlashBeams.change
    ) {
      stateSlashBeams.change = true;
      if (cycle === 2 || cycle === 3) {
        changeEnemy(Celestial_FinalSwing);
      } else if (cycle < 2) {
        stateSlashBeams.flipped *= -1;
        changeEnemy(
          stateSlashBeams.flipped < 0
            ? Celestial_Swing
            : Celestial_SwingFlipped,
        );
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Slash/Fall_Variation_${Math.random() < 0.5 ? "1" : "2"}.ogg`,
          0.75,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
    }

    const DURATIONS =
      casualMode && phase != 4 ? [1.5, 1.5, 1.5, 1.5] : [1, 1, 1, 1.5];
    if (
      casualMode &&
      cycle < 3 &&
      !stateSlashBeams.shaken &&
      stateSlashBeams.timer >= 1
    ) {
      stateSlashBeams.shaken = true;
      shakeScreen();
    }
    if (stateSlashBeams.timer >= DURATIONS[cycle]) {
      stateSlashBeams.timer = 0;
      stateSlashBeams.cycle = cycle + 1;
      if (!casualMode || cycle === 3) shakeScreen();
      stateSlashBeams.shaken = false;
    }

    let needsCompact = false;
    for (const b of stateSlashBeams.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompact = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompact) compact(stateSlashBeams.beams);
  }
  function drawSlashBeams(ctx) {
    for (const b of stateSlashBeams.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }
  function drawSlashBeamsFront(ctx) {
    for (const b of stateSlashBeams.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }

  const stateImplosion = {
    circles: [],
    spawnTimer: 0,
    spawned: 0,
  };
  function enterImplosion() {
    enterOrbit(() => {
      stateImplosion.circles = [];
      stateImplosion.spawnTimer = 0;
      stateImplosion.spawned = 0;
    });

    if (truePattern == false) showText("BOOM.");
  }
  function updateImplosion(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateImplosion;

    s.spawnTimer += dt;

    const interval = 1 / 15;
    while (s.spawnTimer >= interval && s.spawned < 15) {
      s.spawnTimer -= interval;
      s.spawned++;
      s.circles.push(spawnImplosionCircle());
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Charge.ogg`,
        1.5,
        undefined,
        undefined,
        undefined,
        true,
      );
    }

    let needsCompact = false;
    for (const c of s.circles) {
      c.t += dt;
      c.rotation += dt * (c.phase === 2 ? 24 : (Math.PI * 2) / 1.5);
      if (c.phase <= 1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.x += dx * followAmount;
        c.y += dy * followAmount;
      }
      c.opacity += dt * 4;

      if (c.t < 0.25) {
        c.r = 5;
      } else if (c.t < 1.5) {
        const p = (c.t - 0.25) / 1.25;
        const eased = p * p * (3 - 2 * p);
        c.r = c.targetR * eased;
        c.phase = 1;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Explode_${1 + Math.floor(Math.random() * 3)}.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            true,
          );
        }
        if (c.phase < 2) {
          c.burstT = 0;
        }
        c.phase = 2;
        c.burstT += dt;
        c.r -= dt * 600;
        if (c.r <= 0) {
          c.active = false;
          needsCompact = true;
        }
      }

      if (c.phase === 2) {
        const dx = mx - c.x;
        const dy = my - c.y;

        const hitR = c.r;

        if (dx * dx + dy * dy <= hitR * hitR && c.burstT < 0.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompact) compact(s.circles);
  }
  function drawImplosion(ctx) {
    for (const c of stateImplosion.circles) drawImplosionCircleBack(ctx, c);
  }
  function drawImplosionFront(ctx) {
    for (const c of stateImplosion.circles) drawImplosionCircleFront(ctx, c);
  }

  const stateSlashImplosion = {
    beams: [],
    timer: 0,
    cycle: 0,
    prevMx: 0,
    prevMy: 0,
    flipped: 1,
    shaken: false,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),

    circles: [],
    spawnTimer: 0,
    spawned: 0,
  };
  function enterSlashImplosion() {
    enterOrbit(() => {
      stateSlashImplosion.beams = [];
      stateSlashImplosion.timer = 0;
      stateSlashImplosion.cycle = 0;
      stateSlashImplosion.shaken = false;
      stateSlashImplosion.prevMx = mouse.x;
      stateSlashImplosion.prevMy = mouse.y;
      stateSlashImplosion.predDirX = Math.cos(Math.random() * Math.PI * 2);
      stateSlashImplosion.predDirY = Math.sin(Math.random() * Math.PI * 2);

      stateSlashImplosion.circles = [];
      stateSlashImplosion.spawnTimer = 0;
      stateSlashImplosion.spawned = 0;
    });
  }
  function updateSlashImplosion(dt) {
    const mx = mouse.x;
    const my = mouse.y;

    const mvx = mx - stateSlashImplosion.prevMx;
    const mvy = my - stateSlashImplosion.prevMy;
    const moveLen = Math.hypot(mvx, mvy);

    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      stateSlashImplosion.predDirX +=
        (tx - stateSlashImplosion.predDirX) * Math.min(1, dt * turnSpeed);
      stateSlashImplosion.predDirY +=
        (ty - stateSlashImplosion.predDirY) * Math.min(1, dt * turnSpeed);

      const d =
        Math.hypot(
          stateSlashImplosion.predDirX,
          stateSlashImplosion.predDirY,
        ) || 1;

      stateSlashImplosion.predDirX /= d;
      stateSlashImplosion.predDirY /= d;
    }

    stateSlashImplosion.prevMx = mx;
    stateSlashImplosion.prevMy = my;

    const predictionDistance = 100;
    const px = mx + stateSlashImplosion.predDirX * predictionDistance;
    const py = my + stateSlashImplosion.predDirY * predictionDistance;

    const cycle = stateSlashImplosion.cycle;

    if (stateSlashImplosion.timer === 0) {
      stateSlashImplosion.change = false;
      if (cycle === 3) {
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Slash/Fall_Final.ogg`,
          0.75,
          undefined,
          undefined,
          undefined,
          "50",
        );
        const base =
          Math.atan2(
            stateSlashImplosion.predDirY,
            stateSlashImplosion.predDirX,
          ) +
          ((Math.random() - 0.5) * Math.PI) / 3;
        const spread = Math.PI / 12 + (Math.PI / 2.667) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 2.667) * Math.random();

        stateSlashImplosion.beams.push(spawnBeam(px, py, base, 1.5));
        stateSlashImplosion.beams.push(spawnBeam(px, py, base + spread, 1.5));
        stateSlashImplosion.beams.push(spawnBeam(px, py, base - spread2, 1.5));
      } else if (cycle < 3) {
        if (!hardMode) {
          const base =
            Math.atan2(
              stateSlashImplosion.predDirY,
              stateSlashImplosion.predDirX,
            ) +
            ((Math.random() - 0.5) * Math.PI) / 3;
          stateSlashImplosion.beams.push(spawnBeam(px, py, base, 1));
        } else {
          const base =
            Math.atan2(
              stateSlashImplosion.predDirY,
              stateSlashImplosion.predDirX,
            ) +
            ((Math.random() - 0.5) * Math.PI) / 3;
          const spread = Math.PI / 12 + (Math.PI / 1.2) * Math.random();

          stateSlashImplosion.beams.push(spawnBeam(px, py, base));
          stateSlashImplosion.beams.push(spawnBeam(px, py, base + spread));
        }
      }
    }

    stateSlashImplosion.timer += dt;
    if (
      stateSlashImplosion.timer >= (cycle < 3 ? 0.25 : 0.75) &&
      !stateSlashImplosion.change
    ) {
      stateSlashImplosion.change = true;
      if (cycle === 3) {
        changeEnemy(Celestial_FinalSwing);
      } else if (cycle < 3) {
        stateSlashImplosion.flipped *= -1;
        changeEnemy(
          stateSlashImplosion.flipped < 0
            ? Celestial_Swing
            : Celestial_SwingFlipped,
        );
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Slash/Fall_Variation_${Math.random() < 0.5 ? "1" : "2"}.ogg`,
          0.75,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
    }

    const DURATIONS =
      casualMode && phase != 4 ? [1.5, 1.5, 1.5, 1.5] : [1, 1, 1, 1.5];
    if (
      casualMode &&
      cycle < 3 &&
      !stateSlashImplosion.shaken &&
      stateSlashImplosion.timer >= 1
    ) {
      stateSlashImplosion.shaken = true;
      shakeScreen();
    }
    if (stateSlashImplosion.timer >= DURATIONS[cycle]) {
      stateSlashImplosion.timer = 0;
      stateSlashImplosion.cycle = cycle + 1;
      if (!casualMode || cycle === 3) shakeScreen();
      stateSlashImplosion.shaken = false;
    }

    let needsCompact = false;
    for (const b of stateSlashImplosion.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompact = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompact) compact(stateSlashImplosion.beams);

    const s = stateSlashImplosion;

    s.spawnTimer += dt;

    const interval = 1 / 15;
    while (s.spawnTimer >= interval && s.spawned < 15) {
      s.spawnTimer -= interval;
      s.spawned++;
      s.circles.push(spawnImplosionCircle());
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Charge.ogg`,
        1.5,
        undefined,
        undefined,
        undefined,
        true,
      );
    }

    let needsCompactImp = false;
    for (const c of s.circles) {
      c.t += dt;
      c.rotation += dt * (c.phase === 2 ? 24 : (Math.PI * 2) / 1.5);
      if (c.phase <= 1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.x += dx * followAmount;
        c.y += dy * followAmount;
      }
      c.opacity += dt * 4;

      if (c.t < 0.25) {
        c.r = 5;
      } else if (c.t < 1.5) {
        const p = (c.t - 0.25) / 1.25;
        const eased = p * p * (3 - 2 * p);
        c.r = c.targetR * eased;
        c.phase = 1;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Explode_${1 + Math.floor(Math.random() * 3)}.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            true,
          );
        }
        if (c.phase < 2) {
          c.burstT = 0;
        }
        c.phase = 2;
        c.burstT += dt;
        c.r -= dt * 600;
        if (c.r <= 0) {
          c.active = false;
          needsCompactImp = true;
        }
      }

      if (c.phase === 2) {
        const dx = mx - c.x;
        const dy = my - c.y;

        const hitR = c.r;

        if (dx * dx + dy * dy <= hitR * hitR && c.burstT < 0.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompactImp) compact(s.circles);
  }
  function drawSlashImplosion(ctx) {
    for (const c of stateSlashImplosion.circles)
      drawImplosionCircleBack(ctx, c);
    for (const b of stateSlashImplosion.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }
  function drawSlashImplosionFront(ctx) {
    for (const c of stateSlashImplosion.circles)
      drawImplosionCircleFront(ctx, c);
    for (const b of stateSlashImplosion.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }

  const statePizzaCutter = {
    spokes: [],
    t: 0,
    cycle: 0,
    spawned: false,
    cx: 0,
    cy: 0,
  };
  function enterPizzaCutter() {
    const cx = mouse.x + (Math.random() - 0.5) * 2000;
    const cy = mouse.y + (Math.random() - 0.5) * 2000;
    changeEnemy(Celestial_CutterStart, false, () => {
      changeEnemy(Celestial_CutterLoop, true);
    });
    enterFixed(cx, cy, true, () => {
      statePizzaCutter.spokes = [];
      statePizzaCutter.t = 0;
      statePizzaCutter.cycle = 0;
      statePizzaCutter.spawned = false;
      statePizzaCutter.cx = cx;
      statePizzaCutter.cy = cy;
    });
  }
  function updatePizzaCutter(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    statePizzaCutter.t += dt;

    if (!statePizzaCutter.spawned) {
      if (statePizzaCutter.cycle == 0)
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      else
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge_Var.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      statePizzaCutter.spokes.push(spawnPizza());
      statePizzaCutter.spawned = true;
    }

    for (const s of statePizzaCutter.spokes) {
      s.t += dt;

      const p = Math.min(s.t / 2, 1);
      if (p < 1) {
        const cursorAngle = Math.atan2(my - s.y, mx - s.x);
        let angleDiff = cursorAngle - s.targetAngle;
        if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        const turnSpeed = 0.1;
        s.targetAngle += angleDiff * Math.min(1, dt * turnSpeed);
      }
      const eased = 1 - (1 - p) * (1 - p);
      s.angle = s.startAngle + (s.targetAngle - s.startAngle) * eased;

      if (s.t >= 2 && s.t < 2.5) {
        const len = 20000;
        const w = 90;

        const dx = mx - s.x;
        const dy = my - s.y;

        for (let i = 0; i < (casualMode ? 6 : 8); i++) {
          const angle = s.angle + i * (Math.PI / (casualMode ? 3 : 4));

          const cos = Math.cos(-angle);
          const sin = Math.sin(-angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const halfLen = len;
          const halfW = w / 2;

          if (Math.abs(rx) < halfLen && Math.abs(ry) < halfW && s.t < 2.1) {
            checkDeath("Celestial");
            break;
          }
        }
      }
      if (s.t >= 2.5) {
        s.offset += dt * 10000;
      }
      if (s.t > 3) {
        s.active = false;
      }
    }

    if (
      statePizzaCutter.t >= 1.75 &&
      statePizzaCutter.cycle == 3 &&
      !statePizzaCutter.change
    ) {
      statePizzaCutter.change = true;
      changeEnemy(Celestial_CutterEnd);
    }
    if (statePizzaCutter.t >= 2) {
      statePizzaCutter.t = 0;
      statePizzaCutter.cycle++;
      shakeScreen();
      if (statePizzaCutter.cycle < 4) {
        statePizzaCutter.spawned = false;
        statePizzaCutter.change = false;
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Impact.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      } else {
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Final.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
    }
  }
  function drawPizzaCutter(ctx) {
    for (const s of statePizzaCutter.spokes) {
      ctx.save();

      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      const isLethal = s.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = isLethal ? 90 : 100;
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;

        const cos = Math.cos(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));
        const sin = Math.sin(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = s.t >= 2.75 ? Math.min(0, (3 - s.t) * 4) : 1;

          const drawX = Math.max(x, s.offset);
          const glow = 100;

          const gradTop = ctx.createLinearGradient(0, -w / 2 - glow, 0, -w / 2);
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(0, w / 2, 0, w / 2 + glow);
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          const leftGrad = ctx.createLinearGradient(drawX - glow, 0, drawX, 0);
          leftGrad.addColorStop(0, "rgba(255,0,192,0)");
          leftGrad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = leftGrad;
          ctx.fillRect(drawX - glow, -w / 2 - 1, glow, w + 2);

          const rightGrad = ctx.createLinearGradient(
            drawX + len,
            0,
            drawX + len + glow,
            0,
          );
          rightGrad.addColorStop(0, "#ff00cc");
          rightGrad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = rightGrad;
          ctx.fillRect(drawX + len, -w / 2 - 1, glow, w + 2);

          const points = [
            [drawX, -w / 2, -0.9983, -1.0083],
            [drawX + len, -w / 2, -0.0017, -1.0083],
            [drawX, w / 2, -0.9983, 0.0083],
            [drawX + len, w / 2, -0.0017, 0.0083],
          ];

          for (const [px, py, ox, oy] of points) {
            const grad = ctx.createRadialGradient(px, py, 0, px, py, glow);

            grad.addColorStop(0, "#ff00cc");
            grad.addColorStop(1, "rgba(255,0,192,0)");

            ctx.fillStyle = grad;
            ctx.fillRect(px + ox * glow, py + oy * glow, glow, glow);
          }

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX, -w / 2, len, w);
        } else if (i < (casualMode ? 3 : 4)) {
          ctx.globalAlpha =
            s.t < 0.25 && statePizzaCutter.cycle == 0 ? s.t * 3 : 0.75;

          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0)");
          grad.addColorStop(0.45, "#ff00cc");
          grad.addColorStop(0.55, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(x, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
  }
  function drawPizzaCutterFront(ctx) {
    for (const s of statePizzaCutter.spokes) {
      ctx.save();

      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      const isLethal = s.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = 90;
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;

        const cos = Math.cos(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));
        const sin = Math.sin(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = s.t >= 2.75 ? (3 - s.t) * 4 : 1;
          ctx.beginPath();
          ctx.fillStyle = "black";
          ctx.fillRect(Math.max(x, s.offset), -w / 2, len, w);
        }
      }

      ctx.restore();
    }
  }

  const statePizzaCutterCrumble = {
    spokes: [],
    t: 0,
    cycle: 0,
    spawned: false,
    cx: 0,
    cy: 0,

    circles: [],
    explosions: [],
  };
  function enterPizzaCutterCrumble() {
    const cx = mouse.x + (Math.random() - 0.5) * 2000;
    const cy = mouse.y + (Math.random() - 0.5) * 2000;
    changeEnemy(Celestial_CutterStart, false, () => {
      changeEnemy(Celestial_CutterLoop, true);
    });
    enterFixed(cx, cy, true, () => {
      statePizzaCutterCrumble.spokes = [];
      statePizzaCutterCrumble.t = 0;
      statePizzaCutterCrumble.cycle = 0;
      statePizzaCutterCrumble.spawned = false;
      statePizzaCutterCrumble.cx = cx;
      statePizzaCutterCrumble.cy = cy;
      statePizzaCutterCrumble.circles = [];
      statePizzaCutterCrumble.explosions = [];
    });
  }
  function updatePizzaCutterCrumble(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    statePizzaCutterCrumble.t += dt;
    for (const e of statePizzaCutterCrumble.explosions) e.t += dt;
    statePizzaCutterCrumble.explosions =
      statePizzaCutterCrumble.explosions.filter((e) => e.t < 1);

    if (!statePizzaCutterCrumble.spawned) {
      if (statePizzaCutterCrumble.cycle == 0)
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      else
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge_Var.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      statePizzaCutterCrumble.spokes.push(spawnPizza(statePizzaCutterCrumble));
      for (let i = 0; i < (casualMode ? 200 : 300); i++) {
        statePizzaCutterCrumble.circles.push(spawnCircle(2));
      }
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      statePizzaCutterCrumble.spawned = true;
    }

    for (const s of statePizzaCutterCrumble.spokes) {
      s.t += dt;

      const p = Math.min(s.t / 2, 1);
      if (p < 1) {
        const cursorAngle = Math.atan2(my - s.y, mx - s.x);
        let angleDiff = cursorAngle - s.targetAngle;
        if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        const turnSpeed = 0.1;
        s.targetAngle += angleDiff * Math.min(1, dt * turnSpeed);
      }
      const eased = 1 - (1 - p) * (1 - p);
      s.angle = s.startAngle + (s.targetAngle - s.startAngle) * eased;

      if (s.t >= 2 && s.t < 2.5) {
        const len = 20000;
        const w = 90;

        const dx = mx - s.x;
        const dy = my - s.y;

        for (let i = 0; i < (casualMode ? 6 : 8); i++) {
          const angle = s.angle + i * (Math.PI / (casualMode ? 3 : 4));

          const cos = Math.cos(-angle);
          const sin = Math.sin(-angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const halfLen = len;
          const halfW = w / 2;

          if (Math.abs(rx) < halfLen && Math.abs(ry) < halfW && s.t < 2.1) {
            checkDeath("Celestial");
            break;
          }
        }
      }
      if (s.t >= 2.5) {
        s.offset += dt * 10000;
      }
      if (s.t > 3) {
        s.active = false;
      }
    }

    if (
      statePizzaCutterCrumble.t >= 1.75 &&
      statePizzaCutterCrumble.cycle == 3 &&
      !statePizzaCutterCrumble.change
    ) {
      statePizzaCutterCrumble.change = true;
      changeEnemy(Celestial_CutterEnd);
    }
    if (statePizzaCutterCrumble.t >= 2) {
      statePizzaCutterCrumble.t = 0;
      statePizzaCutterCrumble.cycle++;
      shakeScreen();
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      if (statePizzaCutterCrumble.cycle < 4) {
        statePizzaCutterCrumble.spawned = false;
        statePizzaCutterCrumble.change = false;
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Impact.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      } else {
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Final.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
    }

    let needsCompact = false;
    for (const c of statePizzaCutterCrumble.circles) {
      c.t += dt;

      if (c.t < 2) {
        const dx = mx - c.tx;
        const dy = my - c.ty;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.tx += dx * followAmount;
        c.ty += dy * followAmount;
        const p = c.t / 2;

        const eased = 1 - (1 - p) * (1 - p);

        c.x = c.sx + (c.tx - c.sx) * eased;
        c.y = c.sy + (c.ty - c.sy) * eased;
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = c.targetR * eased;
      } else if (c.t < 2) {
        c.r = c.targetR;
      } else {
        if (!c.shake) {
          c.shake = true;
          statePizzaCutterCrumble.explosions.push({
            x: c.x,
            y: c.y,
            r: c.targetR,
            t: 0,
            rot: Math.random(),
            s: Math.floor(10 + Math.random() * 11),
          });
        }
        c.r = c.targetR * (1 - Math.min(c.t - 2, 1));
        if (c.r <= 0) {
          c.active = false;
          needsCompact = true;
        }
      }

      if (c.t >= 2 && c.t <= 2.1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        if (dx * dx + dy * dy <= c.r * c.r) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompact) compact(statePizzaCutterCrumble.circles);
  }
  function drawPizzaCutterCrumble(ctx) {
    for (const s of statePizzaCutterCrumble.spokes) {
      ctx.save();

      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      const isLethal = s.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = isLethal ? 90 : 100;
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;

        const cos = Math.cos(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));
        const sin = Math.sin(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = s.t >= 2.75 ? Math.min(0, (3 - s.t) * 4) : 1;

          const drawX = Math.max(x, s.offset);
          const glow = 100;

          const gradTop = ctx.createLinearGradient(0, -w / 2 - glow, 0, -w / 2);
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(0, w / 2, 0, w / 2 + glow);
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          const leftGrad = ctx.createLinearGradient(drawX - glow, 0, drawX, 0);
          leftGrad.addColorStop(0, "rgba(255,0,192,0)");
          leftGrad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = leftGrad;
          ctx.fillRect(drawX - glow, -w / 2 - 1, glow, w + 2);

          const rightGrad = ctx.createLinearGradient(
            drawX + len,
            0,
            drawX + len + glow,
            0,
          );
          rightGrad.addColorStop(0, "#ff00cc");
          rightGrad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = rightGrad;
          ctx.fillRect(drawX + len, -w / 2 - 1, glow, w + 2);

          const points = [
            [drawX, -w / 2, -0.9983, -1.0083],
            [drawX + len, -w / 2, -0.0017, -1.0083],
            [drawX, w / 2, -0.9983, 0.0083],
            [drawX + len, w / 2, -0.0017, 0.0083],
          ];

          for (const [px, py, ox, oy] of points) {
            const grad = ctx.createRadialGradient(px, py, 0, px, py, glow);

            grad.addColorStop(0, "#ff00cc");
            grad.addColorStop(1, "rgba(255,0,192,0)");

            ctx.fillStyle = grad;
            ctx.fillRect(px + ox * glow, py + oy * glow, glow, glow);
          }

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX, -w / 2, len, w);
        } else if (i < (casualMode ? 3 : 4)) {
          ctx.globalAlpha =
            s.t < 0.25 && statePizzaCutterCrumble.cycle == 0 ? s.t * 3 : 0.75;

          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0)");
          grad.addColorStop(0.45, "#ff00cc");
          grad.addColorStop(0.55, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(x, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
    for (const c of statePizzaCutterCrumble.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2 && c.r >= 0) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
  }
  function drawPizzaCutterCrumbleFront(ctx) {
    for (const s of statePizzaCutterCrumble.spokes) {
      ctx.save();

      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      const isLethal = s.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = 90;
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;

        const cos = Math.cos(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));
        const sin = Math.sin(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = s.t >= 2.75 ? (3 - s.t) * 4 : 1;
          ctx.beginPath();
          ctx.fillStyle = "black";
          ctx.fillRect(Math.max(x, s.offset), -w / 2, len, w);
        }
      }

      ctx.restore();
    }
    for (const e of statePizzaCutterCrumble.explosions) {
      const r = e.r * (1 - Math.pow(e.t, 5));
      const spikes = e.s;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot * Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2;
        const inner = r * 0.667;
        const outer = r * 0.833;
        ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(
          Math.cos(a + Math.PI / spikes) * outer,
          Math.sin(a + Math.PI / spikes) * outer,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (const c of statePizzaCutterCrumble.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.r >= 0) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  const statePizzaCutterCrumbleBeams = {
    spokes: [],
    t: 0,
    cycle: 0,
    spawned: false,
    cx: 0,
    cy: 0,

    circles: [],
    explosions: [],

    prevMx: 0,
    prevMy: 0,
    beams: [],
    timer: 0,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),
  };
  function enterPizzaCutterCrumbleBeams() {
    const cx = mouse.x + (Math.random() - 0.5) * 2000;
    const cy = mouse.y + (Math.random() - 0.5) * 2000;
    changeEnemy(Celestial_CutterStart, false, () => {
      changeEnemy(Celestial_CutterLoop, true);
    });
    enterFixed(cx, cy, true, () => {
      statePizzaCutterCrumbleBeams.spokes = [];
      statePizzaCutterCrumbleBeams.t = 0;
      statePizzaCutterCrumbleBeams.cycle = 0;
      statePizzaCutterCrumbleBeams.spawned = false;
      statePizzaCutterCrumbleBeams.cx = cx;
      statePizzaCutterCrumbleBeams.cy = cy;
      statePizzaCutterCrumbleBeams.circles = [];
      statePizzaCutterCrumbleBeams.explosions = [];

      statePizzaCutterCrumbleBeams.beams = [];
      statePizzaCutterCrumbleBeams.timer = 0;
      statePizzaCutterCrumbleBeams.prevMx = mouse.x;
      statePizzaCutterCrumbleBeams.prevMy = mouse.y;
      statePizzaCutterCrumbleBeams.predDirX = Math.cos(
        Math.random() * Math.PI * 2,
      );
      statePizzaCutterCrumbleBeams.predDirY = Math.sin(
        Math.random() * Math.PI * 2,
      );
    });
  }
  function updatePizzaCutterCrumbleBeams(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    statePizzaCutterCrumbleBeams.t += dt;
    for (const e of statePizzaCutterCrumbleBeams.explosions) e.t += dt;
    statePizzaCutterCrumbleBeams.explosions =
      statePizzaCutterCrumbleBeams.explosions.filter((e) => e.t < 1);

    if (!statePizzaCutterCrumbleBeams.spawned) {
      if (statePizzaCutterCrumbleBeams.cycle == 0)
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      else
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge_Var.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      statePizzaCutterCrumbleBeams.spokes.push(
        spawnPizza(statePizzaCutterCrumbleBeams),
      );
      for (let i = 0; i < (casualMode ? 200 : 300); i++) {
        statePizzaCutterCrumbleBeams.circles.push(spawnCircle(2));
      }
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      statePizzaCutterCrumbleBeams.spawned = true;
    }

    for (const s of statePizzaCutterCrumbleBeams.spokes) {
      s.t += dt;

      const p = Math.min(s.t / 2, 1);
      if (p < 1) {
        const cursorAngle = Math.atan2(my - s.y, mx - s.x);
        let angleDiff = cursorAngle - s.targetAngle;
        if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        const turnSpeed = 0.1;
        s.targetAngle += angleDiff * Math.min(1, dt * turnSpeed);
      }
      const eased = 1 - (1 - p) * (1 - p);
      s.angle = s.startAngle + (s.targetAngle - s.startAngle) * eased;

      if (s.t >= 2 && s.t < 2.5) {
        const len = 20000;
        const w = 90;

        const dx = mx - s.x;
        const dy = my - s.y;

        for (let i = 0; i < (casualMode ? 6 : 8); i++) {
          const angle = s.angle + i * (Math.PI / (casualMode ? 3 : 4));

          const cos = Math.cos(-angle);
          const sin = Math.sin(-angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const halfLen = len;
          const halfW = w / 2;

          if (Math.abs(rx) < halfLen && Math.abs(ry) < halfW && s.t < 2.1) {
            checkDeath("Celestial");
            break;
          }
        }
      }
      if (s.t >= 2.5) {
        s.offset += dt * 10000;
      }
      if (s.t > 3) {
        s.active = false;
      }
    }

    if (
      statePizzaCutterCrumbleBeams.t >= 1.75 &&
      statePizzaCutterCrumbleBeams.cycle == 3 &&
      !statePizzaCutterCrumbleBeams.change
    ) {
      statePizzaCutterCrumbleBeams.change = true;
      changeEnemy(Celestial_CutterEnd);
    }
    if (statePizzaCutterCrumbleBeams.t >= 2) {
      statePizzaCutterCrumbleBeams.t = 0;
      statePizzaCutterCrumbleBeams.cycle++;
      shakeScreen();
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      if (statePizzaCutterCrumbleBeams.cycle < 4) {
        statePizzaCutterCrumbleBeams.spawned = false;
        statePizzaCutterCrumbleBeams.change = false;
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Impact.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      } else {
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Final.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
    }

    let needsCompact = false;
    for (const c of statePizzaCutterCrumbleBeams.circles) {
      c.t += dt;

      if (c.t < 2) {
        const dx = mx - c.tx;
        const dy = my - c.ty;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.tx += dx * followAmount;
        c.ty += dy * followAmount;
        const p = c.t / 2;

        const eased = 1 - (1 - p) * (1 - p);

        c.x = c.sx + (c.tx - c.sx) * eased;
        c.y = c.sy + (c.ty - c.sy) * eased;
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = c.targetR * eased;
      } else if (c.t < 2) {
        c.r = c.targetR;
      } else {
        if (!c.shake) {
          c.shake = true;
          statePizzaCutterCrumbleBeams.explosions.push({
            x: c.x,
            y: c.y,
            r: c.targetR,
            t: 0,
            rot: Math.random(),
            s: Math.floor(10 + Math.random() * 11),
          });
        }
        c.r = c.targetR * (1 - Math.min(c.t - 2, 1));
        if (c.r <= 0) {
          c.active = false;
          needsCompact = true;
        }
      }

      if (c.t >= 2 && c.t <= 2.1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        if (dx * dx + dy * dy <= c.r * c.r) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompact) compact(statePizzaCutterCrumbleBeams.circles);

    const s = statePizzaCutterCrumbleBeams;
    const mvx = mx - s.prevMx;
    const mvy = my - s.prevMy;
    s.prevMx = mx;
    s.prevMy = my;
    const moveLen = Math.hypot(mvx, mvy);
    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      s.predDirX += (tx - s.predDirX) * Math.min(1, dt * turnSpeed);
      s.predDirY += (ty - s.predDirY) * Math.min(1, dt * turnSpeed);

      const d = Math.hypot(s.predDirX, s.predDirY) || 1;

      s.predDirX /= d;
      s.predDirY /= d;
    }
    const predictionDistance = 100;
    const px = mx + s.predDirX * predictionDistance;
    const py = my + s.predDirY * predictionDistance;
    if (s.timer >= 2 && s.timer <= 3 && s.beams.length == 0) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Slash/Silence_Slash.ogg`,
        0.8,
        undefined,
        undefined,
        undefined,
        "50",
      );
      const base =
        Math.atan2(s.predDirY, s.predDirX) +
        ((Math.random() - 0.5) * Math.PI) / 3;
      if (hardMode && phase == 4) {
        const spread = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread3 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();
        const spread4 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread4, 1.25));
      } else {
        const spread = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread3 = Math.PI / 2.571 + (Math.PI / 4.5) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
      }
    }
    s.timer += dt;
    let needsCompactSlash = false;
    for (const b of s.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        if (!b.shake) {
          b.shake = true;
          shakeScreen();
        }
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompactSlash = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompactSlash) compact(s.beams);
  }
  function drawPizzaCutterCrumbleBeams(ctx) {
    for (const s of statePizzaCutterCrumbleBeams.spokes) {
      ctx.save();

      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      const isLethal = s.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = isLethal ? 90 : 100;
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;

        const cos = Math.cos(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));
        const sin = Math.sin(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = s.t >= 2.75 ? Math.min(0, (3 - s.t) * 4) : 1;

          const drawX = Math.max(x, s.offset);
          const glow = 100;

          const gradTop = ctx.createLinearGradient(0, -w / 2 - glow, 0, -w / 2);
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(0, w / 2, 0, w / 2 + glow);
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          const leftGrad = ctx.createLinearGradient(drawX - glow, 0, drawX, 0);
          leftGrad.addColorStop(0, "rgba(255,0,192,0)");
          leftGrad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = leftGrad;
          ctx.fillRect(drawX - glow, -w / 2 - 1, glow, w + 2);

          const rightGrad = ctx.createLinearGradient(
            drawX + len,
            0,
            drawX + len + glow,
            0,
          );
          rightGrad.addColorStop(0, "#ff00cc");
          rightGrad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = rightGrad;
          ctx.fillRect(drawX + len, -w / 2 - 1, glow, w + 2);

          const points = [
            [drawX, -w / 2, -0.9983, -1.0083],
            [drawX + len, -w / 2, -0.0017, -1.0083],
            [drawX, w / 2, -0.9983, 0.0083],
            [drawX + len, w / 2, -0.0017, 0.0083],
          ];

          for (const [px, py, ox, oy] of points) {
            const grad = ctx.createRadialGradient(px, py, 0, px, py, glow);

            grad.addColorStop(0, "#ff00cc");
            grad.addColorStop(1, "rgba(255,0,192,0)");

            ctx.fillStyle = grad;
            ctx.fillRect(px + ox * glow, py + oy * glow, glow, glow);
          }

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX, -w / 2, len, w);
        } else if (i < (casualMode ? 3 : 4)) {
          ctx.globalAlpha =
            s.t < 0.25 && statePizzaCutterCrumbleBeams.cycle == 0
              ? s.t * 3
              : 0.75;

          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0)");
          grad.addColorStop(0.45, "#ff00cc");
          grad.addColorStop(0.55, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(x, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
    for (const c of statePizzaCutterCrumbleBeams.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2 && c.r >= 0) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }

    for (const b of statePizzaCutterCrumbleBeams.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }
  function drawPizzaCutterCrumbleBeamsFront(ctx) {
    for (const s of statePizzaCutterCrumbleBeams.spokes) {
      ctx.save();

      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      const isLethal = s.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = 90;
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;

        const cos = Math.cos(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));
        const sin = Math.sin(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = s.t >= 2.75 ? (3 - s.t) * 4 : 1;
          ctx.beginPath();
          ctx.fillStyle = "black";
          ctx.fillRect(Math.max(x, s.offset), -w / 2, len, w);
        }
      }

      ctx.restore();
    }
    for (const e of statePizzaCutterCrumbleBeams.explosions) {
      const r = e.r * (1 - Math.pow(e.t, 5));
      const spikes = e.s;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot * Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2;
        const inner = r * 0.667;
        const outer = r * 0.833;
        ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(
          Math.cos(a + Math.PI / spikes) * outer,
          Math.sin(a + Math.PI / spikes) * outer,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (const c of statePizzaCutterCrumbleBeams.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.r >= 0) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    for (const b of statePizzaCutterCrumbleBeams.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }

  const stateFutile = {
    t: 0,
    cycle: 0,

    rift: null,
    snake: null,
    trail: [],
    bloodPool: createBloodPoolState(),
  };
  function enterFutile() {
    enterFixed(-1000, -1000, true, () => {
      const s = stateFutile;
      s.t = 0;
      s.cycle = 0;
      s.snake = null;
      s.rift = spawnFutileRift();
      s.trail = [];
      s.bloodPool = createBloodPoolState();
    });

    if (truePattern == false) showText("FUTILE.");
  }
  function updateFutile(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateFutile;

    s.t += dt;
    s.rift.t += dt;
    updateBloodPool(s.bloodPool, dt);

    const r = s.rift;
    if (r.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Start.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Crack.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (r.t >= 1 && r.t <= 1 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Variation_${Math.floor(1 + Math.random() * 3)}.ogg`,
        undefined,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    if (r.t < 0.25) {
      const p = r.t / 0.25;
      r.scale = 1 - (1 - p) * (1 - p);
    } else if (r.t < 1) {
      r.scale = 1;
    } else {
      const p = (r.t - 1) * 2;
      r.scale = Math.max(0, 1 - p * p);
    }

    if (s.rift.t >= 1 && s.rift.t < 3 && !s.snake) {
      s.snake = spawnSnake(s.rift);
      startBloodPool(s.bloodPool, s.rift);
    }

    const sn = s.snake;
    if (sn) {
      const dx = mx - sn.x;
      const dy = my - sn.y;

      const vLen = Math.sqrt(sn.vx * sn.vx + sn.vy * sn.vy) || 1;
      const vx = sn.vx / vLen;
      const vy = sn.vy / vLen;

      const px = -vy;
      const py = vx;

      const side = dx * px + dy * py;
      const forward = dx * vx + dy * vy;
      const TURN_STRENGTH =
        12 * (forward < 0 ? 0.5 : 1) * (hardMode ? 1.25 : 1);

      sn.vx += px * side * TURN_STRENGTH * dt;
      sn.vy += py * side * TURN_STRENGTH * dt;

      const newLen = Math.sqrt(sn.vx * sn.vx + sn.vy * sn.vy) || 1;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const speed = 2500 * Math.max(1, Math.min(2, dist / 1000));

      sn.vx = (sn.vx / newLen) * speed;
      sn.vy = (sn.vy / newLen) * speed;

      sn.x += sn.vx * dt;
      sn.y += sn.vy * dt;

      const off = 100;
      if (s.rift.t < 3) {
        s.trail.push({
          x: sn.x + (Math.random() - 0.5) * off,
          y: sn.y + (Math.random() - 0.5) * off,
          r: 200,
          a: Math.random() * Math.PI * 2,
        });
        shakeScreen();
      }

      if (s.rift.t >= 3) {
        sn.vx *= 0.85;
        sn.vy *= 0.85;
      }
    }

    for (const p of s.trail) {
      const dx = p.x - mx;
      const dy = p.y - my;
      if (dx * dx + dy * dy < p.r * p.r && p.r > 176) {
        checkDeath("Celestial");
      }
      p.r -=
        dt * Math.max(50, p.r) * 1.25 * (s.t >= 12 ? (s.t - 11) * 1.25 : 1);
    }
    s.trail = s.trail.filter((p) => p.r > 0);

    if (s.rift.t >= 3) {
      s.cycle++;

      if (s.cycle < 4) {
        s.rift = spawnFutileRift();
      }

      s.snake = null;
    }
  }
  function drawFutile(ctx) {
    const s = stateFutile;

    drawBloodPool(ctx, s.bloodPool);

    if (s.rift) {
      ctx.save();
      ctx.translate(s.rift.x, s.rift.y);
      ctx.rotate(s.rift.angle);
      ctx.scale(s.rift.scale, s.rift.scale);

      const glowSize = 300;
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
      ctx.fill();

      drawRiftScars(ctx, s.rift, true);

      ctx.restore();
    }

    for (const p of s.trail) {
      ctx.save();

      ctx.translate(p.x, p.y);

      const glowSize = 100;
      const glow = ctx.createRadialGradient(0, 0, p.r, 0, 0, p.r + glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + glowSize, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.strokeStyle = "#ff00cc";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.rotate(p.a);

      const len = Math.max(0, Math.min(30, p.r * 0.6 - 30));
      const w = 1000;

      if (len > 0 && !uldm) {
        const grad = ctx.createLinearGradient(
          -len / 2 - glowSize,
          0,
          -len / 2,
          0,
        );
        grad.addColorStop(0, "rgba(255,0,192,0)");
        grad.addColorStop(1, `rgba(255,0,192,1)`);

        ctx.fillStyle = grad;
        ctx.fillRect(-len / 2 - glowSize, -w / 2, glowSize, w);

        const grad2 = ctx.createLinearGradient(
          len / 2,
          0,
          len / 2 + glowSize,
          0,
        );
        grad2.addColorStop(0, `rgba(255,0,192,1)`);
        grad2.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad2;
        ctx.fillRect(len / 2, -w / 2, glowSize, w);

        const topGrad = ctx.createLinearGradient(
          0,
          -w / 2 - glowSize,
          0,
          -w / 2,
        );
        topGrad.addColorStop(0, "rgba(255,0,192,0)");
        topGrad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = topGrad;
        ctx.fillRect(-len / 2 - 1, -w / 2 - glowSize, len + 2, glowSize);

        const bottomGrad = ctx.createLinearGradient(
          0,
          w / 2,
          0,
          w / 2 + glowSize,
        );
        bottomGrad.addColorStop(0, "#ff00cc");
        bottomGrad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = bottomGrad;
        ctx.fillRect(-len / 2 - 1, w / 2, len + 2, glowSize);

        const points = [
          [-len / 2, -w / 2, -1.0083, -0.9983],
          [len / 2, -w / 2, 0.0083, -0.9983],
          [-len / 2, w / 2, -1.0083, -0.0017],
          [len / 2, w / 2, 0.0083, -0.0017],
        ];
        for (const [x, y, ox, oy] of points) {
          const grad = ctx.createRadialGradient(x, y, 0, x, y, glowSize);

          grad.addColorStop(0, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(
            x + ox * glowSize,
            y + oy * glowSize,
            glowSize,
            glowSize,
          );
        }

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;
        ctx.strokeRect(-len / 2, -w / 2, len, w);
      }

      ctx.restore();
    }
  }
  function drawFutileFront(ctx) {
    const s = stateFutile;

    if (s.rift) {
      ctx.save();
      ctx.translate(s.rift.x, s.rift.y);
      ctx.rotate(s.rift.angle);
      ctx.scale(s.rift.scale, s.rift.scale);

      drawRiftScars(ctx, s.rift);

      ctx.restore();
    }

    for (const p of s.trail) {
      ctx.save();

      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);

      ctx.fillStyle = "black";
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();

      const len = Math.max(0, Math.min(30, p.r * 0.6 - 30));
      const w = 1000;

      if (len > 0 && !uldm) {
        ctx.fillStyle = "black";
        ctx.fillRect(-len / 2, -w / 2, len, w);
      }

      ctx.restore();
    }

    const r = stateFutile.rift;
    if (s.rift && s.rift.t <= 2 && r) {
      const cam = getCameraPos();

      const cx = cam.x + window.innerWidth / 2;
      const cy = cam.y + window.innerHeight / 2;

      const dx = r.x - cx;
      const dy = r.y - cy;
      const ang = Math.atan2(dy, dx);

      const halfW = window.innerWidth / 2 - 60;
      const halfH = window.innerHeight / 2 - 60;

      const scale =
        Math.min(
          halfW / (Math.abs(Math.cos(ang)) || 0.0001),
          halfH / (Math.abs(Math.sin(ang)) || 0.0001),
        ) * 0.7;

      const ex = cx + Math.cos(ang) * scale;
      const ey = cy + Math.sin(ang) * scale;

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);

      ctx.scale(s.rift.scale * 0.5, s.rift.scale * 0.5);

      const glowSize = 300;
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(0.5, "rgba(255,0,192,0.75)");
      glow.addColorStop(1, "rgba(255,0,192,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
      ctx.fill();

      drawRiftScars(ctx, r, true);
      drawRiftScars(ctx, r);

      ctx.restore();

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);

      ctx.fillStyle = "#ff00cc";
      ctx.font = `${s.rift.scale * 100}px monospace`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      ctx.fillText("➤", s.rift.scale * 100, 0);

      ctx.restore();
    }
  }

  const stateFutile3Stars = {
    t: 0,
    cycle: 0,

    rift: null,
    snake: null,
    trail: [],
    bloodPool: createBloodPoolState(),

    circle: {
      t: 0,
      active: false,
      x: 0,
      y: 0,
    },
    extraStars: [],
    extraT: 0,
    extraSpawned: 0,
    lastAng: Math.random() * Math.PI * 2,
  };
  function enterFutile3Stars() {
    enterFixed(-1000, -1000, true, () => {
      const s = stateFutile3Stars;
      s.t = 0;
      s.cycle = 0;
      s.snake = null;
      s.rift = spawnFutileRift();
      s.trail = [];
      s.bloodPool = createBloodPoolState();

      s.circle = {
        t: 0,
        active: true,
        x: mouse.x,
        y: mouse.y,
      };
      s.extraStars = [];
      s.extraT = 0;
      s.extraSpawned = 0;
    });
  }
  function updateFutile3Stars(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateFutile3Stars;

    s.t += dt;
    s.rift.t += dt;
    updateBloodPool(s.bloodPool, dt);

    const r = s.rift;
    if (r.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Start.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Crack.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (r.t >= 1 && r.t <= 1 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Variation_${Math.floor(1 + Math.random() * 3)}.ogg`,
        undefined,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    if (r.t < 0.25) {
      const p = r.t / 0.25;
      r.scale = 1 - (1 - p) * (1 - p);
    } else if (r.t < 1) {
      r.scale = 1;
    } else {
      const p = (r.t - 1) * 2;
      r.scale = Math.max(0, 1 - p * p);
    }

    if (s.rift.t >= 1 && s.rift.t < 3 && !s.snake) {
      s.snake = spawnSnake(s.rift);
      startBloodPool(s.bloodPool, s.rift);
    }

    const sn = s.snake;
    if (sn) {
      const dx = mx - sn.x;
      const dy = my - sn.y;

      const vLen = Math.sqrt(sn.vx * sn.vx + sn.vy * sn.vy) || 1;
      const vx = sn.vx / vLen;
      const vy = sn.vy / vLen;

      const px = -vy;
      const py = vx;

      const side = dx * px + dy * py;
      const forward = dx * vx + dy * vy;
      const TURN_STRENGTH =
        12 * (forward < 0 ? 0.5 : 1) * (hardMode ? 1.25 : 1);

      sn.vx += px * side * TURN_STRENGTH * dt;
      sn.vy += py * side * TURN_STRENGTH * dt;

      const newLen = Math.sqrt(sn.vx * sn.vx + sn.vy * sn.vy) || 1;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const speed = 2500 * Math.max(1, Math.min(2, dist / 1000));

      sn.vx = (sn.vx / newLen) * speed;
      sn.vy = (sn.vy / newLen) * speed;

      sn.x += sn.vx * dt;
      sn.y += sn.vy * dt;

      const off = 100;
      if (s.rift.t < 3) {
        s.trail.push({
          x: sn.x + (Math.random() - 0.5) * off,
          y: sn.y + (Math.random() - 0.5) * off,
          r: 200,
          a: Math.random() * Math.PI * 2,
        });
        shakeScreen();
      }

      if (s.rift.t >= 3) {
        sn.vx *= 0.85;
        sn.vy *= 0.85;
      }
    }

    for (const p of s.trail) {
      const dx = p.x - mx;
      const dy = p.y - my;
      if (dx * dx + dy * dy < p.r * p.r && p.r > 176) {
        checkDeath("Celestial");
      }
      p.r -=
        dt * Math.max(50, p.r) * 1.25 * (s.t >= 12 ? (s.t - 11) * 1.25 : 1);
    }
    s.trail = s.trail.filter((p) => p.r > 0);

    if (s.rift.t >= 3) {
      s.cycle++;

      if (s.cycle < 4) {
        s.rift = spawnFutileRift();
      }

      s.snake = null;
    }

    s.extraT += dt;

    if (s.circle.active) {
      const c = s.circle;
      c.t += dt;
      if (c.t < 11) {
        c.r = (600 / 11) * c.t;
      } else {
        c.r -= dt * 800;
        if (c.r <= 0) {
          c.active = false;
        }
      }
      if (c.t >= 11) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const distSq = dx * dx + dy * dy;
        if (distSq <= c.r * c.r && c.t < 11.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (s.extraSpawned < 3 && s.extraT >= s.extraSpawned * 2.333) {
      s.extraStars.push({
        x: mouse.x,
        y: mouse.y,
        t: 0,
        locked: false,
        angle: s.lastAng,
        count: hardMode && phase == 4 ? 8 : casualMode ? 4 : 6,
      });
      playSound(
        `./ASSET/Sound/Enemies/Celestial/3Stars/Memory_Slash_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      s.lastAng += Math.random() * 0.2 + 0.2;
      s.extraSpawned++;
    } else if (
      s.extraSpawned == 3 &&
      s.extraT >= 10.5 &&
      s.extraT <= 10.5 + dt
    ) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/3Stars/Memory_Slash_Impact.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    for (const star of s.extraStars) {
      star.t += dt;

      if (!star.locked) {
        star.x = mouse.x;
        star.y = mouse.y;

        const duration = 2.333;
        const p = Math.min(star.t / duration, 1);
        const ease = 1 - (1 - p) * (1 - p);
        if (star.startAngle === undefined) {
          star.startAngle = star.angle;
          star.targetAngle =
            star.startAngle + Math.PI * 2 * (Math.random() < 0.5 ? 1 : -1);
        }
        star.angle =
          star.startAngle + (star.targetAngle - star.startAngle) * ease;

        if (star.t >= 2.333) {
          star.locked = true;
        }
      }

      if (s.extraT >= 11) {
        if (!star.fireT) shakeScreen();
        star.fireT = (star.fireT || 0) + dt;
      }

      if (star.fireT && star.fireT <= 0.1) {
        const dx = mouse.x - star.x;
        const dy = mouse.y - star.y;

        for (let i = 0; i < star.count; i++) {
          const ang = star.angle + (i * Math.PI * 2) / star.count;

          const cos = Math.cos(-ang);
          const sin = Math.sin(-ang);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 20000;
          const w = 25;

          if (rx > 0 && rx < len && Math.abs(ry) < w / 2) {
            checkDeath("Celestial");
            break;
          }
        }
      }
    }
  }
  function drawFutile3Stars(ctx) {
    const s = stateFutile3Stars;

    if (s.circle.active) {
      const c = s.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha =
        c.t < 7 ? 0.5 : c.t < 11 ? Math.max(0, (2 / 3) * (7.75 - c.t)) : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 11) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (Number.isFinite(c.r)) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
    for (const star of s.extraStars) {
      ctx.save();

      ctx.translate(star.x, star.y);
      ctx.rotate(star.angle);

      const isLethal = star.fireT !== undefined;

      const offset = isLethal
        ? star.fireT >= 0.5
          ? (star.fireT - 0.5) * 10000
          : 0
        : 0;

      const alpha =
        isLethal && star.fireT >= 0.75
          ? Math.max(0, (1 - star.fireT) / 0.25)
          : s.extraT >= 7 && s.extraT <= 11
            ? Math.max(0, (7.75 - s.extraT) / 0.75)
            : s.extraT <= 0.25
              ? s.extraT * 4
              : 1;

      ctx.globalAlpha = alpha;

      for (let i = 0; i < star.count; i++) {
        ctx.rotate((Math.PI * 2) / star.count);

        const len = 20000;
        const w = 25;

        const drawX = offset;

        if (isLethal) {
          const glow = 100;

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          const gradTop = ctx.createLinearGradient(
            drawX,
            -w / 2 - glow,
            drawX,
            -w / 2,
          );
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(
            drawX,
            w / 2,
            drawX,
            w / 2 + glow,
          );
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          ctx.beginPath();
          ctx.rect(drawX, -w / 2, len, w);
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    drawBloodPool(ctx, s.bloodPool);

    if (s.rift) {
      ctx.save();
      ctx.translate(s.rift.x, s.rift.y);
      ctx.rotate(s.rift.angle);
      ctx.scale(s.rift.scale, s.rift.scale);

      const glowSize = 300;
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
      ctx.fill();

      drawRiftScars(ctx, s.rift, true);

      ctx.restore();
    }

    for (const p of s.trail) {
      ctx.save();

      ctx.translate(p.x, p.y);

      const glowSize = 100;
      const glow = ctx.createRadialGradient(0, 0, p.r, 0, 0, p.r + glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + glowSize, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.strokeStyle = "#ff00cc";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.rotate(p.a);

      const len = Math.max(0, Math.min(30, p.r * 0.6 - 30));
      const w = 1000;

      if (len > 0 && !uldm) {
        const grad = ctx.createLinearGradient(
          -len / 2 - glowSize,
          0,
          -len / 2,
          0,
        );
        grad.addColorStop(0, "rgba(255,0,192,0)");
        grad.addColorStop(1, `rgba(255,0,192,1)`);

        ctx.fillStyle = grad;
        ctx.fillRect(-len / 2 - glowSize, -w / 2, glowSize, w);

        const grad2 = ctx.createLinearGradient(
          len / 2,
          0,
          len / 2 + glowSize,
          0,
        );
        grad2.addColorStop(0, `rgba(255,0,192,1)`);
        grad2.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad2;
        ctx.fillRect(len / 2, -w / 2, glowSize, w);

        const topGrad = ctx.createLinearGradient(
          0,
          -w / 2 - glowSize,
          0,
          -w / 2,
        );
        topGrad.addColorStop(0, "rgba(255,0,192,0)");
        topGrad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = topGrad;
        ctx.fillRect(-len / 2 - 1, -w / 2 - glowSize, len + 2, glowSize);

        const bottomGrad = ctx.createLinearGradient(
          0,
          w / 2,
          0,
          w / 2 + glowSize,
        );
        bottomGrad.addColorStop(0, "#ff00cc");
        bottomGrad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = bottomGrad;
        ctx.fillRect(-len / 2 - 1, w / 2, len + 2, glowSize);

        const points = [
          [-len / 2, -w / 2, -1.0083, -0.9983],
          [len / 2, -w / 2, 0.0083, -0.9983],
          [-len / 2, w / 2, -1.0083, -0.0017],
          [len / 2, w / 2, 0.0083, -0.0017],
        ];
        for (const [x, y, ox, oy] of points) {
          const grad = ctx.createRadialGradient(x, y, 0, x, y, glowSize);

          grad.addColorStop(0, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(
            x + ox * glowSize,
            y + oy * glowSize,
            glowSize,
            glowSize,
          );
        }

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;
        ctx.strokeRect(-len / 2, -w / 2, len, w);
      }

      ctx.restore();
    }
  }
  function drawFutile3StarsFront(ctx) {
    const s = stateFutile3Stars;

    if (s.circle.active) {
      const c = s.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha = c.t < 11 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 11) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    for (const star of s.extraStars) {
      ctx.save();

      ctx.translate(star.x, star.y);
      ctx.rotate(star.angle);

      const isLethal = star.fireT !== undefined;

      const offset = isLethal
        ? star.fireT >= 0.5
          ? (star.fireT - 0.5) * 10000
          : 0
        : 0;

      const alpha =
        isLethal && star.fireT >= 0.75
          ? Math.max(0, (1 - star.fireT) / 0.25)
          : s.extraT >= 7 && s.extraT <= 11
            ? Math.max(0, (7.75 - s.extraT) / 0.75)
            : s.extraT <= 0.25
              ? s.extraT * 4
              : 1;

      ctx.globalAlpha = alpha;

      for (let i = 0; i < star.count; i++) {
        ctx.rotate((Math.PI * 2) / star.count);

        const len = 20000;
        const w = 25;

        const drawX = offset;

        if (isLethal) {
          ctx.fillStyle = "black";
          ctx.fillRect(drawX, -w / 2, len, w);
        } else {
          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0.5)");
          const middleAlpha =
            star.t < 2.083 ? 1 : Math.max(0.5, 1 - (star.t - 2.083) * 2);
          grad.addColorStop(0.5, `rgba(255,0,192,${middleAlpha})`);
          grad.addColorStop(1, "rgba(255,0,192,0.5)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, -w / 2, len, w);
        }
      }

      ctx.restore();
    }

    if (s.rift) {
      ctx.save();
      ctx.translate(s.rift.x, s.rift.y);
      ctx.rotate(s.rift.angle);
      ctx.scale(s.rift.scale, s.rift.scale);

      drawRiftScars(ctx, s.rift);

      ctx.restore();
    }

    for (const p of s.trail) {
      ctx.save();

      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);

      ctx.fillStyle = "black";
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();

      const len = Math.max(0, Math.min(30, p.r * 0.6 - 30));
      const w = 1000;

      if (len > 0 && !uldm) {
        ctx.fillStyle = "black";
        ctx.fillRect(-len / 2, -w / 2, len, w);
      }

      ctx.restore();
    }

    const r = stateFutile3Stars.rift;
    if (s.rift && s.rift.t <= 2 && r) {
      const cam = getCameraPos();

      const cx = cam.x + window.innerWidth / 2;
      const cy = cam.y + window.innerHeight / 2;

      const dx = r.x - cx;
      const dy = r.y - cy;
      const ang = Math.atan2(dy, dx);

      const halfW = window.innerWidth / 2 - 60;
      const halfH = window.innerHeight / 2 - 60;

      const scale =
        Math.min(
          halfW / (Math.abs(Math.cos(ang)) || 0.0001),
          halfH / (Math.abs(Math.sin(ang)) || 0.0001),
        ) * 0.7;

      const ex = cx + Math.cos(ang) * scale;
      const ey = cy + Math.sin(ang) * scale;

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);

      ctx.scale(s.rift.scale * 0.5, s.rift.scale * 0.5);

      const glowSize = 300;
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(0.5, "rgba(255,0,192,0.75)");
      glow.addColorStop(1, "rgba(255,0,192,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
      ctx.fill();

      drawRiftScars(ctx, r, true);
      drawRiftScars(ctx, r);

      ctx.restore();

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);

      ctx.fillStyle = "#ff00cc";
      ctx.font = `${s.rift.scale * 100}px monospace`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      ctx.fillText("➤", s.rift.scale * 100, 0);

      ctx.restore();
    }
  }

  const stateFutile3StarsBreakerBeams = {
    t: 0,
    cycle: 0,

    rift: null,
    snake: null,
    trail: [],
    bloodPool: createBloodPoolState(),

    circle: {
      t: 0,
      active: false,
      x: 0,
      y: 0,
    },
    extraStars: [],
    extraT: 0,
    extraSpawned: 0,
    lastAng: Math.random() * Math.PI * 2,

    prevMx: 0,
    prevMy: 0,
    beams: [],
    timer: 0,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),

    daggers: [],
  };
  function enterFutile3StarsBreakerBeams() {
    enterFixed(-1000, -1000, true, () => {
      const s = stateFutile3StarsBreakerBeams;
      s.t = 0;
      s.cycle = 0;
      s.snake = null;
      s.rift = spawnFutileRift();
      s.trail = [];
      s.bloodPool = createBloodPoolState();

      s.circle = {
        t: 0,
        active: true,
        x: mouse.x,
        y: mouse.y,
      };
      s.extraStars = [];
      s.extraT = 0;
      s.extraSpawned = 0;

      s.beams = [];
      s.timer = 0;
      s.prevMx = mouse.x;
      s.prevMy = mouse.y;
      s.predDirX = Math.cos(Math.random() * Math.PI * 2);
      s.predDirY = Math.sin(Math.random() * Math.PI * 2);

      const dir = Math.random() < 0.5 ? 1 : -1;
      s.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        s.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }
    });
  }
  function updateFutile3StarsBreakerBeams(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateFutile3StarsBreakerBeams;

    s.t += dt;
    s.rift.t += dt;
    updateBloodPool(s.bloodPool, dt);

    const r = s.rift;
    if (r.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Start.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Crack.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (r.t >= 1 && r.t <= 1 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Variation_${Math.floor(1 + Math.random() * 3)}.ogg`,
        undefined,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    if (r.t < 0.25) {
      const p = r.t / 0.25;
      r.scale = 1 - (1 - p) * (1 - p);
    } else if (r.t < 1) {
      r.scale = 1;
    } else {
      const p = (r.t - 1) * 2;
      r.scale = Math.max(0, 1 - p * p);
    }

    if (s.rift.t >= 1 && s.rift.t < 3 && !s.snake) {
      s.snake = spawnSnake(s.rift);
      startBloodPool(s.bloodPool, s.rift);
    }

    const sn = s.snake;
    if (sn) {
      const dx = mx - sn.x;
      const dy = my - sn.y;

      const vLen = Math.sqrt(sn.vx * sn.vx + sn.vy * sn.vy) || 1;
      const vx = sn.vx / vLen;
      const vy = sn.vy / vLen;

      const px = -vy;
      const py = vx;

      const side = dx * px + dy * py;
      const forward = dx * vx + dy * vy;
      const TURN_STRENGTH =
        12 * (forward < 0 ? 0.5 : 1) * (hardMode ? 1.25 : 1);

      sn.vx += px * side * TURN_STRENGTH * dt;
      sn.vy += py * side * TURN_STRENGTH * dt;

      const newLen = Math.sqrt(sn.vx * sn.vx + sn.vy * sn.vy) || 1;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const speed = 2500 * Math.max(1, Math.min(2, dist / 1000));

      sn.vx = (sn.vx / newLen) * speed;
      sn.vy = (sn.vy / newLen) * speed;

      sn.x += sn.vx * dt;
      sn.y += sn.vy * dt;

      const off = 100;
      if (s.rift.t < 3) {
        s.trail.push({
          x: sn.x + (Math.random() - 0.5) * off,
          y: sn.y + (Math.random() - 0.5) * off,
          r: 200,
          a: Math.random() * Math.PI * 2,
        });
        shakeScreen();
      }

      if (s.rift.t >= 3) {
        sn.vx *= 0.85;
        sn.vy *= 0.85;
      }
    }

    for (const p of s.trail) {
      const dx = p.x - mx;
      const dy = p.y - my;
      if (dx * dx + dy * dy < p.r * p.r && p.r > 176) {
        checkDeath("Celestial");
      }
      p.r -=
        dt * Math.max(50, p.r) * 1.25 * (s.t >= 12 ? (s.t - 11) * 1.25 : 1);
    }
    s.trail = s.trail.filter((p) => p.r > 0);

    if (s.rift.t >= 3) {
      s.cycle++;

      if (s.cycle < 4) {
        s.rift = spawnFutileRift();
      }

      s.snake = null;
    }

    s.extraT += dt;

    if (s.circle.active) {
      const c = s.circle;
      c.t += dt;
      if (c.t < 11) {
        c.r = (600 / 11) * c.t;
      } else {
        c.r -= dt * 800;
        if (c.r <= 0) {
          c.active = false;
        }
      }
      if (c.t >= 11) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const distSq = dx * dx + dy * dy;
        if (distSq <= c.r * c.r && c.t < 11.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (s.extraSpawned < 3 && s.extraT >= s.extraSpawned * 2.333) {
      s.extraStars.push({
        x: mouse.x,
        y: mouse.y,
        t: 0,
        locked: false,
        angle: s.lastAng,
        count: hardMode && phase == 4 ? 8 : casualMode ? 4 : 6,
      });
      playSound(
        `./ASSET/Sound/Enemies/Celestial/3Stars/Memory_Slash_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      s.lastAng += Math.random() * 0.2 + 0.2;
      s.extraSpawned++;
    } else if (
      s.extraSpawned == 3 &&
      s.extraT >= 10.5 &&
      s.extraT <= 10.5 + dt
    ) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/3Stars/Memory_Slash_Impact.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    for (const star of s.extraStars) {
      star.t += dt;

      if (!star.locked) {
        star.x = mouse.x;
        star.y = mouse.y;

        const duration = 2.333;
        const p = Math.min(star.t / duration, 1);
        const ease = 1 - (1 - p) * (1 - p);
        if (star.startAngle === undefined) {
          star.startAngle = star.angle;
          star.targetAngle =
            star.startAngle + Math.PI * 2 * (Math.random() < 0.5 ? 1 : -1);
        }
        star.angle =
          star.startAngle + (star.targetAngle - star.startAngle) * ease;

        if (star.t >= 2.333) {
          star.locked = true;
        }
      }

      if (s.extraT >= 11) {
        if (!star.fireT) shakeScreen();
        star.fireT = (star.fireT || 0) + dt;
      }

      if (star.fireT && star.fireT <= 0.1) {
        const dx = mouse.x - star.x;
        const dy = mouse.y - star.y;

        for (let i = 0; i < star.count; i++) {
          const ang = star.angle + (i * Math.PI * 2) / star.count;

          const cos = Math.cos(-ang);
          const sin = Math.sin(-ang);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 20000;
          const w = 25;

          if (rx > 0 && rx < len && Math.abs(ry) < w / 2) {
            checkDeath("Celestial");
            break;
          }
        }
      }
    }

    const mvx = mx - s.prevMx;
    const mvy = my - s.prevMy;
    s.prevMx = mx;
    s.prevMy = my;
    const moveLen = Math.hypot(mvx, mvy);
    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      s.predDirX += (tx - s.predDirX) * Math.min(1, dt * turnSpeed);
      s.predDirY += (ty - s.predDirY) * Math.min(1, dt * turnSpeed);

      const d = Math.hypot(s.predDirX, s.predDirY) || 1;

      s.predDirX /= d;
      s.predDirY /= d;
    }
    const predictionDistance = 100;
    const px = mx + s.predDirX * predictionDistance;
    const py = my + s.predDirY * predictionDistance;
    if (s.timer >= 5.5 && s.timer <= 6.5 && s.beams.length == 0) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Slash/Silence_Slash.ogg`,
        0.8,
        undefined,
        undefined,
        undefined,
        "50",
      );
      const base =
        Math.atan2(s.predDirY, s.predDirX) +
        ((Math.random() - 0.5) * Math.PI) / 3;
      if (hardMode && phase == 4) {
        const spread = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread3 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();
        const spread4 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread4, 1.25));
      } else {
        const spread = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread3 = Math.PI / 2.571 + (Math.PI / 4.5) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
      }
    }
    s.timer += dt;
    let needsCompactSlash = false;
    for (const b of s.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        if (!b.shake) {
          b.shake = true;
          shakeScreen();
        }
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompactSlash = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompactSlash) compact(s.beams);

    if (s.t >= 6.5 && s.t <= 6.5 + dt) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      s.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        s.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }
    }

    for (const d of s.daggers) {
      d.t += dt;

      const spinDuration = 1.5;
      const moveDuration = 0.5;

      if (s.daggers.indexOf(d) === 0) {
        if (d.t >= 0.5 && d.t <= 0.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Spawn.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 1.5 && d.t <= 1.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Aim.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 2.5 && d.t <= 2.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Fire.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
      }

      if (d.t <= spinDuration) {
        const p = d.t / spinDuration;
        d.angle = d.startAngle + (d.targetAngle - d.startAngle) * p;

        d.cx = mx;
        d.cy = my;
        d.radius = 200;

        d.worldX = d.cx + Math.cos(d.angle) * d.radius;
        d.worldY = d.cy + Math.sin(d.angle) * d.radius;
      } else {
        if (!d.transitionInit) {
          d.transitionInit = true;

          const dirX = s.lastDirX ?? 0;
          const dirY = s.lastDirY ?? -1;

          const backDist = 150;
          d.targetCX = mx - dirX * backDist;
          d.targetCY = my - dirY * backDist;

          const spread = (10 * Math.PI) / 180;
          const index = s.daggers.indexOf(d);
          d.offset = (index - (hardMode && phase == 4 ? 2 : 1.5)) * spread;

          d.startCX = d.worldX;
          d.startCY = d.worldY;
          d.startAngle = d.angle;
        }

        const p = Math.min((d.t - spinDuration) / moveDuration, 1);

        const ease = 1 - (1 - p) * (1 - p);

        d.cx = d.startCX + (d.targetCX - d.startCX) * ease;
        d.cy = d.startCY + (d.targetCY - d.startCY) * ease;

        if (d.t < 2.5) {
          d.angle = Math.atan2(my - d.cy, mx - d.cx) + d.offset;
        }

        d.radius = 0;

        const slashStart = 2.5 + d.delay;

        if (d.t >= slashStart && !d.slashing) {
          d.slashing = true;
          d.slashT = 0;
          d.slashInit = false;
        }

        if (d.slashing) {
          d.slashT += dt;

          const slashDuration = 1;
          const p = Math.min(d.slashT / slashDuration, 1);

          const slashDist = 1000;

          if (!d.slashInit) {
            d.slashInit = true;
            shakeScreen();

            d.slashStartX = d.cx;
            d.slashStartY = d.cy;

            d.slashAngle = d.angle;
          }

          d.cx = d.slashStartX + Math.cos(d.slashAngle) * slashDist * p;

          d.cy = d.slashStartY + Math.sin(d.slashAngle) * slashDist * p;

          const dx = mx - d.cx;
          const dy = my - d.cy;

          const cos = Math.cos(-d.angle);
          const sin = Math.sin(-d.angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 140;
          const w = 60;

          if (rx > -40 && rx < len && Math.abs(ry) < w / 2 && d.slashT < 1) {
            checkDeath("Celestial");
          }
        }
      }
    }
  }
  function drawFutile3StarsBreakerBeams(ctx) {
    const s = stateFutile3StarsBreakerBeams;

    if (s.circle.active) {
      const c = s.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha =
        c.t < 7 ? 0.5 : c.t < 11 ? Math.max(0, (2 / 3) * (7.75 - c.t)) : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 11) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (Number.isFinite(c.r)) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
    for (const star of s.extraStars) {
      ctx.save();

      ctx.translate(star.x, star.y);
      ctx.rotate(star.angle);

      const isLethal = star.fireT !== undefined;

      const offset = isLethal
        ? star.fireT >= 0.5
          ? (star.fireT - 0.5) * 10000
          : 0
        : 0;

      const alpha =
        isLethal && star.fireT >= 0.75
          ? Math.max(0, (1 - star.fireT) / 0.25)
          : s.extraT >= 7 && s.extraT <= 11
            ? Math.max(0, (7.75 - s.extraT) / 0.75)
            : s.extraT <= 0.25
              ? s.extraT * 4
              : 1;

      ctx.globalAlpha = alpha;

      for (let i = 0; i < star.count; i++) {
        ctx.rotate((Math.PI * 2) / star.count);

        const len = 20000;
        const w = 25;

        const drawX = offset;

        if (isLethal) {
          const glow = 100;

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          const gradTop = ctx.createLinearGradient(
            drawX,
            -w / 2 - glow,
            drawX,
            -w / 2,
          );
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(
            drawX,
            w / 2,
            drawX,
            w / 2 + glow,
          );
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          ctx.beginPath();
          ctx.rect(drawX, -w / 2, len, w);
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    drawBloodPool(ctx, s.bloodPool);

    if (s.rift) {
      ctx.save();
      ctx.translate(s.rift.x, s.rift.y);
      ctx.rotate(s.rift.angle);
      ctx.scale(s.rift.scale, s.rift.scale);

      const glowSize = 300;
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
      ctx.fill();

      drawRiftScars(ctx, s.rift, true);

      ctx.restore();
    }

    for (const p of s.trail) {
      ctx.save();

      ctx.translate(p.x, p.y);

      const glowSize = 100;
      const glow = ctx.createRadialGradient(0, 0, p.r, 0, 0, p.r + glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + glowSize, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.strokeStyle = "#ff00cc";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.rotate(p.a);

      const len = Math.max(0, Math.min(30, p.r * 0.6 - 30));
      const w = 1000;

      if (len > 0 && !uldm) {
        const grad = ctx.createLinearGradient(
          -len / 2 - glowSize,
          0,
          -len / 2,
          0,
        );
        grad.addColorStop(0, "rgba(255,0,192,0)");
        grad.addColorStop(1, `rgba(255,0,192,1)`);

        ctx.fillStyle = grad;
        ctx.fillRect(-len / 2 - glowSize, -w / 2, glowSize, w);

        const grad2 = ctx.createLinearGradient(
          len / 2,
          0,
          len / 2 + glowSize,
          0,
        );
        grad2.addColorStop(0, `rgba(255,0,192,1)`);
        grad2.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad2;
        ctx.fillRect(len / 2, -w / 2, glowSize, w);

        const topGrad = ctx.createLinearGradient(
          0,
          -w / 2 - glowSize,
          0,
          -w / 2,
        );
        topGrad.addColorStop(0, "rgba(255,0,192,0)");
        topGrad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = topGrad;
        ctx.fillRect(-len / 2 - 1, -w / 2 - glowSize, len + 2, glowSize);

        const bottomGrad = ctx.createLinearGradient(
          0,
          w / 2,
          0,
          w / 2 + glowSize,
        );
        bottomGrad.addColorStop(0, "#ff00cc");
        bottomGrad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = bottomGrad;
        ctx.fillRect(-len / 2 - 1, w / 2, len + 2, glowSize);

        const points = [
          [-len / 2, -w / 2, -1.0083, -0.9983],
          [len / 2, -w / 2, 0.0083, -0.9983],
          [-len / 2, w / 2, -1.0083, -0.0017],
          [len / 2, w / 2, 0.0083, -0.0017],
        ];
        for (const [x, y, ox, oy] of points) {
          const grad = ctx.createRadialGradient(x, y, 0, x, y, glowSize);

          grad.addColorStop(0, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(
            x + ox * glowSize,
            y + oy * glowSize,
            glowSize,
            glowSize,
          );
        }

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;
        ctx.strokeRect(-len / 2, -w / 2, len, w);
      }

      ctx.restore();
    }

    for (const b of stateFutile3StarsBreakerBeams.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }

    for (const d of stateFutile3StarsBreakerBeams.daggers) {
      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }
  }
  function drawFutile3StarsBreakerBeamsFront(ctx) {
    const s = stateFutile3StarsBreakerBeams;

    if (s.circle.active) {
      const c = s.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha = c.t < 11 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 11) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    for (const star of s.extraStars) {
      ctx.save();

      ctx.translate(star.x, star.y);
      ctx.rotate(star.angle);

      const isLethal = star.fireT !== undefined;

      const offset = isLethal
        ? star.fireT >= 0.5
          ? (star.fireT - 0.5) * 10000
          : 0
        : 0;

      const alpha =
        isLethal && star.fireT >= 0.75
          ? Math.max(0, (1 - star.fireT) / 0.25)
          : s.extraT >= 7 && s.extraT <= 11
            ? Math.max(0, (7.75 - s.extraT) / 0.75)
            : s.extraT <= 0.25
              ? s.extraT * 4
              : 1;

      ctx.globalAlpha = alpha;

      for (let i = 0; i < star.count; i++) {
        ctx.rotate((Math.PI * 2) / star.count);

        const len = 20000;
        const w = 25;

        const drawX = offset;

        if (isLethal) {
          ctx.fillStyle = "black";
          ctx.fillRect(drawX, -w / 2, len, w);
        } else {
          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0.5)");
          const middleAlpha =
            star.t < 2.083 ? 1 : Math.max(0.5, 1 - (star.t - 2.083) * 2);
          grad.addColorStop(0.5, `rgba(255,0,192,${middleAlpha})`);
          grad.addColorStop(1, "rgba(255,0,192,0.5)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, -w / 2, len, w);
        }
      }

      ctx.restore();
    }

    if (s.rift) {
      ctx.save();
      ctx.translate(s.rift.x, s.rift.y);
      ctx.rotate(s.rift.angle);
      ctx.scale(s.rift.scale, s.rift.scale);

      drawRiftScars(ctx, s.rift);

      ctx.restore();
    }

    for (const p of s.trail) {
      ctx.save();

      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);

      ctx.fillStyle = "black";
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();

      const len = Math.max(0, Math.min(30, p.r * 0.6 - 30));
      const w = 1000;

      if (len > 0 && !uldm) {
        ctx.fillStyle = "black";
        ctx.fillRect(-len / 2, -w / 2, len, w);
      }

      ctx.restore();
    }

    const r = stateFutile3StarsBreakerBeams.rift;
    if (s.rift && s.rift.t <= 2 && r) {
      const cam = getCameraPos();

      const cx = cam.x + window.innerWidth / 2;
      const cy = cam.y + window.innerHeight / 2;

      const dx = r.x - cx;
      const dy = r.y - cy;
      const ang = Math.atan2(dy, dx);

      const halfW = window.innerWidth / 2 - 60;
      const halfH = window.innerHeight / 2 - 60;

      const scale =
        Math.min(
          halfW / (Math.abs(Math.cos(ang)) || 0.0001),
          halfH / (Math.abs(Math.sin(ang)) || 0.0001),
        ) * 0.7;

      const ex = cx + Math.cos(ang) * scale;
      const ey = cy + Math.sin(ang) * scale;

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);

      ctx.scale(s.rift.scale * 0.5, s.rift.scale * 0.5);

      const glowSize = 300;
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(0.5, "rgba(255,0,192,0.75)");
      glow.addColorStop(1, "rgba(255,0,192,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
      ctx.fill();

      drawRiftScars(ctx, r, true);
      drawRiftScars(ctx, r);

      ctx.restore();

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);

      ctx.fillStyle = "#ff00cc";
      ctx.font = `${s.rift.scale * 100}px monospace`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      ctx.fillText("➤", s.rift.scale * 100, 0);

      ctx.restore();
    }

    for (const b of stateFutile3StarsBreakerBeams.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }

    for (const d of stateFutile3StarsBreakerBeams.daggers) {
      const spinDuration = 1.5;
      const moveDuration = 0.5;

      const indicatorAlpha =
        d.t >= spinDuration ? (d.t - spinDuration) / moveDuration : 0;

      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (indicatorAlpha > 0) {
        ctx.save();

        ctx.globalAlpha = indicatorAlpha;

        const len = 20000;
        const w = 1;
        const glow = 100;

        const drawX = 0;

        ctx.strokeStyle = "#ff00cccc";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.rect(drawX, -w / 2, len, w);
        ctx.stroke();

        ctx.restore();
      }

      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeCanvas, -1100, -1100);
      ctx.restore();
    }
  }

  const stateFutileRandCutter = {
    t: 0,
    cycle: 0,

    rift: null,
    snake: null,
    trail: [],
    bloodPool: createBloodPoolState(),

    spokes: [],
    randt: 0,
    randcycle: 0,
    spawned: false,
    cx: 0,
    cy: 0,
  };
  function enterFutileRandCutter() {
    enterFixed(-1000, -1000, true, () => {
      const s = stateFutileRandCutter;
      s.t = 0;
      s.cycle = 0;
      s.snake = null;
      s.rift = spawnFutileRift();
      s.trail = [];
      s.bloodPool = createBloodPoolState();

      s.spokes = [];
      s.randt = 0;
      s.randcycle = 0;
      s.spawned = false;
      s.cx = mouse.x + (Math.random() - 0.5) * 2000;
      s.cy = mouse.y + (Math.random() - 0.5) * 2000;
    });
  }
  function updateFutileRandCutter(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateFutileRandCutter;

    s.t += dt;
    s.rift.t += dt;
    updateBloodPool(s.bloodPool, dt);

    const r = s.rift;
    if (r.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Start.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Crack.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (r.t >= 1 && r.t <= 1 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Variation_${Math.floor(1 + Math.random() * 3)}.ogg`,
        undefined,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    if (r.t < 0.25) {
      const p = r.t / 0.25;
      r.scale = 1 - (1 - p) * (1 - p);
    } else if (r.t < 1) {
      r.scale = 1;
    } else {
      const p = (r.t - 1) * 2;
      r.scale = Math.max(0, 1 - p * p);
    }

    if (s.rift.t >= 1 && s.rift.t < 3 && !s.snake) {
      s.snake = spawnSnake(s.rift);
      startBloodPool(s.bloodPool, s.rift);
    }

    const sn = s.snake;
    if (sn) {
      const dx = mx - sn.x;
      const dy = my - sn.y;

      const vLen = Math.sqrt(sn.vx * sn.vx + sn.vy * sn.vy) || 1;
      const vx = sn.vx / vLen;
      const vy = sn.vy / vLen;

      const px = -vy;
      const py = vx;

      const side = dx * px + dy * py;
      const forward = dx * vx + dy * vy;
      const TURN_STRENGTH =
        12 * (forward < 0 ? 0.5 : 1) * (hardMode ? 1.25 : 1);

      sn.vx += px * side * TURN_STRENGTH * dt;
      sn.vy += py * side * TURN_STRENGTH * dt;

      const newLen = Math.sqrt(sn.vx * sn.vx + sn.vy * sn.vy) || 1;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const speed = 2500 * Math.max(1, Math.min(2, dist / 1000));

      sn.vx = (sn.vx / newLen) * speed;
      sn.vy = (sn.vy / newLen) * speed;

      sn.x += sn.vx * dt;
      sn.y += sn.vy * dt;

      const off = 100;
      if (s.rift.t < 3) {
        s.trail.push({
          x: sn.x + (Math.random() - 0.5) * off,
          y: sn.y + (Math.random() - 0.5) * off,
          r: 200,
          a: Math.random() * Math.PI * 2,
        });
        shakeScreen();
      }

      if (s.rift.t >= 3) {
        sn.vx *= 0.85;
        sn.vy *= 0.85;
      }
    }

    for (const p of s.trail) {
      const dx = p.x - mx;
      const dy = p.y - my;
      if (dx * dx + dy * dy < p.r * p.r && p.r > 176) {
        checkDeath("Celestial");
      }
      p.r -=
        dt * Math.max(50, p.r) * 1.25 * (s.t >= 12 ? (s.t - 11) * 1.25 : 1);
    }
    s.trail = s.trail.filter((p) => p.r > 0);

    if (s.rift.t >= 3) {
      s.cycle++;

      if (s.cycle < 4) {
        s.rift = spawnFutileRift();
      }

      s.snake = null;
    }

    s.randt += dt;

    if (!s.spawned) {
      if (s.randcycle == 0)
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      else
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge_Var.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      s.cx = mouse.x + (Math.random() - 0.5) * 2000;
      s.cy = mouse.y + (Math.random() - 0.5) * 2000;
      s.spokes.push(spawnPizza(s));
      s.spawned = true;
    }

    for (const sp of s.spokes) {
      sp.t += dt;

      const p = Math.min(sp.t / 2, 1);
      if (p < 1) {
        const cursorAngle = Math.atan2(my - sp.y, mx - sp.x);
        let angleDiff = cursorAngle - sp.targetAngle;
        if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        const turnSpeed = 0.1;
        sp.targetAngle += angleDiff * Math.min(1, dt * turnSpeed);
      }
      const eased = 1 - (1 - p) * (1 - p);
      sp.angle = sp.startAngle + (sp.targetAngle - sp.startAngle) * eased;

      if (sp.t >= 2 && sp.t < 2.5) {
        const len = 20000;
        const w = 90;

        const dx = mx - sp.x;
        const dy = my - sp.y;

        for (let i = 0; i < (casualMode ? 6 : 8); i++) {
          const angle = sp.angle + i * (Math.PI / (casualMode ? 3 : 4));

          const cos = Math.cos(-angle);
          const sin = Math.sin(-angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const halfLen = len;
          const halfW = w / 2;

          if (Math.abs(rx) < halfLen && Math.abs(ry) < halfW && sp.t < 2.1) {
            checkDeath("Celestial");
            break;
          }
        }
      }
      if (sp.t >= 2.5) {
        sp.offset += dt * 10000;
      }
      if (sp.t > 3) {
        sp.active = false;
      }
    }

    if (s.randt >= 2 && s.randcycle < 4) {
      s.randt = 0;
      s.randcycle++;
      shakeScreen();
      if (s.randcycle < 4) {
        s.spawned = false;
        s.change = false;
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Impact.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      } else {
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Final.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
    }
  }
  function drawFutileRandCutter(ctx) {
    const s = stateFutileRandCutter;

    drawBloodPool(ctx, s.bloodPool);

    if (s.rift) {
      ctx.save();
      ctx.translate(s.rift.x, s.rift.y);
      ctx.rotate(s.rift.angle);
      ctx.scale(s.rift.scale, s.rift.scale);

      const glowSize = 300;
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
      ctx.fill();

      drawRiftScars(ctx, s.rift, true);

      ctx.restore();
    }

    for (const p of s.trail) {
      ctx.save();

      ctx.translate(p.x, p.y);

      const glowSize = 100;
      const glow = ctx.createRadialGradient(0, 0, p.r, 0, 0, p.r + glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + glowSize, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.strokeStyle = "#ff00cc";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.rotate(p.a);

      const len = Math.max(0, Math.min(30, p.r * 0.6 - 30));
      const w = 1000;

      if (len > 0 && !uldm) {
        const grad = ctx.createLinearGradient(
          -len / 2 - glowSize,
          0,
          -len / 2,
          0,
        );
        grad.addColorStop(0, "rgba(255,0,192,0)");
        grad.addColorStop(1, `rgba(255,0,192,1)`);

        ctx.fillStyle = grad;
        ctx.fillRect(-len / 2 - glowSize, -w / 2, glowSize, w);

        const grad2 = ctx.createLinearGradient(
          len / 2,
          0,
          len / 2 + glowSize,
          0,
        );
        grad2.addColorStop(0, `rgba(255,0,192,1)`);
        grad2.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad2;
        ctx.fillRect(len / 2, -w / 2, glowSize, w);

        const topGrad = ctx.createLinearGradient(
          0,
          -w / 2 - glowSize,
          0,
          -w / 2,
        );
        topGrad.addColorStop(0, "rgba(255,0,192,0)");
        topGrad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = topGrad;
        ctx.fillRect(-len / 2 - 1, -w / 2 - glowSize, len + 2, glowSize);

        const bottomGrad = ctx.createLinearGradient(
          0,
          w / 2,
          0,
          w / 2 + glowSize,
        );
        bottomGrad.addColorStop(0, "#ff00cc");
        bottomGrad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = bottomGrad;
        ctx.fillRect(-len / 2 - 1, w / 2, len + 2, glowSize);

        const points = [
          [-len / 2, -w / 2, -1.0083, -0.9983],
          [len / 2, -w / 2, 0.0083, -0.9983],
          [-len / 2, w / 2, -1.0083, -0.0017],
          [len / 2, w / 2, 0.0083, -0.0017],
        ];
        for (const [x, y, ox, oy] of points) {
          const grad = ctx.createRadialGradient(x, y, 0, x, y, glowSize);

          grad.addColorStop(0, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(
            x + ox * glowSize,
            y + oy * glowSize,
            glowSize,
            glowSize,
          );
        }

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;
        ctx.strokeRect(-len / 2, -w / 2, len, w);
      }

      ctx.restore();
    }

    for (const sp of s.spokes) {
      ctx.save();

      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);

      const isLethal = sp.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = isLethal ? 90 : 100;
        const dx = mouse.x - sp.x;
        const dy = mouse.y - sp.y;

        const cos = Math.cos(
          -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
        );
        const sin = Math.sin(
          -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
        );

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = sp.t >= 2.75 ? Math.min(0, (3 - sp.t) * 4) : 1;

          const drawX = Math.max(x, sp.offset);
          const glow = 100;

          const gradTop = ctx.createLinearGradient(0, -w / 2 - glow, 0, -w / 2);
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(0, w / 2, 0, w / 2 + glow);
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          const leftGrad = ctx.createLinearGradient(drawX - glow, 0, drawX, 0);
          leftGrad.addColorStop(0, "rgba(255,0,192,0)");
          leftGrad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = leftGrad;
          ctx.fillRect(drawX - glow, -w / 2 - 1, glow, w + 2);

          const rightGrad = ctx.createLinearGradient(
            drawX + len,
            0,
            drawX + len + glow,
            0,
          );
          rightGrad.addColorStop(0, "#ff00cc");
          rightGrad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = rightGrad;
          ctx.fillRect(drawX + len, -w / 2 - 1, glow, w + 2);

          const points = [
            [drawX, -w / 2, -0.9983, -1.0083],
            [drawX + len, -w / 2, -0.0017, -1.0083],
            [drawX, w / 2, -0.9983, 0.0083],
            [drawX + len, w / 2, -0.0017, 0.0083],
          ];

          for (const [px, py, ox, oy] of points) {
            const grad = ctx.createRadialGradient(px, py, 0, px, py, glow);

            grad.addColorStop(0, "#ff00cc");
            grad.addColorStop(1, "rgba(255,0,192,0)");

            ctx.fillStyle = grad;
            ctx.fillRect(px + ox * glow, py + oy * glow, glow, glow);
          }

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX, -w / 2, len, w);
        } else if (i < (casualMode ? 3 : 4)) {
          ctx.globalAlpha = sp.t < 0.25 && s.randcycle == 0 ? sp.t * 3 : 0.75;

          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0)");
          grad.addColorStop(0.45, "#ff00cc");
          grad.addColorStop(0.55, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(x, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
  }
  function drawFutileRandCutterFront(ctx) {
    const s = stateFutileRandCutter;

    if (s.rift) {
      ctx.save();
      ctx.translate(s.rift.x, s.rift.y);
      ctx.rotate(s.rift.angle);
      ctx.scale(s.rift.scale, s.rift.scale);

      drawRiftScars(ctx, s.rift);

      ctx.restore();
    }

    for (const p of s.trail) {
      ctx.save();

      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);

      ctx.fillStyle = "black";
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();

      const len = Math.max(0, Math.min(30, p.r * 0.6 - 30));
      const w = 1000;

      if (len > 0 && !uldm) {
        ctx.fillStyle = "black";
        ctx.fillRect(-len / 2, -w / 2, len, w);
      }

      ctx.restore();
    }

    const r = stateFutileRandCutter.rift;
    if (s.rift && s.rift.t <= 2 && r) {
      const cam = getCameraPos();

      const cx = cam.x + window.innerWidth / 2;
      const cy = cam.y + window.innerHeight / 2;

      const dx = r.x - cx;
      const dy = r.y - cy;
      const ang = Math.atan2(dy, dx);

      const halfW = window.innerWidth / 2 - 60;
      const halfH = window.innerHeight / 2 - 60;

      const scale =
        Math.min(
          halfW / (Math.abs(Math.cos(ang)) || 0.0001),
          halfH / (Math.abs(Math.sin(ang)) || 0.0001),
        ) * 0.7;

      const ex = cx + Math.cos(ang) * scale;
      const ey = cy + Math.sin(ang) * scale;

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);

      ctx.scale(s.rift.scale * 0.5, s.rift.scale * 0.5);

      const glowSize = 300;
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(0.5, "rgba(255,0,192,0.75)");
      glow.addColorStop(1, "rgba(255,0,192,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
      ctx.fill();

      drawRiftScars(ctx, r, true);
      drawRiftScars(ctx, r);

      ctx.restore();

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);

      ctx.fillStyle = "#ff00cc";
      ctx.font = `${s.rift.scale * 100}px monospace`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      ctx.fillText("➤", s.rift.scale * 100, 0);

      ctx.restore();
    }

    for (const sp of s.spokes) {
      ctx.save();

      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);

      const isLethal = sp.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = 90;
        const dx = mouse.x - sp.x;
        const dy = mouse.y - sp.y;

        const cos = Math.cos(
          -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
        );
        const sin = Math.sin(
          -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
        );

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = sp.t >= 2.75 ? (3 - sp.t) * 4 : 1;
          ctx.beginPath();
          ctx.fillStyle = "black";
          ctx.fillRect(Math.max(x, sp.offset), -w / 2, len, w);
        }
      }

      ctx.restore();
    }
  }

  const stateCrumble = {
    circles: [],
    explosions: [],
    t: 0,
  };
  function enterCrumble() {
    enterOrbit(() => {
      stateCrumble.circles = [];
      stateCrumble.explosions = [];
      for (let i = 0; i < (casualMode ? 200 : 300); i++) {
        stateCrumble.circles.push(spawnCircle());
      }
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    });

    if (truePattern == false) showText("CRUMBLE.");
  }
  function updateCrumble(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    let needsCompact = false;
    for (const e of stateCrumble.explosions) e.t += dt;
    stateCrumble.explosions = stateCrumble.explosions.filter((e) => e.t < 1);
    stateCrumble.t += dt;
    for (const c of stateCrumble.circles) {
      c.t += dt;

      if (c.t < 2) {
        const dx = mx - c.tx;
        const dy = my - c.ty;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.tx += dx * followAmount;
        c.ty += dy * followAmount;
        const p = c.t / 2;

        const eased = 1 - (1 - p) * (1 - p);

        c.x = c.sx + (c.tx - c.sx) * eased;
        c.y = c.sy + (c.ty - c.sy) * eased;
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = c.targetR * eased;
      } else if (c.t < 2) {
        c.r = c.targetR;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          if (stateCrumble.circles.indexOf(c) == 0) {
            playSound(
              `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
              0.9,
              undefined,
              undefined,
              undefined,
              "50",
            );
          }
          stateCrumble.explosions.push({
            x: c.x,
            y: c.y,
            r: c.targetR,
            t: 0,
            rot: Math.random(),
            s: Math.floor(10 + Math.random() * 11),
          });
        }
        c.r = c.targetR * (1 - Math.min(c.t - 2, 1));
        if (c.r <= 0) {
          c.active = false;
          needsCompact = true;
        }
      }

      if (c.t >= 2 && c.t <= 2.1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        if (dx * dx + dy * dy <= c.r * c.r) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompact) compact(stateCrumble.circles);
  }
  function drawCrumble(ctx) {
    for (const c of stateCrumble.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2 && c.r >= 0) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
  }
  function drawCrumbleFront(ctx) {
    for (const e of stateCrumble.explosions) {
      const r = e.r * (1 - Math.pow(e.t, 5));
      const spikes = e.s;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot * Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2;
        const inner = r * 0.667;
        const outer = r * 0.833;
        ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(
          Math.cos(a + Math.PI / spikes) * outer,
          Math.sin(a + Math.PI / spikes) * outer,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (const c of stateCrumble.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.r >= 0) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  const stateCrumbleImplosion = {
    circles: [],
    explosions: [],
    t: 0,

    circlesImp: [],
    spawnTimer: 0,
    spawned: 0,
  };
  function enterCrumbleImplosion() {
    enterOrbit(() => {
      stateCrumbleImplosion.circles = [];
      stateCrumbleImplosion.explosions = [];
      for (let i = 0; i < (casualMode ? 200 : 300); i++) {
        stateCrumbleImplosion.circles.push(spawnCircle());
      }
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );

      stateCrumbleImplosion.circlesImp = [];
      stateCrumbleImplosion.spawnTimer = 0;
      stateCrumbleImplosion.spawned = 0;
    });
  }
  function updateCrumbleImplosion(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    let needsCompact = false;
    for (const e of stateCrumbleImplosion.explosions) e.t += dt;
    stateCrumbleImplosion.explosions = stateCrumbleImplosion.explosions.filter(
      (e) => e.t < 1,
    );
    stateCrumbleImplosion.t += dt;
    for (const c of stateCrumbleImplosion.circles) {
      c.t += dt;

      if (c.t < 2) {
        const dx = mx - c.tx;
        const dy = my - c.ty;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.tx += dx * followAmount;
        c.ty += dy * followAmount;
        const p = c.t / 2;

        const eased = 1 - (1 - p) * (1 - p);

        c.x = c.sx + (c.tx - c.sx) * eased;
        c.y = c.sy + (c.ty - c.sy) * eased;
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = c.targetR * eased;
      } else if (c.t < 2) {
        c.r = c.targetR;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          if (stateCrumbleImplosion.circles.indexOf(c) == 0) {
            playSound(
              `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
              0.9,
              undefined,
              undefined,
              undefined,
              "50",
            );
          }
          stateCrumbleImplosion.explosions.push({
            x: c.x,
            y: c.y,
            r: c.targetR,
            t: 0,
            rot: Math.random(),
            s: Math.floor(10 + Math.random() * 11),
          });
        }
        c.r = c.targetR * (1 - Math.min(c.t - 2, 1));
        if (c.r <= 0) {
          c.active = false;
          needsCompact = true;
        }
      }

      if (c.t >= 2 && c.t <= 2.1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        if (dx * dx + dy * dy <= c.r * c.r) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompact) compact(stateCrumbleImplosion.circles);

    const s = stateCrumbleImplosion;

    s.spawnTimer += dt;

    const interval = 1 / 15;
    while (s.spawnTimer >= interval && s.spawned < 15) {
      s.spawnTimer -= interval;
      s.spawned++;
      s.circlesImp.push(spawnImplosionCircle());
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Charge.ogg`,
        1.5,
        undefined,
        undefined,
        undefined,
        true,
      );
    }

    let needsCompactImp = false;
    for (const c of s.circlesImp) {
      c.t += dt;
      c.rotation += dt * (c.phase === 2 ? 24 : (Math.PI * 2) / 1.5);
      if (c.phase <= 1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.x += dx * followAmount;
        c.y += dy * followAmount;
      }
      c.opacity += dt * 4;

      if (c.t < 0.25) {
        c.r = 5;
      } else if (c.t < 1.5) {
        const p = (c.t - 0.25) / 1.25;
        const eased = p * p * (3 - 2 * p);
        c.r = c.targetR * eased;
        c.phase = 1;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Explode_${1 + Math.floor(Math.random() * 3)}.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            true,
          );
        }
        if (c.phase < 2) {
          c.burstT = 0;
        }
        c.phase = 2;
        c.burstT += dt;
        c.r -= dt * 600;
        if (c.r <= 0) {
          c.active = false;
          needsCompactImp = true;
        }
      }

      if (c.phase === 2) {
        const dx = mx - c.x;
        const dy = my - c.y;

        const hitR = c.r;

        if (dx * dx + dy * dy <= hitR * hitR && c.burstT < 0.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompactImp) compact(s.circlesImp);
  }
  function drawCrumbleImplosion(ctx) {
    for (const c of stateCrumbleImplosion.circlesImp)
      drawImplosionCircleBack(ctx, c);
    for (const c of stateCrumbleImplosion.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2 && c.r >= 0) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
  }
  function drawCrumbleImplosionFront(ctx) {
    for (const c of stateCrumbleImplosion.circlesImp)
      drawImplosionCircleFront(ctx, c);
    for (const e of stateCrumbleImplosion.explosions) {
      const r = e.r * (1 - Math.pow(e.t, 5));
      const spikes = e.s;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot * Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2;
        const inner = r * 0.667;
        const outer = r * 0.833;
        ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(
          Math.cos(a + Math.PI / spikes) * outer,
          Math.sin(a + Math.PI / spikes) * outer,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (const c of stateCrumbleImplosion.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.r >= 0) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  const stateCrumbleBreaker = {
    circles: [],
    explosions: [],
    t: 0,

    daggers: [],
  };
  function enterCrumbleBreaker() {
    enterOrbit(() => {
      stateCrumbleBreaker.circles = [];
      stateCrumbleBreaker.explosions = [];
      for (let i = 0; i < (casualMode ? 200 : 300); i++) {
        stateCrumbleBreaker.circles.push(spawnCircle());
      }
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );

      const dir = Math.random() < 0.5 ? 1 : -1;
      stateCrumbleBreaker.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        stateCrumbleBreaker.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }
    });
  }
  function updateCrumbleBreaker(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    let needsCompact = false;
    for (const e of stateCrumbleBreaker.explosions) e.t += dt;
    stateCrumbleBreaker.explosions = stateCrumbleBreaker.explosions.filter(
      (e) => e.t < 1,
    );
    stateCrumbleBreaker.t += dt;
    for (const c of stateCrumbleBreaker.circles) {
      c.t += dt;

      if (c.t < 2) {
        const dx = mx - c.tx;
        const dy = my - c.ty;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.tx += dx * followAmount;
        c.ty += dy * followAmount;
        const p = c.t / 2;

        const eased = 1 - (1 - p) * (1 - p);

        c.x = c.sx + (c.tx - c.sx) * eased;
        c.y = c.sy + (c.ty - c.sy) * eased;
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = c.targetR * eased;
      } else if (c.t < 2) {
        c.r = c.targetR;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          if (stateCrumbleBreaker.circles.indexOf(c) == 0) {
            playSound(
              `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
              0.9,
              undefined,
              undefined,
              undefined,
              "50",
            );
          }
          stateCrumbleBreaker.explosions.push({
            x: c.x,
            y: c.y,
            r: c.targetR,
            t: 0,
            rot: Math.random(),
            s: Math.floor(10 + Math.random() * 11),
          });
        }
        c.r = c.targetR * (1 - Math.min(c.t - 2, 1));
        if (c.r <= 0) {
          c.active = false;
          needsCompact = true;
        }
      }

      if (c.t >= 2 && c.t <= 2.1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        if (dx * dx + dy * dy <= c.r * c.r) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompact) compact(stateCrumbleBreaker.circles);

    for (const d of stateCrumbleBreaker.daggers) {
      d.t += dt;

      const spinDuration = 1.5;
      const moveDuration = 0.5;

      if (stateCrumbleBreaker.daggers.indexOf(d) === 0) {
        if (d.t >= 0.5 && d.t <= 0.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Spawn.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 1.5 && d.t <= 1.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Aim.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 2.5 && d.t <= 2.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Fire.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
      }

      if (d.t <= spinDuration) {
        const p = d.t / spinDuration;
        d.angle = d.startAngle + (d.targetAngle - d.startAngle) * p;

        d.cx = mx;
        d.cy = my;
        d.radius = 200;

        d.worldX = d.cx + Math.cos(d.angle) * d.radius;
        d.worldY = d.cy + Math.sin(d.angle) * d.radius;
      } else {
        if (!d.transitionInit) {
          d.transitionInit = true;

          const dirX = stateCrumbleBreaker.lastDirX ?? 0;
          const dirY = stateCrumbleBreaker.lastDirY ?? -1;

          const backDist = 150;
          d.targetCX = mx - dirX * backDist;
          d.targetCY = my - dirY * backDist;

          const spread = (10 * Math.PI) / 180;
          const index = stateCrumbleBreaker.daggers.indexOf(d);
          d.offset = (index - (hardMode && phase == 4 ? 2 : 1.5)) * spread;

          d.startCX = d.worldX;
          d.startCY = d.worldY;
          d.startAngle = d.angle;
        }

        const p = Math.min((d.t - spinDuration) / moveDuration, 1);

        const ease = 1 - (1 - p) * (1 - p);

        d.cx = d.startCX + (d.targetCX - d.startCX) * ease;
        d.cy = d.startCY + (d.targetCY - d.startCY) * ease;

        if (d.t < 2.5) {
          d.angle = Math.atan2(my - d.cy, mx - d.cx) + d.offset;
        }

        d.radius = 0;

        const slashStart = 2.5 + d.delay;

        if (d.t >= slashStart && !d.slashing) {
          d.slashing = true;
          d.slashT = 0;
          d.slashInit = false;
        }

        if (d.slashing) {
          d.slashT += dt;

          const slashDuration = 1;
          const p = Math.min(d.slashT / slashDuration, 1);

          const slashDist = 1000;

          if (!d.slashInit) {
            d.slashInit = true;
            shakeScreen();

            d.slashStartX = d.cx;
            d.slashStartY = d.cy;

            d.slashAngle = d.angle;
          }

          d.cx = d.slashStartX + Math.cos(d.slashAngle) * slashDist * p;

          d.cy = d.slashStartY + Math.sin(d.slashAngle) * slashDist * p;

          const dx = mx - d.cx;
          const dy = my - d.cy;

          const cos = Math.cos(-d.angle);
          const sin = Math.sin(-d.angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 140;
          const w = 60;

          if (rx > -40 && rx < len && Math.abs(ry) < w / 2 && d.slashT < 1) {
            checkDeath("Celestial");
          }
        }
      }
    }
  }
  function drawCrumbleBreaker(ctx) {
    for (const c of stateCrumbleBreaker.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2 && c.r >= 0) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
    for (const d of stateCrumbleBreaker.daggers) {
      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }
  }
  function drawCrumbleBreakerFront(ctx) {
    for (const e of stateCrumbleBreaker.explosions) {
      const r = e.r * (1 - Math.pow(e.t, 5));
      const spikes = e.s;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot * Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2;
        const inner = r * 0.667;
        const outer = r * 0.833;
        ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(
          Math.cos(a + Math.PI / spikes) * outer,
          Math.sin(a + Math.PI / spikes) * outer,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (const c of stateCrumbleBreaker.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.r >= 0) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    for (const d of stateCrumbleBreaker.daggers) {
      const spinDuration = 1.5;
      const moveDuration = 0.5;

      const indicatorAlpha =
        d.t >= spinDuration ? (d.t - spinDuration) / moveDuration : 0;

      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (indicatorAlpha > 0) {
        ctx.save();

        ctx.globalAlpha = indicatorAlpha;

        const len = 20000;
        const w = 1;
        const glow = 100;

        const drawX = 0;

        ctx.strokeStyle = "#ff00cccc";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.rect(drawX, -w / 2, len, w);
        ctx.stroke();

        ctx.restore();
      }

      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeCanvas, -1100, -1100);
      ctx.restore();
    }
  }

  const stateBitter = {
    spokes: [],
    t: 0,
    cycle: 0,
    spawned: false,
    cx: 0,
    cy: 0,
  };
  function enterBitter() {
    const cx = mouse.x + (Math.random() - 0.5) * 2000;
    const cy = mouse.y + (Math.random() - 0.5) * 2000;
    enterFixed(cx, cy, true, () => {
      stateBitter.spokes = [];
      stateBitter.t = 0;
      stateBitter.cycle = 0;
      stateBitter.spawned = false;
      stateBitter.cx = cx;
      stateBitter.cy = cy;
    });

    if (truePattern == false) showText("BITTER.");
  }
  function updateBitter(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateBitter;
    s.t += dt;

    const dx = mx - s.cx;
    const dy = my - s.cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxDist = 1800;
    if (dist > maxDist) {
      const nx = dx / dist;
      const ny = dy / dist;

      s.cx = mx - nx * maxDist;
      s.cy = my - ny * maxDist;

      enterFixed(s.cx, s.cy, false);
      for (const b of s.spokes) {
        if (b.t <= 2) {
          b.x = s.cx;
          b.y = s.cy;
        }
      }
    }

    if (!s.spawned && s.cycle < 3) {
      const counts = hardMode ? [6, 7, 8] : casualMode ? [3, 3, 3] : [4, 5, 6];
      s.spokes.push(spawnBitter(counts[s.cycle]));
      s.spawned = true;
    }

    for (const b of s.spokes) {
      b.t += dt;

      const p = Math.min(b.t / 2, 1);
      let angle = b.baseAngle;
      angle += (b.t - 2) * Math.PI * b.dirAngle;
      b.angle = angle;

      const dx = mx - b.x;
      const dy = my - b.y;
      if (b.t >= 2 && !b.shot) {
        const len = Math.sqrt(dx * dx + dy * dy) || 1;

        b.dirX = dx / len;
        b.dirY = dy / len;

        b.shot = true;
      }
      if (b.t >= 2) {
        const speed = 1500;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (!b.turnLocked && dist <= 1100) {
          b.turnLocked = true;
        }
        const turnSpeed = b.turnLocked ? 0 : 1;

        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const targetX = dx / len;
        const targetY = dy / len;

        b.dirX += (targetX - b.dirX) * turnSpeed * dt;
        b.dirY += (targetY - b.dirY) * turnSpeed * dt;

        const dirLen = Math.sqrt(b.dirX * b.dirX + b.dirY * b.dirY) || 1;

        b.dirX /= dirLen;
        b.dirY /= dirLen;

        b.x += b.dirX * speed * dt;
        b.y += b.dirY * speed * dt;
      }

      if (b.t >= 2 && b.t <= 5) {
        for (let i = 0; i < b.count; i++) {
          const ang = b.angle + (i * Math.PI * 2) / b.count;

          const cos = Math.cos(-ang);
          const sin = Math.sin(-ang);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const front = dx * b.dirX + dy * b.dirY;

          const len = 1000;
          const w = 25;

          if (front > 0 && rx > 0 && rx < len && Math.abs(ry) < w / 2) {
            checkDeath("Celestial");
            break;
          }
        }
      }

      if (b.t > 5) b.active = false;
    }

    s.spokes = s.spokes.filter((b) => b.active);

    if (s.t >= 0.5 && s.t <= 0.5 + dt && s.cycle <= 2) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Bitter/Bitter_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    if (s.t >= 2) {
      s.t = 0;
      s.cycle++;
      if (s.cycle <= 3) {
        shakeScreen();
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Bitter/Bitter_Shoot.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
      s.spawned = false;
    }
  }
  function drawBitter(ctx) {
    for (const b of stateBitter.spokes) {
      ctx.save();

      ctx.translate(b.x, b.y);
      drawBitterRect(ctx, b);
      ctx.rotate(b.angle);

      const isLethal = b.t >= 2;

      for (let i = 0; i < b.count; i++) {
        ctx.rotate((Math.PI * 2) / b.count);

        const len = Math.min(1000, b.t * 1000);
        const w = isLethal ? 25 : 50;

        if (isLethal) {
          ctx.globalAlpha = b.t >= 4.75 ? (5 - b.t) * 4 : 1;
          const drawX = 0;

          const glow = 100;

          const gradTop = ctx.createLinearGradient(0, -w / 2 - glow, 0, -w / 2);
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(0, w / 2, 0, w / 2 + glow);
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          const leftGrad = ctx.createLinearGradient(-glow, 0, 0, 0);
          leftGrad.addColorStop(0, "rgba(255,0,192,0)");
          leftGrad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = leftGrad;
          ctx.fillRect(-glow, -w / 2 - 1, glow, w + 2);

          const rightGrad = ctx.createLinearGradient(len, 0, len + glow, 0);
          rightGrad.addColorStop(0, "#ff00cc");
          rightGrad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = rightGrad;
          ctx.fillRect(len, -w / 2 - 1, glow, w + 2);

          const points = [
            [0, -w / 2, -0.9983, -1.0083],
            [len, -w / 2, -0.0017, -1.0083],
            [0, w / 2, -0.9983, 0.0083],
            [len, w / 2, -0.0017, 0.0083],
          ];
          for (const [x, y, ox, oy] of points) {
            const grad = ctx.createRadialGradient(x, y, 0, x, y, glow);

            grad.addColorStop(0, "#ff00cc");
            grad.addColorStop(1, "rgba(255,0,192,0)");

            ctx.fillStyle = grad;
            ctx.fillRect(x + ox * glow, y + oy * glow, glow, glow);
          }

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          ctx.rect(drawX, -w / 2, len, w);
          ctx.stroke();
        } else {
          ctx.globalAlpha =
            stateBitter.t < 0.25 && stateBitter.cycle == 0
              ? stateBitter.t * 3
              : 0.75;

          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0)");
          grad.addColorStop(0.45, "#ff00cc");
          grad.addColorStop(0.55, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(0, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
  }
  function drawBitterFront(ctx) {
    for (const b of stateBitter.spokes) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);

      const isLethal = b.t >= 2;

      for (let i = 0; i < b.count; i++) {
        ctx.rotate((Math.PI * 2) / b.count);

        const len = 1000;
        const w = isLethal ? 25 : 50;

        if (isLethal) {
          ctx.globalAlpha = b.t >= 4.75 ? (5 - b.t) * 4 : 1;
          const drawX = 0;

          ctx.fillStyle = "black";
          ctx.fillRect(drawX, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
  }

  const stateBitterBeams = {
    spokes: [],
    t: 0,
    cycle: 0,
    spawned: false,
    cx: 0,
    cy: 0,

    prevMx: 0,
    prevMy: 0,
    beams: [],
    timer: 0,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),
  };
  function enterBitterBeams() {
    const cx = mouse.x + (Math.random() - 0.5) * 2000;
    const cy = mouse.y + (Math.random() - 0.5) * 2000;
    enterFixed(cx, cy, true, () => {
      stateBitterBeams.spokes = [];
      stateBitterBeams.t = 0;
      stateBitterBeams.cycle = 0;
      stateBitterBeams.spawned = false;
      stateBitterBeams.cx = cx;
      stateBitterBeams.cy = cy;

      stateBitterBeams.beams = [];
      stateBitterBeams.timer = 0;
      stateBitterBeams.prevMx = mouse.x;
      stateBitterBeams.prevMy = mouse.y;
      stateBitterBeams.predDirX = Math.cos(Math.random() * Math.PI * 2);
      stateBitterBeams.predDirY = Math.sin(Math.random() * Math.PI * 2);
      stateBitterBeams.change = false;
    });
  }
  function updateBitterBeams(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateBitterBeams;
    s.t += dt;

    const dx = mx - s.cx;
    const dy = my - s.cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxDist = 1800;
    if (dist > maxDist) {
      const nx = dx / dist;
      const ny = dy / dist;

      s.cx = mx - nx * maxDist;
      s.cy = my - ny * maxDist;

      enterFixed(s.cx, s.cy, false);
      for (const b of s.spokes) {
        if (b.t <= 2) {
          b.x = s.cx;
          b.y = s.cy;
        }
      }
    }

    if (!s.spawned && s.cycle < 3) {
      const counts = hardMode ? [6, 7, 8] : casualMode ? [3, 3, 3] : [4, 5, 6];
      s.spokes.push(spawnBitter(counts[s.cycle], stateBitterBeams));
      s.spawned = true;
    }

    for (const b of s.spokes) {
      b.t += dt;

      const p = Math.min(b.t / 2, 1);
      let angle = b.baseAngle;
      angle += (b.t - 2) * Math.PI * b.dirAngle;
      b.angle = angle;

      const dx = mx - b.x;
      const dy = my - b.y;
      if (b.t >= 2 && !b.shot) {
        const len = Math.sqrt(dx * dx + dy * dy) || 1;

        b.dirX = dx / len;
        b.dirY = dy / len;

        b.shot = true;
      }
      if (b.t >= 2) {
        const speed = 1500;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (!b.turnLocked && dist <= 1100) {
          b.turnLocked = true;
        }
        const turnSpeed = b.turnLocked ? 0 : 1;

        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const targetX = dx / len;
        const targetY = dy / len;

        b.dirX += (targetX - b.dirX) * turnSpeed * dt;
        b.dirY += (targetY - b.dirY) * turnSpeed * dt;

        const dirLen = Math.sqrt(b.dirX * b.dirX + b.dirY * b.dirY) || 1;

        b.dirX /= dirLen;
        b.dirY /= dirLen;

        b.x += b.dirX * speed * dt;
        b.y += b.dirY * speed * dt;
      }

      if (b.t >= 2 && b.t <= 5) {
        for (let i = 0; i < b.count; i++) {
          const ang = b.angle + (i * Math.PI * 2) / b.count;

          const cos = Math.cos(-ang);
          const sin = Math.sin(-ang);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const front = dx * b.dirX + dy * b.dirY;

          const len = 1000;
          const w = 25;

          if (front > 0 && rx > 0 && rx < len && Math.abs(ry) < w / 2) {
            checkDeath("Celestial");
            break;
          }
        }
      }

      if (b.t > 5) b.active = false;
    }

    s.spokes = s.spokes.filter((b) => b.active);

    if (s.t >= 0.5 && s.t <= 0.5 + dt && s.cycle <= 2) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Bitter/Bitter_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    if (s.t >= 2) {
      s.t = 0;
      s.cycle++;
      if (s.cycle <= 3) {
        shakeScreen();
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Bitter/Bitter_Shoot.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
      s.spawned = false;
    }

    if (s.timer >= 1.75 && !s.change) {
      s.change = true;
      changeEnemy(Celestial_FinalSwing);
    }
    const mvx = mx - s.prevMx;
    const mvy = my - s.prevMy;
    s.prevMx = mx;
    s.prevMy = my;
    const moveLen = Math.hypot(mvx, mvy);
    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      s.predDirX += (tx - s.predDirX) * Math.min(1, dt * turnSpeed);
      s.predDirY += (ty - s.predDirY) * Math.min(1, dt * turnSpeed);

      const d = Math.hypot(s.predDirX, s.predDirY) || 1;

      s.predDirX /= d;
      s.predDirY /= d;
    }
    const predictionDistance = 100;
    const px = mx + s.predDirX * predictionDistance;
    const py = my + s.predDirY * predictionDistance;
    if (s.timer >= 1.25 && s.timer <= 2.25 && s.beams.length == 0) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Slash/Silence_Slash.ogg`,
        0.8,
        undefined,
        undefined,
        undefined,
        "50",
      );
      const base =
        Math.atan2(s.predDirY, s.predDirX) +
        ((Math.random() - 0.5) * Math.PI) / 3;
      if (hardMode && phase == 4) {
        const spread = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread3 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();
        const spread4 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread4, 1.25));
      } else {
        const spread = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread3 = Math.PI / 2.571 + (Math.PI / 4.5) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
      }
    }
    s.timer += dt;
    let needsCompactSlash = false;
    for (const b of s.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        if (!b.shake) {
          b.shake = true;
          shakeScreen();
        }
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompactSlash = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompactSlash) compact(s.beams);
  }
  function drawBitterBeams(ctx) {
    for (const b of stateBitterBeams.spokes) {
      ctx.save();

      ctx.translate(b.x, b.y);
      drawBitterRect(ctx, b);
      ctx.rotate(b.angle);

      const isLethal = b.t >= 2;

      for (let i = 0; i < b.count; i++) {
        ctx.rotate((Math.PI * 2) / b.count);

        const len = Math.min(1000, b.t * 1000);
        const w = isLethal ? 25 : 50;

        if (isLethal) {
          ctx.globalAlpha = b.t >= 4.75 ? (5 - b.t) * 4 : 1;
          const drawX = 0;

          const glow = 100;

          const gradTop = ctx.createLinearGradient(0, -w / 2 - glow, 0, -w / 2);
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(0, w / 2, 0, w / 2 + glow);
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          const leftGrad = ctx.createLinearGradient(-glow, 0, 0, 0);
          leftGrad.addColorStop(0, "rgba(255,0,192,0)");
          leftGrad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = leftGrad;
          ctx.fillRect(-glow, -w / 2 - 1, glow, w + 2);

          const rightGrad = ctx.createLinearGradient(len, 0, len + glow, 0);
          rightGrad.addColorStop(0, "#ff00cc");
          rightGrad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = rightGrad;
          ctx.fillRect(len, -w / 2 - 1, glow, w + 2);

          const points = [
            [0, -w / 2, -0.9983, -1.0083],
            [len, -w / 2, -0.0017, -1.0083],
            [0, w / 2, -0.9983, 0.0083],
            [len, w / 2, -0.0017, 0.0083],
          ];
          for (const [x, y, ox, oy] of points) {
            const grad = ctx.createRadialGradient(x, y, 0, x, y, glow);

            grad.addColorStop(0, "#ff00cc");
            grad.addColorStop(1, "rgba(255,0,192,0)");

            ctx.fillStyle = grad;
            ctx.fillRect(x + ox * glow, y + oy * glow, glow, glow);
          }

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          ctx.rect(drawX, -w / 2, len, w);
          ctx.stroke();
        } else {
          ctx.globalAlpha =
            stateBitterBeams.t < 0.25 && stateBitterBeams.cycle == 0
              ? stateBitterBeams.t * 3
              : 0.75;

          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0)");
          grad.addColorStop(0.45, "#ff00cc");
          grad.addColorStop(0.55, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(0, -w / 2, len, w);
        }
      }

      ctx.restore();
    }

    for (const b of stateBitterBeams.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }
  function drawBitterBeamsFront(ctx) {
    for (const b of stateBitterBeams.spokes) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);

      const isLethal = b.t >= 2;

      for (let i = 0; i < b.count; i++) {
        ctx.rotate((Math.PI * 2) / b.count);

        const len = 1000;
        const w = isLethal ? 25 : 50;

        if (isLethal) {
          ctx.globalAlpha = b.t >= 4.75 ? (5 - b.t) * 4 : 1;
          const drawX = 0;

          ctx.fillStyle = "black";
          ctx.fillRect(drawX, -w / 2, len, w);
        }
      }

      ctx.restore();
    }

    for (const b of stateBitterBeams.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }

  const stateBitterImplosionBreakerBeams = {
    spokes: [],
    t: 0,
    cycle: 0,
    spawned: false,
    cx: 0,
    cy: 0,

    prevMx: 0,
    prevMy: 0,
    beams: [],
    timer: 0,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),

    circles: [],
    spawnTimer: 0,
    spawnedImp: 0,

    daggers: [],
  };
  function enterBitterImplosionBreakerBeams() {
    const cx = mouse.x + (Math.random() - 0.5) * 2000;
    const cy = mouse.y + (Math.random() - 0.5) * 2000;
    enterFixed(cx, cy, true, () => {
      stateBitterImplosionBreakerBeams.spokes = [];
      stateBitterImplosionBreakerBeams.t = 0;
      stateBitterImplosionBreakerBeams.cycle = 0;
      stateBitterImplosionBreakerBeams.spawned = false;
      stateBitterImplosionBreakerBeams.cx = cx;
      stateBitterImplosionBreakerBeams.cy = cy;

      stateBitterImplosionBreakerBeams.beams = [];
      stateBitterImplosionBreakerBeams.timer = 0;
      stateBitterImplosionBreakerBeams.prevMx = mouse.x;
      stateBitterImplosionBreakerBeams.prevMy = mouse.y;
      stateBitterImplosionBreakerBeams.predDirX = Math.cos(
        Math.random() * Math.PI * 2,
      );
      stateBitterImplosionBreakerBeams.predDirY = Math.sin(
        Math.random() * Math.PI * 2,
      );
      stateBitterImplosionBreakerBeams.change = false;

      stateBitterImplosionBreakerBeams.circles = [];
      stateBitterImplosionBreakerBeams.spawnTimer = 0;
      stateBitterImplosionBreakerBeams.spawnedImp = 0;

      const dir = Math.random() < 0.5 ? 1 : -1;
      stateBitterImplosionBreakerBeams.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        stateBitterImplosionBreakerBeams.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }
    });
  }
  function updateBitterImplosionBreakerBeams(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateBitterImplosionBreakerBeams;
    s.t += dt;

    const dx = mx - s.cx;
    const dy = my - s.cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxDist = 1800;
    if (dist > maxDist) {
      const nx = dx / dist;
      const ny = dy / dist;

      s.cx = mx - nx * maxDist;
      s.cy = my - ny * maxDist;

      enterFixed(s.cx, s.cy, false);
      for (const b of s.spokes) {
        if (b.t <= 2) {
          b.x = s.cx;
          b.y = s.cy;
        }
      }
    }

    if (!s.spawned && s.cycle < 3) {
      const counts = hardMode ? [6, 7, 8] : casualMode ? [3, 3, 3] : [4, 5, 6];
      s.spokes.push(
        spawnBitter(counts[s.cycle], stateBitterImplosionBreakerBeams),
      );
      s.spawned = true;
    }

    for (const b of s.spokes) {
      b.t += dt;

      const p = Math.min(b.t / 2, 1);
      let angle = b.baseAngle;
      angle += (b.t - 2) * Math.PI * b.dirAngle;
      b.angle = angle;

      const dx = mx - b.x;
      const dy = my - b.y;
      if (b.t >= 2 && !b.shot) {
        const len = Math.sqrt(dx * dx + dy * dy) || 1;

        b.dirX = dx / len;
        b.dirY = dy / len;

        b.shot = true;
      }
      if (b.t >= 2) {
        const speed = 1500;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (!b.turnLocked && dist <= 1100) {
          b.turnLocked = true;
        }
        const turnSpeed = b.turnLocked ? 0 : 1;

        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const targetX = dx / len;
        const targetY = dy / len;

        b.dirX += (targetX - b.dirX) * turnSpeed * dt;
        b.dirY += (targetY - b.dirY) * turnSpeed * dt;

        const dirLen = Math.sqrt(b.dirX * b.dirX + b.dirY * b.dirY) || 1;

        b.dirX /= dirLen;
        b.dirY /= dirLen;

        b.x += b.dirX * speed * dt;
        b.y += b.dirY * speed * dt;
      }

      if (b.t >= 2 && b.t <= 5) {
        for (let i = 0; i < b.count; i++) {
          const ang = b.angle + (i * Math.PI * 2) / b.count;

          const cos = Math.cos(-ang);
          const sin = Math.sin(-ang);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const front = dx * b.dirX + dy * b.dirY;

          const len = 1000;
          const w = 25;

          if (front > 0 && rx > 0 && rx < len && Math.abs(ry) < w / 2) {
            checkDeath("Celestial");
            break;
          }
        }
      }

      if (b.t > 5) b.active = false;
    }

    s.spokes = s.spokes.filter((b) => b.active);

    if (s.t >= 0.5 && s.t <= 0.5 + dt && s.cycle <= 2) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Bitter/Bitter_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    if (s.t >= 2) {
      s.t = 0;
      s.cycle++;
      if (s.cycle <= 3) {
        shakeScreen();
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Bitter/Bitter_Shoot.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
      s.spawned = false;
    }

    if (s.timer >= 6 && !s.change) {
      s.change = true;
      changeEnemy(Celestial_FinalSwing);
    }
    const mvx = mx - s.prevMx;
    const mvy = my - s.prevMy;
    s.prevMx = mx;
    s.prevMy = my;
    const moveLen = Math.hypot(mvx, mvy);
    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      s.predDirX += (tx - s.predDirX) * Math.min(1, dt * turnSpeed);
      s.predDirY += (ty - s.predDirY) * Math.min(1, dt * turnSpeed);

      const d = Math.hypot(s.predDirX, s.predDirY) || 1;

      s.predDirX /= d;
      s.predDirY /= d;
    }
    const predictionDistance = 100;
    const px = mx + s.predDirX * predictionDistance;
    const py = my + s.predDirY * predictionDistance;
    if (s.timer >= 5.5 && s.timer <= 6.5 && s.beams.length == 0) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Slash/Silence_Slash.ogg`,
        0.8,
        undefined,
        undefined,
        undefined,
        "50",
      );
      const base =
        Math.atan2(s.predDirY, s.predDirX) +
        ((Math.random() - 0.5) * Math.PI) / 3;
      if (hardMode && phase == 4) {
        const spread = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread3 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();
        const spread4 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread4, 1.25));
      } else {
        const spread = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread3 = Math.PI / 2.571 + (Math.PI / 4.5) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
      }
    }
    s.timer += dt;
    let needsCompactSlash = false;
    for (const b of s.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        if (!b.shake) {
          b.shake = true;
          shakeScreen();
        }
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompactSlash = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompactSlash) compact(s.beams);

    if (!s.prevMouse) {
      s.prevMouse = { x: mx, y: my };
    }
    const vx = mx - s.prevMouse.x;
    const vy = my - s.prevMouse.y;
    s.prevMouse.x = mx;
    s.prevMouse.y = my;
    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      s.lastDirX = vx / len;
      s.lastDirY = vy / len;
    }

    s.spawnTimer += dt;

    const interval = 1 / 15;
    while (s.spawnTimer >= interval && s.spawnedImp < 15) {
      s.spawnTimer -= interval;
      s.spawnedImp++;
      s.circles.push(spawnImplosionCircle());
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Charge.ogg`,
        1.5,
        undefined,
        undefined,
        undefined,
        true,
      );
    }

    let needsCompact = false;
    for (const c of s.circles) {
      c.t += dt;
      c.rotation += dt * (c.phase === 2 ? 24 : (Math.PI * 2) / 1.5);
      if (c.phase <= 1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.x += dx * followAmount;
        c.y += dy * followAmount;
      }
      c.opacity += dt * 4;

      if (c.t < 0.25) {
        c.r = 5;
      } else if (c.t < 1.5) {
        const p = (c.t - 0.25) / 1.25;
        const eased = p * p * (3 - 2 * p);
        c.r = c.targetR * eased;
        c.phase = 1;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Explode_${1 + Math.floor(Math.random() * 3)}.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            true,
          );
        }
        if (c.phase < 2) {
          c.burstT = 0;
        }
        c.phase = 2;
        c.burstT += dt;
        c.r -= dt * 600;
        if (c.r <= 0) {
          c.active = false;
          needsCompact = true;
        }
      }

      if (c.phase === 2) {
        const dx = mx - c.x;
        const dy = my - c.y;

        const hitR = c.r;

        if (dx * dx + dy * dy <= hitR * hitR && c.burstT < 0.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompact) compact(s.circles);

    for (const d of s.daggers) {
      d.t += dt;

      const spinDuration = 1.5;
      const moveDuration = 0.5;

      if (s.daggers.indexOf(d) === 0) {
        if (d.t >= 0.5 && d.t <= 0.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Spawn.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 1.5 && d.t <= 1.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Aim.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 2.5 && d.t <= 2.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Fire.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
      }

      if (d.t <= spinDuration) {
        const p = d.t / spinDuration;
        d.angle = d.startAngle + (d.targetAngle - d.startAngle) * p;

        d.cx = mx;
        d.cy = my;
        d.radius = 200;

        d.worldX = d.cx + Math.cos(d.angle) * d.radius;
        d.worldY = d.cy + Math.sin(d.angle) * d.radius;
      } else {
        if (!d.transitionInit) {
          d.transitionInit = true;

          const dirX = s.lastDirX ?? 0;
          const dirY = s.lastDirY ?? -1;

          const backDist = 150;
          d.targetCX = mx - dirX * backDist;
          d.targetCY = my - dirY * backDist;

          const spread = (10 * Math.PI) / 180;
          const index = s.daggers.indexOf(d);
          d.offset = (index - (hardMode && phase == 4 ? 2 : 1.5)) * spread;

          d.startCX = d.worldX;
          d.startCY = d.worldY;
          d.startAngle = d.angle;
        }

        const p = Math.min((d.t - spinDuration) / moveDuration, 1);

        const ease = 1 - (1 - p) * (1 - p);

        d.cx = d.startCX + (d.targetCX - d.startCX) * ease;
        d.cy = d.startCY + (d.targetCY - d.startCY) * ease;

        if (d.t < 2.5) {
          d.angle = Math.atan2(my - d.cy, mx - d.cx) + d.offset;
        }

        d.radius = 0;

        const slashStart = 2.5 + d.delay;

        if (d.t >= slashStart && !d.slashing) {
          d.slashing = true;
          d.slashT = 0;
          d.slashInit = false;
        }

        if (d.slashing) {
          d.slashT += dt;

          const slashDuration = 1;
          const p = Math.min(d.slashT / slashDuration, 1);

          const slashDist = 1000;

          if (!d.slashInit) {
            d.slashInit = true;
            shakeScreen();

            d.slashStartX = d.cx;
            d.slashStartY = d.cy;

            d.slashAngle = d.angle;
          }

          d.cx = d.slashStartX + Math.cos(d.slashAngle) * slashDist * p;

          d.cy = d.slashStartY + Math.sin(d.slashAngle) * slashDist * p;

          const dx = mx - d.cx;
          const dy = my - d.cy;

          const cos = Math.cos(-d.angle);
          const sin = Math.sin(-d.angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 140;
          const w = 60;

          if (rx > -40 && rx < len && Math.abs(ry) < w / 2 && d.slashT < 1) {
            checkDeath("Celestial");
          }
        }
      }
    }
  }
  function drawBitterImplosionBreakerBeams(ctx) {
    for (const b of stateBitterImplosionBreakerBeams.spokes) {
      ctx.save();

      ctx.translate(b.x, b.y);
      drawBitterRect(ctx, b);
      ctx.rotate(b.angle);

      const isLethal = b.t >= 2;

      for (let i = 0; i < b.count; i++) {
        ctx.rotate((Math.PI * 2) / b.count);

        const len = Math.min(1000, b.t * 1000);
        const w = isLethal ? 25 : 50;

        if (isLethal) {
          ctx.globalAlpha = b.t >= 4.75 ? (5 - b.t) * 4 : 1;
          const drawX = 0;

          const glow = 100;

          const gradTop = ctx.createLinearGradient(0, -w / 2 - glow, 0, -w / 2);
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(0, w / 2, 0, w / 2 + glow);
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          const leftGrad = ctx.createLinearGradient(-glow, 0, 0, 0);
          leftGrad.addColorStop(0, "rgba(255,0,192,0)");
          leftGrad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = leftGrad;
          ctx.fillRect(-glow, -w / 2 - 1, glow, w + 2);

          const rightGrad = ctx.createLinearGradient(len, 0, len + glow, 0);
          rightGrad.addColorStop(0, "#ff00cc");
          rightGrad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = rightGrad;
          ctx.fillRect(len, -w / 2 - 1, glow, w + 2);

          const points = [
            [0, -w / 2, -0.9983, -1.0083],
            [len, -w / 2, -0.0017, -1.0083],
            [0, w / 2, -0.9983, 0.0083],
            [len, w / 2, -0.0017, 0.0083],
          ];
          for (const [x, y, ox, oy] of points) {
            const grad = ctx.createRadialGradient(x, y, 0, x, y, glow);

            grad.addColorStop(0, "#ff00cc");
            grad.addColorStop(1, "rgba(255,0,192,0)");

            ctx.fillStyle = grad;
            ctx.fillRect(x + ox * glow, y + oy * glow, glow, glow);
          }

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          ctx.rect(drawX, -w / 2, len, w);
          ctx.stroke();
        } else {
          ctx.globalAlpha =
            stateBitterImplosionBreakerBeams.t < 0.25 &&
            stateBitterImplosionBreakerBeams.cycle == 0
              ? stateBitterImplosionBreakerBeams.t * 3
              : 0.75;

          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0)");
          grad.addColorStop(0.45, "#ff00cc");
          grad.addColorStop(0.55, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(0, -w / 2, len, w);
        }
      }

      ctx.restore();
    }

    for (const b of stateBitterImplosionBreakerBeams.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }

    for (const c of stateBitterImplosionBreakerBeams.circles)
      drawImplosionCircleBack(ctx, c);
    for (const d of stateBitterImplosionBreakerBeams.daggers) {
      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }
  }
  function drawBitterImplosionBreakerBeamsFront(ctx) {
    for (const b of stateBitterImplosionBreakerBeams.spokes) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);

      const isLethal = b.t >= 2;

      for (let i = 0; i < b.count; i++) {
        ctx.rotate((Math.PI * 2) / b.count);

        const len = 1000;
        const w = isLethal ? 25 : 50;

        if (isLethal) {
          ctx.globalAlpha = b.t >= 4.75 ? (5 - b.t) * 4 : 1;
          const drawX = 0;

          ctx.fillStyle = "black";
          ctx.fillRect(drawX, -w / 2, len, w);
        }
      }

      ctx.restore();
    }

    for (const b of stateBitterImplosionBreakerBeams.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }

    for (const c of stateBitterImplosionBreakerBeams.circles)
      drawImplosionCircleFront(ctx, c);
    for (const d of stateBitterImplosionBreakerBeams.daggers) {
      const spinDuration = 1.5;
      const moveDuration = 0.5;

      const indicatorAlpha =
        d.t >= spinDuration ? (d.t - spinDuration) / moveDuration : 0;

      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (indicatorAlpha > 0) {
        ctx.save();

        ctx.globalAlpha = indicatorAlpha;

        const len = 20000;
        const w = 1;
        const glow = 100;

        const drawX = 0;

        ctx.strokeStyle = "#ff00cccc";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.rect(drawX, -w / 2, len, w);
        ctx.stroke();

        ctx.restore();
      }

      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeCanvas, -1100, -1100);
      ctx.restore();
    }
  }

  const stateCease = {
    beams: [],
    timer: 0,
    rapidTimer: 0,
    soundRapidTimer: 0,
    circle: {
      t: 0,
      active: false,
      x: 0,
      y: 0,
    },
    positions: [],
  };
  function enterCease() {
    enterOrbit(() => {
      stateCease.beams = [];
      stateCease.timer = 0;
      stateCease.rapidTimer = 0;
      stateCease.soundRapidTimer = 0;
      stateCease.circle = {
        t: 0,
        active: true,
        x: mouse.x,
        y: mouse.y,
      };
      stateCease.positions = [];
      stateCease.change = false;
    });

    if (truePattern == false) showText("CEASE.");
  }
  function updateCease(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    stateCease.timer += dt;
    stateCease.rapidTimer += dt;
    stateCease.soundRapidTimer += dt;

    if (stateCease.timer <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Cease/Cease_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    const interval = 0.5 / (hardMode ? 50 : casualMode ? 30 : 40);
    while (
      stateCease.rapidTimer >= interval &&
      stateCease.beams.length < (hardMode ? 50 : casualMode ? 30 : 40) &&
      stateCease.timer <= 1
    ) {
      stateCease.rapidTimer -= interval;

      let x, y;
      const minDist = 500;

      do {
        x = mx + (Math.random() - 0.5) * 5000;
        y = my + (Math.random() - 0.5) * 5000;
      } while (
        stateCease.positions.some((p) => {
          const dx = x - p.x;
          const dy = y - p.y;
          return dx * dx + dy * dy < minDist * minDist;
        })
      );

      stateCease.positions.push({ x, y });

      stateCease.beams.push(
        spawnBeam(x, y, Math.random() * Math.PI * 2, 2 - stateCease.timer),
      );
    }
    while (stateCease.soundRapidTimer >= 0.1 && stateCease.timer < 0.6) {
      stateCease.soundRapidTimer -= 0.1;
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Cease/Cease_Beam.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        true,
      );
    }

    if (stateCease.circle.active) {
      const c = stateCease.circle;

      c.t += dt;
      if (c.t >= 1.25 && !c.change) {
        c.change = true;
        changeEnemy(Celestial_FinalSwing);
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = 600 * eased;
      } else if (c.t < 2) {
        c.r = 600;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Cease/Cease_Impact.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
        c.r -= dt * 800;
        if (c.r <= 0) {
          c.active = false;
        }
      }

      if (c.t >= 2) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const distSq = dx * dx + dy * dy;

        if (distSq <= c.r * c.r && c.t < 2.1) {
          checkDeath("Celestial");
        }
      }
    }

    let needsCompact = false;
    for (const b of stateCease.beams) {
      let a = b.angle;
      if (b.t < b.armTime) {
        const dxToMouse = mx - b.x;
        const dyToMouse = my - b.y;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        b.x += dxToMouse * followAmount;
        b.y += dyToMouse * followAmount;
      }

      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      b.renderAngle = a;
      b.cos = Math.cos(-a);
      b.sin = Math.sin(-a);

      b.t += dt;

      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (b.t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        b.width -= dt * 200;
        if (b.width <= 0) {
          b.active = false;
          needsCompact = true;
        }
      }

      const dx = mouse.x - b.x;
      const dy = mouse.y - b.y;

      b.rx = dx * b.cos - dy * b.sin;
      b.ry = dx * b.sin + dy * b.cos;

      const rx = b.rx;
      const ry = b.ry;

      const halfLen = 2000;
      const halfW = b.width / 2;

      if (
        b.active &&
        b.t >= b.armTime &&
        b.t < b.armTime + 0.1 &&
        Math.abs(rx) < halfLen &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }
    }
    if (needsCompact) compact(stateCease.beams);
  }
  function drawCease(ctx) {
    for (const b of stateCease.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.renderAngle);

      const alpha = b.t < b.armTime ? 0.5 : 1;

      ctx.globalAlpha = alpha;
      if (b.t < b.armTime) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }
      ctx.lineWidth = 1;

      const dx = mouse.x - b.x;
      const dy = mouse.y - b.y;

      const x = b.rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (b.t >= b.armTime) {
        const glow = 100;
        const drawX = x;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(drawX, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(drawX, b.width / 2, len, glow);
      }
      ctx.strokeRect(x, -b.width / 2, len, b.width);

      ctx.strokeStyle = "transparent";

      ctx.restore();
    }
    if (stateCease.circle.active) {
      const c = stateCease.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (Number.isFinite(c.r)) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
  }
  function drawCeaseFront(ctx) {
    if (stateCease.circle.active) {
      const c = stateCease.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    for (const b of stateCease.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.renderAngle);

      const alpha = b.t < b.armTime ? 0.5 : 1;

      ctx.globalAlpha = alpha;
      if (b.t < b.armTime) {
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.fillStyle = "black";
      }

      const dx = mouse.x - b.x;
      const dy = mouse.y - b.y;

      const x = b.rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width / 2, len, b.width);

      ctx.restore();
    }
  }

  const stateCeaseBreaker = {
    beams: [],
    timer: 0,
    rapidTimer: 0,
    soundRapidTimer: 0,
    circle: {
      t: 0,
      active: false,
      x: 0,
      y: 0,
    },
    positions: [],

    daggers: [],
  };
  function enterCeaseBreaker() {
    enterOrbit(() => {
      stateCeaseBreaker.beams = [];
      stateCeaseBreaker.timer = 0;
      stateCeaseBreaker.rapidTimer = 0;
      stateCeaseBreaker.soundRapidTimer = 0;
      stateCeaseBreaker.circle = {
        t: 0,
        active: true,
        x: mouse.x,
        y: mouse.y,
      };
      stateCeaseBreaker.positions = [];
      stateCeaseBreaker.change = false;

      const dir = Math.random() < 0.5 ? 1 : -1;
      stateCeaseBreaker.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        stateCeaseBreaker.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }
    });
  }
  function updateCeaseBreaker(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    stateCeaseBreaker.timer += dt;
    stateCeaseBreaker.rapidTimer += dt;
    stateCeaseBreaker.soundRapidTimer += dt;

    if (stateCeaseBreaker.timer <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Cease/Cease_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    const interval = 0.5 / (hardMode ? 50 : casualMode ? 30 : 40);
    while (
      stateCeaseBreaker.rapidTimer >= interval &&
      stateCeaseBreaker.beams.length < (hardMode ? 50 : casualMode ? 30 : 40) &&
      stateCeaseBreaker.timer <= 1
    ) {
      stateCeaseBreaker.rapidTimer -= interval;

      let x, y;
      const minDist = 500;

      do {
        x = mx + (Math.random() - 0.5) * 5000;
        y = my + (Math.random() - 0.5) * 5000;
      } while (
        stateCeaseBreaker.positions.some((p) => {
          const dx = x - p.x;
          const dy = y - p.y;
          return dx * dx + dy * dy < minDist * minDist;
        })
      );

      stateCeaseBreaker.positions.push({ x, y });

      stateCeaseBreaker.beams.push(
        spawnBeam(
          x,
          y,
          Math.random() * Math.PI * 2,
          2 - stateCeaseBreaker.timer,
        ),
      );
    }
    while (
      stateCeaseBreaker.soundRapidTimer >= 0.1 &&
      stateCeaseBreaker.timer < 0.6
    ) {
      stateCeaseBreaker.soundRapidTimer -= 0.1;
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Cease/Cease_Beam.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        true,
      );
    }

    if (stateCeaseBreaker.circle.active) {
      const c = stateCeaseBreaker.circle;

      c.t += dt;
      if (c.t >= 1.25 && !c.change) {
        c.change = true;
        changeEnemy(Celestial_FinalSwing);
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = 600 * eased;
      } else if (c.t < 2) {
        c.r = 600;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Cease/Cease_Impact.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
        c.r -= dt * 800;
        if (c.r <= 0) {
          c.active = false;
        }
      }

      if (c.t >= 2) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const distSq = dx * dx + dy * dy;

        if (distSq <= c.r * c.r && c.t < 2.1) {
          checkDeath("Celestial");
        }
      }
    }

    let needsCompact = false;
    for (const b of stateCeaseBreaker.beams) {
      let a = b.angle;
      if (b.t < b.armTime) {
        const dxToMouse = mx - b.x;
        const dyToMouse = my - b.y;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        b.x += dxToMouse * followAmount;
        b.y += dyToMouse * followAmount;
      }

      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      b.renderAngle = a;
      b.cos = Math.cos(-a);
      b.sin = Math.sin(-a);

      b.t += dt;

      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (b.t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        b.width -= dt * 200;
        if (b.width <= 0) {
          b.active = false;
          needsCompact = true;
        }
      }

      const dx = mouse.x - b.x;
      const dy = mouse.y - b.y;

      b.rx = dx * b.cos - dy * b.sin;
      b.ry = dx * b.sin + dy * b.cos;

      const rx = b.rx;
      const ry = b.ry;

      const halfLen = 2000;
      const halfW = b.width / 2;

      if (
        b.active &&
        b.t >= b.armTime &&
        b.t < b.armTime + 0.1 &&
        Math.abs(rx) < halfLen &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }
    }
    if (needsCompact) compact(stateCeaseBreaker.beams);

    for (const d of stateCeaseBreaker.daggers) {
      d.t += dt;

      const spinDuration = 1.5;
      const moveDuration = 0.5;

      if (stateCeaseBreaker.daggers.indexOf(d) === 0) {
        if (d.t >= 0.5 && d.t <= 0.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Spawn.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 1.5 && d.t <= 1.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Aim.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 2.5 && d.t <= 2.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Fire.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
      }

      if (d.t <= spinDuration) {
        const p = d.t / spinDuration;
        d.angle = d.startAngle + (d.targetAngle - d.startAngle) * p;

        d.cx = mx;
        d.cy = my;
        d.radius = 200;

        d.worldX = d.cx + Math.cos(d.angle) * d.radius;
        d.worldY = d.cy + Math.sin(d.angle) * d.radius;
      } else {
        if (!d.transitionInit) {
          d.transitionInit = true;

          const dirX = stateCeaseBreaker.lastDirX ?? 0;
          const dirY = stateCeaseBreaker.lastDirY ?? -1;

          const backDist = 150;
          d.targetCX = mx - dirX * backDist;
          d.targetCY = my - dirY * backDist;

          const spread = (10 * Math.PI) / 180;
          const index = stateCeaseBreaker.daggers.indexOf(d);
          d.offset = (index - (hardMode && phase == 4 ? 2 : 1.5)) * spread;

          d.startCX = d.worldX;
          d.startCY = d.worldY;
          d.startAngle = d.angle;
        }

        const p = Math.min((d.t - spinDuration) / moveDuration, 1);

        const ease = 1 - (1 - p) * (1 - p);

        d.cx = d.startCX + (d.targetCX - d.startCX) * ease;
        d.cy = d.startCY + (d.targetCY - d.startCY) * ease;

        if (d.t < 2.5) {
          d.angle = Math.atan2(my - d.cy, mx - d.cx) + d.offset;
        }

        d.radius = 0;

        const slashStart = 2.5 + d.delay;

        if (d.t >= slashStart && !d.slashing) {
          d.slashing = true;
          d.slashT = 0;
          d.slashInit = false;
        }

        if (d.slashing) {
          d.slashT += dt;

          const slashDuration = 1;
          const p = Math.min(d.slashT / slashDuration, 1);

          const slashDist = 1000;

          if (!d.slashInit) {
            d.slashInit = true;
            shakeScreen();

            d.slashStartX = d.cx;
            d.slashStartY = d.cy;

            d.slashAngle = d.angle;
          }

          d.cx = d.slashStartX + Math.cos(d.slashAngle) * slashDist * p;

          d.cy = d.slashStartY + Math.sin(d.slashAngle) * slashDist * p;

          const dx = mx - d.cx;
          const dy = my - d.cy;

          const cos = Math.cos(-d.angle);
          const sin = Math.sin(-d.angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 140;
          const w = 60;

          if (rx > -40 && rx < len && Math.abs(ry) < w / 2 && d.slashT < 1) {
            checkDeath("Celestial");
          }
        }
      }
    }
  }
  function drawCeaseBreaker(ctx) {
    for (const b of stateCeaseBreaker.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.renderAngle);

      const alpha = b.t < b.armTime ? 0.5 : 1;

      ctx.globalAlpha = alpha;
      if (b.t < b.armTime) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }
      ctx.lineWidth = 1;

      const dx = mouse.x - b.x;
      const dy = mouse.y - b.y;

      const x = b.rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (b.t >= b.armTime) {
        const glow = 100;
        const drawX = x;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(drawX, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(drawX, b.width / 2, len, glow);
      }
      ctx.strokeRect(x, -b.width / 2, len, b.width);

      ctx.strokeStyle = "transparent";

      ctx.restore();
    }
    if (stateCeaseBreaker.circle.active) {
      const c = stateCeaseBreaker.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (Number.isFinite(c.r)) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }

    for (const d of stateCeaseBreaker.daggers) {
      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }
  }
  function drawCeaseBreakerFront(ctx) {
    if (stateCeaseBreaker.circle.active) {
      const c = stateCeaseBreaker.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    for (const b of stateCeaseBreaker.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.renderAngle);

      const alpha = b.t < b.armTime ? 0.5 : 1;

      ctx.globalAlpha = alpha;
      if (b.t < b.armTime) {
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.fillStyle = "black";
      }

      const dx = mouse.x - b.x;
      const dy = mouse.y - b.y;

      const x = b.rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width / 2, len, b.width);

      ctx.restore();
    }

    for (const d of stateCeaseBreaker.daggers) {
      const spinDuration = 1.5;
      const moveDuration = 0.5;

      const indicatorAlpha =
        d.t >= spinDuration ? (d.t - spinDuration) / moveDuration : 0;

      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (indicatorAlpha > 0) {
        ctx.save();

        ctx.globalAlpha = indicatorAlpha;

        const len = 20000;
        const w = 1;
        const glow = 100;

        const drawX = 0;

        ctx.strokeStyle = "#ff00cccc";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.rect(drawX, -w / 2, len, w);
        ctx.stroke();

        ctx.restore();
      }

      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeCanvas, -1100, -1100);
      ctx.restore();
    }
  }

  const stateDeathInBloom = {
    t: 0,
    cx: 0,
    cy: 0,
    ex: 0,
    ey: 0,
    prevMx: 0,
    prevMy: 0,
    len: 20000,
    w: 625,
    active: false,
    particles: [],
    pTimer: 0,
  };
  function enterDeathInBloom() {
    const s = stateDeathInBloom;
    const cx = WORLD_WIDTH / 2;
    const cy = WORLD_HEIGHT / 2;
    const ang = Math.atan2(cy - mouse.y, cx - mouse.x);
    s.cx = mouse.x + Math.cos(ang) * 2000;
    s.cy = mouse.y + Math.sin(ang) * 2000;
    enterFixed(s.cx, s.cy, true, () => {
      s.t = 0;
      s.active = true;
      s.w = 625;
      s.angle = 0;
      s.prevAngle = 0;
      s.ex = mouse.x;
      s.ey = mouse.y;
      s.particles = [];
      s.pTimer = 0;
    });
    setGiftMultiplier(0.5);

    if (truePattern == false) showText("DEATH IN BLOOM.");
  }
  function updateDeathInBloom(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateDeathInBloom;

    s.t += dt;
    s.pTimer += dt;

    const follow = 1 - Math.exp(-(hardMode ? 1 : 0.8) * dt);

    s.ex += (mx - s.ex) * follow;
    s.ey += (my - s.ey) * follow;

    const dx = s.ex - s.cx;
    const dy = s.ey - s.cy;

    s.angle += Math.atan2(dy, dx) - s.angle;
    const angleDelta = s.angle - s.prevAngle;
    s.prevAngle = s.angle;

    const mvx = mx - s.prevMx;
    const mvy = my - s.prevMy;
    s.prevMx = mx;
    s.prevMy = my;
    const bx = Math.cos(s.angle);
    const by = Math.sin(s.angle);
    const dir = mvx * bx + mvy * by;

    if (s.t < 22 && s.pTimer >= 0.02) {
      setGiftMultiplier(0.5);
      s.pTimer = 0;

      const spawnCount = 200;

      const nx = Math.cos(s.angle + Math.PI / 2);
      const ny = Math.sin(s.angle + Math.PI / 2);

      for (let i = 0; i < spawnCount; i++) {
        const angle = s.angle;
        const len = s.len;

        const t = Math.random();
        const along = t * len + 125;

        const forward = dir >= 0 ? 1 : -1;
        const edgeSide = Math.random() < 0.5 ? -1 : 1;
        const trailingOffset = (s.w / 2) * forward * edgeSide;
        const leadingOffset = (s.w / 1.5) * forward * edgeSide;
        const isLeading = Math.random() < 0.35;
        const spread = isLeading ? leadingOffset : trailingOffset;

        const px = s.cx + bx * along + nx * spread;
        const py = s.cy + by * along + ny * spread;

        if (s.t >= 5) {
          s.particles.push({
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * (s.t > 5 ? 1000 : 100),
            vy: (Math.random() - 0.5) * (s.t > 5 ? 1000 : 100),
            r: Math.random() * 40,
            t: 0,
            life: 0.25 + Math.random() * 0.25,
            active: true,
          });
        }

        if (s.t < 5 && Math.random() < 0.05) {
          const innerSpread = (Math.random() - 0.5) * s.w * 0.8;

          const px2 = s.cx + bx * along + nx * innerSpread;
          const py2 = s.cy + by * along + ny * innerSpread;

          const speed = 200 * (0.5 + Math.random() * 0.5);
          s.particles.push({
            x: px2,
            y: py2,
            vx: bx * speed,
            vy: by * speed,
            r: Math.random() * 40 + 40,
            t: 0,
            life: 0.5 + Math.random() * 0.5,
            active: true,
            ellipse: true,
          });
        }
      }
    }

    const cos = Math.cos(-s.angle);
    const sin = Math.sin(-s.angle);

    if (s.t >= 5) {
      if (s.t <= 22) shakeScreen();
      const mmx = mx - s.cx;
      const mmy = my - s.cy;

      const rx = mmx * cos - mmy * sin;
      const ry = mmx * sin + mmy * cos;

      if (rx > 0 && rx < s.len && Math.abs(ry) < s.w / 2 && s.active) {
        checkDeath("Celestial");
      }
    }

    let needsCompact = false;
    for (const p of s.particles) {
      p.t += dt;

      if (p.ellipse) {
        const c = Math.cos(angleDelta);
        const sA = Math.sin(angleDelta);

        const rx = p.x - s.cx;
        const ry = p.y - s.cy;

        p.x = s.cx + rx * c - ry * sA;
        p.y = s.cy + rx * sA + ry * c;

        const rvx = p.vx;
        const rvy = p.vy;

        p.vx = rvx * c - rvy * sA;
        p.vy = rvx * sA + rvy * c;

        const accel = 200 * dt;
        p.vx += Math.cos(s.angle) * accel;
        p.vy += Math.sin(s.angle) * accel;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 5;

      if (p.t > p.life) {
        p.active = false;
        needsCompact = true;
      }

      const dx = p.x - s.cx;
      const dy = p.y - s.cy;

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfLen = s.len;
      const halfW = s.w / 2 + 100;

      if (Math.abs(rx) > halfLen || Math.abs(ry) > halfW) {
        p.active = false;
        needsCompact = true;
      }
    }
    if (needsCompact) compact(s.particles);

    if (s.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/DeathInBloom/Death_in_Bloom_Charge.ogg`,
        1.1,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 5 && s.t <= 5 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/DeathInBloom/Death_in_Bloom_Firing.ogg`,
        0.706,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    if (s.t >= 5 && s.t < 22) {
      s.w = Math.random() * 50 + 575;
    }
    if (s.t >= 22) {
      s.w -= dt * 1000;
      if (s.w <= 0 && s.active) {
        s.w = 0;
        setGiftMultiplier(1);
        s.active = false;
      }
    }
  }
  function drawDeathInBloom(ctx) {
    const s = stateDeathInBloom;

    if (s.active) {
      if (!uldm) {
        for (const p of s.particles) {
          ctx.save();

          ctx.globalAlpha = (s.t > 5 ? 1 : 0.2) * (s.t < 0.25 ? s.t * 4 : 1);

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          if (!p.ellipse) {
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

            ctx.strokeStyle = "#ff00cc";
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          ctx.restore();
        }
      }

      ctx.save();

      const forwardOffset = 125;
      const ox = s.cx + Math.cos(s.angle) * forwardOffset;
      const oy = s.cy + Math.sin(s.angle) * forwardOffset;
      ctx.translate(ox, oy);
      ctx.rotate(s.angle);

      const dx = mouse.x - s.cx;
      const dy = mouse.y - s.cy;

      const cos = Math.cos(-s.angle);
      const sin = Math.sin(-s.angle);

      const rx = dx * cos - dy * sin;
      const x = rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;
      const randLineWidth = 0;

      const isLethal = s.t >= 5;

      ctx.save();
      if (isLethal) {
        const alpha = s.t < 0.25 ? s.t * 4 : 1;

        const glowLen = 1500;
        const glowWidth = s.w * 1.1;

        ctx.scale(1, glowWidth / glowLen);

        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, glowLen);
        grad.addColorStop(0, "#ff00cc");
        grad.addColorStop(0.5, "#ff00cc");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.globalAlpha = (Math.random() * 0.25 + 0.75) * alpha;
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.arc(0, 0, glowLen, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(-randLineWidth / 2, -s.w / 2 - randLineWidth / 2);
      ctx.lineTo(-randLineWidth / 2, s.w / 2 + randLineWidth / 2);
      ctx.lineTo(-forwardOffset - randLineWidth / 2, 0);
      ctx.closePath();

      if (isLethal) {
        ctx.fillStyle = "#ff00cc";
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      }

      ctx.restore();

      if (!isLethal) {
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.rect(Math.max(x, 0), -s.w / 2, len, s.w);
        ctx.stroke();

        ctx.fillStyle = "black";
      }

      const edgeOffset = s.w / 2;
      const glowSize = 400;

      ctx.save();
      ctx.globalAlpha =
        (isLethal ? Math.random() * 0.25 + 0.75 : 0.05) *
        (s.t < 0.25 ? s.t * 4 : 1);

      let grad = ctx.createLinearGradient(
        0,
        -edgeOffset - glowSize,
        0,
        -edgeOffset,
      );
      grad.addColorStop(0, "rgba(255,0,192,0)");
      grad.addColorStop(1, "#ff00cc");

      ctx.fillStyle = grad;
      ctx.fillRect(Math.max(x, 0), -edgeOffset - glowSize, len, glowSize);

      let grad2 = ctx.createLinearGradient(
        0,
        edgeOffset,
        0,
        edgeOffset + glowSize,
      );
      grad2.addColorStop(0, "#ff00cc");
      grad2.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = grad2;
      ctx.fillRect(Math.max(x, 0), edgeOffset, len, glowSize);

      ctx.restore();

      ctx.restore();
    }
  }
  function drawDeathInBloomFront(ctx) {
    const s = stateDeathInBloom;

    if (s.active) {
      ctx.save();

      const forwardOffset = 125;
      const ox = s.cx + Math.cos(s.angle) * forwardOffset;
      const oy = s.cy + Math.sin(s.angle) * forwardOffset;
      ctx.translate(ox, oy);
      ctx.rotate(s.angle);

      const dx = mouse.x - s.cx;
      const dy = mouse.y - s.cy;

      const cos = Math.cos(-s.angle);
      const sin = Math.sin(-s.angle);

      const rx = dx * cos - dy * sin;
      const x = rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      const isLethal = s.t >= 5;

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(0.25, -s.w / 2);
      ctx.lineTo(0.25, s.w / 2);
      ctx.lineTo(-forwardOffset, 0);
      ctx.closePath();

      if (isLethal) {
        ctx.fillStyle = "black";
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      } else {
        ctx.fillStyle = "#ff00cc";
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      }

      ctx.restore();

      if (!isLethal) {
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "black";
      }

      const edgeOffset = s.w / 2;
      const glowSize = 400;

      ctx.save();
      ctx.globalAlpha = (isLethal ? 0.25 : 0) * (s.t < 0.25 ? s.t * 4 : 1);
      ctx.fillStyle = "#ff00cc";
      const w = s.w * (Math.random() + 1);
      ctx.fillRect(Math.max(x, 0), -w / 2, len, w);
      ctx.restore();
      ctx.fillRect(Math.max(x, 0), -s.w / 2, len, s.w);

      ctx.restore();
      if (!uldm) {
        for (const p of s.particles) {
          ctx.save();

          ctx.globalAlpha = (s.t > 5 ? 1 : 0.2) * (s.t < 0.25 ? s.t * 4 : 1);
          ctx.fillStyle = "black";

          // if (s.t < 5 && p.ellipse) {
          //   ctx.save();
          //   ctx.globalAlpha = s.t < 0.25 ? s.t * 4 : 1;
          //   const angle = s.angle;
          //   const long = p.r * 0.5;
          //   const short = p.r * 0.1;

          //   ctx.ellipse(p.x, p.y, long, short, angle, 0, Math.PI * 2);

          //   ctx.strokeStyle = "#ff00cc";
          //   ctx.lineWidth = 1;
          //   ctx.stroke();

          //   ctx.fillStyle = "black";
          //   ctx.fill();
          //   ctx.restore();
          // } else {
          //   ctx.beginPath();
          //   ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          //   ctx.fill();
          // }
          if (s.t < 5 && p.ellipse) {
            ctx.save();
            ctx.globalAlpha = 0.5 * (s.t < 0.25 ? s.t * 4 : 1);
            const angle = s.angle;
            const long = p.r * 0.5;
            const short = p.r * 0.1;

            ctx.beginPath();
            ctx.ellipse(p.x, p.y, long, short, angle, 0, Math.PI * 2);

            ctx.strokeStyle = "#ff00cc";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = "black";
            ctx.fill();
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      ctx.restore();
    }
  }

  const stateDeathInBloom3Stars = {
    t: 0,
    cx: 0,
    cy: 0,
    ex: 0,
    ey: 0,
    prevMx: 0,
    prevMy: 0,
    len: 20000,
    w: 625,
    active: false,
    particles: [],
    pTimer: 0,

    circle: {
      t: 0,
      active: false,
      x: 0,
      y: 0,
    },
    extraStars: [],
    extraT: 0,
    extraSpawned: 0,
    lastAng: Math.random() * Math.PI * 2,
  };
  function enterDeathInBloom3Stars() {
    const s = stateDeathInBloom3Stars;
    const cx = WORLD_WIDTH / 2;
    const cy = WORLD_HEIGHT / 2;
    const ang = Math.atan2(cy - mouse.y, cx - mouse.x);
    s.cx = mouse.x + Math.cos(ang) * 2000;
    s.cy = mouse.y + Math.sin(ang) * 2000;
    enterFixed(s.cx, s.cy, true, () => {
      s.t = 0;
      s.active = true;
      s.w = 625;
      s.angle = 0;
      s.prevAngle = 0;
      s.ex = mouse.x;
      s.ey = mouse.y;
      s.particles = [];
      s.pTimer = 0;

      s.circle = {
        t: 0,
        active: true,
        x: mouse.x,
        y: mouse.y,
      };
      s.extraStars = [];
      s.extraT = 0;
      s.extraSpawned = 0;
    });
    setGiftMultiplier(0.5);
  }
  function updateDeathInBloom3Stars(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateDeathInBloom3Stars;

    s.t += dt;
    s.pTimer += dt;

    const follow = 1 - Math.exp(-(hardMode ? 1 : 0.8) * dt);

    s.ex += (mx - s.ex) * follow;
    s.ey += (my - s.ey) * follow;

    const dx = s.ex - s.cx;
    const dy = s.ey - s.cy;

    s.angle += Math.atan2(dy, dx) - s.angle;
    const angleDelta = s.angle - s.prevAngle;
    s.prevAngle = s.angle;

    const mvx = mx - s.prevMx;
    const mvy = my - s.prevMy;
    s.prevMx = mx;
    s.prevMy = my;
    const bx = Math.cos(s.angle);
    const by = Math.sin(s.angle);
    const dir = mvx * bx + mvy * by;

    if (s.t < 22 && s.pTimer >= 0.02) {
      setGiftMultiplier(0.5);
      s.pTimer = 0;

      const spawnCount = 200;

      const nx = Math.cos(s.angle + Math.PI / 2);
      const ny = Math.sin(s.angle + Math.PI / 2);

      for (let i = 0; i < spawnCount; i++) {
        const angle = s.angle;
        const len = s.len;

        const t = Math.random();
        const along = t * len + 125;

        const forward = dir >= 0 ? 1 : -1;
        const edgeSide = Math.random() < 0.5 ? -1 : 1;
        const trailingOffset = (s.w / 2) * forward * edgeSide;
        const leadingOffset = (s.w / 1.5) * forward * edgeSide;
        const isLeading = Math.random() < 0.35;
        const spread = isLeading ? leadingOffset : trailingOffset;

        const px = s.cx + bx * along + nx * spread;
        const py = s.cy + by * along + ny * spread;

        if (s.t >= 5) {
          s.particles.push({
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * (s.t > 5 ? 1000 : 100),
            vy: (Math.random() - 0.5) * (s.t > 5 ? 1000 : 100),
            r: Math.random() * 40,
            t: 0,
            life: 0.25 + Math.random() * 0.25,
            active: true,
          });
        }

        if (s.t < 5 && Math.random() < 0.05) {
          const innerSpread = (Math.random() - 0.5) * s.w * 0.8;

          const px2 = s.cx + bx * along + nx * innerSpread;
          const py2 = s.cy + by * along + ny * innerSpread;

          const speed = 200 * (0.5 + Math.random() * 0.5);
          s.particles.push({
            x: px2,
            y: py2,
            vx: bx * speed,
            vy: by * speed,
            r: Math.random() * 40 + 40,
            t: 0,
            life: 0.5 + Math.random() * 0.5,
            active: true,
            ellipse: true,
          });
        }
      }
    }

    const cos = Math.cos(-s.angle);
    const sin = Math.sin(-s.angle);

    if (s.t >= 5) {
      if (s.t <= 22) shakeScreen();
      const mmx = mx - s.cx;
      const mmy = my - s.cy;

      const rx = mmx * cos - mmy * sin;
      const ry = mmx * sin + mmy * cos;

      if (rx > 0 && rx < s.len && Math.abs(ry) < s.w / 2 && s.active) {
        checkDeath("Celestial");
      }
    }

    let needsCompact = false;
    for (const p of s.particles) {
      p.t += dt;

      if (p.ellipse) {
        const c = Math.cos(angleDelta);
        const sA = Math.sin(angleDelta);

        const rx = p.x - s.cx;
        const ry = p.y - s.cy;

        p.x = s.cx + rx * c - ry * sA;
        p.y = s.cy + rx * sA + ry * c;

        const rvx = p.vx;
        const rvy = p.vy;

        p.vx = rvx * c - rvy * sA;
        p.vy = rvx * sA + rvy * c;

        const accel = 200 * dt;
        p.vx += Math.cos(s.angle) * accel;
        p.vy += Math.sin(s.angle) * accel;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 5;

      if (p.t > p.life) {
        p.active = false;
        needsCompact = true;
      }

      const dx = p.x - s.cx;
      const dy = p.y - s.cy;

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfLen = s.len;
      const halfW = s.w / 2 + 100;

      if (Math.abs(rx) > halfLen || Math.abs(ry) > halfW) {
        p.active = false;
        needsCompact = true;
      }
    }
    if (needsCompact) compact(s.particles);

    if (s.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/DeathInBloom/Death_in_Bloom_Charge.ogg`,
        1.1,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 5 && s.t <= 5 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/DeathInBloom/Death_in_Bloom_Firing.ogg`,
        0.706,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    if (s.t >= 5 && s.t < 22) {
      s.w = Math.random() * 50 + 575;
    }
    if (s.t >= 22) {
      s.w -= dt * 1000;
      if (s.w <= 0 && s.active) {
        s.w = 0;
        setGiftMultiplier(1);
        s.active = false;
      }
    }

    s.extraT += dt;

    if (s.circle.active) {
      const c = s.circle;
      c.t += dt;
      if (c.t < 11) {
        c.r = (600 / 11) * c.t;
      } else {
        c.r -= dt * 800;
        if (c.r <= 0) {
          c.active = false;
        }
      }
      if (c.t >= 11) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const distSq = dx * dx + dy * dy;
        if (distSq <= c.r * c.r && c.t < 11.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (s.extraSpawned < 3 && s.extraT >= s.extraSpawned * 2.333) {
      s.extraStars.push({
        x: mouse.x,
        y: mouse.y,
        t: 0,
        locked: false,
        angle: s.lastAng,
        count: hardMode && phase == 4 ? 8 : casualMode ? 4 : 6,
      });
      playSound(
        `./ASSET/Sound/Enemies/Celestial/3Stars/Memory_Slash_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      s.lastAng += Math.random() * 0.2 + 0.2;
      s.extraSpawned++;
    } else if (
      s.extraSpawned == 3 &&
      s.extraT >= 10.5 &&
      s.extraT <= 10.5 + dt
    ) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/3Stars/Memory_Slash_Impact.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    for (const star of s.extraStars) {
      star.t += dt;

      if (!star.locked) {
        star.x = mouse.x;
        star.y = mouse.y;

        const duration = 2.333;
        const p = Math.min(star.t / duration, 1);
        const ease = 1 - (1 - p) * (1 - p);
        if (star.startAngle === undefined) {
          star.startAngle = star.angle;
          star.targetAngle =
            star.startAngle + Math.PI * 2 * (Math.random() < 0.5 ? 1 : -1);
        }
        star.angle =
          star.startAngle + (star.targetAngle - star.startAngle) * ease;

        if (star.t >= 2.333) {
          star.locked = true;
        }
      }

      if (s.extraT >= 11) {
        if (!star.fireT) shakeScreen();
        star.fireT = (star.fireT || 0) + dt;
      }

      if (star.fireT && star.fireT <= 0.1) {
        const dx = mouse.x - star.x;
        const dy = mouse.y - star.y;

        for (let i = 0; i < star.count; i++) {
          const ang = star.angle + (i * Math.PI * 2) / star.count;

          const cos = Math.cos(-ang);
          const sin = Math.sin(-ang);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 20000;
          const w = 25;

          if (rx > 0 && rx < len && Math.abs(ry) < w / 2) {
            checkDeath("Celestial");
            break;
          }
        }
      }
    }
  }
  function drawDeathInBloom3Stars(ctx) {
    const s = stateDeathInBloom3Stars;

    if (s.active) {
      if (!uldm) {
        for (const p of s.particles) {
          ctx.save();

          ctx.globalAlpha = (s.t > 5 ? 1 : 0.2) * (s.t < 0.25 ? s.t * 4 : 1);

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          if (!p.ellipse) {
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

            ctx.strokeStyle = "#ff00cc";
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          ctx.restore();
        }
      }

      ctx.save();

      const forwardOffset = 125;
      const ox = s.cx + Math.cos(s.angle) * forwardOffset;
      const oy = s.cy + Math.sin(s.angle) * forwardOffset;
      ctx.translate(ox, oy);
      ctx.rotate(s.angle);

      const dx = mouse.x - s.cx;
      const dy = mouse.y - s.cy;

      const cos = Math.cos(-s.angle);
      const sin = Math.sin(-s.angle);

      const rx = dx * cos - dy * sin;
      const x = rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;
      const randLineWidth = 0;

      const isLethal = s.t >= 5;

      ctx.save();
      if (isLethal) {
        const alpha = s.t < 0.25 ? s.t * 4 : 1;

        const glowLen = 1500;
        const glowWidth = s.w * 1.1;

        ctx.scale(1, glowWidth / glowLen);

        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, glowLen);
        grad.addColorStop(0, "#ff00cc");
        grad.addColorStop(0.5, "#ff00cc");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.globalAlpha = (Math.random() * 0.25 + 0.75) * alpha;
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.arc(0, 0, glowLen, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(-randLineWidth / 2, -s.w / 2 - randLineWidth / 2);
      ctx.lineTo(-randLineWidth / 2, s.w / 2 + randLineWidth / 2);
      ctx.lineTo(-forwardOffset - randLineWidth / 2, 0);
      ctx.closePath();

      if (isLethal) {
        ctx.fillStyle = "#ff00cc";
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      }

      ctx.restore();

      if (!isLethal) {
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.rect(Math.max(x, 0), -s.w / 2, len, s.w);
        ctx.stroke();

        ctx.fillStyle = "black";
      }

      const edgeOffset = s.w / 2;
      const glowSize = 400;

      ctx.save();
      ctx.globalAlpha =
        (isLethal ? Math.random() * 0.25 + 0.75 : 0.05) *
        (s.t < 0.25 ? s.t * 4 : 1);

      let grad = ctx.createLinearGradient(
        0,
        -edgeOffset - glowSize,
        0,
        -edgeOffset,
      );
      grad.addColorStop(0, "rgba(255,0,192,0)");
      grad.addColorStop(1, "#ff00cc");

      ctx.fillStyle = grad;
      ctx.fillRect(Math.max(x, 0), -edgeOffset - glowSize, len, glowSize);

      let grad2 = ctx.createLinearGradient(
        0,
        edgeOffset,
        0,
        edgeOffset + glowSize,
      );
      grad2.addColorStop(0, "#ff00cc");
      grad2.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = grad2;
      ctx.fillRect(Math.max(x, 0), edgeOffset, len, glowSize);

      ctx.restore();

      ctx.restore();
    }

    if (s.circle.active) {
      const c = s.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha =
        c.t < 7 ? 0.5 : c.t < 11 ? Math.max(0, (2 / 3) * (7.75 - c.t)) : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 11) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (Number.isFinite(c.r)) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
    for (const star of s.extraStars) {
      ctx.save();

      ctx.translate(star.x, star.y);
      ctx.rotate(star.angle);

      const isLethal = star.fireT !== undefined;

      const offset = isLethal
        ? star.fireT >= 0.5
          ? (star.fireT - 0.5) * 10000
          : 0
        : 0;

      const alpha =
        isLethal && star.fireT >= 0.75
          ? Math.max(0, (1 - star.fireT) / 0.25)
          : s.extraT >= 7 && s.extraT <= 11
            ? Math.max(0, (7.75 - s.extraT) / 0.75)
            : s.extraT <= 0.25
              ? s.extraT * 4
              : 1;

      ctx.globalAlpha = alpha;

      for (let i = 0; i < star.count; i++) {
        ctx.rotate((Math.PI * 2) / star.count);

        const len = 20000;
        const w = 25;

        const drawX = offset;

        if (isLethal) {
          const glow = 100;

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          const gradTop = ctx.createLinearGradient(
            drawX,
            -w / 2 - glow,
            drawX,
            -w / 2,
          );
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(
            drawX,
            w / 2,
            drawX,
            w / 2 + glow,
          );
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          ctx.beginPath();
          ctx.rect(drawX, -w / 2, len, w);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }
  function drawDeathInBloom3StarsFront(ctx) {
    const s = stateDeathInBloom3Stars;

    if (s.active) {
      ctx.save();

      const forwardOffset = 125;
      const ox = s.cx + Math.cos(s.angle) * forwardOffset;
      const oy = s.cy + Math.sin(s.angle) * forwardOffset;
      ctx.translate(ox, oy);
      ctx.rotate(s.angle);

      const dx = mouse.x - s.cx;
      const dy = mouse.y - s.cy;

      const cos = Math.cos(-s.angle);
      const sin = Math.sin(-s.angle);

      const rx = dx * cos - dy * sin;
      const x = rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      const isLethal = s.t >= 5;

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(0.25, -s.w / 2);
      ctx.lineTo(0.25, s.w / 2);
      ctx.lineTo(-forwardOffset, 0);
      ctx.closePath();

      if (isLethal) {
        ctx.fillStyle = "black";
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      } else {
        ctx.fillStyle = "#ff00cc";
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      }

      ctx.restore();

      if (!isLethal) {
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "black";
      }

      const edgeOffset = s.w / 2;
      const glowSize = 400;

      ctx.save();
      ctx.globalAlpha = (isLethal ? 0.25 : 0) * (s.t < 0.25 ? s.t * 4 : 1);
      ctx.fillStyle = "#ff00cc";
      const w = s.w * (Math.random() + 1);
      ctx.fillRect(Math.max(x, 0), -w / 2, len, w);
      ctx.restore();
      ctx.fillRect(Math.max(x, 0), -s.w / 2, len, s.w);

      ctx.restore();
      if (!uldm) {
        for (const p of s.particles) {
          ctx.save();

          ctx.globalAlpha = (s.t > 5 ? 1 : 0.2) * (s.t < 0.25 ? s.t * 4 : 1);
          ctx.fillStyle = "black";

          if (s.t < 5 && p.ellipse) {
            ctx.save();
            ctx.globalAlpha = 0.5 * (s.t < 0.25 ? s.t * 4 : 1);
            const angle = s.angle;
            const long = p.r * 0.5;
            const short = p.r * 0.1;

            ctx.beginPath();
            ctx.ellipse(p.x, p.y, long, short, angle, 0, Math.PI * 2);

            ctx.strokeStyle = "#ff00cc";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = "black";
            ctx.fill();
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      ctx.restore();
    }

    if (s.circle.active) {
      const c = s.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha = c.t < 11 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 11) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    for (const star of s.extraStars) {
      ctx.save();

      ctx.translate(star.x, star.y);
      ctx.rotate(star.angle);

      const isLethal = star.fireT !== undefined;

      const offset = isLethal
        ? star.fireT >= 0.5
          ? (star.fireT - 0.5) * 10000
          : 0
        : 0;

      const alpha =
        isLethal && star.fireT >= 0.75
          ? Math.max(0, (1 - star.fireT) / 0.25)
          : s.extraT >= 7 && s.extraT <= 11
            ? Math.max(0, (7.75 - s.extraT) / 0.75)
            : s.extraT <= 0.25
              ? s.extraT * 4
              : 1;

      ctx.globalAlpha = alpha;

      for (let i = 0; i < star.count; i++) {
        ctx.rotate((Math.PI * 2) / star.count);

        const len = 20000;
        const w = 25;

        const drawX = offset;

        if (isLethal) {
          ctx.fillStyle = "black";
          ctx.fillRect(drawX, -w / 2, len, w);
        } else {
          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0.5)");
          const middleAlpha =
            star.t < 2.083 ? 1 : Math.max(0.5, 1 - (star.t - 2.083) * 2);
          grad.addColorStop(0.5, `rgba(255,0,192,${middleAlpha})`);
          grad.addColorStop(1, "rgba(255,0,192,0.5)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
  }

  const stateSuperPizzaCutter = {
    blades: [],
    t: 0,
    spawned: false,
    circles: [],
    explosions: [],

    cutters: [
      {
        spokes: [],
        t: 0,
        spawned: false,
        cx: 0,
        cy: 0,
      },
      {
        spokes: [],
        t: 0,
        spawned: false,
        cx: 0,
        cy: 0,
      },
      {
        spokes: [],
        t: 0,
        spawned: false,
        cx: 0,
        cy: 0,
      },
    ],
    lastStartAng: Math.random() < 0.5 ? 1 : -1,

    crumbles: [],
  };
  function enterSuperPizzaCutter() {
    const cx = mouse.x + (Math.random() - 0.5) * 2000;
    const cy = mouse.y + (Math.random() - 0.5) * 2000;
    enterFixed(cx, cy, true, () => {
      const s = stateSuperPizzaCutter;
      s.t = 0;
      s.spawned = false;
      s.blades = [];
      s.startChange = false;
      s.change = false;
      s.cx = cx;
      s.cy = cy;
      const baseAngles = [
        Math.PI / 2,
        Math.PI / 2 + (Math.PI * 2) / 3,
        Math.PI / 2 + (Math.PI * 4) / 3,
      ];
      const offsetAng = Math.random() * Math.PI * 2;
      for (let i = 0; i < 3; i++) {
        s.blades.push({
          x: cx,
          y: cy,
          cx,
          cy,
          dirX: Math.cos(baseAngles[i] + offsetAng),
          dirY: Math.sin(baseAngles[i] + offsetAng),
          baseAngle: baseAngles[i] + offsetAng,
          angle: 0,
          scale: 0,
          startDelay: i * 0.1,
          rotDur: 0.75 - i * 0.1,
          upOffset: -1000,
        });
        s.cutters[i].spokes = [];
        s.cutters[i].t = 0;
        s.cutters[i].cycle = 0;
        s.cutters[i].spawned = false;
        s.cutters[i].cx = 0;
        s.cutters[i].cy = 0;
      }
      s.circles = [];
      s.explosions = [];
    });
  }
  function updateSuperPizzaCutter(dt) {
    const s = stateSuperPizzaCutter;

    s.t += dt;
    if (s.t >= 3 && !s.startChange) {
      s.startChange = true;
      changeEnemy(Celestial_CutterStart, false, () => {
        changeEnemy(Celestial_CutterLoop, true);
      });
    }
    if (s.t >= 6.75 && !s.change) {
      s.change = true;
      changeEnemy(Celestial_CutterEnd);
    }
    for (const e of s.explosions) e.t += dt;
    s.explosions = s.explosions.filter((e) => e.t < 1);

    if (s.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Sword_Summons.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Sword_Summons_Variant_2.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Sword_Summons_Variant_3.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 2 && s.t <= 2 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Swordprep.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 3 && s.t <= 3 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Sword_Impact.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 7 && s.t <= 7 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Final.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    const p = Math.min(1, s.t / 2);
    const eased = 1 - (1 - p) * (1 - p);
    const maxDist = 700;

    for (const [i, b] of s.blades.entries()) {
      b.scale = eased;
      b.dist = eased * maxDist;

      let baseX = b.cx + b.dirX * b.dist;
      let baseY = b.cy + b.dirY * b.dist;

      let finalAngle = b.baseAngle;
      let offsetY = 0;

      if (s.t >= 2) {
        const t2 = s.t - 2;

        const localT = t2 - b.startDelay;

        if (localT > 0) {
          const p = Math.min(1, localT / b.rotDur);
          const easedRot = 1 - (1 - p) * (1 - p);

          const target = Math.PI / 2;
          finalAngle = b.baseAngle + (target - b.baseAngle) * easedRot;

          offsetY = b.upOffset * easedRot;
        }

        if (t2 >= 0.75) {
          const p = Math.min(1, (t2 - 0.75) / 0.25);
          const easedDown = p * p;

          offsetY = b.upOffset * (1 - easedDown);
        }
      }

      b.angle = finalAngle;

      const tipX = 1000;
      const tipY = 0;

      const cos = Math.cos(finalAngle);
      const sin = Math.sin(finalAngle);

      const worldTipX = tipX * cos - tipY * sin;
      const worldTipY = tipX * sin + tipY * cos;

      const finalTipX = baseX;
      const finalTipY = baseY + offsetY;

      let blend = 0;

      if (s.t >= 2) {
        blend = Math.min(1, s.t - 2);
      }

      const tipXPos = finalTipX - worldTipX;
      const tipYPos = finalTipY - worldTipY;

      b.x = baseX * (1 - blend) + tipXPos * blend;
      b.y = baseY * (1 - blend) + tipYPos * blend;

      if (s.t >= 3) {
        const t3 = s.t - 3;
        const p = Math.min(1, t3 * 3);
        const eased = p * p;

        b.scale = 1 - eased;

        const tipX = 1000;
        const tipY = 0;

        const cos = Math.cos(b.angle);
        const sin = Math.sin(b.angle);

        const worldTipX = tipX * cos - tipY * sin;
        const worldTipY = tipX * sin + tipY * cos;

        const tipPosX = b.x + worldTipX;
        const tipPosY = b.y + worldTipY;

        b.x = tipPosX - worldTipX * b.scale;
        b.y = tipPosY - worldTipY * b.scale;

        if (!b.spawnedCircle) {
          const dx = mouse.x - tipPosX;
          const dy = mouse.y - tipPosY;

          if (dx * dx + dy * dy <= 300 * 300) {
            checkDeath("Celestial");
          }

          s.circles.push({
            x: tipPosX,
            y: tipPosY,
            r: 300,
            t: 0,
          });
          shakeScreen();

          s.cutters[i].cx = tipPosX;
          s.cutters[i].cy = tipPosY;

          b.spawnedCircle = true;
        }
      }
    }

    for (const c of s.circles) {
      c.t += dt;
      const p = Math.min(1, c.t / 1);
      const eased = p * p;
      c.r = 300 * (1 - eased);
    }
    s.circles = s.circles.filter((c) => c.r > 0);

    if (s.t >= 3) {
      const mx = mouse.x;
      const my = mouse.y;
      for (let i = 0; i < 3; i++) {
        stateSuperPizzaCutter.cutters[i].t += dt;

        if (!stateSuperPizzaCutter.cutters[i].spawned) {
          stateSuperPizzaCutter.cutters[i].spokes.push(
            spawnPizza(
              stateSuperPizzaCutter.cutters[i],
              s.lastStartAng * Math.PI * 4,
            ),
          );
          s.lastStartAng *= -1;
          if (i == 0) {
            for (let i = 0; i < (casualMode ? 200 : 300); i++) {
              stateSuperPizzaCutter.crumbles.push(
                spawnCircle(Math.random() < 0.5 ? 1.5 : 1, 2000),
              );
            }
            playSound(
              `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
              0.9,
              undefined,
              undefined,
              undefined,
              "50",
            );
          }
          stateSuperPizzaCutter.cutters[i].spawned = true;
        }

        for (const s of stateSuperPizzaCutter.cutters[i].spokes) {
          s.t += dt;

          const p = Math.min(s.t / 4, 1);
          if (p < 1) {
            const cursorAngle = Math.atan2(my - s.y, mx - s.x);
            let angleDiff = cursorAngle - s.targetAngle;
            if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
            const turnSpeed = 0.1;
            s.targetAngle += angleDiff * Math.min(1, dt * turnSpeed);
          }
          const eased = 1 - (1 - p) * (1 - p);
          s.angle = s.startAngle + (s.targetAngle - s.startAngle) * eased;

          if (s.t >= 4 && s.t < 4.5) {
            const len = 20000;
            const w = 90;

            const dx = mx - s.x;
            const dy = my - s.y;

            for (let i = 0; i < (casualMode ? 6 : 8); i++) {
              const angle = s.angle + i * (Math.PI / (casualMode ? 3 : 4));

              const cos = Math.cos(-angle);
              const sin = Math.sin(-angle);

              const rx = dx * cos - dy * sin;
              const ry = dx * sin + dy * cos;

              const halfLen = len;
              const halfW = w / 2;

              if (Math.abs(rx) < halfLen && Math.abs(ry) < halfW && s.t < 4.1) {
                checkDeath("Celestial");
                break;
              }
            }
          }
          if (s.t >= 4.5) {
            s.offset += dt * 10000;
          }
          if (s.t > 5) {
            s.active = false;
          }
        }
      }

      let needsCompact = false;
      for (const c of stateSuperPizzaCutter.crumbles) {
        c.t += dt;

        if (c.t < 4) {
          const dx = mx - c.tx;
          const dy = my - c.ty;
          const followSpeed = 0.1;
          const followAmount = Math.min(1, dt * followSpeed);
          c.tx += dx * followAmount;
          c.ty += dy * followAmount;
          const p = c.t / 4;

          const eased = 1 - (1 - p) * (1 - p);

          c.x = c.sx + (c.tx - c.sx) * eased;
          c.y = c.sy + (c.ty - c.sy) * eased;
        }

        if (c.t < 0.5) {
          const p = c.t / 0.5;
          const eased = 1 - (1 - p) * (1 - p);
          c.r = c.targetR * eased;
        } else if (c.t < 4) {
          c.r = c.targetR;
        } else {
          if (!c.shake) {
            c.shake = true;
            shakeScreen();
            stateSuperPizzaCutter.explosions.push({
              x: c.x,
              y: c.y,
              r: c.targetR,
              t: 0,
              rot: Math.random(),
              s: Math.floor(10 + Math.random() * 11),
            });
          }
          c.r = c.targetR * (1 - Math.min(c.t - 4, 1));
          if (c.r <= 0) {
            c.active = false;
            needsCompact = true;
          }
        }

        if (c.t >= 4 && c.t <= 4.1 && c.r >= 0) {
          const dx = mx - c.x;
          const dy = my - c.y;
          if (dx * dx + dy * dy <= c.r * c.r) {
            checkDeath("Celestial");
          }
        }
      }
      if (needsCompact) compact(stateSuperPizzaCutter.crumbles);
    }
  }
  function drawSuperPizzaCutter(ctx) {
    const s = stateSuperPizzaCutter;

    for (const b of s.blades) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.scale(b.scale, b.scale);

      ctx.globalAlpha = 1;
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }
    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const glowSize = 100;
      const glow = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, c.r + glowSize, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, Math.PI * 2);
      ctx.strokeStyle = "#ff00cc";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
    }

    if (s.t > 3) {
      for (let i = 0; i < 3; i++) {
        for (const sp of s.cutters[i].spokes) {
          ctx.save();

          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.angle);

          const isLethal = sp.t >= 4;

          for (let i = 0; i < (casualMode ? 6 : 8); i++) {
            ctx.rotate(Math.PI / (casualMode ? 3 : 4));

            const w = isLethal ? 90 : 100;
            const dx = mouse.x - sp.x;
            const dy = mouse.y - sp.y;

            const cos = Math.cos(
              -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
            );
            const sin = Math.sin(
              -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
            );

            const rx = dx * cos - dy * sin;
            const x = rx - BEAM_RADIUS;
            const len = BEAM_RADIUS * 2;

            if (isLethal) {
              ctx.globalAlpha = sp.t >= 4.75 ? Math.min(0, (5 - sp.t) * 4) : 1;

              const drawX = Math.max(x, sp.offset);
              const glow = 100;

              const gradTop = ctx.createLinearGradient(
                0,
                -w / 2 - glow,
                0,
                -w / 2,
              );
              gradTop.addColorStop(0, "rgba(255,0,192,0)");
              gradTop.addColorStop(1, "rgba(255,0,192,1)");

              ctx.fillStyle = gradTop;
              ctx.fillRect(drawX, -w / 2 - glow, len, glow);

              const gradBot = ctx.createLinearGradient(
                0,
                w / 2,
                0,
                w / 2 + glow,
              );
              gradBot.addColorStop(0, "rgba(255,0,192,1)");
              gradBot.addColorStop(1, "rgba(255,0,192,0)");

              ctx.fillStyle = gradBot;
              ctx.fillRect(drawX, w / 2, len, glow);

              const leftGrad = ctx.createLinearGradient(
                drawX - glow,
                0,
                drawX,
                0,
              );
              leftGrad.addColorStop(0, "rgba(255,0,192,0)");
              leftGrad.addColorStop(1, "#ff00cc");

              ctx.fillStyle = leftGrad;
              ctx.fillRect(drawX - glow, -w / 2 - 1, glow, w + 2);

              const rightGrad = ctx.createLinearGradient(
                drawX + len,
                0,
                drawX + len + glow,
                0,
              );
              rightGrad.addColorStop(0, "#ff00cc");
              rightGrad.addColorStop(1, "rgba(255,0,192,0)");

              ctx.fillStyle = rightGrad;
              ctx.fillRect(drawX + len, -w / 2 - 1, glow, w + 2);

              const points = [
                [drawX, -w / 2, -0.9983, -1.0083],
                [drawX + len, -w / 2, -0.0017, -1.0083],
                [drawX, w / 2, -0.9983, 0.0083],
                [drawX + len, w / 2, -0.0017, 0.0083],
              ];

              for (const [px, py, ox, oy] of points) {
                const grad = ctx.createRadialGradient(px, py, 0, px, py, glow);

                grad.addColorStop(0, "#ff00cc");
                grad.addColorStop(1, "rgba(255,0,192,0)");

                ctx.fillStyle = grad;
                ctx.fillRect(px + ox * glow, py + oy * glow, glow, glow);
              }

              ctx.strokeStyle = "#ff00cc";
              ctx.lineWidth = 1;
              ctx.strokeRect(drawX, -w / 2, len, w);
            } else if (i < (casualMode ? 3 : 4)) {
              ctx.globalAlpha =
                sp.t < 0.25 && statePizzaCutterCrumble.cycle == 0
                  ? sp.t * 3
                  : 0.75;

              const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
              grad.addColorStop(0, "rgba(255,0,192,0)");
              grad.addColorStop(0.45, "#ff00cc");
              grad.addColorStop(0.55, "#ff00cc");
              grad.addColorStop(1, "rgba(255,0,192,0)");

              ctx.fillStyle = grad;
              ctx.fillRect(x, -w / 2, len, w);
            }
          }

          ctx.restore();
        }
      }
      for (const c of s.crumbles) {
        ctx.save();

        ctx.translate(c.x, c.y);

        const alpha = c.t < 4 ? 0.5 : 1;
        ctx.globalAlpha = alpha;

        if (c.t >= 4 && c.r >= 0) {
          const glow = 100;

          const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
          grad.addColorStop(0, "rgba(255,0,192,1)");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          ctx.arc(0, 0, c.r, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = "transparent";
        }

        ctx.restore();
      }
    }
  }
  function drawSuperPizzaCutterFront(ctx) {
    const s = stateSuperPizzaCutter;

    for (const b of s.blades) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.scale(b.scale, b.scale);

      ctx.globalAlpha = 1;
      ctx.drawImage(bladeCanvas, -1100, -1100);

      ctx.restore();
    }
    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.fill();

      ctx.restore();
    }

    if (s.t > 3) {
      for (let i = 0; i < 3; i++) {
        for (const sp of s.cutters[i].spokes) {
          ctx.save();

          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.angle);

          const isLethal = sp.t >= 4;

          for (let i = 0; i < (casualMode ? 6 : 8); i++) {
            ctx.rotate(Math.PI / (casualMode ? 3 : 4));

            const w = 90;
            const dx = mouse.x - sp.x;
            const dy = mouse.y - sp.y;

            const cos = Math.cos(
              -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
            );
            const sin = Math.sin(
              -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
            );

            const rx = dx * cos - dy * sin;
            const x = rx - BEAM_RADIUS;
            const len = BEAM_RADIUS * 2;

            if (isLethal) {
              ctx.globalAlpha = sp.t >= 4.75 ? (5 - sp.t) * 4 : 1;
              ctx.beginPath();
              ctx.fillStyle = "black";
              ctx.fillRect(Math.max(x, sp.offset), -w / 2, len, w);
            }
          }

          ctx.restore();
        }
      }
      for (const e of s.explosions) {
        const r = e.r * (1 - Math.pow(e.t, 5));
        const spikes = e.s;
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(e.rot * Math.PI * 2);
        ctx.fillStyle = "black";
        ctx.beginPath();
        for (let i = 0; i < spikes; i++) {
          const a = (i / spikes) * Math.PI * 2;
          const inner = r * 0.667;
          const outer = r * 0.833;
          ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
          ctx.lineTo(
            Math.cos(a + Math.PI / spikes) * outer,
            Math.sin(a + Math.PI / spikes) * outer,
          );
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      for (const c of s.crumbles) {
        ctx.save();

        ctx.translate(c.x, c.y);

        const alpha = c.t < 4 ? 0.5 : 1;
        ctx.globalAlpha = alpha;

        if (c.t < 4) {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
          grad.addColorStop(0, "black");
          grad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, c.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (c.r >= 0) {
          ctx.fillStyle = "black";
          ctx.beginPath();
          ctx.arc(0, 0, c.r, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }
  }

  const stateSuperPizzaCutterImplosion = {
    blades: [],
    t: 0,
    spawned: false,
    circles: [],
    explosions: [],

    cutters: [
      {
        spokes: [],
        t: 0,
        spawned: false,
        cx: 0,
        cy: 0,
      },
      {
        spokes: [],
        t: 0,
        spawned: false,
        cx: 0,
        cy: 0,
      },
      {
        spokes: [],
        t: 0,
        spawned: false,
        cx: 0,
        cy: 0,
      },
    ],
    lastStartAng: Math.random() < 0.5 ? 1 : -1,

    crumbles: [],

    circlesImp: [],
    spawnTimer: 0,
    spawnedImp: 0,
  };
  function enterSuperPizzaCutterImplosion() {
    const cx = mouse.x + (Math.random() - 0.5) * 2000;
    const cy = mouse.y + (Math.random() - 0.5) * 2000;
    enterFixed(cx, cy, true, () => {
      const s = stateSuperPizzaCutterImplosion;
      s.t = 0;
      s.spawned = false;
      s.blades = [];
      s.startChange = false;
      s.change = false;
      s.cx = cx;
      s.cy = cy;
      const baseAngles = [
        Math.PI / 2,
        Math.PI / 2 + (Math.PI * 2) / 3,
        Math.PI / 2 + (Math.PI * 4) / 3,
      ];
      const offsetAng = Math.random() * Math.PI * 2;
      for (let i = 0; i < 3; i++) {
        s.blades.push({
          x: cx,
          y: cy,
          cx,
          cy,
          dirX: Math.cos(baseAngles[i] + offsetAng),
          dirY: Math.sin(baseAngles[i] + offsetAng),
          baseAngle: baseAngles[i] + offsetAng,
          angle: 0,
          scale: 0,
          startDelay: i * 0.1,
          rotDur: 0.75 - i * 0.1,
          upOffset: -1000,
        });
        s.cutters[i].spokes = [];
        s.cutters[i].t = 0;
        s.cutters[i].cycle = 0;
        s.cutters[i].spawned = false;
        s.cutters[i].cx = 0;
        s.cutters[i].cy = 0;
      }
      s.circles = [];
      s.explosions = [];

      s.circlesImp = [];
      s.spawnTimer = 0;
      s.spawnedImp = 0;
    });
  }
  function updateSuperPizzaCutterImplosion(dt) {
    const s = stateSuperPizzaCutterImplosion;
    const mx = mouse.x;
    const my = mouse.y;

    s.t += dt;
    if (s.t >= 3 && !s.startChange) {
      s.startChange = true;
      changeEnemy(Celestial_CutterStart, false, () => {
        changeEnemy(Celestial_CutterLoop, true);
      });
    }
    if (s.t >= 6.75 && !s.change) {
      s.change = true;
      changeEnemy(Celestial_CutterEnd);
    }
    for (const e of s.explosions) e.t += dt;
    s.explosions = s.explosions.filter((e) => e.t < 1);

    if (s.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Sword_Summons.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Sword_Summons_Variant_2.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Sword_Summons_Variant_3.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 2 && s.t <= 2 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Swordprep.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 3 && s.t <= 3 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Sword_Impact.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 7 && s.t <= 7 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Final.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    const p = Math.min(1, s.t / 2);
    const eased = 1 - (1 - p) * (1 - p);
    const maxDist = 700;

    for (const [i, b] of s.blades.entries()) {
      b.scale = eased;
      b.dist = eased * maxDist;

      let baseX = b.cx + b.dirX * b.dist;
      let baseY = b.cy + b.dirY * b.dist;

      let finalAngle = b.baseAngle;
      let offsetY = 0;

      if (s.t >= 2) {
        const t2 = s.t - 2;

        const localT = t2 - b.startDelay;

        if (localT > 0) {
          const p = Math.min(1, localT / b.rotDur);
          const easedRot = 1 - (1 - p) * (1 - p);

          const target = Math.PI / 2;
          finalAngle = b.baseAngle + (target - b.baseAngle) * easedRot;

          offsetY = b.upOffset * easedRot;
        }

        if (t2 >= 0.75) {
          const p = Math.min(1, (t2 - 0.75) / 0.25);
          const easedDown = p * p;

          offsetY = b.upOffset * (1 - easedDown);
        }
      }

      b.angle = finalAngle;

      const tipX = 1000;
      const tipY = 0;

      const cos = Math.cos(finalAngle);
      const sin = Math.sin(finalAngle);

      const worldTipX = tipX * cos - tipY * sin;
      const worldTipY = tipX * sin + tipY * cos;

      const finalTipX = baseX;
      const finalTipY = baseY + offsetY;

      let blend = 0;

      if (s.t >= 2) {
        blend = Math.min(1, s.t - 2);
      }

      const tipXPos = finalTipX - worldTipX;
      const tipYPos = finalTipY - worldTipY;

      b.x = baseX * (1 - blend) + tipXPos * blend;
      b.y = baseY * (1 - blend) + tipYPos * blend;

      if (s.t >= 3) {
        const t3 = s.t - 3;
        const p = Math.min(1, t3 * 3);
        const eased = p * p;

        b.scale = 1 - eased;

        const tipX = 1000;
        const tipY = 0;

        const cos = Math.cos(b.angle);
        const sin = Math.sin(b.angle);

        const worldTipX = tipX * cos - tipY * sin;
        const worldTipY = tipX * sin + tipY * cos;

        const tipPosX = b.x + worldTipX;
        const tipPosY = b.y + worldTipY;

        b.x = tipPosX - worldTipX * b.scale;
        b.y = tipPosY - worldTipY * b.scale;

        if (!b.spawnedCircle) {
          const dx = mouse.x - tipPosX;
          const dy = mouse.y - tipPosY;

          if (dx * dx + dy * dy <= 300 * 300) {
            checkDeath("Celestial");
          }

          s.circles.push({
            x: tipPosX,
            y: tipPosY,
            r: 300,
            t: 0,
          });
          shakeScreen();

          s.cutters[i].cx = tipPosX;
          s.cutters[i].cy = tipPosY;

          b.spawnedCircle = true;
        }
      }
    }

    for (const c of s.circles) {
      c.t += dt;
      const p = Math.min(1, c.t / 1);
      const eased = p * p;
      c.r = 300 * (1 - eased);
    }
    s.circles = s.circles.filter((c) => c.r > 0);

    if (s.t >= 3) {
      const mx = mouse.x;
      const my = mouse.y;
      for (let i = 0; i < 3; i++) {
        stateSuperPizzaCutterImplosion.cutters[i].t += dt;

        if (!stateSuperPizzaCutterImplosion.cutters[i].spawned) {
          stateSuperPizzaCutterImplosion.cutters[i].spokes.push(
            spawnPizza(
              stateSuperPizzaCutterImplosion.cutters[i],
              s.lastStartAng * Math.PI * 4,
            ),
          );
          s.lastStartAng *= -1;
          if (i == 0) {
            for (let i = 0; i < (casualMode ? 200 : 300); i++) {
              stateSuperPizzaCutterImplosion.crumbles.push(
                spawnCircle(Math.random() < 0.5 ? 1.5 : 1, 2000),
              );
            }
            playSound(
              `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
              0.9,
              undefined,
              undefined,
              undefined,
              "50",
            );
          }
          stateSuperPizzaCutterImplosion.cutters[i].spawned = true;
        }

        for (const s of stateSuperPizzaCutterImplosion.cutters[i].spokes) {
          s.t += dt;

          const p = Math.min(s.t / 4, 1);
          if (p < 1) {
            const cursorAngle = Math.atan2(my - s.y, mx - s.x);
            let angleDiff = cursorAngle - s.targetAngle;
            if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
            const turnSpeed = 0.1;
            s.targetAngle += angleDiff * Math.min(1, dt * turnSpeed);
          }
          const eased = 1 - (1 - p) * (1 - p);
          s.angle = s.startAngle + (s.targetAngle - s.startAngle) * eased;

          if (s.t >= 4 && s.t < 4.5) {
            const len = 20000;
            const w = 90;

            const dx = mx - s.x;
            const dy = my - s.y;

            for (let i = 0; i < (casualMode ? 6 : 8); i++) {
              const angle = s.angle + i * (Math.PI / (casualMode ? 3 : 4));

              const cos = Math.cos(-angle);
              const sin = Math.sin(-angle);

              const rx = dx * cos - dy * sin;
              const ry = dx * sin + dy * cos;

              const halfLen = len;
              const halfW = w / 2;

              if (Math.abs(rx) < halfLen && Math.abs(ry) < halfW && s.t < 4.1) {
                checkDeath("Celestial");
                break;
              }
            }
          }
          if (s.t >= 4.5) {
            s.offset += dt * 10000;
          }
          if (s.t > 5) {
            s.active = false;
          }
        }
      }

      let needsCompact = false;
      for (const c of stateSuperPizzaCutterImplosion.crumbles) {
        c.t += dt;

        if (c.t < 4) {
          const dx = mx - c.tx;
          const dy = my - c.ty;
          const followSpeed = 0.1;
          const followAmount = Math.min(1, dt * followSpeed);
          c.tx += dx * followAmount;
          c.ty += dy * followAmount;
          const p = c.t / 4;

          const eased = 1 - (1 - p) * (1 - p);

          c.x = c.sx + (c.tx - c.sx) * eased;
          c.y = c.sy + (c.ty - c.sy) * eased;
        }

        if (c.t < 0.5) {
          const p = c.t / 0.5;
          const eased = 1 - (1 - p) * (1 - p);
          c.r = c.targetR * eased;
        } else if (c.t < 4) {
          c.r = c.targetR;
        } else {
          if (!c.shake) {
            c.shake = true;
            shakeScreen();
            stateSuperPizzaCutterImplosion.explosions.push({
              x: c.x,
              y: c.y,
              r: c.targetR,
              t: 0,
              rot: Math.random(),
              s: Math.floor(10 + Math.random() * 11),
            });
          }
          c.r = c.targetR * (1 - Math.min(c.t - 4, 1));
          if (c.r <= 0) {
            c.active = false;
            needsCompact = true;
          }
        }

        if (c.t >= 4 && c.t <= 4.1 && c.r >= 0) {
          const dx = mx - c.x;
          const dy = my - c.y;
          if (dx * dx + dy * dy <= c.r * c.r) {
            checkDeath("Celestial");
          }
        }
      }
      if (needsCompact) compact(stateSuperPizzaCutterImplosion.crumbles);
    }

    if (!s.prevMouse) {
      s.prevMouse = { x: mx, y: my };
    }
    const vx = mx - s.prevMouse.x;
    const vy = my - s.prevMouse.y;
    s.prevMouse.x = mx;
    s.prevMouse.y = my;
    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      s.lastDirX = vx / len;
      s.lastDirY = vy / len;
    }

    s.spawnTimer += dt;

    const interval = 1 / 15;
    while (s.spawnTimer >= interval && s.spawnedImp < 15) {
      s.spawnTimer -= interval;
      s.spawnedImp++;
      s.circlesImp.push(spawnImplosionCircle());
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Charge.ogg`,
        1.5,
        undefined,
        undefined,
        undefined,
        true,
      );
    }

    let needsCompactImp = false;
    for (const c of s.circlesImp) {
      c.t += dt;
      c.rotation += dt * (c.phase === 2 ? 24 : (Math.PI * 2) / 1.5);
      if (c.phase <= 1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.x += dx * followAmount;
        c.y += dy * followAmount;
      }
      c.opacity += dt * 4;

      if (c.t < 0.25) {
        c.r = 5;
      } else if (c.t < 1.5) {
        const p = (c.t - 0.25) / 1.25;
        const eased = p * p * (3 - 2 * p);
        c.r = c.targetR * eased;
        c.phase = 1;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Explode_${1 + Math.floor(Math.random() * 3)}.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            true,
          );
        }
        if (c.phase < 2) {
          c.burstT = 0;
        }
        c.phase = 2;
        c.burstT += dt;
        c.r -= dt * 600;
        if (c.r <= 0) {
          c.active = false;
          needsCompactImp = true;
        }
      }

      if (c.phase === 2) {
        const dx = mx - c.x;
        const dy = my - c.y;

        const hitR = c.r;

        if (dx * dx + dy * dy <= hitR * hitR && c.burstT < 0.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompactImp) compact(s.circlesImp);
  }
  function drawSuperPizzaCutterImplosion(ctx) {
    const s = stateSuperPizzaCutterImplosion;

    for (const b of s.blades) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.scale(b.scale, b.scale);

      ctx.globalAlpha = 1;
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }
    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const glowSize = 100;
      const glow = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, c.r + glowSize, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, Math.PI * 2);
      ctx.strokeStyle = "#ff00cc";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
    }

    if (s.t > 3) {
      for (let i = 0; i < 3; i++) {
        for (const sp of s.cutters[i].spokes) {
          ctx.save();

          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.angle);

          const isLethal = sp.t >= 4;

          for (let i = 0; i < (casualMode ? 6 : 8); i++) {
            ctx.rotate(Math.PI / (casualMode ? 3 : 4));

            const w = isLethal ? 90 : 100;
            const dx = mouse.x - sp.x;
            const dy = mouse.y - sp.y;

            const cos = Math.cos(
              -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
            );
            const sin = Math.sin(
              -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
            );

            const rx = dx * cos - dy * sin;
            const x = rx - BEAM_RADIUS;
            const len = BEAM_RADIUS * 2;

            if (isLethal) {
              ctx.globalAlpha = sp.t >= 4.75 ? Math.min(0, (5 - sp.t) * 4) : 1;

              const drawX = Math.max(x, sp.offset);
              const glow = 100;

              const gradTop = ctx.createLinearGradient(
                0,
                -w / 2 - glow,
                0,
                -w / 2,
              );
              gradTop.addColorStop(0, "rgba(255,0,192,0)");
              gradTop.addColorStop(1, "rgba(255,0,192,1)");

              ctx.fillStyle = gradTop;
              ctx.fillRect(drawX, -w / 2 - glow, len, glow);

              const gradBot = ctx.createLinearGradient(
                0,
                w / 2,
                0,
                w / 2 + glow,
              );
              gradBot.addColorStop(0, "rgba(255,0,192,1)");
              gradBot.addColorStop(1, "rgba(255,0,192,0)");

              ctx.fillStyle = gradBot;
              ctx.fillRect(drawX, w / 2, len, glow);

              const leftGrad = ctx.createLinearGradient(
                drawX - glow,
                0,
                drawX,
                0,
              );
              leftGrad.addColorStop(0, "rgba(255,0,192,0)");
              leftGrad.addColorStop(1, "#ff00cc");

              ctx.fillStyle = leftGrad;
              ctx.fillRect(drawX - glow, -w / 2 - 1, glow, w + 2);

              const rightGrad = ctx.createLinearGradient(
                drawX + len,
                0,
                drawX + len + glow,
                0,
              );
              rightGrad.addColorStop(0, "#ff00cc");
              rightGrad.addColorStop(1, "rgba(255,0,192,0)");

              ctx.fillStyle = rightGrad;
              ctx.fillRect(drawX + len, -w / 2 - 1, glow, w + 2);

              const points = [
                [drawX, -w / 2, -0.9983, -1.0083],
                [drawX + len, -w / 2, -0.0017, -1.0083],
                [drawX, w / 2, -0.9983, 0.0083],
                [drawX + len, w / 2, -0.0017, 0.0083],
              ];

              for (const [px, py, ox, oy] of points) {
                const grad = ctx.createRadialGradient(px, py, 0, px, py, glow);

                grad.addColorStop(0, "#ff00cc");
                grad.addColorStop(1, "rgba(255,0,192,0)");

                ctx.fillStyle = grad;
                ctx.fillRect(px + ox * glow, py + oy * glow, glow, glow);
              }

              ctx.strokeStyle = "#ff00cc";
              ctx.lineWidth = 1;
              ctx.strokeRect(drawX, -w / 2, len, w);
            } else if (i < (casualMode ? 3 : 4)) {
              ctx.globalAlpha =
                sp.t < 0.25 && statePizzaCutterCrumble.cycle == 0
                  ? sp.t * 3
                  : 0.75;

              const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
              grad.addColorStop(0, "rgba(255,0,192,0)");
              grad.addColorStop(0.45, "#ff00cc");
              grad.addColorStop(0.55, "#ff00cc");
              grad.addColorStop(1, "rgba(255,0,192,0)");

              ctx.fillStyle = grad;
              ctx.fillRect(x, -w / 2, len, w);
            }
          }

          ctx.restore();
        }
      }
      for (const c of s.crumbles) {
        ctx.save();

        ctx.translate(c.x, c.y);

        const alpha = c.t < 4 ? 0.5 : 1;
        ctx.globalAlpha = alpha;

        if (c.t >= 4 && c.r >= 0) {
          const glow = 100;

          const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
          grad.addColorStop(0, "rgba(255,0,192,1)");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          ctx.arc(0, 0, c.r, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = "transparent";
        }

        ctx.restore();
      }
    }

    for (const c of s.circlesImp) drawImplosionCircleBack(ctx, c);
  }
  function drawSuperPizzaCutterImplosionFront(ctx) {
    const s = stateSuperPizzaCutterImplosion;

    for (const b of s.blades) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.scale(b.scale, b.scale);

      ctx.globalAlpha = 1;
      ctx.drawImage(bladeCanvas, -1100, -1100);

      ctx.restore();
    }
    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.fill();

      ctx.restore();
    }

    if (s.t > 3) {
      for (let i = 0; i < 3; i++) {
        for (const sp of s.cutters[i].spokes) {
          ctx.save();

          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.angle);

          const isLethal = sp.t >= 4;

          for (let i = 0; i < (casualMode ? 6 : 8); i++) {
            ctx.rotate(Math.PI / (casualMode ? 3 : 4));

            const w = 90;
            const dx = mouse.x - sp.x;
            const dy = mouse.y - sp.y;

            const cos = Math.cos(
              -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
            );
            const sin = Math.sin(
              -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
            );

            const rx = dx * cos - dy * sin;
            const x = rx - BEAM_RADIUS;
            const len = BEAM_RADIUS * 2;

            if (isLethal) {
              ctx.globalAlpha = sp.t >= 4.75 ? (5 - sp.t) * 4 : 1;
              ctx.beginPath();
              ctx.fillStyle = "black";
              ctx.fillRect(Math.max(x, sp.offset), -w / 2, len, w);
            }
          }

          ctx.restore();
        }
      }
      for (const e of s.explosions) {
        const r = e.r * (1 - Math.pow(e.t, 5));
        const spikes = e.s;
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(e.rot * Math.PI * 2);
        ctx.fillStyle = "black";
        ctx.beginPath();
        for (let i = 0; i < spikes; i++) {
          const a = (i / spikes) * Math.PI * 2;
          const inner = r * 0.667;
          const outer = r * 0.833;
          ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
          ctx.lineTo(
            Math.cos(a + Math.PI / spikes) * outer,
            Math.sin(a + Math.PI / spikes) * outer,
          );
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      for (const c of s.crumbles) {
        ctx.save();

        ctx.translate(c.x, c.y);

        const alpha = c.t < 4 ? 0.5 : 1;
        ctx.globalAlpha = alpha;

        if (c.t < 4) {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
          grad.addColorStop(0, "black");
          grad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, c.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (c.r >= 0) {
          ctx.fillStyle = "black";
          ctx.beginPath();
          ctx.arc(0, 0, c.r, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }

    for (const c of s.circlesImp) drawImplosionCircleFront(ctx, c);
  }

  const stateSuperPizzaCutter3StarsBreakerBeams = {
    blades: [],
    t: 0,
    spawned: false,
    circles: [],
    explosions: [],

    cutters: [
      {
        spokes: [],
        t: 0,
        spawned: false,
        cx: 0,
        cy: 0,
      },
      {
        spokes: [],
        t: 0,
        spawned: false,
        cx: 0,
        cy: 0,
      },
      {
        spokes: [],
        t: 0,
        spawned: false,
        cx: 0,
        cy: 0,
      },
    ],
    lastStartAng: Math.random() < 0.5 ? 1 : -1,

    crumbles: [],

    circle: {
      t: 0,
      active: false,
      x: 0,
      y: 0,
    },
    extraStars: [],
    extraT: 0,
    extraSpawned: 0,
    lastAng: Math.random() * Math.PI * 2,

    daggers: [],

    prevMx: 0,
    prevMy: 0,
    beams: [],
    timer: 0,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),
  };
  function enterSuperPizzaCutter3StarsBreakerBeams() {
    const cx = mouse.x + (Math.random() - 0.5) * 2000;
    const cy = mouse.y + (Math.random() - 0.5) * 2000;
    enterFixed(cx, cy, true, () => {
      const s = stateSuperPizzaCutter3StarsBreakerBeams;
      s.t = 0;
      s.spawned = false;
      s.blades = [];
      s.startChange = false;
      s.change = false;
      s.cx = cx;
      s.cy = cy;
      const baseAngles = [
        Math.PI / 2,
        Math.PI / 2 + (Math.PI * 2) / 3,
        Math.PI / 2 + (Math.PI * 4) / 3,
      ];
      const offsetAng = Math.random() * Math.PI * 2;
      for (let i = 0; i < 3; i++) {
        s.blades.push({
          x: cx,
          y: cy,
          cx,
          cy,
          dirX: Math.cos(baseAngles[i] + offsetAng),
          dirY: Math.sin(baseAngles[i] + offsetAng),
          baseAngle: baseAngles[i] + offsetAng,
          angle: 0,
          scale: 0,
          startDelay: i * 0.1,
          rotDur: 0.75 - i * 0.1,
          upOffset: -1000,
        });
        s.cutters[i].spokes = [];
        s.cutters[i].t = 0;
        s.cutters[i].cycle = 0;
        s.cutters[i].spawned = false;
        s.cutters[i].cx = 0;
        s.cutters[i].cy = 0;
      }
      s.circles = [];
      s.explosions = [];

      s.circle = {
        t: 0,
        active: true,
        x: mouse.x,
        y: mouse.y,
      };
      s.extraStars = [];
      s.extraT = 0;
      s.extraSpawned = 0;

      const dir = Math.random() < 0.5 ? 1 : -1;
      s.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        s.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }

      s.beams = [];
      s.timer = 0;
      s.prevMx = mouse.x;
      s.prevMy = mouse.y;
      s.predDirX = Math.cos(Math.random() * Math.PI * 2);
      s.predDirY = Math.sin(Math.random() * Math.PI * 2);
    });
  }
  function updateSuperPizzaCutter3StarsBreakerBeams(dt) {
    const s = stateSuperPizzaCutter3StarsBreakerBeams;

    s.t += dt;
    if (s.t >= 3 && !s.startChange) {
      s.startChange = true;
      changeEnemy(Celestial_CutterStart, false, () => {
        changeEnemy(Celestial_CutterLoop, true);
      });
    }
    if (s.t >= 6.75 && !s.change) {
      s.change = true;
      changeEnemy(Celestial_CutterEnd);
    }
    for (const e of s.explosions) e.t += dt;
    s.explosions = s.explosions.filter((e) => e.t < 1);

    if (s.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Sword_Summons.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Sword_Summons_Variant_2.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Sword_Summons_Variant_3.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 2 && s.t <= 2 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Swordprep.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 3 && s.t <= 3 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/SuperPizzaCutter/Sword_Impact.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 7 && s.t <= 7 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Final.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    const p = Math.min(1, s.t / 2);
    const eased = 1 - (1 - p) * (1 - p);
    const maxDist = 700;

    for (const [i, b] of s.blades.entries()) {
      b.scale = eased;
      b.dist = eased * maxDist;

      let baseX = b.cx + b.dirX * b.dist;
      let baseY = b.cy + b.dirY * b.dist;

      let finalAngle = b.baseAngle;
      let offsetY = 0;

      if (s.t >= 2) {
        const t2 = s.t - 2;

        const localT = t2 - b.startDelay;

        if (localT > 0) {
          const p = Math.min(1, localT / b.rotDur);
          const easedRot = 1 - (1 - p) * (1 - p);

          const target = Math.PI / 2;
          finalAngle = b.baseAngle + (target - b.baseAngle) * easedRot;

          offsetY = b.upOffset * easedRot;
        }

        if (t2 >= 0.75) {
          const p = Math.min(1, (t2 - 0.75) / 0.25);
          const easedDown = p * p;

          offsetY = b.upOffset * (1 - easedDown);
        }
      }

      b.angle = finalAngle;

      const tipX = 1000;
      const tipY = 0;

      const cos = Math.cos(finalAngle);
      const sin = Math.sin(finalAngle);

      const worldTipX = tipX * cos - tipY * sin;
      const worldTipY = tipX * sin + tipY * cos;

      const finalTipX = baseX;
      const finalTipY = baseY + offsetY;

      let blend = 0;

      if (s.t >= 2) {
        blend = Math.min(1, s.t - 2);
      }

      const tipXPos = finalTipX - worldTipX;
      const tipYPos = finalTipY - worldTipY;

      b.x = baseX * (1 - blend) + tipXPos * blend;
      b.y = baseY * (1 - blend) + tipYPos * blend;

      if (s.t >= 3) {
        const t3 = s.t - 3;
        const p = Math.min(1, t3 * 3);
        const eased = p * p;

        b.scale = 1 - eased;

        const tipX = 1000;
        const tipY = 0;

        const cos = Math.cos(b.angle);
        const sin = Math.sin(b.angle);

        const worldTipX = tipX * cos - tipY * sin;
        const worldTipY = tipX * sin + tipY * cos;

        const tipPosX = b.x + worldTipX;
        const tipPosY = b.y + worldTipY;

        b.x = tipPosX - worldTipX * b.scale;
        b.y = tipPosY - worldTipY * b.scale;

        if (!b.spawnedCircle) {
          const dx = mouse.x - tipPosX;
          const dy = mouse.y - tipPosY;

          if (dx * dx + dy * dy <= 300 * 300) {
            checkDeath("Celestial");
          }

          s.circles.push({
            x: tipPosX,
            y: tipPosY,
            r: 300,
            t: 0,
          });
          shakeScreen();

          s.cutters[i].cx = tipPosX;
          s.cutters[i].cy = tipPosY;

          b.spawnedCircle = true;
        }
      }
    }

    for (const c of s.circles) {
      c.t += dt;
      const p = Math.min(1, c.t / 1);
      const eased = p * p;
      c.r = 300 * (1 - eased);
    }
    s.circles = s.circles.filter((c) => c.r > 0);

    if (s.t >= 3) {
      const mx = mouse.x;
      const my = mouse.y;
      for (let i = 0; i < 3; i++) {
        stateSuperPizzaCutter3StarsBreakerBeams.cutters[i].t += dt;

        if (!stateSuperPizzaCutter3StarsBreakerBeams.cutters[i].spawned) {
          stateSuperPizzaCutter3StarsBreakerBeams.cutters[i].spokes.push(
            spawnPizza(
              stateSuperPizzaCutter3StarsBreakerBeams.cutters[i],
              s.lastStartAng * Math.PI * 4,
            ),
          );
          s.lastStartAng *= -1;
          if (i == 0) {
            for (let i = 0; i < (casualMode ? 200 : 300); i++) {
              stateSuperPizzaCutter3StarsBreakerBeams.crumbles.push(
                spawnCircle(Math.random() < 0.5 ? 1.5 : 1, 2000),
              );
            }
            playSound(
              `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
              0.9,
              undefined,
              undefined,
              undefined,
              "50",
            );
          }
          stateSuperPizzaCutter3StarsBreakerBeams.cutters[i].spawned = true;
        }

        for (const s of stateSuperPizzaCutter3StarsBreakerBeams.cutters[i]
          .spokes) {
          s.t += dt;

          const p = Math.min(s.t / 4, 1);
          if (p < 1) {
            const cursorAngle = Math.atan2(my - s.y, mx - s.x);
            let angleDiff = cursorAngle - s.targetAngle;
            if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
            const turnSpeed = 0.1;
            s.targetAngle += angleDiff * Math.min(1, dt * turnSpeed);
          }
          const eased = 1 - (1 - p) * (1 - p);
          s.angle = s.startAngle + (s.targetAngle - s.startAngle) * eased;

          if (s.t >= 4 && s.t < 4.5) {
            const len = 20000;
            const w = 90;

            const dx = mx - s.x;
            const dy = my - s.y;

            for (let i = 0; i < (casualMode ? 6 : 8); i++) {
              const angle = s.angle + i * (Math.PI / (casualMode ? 3 : 4));

              const cos = Math.cos(-angle);
              const sin = Math.sin(-angle);

              const rx = dx * cos - dy * sin;
              const ry = dx * sin + dy * cos;

              const halfLen = len;
              const halfW = w / 2;

              if (Math.abs(rx) < halfLen && Math.abs(ry) < halfW && s.t < 4.1) {
                checkDeath("Celestial");
                break;
              }
            }
          }
          if (s.t >= 4.5) {
            s.offset += dt * 10000;
          }
          if (s.t > 5) {
            s.active = false;
          }
        }
      }

      let needsCompact = false;
      for (const c of stateSuperPizzaCutter3StarsBreakerBeams.crumbles) {
        c.t += dt;

        if (c.t < 4) {
          const dx = mx - c.tx;
          const dy = my - c.ty;
          const followSpeed = 0.1;
          const followAmount = Math.min(1, dt * followSpeed);
          c.tx += dx * followAmount;
          c.ty += dy * followAmount;
          const p = c.t / 4;

          const eased = 1 - (1 - p) * (1 - p);

          c.x = c.sx + (c.tx - c.sx) * eased;
          c.y = c.sy + (c.ty - c.sy) * eased;
        }

        if (c.t < 0.5) {
          const p = c.t / 0.5;
          const eased = 1 - (1 - p) * (1 - p);
          c.r = c.targetR * eased;
        } else if (c.t < 4) {
          c.r = c.targetR;
        } else {
          if (!c.shake) {
            c.shake = true;
            shakeScreen();
            stateSuperPizzaCutter3StarsBreakerBeams.explosions.push({
              x: c.x,
              y: c.y,
              r: c.targetR,
              t: 0,
              rot: Math.random(),
              s: Math.floor(10 + Math.random() * 11),
            });
          }
          c.r = c.targetR * (1 - Math.min(c.t - 4, 1));
          if (c.r <= 0) {
            c.active = false;
            needsCompact = true;
          }
        }

        if (c.t >= 4 && c.t <= 4.1 && c.r >= 0) {
          const dx = mx - c.x;
          const dy = my - c.y;
          if (dx * dx + dy * dy <= c.r * c.r) {
            checkDeath("Celestial");
          }
        }
      }
      if (needsCompact)
        compact(stateSuperPizzaCutter3StarsBreakerBeams.crumbles);
    }

    const mx = mouse.x;
    const my = mouse.y;
    s.extraT += dt;

    if (s.circle.active) {
      const c = s.circle;
      c.t += dt;
      if (c.t < 11) {
        c.r = (600 / 11) * c.t;
      } else {
        c.r -= dt * 800;
        if (c.r <= 0) {
          c.active = false;
        }
      }
      if (c.t >= 11) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const distSq = dx * dx + dy * dy;
        if (distSq <= c.r * c.r && c.t < 11.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (s.extraSpawned < 3 && s.extraT >= s.extraSpawned * 2.333) {
      s.extraStars.push({
        x: mouse.x,
        y: mouse.y,
        t: 0,
        locked: false,
        angle: s.lastAng,
        count: hardMode && phase == 4 ? 8 : casualMode ? 4 : 6,
      });
      playSound(
        `./ASSET/Sound/Enemies/Celestial/3Stars/Memory_Slash_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      s.lastAng += Math.random() * 0.2 + 0.2;
      s.extraSpawned++;
    } else if (
      s.extraSpawned == 3 &&
      s.extraT >= 10.5 &&
      s.extraT <= 10.5 + dt
    ) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/3Stars/Memory_Slash_Impact.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    for (const star of s.extraStars) {
      star.t += dt;

      if (!star.locked) {
        star.x = mouse.x;
        star.y = mouse.y;

        const duration = 2.333;
        const p = Math.min(star.t / duration, 1);
        const ease = 1 - (1 - p) * (1 - p);
        if (star.startAngle === undefined) {
          star.startAngle = star.angle;
          star.targetAngle =
            star.startAngle + Math.PI * 2 * (Math.random() < 0.5 ? 1 : -1);
        }
        star.angle =
          star.startAngle + (star.targetAngle - star.startAngle) * ease;

        if (star.t >= 2.333) {
          star.locked = true;
        }
      }

      if (s.extraT >= 11) {
        if (!star.fireT) shakeScreen();
        star.fireT = (star.fireT || 0) + dt;
      }

      if (star.fireT && star.fireT <= 0.1) {
        const dx = mouse.x - star.x;
        const dy = mouse.y - star.y;

        for (let i = 0; i < star.count; i++) {
          const ang = star.angle + (i * Math.PI * 2) / star.count;

          const cos = Math.cos(-ang);
          const sin = Math.sin(-ang);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 20000;
          const w = 25;

          if (rx > 0 && rx < len && Math.abs(ry) < w / 2) {
            checkDeath("Celestial");
            break;
          }
        }
      }
    }

    for (const d of s.daggers) {
      d.t += dt;

      const spinDuration = 1.5;
      const moveDuration = 0.5;

      if (s.daggers.indexOf(d) === 0) {
        if (d.t >= 0.5 && d.t <= 0.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Spawn.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 1.5 && d.t <= 1.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Aim.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 2.5 && d.t <= 2.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Fire.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
      }

      if (d.t <= spinDuration) {
        const p = d.t / spinDuration;
        d.angle = d.startAngle + (d.targetAngle - d.startAngle) * p;

        d.cx = mx;
        d.cy = my;
        d.radius = 200;

        d.worldX = d.cx + Math.cos(d.angle) * d.radius;
        d.worldY = d.cy + Math.sin(d.angle) * d.radius;
      } else {
        if (!d.transitionInit) {
          d.transitionInit = true;

          const dirX = s.lastDirX ?? 0;
          const dirY = s.lastDirY ?? -1;

          const backDist = 150;
          d.targetCX = mx - dirX * backDist;
          d.targetCY = my - dirY * backDist;

          const spread = (10 * Math.PI) / 180;
          const index = s.daggers.indexOf(d);
          d.offset = (index - (hardMode && phase == 4 ? 2 : 1.5)) * spread;

          d.startCX = d.worldX;
          d.startCY = d.worldY;
          d.startAngle = d.angle;
        }

        const p = Math.min((d.t - spinDuration) / moveDuration, 1);

        const ease = 1 - (1 - p) * (1 - p);

        d.cx = d.startCX + (d.targetCX - d.startCX) * ease;
        d.cy = d.startCY + (d.targetCY - d.startCY) * ease;

        if (d.t < 2.5) {
          d.angle = Math.atan2(my - d.cy, mx - d.cx) + d.offset;
        }

        d.radius = 0;

        const slashStart = 2.5 + d.delay;

        if (d.t >= slashStart && !d.slashing) {
          d.slashing = true;
          d.slashT = 0;
          d.slashInit = false;
        }

        if (d.slashing) {
          d.slashT += dt;

          const slashDuration = 1;
          const p = Math.min(d.slashT / slashDuration, 1);

          const slashDist = 1000;

          if (!d.slashInit) {
            d.slashInit = true;
            shakeScreen();

            d.slashStartX = d.cx;
            d.slashStartY = d.cy;

            d.slashAngle = d.angle;
          }

          d.cx = d.slashStartX + Math.cos(d.slashAngle) * slashDist * p;

          d.cy = d.slashStartY + Math.sin(d.slashAngle) * slashDist * p;

          const dx = mx - d.cx;
          const dy = my - d.cy;

          const cos = Math.cos(-d.angle);
          const sin = Math.sin(-d.angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 140;
          const w = 60;

          if (rx > -40 && rx < len && Math.abs(ry) < w / 2 && d.slashT < 1) {
            checkDeath("Celestial");
          }
        }
      }
    }

    const mvx = mx - s.prevMx;
    const mvy = my - s.prevMy;
    s.prevMx = mx;
    s.prevMy = my;
    const moveLen = Math.hypot(mvx, mvy);
    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      s.predDirX += (tx - s.predDirX) * Math.min(1, dt * turnSpeed);
      s.predDirY += (ty - s.predDirY) * Math.min(1, dt * turnSpeed);

      const d = Math.hypot(s.predDirX, s.predDirY) || 1;

      s.predDirX /= d;
      s.predDirY /= d;
    }
    const predictionDistance = 100;
    const px = mx + s.predDirX * predictionDistance;
    const py = my + s.predDirY * predictionDistance;
    if (s.timer >= 3.75 && s.timer <= 4.75 && s.beams.length == 0) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Slash/Silence_Slash.ogg`,
        0.8,
        undefined,
        undefined,
        undefined,
        "50",
      );
      const base =
        Math.atan2(s.predDirY, s.predDirX) +
        ((Math.random() - 0.5) * Math.PI) / 3;
      if (hardMode && phase == 4) {
        const spread = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread3 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();
        const spread4 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread4, 1.25));
      } else {
        const spread = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread3 = Math.PI / 2.571 + (Math.PI / 4.5) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
      }
    }
    s.timer += dt;
    let needsCompactSlash = false;
    for (const b of s.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        if (!b.shake) {
          b.shake = true;
          shakeScreen();
        }
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompactSlash = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompactSlash) compact(s.beams);
  }
  function drawSuperPizzaCutter3StarsBreakerBeams(ctx) {
    const s = stateSuperPizzaCutter3StarsBreakerBeams;

    for (const b of s.blades) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.scale(b.scale, b.scale);

      ctx.globalAlpha = 1;
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }
    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const glowSize = 100;
      const glow = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, c.r + glowSize, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, Math.PI * 2);
      ctx.strokeStyle = "#ff00cc";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
    }

    if (s.t > 3) {
      for (let i = 0; i < 3; i++) {
        for (const sp of s.cutters[i].spokes) {
          ctx.save();

          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.angle);

          const isLethal = sp.t >= 4;

          for (let i = 0; i < (casualMode ? 6 : 8); i++) {
            ctx.rotate(Math.PI / (casualMode ? 3 : 4));

            const w = isLethal ? 90 : 100;
            const dx = mouse.x - sp.x;
            const dy = mouse.y - sp.y;

            const cos = Math.cos(
              -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
            );
            const sin = Math.sin(
              -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
            );

            const rx = dx * cos - dy * sin;
            const x = rx - BEAM_RADIUS;
            const len = BEAM_RADIUS * 2;

            if (isLethal) {
              ctx.globalAlpha = sp.t >= 4.75 ? Math.min(0, (5 - sp.t) * 4) : 1;

              const drawX = Math.max(x, sp.offset);
              const glow = 100;

              const gradTop = ctx.createLinearGradient(
                0,
                -w / 2 - glow,
                0,
                -w / 2,
              );
              gradTop.addColorStop(0, "rgba(255,0,192,0)");
              gradTop.addColorStop(1, "rgba(255,0,192,1)");

              ctx.fillStyle = gradTop;
              ctx.fillRect(drawX, -w / 2 - glow, len, glow);

              const gradBot = ctx.createLinearGradient(
                0,
                w / 2,
                0,
                w / 2 + glow,
              );
              gradBot.addColorStop(0, "rgba(255,0,192,1)");
              gradBot.addColorStop(1, "rgba(255,0,192,0)");

              ctx.fillStyle = gradBot;
              ctx.fillRect(drawX, w / 2, len, glow);

              const leftGrad = ctx.createLinearGradient(
                drawX - glow,
                0,
                drawX,
                0,
              );
              leftGrad.addColorStop(0, "rgba(255,0,192,0)");
              leftGrad.addColorStop(1, "#ff00cc");

              ctx.fillStyle = leftGrad;
              ctx.fillRect(drawX - glow, -w / 2 - 1, glow, w + 2);

              const rightGrad = ctx.createLinearGradient(
                drawX + len,
                0,
                drawX + len + glow,
                0,
              );
              rightGrad.addColorStop(0, "#ff00cc");
              rightGrad.addColorStop(1, "rgba(255,0,192,0)");

              ctx.fillStyle = rightGrad;
              ctx.fillRect(drawX + len, -w / 2 - 1, glow, w + 2);

              const points = [
                [drawX, -w / 2, -0.9983, -1.0083],
                [drawX + len, -w / 2, -0.0017, -1.0083],
                [drawX, w / 2, -0.9983, 0.0083],
                [drawX + len, w / 2, -0.0017, 0.0083],
              ];

              for (const [px, py, ox, oy] of points) {
                const grad = ctx.createRadialGradient(px, py, 0, px, py, glow);

                grad.addColorStop(0, "#ff00cc");
                grad.addColorStop(1, "rgba(255,0,192,0)");

                ctx.fillStyle = grad;
                ctx.fillRect(px + ox * glow, py + oy * glow, glow, glow);
              }

              ctx.strokeStyle = "#ff00cc";
              ctx.lineWidth = 1;
              ctx.strokeRect(drawX, -w / 2, len, w);
            } else if (i < (casualMode ? 3 : 4)) {
              ctx.globalAlpha =
                sp.t < 0.25 && statePizzaCutterCrumble.cycle == 0
                  ? sp.t * 3
                  : 0.75;

              const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
              grad.addColorStop(0, "rgba(255,0,192,0)");
              grad.addColorStop(0.45, "#ff00cc");
              grad.addColorStop(0.55, "#ff00cc");
              grad.addColorStop(1, "rgba(255,0,192,0)");

              ctx.fillStyle = grad;
              ctx.fillRect(x, -w / 2, len, w);
            }
          }

          ctx.restore();
        }
      }
      for (const c of s.crumbles) {
        ctx.save();

        ctx.translate(c.x, c.y);

        const alpha = c.t < 4 ? 0.5 : 1;
        ctx.globalAlpha = alpha;

        if (c.t >= 4 && c.r >= 0) {
          const glow = 100;

          const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
          grad.addColorStop(0, "rgba(255,0,192,1)");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          ctx.arc(0, 0, c.r, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = "transparent";
        }

        ctx.restore();
      }
    }

    if (s.circle.active) {
      const c = s.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha =
        c.t < 7 ? 0.5 : c.t < 11 ? Math.max(0, (2 / 3) * (7.75 - c.t)) : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 11) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (Number.isFinite(c.r)) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
    for (const star of s.extraStars) {
      ctx.save();

      ctx.translate(star.x, star.y);
      ctx.rotate(star.angle);

      const isLethal = star.fireT !== undefined;

      const offset = isLethal
        ? star.fireT >= 0.5
          ? (star.fireT - 0.5) * 10000
          : 0
        : 0;

      const alpha =
        isLethal && star.fireT >= 0.75
          ? Math.max(0, (1 - star.fireT) / 0.25)
          : s.extraT >= 7 && s.extraT <= 11
            ? Math.max(0, (7.75 - s.extraT) / 0.75)
            : s.extraT <= 0.25
              ? s.extraT * 4
              : 1;

      ctx.globalAlpha = alpha;

      for (let i = 0; i < star.count; i++) {
        ctx.rotate((Math.PI * 2) / star.count);

        const len = 20000;
        const w = 25;

        const drawX = offset;

        if (isLethal) {
          const glow = 100;

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          const gradTop = ctx.createLinearGradient(
            drawX,
            -w / 2 - glow,
            drawX,
            -w / 2,
          );
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(
            drawX,
            w / 2,
            drawX,
            w / 2 + glow,
          );
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          ctx.beginPath();
          ctx.rect(drawX, -w / 2, len, w);
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    for (const d of s.daggers) {
      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }

    for (const b of s.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }
  function drawSuperPizzaCutter3StarsBreakerBeamsFront(ctx) {
    const s = stateSuperPizzaCutter3StarsBreakerBeams;

    for (const b of s.blades) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.scale(b.scale, b.scale);

      ctx.globalAlpha = 1;
      ctx.drawImage(bladeCanvas, -1100, -1100);

      ctx.restore();
    }
    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.fill();

      ctx.restore();
    }

    if (s.t > 3) {
      for (let i = 0; i < 3; i++) {
        for (const sp of s.cutters[i].spokes) {
          ctx.save();

          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.angle);

          const isLethal = sp.t >= 4;

          for (let i = 0; i < (casualMode ? 6 : 8); i++) {
            ctx.rotate(Math.PI / (casualMode ? 3 : 4));

            const w = 90;
            const dx = mouse.x - sp.x;
            const dy = mouse.y - sp.y;

            const cos = Math.cos(
              -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
            );
            const sin = Math.sin(
              -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
            );

            const rx = dx * cos - dy * sin;
            const x = rx - BEAM_RADIUS;
            const len = BEAM_RADIUS * 2;

            if (isLethal) {
              ctx.globalAlpha = sp.t >= 4.75 ? (5 - sp.t) * 4 : 1;
              ctx.beginPath();
              ctx.fillStyle = "black";
              ctx.fillRect(Math.max(x, sp.offset), -w / 2, len, w);
            }
          }

          ctx.restore();
        }
      }
      for (const e of s.explosions) {
        const r = e.r * (1 - Math.pow(e.t, 5));
        const spikes = e.s;
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(e.rot * Math.PI * 2);
        ctx.fillStyle = "black";
        ctx.beginPath();
        for (let i = 0; i < spikes; i++) {
          const a = (i / spikes) * Math.PI * 2;
          const inner = r * 0.667;
          const outer = r * 0.833;
          ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
          ctx.lineTo(
            Math.cos(a + Math.PI / spikes) * outer,
            Math.sin(a + Math.PI / spikes) * outer,
          );
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      for (const c of s.crumbles) {
        ctx.save();

        ctx.translate(c.x, c.y);

        const alpha = c.t < 4 ? 0.5 : 1;
        ctx.globalAlpha = alpha;

        if (c.t < 4) {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
          grad.addColorStop(0, "black");
          grad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, c.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (c.r >= 0) {
          ctx.fillStyle = "black";
          ctx.beginPath();
          ctx.arc(0, 0, c.r, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }

    if (s.circle.active) {
      const c = s.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha = c.t < 11 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 11) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    for (const star of s.extraStars) {
      ctx.save();

      ctx.translate(star.x, star.y);
      ctx.rotate(star.angle);

      const isLethal = star.fireT !== undefined;

      const offset = isLethal
        ? star.fireT >= 0.5
          ? (star.fireT - 0.5) * 10000
          : 0
        : 0;

      const alpha =
        isLethal && star.fireT >= 0.75
          ? Math.max(0, (1 - star.fireT) / 0.25)
          : s.extraT >= 7 && s.extraT <= 11
            ? Math.max(0, (7.75 - s.extraT) / 0.75)
            : s.extraT <= 0.25
              ? s.extraT * 4
              : 1;

      ctx.globalAlpha = alpha;

      for (let i = 0; i < star.count; i++) {
        ctx.rotate((Math.PI * 2) / star.count);

        const len = 20000;
        const w = 25;

        const drawX = offset;

        if (isLethal) {
          ctx.fillStyle = "black";
          ctx.fillRect(drawX, -w / 2, len, w);
        } else {
          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0.5)");
          const middleAlpha =
            star.t < 2.083 ? 1 : Math.max(0.5, 1 - (star.t - 2.083) * 2);
          grad.addColorStop(0.5, `rgba(255,0,192,${middleAlpha})`);
          grad.addColorStop(1, "rgba(255,0,192,0.5)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, -w / 2, len, w);
        }
      }

      ctx.restore();
    }

    for (const d of s.daggers) {
      const spinDuration = 1.5;
      const moveDuration = 0.5;

      const indicatorAlpha =
        d.t >= spinDuration ? (d.t - spinDuration) / moveDuration : 0;

      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (indicatorAlpha > 0) {
        ctx.save();

        ctx.globalAlpha = indicatorAlpha;

        const len = 20000;
        const w = 1;
        const glow = 100;

        const drawX = 0;

        ctx.strokeStyle = "#ff00cccc";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.rect(drawX, -w / 2, len, w);
        ctx.stroke();

        ctx.restore();
      }

      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeCanvas, -1100, -1100);
      ctx.restore();
    }

    for (const b of s.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }

  const stateBitter3Stars = {
    spokes: [],
    t: 0,
    cycle: 0,
    spawned: false,
    cx: 0,
    cy: 0,

    circle: {
      t: 0,
      active: false,
      x: 0,
      y: 0,
    },
    extraStars: [],
    extraT: 0,
    extraSpawned: 0,
    lastAng: Math.random() * Math.PI * 2,
  };
  function enterBitter3Stars() {
    const cx = mouse.x + (Math.random() - 0.5) * 2000;
    const cy = mouse.y + (Math.random() - 0.5) * 2000;
    enterFixed(cx, cy, true, () => {
      stateBitter3Stars.spokes = [];
      stateBitter3Stars.t = 0;
      stateBitter3Stars.cycle = 0;
      stateBitter3Stars.spawned = false;
      stateBitter3Stars.cx = cx;
      stateBitter3Stars.cy = cy;
      stateBitter3Stars.circle = {
        t: 0,
        active: true,
        x: mouse.x,
        y: mouse.y,
      };
      stateBitter3Stars.extraStars = [];
      stateBitter3Stars.extraT = 0;
      stateBitter3Stars.extraSpawned = 0;
    });

    if (truePattern == false) showText("BITTER.");
  }
  function updateBitter3Stars(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateBitter3Stars;
    s.t += dt;
    s.extraT += dt;

    if (s.circle.active) {
      const c = s.circle;
      c.t += dt;
      if (c.t < (hardMode ? 11 : 8)) {
        c.r = (600 / (hardMode ? 11 : 8)) * c.t;
      } else {
        c.r -= dt * 800;
        if (c.r <= 0) {
          c.active = false;
        }
      }
      if (c.t >= (hardMode ? 11 : 8)) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const distSq = dx * dx + dy * dy;
        if (distSq <= c.r * c.r && c.t < (hardMode ? 11.1 : 8.1)) {
          checkDeath("Celestial");
        }
      }
    }

    const dx = mx - s.cx;
    const dy = my - s.cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxDist = 1800;
    if (dist > maxDist) {
      const nx = dx / dist;
      const ny = dy / dist;

      s.cx = mx - nx * maxDist;
      s.cy = my - ny * maxDist;

      enterFixed(s.cx, s.cy, false);
      for (const b of s.spokes) {
        if (b.t <= 2) {
          b.x = s.cx;
          b.y = s.cy;
        }
      }
    }

    if (!s.spawned && s.cycle < 3) {
      const counts = hardMode ? [6, 7, 8] : casualMode ? [3, 3, 3] : [4, 5, 6];
      s.spokes.push(spawnBitter(counts[s.cycle], stateBitter3Stars));
      s.spawned = true;
    }

    for (const b of s.spokes) {
      b.t += dt;

      const p = Math.min(b.t / 2, 1);
      let angle = b.baseAngle;
      angle += (b.t - 2) * Math.PI * b.dirAngle;
      b.angle = angle;

      const dx = mx - b.x;
      const dy = my - b.y;
      if (b.t >= 2 && !b.shot) {
        const len = Math.sqrt(dx * dx + dy * dy) || 1;

        b.dirX = dx / len;
        b.dirY = dy / len;

        b.shot = true;
      }
      if (b.t >= 2) {
        const speed = 1500;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (!b.turnLocked && dist <= 1100) {
          b.turnLocked = true;
        }
        const turnSpeed = b.turnLocked ? 0 : 1;

        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const targetX = dx / len;
        const targetY = dy / len;

        b.dirX += (targetX - b.dirX) * turnSpeed * dt;
        b.dirY += (targetY - b.dirY) * turnSpeed * dt;

        const dirLen = Math.sqrt(b.dirX * b.dirX + b.dirY * b.dirY) || 1;

        b.dirX /= dirLen;
        b.dirY /= dirLen;

        b.x += b.dirX * speed * dt;
        b.y += b.dirY * speed * dt;
      }

      if (b.t >= 2 && b.t <= 5) {
        for (let i = 0; i < b.count; i++) {
          const ang = b.angle + (i * Math.PI * 2) / b.count;

          const cos = Math.cos(-ang);
          const sin = Math.sin(-ang);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const front = dx * b.dirX + dy * b.dirY;

          const len = 1000;
          const w = 25;

          if (front > 0 && rx > 0 && rx < len && Math.abs(ry) < w / 2) {
            checkDeath("Celestial");
            break;
          }
        }
      }

      if (b.t > 5) b.active = false;
    }
    s.spokes = s.spokes.filter((b) => b.active);

    if (s.extraSpawned < 3 && s.extraT >= s.extraSpawned * 2.333) {
      s.extraStars.push({
        x: mouse.x,
        y: mouse.y,
        t: 0,
        locked: false,
        angle: s.lastAng,
        count: hardMode && phase == 4 ? 8 : casualMode ? 4 : 6,
      });
      playSound(
        `./ASSET/Sound/Enemies/Celestial/3Stars/Memory_Slash_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      s.lastAng += Math.random() * 0.2 + 0.2;
      s.extraSpawned++;
    } else if (
      s.extraSpawned == 3 &&
      s.extraT >= (hardMode ? 11 : 8) - 0.5 &&
      s.extraT <= (hardMode ? 11 : 8) - 0.5 + dt
    ) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/3Stars/Memory_Slash_Impact.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    for (const star of s.extraStars) {
      star.t += dt;

      if (!star.locked) {
        star.x = mouse.x;
        star.y = mouse.y;

        const duration = 2.333;
        const p = Math.min(star.t / duration, 1);
        const ease = 1 - (1 - p) * (1 - p);
        if (star.startAngle === undefined) {
          star.startAngle = star.angle;
          star.targetAngle =
            star.startAngle + Math.PI * 2 * (Math.random() < 0.5 ? 1 : -1);
        }
        star.angle =
          star.startAngle + (star.targetAngle - star.startAngle) * ease;

        if (star.t >= 2.333) {
          star.locked = true;
        }
      }

      if (s.extraT >= (hardMode ? 11 : 8)) {
        if (!star.fireT) shakeScreen();
        star.fireT = (star.fireT || 0) + dt;
      }

      if (star.fireT && star.fireT <= 0.1) {
        const dx = mouse.x - star.x;
        const dy = mouse.y - star.y;

        for (let i = 0; i < star.count; i++) {
          const ang = star.angle + (i * Math.PI * 2) / star.count;

          const cos = Math.cos(-ang);
          const sin = Math.sin(-ang);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 20000;
          const w = 25;

          if (rx > 0 && rx < len && Math.abs(ry) < w / 2) {
            checkDeath("Celestial");
            break;
          }
        }
      }
    }
    if (s.t >= 0.5 && s.t <= 0.5 + dt && s.cycle <= 2) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Bitter/Bitter_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    if (s.t >= 2) {
      s.t = 0;
      s.cycle++;
      if (s.cycle <= 3) {
        shakeScreen();
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Bitter/Bitter_Shoot.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
      s.spawned = false;
    }
  }
  function drawBitter3Stars(ctx) {
    // const camera = getCameraPos();
    // let bgAlpha = 0;
    // if (stateBitter3Stars.extraT < 1) {
    //   bgAlpha = stateBitter3Stars.extraT * 0.5;
    // } else if (stateBitter3Stars.extraT < 7) {
    //   bgAlpha = 0.5;
    // } else if (stateBitter3Stars.extraT < 8) {
    //   bgAlpha = (8 - stateBitter3Stars.extraT) * 0.5;
    // }
    // if (bgAlpha > 0) {
    //   ctx.save();
    //   ctx.globalAlpha = bgAlpha;
    //   ctx.fillStyle = "black";
    //   ctx.fillRect(camera.x, camera.y, window.innerWidth, window.innerHeight);
    //   ctx.restore();
    // }

    if (stateBitter3Stars.circle.active) {
      const c = stateBitter3Stars.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha =
        c.t < 7
          ? 0.5
          : c.t < (hardMode ? 11 : 8)
            ? Math.max(0, (2 / 3) * (7.75 - c.t))
            : 1;
      ctx.globalAlpha = alpha;

      if (c.t < (hardMode ? 11 : 8)) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (Number.isFinite(c.r)) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
    for (const star of stateBitter3Stars.extraStars) {
      ctx.save();

      ctx.translate(star.x, star.y);
      ctx.rotate(star.angle);

      const isLethal = star.fireT !== undefined;

      const offset = isLethal
        ? star.fireT >= 0.5
          ? (star.fireT - 0.5) * 10000
          : 0
        : 0;

      const alpha =
        isLethal && star.fireT >= 0.75
          ? Math.max(0, (1 - star.fireT) / 0.25)
          : stateBitter3Stars.extraT >= 7 &&
              stateBitter3Stars.extraT <= (hardMode ? 11 : 8)
            ? Math.max(0, (7.75 - stateBitter3Stars.extraT) / 0.75)
            : stateBitter3Stars.extraT <= 0.25
              ? stateBitter3Stars.extraT * 4
              : 1;

      ctx.globalAlpha = alpha;

      for (let i = 0; i < star.count; i++) {
        ctx.rotate((Math.PI * 2) / star.count);

        const len = 20000;
        const w = 25;

        const drawX = offset;

        if (isLethal) {
          const glow = 100;

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          const gradTop = ctx.createLinearGradient(
            drawX,
            -w / 2 - glow,
            drawX,
            -w / 2,
          );
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(
            drawX,
            w / 2,
            drawX,
            w / 2 + glow,
          );
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          ctx.beginPath();
          ctx.rect(drawX, -w / 2, len, w);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
    for (const b of stateBitter3Stars.spokes) {
      ctx.save();

      ctx.translate(b.x, b.y);
      drawBitterRect(ctx, b);
      ctx.rotate(b.angle);

      const isLethal = b.t >= 2;

      for (let i = 0; i < b.count; i++) {
        ctx.rotate((Math.PI * 2) / b.count);

        const len = Math.min(1000, b.t * 1000);
        const w = isLethal ? 25 : 50;

        if (isLethal) {
          ctx.globalAlpha = b.t >= 4.75 ? (5 - b.t) * 4 : 1;
          const drawX = 0;

          const glow = 100;

          const gradTop = ctx.createLinearGradient(0, -w / 2 - glow, 0, -w / 2);
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(0, w / 2, 0, w / 2 + glow);
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          const leftGrad = ctx.createLinearGradient(-glow, 0, 0, 0);
          leftGrad.addColorStop(0, "rgba(255,0,192,0)");
          leftGrad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = leftGrad;
          ctx.fillRect(-glow, -w / 2 - 1, glow, w + 2);

          const rightGrad = ctx.createLinearGradient(len, 0, len + glow, 0);
          rightGrad.addColorStop(0, "#ff00cc");
          rightGrad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = rightGrad;
          ctx.fillRect(len, -w / 2 - 1, glow, w + 2);

          const points = [
            [0, -w / 2, -0.9983, -1.0083],
            [len, -w / 2, -0.0017, -1.0083],
            [0, w / 2, -0.9983, 0.0083],
            [len, w / 2, -0.0017, 0.0083],
          ];
          for (const [x, y, ox, oy] of points) {
            const grad = ctx.createRadialGradient(x, y, 0, x, y, glow);

            grad.addColorStop(0, "#ff00cc");
            grad.addColorStop(1, "rgba(255,0,192,0)");

            ctx.fillStyle = grad;
            ctx.fillRect(x + ox * glow, y + oy * glow, glow, glow);
          }

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          ctx.rect(drawX, -w / 2, len, w);
          ctx.stroke();
        } else {
          ctx.globalAlpha =
            stateBitter3Stars.t < 0.25 && stateBitter3Stars.cycle == 0
              ? stateBitter3Stars.t * 3
              : 0.75;

          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0)");
          grad.addColorStop(0.45, "#ff00cc");
          grad.addColorStop(0.55, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(0, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
  }
  function drawBitter3StarsFront(ctx) {
    if (stateBitter3Stars.circle.active) {
      const c = stateBitter3Stars.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha = c.t < (hardMode ? 11 : 8) ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= (hardMode ? 11 : 8)) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    for (const star of stateBitter3Stars.extraStars) {
      ctx.save();

      ctx.translate(star.x, star.y);
      ctx.rotate(star.angle);

      const isLethal = star.fireT !== undefined;

      const offset = isLethal
        ? star.fireT >= 0.5
          ? (star.fireT - 0.5) * 10000
          : 0
        : 0;

      const alpha =
        isLethal && star.fireT >= 0.75
          ? Math.max(0, (1 - star.fireT) / 0.25)
          : stateBitter3Stars.extraT >= 7 &&
              stateBitter3Stars.extraT <= (hardMode ? 11 : 8)
            ? Math.max(0, (7.75 - stateBitter3Stars.extraT) / 0.75)
            : stateBitter3Stars.extraT <= 0.25
              ? stateBitter3Stars.extraT * 4
              : 1;

      ctx.globalAlpha = alpha;

      for (let i = 0; i < star.count; i++) {
        ctx.rotate((Math.PI * 2) / star.count);

        const len = 20000;
        const w = 25;

        const drawX = offset;

        if (isLethal) {
          ctx.fillStyle = "black";
          ctx.fillRect(drawX, -w / 2, len, w);
        } else {
          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0.5)");
          const middleAlpha =
            star.t < 2.083 ? 1 : Math.max(0.5, 1 - (star.t - 2.083) * 2);
          grad.addColorStop(0.5, `rgba(255,0,192,${middleAlpha})`);
          grad.addColorStop(1, "rgba(255,0,192,0.5)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
    for (const b of stateBitter3Stars.spokes) {
      ctx.save();

      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);

      const isLethal = b.t >= 2;

      for (let i = 0; i < b.count; i++) {
        ctx.rotate((Math.PI * 2) / b.count);

        const len = 1000;
        const w = isLethal ? 25 : 50;

        if (isLethal) {
          ctx.globalAlpha = b.t >= 4.75 ? (5 - b.t) * 4 : 1;
          const drawX = 0;

          ctx.fillStyle = "black";
          ctx.fillRect(drawX, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
  }

  const stateDeathInBloomCrumble = {
    t: 0,
    cx: 0,
    cy: 0,
    ex: 0,
    ey: 0,
    prevMx: 0,
    prevMy: 0,
    len: 20000,
    w: 625,
    active: false,
    particles: [],
    pTimer: 0,

    crumbleT: 0,
    circles: [],
    explosions: [],
  };
  function enterDeathInBloomCrumble() {
    const s = stateDeathInBloomCrumble;
    const cx = WORLD_WIDTH / 2;
    const cy = WORLD_HEIGHT / 2;
    const ang = Math.atan2(cy - mouse.y, cx - mouse.x);
    s.cx = mouse.x + Math.cos(ang) * 2000;
    s.cy = mouse.y + Math.sin(ang) * 2000;
    enterFixed(s.cx, s.cy, true, () => {
      s.t = 0;
      s.active = true;
      s.w = 625;
      s.angle = 0;
      s.prevAngle = 0;
      s.ex = mouse.x;
      s.ey = mouse.y;
      s.particles = [];
      s.pTimer = 0;
      s.crumbleT = 0;
      s.circles = [];
      s.explosions = [];
    });
    setGiftMultiplier(0.5);

    if (truePattern == false) showText("DEATH IN BLOOM.");
  }
  function updateDeathInBloomCrumble(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateDeathInBloomCrumble;

    s.t += dt;
    s.pTimer += dt;
    for (const e of s.explosions) e.t += dt;
    s.explosions = s.explosions.filter((e) => e.t < 1);

    const follow = 1 - Math.exp(-(hardMode ? 1 : 0.8) * dt);

    s.ex += (mx - s.ex) * follow;
    s.ey += (my - s.ey) * follow;

    const dx = s.ex - s.cx;
    const dy = s.ey - s.cy;

    s.angle += Math.atan2(dy, dx) - s.angle;
    const angleDelta = s.angle - s.prevAngle;
    s.prevAngle = s.angle;

    const mvx = mx - s.prevMx;
    const mvy = my - s.prevMy;
    s.prevMx = mx;
    s.prevMy = my;
    const bx = Math.cos(s.angle);
    const by = Math.sin(s.angle);
    const dir = mvx * bx + mvy * by;

    if (s.t < 22 && s.pTimer >= 0.02) {
      setGiftMultiplier(0.5);
      s.pTimer = 0;

      const spawnCount = 200;

      const nx = Math.cos(s.angle + Math.PI / 2);
      const ny = Math.sin(s.angle + Math.PI / 2);

      for (let i = 0; i < spawnCount; i++) {
        const angle = s.angle;
        const len = s.len;

        const t = Math.random();
        const along = t * len + 125;

        const forward = dir >= 0 ? 1 : -1;
        const edgeSide = Math.random() < 0.5 ? -1 : 1;
        const trailingOffset = (s.w / 2) * forward * edgeSide;
        const leadingOffset = (s.w / 1.5) * forward * edgeSide;
        const isLeading = Math.random() < 0.35;
        const spread = isLeading ? leadingOffset : trailingOffset;

        const px = s.cx + bx * along + nx * spread;
        const py = s.cy + by * along + ny * spread;

        if (s.t >= 5) {
          s.particles.push({
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * (s.t > 5 ? 1000 : 100),
            vy: (Math.random() - 0.5) * (s.t > 5 ? 1000 : 100),
            r: Math.random() * 40,
            t: 0,
            life: 0.25 + Math.random() * 0.25,
            active: true,
          });
        }

        if (s.t < 5 && Math.random() < 0.05) {
          const innerSpread = (Math.random() - 0.5) * s.w * 0.8;

          const px2 = s.cx + bx * along + nx * innerSpread;
          const py2 = s.cy + by * along + ny * innerSpread;

          const speed = 200 * (0.5 + Math.random() * 0.5);
          s.particles.push({
            x: px2,
            y: py2,
            vx: bx * speed,
            vy: by * speed,
            r: Math.random() * 40 + 40,
            t: 0,
            life: 0.5 + Math.random() * 0.5,
            active: true,
            ellipse: true,
          });
        }
      }
    }

    const cos = Math.cos(-s.angle);
    const sin = Math.sin(-s.angle);

    if (s.t >= 5) {
      if (s.t <= 22) shakeScreen();
      const mmx = mx - s.cx;
      const mmy = my - s.cy;

      const rx = mmx * cos - mmy * sin;
      const ry = mmx * sin + mmy * cos;

      if (rx > 0 && rx < s.len && Math.abs(ry) < s.w / 2 && s.active) {
        checkDeath("Celestial");
      }
    }

    s.crumbleT += dt;
    if (s.t >= 6 && s.crumbleT >= 2 && s.t < 22) {
      for (let i = 0; i < (casualMode ? 200 : 300); i++) {
        s.circles.push(spawnCircle(2));
      }
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      s.crumbleT = 0;
    }

    let needsCompact = false;
    for (const p of s.particles) {
      p.t += dt;

      if (p.ellipse) {
        const c = Math.cos(angleDelta);
        const sA = Math.sin(angleDelta);

        const rx = p.x - s.cx;
        const ry = p.y - s.cy;

        p.x = s.cx + rx * c - ry * sA;
        p.y = s.cy + rx * sA + ry * c;

        const rvx = p.vx;
        const rvy = p.vy;

        p.vx = rvx * c - rvy * sA;
        p.vy = rvx * sA + rvy * c;

        const accel = 200 * dt;
        p.vx += Math.cos(s.angle) * accel;
        p.vy += Math.sin(s.angle) * accel;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 5;

      if (p.t > p.life) {
        p.active = false;
        needsCompact = true;
      }

      const dx = p.x - s.cx;
      const dy = p.y - s.cy;

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfLen = s.len;
      const halfW = s.w / 2 + 100;

      if (Math.abs(rx) > halfLen || Math.abs(ry) > halfW) {
        p.active = false;
        needsCompact = true;
      }
    }
    if (needsCompact) compact(s.particles);

    if (s.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/DeathInBloom/Death_in_Bloom_Charge.ogg`,
        1.1,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 5 && s.t <= 5 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/DeathInBloom/Death_in_Bloom_Firing.ogg`,
        0.706,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    if (s.t >= 5 && s.t < 22) {
      s.w = Math.random() * 50 + 575;
    }
    if (s.t >= 22) {
      s.w -= dt * 1000;
      if (s.w <= 0 && s.active) {
        s.w = 0;
        setGiftMultiplier(1);
        s.active = false;
      }
    }

    let needsCompactCrumble = false;
    for (const c of s.circles) {
      c.t += dt;

      if (c.t < 2) {
        const dx = mx - c.tx;
        const dy = my - c.ty;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.tx += dx * followAmount;
        c.ty += dy * followAmount;
        const p = c.t / 2;

        const eased = 1 - (1 - p) * (1 - p);

        c.x = c.sx + (c.tx - c.sx) * eased;
        c.y = c.sy + (c.ty - c.sy) * eased;
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = c.targetR * eased;
      } else if (c.t < 2) {
        c.r = c.targetR;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          if (s.circles.indexOf(c) == 0) {
            playSound(
              `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
              0.9,
              undefined,
              undefined,
              undefined,
              "50",
            );
          }
          s.explosions.push({
            x: c.x,
            y: c.y,
            r: c.targetR,
            t: 0,
            rot: Math.random(),
            s: Math.floor(10 + Math.random() * 11),
          });
        }
        c.r = c.targetR * (1 - Math.min(c.t - 2, 1));
        if (c.r <= 0) {
          c.active = false;
          needsCompactCrumble = true;
        }
      }

      if (c.t >= 2 && c.t <= 2.1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        if (dx * dx + dy * dy <= c.r * c.r) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompactCrumble) compact(s.circles);
  }
  function drawDeathInBloomCrumble(ctx) {
    const s = stateDeathInBloomCrumble;

    if (s.active) {
      if (!uldm) {
        for (const p of s.particles) {
          ctx.save();

          ctx.globalAlpha = (s.t > 5 ? 1 : 0.2) * (s.t < 0.25 ? s.t * 4 : 1);

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          if (!p.ellipse) {
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

            ctx.strokeStyle = "#ff00cc";
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          ctx.restore();
        }
      }

      ctx.save();

      const forwardOffset = 125;
      const ox = s.cx + Math.cos(s.angle) * forwardOffset;
      const oy = s.cy + Math.sin(s.angle) * forwardOffset;
      ctx.translate(ox, oy);
      ctx.rotate(s.angle);

      const dx = mouse.x - s.cx;
      const dy = mouse.y - s.cy;

      const cos = Math.cos(-s.angle);
      const sin = Math.sin(-s.angle);

      const rx = dx * cos - dy * sin;
      const x = rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;
      const randLineWidth = 0;

      const isLethal = s.t >= 5;

      ctx.save();
      if (isLethal) {
        const alpha = s.t < 0.25 ? s.t * 4 : 1;

        const glowLen = 1500;
        const glowWidth = s.w * 1.1;

        ctx.scale(1, glowWidth / glowLen);

        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, glowLen);
        grad.addColorStop(0, "#ff00cc");
        grad.addColorStop(0.5, "#ff00cc");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.globalAlpha = (Math.random() * 0.25 + 0.75) * alpha;
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.arc(0, 0, glowLen, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(-randLineWidth / 2, -s.w / 2 - randLineWidth / 2);
      ctx.lineTo(-randLineWidth / 2, s.w / 2 + randLineWidth / 2);
      ctx.lineTo(-forwardOffset - randLineWidth / 2, 0);
      ctx.closePath();

      if (isLethal) {
        ctx.fillStyle = "#ff00cc";
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      }

      ctx.restore();

      if (!isLethal) {
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.rect(Math.max(x, 0), -s.w / 2, len, s.w);
        ctx.stroke();

        ctx.fillStyle = "black";
      }

      const edgeOffset = s.w / 2;
      const glowSize = 400;

      ctx.save();
      ctx.globalAlpha =
        (isLethal ? Math.random() * 0.25 + 0.5 : 0.05) *
        (s.t < 0.25 ? s.t * 4 : 1);

      let grad = ctx.createLinearGradient(
        0,
        -edgeOffset - glowSize,
        0,
        -edgeOffset,
      );
      grad.addColorStop(0, "rgba(255,0,192,0)");
      grad.addColorStop(1, "#ff00cc");

      ctx.fillStyle = grad;
      ctx.fillRect(Math.max(x, 0), -edgeOffset - glowSize, len, glowSize);

      let grad2 = ctx.createLinearGradient(
        0,
        edgeOffset,
        0,
        edgeOffset + glowSize,
      );
      grad2.addColorStop(0, "#ff00cc");
      grad2.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = grad2;
      ctx.fillRect(Math.max(x, 0), edgeOffset, len, glowSize);

      ctx.restore();

      ctx.restore();
    }

    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2 && c.r >= 0) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
  }
  function drawDeathInBloomCrumbleFront(ctx) {
    const s = stateDeathInBloomCrumble;

    if (s.active) {
      ctx.save();

      const forwardOffset = 125;
      const ox = s.cx + Math.cos(s.angle) * forwardOffset;
      const oy = s.cy + Math.sin(s.angle) * forwardOffset;
      ctx.translate(ox, oy);
      ctx.rotate(s.angle);

      const dx = mouse.x - s.cx;
      const dy = mouse.y - s.cy;

      const cos = Math.cos(-s.angle);
      const sin = Math.sin(-s.angle);

      const rx = dx * cos - dy * sin;
      const x = rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      const isLethal = s.t >= 5;

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(0.25, -s.w / 2);
      ctx.lineTo(0.25, s.w / 2);
      ctx.lineTo(-forwardOffset, 0);
      ctx.closePath();

      if (isLethal) {
        ctx.fillStyle = "black";
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      } else {
        ctx.fillStyle = "#ff00cc";
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      }

      ctx.restore();

      if (!isLethal) {
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "black";
      }

      const edgeOffset = s.w / 2;
      const glowSize = 400;

      ctx.save();
      ctx.globalAlpha = (isLethal ? 0.25 : 0) * (s.t < 0.25 ? s.t * 4 : 1);
      ctx.fillStyle = "#ff00cc";
      const w = s.w * (Math.random() + 1);
      ctx.fillRect(Math.max(x, 0), -w / 2, len, w);
      ctx.restore();
      ctx.fillRect(Math.max(x, 0), -s.w / 2, len, s.w);

      ctx.restore();
      if (!uldm) {
        for (const p of s.particles) {
          ctx.save();

          ctx.globalAlpha = (s.t > 5 ? 1 : 0.2) * (s.t < 0.25 ? s.t * 4 : 1);
          ctx.fillStyle = "black";

          if (s.t < 5 && p.ellipse) {
            ctx.save();
            ctx.globalAlpha = 0.5 * (s.t < 0.25 ? s.t * 4 : 1);
            const angle = s.angle;
            const long = p.r * 0.5;
            const short = p.r * 0.1;

            ctx.beginPath();
            ctx.ellipse(p.x, p.y, long, short, angle, 0, Math.PI * 2);

            ctx.strokeStyle = "#ff00cc";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = "black";
            ctx.fill();
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      ctx.restore();
    }

    for (const e of s.explosions) {
      const r = e.r * (1 - Math.pow(e.t, 5));
      const spikes = e.s;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot * Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2;
        const inner = r * 0.667;
        const outer = r * 0.833;
        ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(
          Math.cos(a + Math.PI / spikes) * outer,
          Math.sin(a + Math.PI / spikes) * outer,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.r >= 0) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  const stateDeathInBloomCrumbleBreakerBeams = {
    t: 0,
    cx: 0,
    cy: 0,
    ex: 0,
    ey: 0,
    prevMx: 0,
    prevMy: 0,
    len: 20000,
    w: 625,
    active: false,
    particles: [],
    pTimer: 0,

    crumbleT: 0,
    circles: [],
    explosions: [],

    daggers: [],

    beams: [],
    timer: 0,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),
  };
  function enterDeathInBloomCrumbleBreakerBeams() {
    const s = stateDeathInBloomCrumbleBreakerBeams;
    const cx = WORLD_WIDTH / 2;
    const cy = WORLD_HEIGHT / 2;
    const ang = Math.atan2(cy - mouse.y, cx - mouse.x);
    s.cx = mouse.x + Math.cos(ang) * 2000;
    s.cy = mouse.y + Math.sin(ang) * 2000;
    enterFixed(s.cx, s.cy, true, () => {
      s.t = 0;
      s.active = true;
      s.w = 625;
      s.angle = 0;
      s.prevAngle = 0;
      s.ex = mouse.x;
      s.ey = mouse.y;
      s.particles = [];
      s.pTimer = 0;
      s.crumbleT = 0;
      s.circles = [];
      s.explosions = [];

      const dir = Math.random() < 0.5 ? 1 : -1;
      s.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        s.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }

      s.beams = [];
      s.timer = 0;
      s.prevMx = mouse.x;
      s.prevMy = mouse.y;
      s.predDirX = Math.cos(Math.random() * Math.PI * 2);
      s.predDirY = Math.sin(Math.random() * Math.PI * 2);
      s.change = false;
    });
    setGiftMultiplier(0.5);
  }
  function updateDeathInBloomCrumbleBreakerBeams(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateDeathInBloomCrumbleBreakerBeams;

    s.t += dt;
    s.pTimer += dt;
    for (const e of s.explosions) e.t += dt;
    s.explosions = s.explosions.filter((e) => e.t < 1);

    const follow = 1 - Math.exp(-(hardMode ? 1 : 0.8) * dt);

    s.ex += (mx - s.ex) * follow;
    s.ey += (my - s.ey) * follow;

    const dx = s.ex - s.cx;
    const dy = s.ey - s.cy;

    s.angle += Math.atan2(dy, dx) - s.angle;
    const angleDelta = s.angle - s.prevAngle;
    s.prevAngle = s.angle;

    const mvx = mx - s.prevMx;
    const mvy = my - s.prevMy;
    s.prevMx = mx;
    s.prevMy = my;
    const bx = Math.cos(s.angle);
    const by = Math.sin(s.angle);
    const dir = mvx * bx + mvy * by;

    if (s.t < 22 && s.pTimer >= 0.02) {
      setGiftMultiplier(0.5);
      s.pTimer = 0;

      const spawnCount = 200;

      const nx = Math.cos(s.angle + Math.PI / 2);
      const ny = Math.sin(s.angle + Math.PI / 2);

      for (let i = 0; i < spawnCount; i++) {
        const angle = s.angle;
        const len = s.len;

        const t = Math.random();
        const along = t * len + 125;

        const forward = dir >= 0 ? 1 : -1;
        const edgeSide = Math.random() < 0.5 ? -1 : 1;
        const trailingOffset = (s.w / 2) * forward * edgeSide;
        const leadingOffset = (s.w / 1.5) * forward * edgeSide;
        const isLeading = Math.random() < 0.35;
        const spread = isLeading ? leadingOffset : trailingOffset;

        const px = s.cx + bx * along + nx * spread;
        const py = s.cy + by * along + ny * spread;

        if (s.t >= 5) {
          s.particles.push({
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * (s.t > 5 ? 1000 : 100),
            vy: (Math.random() - 0.5) * (s.t > 5 ? 1000 : 100),
            r: Math.random() * 40,
            t: 0,
            life: 0.25 + Math.random() * 0.25,
            active: true,
          });
        }

        if (s.t < 5 && Math.random() < 0.05) {
          const innerSpread = (Math.random() - 0.5) * s.w * 0.8;

          const px2 = s.cx + bx * along + nx * innerSpread;
          const py2 = s.cy + by * along + ny * innerSpread;

          const speed = 200 * (0.5 + Math.random() * 0.5);
          s.particles.push({
            x: px2,
            y: py2,
            vx: bx * speed,
            vy: by * speed,
            r: Math.random() * 40 + 40,
            t: 0,
            life: 0.5 + Math.random() * 0.5,
            active: true,
            ellipse: true,
          });
        }
      }
    }

    const cos = Math.cos(-s.angle);
    const sin = Math.sin(-s.angle);

    if (s.t >= 5) {
      if (s.t <= 22) shakeScreen();
      const mmx = mx - s.cx;
      const mmy = my - s.cy;

      const rx = mmx * cos - mmy * sin;
      const ry = mmx * sin + mmy * cos;

      if (rx > 0 && rx < s.len && Math.abs(ry) < s.w / 2 && s.active) {
        checkDeath("Celestial");
      }
    }

    s.crumbleT += dt;
    if (s.t >= 6 && s.crumbleT >= 2 && s.t < 22) {
      for (let i = 0; i < (casualMode ? 200 : 300); i++) {
        s.circles.push(spawnCircle(2));
      }
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      s.crumbleT = 0;
    }

    let needsCompact = false;
    for (const p of s.particles) {
      p.t += dt;

      if (p.ellipse) {
        const c = Math.cos(angleDelta);
        const sA = Math.sin(angleDelta);

        const rx = p.x - s.cx;
        const ry = p.y - s.cy;

        p.x = s.cx + rx * c - ry * sA;
        p.y = s.cy + rx * sA + ry * c;

        const rvx = p.vx;
        const rvy = p.vy;

        p.vx = rvx * c - rvy * sA;
        p.vy = rvx * sA + rvy * c;

        const accel = 200 * dt;
        p.vx += Math.cos(s.angle) * accel;
        p.vy += Math.sin(s.angle) * accel;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 5;

      if (p.t > p.life) {
        p.active = false;
        needsCompact = true;
      }

      const dx = p.x - s.cx;
      const dy = p.y - s.cy;

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfLen = s.len;
      const halfW = s.w / 2 + 100;

      if (Math.abs(rx) > halfLen || Math.abs(ry) > halfW) {
        p.active = false;
        needsCompact = true;
      }
    }
    if (needsCompact) compact(s.particles);

    if (s.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/DeathInBloom/Death_in_Bloom_Charge.ogg`,
        1.1,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 5 && s.t <= 5 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/DeathInBloom/Death_in_Bloom_Firing.ogg`,
        0.706,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    if (s.t >= 5 && s.t < 22) {
      s.w = Math.random() * 50 + 575;
    }
    if (s.t >= 22) {
      s.w -= dt * 1000;
      if (s.w <= 0 && s.active) {
        s.w = 0;
        setGiftMultiplier(1);
        s.active = false;
      }
    }

    let needsCompactCrumble = false;
    for (const c of s.circles) {
      c.t += dt;

      if (c.t < 2) {
        const dx = mx - c.tx;
        const dy = my - c.ty;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.tx += dx * followAmount;
        c.ty += dy * followAmount;
        const p = c.t / 2;

        const eased = 1 - (1 - p) * (1 - p);

        c.x = c.sx + (c.tx - c.sx) * eased;
        c.y = c.sy + (c.ty - c.sy) * eased;
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = c.targetR * eased;
      } else if (c.t < 2) {
        c.r = c.targetR;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          if (s.circles.indexOf(c) == 0) {
            playSound(
              `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
              0.9,
              undefined,
              undefined,
              undefined,
              "50",
            );
          }
          s.explosions.push({
            x: c.x,
            y: c.y,
            r: c.targetR,
            t: 0,
            rot: Math.random(),
            s: Math.floor(10 + Math.random() * 11),
          });
        }
        c.r = c.targetR * (1 - Math.min(c.t - 2, 1));
        if (c.r <= 0) {
          c.active = false;
          needsCompactCrumble = true;
        }
      }

      if (c.t >= 2 && c.t <= 2.1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        if (dx * dx + dy * dy <= c.r * c.r) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompactCrumble) compact(s.circles);

    if (
      (s.t >= 5 && s.t <= 5 + dt) ||
      (s.t >= 10 && s.t <= 10 + dt) ||
      (s.t >= 15 && s.t <= 15 + dt)
    ) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      s.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        s.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }
    }

    for (const d of s.daggers) {
      d.t += dt;

      const spinDuration = 1.5;
      const moveDuration = 0.5;

      if (s.daggers.indexOf(d) === 0) {
        if (d.t >= 0.5 && d.t <= 0.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Spawn.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 1.5 && d.t <= 1.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Aim.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 2.5 && d.t <= 2.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Fire.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
      }

      if (d.t <= spinDuration) {
        const p = d.t / spinDuration;
        d.angle = d.startAngle + (d.targetAngle - d.startAngle) * p;

        d.cx = mx;
        d.cy = my;
        d.radius = 200;

        d.worldX = d.cx + Math.cos(d.angle) * d.radius;
        d.worldY = d.cy + Math.sin(d.angle) * d.radius;
      } else {
        if (!d.transitionInit) {
          d.transitionInit = true;

          const dirX = s.lastDirX ?? 0;
          const dirY = s.lastDirY ?? -1;

          const backDist = 150;
          d.targetCX = mx - dirX * backDist;
          d.targetCY = my - dirY * backDist;

          const spread = (10 * Math.PI) / 180;
          const index = s.daggers.indexOf(d);
          d.offset = (index - (hardMode && phase == 4 ? 2 : 1.5)) * spread;

          d.startCX = d.worldX;
          d.startCY = d.worldY;
          d.startAngle = d.angle;
        }

        const p = Math.min((d.t - spinDuration) / moveDuration, 1);

        const ease = 1 - (1 - p) * (1 - p);

        d.cx = d.startCX + (d.targetCX - d.startCX) * ease;
        d.cy = d.startCY + (d.targetCY - d.startCY) * ease;

        if (d.t < 2.5) {
          d.angle = Math.atan2(my - d.cy, mx - d.cx) + d.offset;
        }

        d.radius = 0;

        const slashStart = 2.5 + d.delay;

        if (d.t >= slashStart && !d.slashing) {
          d.slashing = true;
          d.slashT = 0;
          d.slashInit = false;
        }

        if (d.slashing) {
          d.slashT += dt;

          const slashDuration = 1;
          const p = Math.min(d.slashT / slashDuration, 1);

          const slashDist = 1000;

          if (!d.slashInit) {
            d.slashInit = true;
            shakeScreen();

            d.slashStartX = d.cx;
            d.slashStartY = d.cy;

            d.slashAngle = d.angle;
          }

          d.cx = d.slashStartX + Math.cos(d.slashAngle) * slashDist * p;

          d.cy = d.slashStartY + Math.sin(d.slashAngle) * slashDist * p;

          const dx = mx - d.cx;
          const dy = my - d.cy;

          const cos = Math.cos(-d.angle);
          const sin = Math.sin(-d.angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 140;
          const w = 60;

          if (rx > -40 && rx < len && Math.abs(ry) < w / 2 && d.slashT < 1) {
            checkDeath("Celestial");
          }
        }
      }
    }

    if (
      (s.timer >= 4.5 && s.timer <= 4.5 + dt) ||
      (s.timer >= 9.5 && s.timer <= 9.5 + dt) ||
      (s.timer >= 14.5 && s.timer <= 14.5 + dt) ||
      (s.timer >= 19.5 && s.timer <= 19.5 + dt)
    ) {
      changeEnemy(Celestial_FinalSwing);
    }
    const moveLen = Math.hypot(mvx, mvy);
    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      s.predDirX += (tx - s.predDirX) * Math.min(1, dt * turnSpeed);
      s.predDirY += (ty - s.predDirY) * Math.min(1, dt * turnSpeed);

      const d = Math.hypot(s.predDirX, s.predDirY) || 1;

      s.predDirX /= d;
      s.predDirY /= d;
    }
    const predictionDistance = 100;
    const px = mx + s.predDirX * predictionDistance;
    const py = my + s.predDirY * predictionDistance;
    if (
      ((s.timer >= 4 && s.timer <= 5) ||
        (s.timer >= 9 && s.timer <= 10) ||
        (s.timer >= 14 && s.timer <= 15) ||
        (s.timer >= 19 && s.timer <= 20)) &&
      s.beams.length == 0
    ) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Slash/Silence_Slash.ogg`,
        0.8,
        undefined,
        undefined,
        undefined,
        "50",
      );
      const base =
        Math.atan2(s.predDirY, s.predDirX) +
        ((Math.random() - 0.5) * Math.PI) / 3;
      if (hardMode && phase == 4) {
        const spread = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread3 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();
        const spread4 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread4, 1.25));
      } else {
        const spread = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread3 = Math.PI / 2.571 + (Math.PI / 4.5) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
      }
    }
    s.timer += dt;
    let needsCompactSlash = false;
    for (const b of s.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        if (!b.shake) {
          b.shake = true;
          shakeScreen();
        }
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompactSlash = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompactSlash) compact(s.beams);
  }
  function drawDeathInBloomCrumbleBreakerBeams(ctx) {
    const s = stateDeathInBloomCrumbleBreakerBeams;

    if (s.active) {
      if (!uldm) {
        for (const p of s.particles) {
          ctx.save();

          ctx.globalAlpha = (s.t > 5 ? 1 : 0.2) * (s.t < 0.25 ? s.t * 4 : 1);

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          if (!p.ellipse) {
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

            ctx.strokeStyle = "#ff00cc";
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          ctx.restore();
        }
      }

      ctx.save();

      const forwardOffset = 125;
      const ox = s.cx + Math.cos(s.angle) * forwardOffset;
      const oy = s.cy + Math.sin(s.angle) * forwardOffset;
      ctx.translate(ox, oy);
      ctx.rotate(s.angle);

      const dx = mouse.x - s.cx;
      const dy = mouse.y - s.cy;

      const cos = Math.cos(-s.angle);
      const sin = Math.sin(-s.angle);

      const rx = dx * cos - dy * sin;
      const x = rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;
      const randLineWidth = 0;

      const isLethal = s.t >= 5;

      ctx.save();
      if (isLethal) {
        const alpha = s.t < 0.25 ? s.t * 4 : 1;

        const glowLen = 1500;
        const glowWidth = s.w * 1.1;

        ctx.scale(1, glowWidth / glowLen);

        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, glowLen);
        grad.addColorStop(0, "#ff00cc");
        grad.addColorStop(0.5, "#ff00cc");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.globalAlpha = (Math.random() * 0.25 + 0.75) * alpha;
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.arc(0, 0, glowLen, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(-randLineWidth / 2, -s.w / 2 - randLineWidth / 2);
      ctx.lineTo(-randLineWidth / 2, s.w / 2 + randLineWidth / 2);
      ctx.lineTo(-forwardOffset - randLineWidth / 2, 0);
      ctx.closePath();

      if (isLethal) {
        ctx.fillStyle = "#ff00cc";
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      }

      ctx.restore();

      if (!isLethal) {
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.rect(Math.max(x, 0), -s.w / 2, len, s.w);
        ctx.stroke();

        ctx.fillStyle = "black";
      }

      const edgeOffset = s.w / 2;
      const glowSize = 400;

      ctx.save();
      ctx.globalAlpha =
        (isLethal ? Math.random() * 0.25 + 0.5 : 0.05) *
        (s.t < 0.25 ? s.t * 4 : 1);

      let grad = ctx.createLinearGradient(
        0,
        -edgeOffset - glowSize,
        0,
        -edgeOffset,
      );
      grad.addColorStop(0, "rgba(255,0,192,0)");
      grad.addColorStop(1, "#ff00cc");

      ctx.fillStyle = grad;
      ctx.fillRect(Math.max(x, 0), -edgeOffset - glowSize, len, glowSize);

      let grad2 = ctx.createLinearGradient(
        0,
        edgeOffset,
        0,
        edgeOffset + glowSize,
      );
      grad2.addColorStop(0, "#ff00cc");
      grad2.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = grad2;
      ctx.fillRect(Math.max(x, 0), edgeOffset, len, glowSize);

      ctx.restore();

      ctx.restore();
    }

    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2 && c.r >= 0) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }

    for (const d of s.daggers) {
      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }

    for (const b of s.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }
  function drawDeathInBloomCrumbleBreakerBeamsFront(ctx) {
    const s = stateDeathInBloomCrumbleBreakerBeams;

    if (s.active) {
      ctx.save();

      const forwardOffset = 125;
      const ox = s.cx + Math.cos(s.angle) * forwardOffset;
      const oy = s.cy + Math.sin(s.angle) * forwardOffset;
      ctx.translate(ox, oy);
      ctx.rotate(s.angle);

      const dx = mouse.x - s.cx;
      const dy = mouse.y - s.cy;

      const cos = Math.cos(-s.angle);
      const sin = Math.sin(-s.angle);

      const rx = dx * cos - dy * sin;
      const x = rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      const isLethal = s.t >= 5;

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(0.25, -s.w / 2);
      ctx.lineTo(0.25, s.w / 2);
      ctx.lineTo(-forwardOffset, 0);
      ctx.closePath();

      if (isLethal) {
        ctx.fillStyle = "black";
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      } else {
        ctx.fillStyle = "#ff00cc";
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      }

      ctx.restore();

      if (!isLethal) {
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "black";
      }

      const edgeOffset = s.w / 2;
      const glowSize = 400;

      ctx.save();
      ctx.globalAlpha = (isLethal ? 0.25 : 0) * (s.t < 0.25 ? s.t * 4 : 1);
      ctx.fillStyle = "#ff00cc";
      const w = s.w * (Math.random() + 1);
      ctx.fillRect(Math.max(x, 0), -w / 2, len, w);
      ctx.restore();
      ctx.fillRect(Math.max(x, 0), -s.w / 2, len, s.w);

      ctx.restore();
      if (!uldm) {
        for (const p of s.particles) {
          ctx.save();

          ctx.globalAlpha = (s.t > 5 ? 1 : 0.2) * (s.t < 0.25 ? s.t * 4 : 1);
          ctx.fillStyle = "black";

          if (s.t < 5 && p.ellipse) {
            ctx.save();
            ctx.globalAlpha = 0.5 * (s.t < 0.25 ? s.t * 4 : 1);
            const angle = s.angle;
            const long = p.r * 0.5;
            const short = p.r * 0.1;

            ctx.beginPath();
            ctx.ellipse(p.x, p.y, long, short, angle, 0, Math.PI * 2);

            ctx.strokeStyle = "#ff00cc";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = "black";
            ctx.fill();
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      ctx.restore();
    }

    for (const e of s.explosions) {
      const r = e.r * (1 - Math.pow(e.t, 5));
      const spikes = e.s;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot * Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2;
        const inner = r * 0.667;
        const outer = r * 0.833;
        ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(
          Math.cos(a + Math.PI / spikes) * outer,
          Math.sin(a + Math.PI / spikes) * outer,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.r >= 0) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    for (const d of s.daggers) {
      const spinDuration = 1.5;
      const moveDuration = 0.5;

      const indicatorAlpha =
        d.t >= spinDuration ? (d.t - spinDuration) / moveDuration : 0;

      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (indicatorAlpha > 0) {
        ctx.save();

        ctx.globalAlpha = indicatorAlpha;

        const len = 20000;
        const w = 1;
        const glow = 100;

        const drawX = 0;

        ctx.strokeStyle = "#ff00cccc";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.rect(drawX, -w / 2, len, w);
        ctx.stroke();

        ctx.restore();
      }

      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeCanvas, -1100, -1100);
      ctx.restore();
    }

    for (const b of s.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }

  const stateImplosionBreaker = {
    circles: [],
    spawnTimer: 0,
    spawned: 0,

    daggers: [],
  };
  function enterImplosionBreaker() {
    enterOrbit(() => {
      stateImplosionBreaker.circles = [];
      stateImplosionBreaker.spawnTimer = 0;
      stateImplosionBreaker.spawned = 0;

      const dir = Math.random() < 0.5 ? 1 : -1;
      stateImplosionBreaker.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        stateImplosionBreaker.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }
    });
  }
  function updateImplosionBreaker(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateImplosionBreaker;

    if (!s.prevMouse) {
      s.prevMouse = { x: mx, y: my };
    }
    const vx = mx - s.prevMouse.x;
    const vy = my - s.prevMouse.y;
    s.prevMouse.x = mx;
    s.prevMouse.y = my;
    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      s.lastDirX = vx / len;
      s.lastDirY = vy / len;
    }

    s.spawnTimer += dt;

    const interval = 1 / 15;
    while (s.spawnTimer >= interval && s.spawned < 15) {
      s.spawnTimer -= interval;
      s.spawned++;
      s.circles.push(spawnImplosionCircle());
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Charge.ogg`,
        1.5,
        undefined,
        undefined,
        undefined,
        true,
      );
    }

    let needsCompact = false;
    for (const c of s.circles) {
      c.t += dt;
      c.rotation += dt * (c.phase === 2 ? 24 : (Math.PI * 2) / 1.5);
      if (c.phase <= 1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.x += dx * followAmount;
        c.y += dy * followAmount;
      }
      c.opacity += dt * 4;

      if (c.t < 0.25) {
        c.r = 5;
      } else if (c.t < 1.5) {
        const p = (c.t - 0.25) / 1.25;
        const eased = p * p * (3 - 2 * p);
        c.r = c.targetR * eased;
        c.phase = 1;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Explode_${1 + Math.floor(Math.random() * 3)}.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            true,
          );
        }
        if (c.phase < 2) {
          c.burstT = 0;
        }
        c.phase = 2;
        c.burstT += dt;
        c.r -= dt * 600;
        if (c.r <= 0) {
          c.active = false;
          needsCompact = true;
        }
      }

      if (c.phase === 2) {
        const dx = mx - c.x;
        const dy = my - c.y;

        const hitR = c.r;

        if (dx * dx + dy * dy <= hitR * hitR && c.burstT < 0.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompact) compact(s.circles);

    for (const d of s.daggers) {
      d.t += dt;

      const spinDuration = 1.5;
      const moveDuration = 0.5;

      if (s.daggers.indexOf(d) === 0) {
        if (d.t >= 0.5 && d.t <= 0.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Spawn.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 1.5 && d.t <= 1.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Aim.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 2.5 && d.t <= 2.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Fire.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
      }

      if (d.t <= spinDuration) {
        const p = d.t / spinDuration;
        d.angle = d.startAngle + (d.targetAngle - d.startAngle) * p;

        d.cx = mx;
        d.cy = my;
        d.radius = 200;

        d.worldX = d.cx + Math.cos(d.angle) * d.radius;
        d.worldY = d.cy + Math.sin(d.angle) * d.radius;
      } else {
        if (!d.transitionInit) {
          d.transitionInit = true;

          const dirX = s.lastDirX ?? 0;
          const dirY = s.lastDirY ?? -1;

          const backDist = 150;
          d.targetCX = mx - dirX * backDist;
          d.targetCY = my - dirY * backDist;

          const spread = (10 * Math.PI) / 180;
          const index = s.daggers.indexOf(d);
          d.offset = (index - (hardMode && phase == 4 ? 2 : 1.5)) * spread;

          d.startCX = d.worldX;
          d.startCY = d.worldY;
          d.startAngle = d.angle;
        }

        const p = Math.min((d.t - spinDuration) / moveDuration, 1);

        const ease = 1 - (1 - p) * (1 - p);

        d.cx = d.startCX + (d.targetCX - d.startCX) * ease;
        d.cy = d.startCY + (d.targetCY - d.startCY) * ease;

        if (d.t < 2.5) {
          d.angle = Math.atan2(my - d.cy, mx - d.cx) + d.offset;
        }

        d.radius = 0;

        const slashStart = 2.5 + d.delay;

        if (d.t >= slashStart && !d.slashing) {
          d.slashing = true;
          d.slashT = 0;
          d.slashInit = false;
        }

        if (d.slashing) {
          d.slashT += dt;

          const slashDuration = 1;
          const p = Math.min(d.slashT / slashDuration, 1);

          const slashDist = 1000;

          if (!d.slashInit) {
            d.slashInit = true;
            shakeScreen();

            d.slashStartX = d.cx;
            d.slashStartY = d.cy;

            d.slashAngle = d.angle;
          }

          d.cx = d.slashStartX + Math.cos(d.slashAngle) * slashDist * p;

          d.cy = d.slashStartY + Math.sin(d.slashAngle) * slashDist * p;

          const dx = mx - d.cx;
          const dy = my - d.cy;

          const cos = Math.cos(-d.angle);
          const sin = Math.sin(-d.angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 140;
          const w = 60;

          if (rx > -40 && rx < len && Math.abs(ry) < w / 2 && d.slashT < 1) {
            checkDeath("Celestial");
          }
        }
      }
    }
  }
  function drawImplosionBreaker(ctx) {
    const s = stateImplosionBreaker;
    for (const c of s.circles) drawImplosionCircleBack(ctx, c);
    for (const d of stateImplosionBreaker.daggers) {
      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }
  }
  function drawImplosionBreakerFront(ctx) {
    for (const c of stateImplosionBreaker.circles)
      drawImplosionCircleFront(ctx, c);
    for (const d of stateImplosionBreaker.daggers) {
      const spinDuration = 1.5;
      const moveDuration = 0.5;

      const indicatorAlpha =
        d.t >= spinDuration ? (d.t - spinDuration) / moveDuration : 0;

      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (indicatorAlpha > 0) {
        ctx.save();

        ctx.globalAlpha = indicatorAlpha;

        const len = 20000;
        const w = 1;
        const glow = 100;

        const drawX = 0;

        ctx.strokeStyle = "#ff00cccc";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.rect(drawX, -w / 2, len, w);
        ctx.stroke();

        ctx.restore();
      }

      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeCanvas, -1100, -1100);
      ctx.restore();
    }
  }

  const stateImplosionBreaker3Stars = {
    circles: [],
    spawnTimer: 0,
    spawned: 0,

    daggers: [],

    circle: {
      t: 0,
      active: false,
      x: 0,
      y: 0,
    },
    extraStars: [],
    extraT: 0,
    extraSpawned: 0,
    lastAng: Math.random() * Math.PI * 2,
  };
  function enterImplosionBreaker3Stars() {
    enterOrbit(() => {
      stateImplosionBreaker3Stars.circles = [];
      stateImplosionBreaker3Stars.spawnTimer = 0;
      stateImplosionBreaker3Stars.spawned = 0;

      const dir = Math.random() < 0.5 ? 1 : -1;
      stateImplosionBreaker3Stars.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        stateImplosionBreaker3Stars.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }

      stateImplosionBreaker3Stars.circle = {
        t: 0,
        active: true,
        x: mouse.x,
        y: mouse.y,
      };
      stateImplosionBreaker3Stars.extraStars = [];
      stateImplosionBreaker3Stars.extraT = 0;
      stateImplosionBreaker3Stars.extraSpawned = 0;
    });
  }
  function updateImplosionBreaker3Stars(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateImplosionBreaker3Stars;

    if (!s.prevMouse) {
      s.prevMouse = { x: mx, y: my };
    }
    const vx = mx - s.prevMouse.x;
    const vy = my - s.prevMouse.y;
    s.prevMouse.x = mx;
    s.prevMouse.y = my;
    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      s.lastDirX = vx / len;
      s.lastDirY = vy / len;
    }

    s.spawnTimer += dt;

    const interval = 1 / 15;
    while (s.spawnTimer >= interval && s.spawned < 15) {
      s.spawnTimer -= interval;
      s.spawned++;
      s.circles.push(spawnImplosionCircle());
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Charge.ogg`,
        1.5,
        undefined,
        undefined,
        undefined,
        true,
      );
    }

    let needsCompact = false;
    for (const c of s.circles) {
      c.t += dt;
      c.rotation += dt * (c.phase === 2 ? 24 : (Math.PI * 2) / 1.5);
      if (c.phase <= 1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.x += dx * followAmount;
        c.y += dy * followAmount;
      }
      c.opacity += dt * 4;

      if (c.t < 0.25) {
        c.r = 5;
      } else if (c.t < 1.5) {
        const p = (c.t - 0.25) / 1.25;
        const eased = p * p * (3 - 2 * p);
        c.r = c.targetR * eased;
        c.phase = 1;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Explode_${1 + Math.floor(Math.random() * 3)}.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            true,
          );
        }
        if (c.phase < 2) {
          c.burstT = 0;
        }
        c.phase = 2;
        c.burstT += dt;
        c.r -= dt * 600;
        if (c.r <= 0) {
          c.active = false;
          needsCompact = true;
        }
      }

      if (c.phase === 2) {
        const dx = mx - c.x;
        const dy = my - c.y;

        const hitR = c.r;

        if (dx * dx + dy * dy <= hitR * hitR && c.burstT < 0.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompact) compact(s.circles);

    for (const d of s.daggers) {
      d.t += dt;

      const spinDuration = 1.5;
      const moveDuration = 0.5;

      if (s.daggers.indexOf(d) === 0) {
        if (d.t >= 0.5 && d.t <= 0.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Spawn.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 1.5 && d.t <= 1.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Aim.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 2.5 && d.t <= 2.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Fire.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
      }

      if (d.t <= spinDuration) {
        const p = d.t / spinDuration;
        d.angle = d.startAngle + (d.targetAngle - d.startAngle) * p;

        d.cx = mx;
        d.cy = my;
        d.radius = 200;

        d.worldX = d.cx + Math.cos(d.angle) * d.radius;
        d.worldY = d.cy + Math.sin(d.angle) * d.radius;
      } else {
        if (!d.transitionInit) {
          d.transitionInit = true;

          const dirX = s.lastDirX ?? 0;
          const dirY = s.lastDirY ?? -1;

          const backDist = 150;
          d.targetCX = mx - dirX * backDist;
          d.targetCY = my - dirY * backDist;

          const spread = (10 * Math.PI) / 180;
          const index = s.daggers.indexOf(d);
          d.offset = (index - (hardMode && phase == 4 ? 2 : 1.5)) * spread;

          d.startCX = d.worldX;
          d.startCY = d.worldY;
          d.startAngle = d.angle;
        }

        const p = Math.min((d.t - spinDuration) / moveDuration, 1);

        const ease = 1 - (1 - p) * (1 - p);

        d.cx = d.startCX + (d.targetCX - d.startCX) * ease;
        d.cy = d.startCY + (d.targetCY - d.startCY) * ease;

        if (d.t < 2.5) {
          d.angle = Math.atan2(my - d.cy, mx - d.cx) + d.offset;
        }

        d.radius = 0;

        const slashStart = 2.5 + d.delay;

        if (d.t >= slashStart && !d.slashing) {
          d.slashing = true;
          d.slashT = 0;
          d.slashInit = false;
        }

        if (d.slashing) {
          d.slashT += dt;

          const slashDuration = 1;
          const p = Math.min(d.slashT / slashDuration, 1);

          const slashDist = 1000;

          if (!d.slashInit) {
            d.slashInit = true;
            shakeScreen();

            d.slashStartX = d.cx;
            d.slashStartY = d.cy;

            d.slashAngle = d.angle;
          }

          d.cx = d.slashStartX + Math.cos(d.slashAngle) * slashDist * p;

          d.cy = d.slashStartY + Math.sin(d.slashAngle) * slashDist * p;

          const dx = mx - d.cx;
          const dy = my - d.cy;

          const cos = Math.cos(-d.angle);
          const sin = Math.sin(-d.angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 140;
          const w = 60;

          if (rx > -40 && rx < len && Math.abs(ry) < w / 2 && d.slashT < 1) {
            checkDeath("Celestial");
          }
        }
      }
    }

    s.extraT += dt;

    if (s.circle.active) {
      const c = s.circle;
      c.t += dt;
      if (c.t < 11) {
        c.r = (600 / 11) * c.t;
      } else {
        c.r -= dt * 800;
        if (c.r <= 0) {
          c.active = false;
        }
      }
      if (c.t >= 11) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const distSq = dx * dx + dy * dy;
        if (distSq <= c.r * c.r && c.t < 11.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (s.extraSpawned < 3 && s.extraT >= s.extraSpawned * 2.333) {
      s.extraStars.push({
        x: mouse.x,
        y: mouse.y,
        t: 0,
        locked: false,
        angle: s.lastAng,
        count: hardMode && phase == 4 ? 8 : casualMode ? 4 : 6,
      });
      playSound(
        `./ASSET/Sound/Enemies/Celestial/3Stars/Memory_Slash_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      s.lastAng += Math.random() * 0.2 + 0.2;
      s.extraSpawned++;
    } else if (
      s.extraSpawned == 3 &&
      s.extraT >= 10.5 &&
      s.extraT <= 10.5 + dt
    ) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/3Stars/Memory_Slash_Impact.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    for (const star of s.extraStars) {
      star.t += dt;

      if (!star.locked) {
        star.x = mouse.x;
        star.y = mouse.y;

        const duration = 2.333;
        const p = Math.min(star.t / duration, 1);
        const ease = 1 - (1 - p) * (1 - p);
        if (star.startAngle === undefined) {
          star.startAngle = star.angle;
          star.targetAngle =
            star.startAngle + Math.PI * 2 * (Math.random() < 0.5 ? 1 : -1);
        }
        star.angle =
          star.startAngle + (star.targetAngle - star.startAngle) * ease;

        if (star.t >= 2.333) {
          star.locked = true;
        }
      }

      if (s.extraT >= 11) {
        if (!star.fireT) shakeScreen();
        star.fireT = (star.fireT || 0) + dt;
      }

      if (star.fireT && star.fireT <= 0.1) {
        const dx = mouse.x - star.x;
        const dy = mouse.y - star.y;

        for (let i = 0; i < star.count; i++) {
          const ang = star.angle + (i * Math.PI * 2) / star.count;

          const cos = Math.cos(-ang);
          const sin = Math.sin(-ang);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 20000;
          const w = 25;

          if (rx > 0 && rx < len && Math.abs(ry) < w / 2) {
            checkDeath("Celestial");
            break;
          }
        }
      }
    }
  }
  function drawImplosionBreaker3Stars(ctx) {
    const s = stateImplosionBreaker3Stars;
    for (const c of s.circles) drawImplosionCircleBack(ctx, c);
    for (const d of stateImplosionBreaker3Stars.daggers) {
      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }

    if (stateImplosionBreaker3Stars.circle.active) {
      const c = stateImplosionBreaker3Stars.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha =
        c.t < 7 ? 0.5 : c.t < 11 ? Math.max(0, (2 / 3) * (7.75 - c.t)) : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 11) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (Number.isFinite(c.r)) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
    for (const star of stateImplosionBreaker3Stars.extraStars) {
      ctx.save();

      ctx.translate(star.x, star.y);
      ctx.rotate(star.angle);

      const isLethal = star.fireT !== undefined;

      const offset = isLethal
        ? star.fireT >= 0.5
          ? (star.fireT - 0.5) * 10000
          : 0
        : 0;

      const alpha =
        isLethal && star.fireT >= 0.75
          ? Math.max(0, (1 - star.fireT) / 0.25)
          : s.extraT >= 7 && s.extraT <= 11
            ? Math.max(0, (7.75 - s.extraT) / 0.75)
            : s.extraT <= 0.25
              ? s.extraT * 4
              : 1;

      ctx.globalAlpha = alpha;

      for (let i = 0; i < star.count; i++) {
        ctx.rotate((Math.PI * 2) / star.count);

        const len = 20000;
        const w = 25;

        const drawX = offset;

        if (isLethal) {
          const glow = 100;

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          const gradTop = ctx.createLinearGradient(
            drawX,
            -w / 2 - glow,
            drawX,
            -w / 2,
          );
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(
            drawX,
            w / 2,
            drawX,
            w / 2 + glow,
          );
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          ctx.beginPath();
          ctx.rect(drawX, -w / 2, len, w);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }
  function drawImplosionBreaker3StarsFront(ctx) {
    for (const c of stateImplosionBreaker3Stars.circles)
      drawImplosionCircleFront(ctx, c);
    for (const d of stateImplosionBreaker3Stars.daggers) {
      const spinDuration = 1.5;
      const moveDuration = 0.5;

      const indicatorAlpha =
        d.t >= spinDuration ? (d.t - spinDuration) / moveDuration : 0;

      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (indicatorAlpha > 0) {
        ctx.save();

        ctx.globalAlpha = indicatorAlpha;

        const len = 20000;
        const w = 1;
        const glow = 100;

        const drawX = 0;

        ctx.strokeStyle = "#ff00cccc";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.rect(drawX, -w / 2, len, w);
        ctx.stroke();

        ctx.restore();
      }

      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeCanvas, -1100, -1100);
      ctx.restore();
    }

    if (stateImplosionBreaker3Stars.circle.active) {
      const c = stateImplosionBreaker3Stars.circle;

      ctx.save();
      ctx.translate(c.x, c.y);

      const alpha = c.t < 11 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 11) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    for (const star of stateImplosionBreaker3Stars.extraStars) {
      ctx.save();

      ctx.translate(star.x, star.y);
      ctx.rotate(star.angle);

      const isLethal = star.fireT !== undefined;

      const offset = isLethal
        ? star.fireT >= 0.5
          ? (star.fireT - 0.5) * 10000
          : 0
        : 0;

      const alpha =
        isLethal && star.fireT >= 0.75
          ? Math.max(0, (1 - star.fireT) / 0.25)
          : stateImplosionBreaker3Stars.extraT >= 7 &&
              stateImplosionBreaker3Stars.extraT <= 11
            ? Math.max(0, (7.75 - stateImplosionBreaker3Stars.extraT) / 0.75)
            : stateImplosionBreaker3Stars.extraT <= 0.25
              ? stateImplosionBreaker3Stars.extraT * 4
              : 1;

      ctx.globalAlpha = alpha;

      for (let i = 0; i < star.count; i++) {
        ctx.rotate((Math.PI * 2) / star.count);

        const len = 20000;
        const w = 25;

        const drawX = offset;

        if (isLethal) {
          ctx.fillStyle = "black";
          ctx.fillRect(drawX, -w / 2, len, w);
        } else {
          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0.5)");
          const middleAlpha =
            star.t < 2.083 ? 1 : Math.max(0.5, 1 - (star.t - 2.083) * 2);
          grad.addColorStop(0.5, `rgba(255,0,192,${middleAlpha})`);
          grad.addColorStop(1, "rgba(255,0,192,0.5)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
  }

  const stateFirstSilence = {
    spokes: [],
    t: 0,
    cycle: 0,
    spawned: false,
    cx: 0,
    cy: 0,

    circles: [],
    explosions: [],

    daggers: [],

    beams: [],
    timer: 0,
    prevMx: 0,
    prevMy: 0,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),
  };
  function enterFirstSilence() {
    const cx = mouse.x + (Math.random() - 0.5) * 2000;
    const cy = mouse.y + (Math.random() - 0.5) * 2000;
    changeEnemy(Celestial_CutterStart, false, () => {
      changeEnemy(Celestial_CutterLoop, true);
    });
    enterFixed(cx, cy, true, () => {
      stateFirstSilence.spokes = [];
      stateFirstSilence.t = 0;
      stateFirstSilence.cycle = 0;
      stateFirstSilence.spawned = false;
      stateFirstSilence.cx = cx;
      stateFirstSilence.cy = cy;
      stateFirstSilence.circles = [];
      stateFirstSilence.explosions = [];
      const dir = Math.random() < 0.5 ? 1 : -1;
      stateFirstSilence.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        stateFirstSilence.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }
      stateFirstSilence.beams = [];
      stateFirstSilence.timer = 0;
      stateFirstSilence.prevMx = mouse.x;
      stateFirstSilence.prevMy = mouse.y;
      stateFirstSilence.predDirX = Math.cos(Math.random() * Math.PI * 2);
      stateFirstSilence.predDirY = Math.sin(Math.random() * Math.PI * 2);
    });

    if (truePattern == false) showText("SILENCE.");
  }
  function updateFirstSilence(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    stateFirstSilence.t += dt;
    for (const e of stateFirstSilence.explosions) e.t += dt;
    stateFirstSilence.explosions = stateFirstSilence.explosions.filter(
      (e) => e.t < 1,
    );

    if (!stateFirstSilence.spawned) {
      if (stateFirstSilence.cycle == 0)
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      else
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge_Var.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      stateFirstSilence.spokes.push(spawnPizza(stateFirstSilence));
      for (let i = 0; i < (casualMode ? 200 : 300); i++) {
        stateFirstSilence.circles.push(spawnCircle(2));
      }
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      stateFirstSilence.spawned = true;
    }

    if (!stateFirstSilence.prevMouse) {
      stateFirstSilence.prevMouse = { x: mx, y: my };
    }
    const vx = mx - stateFirstSilence.prevMouse.x;
    const vy = my - stateFirstSilence.prevMouse.y;
    stateFirstSilence.prevMouse.x = mx;
    stateFirstSilence.prevMouse.y = my;
    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      stateFirstSilence.lastDirX = vx / len;
      stateFirstSilence.lastDirY = vy / len;
    }

    for (const s of stateFirstSilence.spokes) {
      s.t += dt;

      const p = Math.min(s.t / 2, 1);
      if (p < 1) {
        const cursorAngle = Math.atan2(my - s.y, mx - s.x);
        let angleDiff = cursorAngle - s.targetAngle;
        if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        const turnSpeed = 0.1;
        s.targetAngle += angleDiff * Math.min(1, dt * turnSpeed);
      }
      const eased = 1 - (1 - p) * (1 - p);
      s.angle = s.startAngle + (s.targetAngle - s.startAngle) * eased;

      if (s.t >= 2 && s.t < 2.5) {
        const len = 20000;
        const w = 90;

        const dx = mx - s.x;
        const dy = my - s.y;

        for (let i = 0; i < (casualMode ? 6 : 8); i++) {
          const angle = s.angle + i * (Math.PI / (casualMode ? 3 : 4));

          const cos = Math.cos(-angle);
          const sin = Math.sin(-angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const halfLen = len;
          const halfW = w / 2;

          if (Math.abs(rx) < halfLen && Math.abs(ry) < halfW && s.t < 2.1) {
            checkDeath("Celestial");
            break;
          }
        }
      }
      if (s.t >= 2.5) {
        s.offset += dt * 10000;
      }
      if (s.t > 3) {
        s.active = false;
      }
    }

    if (
      stateFirstSilence.t >= 1.75 &&
      stateFirstSilence.cycle == 3 &&
      !stateFirstSilence.change
    ) {
      stateFirstSilence.change = true;
      changeEnemy(Celestial_CutterEnd);
    }
    if (stateFirstSilence.t >= 2) {
      stateFirstSilence.t = 0;
      stateFirstSilence.cycle++;
      shakeScreen();
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      if (stateFirstSilence.cycle < 4) {
        stateFirstSilence.spawned = false;
        stateFirstSilence.change = false;
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Impact.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      } else {
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Final.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
    }

    let needsCompact = false;
    for (const c of stateFirstSilence.circles) {
      c.t += dt;

      if (c.t < 2) {
        const dx = mx - c.tx;
        const dy = my - c.ty;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.tx += dx * followAmount;
        c.ty += dy * followAmount;
        const p = c.t / 2;

        const eased = 1 - (1 - p) * (1 - p);

        c.x = c.sx + (c.tx - c.sx) * eased;
        c.y = c.sy + (c.ty - c.sy) * eased;
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = c.targetR * eased;
      } else if (c.t < 2) {
        c.r = c.targetR;
      } else {
        if (!c.shake) {
          c.shake = true;
          stateFirstSilence.explosions.push({
            x: c.x,
            y: c.y,
            r: c.targetR,
            t: 0,
            rot: Math.random(),
            s: Math.floor(10 + Math.random() * 11),
          });
        }
        c.r = c.targetR * (1 - Math.min(c.t - 2, 1));
        if (c.r <= 0) {
          c.active = false;
          needsCompact = true;
        }
      }

      if (c.t >= 2 && c.t <= 2.1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        if (dx * dx + dy * dy <= c.r * c.r) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompact) compact(stateFirstSilence.circles);

    for (const d of stateFirstSilence.daggers) {
      d.t += dt;

      const spinDuration = 1.5;
      const moveDuration = 0.5;

      if (stateFirstSilence.daggers.indexOf(d) === 0) {
        if (d.t >= 0.5 && d.t <= 0.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Spawn.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 1.5 && d.t <= 1.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Aim.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 2.5 && d.t <= 2.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Fire.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
      }

      if (d.t <= spinDuration) {
        const p = d.t / spinDuration;
        d.angle = d.startAngle + (d.targetAngle - d.startAngle) * p;

        d.cx = mx;
        d.cy = my;
        d.radius = 200;

        d.worldX = d.cx + Math.cos(d.angle) * d.radius;
        d.worldY = d.cy + Math.sin(d.angle) * d.radius;
      } else {
        if (!d.transitionInit) {
          d.transitionInit = true;

          const dirX = stateFirstSilence.lastDirX ?? 0;
          const dirY = stateFirstSilence.lastDirY ?? -1;

          const backDist = 150;
          d.targetCX = mx - dirX * backDist;
          d.targetCY = my - dirY * backDist;

          const spread = (10 * Math.PI) / 180;
          const index = stateFirstSilence.daggers.indexOf(d);
          d.offset = (index - (hardMode && phase == 4 ? 2 : 1.5)) * spread;

          d.startCX = d.worldX;
          d.startCY = d.worldY;
          d.startAngle = d.angle;
        }

        const p = Math.min((d.t - spinDuration) / moveDuration, 1);

        const ease = 1 - (1 - p) * (1 - p);

        d.cx = d.startCX + (d.targetCX - d.startCX) * ease;
        d.cy = d.startCY + (d.targetCY - d.startCY) * ease;

        if (d.t < 2.5) {
          d.angle = Math.atan2(my - d.cy, mx - d.cx) + d.offset;
        }

        d.radius = 0;

        const slashStart = 2.5 + d.delay;

        if (d.t >= slashStart && !d.slashing) {
          d.slashing = true;
          d.slashT = 0;
          d.slashInit = false;
        }

        if (d.slashing) {
          d.slashT += dt;

          const slashDuration = 1;
          const p = Math.min(d.slashT / slashDuration, 1);

          const slashDist = 1000;

          if (!d.slashInit) {
            d.slashInit = true;
            shakeScreen();

            d.slashStartX = d.cx;
            d.slashStartY = d.cy;

            d.slashAngle = d.angle;
          }

          d.cx = d.slashStartX + Math.cos(d.slashAngle) * slashDist * p;

          d.cy = d.slashStartY + Math.sin(d.slashAngle) * slashDist * p;

          const dx = mx - d.cx;
          const dy = my - d.cy;

          const cos = Math.cos(-d.angle);
          const sin = Math.sin(-d.angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 140;
          const w = 60;

          if (rx > -40 && rx < len && Math.abs(ry) < w / 2 && d.slashT < 1) {
            checkDeath("Celestial");
          }
        }
      }
    }

    const mvx = mx - stateFirstSilence.prevMx;
    const mvy = my - stateFirstSilence.prevMy;
    const moveLen = Math.hypot(mvx, mvy);

    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      stateFirstSilence.predDirX +=
        (tx - stateFirstSilence.predDirX) * Math.min(1, dt * turnSpeed);
      stateFirstSilence.predDirY +=
        (ty - stateFirstSilence.predDirY) * Math.min(1, dt * turnSpeed);

      const d =
        Math.hypot(stateFirstSilence.predDirX, stateFirstSilence.predDirY) || 1;

      stateFirstSilence.predDirX /= d;
      stateFirstSilence.predDirY /= d;
    }

    stateFirstSilence.prevMx = mx;
    stateFirstSilence.prevMy = my;

    const predictionDistance = 100;
    const px = mx + stateFirstSilence.predDirX * predictionDistance;
    const py = my + stateFirstSilence.predDirY * predictionDistance;

    if (
      stateFirstSilence.timer >= 4.75 &&
      stateFirstSilence.timer <= 5.75 &&
      stateFirstSilence.beams.length == 0
    ) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Slash/Silence_Slash.ogg`,
        0.8,
        undefined,
        undefined,
        undefined,
        "50",
      );
      const base =
        Math.atan2(stateFirstSilence.predDirY, stateFirstSilence.predDirX) +
        ((Math.random() - 0.5) * Math.PI) / 3;
      if (hardMode && phase == 4) {
        const spread = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread3 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();
        const spread4 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();

        stateFirstSilence.beams.push(spawnBeam(px, py, base, 1.25));
        stateFirstSilence.beams.push(spawnBeam(px, py, base + spread, 1.25));
        stateFirstSilence.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        stateFirstSilence.beams.push(spawnBeam(px, py, base + spread3, 1.25));
        stateFirstSilence.beams.push(spawnBeam(px, py, base - spread4, 1.25));
      } else {
        const spread = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread3 = Math.PI / 2.571 + (Math.PI / 4.5) * Math.random();

        stateFirstSilence.beams.push(spawnBeam(px, py, base, 1.25));
        stateFirstSilence.beams.push(spawnBeam(px, py, base + spread, 1.25));
        stateFirstSilence.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        stateFirstSilence.beams.push(spawnBeam(px, py, base + spread3, 1.25));
      }
    }

    stateFirstSilence.timer += dt;

    let needsCompactSlash = false;
    for (const b of stateFirstSilence.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompactSlash = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompactSlash) compact(stateFirstSilence.beams);
  }
  function drawFirstSilence(ctx) {
    for (const s of stateFirstSilence.spokes) {
      ctx.save();

      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      const isLethal = s.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = isLethal ? 90 : 100;
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;

        const cos = Math.cos(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));
        const sin = Math.sin(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = s.t >= 2.75 ? Math.min(0, (3 - s.t) * 4) : 1;

          const drawX = Math.max(x, s.offset);
          const glow = 100;

          const gradTop = ctx.createLinearGradient(0, -w / 2 - glow, 0, -w / 2);
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(0, w / 2, 0, w / 2 + glow);
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          const leftGrad = ctx.createLinearGradient(drawX - glow, 0, drawX, 0);
          leftGrad.addColorStop(0, "rgba(255,0,192,0)");
          leftGrad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = leftGrad;
          ctx.fillRect(drawX - glow, -w / 2 - 1, glow, w + 2);

          const rightGrad = ctx.createLinearGradient(
            drawX + len,
            0,
            drawX + len + glow,
            0,
          );
          rightGrad.addColorStop(0, "#ff00cc");
          rightGrad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = rightGrad;
          ctx.fillRect(drawX + len, -w / 2 - 1, glow, w + 2);

          const points = [
            [drawX, -w / 2, -0.9983, -1.0083],
            [drawX + len, -w / 2, -0.0017, -1.0083],
            [drawX, w / 2, -0.9983, 0.0083],
            [drawX + len, w / 2, -0.0017, 0.0083],
          ];

          for (const [px, py, ox, oy] of points) {
            const grad = ctx.createRadialGradient(px, py, 0, px, py, glow);

            grad.addColorStop(0, "#ff00cc");
            grad.addColorStop(1, "rgba(255,0,192,0)");

            ctx.fillStyle = grad;
            ctx.fillRect(px + ox * glow, py + oy * glow, glow, glow);
          }

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX, -w / 2, len, w);
        } else if (i < (casualMode ? 3 : 4)) {
          ctx.globalAlpha =
            s.t < 0.25 && stateFirstSilence.cycle == 0 ? s.t * 3 : 0.75;

          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0)");
          grad.addColorStop(0.45, "#ff00cc");
          grad.addColorStop(0.55, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(x, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
    for (const c of stateFirstSilence.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2 && c.r >= 0) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
    for (const d of stateFirstSilence.daggers) {
      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }
    for (const b of stateFirstSilence.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }
  function drawFirstSilenceFront(ctx) {
    for (const s of stateFirstSilence.spokes) {
      ctx.save();

      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      const isLethal = s.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = 90;
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;

        const cos = Math.cos(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));
        const sin = Math.sin(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = s.t >= 2.75 ? (3 - s.t) * 4 : 1;
          ctx.beginPath();
          ctx.fillStyle = "black";
          ctx.fillRect(Math.max(x, s.offset), -w / 2, len, w);
        }
      }

      ctx.restore();
    }
    for (const b of stateFirstSilence.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
    for (const e of stateFirstSilence.explosions) {
      const r = e.r * (1 - Math.pow(e.t, 5));
      const spikes = e.s;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot * Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2;
        const inner = r * 0.667;
        const outer = r * 0.833;
        ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(
          Math.cos(a + Math.PI / spikes) * outer,
          Math.sin(a + Math.PI / spikes) * outer,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (const c of stateFirstSilence.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.r >= 0) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    for (const d of stateFirstSilence.daggers) {
      const spinDuration = 1.5;
      const moveDuration = 0.5;

      const indicatorAlpha =
        d.t >= spinDuration ? (d.t - spinDuration) / moveDuration : 0;

      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (indicatorAlpha > 0) {
        ctx.save();

        ctx.globalAlpha = indicatorAlpha;

        const len = 20000;
        const w = 1;
        const glow = 100;

        const drawX = 0;

        ctx.strokeStyle = "#ff00cccc";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.rect(drawX, -w / 2, len, w);
        ctx.stroke();

        ctx.restore();
      }

      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeCanvas, -1100, -1100);
      ctx.restore();
    }
  }

  const stateFirstSilenceHard = {
    spokes: [],
    t: 0,
    cycle: 0,
    spawned: false,
    cx: 0,
    cy: 0,

    circles: [],
    explosions: [],

    daggers: [],

    beams: [],
    timer: 0,
    prevMx: 0,
    prevMy: 0,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),

    randspokes: [],
    randt: 0,
    randcycle: 0,
    randspawned: false,
    randcx: 0,
    randcy: 0,
  };
  function enterFirstSilenceHard() {
    const cx = mouse.x + (Math.random() - 0.5) * 2000;
    const cy = mouse.y + (Math.random() - 0.5) * 2000;
    changeEnemy(Celestial_CutterStart, false, () => {
      changeEnemy(Celestial_CutterLoop, true);
    });
    enterFixed(cx, cy, true, () => {
      stateFirstSilenceHard.spokes = [];
      stateFirstSilenceHard.t = 0;
      stateFirstSilenceHard.cycle = 0;
      stateFirstSilenceHard.spawned = false;
      stateFirstSilenceHard.cx = cx;
      stateFirstSilenceHard.cy = cy;
      stateFirstSilenceHard.circles = [];
      stateFirstSilenceHard.explosions = [];
      const dir = Math.random() < 0.5 ? 1 : -1;
      stateFirstSilenceHard.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        stateFirstSilenceHard.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }
      stateFirstSilenceHard.beams = [];
      stateFirstSilenceHard.timer = 0;
      stateFirstSilenceHard.prevMx = mouse.x;
      stateFirstSilenceHard.prevMy = mouse.y;
      stateFirstSilenceHard.predDirX = Math.cos(Math.random() * Math.PI * 2);
      stateFirstSilenceHard.predDirY = Math.sin(Math.random() * Math.PI * 2);
      stateFirstSilenceHard.randspokes = [];
      stateFirstSilenceHard.randt = 0;
      stateFirstSilenceHard.randcycle = 0;
      stateFirstSilenceHard.randspawned = false;
      stateFirstSilenceHard.randcx = mouse.x + (Math.random() - 0.5) * 2000;
      stateFirstSilenceHard.randcy = mouse.y + (Math.random() - 0.5) * 2000;
    });
  }
  function updateFirstSilenceHard(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    stateFirstSilenceHard.t += dt;
    for (const e of stateFirstSilenceHard.explosions) e.t += dt;
    stateFirstSilenceHard.explosions = stateFirstSilenceHard.explosions.filter(
      (e) => e.t < 1,
    );

    if (!stateFirstSilenceHard.spawned) {
      if (stateFirstSilenceHard.cycle == 0)
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      else
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge_Var.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      stateFirstSilenceHard.spokes.push(spawnPizza(stateFirstSilenceHard));
      for (let i = 0; i < (casualMode ? 200 : 300); i++) {
        stateFirstSilenceHard.circles.push(spawnCircle(2));
      }
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      stateFirstSilenceHard.spawned = true;
    }

    if (!stateFirstSilenceHard.prevMouse) {
      stateFirstSilenceHard.prevMouse = { x: mx, y: my };
    }
    const vx = mx - stateFirstSilenceHard.prevMouse.x;
    const vy = my - stateFirstSilenceHard.prevMouse.y;
    stateFirstSilenceHard.prevMouse.x = mx;
    stateFirstSilenceHard.prevMouse.y = my;
    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      stateFirstSilenceHard.lastDirX = vx / len;
      stateFirstSilenceHard.lastDirY = vy / len;
    }

    for (const s of stateFirstSilenceHard.spokes) {
      s.t += dt;

      const p = Math.min(s.t / 2, 1);
      if (p < 1) {
        const cursorAngle = Math.atan2(my - s.y, mx - s.x);
        let angleDiff = cursorAngle - s.targetAngle;
        if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        const turnSpeed = 0.1;
        s.targetAngle += angleDiff * Math.min(1, dt * turnSpeed);
      }
      const eased = 1 - (1 - p) * (1 - p);
      s.angle = s.startAngle + (s.targetAngle - s.startAngle) * eased;

      if (s.t >= 2 && s.t < 2.5) {
        const len = 20000;
        const w = 90;

        const dx = mx - s.x;
        const dy = my - s.y;

        for (let i = 0; i < (casualMode ? 6 : 8); i++) {
          const angle = s.angle + i * (Math.PI / (casualMode ? 3 : 4));

          const cos = Math.cos(-angle);
          const sin = Math.sin(-angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const halfLen = len;
          const halfW = w / 2;

          if (Math.abs(rx) < halfLen && Math.abs(ry) < halfW && s.t < 2.1) {
            checkDeath("Celestial");
            break;
          }
        }
      }
      if (s.t >= 2.5) {
        s.offset += dt * 10000;
      }
      if (s.t > 3) {
        s.active = false;
      }
    }

    if (
      stateFirstSilenceHard.t >= 1.75 &&
      stateFirstSilenceHard.cycle == 3 &&
      !stateFirstSilenceHard.change
    ) {
      stateFirstSilenceHard.change = true;
      changeEnemy(Celestial_CutterEnd);
    }
    if (stateFirstSilenceHard.t >= 2) {
      stateFirstSilenceHard.t = 0;
      stateFirstSilenceHard.cycle++;
      shakeScreen();
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      if (stateFirstSilenceHard.cycle < 4) {
        stateFirstSilenceHard.spawned = false;
        stateFirstSilenceHard.change = false;
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Impact.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      } else {
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Final.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
    }

    let needsCompact = false;
    for (const c of stateFirstSilenceHard.circles) {
      c.t += dt;

      if (c.t < 2) {
        const dx = mx - c.tx;
        const dy = my - c.ty;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.tx += dx * followAmount;
        c.ty += dy * followAmount;
        const p = c.t / 2;

        const eased = 1 - (1 - p) * (1 - p);

        c.x = c.sx + (c.tx - c.sx) * eased;
        c.y = c.sy + (c.ty - c.sy) * eased;
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = c.targetR * eased;
      } else if (c.t < 2) {
        c.r = c.targetR;
      } else {
        if (!c.shake) {
          c.shake = true;
          stateFirstSilenceHard.explosions.push({
            x: c.x,
            y: c.y,
            r: c.targetR,
            t: 0,
            rot: Math.random(),
            s: Math.floor(10 + Math.random() * 11),
          });
        }
        c.r = c.targetR * (1 - Math.min(c.t - 2, 1));
        if (c.r <= 0) {
          c.active = false;
          needsCompact = true;
        }
      }

      if (c.t >= 2 && c.t <= 2.1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        if (dx * dx + dy * dy <= c.r * c.r) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompact) compact(stateFirstSilenceHard.circles);

    for (const d of stateFirstSilenceHard.daggers) {
      d.t += dt;

      const spinDuration = 1.5;
      const moveDuration = 0.5;

      if (stateFirstSilenceHard.daggers.indexOf(d) === 0) {
        if (d.t >= 0.5 && d.t <= 0.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Spawn.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 1.5 && d.t <= 1.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Aim.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 2.5 && d.t <= 2.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Fire.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
      }

      if (d.t <= spinDuration) {
        const p = d.t / spinDuration;
        d.angle = d.startAngle + (d.targetAngle - d.startAngle) * p;

        d.cx = mx;
        d.cy = my;
        d.radius = 200;

        d.worldX = d.cx + Math.cos(d.angle) * d.radius;
        d.worldY = d.cy + Math.sin(d.angle) * d.radius;
      } else {
        if (!d.transitionInit) {
          d.transitionInit = true;

          const dirX = stateFirstSilenceHard.lastDirX ?? 0;
          const dirY = stateFirstSilenceHard.lastDirY ?? -1;

          const backDist = 150;
          d.targetCX = mx - dirX * backDist;
          d.targetCY = my - dirY * backDist;

          const spread = (10 * Math.PI) / 180;
          const index = stateFirstSilenceHard.daggers.indexOf(d);
          d.offset = (index - (hardMode && phase == 4 ? 2 : 1.5)) * spread;

          d.startCX = d.worldX;
          d.startCY = d.worldY;
          d.startAngle = d.angle;
        }

        const p = Math.min((d.t - spinDuration) / moveDuration, 1);

        const ease = 1 - (1 - p) * (1 - p);

        d.cx = d.startCX + (d.targetCX - d.startCX) * ease;
        d.cy = d.startCY + (d.targetCY - d.startCY) * ease;

        if (d.t < 2.5) {
          d.angle = Math.atan2(my - d.cy, mx - d.cx) + d.offset;
        }

        d.radius = 0;

        const slashStart = 2.5 + d.delay;

        if (d.t >= slashStart && !d.slashing) {
          d.slashing = true;
          d.slashT = 0;
          d.slashInit = false;
        }

        if (d.slashing) {
          d.slashT += dt;

          const slashDuration = 1;
          const p = Math.min(d.slashT / slashDuration, 1);

          const slashDist = 1000;

          if (!d.slashInit) {
            d.slashInit = true;
            shakeScreen();

            d.slashStartX = d.cx;
            d.slashStartY = d.cy;

            d.slashAngle = d.angle;
          }

          d.cx = d.slashStartX + Math.cos(d.slashAngle) * slashDist * p;

          d.cy = d.slashStartY + Math.sin(d.slashAngle) * slashDist * p;

          const dx = mx - d.cx;
          const dy = my - d.cy;

          const cos = Math.cos(-d.angle);
          const sin = Math.sin(-d.angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 140;
          const w = 60;

          if (rx > -40 && rx < len && Math.abs(ry) < w / 2 && d.slashT < 1) {
            checkDeath("Celestial");
          }
        }
      }
    }

    const mvx = mx - stateFirstSilenceHard.prevMx;
    const mvy = my - stateFirstSilenceHard.prevMy;
    const moveLen = Math.hypot(mvx, mvy);

    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      stateFirstSilenceHard.predDirX +=
        (tx - stateFirstSilenceHard.predDirX) * Math.min(1, dt * turnSpeed);
      stateFirstSilenceHard.predDirY +=
        (ty - stateFirstSilenceHard.predDirY) * Math.min(1, dt * turnSpeed);

      const d =
        Math.hypot(
          stateFirstSilenceHard.predDirX,
          stateFirstSilenceHard.predDirY,
        ) || 1;

      stateFirstSilenceHard.predDirX /= d;
      stateFirstSilenceHard.predDirY /= d;
    }

    stateFirstSilenceHard.prevMx = mx;
    stateFirstSilenceHard.prevMy = my;

    const predictionDistance = 100;
    const px = mx + stateFirstSilenceHard.predDirX * predictionDistance;
    const py = my + stateFirstSilenceHard.predDirY * predictionDistance;

    if (
      stateFirstSilenceHard.timer >= 4.75 &&
      stateFirstSilenceHard.timer <= 5.75 &&
      stateFirstSilenceHard.beams.length == 0
    ) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Slash/Silence_Slash.ogg`,
        0.8,
        undefined,
        undefined,
        undefined,
        "50",
      );
      const base =
        Math.atan2(
          stateFirstSilenceHard.predDirY,
          stateFirstSilenceHard.predDirX,
        ) +
        ((Math.random() - 0.5) * Math.PI) / 3;
      if (hardMode && phase == 4) {
        const spread = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread3 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();
        const spread4 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();

        stateFirstSilenceHard.beams.push(spawnBeam(px, py, base, 1.25));
        stateFirstSilenceHard.beams.push(
          spawnBeam(px, py, base + spread, 1.25),
        );
        stateFirstSilenceHard.beams.push(
          spawnBeam(px, py, base - spread2, 1.25),
        );
        stateFirstSilenceHard.beams.push(
          spawnBeam(px, py, base + spread3, 1.25),
        );
        stateFirstSilenceHard.beams.push(
          spawnBeam(px, py, base - spread4, 1.25),
        );
      } else {
        const spread = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread3 = Math.PI / 2.571 + (Math.PI / 4.5) * Math.random();

        stateFirstSilenceHard.beams.push(spawnBeam(px, py, base, 1.25));
        stateFirstSilenceHard.beams.push(
          spawnBeam(px, py, base + spread, 1.25),
        );
        stateFirstSilenceHard.beams.push(
          spawnBeam(px, py, base - spread2, 1.25),
        );
        stateFirstSilenceHard.beams.push(
          spawnBeam(px, py, base + spread3, 1.25),
        );
      }
    }

    stateFirstSilenceHard.timer += dt;

    let needsCompactSlash = false;
    for (const b of stateFirstSilenceHard.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompactSlash = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompactSlash) compact(stateFirstSilenceHard.beams);

    const s = stateFirstSilenceHard;
    s.randt += dt * (s.randcycle == 0 ? 4 / 3 : 1);

    if (!s.randspawned) {
      if (stateFirstSilenceHard.randcycle == 0)
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      else
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge_Var.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      s.randcx = mouse.x + (Math.random() - 0.5) * 2000;
      s.randcy = mouse.y + (Math.random() - 0.5) * 2000;
      s.randspokes.push(spawnPizza(s, undefined, ["randcx", "randcy"]));
      s.randspawned = true;
    }

    for (const sp of s.randspokes) {
      sp.t += dt * (s.randcycle == 0 ? 4 / 3 : 1);

      const p = Math.min(sp.t / 2, 1);
      if (p < 1) {
        const cursorAngle = Math.atan2(my - sp.y, mx - sp.x);
        let angleDiff = cursorAngle - sp.targetAngle;
        if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        const turnSpeed = 0.1;
        sp.targetAngle += angleDiff * Math.min(1, dt * turnSpeed);
      }
      const eased = 1 - (1 - p) * (1 - p);
      sp.angle = sp.startAngle + (sp.targetAngle - sp.startAngle) * eased;

      if (sp.t >= 2 && sp.t < 2.5) {
        const len = 20000;
        const w = 90;

        const dx = mx - sp.x;
        const dy = my - sp.y;

        for (let i = 0; i < (casualMode ? 6 : 8); i++) {
          const angle = sp.angle + i * (Math.PI / (casualMode ? 3 : 4));

          const cos = Math.cos(-angle);
          const sin = Math.sin(-angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const halfLen = len;
          const halfW = w / 2;

          if (Math.abs(rx) < halfLen && Math.abs(ry) < halfW && sp.t < 2.1) {
            checkDeath("Celestial");
            break;
          }
        }
      }
      if (sp.t >= 2.5) {
        sp.offset += dt * 10000;
      }
      if (sp.t > 3) {
        sp.active = false;
      }
    }

    if (s.randt >= 2 && s.randcycle < 4) {
      s.randt = 0;
      s.randcycle++;
      shakeScreen();
      if (s.randcycle < 4) {
        s.randspawned = false;
        s.randchange = false;
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Impact.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      } else {
        playSound(
          `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Final.ogg`,
          0.9,
          undefined,
          undefined,
          undefined,
          "50",
        );
      }
    }
  }
  function drawFirstSilenceHard(ctx) {
    for (const s of stateFirstSilenceHard.spokes) {
      ctx.save();

      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      const isLethal = s.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = isLethal ? 90 : 100;
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;

        const cos = Math.cos(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));
        const sin = Math.sin(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = s.t >= 2.75 ? Math.min(0, (3 - s.t) * 4) : 1;

          const drawX = Math.max(x, s.offset);
          const glow = 100;

          const gradTop = ctx.createLinearGradient(0, -w / 2 - glow, 0, -w / 2);
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(0, w / 2, 0, w / 2 + glow);
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          const leftGrad = ctx.createLinearGradient(drawX - glow, 0, drawX, 0);
          leftGrad.addColorStop(0, "rgba(255,0,192,0)");
          leftGrad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = leftGrad;
          ctx.fillRect(drawX - glow, -w / 2 - 1, glow, w + 2);

          const rightGrad = ctx.createLinearGradient(
            drawX + len,
            0,
            drawX + len + glow,
            0,
          );
          rightGrad.addColorStop(0, "#ff00cc");
          rightGrad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = rightGrad;
          ctx.fillRect(drawX + len, -w / 2 - 1, glow, w + 2);

          const points = [
            [drawX, -w / 2, -0.9983, -1.0083],
            [drawX + len, -w / 2, -0.0017, -1.0083],
            [drawX, w / 2, -0.9983, 0.0083],
            [drawX + len, w / 2, -0.0017, 0.0083],
          ];

          for (const [px, py, ox, oy] of points) {
            const grad = ctx.createRadialGradient(px, py, 0, px, py, glow);

            grad.addColorStop(0, "#ff00cc");
            grad.addColorStop(1, "rgba(255,0,192,0)");

            ctx.fillStyle = grad;
            ctx.fillRect(px + ox * glow, py + oy * glow, glow, glow);
          }

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX, -w / 2, len, w);
        } else if (i < (casualMode ? 3 : 4)) {
          ctx.globalAlpha =
            s.t < 0.25 && stateFirstSilenceHard.cycle == 0 ? s.t * 3 : 0.75;

          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0)");
          grad.addColorStop(0.45, "#ff00cc");
          grad.addColorStop(0.55, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(x, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
    for (const c of stateFirstSilenceHard.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2 && c.r >= 0) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }
    for (const d of stateFirstSilenceHard.daggers) {
      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }
    for (const b of stateFirstSilenceHard.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }

    for (const sp of stateFirstSilenceHard.randspokes) {
      ctx.save();

      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);

      const isLethal = sp.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = isLethal ? 90 : 100;
        const dx = mouse.x - sp.x;
        const dy = mouse.y - sp.y;

        const cos = Math.cos(
          -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
        );
        const sin = Math.sin(
          -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
        );

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = sp.t >= 2.75 ? Math.min(0, (3 - sp.t) * 4) : 1;

          const drawX = Math.max(x, sp.offset);
          const glow = 100;

          const gradTop = ctx.createLinearGradient(0, -w / 2 - glow, 0, -w / 2);
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(0, w / 2, 0, w / 2 + glow);
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          const leftGrad = ctx.createLinearGradient(drawX - glow, 0, drawX, 0);
          leftGrad.addColorStop(0, "rgba(255,0,192,0)");
          leftGrad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = leftGrad;
          ctx.fillRect(drawX - glow, -w / 2 - 1, glow, w + 2);

          const rightGrad = ctx.createLinearGradient(
            drawX + len,
            0,
            drawX + len + glow,
            0,
          );
          rightGrad.addColorStop(0, "#ff00cc");
          rightGrad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = rightGrad;
          ctx.fillRect(drawX + len, -w / 2 - 1, glow, w + 2);

          const points = [
            [drawX, -w / 2, -0.9983, -1.0083],
            [drawX + len, -w / 2, -0.0017, -1.0083],
            [drawX, w / 2, -0.9983, 0.0083],
            [drawX + len, w / 2, -0.0017, 0.0083],
          ];

          for (const [px, py, ox, oy] of points) {
            const grad = ctx.createRadialGradient(px, py, 0, px, py, glow);

            grad.addColorStop(0, "#ff00cc");
            grad.addColorStop(1, "rgba(255,0,192,0)");

            ctx.fillStyle = grad;
            ctx.fillRect(px + ox * glow, py + oy * glow, glow, glow);
          }

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX, -w / 2, len, w);
        } else if (i < (casualMode ? 3 : 4)) {
          ctx.globalAlpha =
            sp.t < 0.25 && stateFirstSilenceHard.randcycle == 0
              ? sp.t * 3
              : 0.75;

          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0)");
          grad.addColorStop(0.45, "#ff00cc");
          grad.addColorStop(0.55, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(x, -w / 2, len, w);
        }
      }

      ctx.restore();
    }
  }
  function drawFirstSilenceHardFront(ctx) {
    for (const s of stateFirstSilenceHard.spokes) {
      ctx.save();

      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      const isLethal = s.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = 90;
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;

        const cos = Math.cos(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));
        const sin = Math.sin(-(s.angle + i * (Math.PI / (casualMode ? 3 : 4))));

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = s.t >= 2.75 ? (3 - s.t) * 4 : 1;
          ctx.beginPath();
          ctx.fillStyle = "black";
          ctx.fillRect(Math.max(x, s.offset), -w / 2, len, w);
        }
      }

      ctx.restore();
    }
    for (const b of stateFirstSilenceHard.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
    for (const e of stateFirstSilenceHard.explosions) {
      const r = e.r * (1 - Math.pow(e.t, 5));
      const spikes = e.s;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot * Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2;
        const inner = r * 0.667;
        const outer = r * 0.833;
        ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(
          Math.cos(a + Math.PI / spikes) * outer,
          Math.sin(a + Math.PI / spikes) * outer,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (const c of stateFirstSilenceHard.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.r >= 0) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    for (const d of stateFirstSilenceHard.daggers) {
      const spinDuration = 1.5;
      const moveDuration = 0.5;

      const indicatorAlpha =
        d.t >= spinDuration ? (d.t - spinDuration) / moveDuration : 0;

      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (indicatorAlpha > 0) {
        ctx.save();

        ctx.globalAlpha = indicatorAlpha;

        const len = 20000;
        const w = 1;
        const glow = 100;

        const drawX = 0;

        ctx.strokeStyle = "#ff00cccc";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.rect(drawX, -w / 2, len, w);
        ctx.stroke();

        ctx.restore();
      }

      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeCanvas, -1100, -1100);
      ctx.restore();
    }

    for (const sp of stateFirstSilenceHard.randspokes) {
      ctx.save();

      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);

      const isLethal = sp.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = 90;
        const dx = mouse.x - sp.x;
        const dy = mouse.y - sp.y;

        const cos = Math.cos(
          -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
        );
        const sin = Math.sin(
          -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
        );

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = sp.t >= 2.75 ? (3 - sp.t) * 4 : 1;
          ctx.beginPath();
          ctx.fillStyle = "black";
          ctx.fillRect(Math.max(x, sp.offset), -w / 2, len, w);
        }
      }

      ctx.restore();
    }
  }

  const stateSecondSilence = {
    t: 0,
    cx: 0,
    cy: 0,
    ex: 0,
    ey: 0,
    prevMx: 0,
    prevMy: 0,
    len: 20000,
    w: 417,
    active: false,
    particles: [],
    pTimer: 0,

    crumbleT: 0,
    circles: [],
    explosions: [],

    beams: [],
    timer: 0,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),

    cycle: 0,
    futileT: 0,
    rift: null,
    snake: null,
    trail: [],
    bloodPool: createBloodPoolState(),
  };
  function enterSecondSilence() {
    const s = stateSecondSilence;
    const cx = WORLD_WIDTH / 2;
    const cy = WORLD_HEIGHT / 2;
    const ang = Math.atan2(cy - mouse.y, cx - mouse.x);
    s.cx = mouse.x + Math.cos(ang) * 1000;
    s.cy = mouse.y + Math.sin(ang) * 1000;
    enterFixed(s.cx, s.cy, true, () => {
      s.t = 0;
      s.active = true;
      s.w = 417;
      s.angle = 0;
      s.baseAngle = Math.random() * Math.PI * 2;
      s.prevAngle = 0;
      s.dir = Math.random() < 0.5;
      s.ex = mouse.x;
      s.ey = mouse.y;
      s.particles = [];
      s.pTimer = 0;
      s.crumbleT = 0;
      s.circles = [];
      s.explosions = [];
      s.beams = [];
      s.timer = 0;
      s.prevMx = mouse.x;
      s.prevMy = mouse.y;
      s.cycle = 0;
      s.futileT = 0;
      s.snake = null;
      s.rift = spawnFutileRift();
      s.trail = [];
      s.bloodPool = createBloodPoolState();
      s.change = false;
      s.predDirX = Math.cos(Math.random() * Math.PI * 2);
      s.predDirY = Math.sin(Math.random() * Math.PI * 2);
    });
    setGiftMultiplier(0.5);

    if (truePattern == false) showText("SILENCE.");
  }
  function updateSecondSilence(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateSecondSilence;

    s.t += dt;
    if (s.t >= 1.75 && !s.change) {
      s.change = true;
      changeEnemy(Celestial_FinalSwing);
    }
    s.pTimer += dt;
    for (const e of s.explosions) e.t += dt;
    s.explosions = s.explosions.filter((e) => e.t < 1);

    const follow = 1 - Math.exp(-(hardMode ? 1 : 0.8) * dt);

    s.ex += (mx - s.ex) * follow;
    s.ey += (my - s.ey) * follow;

    const dirSign = s.dir ? 1 : -1;
    if (s.t < 5) {
      const rotSpeed = (Math.PI * 2) / 5;
      s.angle = s.baseAngle + rotSpeed * s.t * dirSign;
    } else {
      const rotSpeed1 = (Math.PI * 2) / 5;
      const rotSpeed2 = (Math.PI * 2) / 9;

      const angleAt5 = s.baseAngle + rotSpeed1 * 5 * dirSign;
      const t2 = s.t - 5;

      s.angle = angleAt5 + rotSpeed2 * t2 * dirSign;
    }
    const angleDelta = s.angle - s.prevAngle;
    s.prevAngle = s.angle;

    const mvx = mx - s.prevMx;
    const mvy = my - s.prevMy;
    s.prevMx = mx;
    s.prevMy = my;
    const bx = Math.cos(s.angle);
    const by = Math.sin(s.angle);
    const dir = mvx * bx + mvy * by;

    if (s.t < 14 && s.pTimer >= 0.02) {
      setGiftMultiplier(0.5);
      s.pTimer = 0;

      const spawnCount = 200;

      const nx = Math.cos(s.angle + Math.PI / 2);
      const ny = Math.sin(s.angle + Math.PI / 2);

      for (let i = 0; i < spawnCount; i++) {
        const angle = s.angle;
        const len = s.len;

        const t = Math.random();
        const along = t * len + 125;

        const forward = dir >= 0 ? 1 : -1;
        const edgeSide = Math.random() < 0.5 ? -1 : 1;
        const trailingOffset = (s.w / 2) * forward * edgeSide;
        const leadingOffset = (s.w / 1.5) * forward * edgeSide;
        const isLeading = Math.random() < 0.35;
        const spread = isLeading ? leadingOffset : trailingOffset;

        const px = s.cx + bx * along + nx * spread;
        const py = s.cy + by * along + ny * spread;

        if (s.t >= 5) {
          s.particles.push({
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * (s.t > 5 ? 1000 : 100),
            vy: (Math.random() - 0.5) * (s.t > 5 ? 1000 : 100),
            r: Math.random() * 40,
            t: 0,
            life: 0.25 + Math.random() * 0.25,
            active: true,
          });
        }

        if (s.t < 5 && Math.random() < 0.05) {
          const innerSpread = (Math.random() - 0.5) * s.w * 0.8;

          const px2 = s.cx + bx * along + nx * innerSpread;
          const py2 = s.cy + by * along + ny * innerSpread;

          const speed = 200 * (0.5 + Math.random() * 0.5);
          s.particles.push({
            x: px2,
            y: py2,
            vx: bx * speed,
            vy: by * speed,
            r: Math.random() * 40 + 40,
            t: 0,
            life: 0.5 + Math.random() * 0.5,
            active: true,
            ellipse: true,
          });
        }
      }
    }

    const cos = Math.cos(-s.angle);
    const sin = Math.sin(-s.angle);

    if (s.t >= 5) {
      if (s.t <= 14) shakeScreen();
      enterFixed(-1000, -1000, false);

      const mmx = mx - s.cx;
      const mmy = my - s.cy;

      const rx = mmx * cos - mmy * sin;
      const ry = mmx * sin + mmy * cos;

      if (rx > 0 && rx < s.len && Math.abs(ry) < s.w / 2 && s.active) {
        checkDeath("Celestial");
      }
    }

    s.crumbleT += dt;
    if (s.t >= 6 && s.crumbleT >= 2 && s.t < 14) {
      for (let i = 0; i < (casualMode ? 200 : 300); i++) {
        s.circles.push(spawnCircle(2));
      }
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      s.crumbleT = 0;
    }

    let needsCompact = false;
    for (const p of s.particles) {
      p.t += dt;

      if (p.ellipse) {
        const c = Math.cos(angleDelta);
        const sA = Math.sin(angleDelta);

        const rx = p.x - s.cx;
        const ry = p.y - s.cy;

        p.x = s.cx + rx * c - ry * sA;
        p.y = s.cy + rx * sA + ry * c;

        const rvx = p.vx;
        const rvy = p.vy;

        p.vx = rvx * c - rvy * sA;
        p.vy = rvx * sA + rvy * c;

        const accel = 200 * dt;
        p.vx += Math.cos(s.angle) * accel;
        p.vy += Math.sin(s.angle) * accel;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 5;

      if (p.t > p.life) {
        p.active = false;
        needsCompact = true;
      }

      const dx = p.x - s.cx;
      const dy = p.y - s.cy;

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfLen = s.len;
      const halfW = s.w / 2 + 100;

      if (Math.abs(rx) > halfLen || Math.abs(ry) > halfW) {
        p.active = false;
        needsCompact = true;
      }
    }
    if (needsCompact) compact(s.particles);

    if (s.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/DeathInBloom/Silence_Charge.ogg`,
        1.25,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 5 && s.t <= 5 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/DeathInBloom/Silence_Firing.ogg`,
        0.667,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    if (s.t >= 5 && s.t < 14) {
      s.w = Math.random() * 50 + 367;
    }
    if (s.t >= 14) {
      s.w -= dt * 1000;
      if (s.w <= 0 && s.active) {
        s.w = 0;
        setGiftMultiplier(1);
        s.active = false;
      }
    }

    let needsCompactCrumble = false;
    for (const c of s.circles) {
      c.t += dt;

      if (c.t < 2) {
        const dx = mx - c.tx;
        const dy = my - c.ty;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.tx += dx * followAmount;
        c.ty += dy * followAmount;
        const p = c.t / 2;

        const eased = 1 - (1 - p) * (1 - p);

        c.x = c.sx + (c.tx - c.sx) * eased;
        c.y = c.sy + (c.ty - c.sy) * eased;
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = c.targetR * eased;
      } else if (c.t < 2) {
        c.r = c.targetR;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          if (s.circles.indexOf(c) == 0) {
            playSound(
              `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
              0.9,
              undefined,
              undefined,
              undefined,
              "50",
            );
          }
          s.explosions.push({
            x: c.x,
            y: c.y,
            r: c.targetR,
            t: 0,
            rot: Math.random(),
            s: Math.floor(10 + Math.random() * 11),
          });
        }
        c.r = c.targetR * (1 - Math.min(c.t - 2, 1));
        if (c.r <= 0) {
          c.active = false;
          needsCompactCrumble = true;
        }
      }

      if (c.t >= 2 && c.t <= 2.1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        if (dx * dx + dy * dy <= c.r * c.r) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompactCrumble) compact(s.circles);

    const moveLen = Math.hypot(mvx, mvy);

    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      s.predDirX += (tx - s.predDirX) * Math.min(1, dt * turnSpeed);
      s.predDirY += (ty - s.predDirY) * Math.min(1, dt * turnSpeed);

      const d = Math.hypot(s.predDirX, s.predDirY) || 1;

      s.predDirX /= d;
      s.predDirY /= d;
    }

    const predictionDistance = 100;
    const px = mx + s.predDirX * predictionDistance;
    const py = my + s.predDirY * predictionDistance;

    if (s.timer >= 1.25 && s.timer <= 2.25 && s.beams.length == 0) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Slash/Silence_Slash.ogg`,
        0.8,
        undefined,
        undefined,
        undefined,
        "50",
      );
      const base =
        Math.atan2(s.predDirY, s.predDirX) +
        ((Math.random() - 0.5) * Math.PI) / 3;
      if (hardMode && phase == 4) {
        const spread = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread3 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();
        const spread4 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread4, 1.25));
      } else {
        const spread = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread3 = Math.PI / 2.571 + (Math.PI / 4.5) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
      }
    }

    s.timer += dt;

    let needsCompactSlash = false;
    for (const b of s.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        if (!b.shake) {
          b.shake = true;
          shakeScreen();
        }
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompactSlash = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompactSlash) compact(s.beams);

    if (s.t >= 5) {
      s.futileT += dt;
      s.rift.t += dt;
      updateBloodPool(s.bloodPool, dt);
    }

    const r = s.rift;
    if (r.t >= 0.01 && r.t <= 0.01 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Start.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Crack.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (r.t >= 1 && r.t <= 1 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Variation_${Math.floor(1 + Math.random() * 3)}.ogg`,
        undefined,
        undefined,
        undefined,
        undefined,
        "50",
      );
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Futile/Futile_Fire.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }
    if (r.t < 0.25) {
      const p = r.t / 0.25;
      r.scale = 1 - (1 - p) * (1 - p);
    } else if (r.t < 1) {
      r.scale = 1;
    } else {
      const p = (r.t - 1) * 2;
      r.scale = Math.max(0, 1 - p * p);
    }

    if (s.rift.t >= 1 && s.rift.t < 3 && !s.snake) {
      s.snake = spawnSnake(s.rift);
      startBloodPool(s.bloodPool, s.rift);
    }

    const sn = s.snake;
    if (sn) {
      const dx = mx - sn.x;
      const dy = my - sn.y;

      const vLen = Math.sqrt(sn.vx * sn.vx + sn.vy * sn.vy) || 1;
      const vx = sn.vx / vLen;
      const vy = sn.vy / vLen;

      const px = -vy;
      const py = vx;

      const side = dx * px + dy * py;
      const forward = dx * vx + dy * vy;
      const TURN_STRENGTH =
        12 * (forward < 0 ? 0.5 : 1) * (hardMode ? 1.25 : 1);

      sn.vx += px * side * TURN_STRENGTH * dt;
      sn.vy += py * side * TURN_STRENGTH * dt;

      const newLen = Math.sqrt(sn.vx * sn.vx + sn.vy * sn.vy) || 1;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const speed = 2500 * Math.max(1, Math.min(2, dist / 1000));

      sn.vx = (sn.vx / newLen) * speed;
      sn.vy = (sn.vy / newLen) * speed;

      sn.x += sn.vx * dt;
      sn.y += sn.vy * dt;

      const off = 100;
      if (s.rift.t < 3) {
        s.trail.push({
          x: sn.x + (Math.random() - 0.5) * off,
          y: sn.y + (Math.random() - 0.5) * off,
          r: 200,
          a: Math.random() * Math.PI * 2,
        });
        shakeScreen();
      }

      if (s.rift.t >= 3) {
        sn.vx *= 0.85;
        sn.vy *= 0.85;
      }
    }

    for (const p of s.trail) {
      const dx = p.x - mx;
      const dy = p.y - my;
      if (dx * dx + dy * dy < p.r * p.r && p.r > 176) {
        checkDeath("Celestial");
      }
      p.r -=
        dt *
        Math.max(50, p.r) *
        1.25 *
        (s.futileT >= 12 ? (s.futileT - 11) * 1.25 : 1);
    }
    s.trail = s.trail.filter((p) => p.r > 0);

    if (s.rift.t >= 3) {
      s.cycle++;

      if (s.cycle < 4) {
        s.rift = spawnFutileRift();
      }

      s.snake = null;
    }
  }
  function drawSecondSilence(ctx) {
    const s = stateSecondSilence;

    drawBloodPool(ctx, s.bloodPool);

    if (s.active) {
      if (!uldm) {
        for (const p of s.particles) {
          ctx.save();

          ctx.globalAlpha = (s.t > 5 ? 1 : 0.2) * (s.t < 0.25 ? s.t * 4 : 1);

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          if (!p.ellipse) {
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

            ctx.strokeStyle = "#ff00cc";
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          ctx.restore();
        }
      }

      ctx.save();

      const forwardOffset = 125;
      const ox = s.cx + Math.cos(s.angle) * forwardOffset;
      const oy = s.cy + Math.sin(s.angle) * forwardOffset;
      ctx.translate(ox, oy);
      ctx.rotate(s.angle);

      const dx = mouse.x - s.cx;
      const dy = mouse.y - s.cy;

      const cos = Math.cos(-s.angle);
      const sin = Math.sin(-s.angle);

      const rx = dx * cos - dy * sin;
      const x = rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;
      const randLineWidth = 0;

      const isLethal = s.t >= 5;

      ctx.save();
      if (isLethal) {
        const alpha = s.t < 0.25 ? s.t * 4 : 1;

        const glowLen = 1500;
        const glowWidth = s.w * 1.1;

        ctx.scale(1, glowWidth / glowLen);

        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, glowLen);
        grad.addColorStop(0, "#ff00cc");
        grad.addColorStop(0.5, "#ff00cc");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.globalAlpha = (Math.random() * 0.25 + 0.75) * alpha;
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.arc(0, 0, glowLen, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(-randLineWidth / 2, -s.w / 2 - randLineWidth / 2);
      ctx.lineTo(-randLineWidth / 2, s.w / 2 + randLineWidth / 2);
      ctx.lineTo(-forwardOffset - randLineWidth / 2, 0);
      ctx.closePath();

      if (isLethal) {
        ctx.fillStyle = "#ff00cc";
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      }

      ctx.restore();

      if (!isLethal) {
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.rect(Math.max(x, 0), -s.w / 2, len, s.w);
        ctx.stroke();

        ctx.fillStyle = "black";
      }

      const edgeOffset = s.w / 2;
      const glowSize = 400;

      ctx.save();
      ctx.globalAlpha =
        (isLethal ? Math.random() * 0.25 + 0.5 : 0.05) *
        (s.t < 0.25 ? s.t * 4 : 1);

      let grad = ctx.createLinearGradient(
        0,
        -edgeOffset - glowSize,
        0,
        -edgeOffset,
      );
      grad.addColorStop(0, "rgba(255,0,192,0)");
      grad.addColorStop(1, "#ff00cc");

      ctx.fillStyle = grad;
      ctx.fillRect(Math.max(x, 0), -edgeOffset - glowSize, len, glowSize);

      let grad2 = ctx.createLinearGradient(
        0,
        edgeOffset,
        0,
        edgeOffset + glowSize,
      );
      grad2.addColorStop(0, "#ff00cc");
      grad2.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = grad2;
      ctx.fillRect(Math.max(x, 0), edgeOffset, len, glowSize);

      ctx.restore();

      ctx.restore();
    }

    if (s.rift) {
      ctx.save();
      ctx.translate(s.rift.x, s.rift.y);
      ctx.rotate(s.rift.angle);
      ctx.scale(s.rift.scale, s.rift.scale);

      const glowSize = 300;
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
      ctx.fill();

      drawRiftScars(ctx, s.rift, true);

      ctx.restore();
    }

    for (const p of s.trail) {
      ctx.save();

      ctx.translate(p.x, p.y);

      const glowSize = 100;
      const glow = ctx.createRadialGradient(0, 0, p.r, 0, 0, p.r + glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + glowSize, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.strokeStyle = "#ff00cc";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.rotate(p.a);

      const len = Math.max(0, Math.min(30, p.r * 0.6 - 30));
      const w = 1000;

      if (len > 0 && !uldm) {
        const grad = ctx.createLinearGradient(
          -len / 2 - glowSize,
          0,
          -len / 2,
          0,
        );
        grad.addColorStop(0, "rgba(255,0,192,0)");
        grad.addColorStop(1, `rgba(255,0,192,1)`);

        ctx.fillStyle = grad;
        ctx.fillRect(-len / 2 - glowSize, -w / 2, glowSize, w);

        const grad2 = ctx.createLinearGradient(
          len / 2,
          0,
          len / 2 + glowSize,
          0,
        );
        grad2.addColorStop(0, `rgba(255,0,192,1)`);
        grad2.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad2;
        ctx.fillRect(len / 2, -w / 2, glowSize, w);

        const topGrad = ctx.createLinearGradient(
          0,
          -w / 2 - glowSize,
          0,
          -w / 2,
        );
        topGrad.addColorStop(0, "rgba(255,0,192,0)");
        topGrad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = topGrad;
        ctx.fillRect(-len / 2 - 1, -w / 2 - glowSize, len + 2, glowSize);

        const bottomGrad = ctx.createLinearGradient(
          0,
          w / 2,
          0,
          w / 2 + glowSize,
        );
        bottomGrad.addColorStop(0, "#ff00cc");
        bottomGrad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = bottomGrad;
        ctx.fillRect(-len / 2 - 1, w / 2, len + 2, glowSize);

        const points = [
          [-len / 2, -w / 2, -1.0083, -0.9983],
          [len / 2, -w / 2, 0.0083, -0.9983],
          [-len / 2, w / 2, -1.0083, -0.0017],
          [len / 2, w / 2, 0.0083, -0.0017],
        ];
        for (const [x, y, ox, oy] of points) {
          const grad = ctx.createRadialGradient(x, y, 0, x, y, glowSize);

          grad.addColorStop(0, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(
            x + ox * glowSize,
            y + oy * glowSize,
            glowSize,
            glowSize,
          );
        }

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;
        ctx.strokeRect(-len / 2, -w / 2, len, w);
      }

      ctx.restore();
    }

    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2 && c.r >= 0) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }

    for (const b of s.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }
  function drawSecondSilenceFront(ctx) {
    const s = stateSecondSilence;

    if (s.active) {
      ctx.save();

      const forwardOffset = 125;
      const ox = s.cx + Math.cos(s.angle) * forwardOffset;
      const oy = s.cy + Math.sin(s.angle) * forwardOffset;
      ctx.translate(ox, oy);
      ctx.rotate(s.angle);

      const dx = mouse.x - s.cx;
      const dy = mouse.y - s.cy;

      const cos = Math.cos(-s.angle);
      const sin = Math.sin(-s.angle);

      const rx = dx * cos - dy * sin;
      const x = rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      const isLethal = s.t >= 5;

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(0.25, -s.w / 2);
      ctx.lineTo(0.25, s.w / 2);
      ctx.lineTo(-forwardOffset, 0);
      ctx.closePath();

      if (isLethal) {
        ctx.fillStyle = "black";
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      } else {
        ctx.fillStyle = "#ff00cc";
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      }

      ctx.restore();

      if (!isLethal) {
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "black";
      }

      const edgeOffset = s.w / 2;
      const glowSize = 400;

      ctx.save();
      ctx.globalAlpha = (isLethal ? 0.25 : 0) * (s.t < 0.25 ? s.t * 4 : 1);
      ctx.fillStyle = "#ff00cc";
      const w = s.w * (Math.random() + 1);
      ctx.fillRect(Math.max(x, 0), -w / 2, len, w);
      ctx.restore();
      ctx.fillRect(Math.max(x, 0), -s.w / 2, len, s.w);

      ctx.restore();
      if (!uldm) {
        for (const p of s.particles) {
          ctx.save();

          ctx.globalAlpha = (s.t > 5 ? 1 : 0.2) * (s.t < 0.25 ? s.t * 4 : 1);
          ctx.fillStyle = "black";

          if (s.t < 5 && p.ellipse) {
            ctx.save();
            ctx.globalAlpha = 0.5 * (s.t < 0.25 ? s.t * 4 : 1);
            const angle = s.angle;
            const long = p.r * 0.5;
            const short = p.r * 0.1;

            ctx.beginPath();
            ctx.ellipse(p.x, p.y, long, short, angle, 0, Math.PI * 2);

            ctx.strokeStyle = "#ff00cc";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = "black";
            ctx.fill();
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      ctx.restore();
    }

    if (s.rift) {
      ctx.save();
      ctx.translate(s.rift.x, s.rift.y);
      ctx.rotate(s.rift.angle);
      ctx.scale(s.rift.scale, s.rift.scale);

      drawRiftScars(ctx, s.rift);

      ctx.restore();
    }

    for (const p of s.trail) {
      ctx.save();

      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);

      ctx.fillStyle = "black";
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();

      const len = Math.max(0, Math.min(30, p.r * 0.6 - 30));
      const w = 1000;

      if (len > 0 && !uldm) {
        ctx.fillStyle = "black";
        ctx.fillRect(-len / 2, -w / 2, len, w);
      }

      ctx.restore();
    }

    for (const b of s.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }

    for (const e of s.explosions) {
      const r = e.r * (1 - Math.pow(e.t, 5));
      const spikes = e.s;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot * Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2;
        const inner = r * 0.667;
        const outer = r * 0.833;
        ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(
          Math.cos(a + Math.PI / spikes) * outer,
          Math.sin(a + Math.PI / spikes) * outer,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.r >= 0) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    const r = s.rift;
    if (s.rift && s.rift.t <= 2 && r) {
      const cam = getCameraPos();

      const cx = cam.x + window.innerWidth / 2;
      const cy = cam.y + window.innerHeight / 2;

      const dx = r.x - cx;
      const dy = r.y - cy;
      const ang = Math.atan2(dy, dx);

      const halfW = window.innerWidth / 2 - 60;
      const halfH = window.innerHeight / 2 - 60;

      const scale =
        Math.min(
          halfW / (Math.abs(Math.cos(ang)) || 0.0001),
          halfH / (Math.abs(Math.sin(ang)) || 0.0001),
        ) * 0.7;

      const ex = cx + Math.cos(ang) * scale;
      const ey = cy + Math.sin(ang) * scale;

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);

      ctx.scale(s.rift.scale * 0.5, s.rift.scale * 0.5);

      const glowSize = 300;
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
      glow.addColorStop(0, "rgba(255,0,192,1)");
      glow.addColorStop(0.5, "rgba(255,0,192,0.75)");
      glow.addColorStop(1, "rgba(255,0,192,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
      ctx.fill();

      drawRiftScars(ctx, r, true);
      drawRiftScars(ctx, r);

      ctx.restore();

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);

      ctx.fillStyle = "#ff00cc";
      ctx.font = `${s.rift.scale * 100}px monospace`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      ctx.fillText("➤", s.rift.scale * 100, 0);

      ctx.restore();
    }
  }

  const stateSecondSilenceHard = {
    t: 0,
    cx: 0,
    cy: 0,
    ex: 0,
    ey: 0,
    prevMx: 0,
    prevMy: 0,
    len: 20000,
    w: 417,
    active: false,
    particles: [],
    pTimer: 0,

    crumbleT: 0,
    circles: [],
    explosions: [],

    beams: [],
    timer: 0,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),

    spokes: [],
    tCut: 0,
    cycle: 0,
    spawned: false,
    cxCut: 0,
    cyCut: 0,

    circlesImp: [],
    spawnTimer: 0,
    spawnedImp: 0,

    daggers: [],
  };
  function enterSecondSilenceHard() {
    const s = stateSecondSilenceHard;
    const cx = WORLD_WIDTH / 2;
    const cy = WORLD_HEIGHT / 2;
    const ang = Math.atan2(cy - mouse.y, cx - mouse.x);
    s.cx = mouse.x + Math.cos(ang) * 1000;
    s.cy = mouse.y + Math.sin(ang) * 1000;
    enterFixed(s.cx, s.cy, true, () => {
      s.t = 0;
      s.active = true;
      s.w = 417;
      s.angle = 0;
      s.baseAngle = Math.random() * Math.PI * 2;
      s.prevAngle = 0;
      s.dir = Math.random() < 0.5;
      s.ex = mouse.x;
      s.ey = mouse.y;
      s.particles = [];
      s.pTimer = 0;
      s.crumbleT = 0;
      s.circles = [];
      s.explosions = [];
      s.beams = [];
      s.timer = 0;
      s.prevMx = mouse.x;
      s.prevMy = mouse.y;
      s.change = false;
      s.predDirX = Math.cos(Math.random() * Math.PI * 2);
      s.predDirY = Math.sin(Math.random() * Math.PI * 2);

      s.spokes = [];
      s.tCut = 0;
      s.cycle = 0;
      s.spawned = false;
      s.changeCut = false;
      s.cxCut = 0;
      s.cyCut = 0;

      s.circlesImp = [];
      s.spawnTimer = 0;
      s.spawnedImp = 0;

      const dir = Math.random() < 0.5 ? 1 : -1;
      s.daggers = [];
      for (let i = 0; i < (hardMode && phase == 4 ? 5 : 4); i++) {
        const baseAngle = (i / (hardMode && phase == 4 ? 5 : 4)) * Math.PI * 2;
        s.daggers.push({
          t: 0,
          baseAngle,
          startAngle: baseAngle,
          targetAngle: baseAngle + Math.PI * 2 * dir,

          delay: 0,
          slashT: 0,
          slashing: false,
        });
      }
    });
    setGiftMultiplier(0.5);
  }
  function updateSecondSilenceHard(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateSecondSilenceHard;

    s.t += dt;
    if (s.t >= 4 && !s.change) {
      s.change = true;
      changeEnemy(Celestial_FinalSwing);
    }
    s.pTimer += dt;
    for (const e of s.explosions) e.t += dt;
    s.explosions = s.explosions.filter((e) => e.t < 1);

    const follow = 1 - Math.exp(-(hardMode ? 1 : 0.8) * dt);

    s.ex += (mx - s.ex) * follow;
    s.ey += (my - s.ey) * follow;

    const dirSign = s.dir ? 1 : -1;
    if (s.t < 5) {
      const rotSpeed = (Math.PI * 2) / 5;
      s.angle = s.baseAngle + rotSpeed * s.t * dirSign;
    } else {
      const rotSpeed1 = (Math.PI * 2) / 5;
      const rotSpeed2 = (Math.PI * 2) / 9;

      const angleAt5 = s.baseAngle + rotSpeed1 * 5 * dirSign;
      const t2 = s.t - 5;

      s.angle = angleAt5 + rotSpeed2 * t2 * dirSign;
    }
    const angleDelta = s.angle - s.prevAngle;
    s.prevAngle = s.angle;

    const mvx = mx - s.prevMx;
    const mvy = my - s.prevMy;
    s.prevMx = mx;
    s.prevMy = my;
    const bx = Math.cos(s.angle);
    const by = Math.sin(s.angle);
    const dir = mvx * bx + mvy * by;

    if (s.t < 14 && s.pTimer >= 0.02) {
      setGiftMultiplier(0.5);
      s.pTimer = 0;

      const spawnCount = 200;

      const nx = Math.cos(s.angle + Math.PI / 2);
      const ny = Math.sin(s.angle + Math.PI / 2);

      for (let i = 0; i < spawnCount; i++) {
        const angle = s.angle;
        const len = s.len;

        const t = Math.random();
        const along = t * len + 125;

        const forward = dir >= 0 ? 1 : -1;
        const edgeSide = Math.random() < 0.5 ? -1 : 1;
        const trailingOffset = (s.w / 2) * forward * edgeSide;
        const leadingOffset = (s.w / 1.5) * forward * edgeSide;
        const isLeading = Math.random() < 0.35;
        const spread = isLeading ? leadingOffset : trailingOffset;

        const px = s.cx + bx * along + nx * spread;
        const py = s.cy + by * along + ny * spread;

        if (s.t >= 5) {
          s.particles.push({
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * (s.t > 5 ? 1000 : 100),
            vy: (Math.random() - 0.5) * (s.t > 5 ? 1000 : 100),
            r: Math.random() * 40,
            t: 0,
            life: 0.25 + Math.random() * 0.25,
            active: true,
          });
        }

        if (s.t < 5 && Math.random() < 0.05) {
          const innerSpread = (Math.random() - 0.5) * s.w * 0.8;

          const px2 = s.cx + bx * along + nx * innerSpread;
          const py2 = s.cy + by * along + ny * innerSpread;

          const speed = 200 * (0.5 + Math.random() * 0.5);
          s.particles.push({
            x: px2,
            y: py2,
            vx: bx * speed,
            vy: by * speed,
            r: Math.random() * 40 + 40,
            t: 0,
            life: 0.5 + Math.random() * 0.5,
            active: true,
            ellipse: true,
          });
        }
      }
    }

    const cos = Math.cos(-s.angle);
    const sin = Math.sin(-s.angle);

    if (s.t >= 5) {
      if (s.t <= 14) shakeScreen();
      if (s.t <= 5 + dt) {
        enterFixed(-1000, -1000, false);
      }
      if (s.t >= 6 && s.t <= 6 + dt) {
        const cx = mouse.x + (Math.random() - 0.5) * 2000;
        const cy = mouse.y + (Math.random() - 0.5) * 2000;
        s.cxCut = cx;
        s.cyCut = cy;
        changeEnemy(Celestial_CutterStart, false, () => {
          changeEnemy(Celestial_CutterLoop, true);
        });
        enterFixed(cx, cy, false);
      }

      const mmx = mx - s.cx;
      const mmy = my - s.cy;

      const rx = mmx * cos - mmy * sin;
      const ry = mmx * sin + mmy * cos;

      if (rx > 0 && rx < s.len && Math.abs(ry) < s.w / 2 && s.active) {
        checkDeath("Celestial");
      }
    }

    s.crumbleT += dt;
    if (s.t >= 6 && s.crumbleT >= 2 && s.t < 14) {
      for (let i = 0; i < (casualMode ? 200 : 300); i++) {
        s.circles.push(spawnCircle(2));
      }
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
      s.crumbleT = 0;
    }
    if (s.t >= 7 && s.crumbleT >= 1 && s.crumbleT <= 1 + dt && s.t < 13) {
      for (let i = 0; i < (casualMode ? 200 : 300); i++) {
        s.circles.push(spawnCircle(2));
      }
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Charge.ogg`,
        0.9,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    let needsCompact = false;
    for (const p of s.particles) {
      p.t += dt;

      if (p.ellipse) {
        const c = Math.cos(angleDelta);
        const sA = Math.sin(angleDelta);

        const rx = p.x - s.cx;
        const ry = p.y - s.cy;

        p.x = s.cx + rx * c - ry * sA;
        p.y = s.cy + rx * sA + ry * c;

        const rvx = p.vx;
        const rvy = p.vy;

        p.vx = rvx * c - rvy * sA;
        p.vy = rvx * sA + rvy * c;

        const accel = 200 * dt;
        p.vx += Math.cos(s.angle) * accel;
        p.vy += Math.sin(s.angle) * accel;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 5;

      if (p.t > p.life) {
        p.active = false;
        needsCompact = true;
      }

      const dx = p.x - s.cx;
      const dy = p.y - s.cy;

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfLen = s.len;
      const halfW = s.w / 2 + 100;

      if (Math.abs(rx) > halfLen || Math.abs(ry) > halfW) {
        p.active = false;
        needsCompact = true;
      }
    }
    if (needsCompact) compact(s.particles);

    if (s.t <= dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/DeathInBloom/Silence_Charge.ogg`,
        1.25,
        undefined,
        undefined,
        undefined,
        "50",
      );
    } else if (s.t >= 5 && s.t <= 5 + dt) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/DeathInBloom/Silence_Firing.ogg`,
        0.667,
        undefined,
        undefined,
        undefined,
        "50",
      );
    }

    if (s.t >= 5 && s.t < 14) {
      s.w = Math.random() * 50 + 367;
    }
    if (s.t >= 14) {
      s.w -= dt * 1000;
      if (s.w <= 0 && s.active) {
        s.w = 0;
        setGiftMultiplier(1);
        s.active = false;
      }
    }

    let needsCompactCrumble = false;
    for (const c of s.circles) {
      c.t += dt;

      if (c.t < 2) {
        const dx = mx - c.tx;
        const dy = my - c.ty;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.tx += dx * followAmount;
        c.ty += dy * followAmount;
        const p = c.t / 2;

        const eased = 1 - (1 - p) * (1 - p);

        c.x = c.sx + (c.tx - c.sx) * eased;
        c.y = c.sy + (c.ty - c.sy) * eased;
      }

      if (c.t < 0.5) {
        const p = c.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        c.r = c.targetR * eased;
      } else if (c.t < 2) {
        c.r = c.targetR;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          if (s.circles.indexOf(c) == 0) {
            playSound(
              `./ASSET/Sound/Enemies/Celestial/Crumble/Crumble_Fire.ogg`,
              0.9,
              undefined,
              undefined,
              undefined,
              "50",
            );
          }
          s.explosions.push({
            x: c.x,
            y: c.y,
            r: c.targetR,
            t: 0,
            rot: Math.random(),
            s: Math.floor(10 + Math.random() * 11),
          });
        }
        c.r = c.targetR * (1 - Math.min(c.t - 2, 1));
        if (c.r <= 0) {
          c.active = false;
          needsCompactCrumble = true;
        }
      }

      if (c.t >= 2 && c.t <= 2.1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        if (dx * dx + dy * dy <= c.r * c.r) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompactCrumble) compact(s.circles);

    const moveLen = Math.hypot(mvx, mvy);

    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      s.predDirX += (tx - s.predDirX) * Math.min(1, dt * turnSpeed);
      s.predDirY += (ty - s.predDirY) * Math.min(1, dt * turnSpeed);

      const d = Math.hypot(s.predDirX, s.predDirY) || 1;

      s.predDirX /= d;
      s.predDirY /= d;
    }

    const predictionDistance = 100;
    const px = mx + s.predDirX * predictionDistance;
    const py = my + s.predDirY * predictionDistance;

    if (s.timer >= 3.5 && s.timer <= 4.5 && s.beams.length == 0) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Slash/Silence_Slash.ogg`,
        0.8,
        undefined,
        undefined,
        undefined,
        "50",
      );
      const base =
        Math.atan2(s.predDirY, s.predDirX) +
        ((Math.random() - 0.5) * Math.PI) / 3;
      if (hardMode && phase == 4) {
        const spread = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread3 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();
        const spread4 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread4, 1.25));
      } else {
        const spread = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread3 = Math.PI / 2.571 + (Math.PI / 4.5) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
      }
    }

    s.timer += dt;

    let needsCompactSlash = false;
    for (const b of s.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        if (!b.shake) {
          b.shake = true;
          shakeScreen();
        }
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompactSlash = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompactSlash) compact(s.beams);

    if (s.t >= 6) {
      const mx = mouse.x;
      const my = mouse.y;
      s.tCut += dt;

      if (!s.spawned) {
        if (s.cycle == 0)
          playSound(
            `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        else
          playSound(
            `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Charge_Var.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        s.spokes.push(spawnPizza(s, undefined, ["cxCut", "cyCut"]));
        s.spawned = true;
      }

      for (const sp of s.spokes) {
        sp.t += dt;

        const p = Math.min(sp.t / 2, 1);
        if (p < 1) {
          const cursorAngle = Math.atan2(my - sp.y, mx - sp.x);
          let angleDiff = cursorAngle - sp.targetAngle;
          if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
          const turnSpeed = 0.1;
          sp.targetAngle += angleDiff * Math.min(1, dt * turnSpeed);
        }
        const eased = 1 - (1 - p) * (1 - p);
        sp.angle = sp.startAngle + (sp.targetAngle - sp.startAngle) * eased;

        if (sp.t >= 2 && sp.t < 2.5) {
          const len = 20000;
          const w = 90;

          const dx = mx - sp.x;
          const dy = my - sp.y;

          for (let i = 0; i < (casualMode ? 6 : 8); i++) {
            const angle = sp.angle + i * (Math.PI / (casualMode ? 3 : 4));

            const cos = Math.cos(-angle);
            const sin = Math.sin(-angle);

            const rx = dx * cos - dy * sin;
            const ry = dx * sin + dy * cos;

            const halfLen = len;
            const halfW = w / 2;

            if (Math.abs(rx) < halfLen && Math.abs(ry) < halfW && sp.t < 2.1) {
              checkDeath("Celestial");
              break;
            }
          }
        }
        if (sp.t >= 2.5) {
          sp.offset += dt * 10000;
        }
        if (sp.t > 3) {
          sp.active = false;
        }
      }

      if (s.tCut >= 1.75 && s.cycle == 3 && !s.changeCut) {
        s.changeCut = true;
        changeEnemy(Celestial_CutterEnd);
      }
      if (s.tCut >= 2) {
        s.tCut = 0;
        s.cycle++;
        shakeScreen();
        if (s.cycle < 4) {
          s.spawned = false;
          s.changeCut = false;
          playSound(
            `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Impact.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/PizzaCutter/Cutter_Final.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
      }
    }

    if (!s.prevMouse) {
      s.prevMouse = { x: mx, y: my };
    }
    const vx = mx - s.prevMouse.x;
    const vy = my - s.prevMouse.y;
    s.prevMouse.x = mx;
    s.prevMouse.y = my;
    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      s.lastDirX = vx / len;
      s.lastDirY = vy / len;
    }

    s.spawnTimer += dt;

    const interval = 1 / 15;
    while (s.spawnTimer >= interval && s.spawnedImp < 15) {
      s.spawnTimer -= interval;
      s.spawnedImp++;
      s.circlesImp.push(spawnImplosionCircle());
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Charge.ogg`,
        1.5,
        undefined,
        undefined,
        undefined,
        true,
      );
    }

    let needsCompactImp = false;
    for (const c of s.circlesImp) {
      c.t += dt;
      c.rotation += dt * (c.phase === 2 ? 24 : (Math.PI * 2) / 1.5);
      if (c.phase <= 1) {
        const dx = mx - c.x;
        const dy = my - c.y;
        const followSpeed = 0.1;
        const followAmount = Math.min(1, dt * followSpeed);
        c.x += dx * followAmount;
        c.y += dy * followAmount;
      }
      c.opacity += dt * 4;

      if (c.t < 0.25) {
        c.r = 5;
      } else if (c.t < 1.5) {
        const p = (c.t - 0.25) / 1.25;
        const eased = p * p * (3 - 2 * p);
        c.r = c.targetR * eased;
        c.phase = 1;
      } else {
        if (!c.shake) {
          c.shake = true;
          shakeScreen();
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Implosion/Boom_Explode_${1 + Math.floor(Math.random() * 3)}.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            true,
          );
        }
        if (c.phase < 2) {
          c.burstT = 0;
        }
        c.phase = 2;
        c.burstT += dt;
        c.r -= dt * 600;
        if (c.r <= 0) {
          c.active = false;
          needsCompactImp = true;
        }
      }

      if (c.phase === 2) {
        const dx = mx - c.x;
        const dy = my - c.y;

        const hitR = c.r;

        if (dx * dx + dy * dy <= hitR * hitR && c.burstT < 0.1) {
          checkDeath("Celestial");
        }
      }
    }
    if (needsCompactImp) compact(s.circlesImp);

    for (const d of s.daggers) {
      d.t += dt;

      const spinDuration = 1.5;
      const moveDuration = 0.5;

      if (s.daggers.indexOf(d) === 0) {
        if (d.t >= 0.5 && d.t <= 0.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Spawn.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 1.5 && d.t <= 1.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Aim.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        } else if (d.t >= 2.5 && d.t <= 2.5 + dt) {
          playSound(
            `./ASSET/Sound/Enemies/Celestial/Breaker/Silence_Daggers_Fire.ogg`,
            0.9,
            undefined,
            undefined,
            undefined,
            "50",
          );
        }
      }

      if (d.t <= spinDuration) {
        const p = d.t / spinDuration;
        d.angle = d.startAngle + (d.targetAngle - d.startAngle) * p;

        d.cx = mx;
        d.cy = my;
        d.radius = 200;

        d.worldX = d.cx + Math.cos(d.angle) * d.radius;
        d.worldY = d.cy + Math.sin(d.angle) * d.radius;
      } else {
        if (!d.transitionInit) {
          d.transitionInit = true;

          const dirX = s.lastDirX ?? 0;
          const dirY = s.lastDirY ?? -1;

          const backDist = 150;
          d.targetCX = mx - dirX * backDist;
          d.targetCY = my - dirY * backDist;

          const spread = (10 * Math.PI) / 180;
          const index = s.daggers.indexOf(d);
          d.offset = (index - (hardMode && phase == 4 ? 2 : 1.5)) * spread;

          d.startCX = d.worldX;
          d.startCY = d.worldY;
          d.startAngle = d.angle;
        }

        const p = Math.min((d.t - spinDuration) / moveDuration, 1);

        const ease = 1 - (1 - p) * (1 - p);

        d.cx = d.startCX + (d.targetCX - d.startCX) * ease;
        d.cy = d.startCY + (d.targetCY - d.startCY) * ease;

        if (d.t < 2.5) {
          d.angle = Math.atan2(my - d.cy, mx - d.cx) + d.offset;
        }

        d.radius = 0;

        const slashStart = 2.5 + d.delay;

        if (d.t >= slashStart && !d.slashing) {
          d.slashing = true;
          d.slashT = 0;
          d.slashInit = false;
        }

        if (d.slashing) {
          d.slashT += dt;

          const slashDuration = 1;
          const p = Math.min(d.slashT / slashDuration, 1);

          const slashDist = 1000;

          if (!d.slashInit) {
            d.slashInit = true;
            shakeScreen();

            d.slashStartX = d.cx;
            d.slashStartY = d.cy;

            d.slashAngle = d.angle;
          }

          d.cx = d.slashStartX + Math.cos(d.slashAngle) * slashDist * p;

          d.cy = d.slashStartY + Math.sin(d.slashAngle) * slashDist * p;

          const dx = mx - d.cx;
          const dy = my - d.cy;

          const cos = Math.cos(-d.angle);
          const sin = Math.sin(-d.angle);

          const rx = dx * cos - dy * sin;
          const ry = dx * sin + dy * cos;

          const len = 140;
          const w = 60;

          if (rx > -40 && rx < len && Math.abs(ry) < w / 2 && d.slashT < 1) {
            checkDeath("Celestial");
          }
        }
      }
    }
  }
  function drawSecondSilenceHard(ctx) {
    const s = stateSecondSilenceHard;

    if (s.active) {
      if (!uldm) {
        for (const p of s.particles) {
          ctx.save();

          ctx.globalAlpha = (s.t > 5 ? 1 : 0.2) * (s.t < 0.25 ? s.t * 4 : 1);

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;

          ctx.beginPath();
          if (!p.ellipse) {
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

            ctx.strokeStyle = "#ff00cc";
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          ctx.restore();
        }
      }

      ctx.save();

      const forwardOffset = 125;
      const ox = s.cx + Math.cos(s.angle) * forwardOffset;
      const oy = s.cy + Math.sin(s.angle) * forwardOffset;
      ctx.translate(ox, oy);
      ctx.rotate(s.angle);

      const dx = mouse.x - s.cx;
      const dy = mouse.y - s.cy;

      const cos = Math.cos(-s.angle);
      const sin = Math.sin(-s.angle);

      const rx = dx * cos - dy * sin;
      const x = rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;
      const randLineWidth = 0;

      const isLethal = s.t >= 5;

      ctx.save();
      if (isLethal) {
        const alpha = s.t < 0.25 ? s.t * 4 : 1;

        const glowLen = 1500;
        const glowWidth = s.w * 1.1;

        ctx.scale(1, glowWidth / glowLen);

        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, glowLen);
        grad.addColorStop(0, "#ff00cc");
        grad.addColorStop(0.5, "#ff00cc");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.globalAlpha = (Math.random() * 0.25 + 0.75) * alpha;
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.arc(0, 0, glowLen, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(-randLineWidth / 2, -s.w / 2 - randLineWidth / 2);
      ctx.lineTo(-randLineWidth / 2, s.w / 2 + randLineWidth / 2);
      ctx.lineTo(-forwardOffset - randLineWidth / 2, 0);
      ctx.closePath();

      if (isLethal) {
        ctx.fillStyle = "#ff00cc";
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      }

      ctx.restore();

      if (!isLethal) {
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.rect(Math.max(x, 0), -s.w / 2, len, s.w);
        ctx.stroke();

        ctx.fillStyle = "black";
      }

      const edgeOffset = s.w / 2;
      const glowSize = 400;

      ctx.save();
      ctx.globalAlpha =
        (isLethal ? Math.random() * 0.25 + 0.5 : 0.05) *
        (s.t < 0.25 ? s.t * 4 : 1);

      let grad = ctx.createLinearGradient(
        0,
        -edgeOffset - glowSize,
        0,
        -edgeOffset,
      );
      grad.addColorStop(0, "rgba(255,0,192,0)");
      grad.addColorStop(1, "#ff00cc");

      ctx.fillStyle = grad;
      ctx.fillRect(Math.max(x, 0), -edgeOffset - glowSize, len, glowSize);

      let grad2 = ctx.createLinearGradient(
        0,
        edgeOffset,
        0,
        edgeOffset + glowSize,
      );
      grad2.addColorStop(0, "#ff00cc");
      grad2.addColorStop(1, "rgba(255,0,192,0)");

      ctx.fillStyle = grad2;
      ctx.fillRect(Math.max(x, 0), edgeOffset, len, glowSize);

      ctx.restore();

      ctx.restore();
    }

    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t >= 2 && c.r >= 0) {
        const glow = 100;

        const grad = ctx.createRadialGradient(0, 0, c.r, 0, 0, c.r + glow);
        grad.addColorStop(0, "rgba(255,0,192,1)");
        grad.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r + glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "transparent";
      }

      ctx.restore();
    }

    for (const b of s.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }

    for (const sp of s.spokes) {
      ctx.save();

      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);

      const isLethal = sp.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = isLethal ? 90 : 100;
        const dx = mouse.x - sp.x;
        const dy = mouse.y - sp.y;

        const cos = Math.cos(
          -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
        );
        const sin = Math.sin(
          -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
        );

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = sp.t >= 2.75 ? Math.min(0, (3 - sp.t) * 4) : 1;

          const drawX = Math.max(x, sp.offset);
          const glow = 100;

          const gradTop = ctx.createLinearGradient(0, -w / 2 - glow, 0, -w / 2);
          gradTop.addColorStop(0, "rgba(255,0,192,0)");
          gradTop.addColorStop(1, "rgba(255,0,192,1)");

          ctx.fillStyle = gradTop;
          ctx.fillRect(drawX, -w / 2 - glow, len, glow);

          const gradBot = ctx.createLinearGradient(0, w / 2, 0, w / 2 + glow);
          gradBot.addColorStop(0, "rgba(255,0,192,1)");
          gradBot.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = gradBot;
          ctx.fillRect(drawX, w / 2, len, glow);

          const leftGrad = ctx.createLinearGradient(drawX - glow, 0, drawX, 0);
          leftGrad.addColorStop(0, "rgba(255,0,192,0)");
          leftGrad.addColorStop(1, "#ff00cc");

          ctx.fillStyle = leftGrad;
          ctx.fillRect(drawX - glow, -w / 2 - 1, glow, w + 2);

          const rightGrad = ctx.createLinearGradient(
            drawX + len,
            0,
            drawX + len + glow,
            0,
          );
          rightGrad.addColorStop(0, "#ff00cc");
          rightGrad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = rightGrad;
          ctx.fillRect(drawX + len, -w / 2 - 1, glow, w + 2);

          const points = [
            [drawX, -w / 2, -0.9983, -1.0083],
            [drawX + len, -w / 2, -0.0017, -1.0083],
            [drawX, w / 2, -0.9983, 0.0083],
            [drawX + len, w / 2, -0.0017, 0.0083],
          ];

          for (const [px, py, ox, oy] of points) {
            const grad = ctx.createRadialGradient(px, py, 0, px, py, glow);

            grad.addColorStop(0, "#ff00cc");
            grad.addColorStop(1, "rgba(255,0,192,0)");

            ctx.fillStyle = grad;
            ctx.fillRect(px + ox * glow, py + oy * glow, glow, glow);
          }

          ctx.strokeStyle = "#ff00cc";
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX, -w / 2, len, w);
        } else if (i < (casualMode ? 3 : 4)) {
          ctx.globalAlpha = sp.t < 0.25 && s.cycle == 0 ? sp.t * 3 : 0.75;

          const grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
          grad.addColorStop(0, "rgba(255,0,192,0)");
          grad.addColorStop(0.45, "#ff00cc");
          grad.addColorStop(0.55, "#ff00cc");
          grad.addColorStop(1, "rgba(255,0,192,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(x, -w / 2, len, w);
        }
      }

      ctx.restore();
    }

    for (const c of s.circlesImp) drawImplosionCircleBack(ctx, c);
    for (const d of s.daggers) {
      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeGlowCanvas, -1100, -1100);

      ctx.restore();
    }
  }
  function drawSecondSilenceHardFront(ctx) {
    const s = stateSecondSilenceHard;

    if (s.active) {
      ctx.save();

      const forwardOffset = 125;
      const ox = s.cx + Math.cos(s.angle) * forwardOffset;
      const oy = s.cy + Math.sin(s.angle) * forwardOffset;
      ctx.translate(ox, oy);
      ctx.rotate(s.angle);

      const dx = mouse.x - s.cx;
      const dy = mouse.y - s.cy;

      const cos = Math.cos(-s.angle);
      const sin = Math.sin(-s.angle);

      const rx = dx * cos - dy * sin;
      const x = rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      const isLethal = s.t >= 5;

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(0.25, -s.w / 2);
      ctx.lineTo(0.25, s.w / 2);
      ctx.lineTo(-forwardOffset, 0);
      ctx.closePath();

      if (isLethal) {
        ctx.fillStyle = "black";
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      } else {
        ctx.fillStyle = "#ff00cc";
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);

        ctx.fill();
      }

      ctx.restore();

      if (!isLethal) {
        ctx.globalAlpha = 0.25 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "#ff00cc";
      } else {
        ctx.globalAlpha = 1 * (s.t < 0.25 ? s.t * 4 : 1);
        ctx.fillStyle = "black";
      }

      const edgeOffset = s.w / 2;
      const glowSize = 400;

      ctx.save();
      ctx.globalAlpha = (isLethal ? 0.25 : 0) * (s.t < 0.25 ? s.t * 4 : 1);
      ctx.fillStyle = "#ff00cc";
      const w = s.w * (Math.random() + 1);
      ctx.fillRect(Math.max(x, 0), -w / 2, len, w);
      ctx.restore();
      ctx.fillRect(Math.max(x, 0), -s.w / 2, len, s.w);

      ctx.restore();
      if (!uldm) {
        for (const p of s.particles) {
          ctx.save();

          ctx.globalAlpha = (s.t > 5 ? 1 : 0.2) * (s.t < 0.25 ? s.t * 4 : 1);
          ctx.fillStyle = "black";

          if (s.t < 5 && p.ellipse) {
            ctx.save();
            ctx.globalAlpha = 0.5 * (s.t < 0.25 ? s.t * 4 : 1);
            const angle = s.angle;
            const long = p.r * 0.5;
            const short = p.r * 0.1;

            ctx.beginPath();
            ctx.ellipse(p.x, p.y, long, short, angle, 0, Math.PI * 2);

            ctx.strokeStyle = "#ff00cc";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = "black";
            ctx.fill();
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      ctx.restore();
    }

    for (const b of s.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }

    for (const e of s.explosions) {
      const r = e.r * (1 - Math.pow(e.t, 5));
      const spikes = e.s;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot * Math.PI * 2);
      ctx.fillStyle = "black";
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2;
        const inner = r * 0.667;
        const outer = r * 0.833;
        ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(
          Math.cos(a + Math.PI / spikes) * outer,
          Math.sin(a + Math.PI / spikes) * outer,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (const c of s.circles) {
      ctx.save();

      ctx.translate(c.x, c.y);

      const alpha = c.t < 2 ? 0.5 : 1;
      ctx.globalAlpha = alpha;

      if (c.t < 2) {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c.r);
        grad.addColorStop(0, "black");
        grad.addColorStop(1, "#ff00cc");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.r >= 0) {
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    for (const sp of s.spokes) {
      ctx.save();

      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);

      const isLethal = sp.t >= 2;

      for (let i = 0; i < (casualMode ? 6 : 8); i++) {
        ctx.rotate(Math.PI / (casualMode ? 3 : 4));

        const w = 90;
        const dx = mouse.x - sp.x;
        const dy = mouse.y - sp.y;

        const cos = Math.cos(
          -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
        );
        const sin = Math.sin(
          -(sp.angle + i * (Math.PI / (casualMode ? 3 : 4))),
        );

        const rx = dx * cos - dy * sin;
        const x = rx - BEAM_RADIUS;
        const len = BEAM_RADIUS * 2;

        if (isLethal) {
          ctx.globalAlpha = sp.t >= 2.75 ? (3 - sp.t) * 4 : 1;
          ctx.beginPath();
          ctx.fillStyle = "black";
          ctx.fillRect(Math.max(x, sp.offset), -w / 2, len, w);
        }
      }

      ctx.restore();
    }

    for (const c of s.circlesImp) drawImplosionCircleFront(ctx, c);
    for (const d of s.daggers) {
      const spinDuration = 1.5;
      const moveDuration = 0.5;

      const indicatorAlpha =
        d.t >= spinDuration ? (d.t - spinDuration) / moveDuration : 0;

      const cx = d.cx ?? mouse.x;
      const cy = d.cy ?? mouse.y;

      let x, y;

      const tipOffset = 100;
      if (d.slashing) {
        x = cx - Math.cos(d.angle) * tipOffset;
        y = cy - Math.sin(d.angle) * tipOffset;
      } else {
        const radius = d.radius ?? 200;

        const baseX = cx + Math.cos(d.angle) * radius;
        const baseY = cy + Math.sin(d.angle) * radius;

        x = baseX - Math.cos(d.angle) * tipOffset;
        y = baseY - Math.sin(d.angle) * tipOffset;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(d.angle);

      let alpha = 1;
      if (d.t < 0.25) {
        alpha = d.t / 0.25;
      }
      if (d.slashing) {
        const slashDuration = 1;
        const p = Math.min((d.t - 2.5) / slashDuration, 1);
        if (p > 0.75) {
          const fadeOut = (1 - p) / 0.25;
          alpha = Math.min(alpha, fadeOut);
        }
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (indicatorAlpha > 0) {
        ctx.save();

        ctx.globalAlpha = indicatorAlpha;

        const len = 20000;
        const w = 1;
        const glow = 100;

        const drawX = 0;

        ctx.strokeStyle = "#ff00cccc";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.rect(drawX, -w / 2, len, w);
        ctx.stroke();

        ctx.restore();
      }

      ctx.scale(0.1, 0.1);
      ctx.drawImage(bladeCanvas, -1100, -1100);
      ctx.restore();
    }
  }

  const stateBeams = {
    prevMx: 0,
    prevMy: 0,
    beams: [],
    timer: 0,
    predDirX: Math.cos(Math.random() * Math.PI * 2),
    predDirY: Math.sin(Math.random() * Math.PI * 2),
  };
  function enterBeams() {
    const s = stateBeams;
    enterOrbit(() => {
      s.beams = [];
      s.timer = 0;
      s.prevMx = mouse.x;
      s.prevMy = mouse.y;
      s.predDirX = Math.cos(Math.random() * Math.PI * 2);
      s.predDirY = Math.sin(Math.random() * Math.PI * 2);
      s.change = false;
    });
  }
  function updateBeams(dt) {
    const mx = mouse.x;
    const my = mouse.y;
    const s = stateBeams;
    if (s.timer >= 0.5 && !s.change) {
      s.change = true;
      changeEnemy(Celestial_FinalSwing);
    }
    const mvx = mx - s.prevMx;
    const mvy = my - s.prevMy;
    s.prevMx = mx;
    s.prevMy = my;
    const moveLen = Math.hypot(mvx, mvy);
    if (moveLen > 0.001) {
      const tx = mvx / moveLen;
      const ty = mvy / moveLen;

      const turnSpeed = 4;

      s.predDirX += (tx - s.predDirX) * Math.min(1, dt * turnSpeed);
      s.predDirY += (ty - s.predDirY) * Math.min(1, dt * turnSpeed);

      const d = Math.hypot(s.predDirX, s.predDirY) || 1;

      s.predDirX /= d;
      s.predDirY /= d;
    }
    const predictionDistance = 100;
    const px = mx + s.predDirX * predictionDistance;
    const py = my + s.predDirY * predictionDistance;
    if (s.timer >= 0 && s.timer <= 1 && s.beams.length == 0) {
      playSound(
        `./ASSET/Sound/Enemies/Celestial/Slash/Silence_Slash.ogg`,
        0.8,
        undefined,
        undefined,
        undefined,
        "50",
      );
      const base =
        Math.atan2(s.predDirY, s.predDirX) +
        ((Math.random() - 0.5) * Math.PI) / 3;
      if (hardMode && phase == 4) {
        const spread = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 6.857) * Math.random();
        const spread3 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();
        const spread4 = Math.PI / 3.2 + (Math.PI / 6.857) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread4, 1.25));
      } else {
        const spread = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread2 = Math.PI / 12 + (Math.PI / 4.5) * Math.random();
        const spread3 = Math.PI / 2.571 + (Math.PI / 4.5) * Math.random();

        s.beams.push(spawnBeam(px, py, base, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread, 1.25));
        s.beams.push(spawnBeam(px, py, base - spread2, 1.25));
        s.beams.push(spawnBeam(px, py, base + spread3, 1.25));
      }
    }
    s.timer += dt;
    let needsCompactSlash = false;
    for (const b of s.beams) {
      let t = (b.t += dt);

      if (t < 0.5) {
        const p = t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        b.width = b.targetWidth * eased;
      } else if (t < b.armTime) {
        b.width = b.targetWidth;
      } else {
        if (!b.shake) {
          b.shake = true;
          shakeScreen();
        }
        const w = b.width - dt * 200;
        b.width = w;
        if (w <= 0) {
          b.active = false;
          needsCompactSlash = true;
        }
      }

      const dx = mx - b.x;
      const dy = my - b.y;

      const angle = b.angle;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);

      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;

      const halfW = b.width * 0.5;

      if (
        b.active &&
        t >= b.armTime &&
        t < b.armTime + 0.1 &&
        Math.abs(rx) < 20000 &&
        Math.abs(ry) < halfW
      ) {
        checkDeath("Celestial");
      }

      b._rx = rx;
    }
    if (needsCompactSlash) compact(s.beams);
  }
  function drawBeams(ctx) {
    for (const b of stateBeams.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;

      if (!armed) {
        ctx.strokeStyle = "transparent";
      } else {
        ctx.strokeStyle = "#ff00cc";
      }

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      if (armed && b.width > 1) {
        const glow = 100;

        const gradTop = ctx.createLinearGradient(
          0,
          -b.width / 2 - glow,
          0,
          -b.width / 2,
        );
        gradTop.addColorStop(0, "rgba(255,0,192,0)");
        gradTop.addColorStop(1, "rgba(255,0,192,1)");

        ctx.fillStyle = gradTop;
        ctx.fillRect(x, -b.width / 2 - glow, len, glow);

        const gradBot = ctx.createLinearGradient(
          0,
          b.width / 2,
          0,
          b.width / 2 + glow,
        );
        gradBot.addColorStop(0, "rgba(255,0,192,1)");
        gradBot.addColorStop(1, "rgba(255,0,192,0)");

        ctx.fillStyle = gradBot;
        ctx.fillRect(x, b.width / 2, len, glow);
      }

      ctx.strokeRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }
  function drawBeamsFront(ctx) {
    for (const b of stateBeams.beams) {
      ctx.save();

      ctx.translate(b.x, b.y);

      let a = b.angle;
      if (b.t < 0.5) {
        const p = b.t / 0.5;
        const eased = 1 - (1 - p) * (1 - p);
        a = b.startAngle + (b.angle - b.startAngle) * eased;
      }

      ctx.rotate(a);

      const armed = b.t >= b.armTime;
      const alpha = armed ? 1 : 0.5;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = armed ? "black" : "#ff00cc";

      const x = b._rx - BEAM_RADIUS;
      const len = BEAM_RADIUS * 2;

      ctx.fillRect(x, -b.width * 0.5, len, b.width);

      ctx.restore();
    }
  }

  function update(dtOrigin) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;
    if (despawnCelestial) return;

    if (collectedCount >= 10000) {
      phase = 4;
    } else if (collectedCount >= 8000) {
      phase = 3;
    } else if (collectedCount >= 6000) {
      phase = 2;
    } else {
      phase = 1;
    }

    const dt = dtOrigin * (hardMode ? 1.01 : 1);
    const mx = mouse.x;
    const my = mouse.y;

    if (!soundStopped) {
      if (!state.sound)
        state.sound = playSound(
          `./ASSET/Sound/Enemies/Celestial/Celestial_Radius1.ogg`,
          undefined,
          undefined,
          undefined,
          () => {
            state.sound = null;
          },
          "50",
        );
    } else {
      if (state.sound) {
        state.sound();
        state.sound = null;
      }
    }
    if (state.enemyTransition == "none") state.patternTime += dt;
    if (truePattern) {
      let scream = false;
      if (state.lastPhase === 0 && phase === 1) {
        scream = true;
        changeEnemy(Celestial_Idle);
        setTimeout(() => {
          changeEnemy(Celestial_Idle);
        }, 1000);
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Screams/Celestial_screams_really_loudly.ogg`,
          undefined,
          undefined,
          undefined,
          undefined,
          "50",
        );
        state.loopPattern = loopPatternPhase1;
        state.patternIndex = state.loopPattern.length;
      } else if (state.lastPhase === 1 && phase === 2) {
        scream = true;
        changeEnemy(Celestial_Idle);
        setTimeout(() => {
          changeEnemy(Celestial_Idle);
        }, 1000);
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Screams/Scream_Variation_1.ogg`,
          undefined,
          undefined,
          undefined,
          undefined,
          "50",
        );
        state.loopPattern = loopPatternPhase2;
        state.patternIndex = state.loopPattern.length;
      } else if (state.lastPhase === 2 && phase === 3) {
        scream = true;
        changeEnemy(Celestial_Idle);
        setTimeout(() => {
          changeEnemy(Celestial_Idle);
        }, 1000);
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Screams/Scream_Variation_2.ogg`,
          undefined,
          undefined,
          undefined,
          undefined,
          "50",
        );
        state.loopPattern = loopPatternPhase3;
        state.patternIndex = state.loopPattern.length;
      } else if (state.lastPhase === 3 && phase === 4) {
        scream = true;
        changeEnemy(Celestial_Idle);
        setTimeout(() => {
          changeEnemy(Celestial_Idle);
        }, 1000);
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Screams/Roar_Phase2.ogg`,
          undefined,
          undefined,
          undefined,
          undefined,
          "50",
        );
        playSound(
          `./ASSET/Sound/Enemies/Celestial/Celestial_Beacon_Fakeout.ogg`,
          undefined,
          undefined,
          undefined,
          undefined,
          "50",
        );
        startCelestialPhase4();
        state.loopPattern = loopPatternPhase4;
        state.patternIndex = state.loopPattern.length;
      }
      if (scream) {
        state.lastPhase = phase;
        state.scream = true;
        state.screamT = 0;
        state.enemyMode = "fixed";
        const cx = mouse.x + (Math.random() - 0.5) * 600;
        const cy = mouse.y + (Math.random() - 0.5) * 600;
        state.enemyFixed.x = cx;
        state.enemyFixed.y = cy;
      }
    }
    if (state.patternTime >= state.currentPattern.duration && !state.scream) {
      while (true) {
        state.patternIndex++;
        if (state.patternIndex >= state.loopPattern.length) {
          state.patternIndex = 0;
        }

        const hard = state.loopPattern[state.patternIndex].hard ?? null;
        if (hard == null || (hardMode && hard) || (!hardMode && !hard)) {
          state.currentPattern = state.loopPattern[state.patternIndex];
          state.patternTime = 0;
          state.currentPattern.enter?.();
          break;
        }
      }
    }

    state.layer++;
    if (state.layer > state.layers.length) {
      state.layer = 1;
      if (state.returnLayer) {
        state.returnLayer = false;
        if (state.nextLayer) {
          state.nextLayer();
          state.nextLayer = null;
        } else {
          state.layers = Celestial_Idle;
        }
      }
    }
    state.enemy = state.layers[Math.max(0, state.layer - 1)];

    const cam = getCameraPos();
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    state.enemyOffscreen =
      (state.enemyX < cam.x ||
        state.enemyX > cam.x + screenWidth ||
        state.enemyY < cam.y ||
        state.enemyY > cam.y + screenHeight) &&
      state.enemyX != -1000 &&
      state.enemyY != -1000;
    const trailPosition = (spread) => {
      const x = state.enemyX + (Math.random() - 0.5) * spread;
      const y = state.enemyY + (Math.random() - 0.5) * spread;
      if (!state.enemyOffscreen) return { x, y };

      const centerX = cam.x + screenWidth / 2;
      const centerY = cam.y + screenHeight / 2;
      const dx = state.enemyX - centerX;
      const dy = state.enemyY - centerY;
      const edgeScale = Math.min(
        (screenWidth / 2 - 24) / Math.abs(dx || 0.000001),
        (screenHeight / 2 - 24) / Math.abs(dy || 0.000001),
      );
      const edgeX = centerX + dx * edgeScale;
      const edgeY = centerY + dy * edgeScale;
      const jitter = (Math.random() - 0.5) * spread;

      if (Math.abs(dx) / screenWidth > Math.abs(dy) / screenHeight) {
        return { x: edgeX, y: edgeY + jitter };
      }
      return { x: edgeX + jitter, y: edgeY };
    };

    const closeTrail = trailPosition(300);
    state.enemyTrail.push({
      x: closeTrail.x,
      y: closeTrail.y,
      r: 100,
      speed: 1 * (state.enemyOffscreen ? 2 : 1),
    });
    const farTrail = trailPosition(1500);
    state.enemyTrail.push({
      x: farTrail.x,
      y: farTrail.y,
      r: 50,
      speed: 4 * (state.enemyOffscreen ? 2 : 1),
    });
    if (state.scream) {
      shakeScreen();
      for (let i = 0; i < 3; i++) {
        const screamTrail = trailPosition(1500);
        state.enemyTrail.push({
          x: screamTrail.x,
          y: screamTrail.y,
          r: 100,
          speed: 4 * (state.enemyOffscreen ? 2 : 1),
        });
      }
    }
    for (const t of state.enemyTrail) {
      t.r -= 3.333 * t.speed;
    }
    state.enemyTrail = state.enemyTrail.filter((t) => t.r > 0);

    if (floatingText.active) {
      floatingText.t += dt;
      if (floatingText.t >= floatingText.duration) {
        floatingText.active = false;
      }
    }

    state.shakeStrength -= 2 * dt;
    if (state.shakeStrength > 0) {
      if (state.shakeX && state.shakeY) {
        moveCamera(-state.shakeX, -state.shakeY, true);
        state.shakeX = 0;
        state.shakeY = 0;
      } else {
        const x =
          (Math.random() < 0.5 ? 1 : -1) *
          Math.min(state.shakeStrength, 1) *
          10;
        const y =
          (Math.random() < 0.5 ? 1 : -1) *
          Math.min(state.shakeStrength, 1) *
          10;
        moveCamera(x, y, true);
        state.shakeX = x;
        state.shakeY = y;
      }
    } else {
      state.shakeStrength = 0;
      if (state.shakeX && state.shakeY) {
        moveCamera(-state.shakeX, -state.shakeY, true);
        state.shakeX = 0;
        state.shakeY = 0;
      }
    }

    if (state.scream) {
      state.screamT += dt;
      if (state.screamT >= 3) {
        state.scream = false;
        state.patternTime = 100;
        state.enemyMode = "orbit";
      }
      return;
    }

    if (state.enemyTransition == "none" && !state.scream) {
      state.enemyT += dt;
      if (state.enemyMode === "orbit") {
        state.enemyT += dt;

        if (state.enemyT >= 1) {
          state.enemyT = 0;
          const angDir =
            state.lastAng >= 0
              ? Math.random() <= 0.9
                ? 0.5
                : -0.5
              : Math.random() <= 0.9
                ? -0.5
                : 0.5;
          state.ang += angDir;
          state.lastAng = angDir;
        }

        const dist = 600;

        const targetX = mx + Math.cos(state.ang) * dist;
        const targetY = my + Math.sin(state.ang) * dist;

        const dx = targetX - state.enemyX;
        const dy = targetY - state.enemyY;

        const ease = 1;

        state.enemyX += dx * ease * dt;
        state.enemyY += dy * ease * dt;

        const px = state.enemyX - mx;
        const py = state.enemyY - my;

        const len = Math.sqrt(px * px + py * py) || 1;

        state.enemyX = mx + (px / len) * dist;
        state.enemyY = my + (py / len) * dist;
      }
      if (state.enemyMode === "fixed") {
        const dx = state.enemyFixed.x - state.enemyX;
        const dy = state.enemyFixed.y - state.enemyY;
      }
    }

    if (state.enemyTransition != "none") state.enemyTransitionT += dt;
    if (state.enemyTransition == "shrink") {
      const p = state.enemyTransitionT * (hardMode ? 8 : casualMode ? 2 : 4);
      const eased = p * p;

      state.enemyScale = 1 - eased;

      if (p >= 1) {
        if (state.enemyMode === "fixed") {
          state.enemyX = state.enemyFixed.x;
          state.enemyY = state.enemyFixed.y;
        } else if (state.enemyMode === "orbit") {
          state.enemyX = mx + 600;
          state.enemyY = my;
        }
        state.enemyTransitionT = 0;
        state.enemyTransition = "grow";
      }
    } else if (state.enemyTransition == "grow") {
      const p = state.enemyTransitionT * (hardMode ? 8 : casualMode ? 2 : 4);
      const eased = 1 - (1 - p) * (1 - p);

      state.enemyScale = eased;

      if (p >= 1) {
        state.enemyTransition = "none";
        state.enemyScale = 1;
        if (state.endFunc) {
          state.endFunc();
          state.endFunc = null;
        }
      }
    }

    if (state.enemyTransition == "none" && !state.scream)
      state.currentPattern.update(dt);
  }

  function drawCursorAttackStar(ctx, attackTime, attackDuration) {
    const fadeIn = Math.min(attackTime / 0.5, 1);
    const fadeOut = Math.min((attackDuration - attackTime) / 0.5, 1);
    const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
    if (alpha <= 0) return;

    const outer = 50;
    const inner = 10;
    ctx.save();
    ctx.translate(mouse.x, mouse.y);
    ctx.globalAlpha = alpha * 0.5;
    ctx.filter = "blur(10px)";
    ctx.fillStyle = "#ff00cc";
    ctx.beginPath();
    ctx.moveTo(0, -outer);
    ctx.lineTo(inner, -inner);
    ctx.lineTo(outer, 0);
    ctx.lineTo(inner, inner);
    ctx.lineTo(0, outer);
    ctx.lineTo(-inner, inner);
    ctx.lineTo(-outer, 0);
    ctx.lineTo(-inner, -inner);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function draw(ctx) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;
    if (despawnCelestial) return;

    ctx.save();
    ctx.globalAlpha = state.opacity;

    if (state.enemyTransition == "none" && !state.scream)
      state.currentPattern.draw(ctx);

    if ((celestialDevOnly && !uldm) || state.enemyOffscreen) {
      for (const t of state.enemyTrail) {
        ctx.save();
        ctx.translate(t.x, t.y);

        const glowSize = 100;
        const glow = ctx.createRadialGradient(0, 0, t.r, 0, 0, t.r + glowSize);
        glow.addColorStop(0, "rgba(255,0,192,1)");
        glow.addColorStop(1, "rgba(255,0,192,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, t.r + glowSize, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, 0, t.r, 0, Math.PI * 2);
        ctx.strokeStyle = "#ff00cc";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
      }
      for (const t of state.enemyTrail) {
        ctx.save();
        ctx.translate(t.x, t.y);

        ctx.beginPath();
        ctx.arc(0, 0, t.r, 0, Math.PI * 2);
        ctx.fillStyle = "black";
        ctx.fill();

        ctx.restore();
      }
    }

    if (state.enemyTransition == "none" && !state.scream) {
      state.currentPattern.drawFront(ctx);
      const attackUpdate = state.currentPattern.update;
      if (
        attackUpdate === updateFutile ||
        attackUpdate === updateFutile3Stars ||
        attackUpdate === updateFutile3StarsBreakerBeams ||
        attackUpdate === updateFutileRandCutter ||
        attackUpdate === updateDeathInBloom ||
        attackUpdate === updateDeathInBloom3Stars ||
        attackUpdate === updateDeathInBloomCrumble ||
        attackUpdate === updateDeathInBloomCrumbleBreakerBeams ||
        attackUpdate === updateSecondSilence
      ) {
        drawCursorAttackStar(
          ctx,
          state.patternTime,
          state.currentPattern.duration,
        );
      }
    }

    if (state.scream) {
      const t = state.screamT;

      const baseR = 1000 * (0.75 + Math.random() * 0.25);

      ctx.save();
      ctx.translate(state.enemyX, state.enemyY);

      function randomBrightColor(alpha) {
        const r = Math.floor(Math.random() * 128) + 128;
        const g = Math.floor(Math.random() * 128);
        const b = Math.floor(Math.random() * 128) + 128;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      }
      const grad = ctx.createRadialGradient(0, 0, baseR * 0.2, 0, 0, baseR);
      let point = 0;
      while (point <= 1) {
        grad.addColorStop(point, randomBrightColor(Math.random()));
        point += Math.random() * 0.1;
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, baseR, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
    if (celestialDevOnly) {
      ctx.save();
      ctx.translate(state.enemyX, state.enemyY);
      const size = 700 * state.enemyScale;
      if (state.enemy && state.enemy.complete && state.enemy.naturalWidth > 0) {
        ctx.drawImage(state.enemy, -size / 2, -size / 2, size, size);
      }
      ctx.restore();
    }

    if (floatingText.active) {
      const p = floatingText.t / floatingText.duration;
      const cam = getCameraPos();

      ctx.save();

      const textWeight = 100;
      ctx.font = `${textWeight}px CelestialFont`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const baseX = cam.x + window.innerWidth / 2;
      const baseY = cam.y + window.innerHeight * 0.667;

      const text = floatingText.text;

      const totalWidth = ctx.measureText(text).width;
      let offsetX = -totalWidth / 2;

      const stretchPhase = Math.min(floatingText.t / 0.1, 1);
      const stretch = stretchPhase < 1 ? 1 + (1 - stretchPhase) * 12 : 1;

      const flickerStart = floatingText.duration - 0.25;
      if (floatingText.t >= flickerStart) {
        ctx.fillStyle = Math.random() > 0.5 ? "white" : "black";
      } else {
        ctx.fillStyle = "#ff0088";
      }

      for (let i = 0; i < 3; i++) {
        const w = 50 + Math.random() * (totalWidth * 0.5);
        const h = 20 + Math.random() * textWeight;

        const offsetX = (Math.random() - 0.5) * totalWidth * 0.5 - 10;
        const offsetY = (Math.random() - 0.5) * textWeight * 0.5;

        ctx.save();

        ctx.globalAlpha = 0.25 + Math.random() * 0.75;
        ctx.fillStyle =
          floatingText.t >= flickerStart
            ? Math.random() < 0.5
              ? "white"
              : "black"
            : "black";

        ctx.fillRect(baseX + offsetX - w / 2, baseY + offsetY - h / 2, w, h);

        ctx.restore();
      }
      for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const charWidth = ctx.measureText(char).width;

        const t = floatingText.t * 2;

        const seed = i * 123.456;

        const wobbleX = Math.sin(t + seed) * 1;
        const wobbleY = Math.cos(t * 1.3 + seed) * 2;

        const rot = Math.sin(t + seed) * ((15 * Math.PI) / 180);
        const scale = 0.9 + (Math.sin(seed) * 0.5 + 0.5) * 0.1;

        ctx.save();

        ctx.translate(baseX + offsetX + wobbleX, baseY + wobbleY);

        ctx.rotate(rot);
        ctx.scale(scale * stretch, scale);

        ctx.fillText(char, charWidth / 2, 0);

        ctx.restore();

        offsetX += charWidth;
      }

      ctx.restore();
    }

    ctx.restore();
  }

  const unregister = host.register({ update, draw, name: "Celestial" });
  return unregister;
}
