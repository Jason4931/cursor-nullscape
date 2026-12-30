import { getAsset, preloadAssets, cancelPreloadAssets } from "./assets.js";
const introScreen = document.getElementById("intro-screen");
const skipLoading = document.getElementById("skip-loading");
let blockSkip = false;
introScreen.addEventListener("click", () => {
  if (!blockSkip) {
    skipLoading.style.display = "block";
    blockSkip = true;
  }
});
skipLoading.addEventListener("click", (e) => {
  e.stopPropagation();
  cancelPreloadAssets();
  skipLoading.style.display = "none";
});
await preloadAssets((loaded, total) => {
  const progress = loaded / total;
  const displayed = Math.floor(total * (1 - (1 - progress) ** 2));
  document.getElementById("intro-start").innerHTML =
    `Loading... (${displayed}/${total})`;
  if (progress >= 0.9) {
    skipLoading.style.display = "none";
  }
});
window.addEventListener("error", (e) => {
  document.getElementById("error-log").innerHTML =
    `${e.message}<br>${e.filename}:${e.lineno}:${e.colno}`;
});

import {
  AllPatterns,
  GiftPatterns,
  PATTERNS,
  TILE_SIZE,
  changePatterns,
} from "./patterns.js";
import {
  createEntityHost,
  updateMouseWorld,
  mouse,
  death,
  toggleToggleDeath,
  toggleImmortality,
  shieldActive,
  activateShield,
  shieldBroken,
  revive,
  dies,
  shieldLostMsg,
} from "./entityHost.js";
import { setup as spawnAltarPurgatory } from "./Enemies/AltarOfPurgatory.js";
import { setup as spawnAltarChaos } from "./Enemies/AltarOfChaos.js";
import { setup as spawnAltarChance } from "./Enemies/AltarOfChance.js";
import { setup as spawnAltarProtection } from "./Enemies/AltarOfProtection.js";
import { setup as spawnAltarPurification } from "./Enemies/AltarOfPurification.js";
import { setup as spawnAltarEcho } from "./Enemies/AltarOfEcho.js";
import { setup as spawnAltarPassage } from "./Enemies/AltarOfPassage.js";
import { setup as spawnJumpPad, waterPadActive } from "./Enemies/JumpPad.js";
import { setup as spawnMedal } from "./Enemies/Medal.js";
import { setup as spawnTriaOrb } from "./Enemies/TriaOrb.js";
import {
  accurateBellActive,
  bloodyBellActive,
  dontTouchMeActive,
  setup as spawnBell,
} from "./Enemies/Bell.js";
import {
  fasterMart,
  martSlideActive,
  setup as spawnMart,
} from "./Enemies/Mart.js";
import { setup as spawnRedMart } from "./Enemies/RedMart.js";
import { setup as spawnWaterPlanet } from "./Enemies/WaterPlanet.js";
import { rebirthActive, setup as spawnBaby } from "./Enemies/Baby.js";
import { nuclearBombActive, setup as spawnICBM } from "./Enemies/ICBM.js";
import { legionActive, setup as spawnHusk } from "./Enemies/Husk.js";
import {
  auraActive,
  fasterSpringer,
  fastSpringerActive,
  setup as spawnSpringer,
  theyreHereActive,
} from "./Enemies/Springer.js";
import { setup as spawnVoidboundBaby } from "./Enemies/VoidboundBaby.js";
import { setup as spawnFlesh } from "./Enemies/Flesh.js";
import { redactedActive, setup as spawnNIL } from "./Enemies/NIL.js";
import {
  shotgunGuardianActive,
  setup as spawnGuardian,
  spreadshotActive,
} from "./Enemies/Guardian.js";
import {
  malfunctionActive,
  setup as spawnOperator,
} from "./Enemies/Operator.js";
import {
  mutedActive,
  setup as spawnTelefragger,
} from "./Enemies/Telefragger.js";
import { setup as spawnSeamine } from "./Enemies/Seamine.js";
import { setup as spawnRealityCollapse } from "./Enemies/RealityCollapse.js";
import { setup as spawnGrindrail } from "./Enemies/Grindrail.js";
import {
  lostEmbersActive,
  setup as spawnKolona,
  threeSixteenthsActive,
} from "./Enemies/Kolona.js";
import { setup as spawnVoidImplosions } from "./Enemies/VoidImplosions.js";
import {
  setup as spawnOblivion,
  Oblivion_Rift_Animation,
} from "./Enemies/Oblivion.js";
import { setup as spawnRazorbloom } from "./Enemies/Razorbloom.js";
import { setup as spawnPonderer } from "./Enemies/Ponderer.js";
import {
  balletOfBladesActive,
  bladeBombardmentActive,
  setup as spawnVoidbreaker,
} from "./Enemies/Voidbreaker.js";
import { instrumentToSpawn, setup as spawnCadence } from "./Enemies/Cadence.js";
import { setup as spawnEvilCadence } from "./Enemies/EvilCadence.js";
import { setup as spawnWega } from "./Enemies/Wega.js";
import { setup as spawnTerminusGaze } from "./Enemies/TerminusGaze.js";
import { setup as spawnSigil } from "./Enemies/Sigil.js";
import { setup as spawnQuartz } from "./Enemies/Quartz.js";
import { setup as spawnVisage } from "./Enemies/Visage.js";
import {
  shotgunVBGuardianActive,
  setup as spawnVoidboundGuardian,
} from "./Enemies/VoidboundGuardian.js";
import {
  blueprintCrossBeamsActive,
  setup as spawnScrapmaw,
} from "./Enemies/Scrapmaw.js";
import { setup as spawnCatalyst } from "./Enemies/Catalyst.js";
import { setup as spawnCatalystHunger } from "./Enemies/CatalystHunger.js";
import { setup as spawnCatalystHand } from "./Enemies/CatalystHand.js";
import { setup as spawnCelestial } from "./Enemies/Celestial.js";
import { setup as startCelestialIntro } from "./Enemies/CelestialIntro.js";
import { setup as startCelestialOutro } from "./Enemies/CelestialOutro.js";
import { pylonLocations, setup as spawnPylons } from "./Enemies/Pylons.js";
import { setup as spawnTruePylons } from "./Enemies/TruePylons.js";
import { setup as spawnGlitch } from "./Enemies/Glitch.js";
import { setup as spawnVoid } from "./Enemies/Void.js";
import { setup as spawnBeacon } from "./Enemies/BeaconEnemy.js";
import { setup as spawnCascade } from "./Enemies/Cascade.js";
import { setup as spawnCorrupted } from "./Enemies/Corrupted.js";
import { setup as spawnBlackhole } from "./Enemies/Blackhole.js";
import { setup as spawnTheEye } from "./Enemies/TheEye.js";
import { setup as spawnRealmweaver } from "./Enemies/Realmweaver.js";
import { setup as spawnLocust } from "./Enemies/Locust.js";
import { setup as multiplayerMessage } from "./Enemies/MultiplayerMessage.js";
import { carryMedal } from "./Enemies/Medal.js";

document.getElementById("intro-start").innerHTML = "Click anywhere to begin";

export const canvas = document.getElementById("screen");
const entityCanvas = document.getElementById("entities");
export const entityCanvas2 = document.getElementById("entities-2");
const viewport = document.getElementById("viewport");
const ctx = canvas.getContext("2d");
const entityCtx = entityCanvas.getContext("2d");
const entityCtx2 = entityCanvas2.getContext("2d");
const counterEl = document.getElementById("counter");
const lvlEl = document.getElementById("lvl");
const settingsBtn = document.getElementById("settings-btn");
const settingsPanel = document.getElementById("settings-panel");
const graphicsSlider = document.getElementById("graphics-slider");
const panel = document.getElementById("entity-panel");
const content = document.getElementById("entity-panel-content");
const entityCounts = new Map();
const tempEntityCounts = new Map();

const entityHost = createEntityHost(canvas, entityCtx, entityCtx2, ctx);
let deafMode = JSON.parse(localStorage.getItem("deaf-mode")) ?? true;
let cheatDetector = true;

/* ===== DIFFICULTY ===== */
const lv15casual = localStorage.getItem("lv15-casual") != null;
const lv15normal = localStorage.getItem("lv15-normal") != null;
const difficulties = ["Casual", "Standard", "Extreme"];
const highestUnlockedDifficulty = lv15normal ? 2 : lv15casual ? 1 : 0;
const savedDifficulty = Number(localStorage.getItem("difficulty")) || 0;
let difficultyIndex = Math.max(
  0,
  Math.min(savedDifficulty, highestUnlockedDifficulty),
);
let difficultyPreviewIndex = difficultyIndex;
let casualMode = difficultyIndex === 0;
let hardMode = difficultyIndex === 2;
const chaosEncountered = localStorage.getItem("chaosEncounter") != null;
const celestialEncountered = localStorage.getItem("celestialEncounter") != null;
let chaosMode =
  chaosEncountered && (JSON.parse(localStorage.getItem("chaos")) ?? false);
let celestialMode =
  celestialEncountered &&
  (JSON.parse(localStorage.getItem("celestial")) ?? false);
if (!chaosEncountered) {
  chaosMode = false;
  localStorage.removeItem("chaos");
  document.getElementById("chaos-mode").style.display = "none";
}
if (!celestialEncountered) {
  celestialMode = false;
  localStorage.removeItem("celestial");
  document.getElementById("celestial-mode").style.display = "none";
}
if (chaosMode) localStorage.removeItem("celestial");
if (celestialMode) localStorage.removeItem("chaos");
if (localStorage.getItem("difficulty") !== String(difficultyIndex))
  localStorage.setItem("difficulty", difficultyIndex);
const diffLabel = document.getElementById("diff-label");
const diffContent = document.getElementById("diff-content");
const diffRequirement = document.getElementById("diff-requirement");
const chaosToggle = document.getElementById("toggle-chaos");
const celestialToggle = document.getElementById("toggle-celestial");
chaosToggle.disabled = !chaosEncountered;
celestialToggle.disabled = !celestialEncountered;
document
  .getElementById("chaos-mode")
  .classList.toggle("option-disabled", !chaosEncountered);
document
  .getElementById("celestial-mode")
  .classList.toggle("option-disabled", !celestialEncountered);
const diffLeft = document.getElementById("diff-left");
const diffRight = document.getElementById("diff-right");
function applyDifficulty(firstLoad = false, direction = 0) {
  const previewDiff = difficulties[difficultyPreviewIndex];
  const locked = difficultyPreviewIndex > highestUnlockedDifficulty;
  const requirement =
    difficultyPreviewIndex === 2
      ? "Req: Reach lvl-15 Standard"
      : difficultyPreviewIndex === 1
        ? "Req: Reach lvl-15 Casual"
        : "";
  const updatePreview = () => {
    diffRequirement.textContent = requirement;
    diffRequirement.hidden = !locked;
    diffLabel.textContent = previewDiff;
    diffLabel.style.color = chaosMode
      ? "#600"
      : celestialMode
        ? "#f0f"
        : difficultyPreviewIndex === 0
          ? "#0f0"
          : difficultyPreviewIndex === 1
            ? "#fff"
            : "#f00";
  };

  if (direction !== 0) {
    diffContent.style.transform =
      direction > 0 ? "translateX(-100%)" : "translateX(100%)";
    diffContent.style.opacity = "0";

    setTimeout(() => {
      updatePreview();
      diffContent.style.transition = "none";
      diffContent.style.transform =
        direction > 0 ? "translateX(100%)" : "translateX(-100%)";
      diffContent.offsetWidth;
      diffContent.style.transition = "transform 0.25s ease, opacity 0.2s ease";
      diffContent.style.transform = "translateX(0)";
      diffContent.style.opacity = "1";
    }, 200);
  } else {
    updatePreview();
  }

  difficultyIndex = Math.min(difficultyPreviewIndex, highestUnlockedDifficulty);
  const activeDiff = difficulties[difficultyIndex];
  casualMode = activeDiff === "Casual";
  hardMode = activeDiff === "Extreme";
  if (!firstLoad) localStorage.setItem("difficulty", difficultyIndex);
  checkDiff();
}
diffLeft.addEventListener("click", () => {
  difficultyPreviewIndex =
    (difficultyPreviewIndex - 1 + difficulties.length) % difficulties.length;
  applyDifficulty(false, -1);
});
diffRight.addEventListener("click", () => {
  difficultyPreviewIndex = (difficultyPreviewIndex + 1) % difficulties.length;
  applyDifficulty(false, 1);
});
applyDifficulty(true);

let panelOpen = false;
let lastEntitySpawnAt = 0;
let lastEntityPicked;
let tripmineExplosion = null;
let isSeamineEnabled = false;
let isIceTileEnabled = false;
let disableIceTile = false;
let highriseEnabled = false;
let spawnedVoid = false;
let voidScale = 1;
let seamineScale = 1;
let grindrailScale = 1;
let wallScale = 1;
let pillarGazeScale = 1;
let speedBoostScale = 1;
let iceEffect = false;
let lastTouchedIce;
let scorched = false;
let scorchedTime = 0;
let scorchedTimeout = null;
let scorchedSound = null;
let scorchBurnSoundStop = null;
let debtAltar = null;
let spawnedAltar = [false, false, false, false];
let spawnedGardenBiome = false;
let spawnedPylon = false;
let spawnedMedal = false;
let lastMedalState = false;
let lastMedalAmount = 50;
let fannyPackUnlocked = false;
let fannyPackBuff = false;
let spawnedCatalyst = false;
let jumppadActive = false;
let idolCount = 0;
let idolLines = [];
let SHAKE = false;
let transformAllGift = false;
let allGold = false;
export let passageGoldPattern = 0;
let disableTripmine = false;
let disableCollect = false;
let disablespawn = false;
let disableKnockback = false;
let immunedebuff = false;
let permanentpanic = false;
let idolbuff = false;
let deathOpacity = 0;
let lastCursorInfectAt = 0;
let huskCount = 0;
let highestEntitySpawned = [];
let OblivionActive = 0;
let OblivionDissapear = false;
let riftFrame = 0;
const RIFT_GLOW_SIZE = 768;
let riftGlowCanvas = null;
function getRiftGlowCanvas() {
  if (riftGlowCanvas) return riftGlowCanvas;
  const source = Oblivion_Rift_Animation[0];
  if (!source || !source.complete || !source.naturalWidth) return null;
  const glow = document.createElement("canvas");
  glow.width = RIFT_GLOW_SIZE;
  glow.height = RIFT_GLOW_SIZE;
  const gctx = glow.getContext("2d");
  const offset = (RIFT_GLOW_SIZE - 512) / 2;
  for (let i = 40; i >= 4; i -= 4) {
    gctx.filter = `blur(${i}px)`;
    gctx.globalAlpha = 1;
    gctx.drawImage(source, offset, offset, 512, 512);
  }
  gctx.filter = "none";
  gctx.globalCompositeOperation = "source-in";
  gctx.fillStyle = "#f0f";
  gctx.fillRect(0, 0, RIFT_GLOW_SIZE, RIFT_GLOW_SIZE);
  gctx.globalCompositeOperation = "source-over";
  riftGlowCanvas = glow;
  return riftGlowCanvas;
}
let scrollOblivion = 0;
let celestialBG = false;
let scrollCelestial = 0;
export let stopAllEntity = false;
export let stopCollect = [false];
export let onCelestial = false;
export let onCelestialIntro = false;
export let spectateMode = false;
const pickedOnce = new Set();
let differPickBias = 3;
const spawnedUnstackables = new Set();
const spawnedCurses = new Set();
let jumppadSpawns = [];
let fleshSpawns = [];
export let spaceHeld = false;
let spaceKeyHeld = false;
let wasdCursorOffsetX = 0;
let wasdCursorOffsetY = 0;
let wasdLastDirX = 0;
let wasdLastDirY = 0;
let spaceHeldScale = 1;
export const keysPressed = {};
export let shiftlockEase = 1;
export let ability = false;
export let usedAbility = null;
export let panic = [false];
export let panicTimeout = [null];
export let slowmode = false;
export let ultrafastmode = false;
let abilityCooldown = 0;
let parried = false;
let soundParry = false;
let basicEnemiesSpawn = 0;
export let altarWishCount = 0;
let boostWishCount = 0;
let firstWish = true;
let assuranceActive = false;
let assuranceLastRandomAt = 0;
let assuranceEnemy = [];
let corrosionActive = false;
let desireActive = false;
let desireEnemy = [null, null, null, null];
let greedActive = false;
let perseveranceActive = false;
export let hopeUsed = [false, null, -1, 0];
let hopeReductionApplied = 0;
export let beaconed = false;
let beaconSpawned = false;
let beaconAmbience = null;
export let despawnCatalyst = false;
export let despawnCelestial = false;
export let bellHit = { count: 0 };
export let togglebelleffect = false;
export let gravityTime = [0];
export let higherGravity = [false];
export let lowerGravity = [false];
let martStack = [];
export function MartStack(act, v) {
  if (act == "get") {
    return martStack;
  } else if (act == "set") {
    martStack = v;
  }
}
let redMartStack = [];
export function RedMartStack(act, v) {
  if (act == "get") {
    return redMartStack;
  } else if (act == "set") {
    redMartStack = v;
  }
}
export function setOblivionActive(v, dissapear = false) {
  OblivionActive = v;
  OblivionDissapear = dissapear;
}
export function setVoidScale(v) {
  voidScale = v;
}
export function setPillarGazeScale(v) {
  pillarGazeScale = v;
}
export function setParried(v) {
  parried = v;
}
export function setSeamineScale(v) {
  seamineScale = v;
}
export function setGrindrailScale(v) {
  grindrailScale = v;
}
export function setDeathOpacity(v) {
  deathOpacity = v;
}
export const pondererPositions = new Set();
export const fleshPositions = new Set();
export const fleshContactPositions = new Set();
export const cleanseZones = [];
const ENTITY_POOL = [
  {
    name: "Bell",
    spawn: () => spawnBell(entityHost, hardMode),
    start: 0,
    src: "./ASSET/Enemies/Bell.png",
    desc: "A mostly harmless bell; rings on contact and cleanses flesh. Don't ring it too much.",
  },
  {
    name: "Baby",
    spawn: () => spawnBaby(entityHost, hardMode),
    start: 0,
    src: "./ASSET/Enemies/Baby.png",
    desc: "Dashes in a straight line towards you.",
  },
  {
    name: "Husk",
    spawn: () => spawnHusk(entityHost, huskCount++, hardMode),
    start: 0,
    src: "./ASSET/Enemies/Husk.png",
    desc: "Mimics your every movement.",
  },
  // Ouroboros
  {
    name: "ICBM",
    spawn: () => spawnICBM(entityHost, hardMode),
    start: 0,
    src: "./ASSET/Enemies/ICBMIcon.png",
    desc: "Highly explosive, stay out of the blast.",
  },
  {
    name: "Mart",
    spawn: () => spawnMart(entityHost, hardMode, 1),
    start: 0,
    src: "./ASSET/Enemies/Mart.png",
    desc: "I am Mart. The waterimp!",
  },
  {
    name: "RedMart",
    spawn: () => spawnRedMart(entityHost, hardMode, 1),
    start: 100,
    unstackable: true,
    rare: true,
    src: "./ASSET/Enemies/RedMart.png",
    desc: "I am Red Mart. The Red Waterimp!",
  },
  {
    name: "WaterPlanet",
    spawn: () => spawnWaterPlanet(entityHost, hardMode),
    start: 2000,
    src: "./ASSET/Enemies/WaterPlanet.png",
    unstackable: true,
    desc: "Spawns 2 extremely big Marts. Being near a pink Mart lowers your gravity and being near a blue Mart increases your gravity. Both Marts unable to kill.",
  },
  {
    name: "Springer",
    spawn: () => spawnSpringer(entityHost, hardMode),
    start: 0,
    src: "./ASSET/Enemies/Springer.png",
    desc: "Jumps around the map, creating shockwaves that fling you.",
  },
  {
    name: "Flesh",
    spawn: () => {
      const unregister = spawnFlesh(entityHost, hardMode);
      fleshSpawns.push(unregister);
      return unregister;
    },
    start: 500,
    src: "./ASSET/Enemies/FleshIcon.png",
    desc: "Infects nearby tiles that infect you if touched, temporarily hindering mobility.",
  },
  {
    name: "Operator",
    spawn: () => spawnOperator(entityHost, hardMode),
    start: 500,
    src: "./ASSET/Enemies/Operator.png",
    unstackable: true,
    desc: "Stand still briefly, before it wakes.",
  },
  {
    name: "Malfunction",
    altName: "Malf",
    spawn: () => {
      malfunctionActive[0] = true;
    },
    start: 1000,
    src: "./ASSET/Enemies/Malfunction.png",
    unstackable: true,
    desc: "Operator have 50% chance to become Voidbound. Now attacks 3 times, stay still and don't use abilities once its eye starts glowing to survive.",
    curseType: true,
  },
  {
    name: "Guardian",
    spawn: () => spawnGuardian(entityHost, hardMode),
    start: 500,
    src: "./ASSET/Enemies/Guardian.png",
    desc: "Fires a volley of bullets.",
  },
  {
    name: "Telefragger",
    altName: "Tele",
    spawn: () => spawnTelefragger(entityHost, casualMode, hardMode, deafMode),
    start: 800,
    src: "./ASSET/Enemies/Telefragger.png",
    desc: "Teleports in front of you.",
  },
  {
    name: "Kolona",
    spawn: () => spawnKolona(entityHost, casualMode),
    start: 1000,
    src: "./ASSET/Enemies/Kolona.png",
    desc: "Shows a number between 5-12 and starts counting up. Once it hits the shown number, use your ability.",
  },
  {
    name: "VoidboundBaby",
    altName: "VBB",
    spawn: () => spawnVoidboundBaby(entityHost, hardMode),
    start: 1000,
    src: "./ASSET/Enemies/VoidboundBaby.png",
    desc: "Much quicker dash. Much deadlier.",
  },
  {
    name: "Cadence",
    altName: "Cad",
    spawn: () => spawnCadence(entityHost, hardMode, deafMode),
    start: 1500,
    src: "./ASSET/Enemies/Cadence.png",
    desc: "Collect the instruments to keep the song going or it will break out.",
    unstackable: true,
  },
  {
    name: "Sigil",
    spawn: () => spawnSigil(entityHost),
    start: 2000,
    src: "./ASSET/Enemies/Sigil.png",
    desc: "Fires a tracking and long lasting beam.",
  },
  {
    name: "Voidbreaker",
    altName: "VB",
    spawn: () => spawnVoidbreaker(entityHost, casualMode, hardMode),
    start: 1500,
    src: "./ASSET/Enemies/VoidbreakerIcon.png",
    desc: "Materializes 2 swords around you, firing them shortly after.",
  },
  {
    name: "VoidboundGuardian",
    altName: "VBG",
    spawn: () => spawnVoidboundGuardian(entityHost, casualMode, hardMode),
    start: 2000,
    src: "./ASSET/Enemies/VoidboundGuardian.png",
    desc: "Bullets are much larger, and leave behind beams.",
  },
  {
    name: "Scrapmaw",
    altName: "Scrap",
    spawn: () => spawnScrapmaw(entityHost, casualMode, hardMode),
    start: 2500,
    src: "./ASSET/Enemies/ScrapmawIcon.png",
    desc: "Blitzes toward the player, shooting beams.",
    unstackable: true,
  },
  // VBI
  {
    name: "Random",
    altName: "???",
    start: 800,
    src: "./ASSET/Enemies/Random.png",
    desc: "Takes on the temporary form of a random enemy.",
  },
  {
    name: "Random",
    start: 1300,
    src: "./ASSET/Enemies/Random.png",
    desc: "Takes on the temporary form of a random enemy.",
  },
  {
    name: "Random",
    start: 1800,
    src: "./ASSET/Enemies/Random.png",
    desc: "Takes on the temporary form of a random enemy.",
  },
  {
    name: "Ponderer",
    spawn: () => spawnPonderer(entityHost, hardMode),
    start: 1200,
    src: "./ASSET/Enemies/PondererIcon.png",
    unstackable: true,
    rare: true,
    desc: "Focus on it. Don't let the clock tick down.",
  },
  {
    name: "NIL",
    spawn: () => spawnNIL(entityHost, deafMode),
    start: 500,
    src: "./ASSET/Enemies/NILIcon.png",
    unstackable: true,
    rare: true,
    desc: "<0>",
  },
  {
    name: "VoidImplosions",
    altName: "Vimps",
    spawn: () => spawnVoidImplosions(entityHost),
    start: 1000,
    src: "./ASSET/Curses/VoidImplosions.png",
    unstackable: true,
    desc: "Void Implosions will start spawning.",
  },
  {
    name: "Oblivion",
    spawn: () => spawnOblivion(entityHost, showFloor, casualMode, hardMode),
    start: 1000,
    src: "./ASSET/Curses/Oblivion.png",
    unstackable: true,
    desc: "When the convergence starts, stay above something, those without cover beneath them will quickly be obliterated.",
  },
  {
    name: "Razorbloom",
    altName: "Razor",
    spawn: () => spawnRazorbloom(entityHost, hardMode),
    start: 1000,
    src: "./ASSET/Curses/Razorbloom.png",
    unstackable: true,
    desc: "Razorbloom will land on your head, Once it starts screaming scare it away by touching a Jump Pad or a Grapple Point.",
  },
  {
    name: "Quartz",
    spawn: () => spawnQuartz(entityHost),
    start: 0,
    src: "./ASSET/Enemies/Quartz.png",
    desc: "shiny rock",
    chaosOnly: true,
  },
  {
    name: "Visage",
    altName: "Fear",
    spawn: () => spawnVisage(entityHost),
    start: 0,
    src: "./ASSET/Enemies/Visage.png",
    desc: "a horrible visage. dont let it touch you",
    chaosOnly: true,
  },
  {
    name: "BigBaby",
    spawn: () => spawnBaby(entityHost, hardMode, 3),
    start: 0,
    src: "./ASSET/Enemies/BigBaby.png",
    desc: "Big baby. Dashes in a straight line towards you.",
    chaosOnly: true,
  },
  {
    name: "BigSpringer",
    spawn: () => spawnSpringer(entityHost, hardMode, 3),
    start: 0,
    src: "./ASSET/Enemies/BigSpringer.png",
    desc: "Big springer. Jumps around the map, creating shockwaves that fling you.",
    chaosOnly: true,
  },
  {
    name: "TheEye",
    spawn: () => spawnTheEye(entityHost),
    start: 0,
    src: "./ASSET/Enemies/TheEye.png",
    desc: "Would you quit staring? it's rude.",
    chaosOnly: true,
  },
  {
    name: "Realmweaver",
    spawn: () => spawnRealmweaver(entityHost),
    start: 0,
    src: "./ASSET/Enemies/RealmweaverIcon.png",
    desc: "A colossal serpent. Don't let it touch you.",
    chaosOnly: true,
  },
  {
    name: "EvilCadence",
    altName: "EvilCad",
    spawn: () => spawnEvilCadence(entityHost, hardMode),
    start: 0,
    src: "./ASSET/Enemies/EvilCadence.png",
    desc: "Don't collect the instruments, keep it at bay.",
    chaosOnly: true,
  },
  {
    name: "Wega",
    spawn: () => spawnWega(entityHost),
    start: 0,
    src: "./ASSET/Enemies/Wega.png",
    rare: true,
    desc: "chases the nearest player",
    chaosOnly: true,
  },
  {
    name: "TerminusGaze",
    altName: "Gaze",
    spawn: () => spawnTerminusGaze(entityHost),
    start: 0,
    src: "./ASSET/Enemies/TerminusGaze.png",
    rare: true,
    desc: "Raises pillars to shield you from its gaze.",
    chaosOnly: true,
  },
  {
    name: "Locust",
    altName: "Belchboy",
    spawn: () => spawnLocust(entityHost),
    start: 0,
    src: "./ASSET/Enemies/Locust.png",
    chaosOnly: true,
  },
  {
    name: "RealityBreak",
    spawn: () => spawnRealityCollapse(entityHost, true),
    start: 0,
    src: "./ASSET/Enemies/RealityBreak.png",
    chaosOnly: true,
  },
  {
    name: "They'reHere",
    altName: "TheyreHere",
    spawn: () => {
      theyreHereActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/TheyreHere.png",
    rare: true,
    desc: "Springer is doubled in size.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "WaterPad",
    spawn: () => {
      waterPadActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/WaterPad.png",
    rare: true,
    desc: "Jump Pads and Grapple Points temporarily gives you higher gravity when used.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "Aura",
    spawn: () => {
      auraActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/Aura.png",
    rare: true,
    desc: "Springer has a smaller red shockwave that kills on contact.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "BloodyBell",
    spawn: () => {
      bloodyBellActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/BloodyBell.png",
    rare: true,
    desc: "Ringing Bell inflicts flesh.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "NuclearBomb",
    spawn: () => {
      nuclearBombActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/NuclearBomb.png",
    rare: true,
    desc: "Due to popular demand, the ICBM will now raze the entire map.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "Legion",
    spawn: () => {
      legionActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/Legion.png",
    rare: true,
    desc: "You and what... army... oh...",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "ThreeSixteenths",
    spawn: () => {
      threeSixteenthsActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/ThreeSixteenths.png",
    rare: true,
    desc: "Using your ability too early during Kolóna makes the next tick increase by 3.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "AccurateBell",
    spawn: () => {
      accurateBellActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/AccurateBell.png",
    rare: true,
    desc: "Bell will teleport much closer to player.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "Don'tTouchMe",
    altName: "DontTouchMe",
    spawn: () => {
      dontTouchMeActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/DontTouchMe.png",
    rare: true,
    desc: "Don't ring Bell..",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "Muted",
    spawn: () => {
      mutedActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/Muted.png",
    rare: true,
    desc: "Removes Telefragger's indicator.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "MartSlide",
    spawn: () => {
      martSlideActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/MartSlide.png",
    desc: "Mart no longer kills on contact. Mart builds up immense momentum, pushing unsuspecting players that get in the way. Marts can no longer merge.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "Shotgun",
    spawn: () => {
      shotgunGuardianActive[0] = true;
      shotgunVBGuardianActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/Shotgun.png",
    desc: "Guardian will fire a spread of bullets rather than a volley. Increases Guardian's bullet size.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "Blueprint:CrossBeams",
    altName: "BlueprintCrossBeams",
    spawn: () => {
      blueprintCrossBeamsActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/BlueprintCrossBeams.png",
    desc: "Scrapmaw's lasers now form a rectangular grid when firing.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "BalletOfBlades",
    altName: "Ballet",
    spawn: () => {
      balletOfBladesActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/BalletofBlades.png",
    desc: "Voidbreaker now summons multiple volleys of swords around you before striking, striking in the order summoned. Volleys are summoned with an additional sword. The swords launch at an extreme rate. Increases the cooldown.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "BladeBombardment",
    altName: "Bombard",
    spawn: () => {
      bladeBombardmentActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/BladeBombardment.png",
    desc: "Voidbreaker now fires an additional sword and volley, the swords themselves are faster, but summoning is much slower. Increases the cooldown.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "LostEmbers",
    spawn: () => {
      lostEmbersActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/LostEmbers.png",
    desc: "Kolóna will no longer show a number while counting.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "[REDACTED]",
    altName: "REDACTED",
    spawn: () => {
      redactedActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/REDACTED.png",
    desc: "<0> --> ... <0> --> ... <0> !!!",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "Rebirth",
    spawn: () => {
      rebirthActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/Rebirth.png",
    desc: "All babies will turn into Voidbound Babies.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "FastSpringer",
    spawn: () => {
      if (!fastSpringerActive[0]) {
        fastSpringerActive[0] = true;
        fasterSpringer[0] += 10;
      }
    },
    start: 0,
    src: "./ASSET/Enemies/FastSpringer.png",
    desc: "All Springers now move significantly faster when jumping, and jump cooldown is reduced.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "SpreadShot",
    spawn: () => {
      spreadshotActive[0] = true;
    },
    start: 0,
    src: "./ASSET/Enemies/SpreadShot.png",
    desc: "Guardian now fires 3 spread-out horizontal lasers after shooting a full volley.",
    chaosOnly: true,
    curseType: true,
  },
  {
    name: "Cascade",
    spawn: () => spawnCascade(entityHost, casualMode, hardMode),
    start: 0,
    src: "./ASSET/Enemies/Cascade.png",
    rare: true,
    desc: "Alternates between two spiraling bullet patterns.",
    chaosOnly: true,
  },
  {
    name: "Corrupted",
    spawn: () => spawnCorrupted(entityHost, casualMode, hardMode),
    start: 0,
    src: "./ASSET/Enemies/Corrupted.png",
    rare: true,
    desc: "Unleashes a barrage of unpredictable attacks.",
    chaosOnly: true,
  },
  {
    name: "Blackhole",
    spawn: () => spawnBlackhole(entityHost, casualMode, hardMode),
    start: 0,
    src: "./ASSET/Enemies/Blackhole.png",
    rare: true,
    desc: "Pulls you in. Don't get too close.",
    chaosOnly: true,
  },
  {
    name: "Catalyst",
    spawn: () => spawnCatalyst(entityHost),
    start: 1000000000,
    src: "./ASSET/Enemies/CatalystIcon.png",
    desc: "למה לבזבז את כל הזמן הזה באור? תהיה איתי בחושך.",
  },
  {
    name: "Celestial",
    spawn: () => spawnCelestial(entityHost, casualMode, hardMode),
    start: 1000000000,
    src: "./ASSET/Enemies/Celestial.png",
    desc: "TO MAKE THINGS EVEN.",
  },
];
const DELUSIONS = [
  {
    name: "Assurance",
    desc: "Next 9 enemies spawned are basic enemies upon picking, but gain the ??? enemy every 8th level.",
    activate: () => {
      assuranceActive = true;
      assuranceLastRandomAt = 0;
      basicEnemiesSpawn += 9;
      registerEntitySpawn("Assurance", "./ASSET/Misc/Delusions/Assurance.png");
    },
    remove: () => {
      assuranceActive = false;
      assuranceLastRandomAt = 0;
      basicEnemiesSpawn = Math.max(0, basicEnemiesSpawn - 9);
      removeTrackedDelusionEnemies(assuranceEnemy, "Assurance");
      assuranceEnemy = [];
    },
  },
  {
    name: "Corrosion",
    desc: "Fanny Pack tiles are worth 4x more and spawn more often, but the Gift Multiplier is reduced by -0.25x.",
    activate: () => {
      corrosionActive = true;
      registerEntitySpawn("Corrosion", "./ASSET/Misc/Delusions/Corrosion.png");
    },
    remove: () => {
      corrosionActive = false;
    },
  },
  {
    name: "Desire",
    desc: "Gain movement speed and more gift collection range, but gain 4 enemies.",
    activate: () => {
      desireActive = true;
      desireEnemy = [];
      ENTITY_SPAWN(false, null, false, false, (enemy) =>
        desireEnemy.push(enemy),
      );
      ENTITY_SPAWN(false, null, false, false, (enemy) =>
        desireEnemy.push(enemy),
      );
      ENTITY_SPAWN(false, null, false, false, (enemy) =>
        desireEnemy.push(enemy),
      );
      ENTITY_SPAWN(false, null, false, false, (enemy) =>
        desireEnemy.push(enemy),
      );
      registerEntitySpawn("Desire", "./ASSET/Misc/Delusions/Desire.png");
    },
    remove: () => {
      desireActive = false;
      removeTrackedDelusionEnemies(desireEnemy, "Desire");
      desireEnemy = [null, null, null, null];
    },
  },
  {
    name: "Greed",
    desc: "Increases Altar of Purgatory's additive Gift Multiplier by +1x, Increases Gift Multiplier max cap to 7x, but Altar of Purgatory spawn more enemies and prefers higher leveled enemies.",
    activate: () => {
      greedActive = true;
      registerEntitySpawn("Greed", "./ASSET/Misc/Delusions/Greed.png");
    },
    remove: () => {
      greedActive = false;
    },
  },
  {
    name: "Hope",
    desc: "Gain a one-time use extra life, allowing you to survive once after losing, but using this life takes 50% of your current Gifts, and this delusion cannot be removed by any means.",
    activate: () => {
      hopeUsed[1] = false;
      hopeReductionApplied = 0;
      registerEntitySpawn("Hope", "./ASSET/Misc/Delusions/Hope.png");
    },
    remove: () => {
      hopeUsed[1] = null;
      hopeReductionApplied = 0;
    },
    noWish: true,
  },
  {
    name: "Perseverance",
    desc: "Medal gives 2x more Gifts, but temporary curses last 50% longer and carrying the Medal does not give movement speed.",
    activate: () => {
      perseveranceActive = true;
      registerEntitySpawn(
        "Perseverance",
        "./ASSET/Misc/Delusions/Perseverance.png",
      );
    },
    remove: () => {
      perseveranceActive = false;
    },
  },
];
// const ProgressionEvents = [
//   {
//     level: 5,
//     title: "You feel a sense of dread...",
//     desc: "Tripmines begin to appear.",
//     title2: "The air around you begins to freeze...",
//     desc2: "Ice tiles can now appear.",
//     mode: [
//       [false, true, true],
//       [false, false, true],
//     ],
//   },
//   {
//     level: 6,
//     title: "The humidity rises...",
//     desc: "All Marts have their default size increased.",
//     activate: () => {}, //all mart 2x size (default size = 2)
//   },
//   {
//     level: 8,
//     title: "The air around you begins to freeze...",
//     desc: "Ice tiles can now appear.",
//     mode: [
//       [true, true, false],
//       [false, false, false],
//     ],
//   },
//   {
//     level: 10,
//     title: "Steel fills the air...",
//     desc: "Grindrails begin to appear.",
//     title2: "More familiar remnants make their way here...",
//     desc2: "Seamines begin to appear.",
//   },
//   {
//     level: 14,
//     title: "A sickly sweet odor fills the air, the hivemind grows stronger...",
//     desc: "Flesh has further range.",
//     activate: () => {}, //flesh range 2x ((TILE * 6) ** 2)
//   },
//   {
//     level: 16,
//     title: "The sound of sirens blaring pierce your ears...",
//     desc: "More ICBMs now appear.",
//     activate: () => {}, //spawn 5 icbm (timed separately)
//   },
//   {
//     level: 18,
//     title: "The smell of metal and smoke lingers...",
//     desc: "Highrise towers begin to appear.",
//     title2: "The humidity rises...",
//     desc2: "Marts will grow in size.",
//     activate: () => {}, //all mart +1 size per 60s (and first activate)
//   },
//   {
//     level: 20,
//     title: "The ground beneath you rumbles...",
//     desc: "More Springers now appear.",
//     activate: () => {}, //spawn 5 springer (timed separately)
//   },
//   {
//     level: 25,
//     title: "The sound of footsteps echoes behind you...",
//     desc: "More Husks join the congaline.",
//     activate: () => {}, //spawn 5 husk (timed little separately)
//   },
//   {
//     level: 50,
//     title: "Your body tenses up, the end is nearing...",
//     desc: "Enemies appear more often...", //(1), |0, 1, 1|, ...
//   },
// ];

let vineBoom = null;
const jesusImg = new Image();
jesusImg.src = "./ASSET/Misc/Jesus.png";
const oblivionBGimg = new Image();
oblivionBGimg.src = "./ASSET/Misc/OblivionBG.png";
const celestialBGimg = new Image();
celestialBGimg.src = "./ASSET/Misc/CelestialBG.png";
const skybox = new Image();
skybox.src = "./ASSET/Misc/Skybox.png";
let scrollSkybox = 0;
const gift = new Image();
gift.src = "./ASSET/Misc/Gifts.png";
const goldGift = new Image();
goldGift.src = "./ASSET/Misc/GoldGifts.png";
const tripmine = new Image();
tripmine.src = "./ASSET/Curses/Tripmine.png";
const guardian = new Image();
guardian.src = "./ASSET/Enemies/Guardian/Guardian_Idle_Animation/Layer 1.png";

/* ===== SETTINGS ===== */
let settingsEnabled = true;
let showBorder = JSON.parse(localStorage.getItem("border")) ?? true;
let showFloor = JSON.parse(localStorage.getItem("floor")) ?? true;
let showGrids = JSON.parse(localStorage.getItem("grids")) ?? false;
let showSkybox = JSON.parse(localStorage.getItem("skybox")) ?? true;
let showTimer = JSON.parse(localStorage.getItem("timer")) ?? true;
export let uldm = JSON.parse(localStorage.getItem("uldm")) ?? false;
let showPlayers = JSON.parse(localStorage.getItem("players")) ?? true;
let refreshPlayerPolling = () => {};
let reducedMotion = JSON.parse(localStorage.getItem("reduced-motion")) ?? false;
let epilepticMode = JSON.parse(localStorage.getItem("epileptic")) ?? false;
let blindnessMode = JSON.parse(localStorage.getItem("blindness")) ?? false;
let drunkCamera = JSON.parse(localStorage.getItem("drunk-camera")) ?? false;
let tripmineHell = JSON.parse(localStorage.getItem("tripmine-hell")) ?? false;
let enableVoid = JSON.parse(localStorage.getItem("enable-void")) ?? true;
export let wasdMode = JSON.parse(localStorage.getItem("wasd")) ?? false;
let esp = JSON.parse(localStorage.getItem("esp")) ?? false;
let jesus = JSON.parse(localStorage.getItem("jesus")) ?? false;
let parry = JSON.parse(localStorage.getItem("parry")) ?? false;
let accurateCursor =
  JSON.parse(localStorage.getItem("accurate-cursor")) ?? false;
let masterVolumeOpacity = 0;
let masterVolume = localStorage.getItem("masterVolume")
  ? Number(localStorage.getItem("masterVolume"))
  : 100;
let sfxVolume = localStorage.getItem("sfxVolume")
  ? Number(localStorage.getItem("sfxVolume"))
  : 50;
let musicVolume = localStorage.getItem("musicVolume")
  ? Number(localStorage.getItem("musicVolume"))
  : 30;
graphicsSlider.value = Number(localStorage.getItem("graphicsLevel")) || 0;

document.getElementById("toggle-chaos").checked = chaosMode;
document.getElementById("toggle-celestial").checked = celestialMode;
document.getElementById("toggle-grids").checked = showGrids;
document.getElementById("toggle-skybox").checked = showSkybox;
document.getElementById("toggle-timer").checked = showTimer;
document.getElementById("toggle-uldm").checked = uldm;
document.getElementById("toggle-players").checked = showPlayers;
document.getElementById("toggle-floor").checked = showFloor;
document.getElementById("toggle-border").checked = showBorder;
document.getElementById("toggle-epileptic").checked = epilepticMode;
document.getElementById("toggle-blindness").checked = blindnessMode;
document.getElementById("toggle-reduced-motion").checked = reducedMotion;
document.getElementById("toggle-deaf-mode").checked = deafMode;
document.getElementById("toggle-drunk-camera").checked = drunkCamera;
document.getElementById("toggle-tripmine-hell").checked = tripmineHell;
document.getElementById("toggle-enable-void").checked = enableVoid;
document.getElementById("toggle-wasd").checked = wasdMode;
document.getElementById("toggle-esp").checked = esp;
document.getElementById("toggle-jesus").checked = jesus;
document.getElementById("toggle-parry").checked = parry;
document.getElementById("toggle-accurate-cursor").checked = accurateCursor;
document.getElementById("sfx-volume").value = sfxVolume;
document.getElementById("music-volume").value = musicVolume;
graphicsSlider.dispatchEvent(new Event("input"));

function checkDiff() {
  if (casualMode) {
    document.getElementById("entity-panel-diff").textContent =
      `Casual${chaosMode ? " (CHAOS)" : celestialMode ? " (Celestial)" : ""}`;
  } else if (hardMode) {
    document.getElementById("entity-panel-diff").textContent =
      `Extreme${chaosMode ? " (CHAOS)" : celestialMode ? " (Celestial)" : ""}`;
  } else {
    document.getElementById("entity-panel-diff").textContent =
      `Standard${chaosMode ? " (CHAOS)" : celestialMode ? " (Celestial)" : ""}`;
  }
  diffLabel.style.color = chaosMode
    ? "#600"
    : celestialMode
      ? "#f0f"
      : difficultyPreviewIndex === 0
        ? "#0f0"
        : difficultyPreviewIndex === 1
          ? "#fff"
          : "#f00";
}
settingsBtn.addEventListener("click", () => {
  if (settingsPanel.style.display === "block") {
    settingsPanel.style.display = "none";
  } else {
    settingsPanel.style.display = "block";
  }
});
graphicsSlider.addEventListener("input", () => {
  const v = Number(graphicsSlider.value);
  localStorage.setItem("graphicsLevel", graphicsSlider.value);

  if (v === 0) setGraphicsLow();
  else if (v === 1) setGraphicsMedium();
  else if (v === 2) setGraphicsHigh();
  else setGraphicsUltra();
});
toggle("toggle-chaos", (v) => {
  if (!chaosEncountered) {
    chaosToggle.checked = false;
    localStorage.removeItem("chaos");
    return;
  }
  chaosMode = v;
  if (v) {
    celestialMode = false;
    localStorage.removeItem("celestial");
    document.getElementById("toggle-celestial").checked = celestialMode;
  }
  checkDiff();
});
toggle("toggle-celestial", (v) => {
  if (!celestialEncountered) {
    celestialToggle.checked = false;
    localStorage.removeItem("celestial");
    return;
  }
  celestialMode = v;
  if (v) {
    chaosMode = false;
    localStorage.removeItem("chaos");
    document.getElementById("toggle-chaos").checked = chaosMode;
  }
  checkDiff();
});
toggle("toggle-grids", (v) => {
  showGrids = v;
});
toggle("toggle-skybox", (v) => {
  showSkybox = v;
});
toggle("toggle-timer", (v) => {
  showTimer = v;
  document.getElementById("timer").style.opacity = showTimer ? "100%" : "0%";
});
toggle("toggle-uldm", (v) => {
  uldm = v;
});
toggle("toggle-players", (v) => {
  showPlayers = v;
  refreshPlayerPolling();
});
toggle("toggle-floor", (v) => {
  showFloor = v;
});
toggle("toggle-border", (v) => {
  showBorder = v;
});
toggle("toggle-epileptic", (v) => {
  epilepticMode = v;
  canvas.style.animation = epilepticMode
    ? "bg-epileptic-lol 1s infinite"
    : "bg 60s infinite";
});
toggle("toggle-blindness", (v) => {
  blindnessMode = v;
  RENDER_RADIUS = blindnessMode ? 200 : RESPAWN_RADIUS * 1.3;
});
toggle("toggle-reduced-motion", (v) => {
  reducedMotion = v;
});
toggle("toggle-deaf-mode", (v) => {
  deafMode = v;
});
toggle("toggle-drunk-camera", (v) => {
  drunkCamera = v;
});
toggle("toggle-tripmine-hell", (v) => {
  tripmineHell = v;
});
toggle("toggle-enable-void", (v) => {
  enableVoid = v;
});
toggle("toggle-wasd", (v) => {
  wasdMode = v;
});
toggle("toggle-esp", (v) => {
  esp = v;
});
toggle("toggle-jesus", (v) => {
  jesus = v;
});
toggle("toggle-parry", (v) => {
  parry = v;
});
toggle("toggle-accurate-cursor", (v) => {
  accurateCursor = v;
  if (accurateCursor) {
    canvas.style.cursor = "none";
    entityCanvas.style.cursor = "none";
    entityCanvas2.style.cursor = "none";
  } else {
    canvas.style.cursor = "auto";
    entityCanvas.style.cursor = "auto";
    entityCanvas2.style.cursor = "auto";
  }
});
document.getElementById("sfx-volume").oninput = (e) => {
  sfxVolume = Number(e.target.value);
  localStorage.setItem("sfxVolume", sfxVolume);
};
document.getElementById("music-volume").oninput = (e) => {
  musicVolume = Number(e.target.value);
  localStorage.setItem("musicVolume", musicVolume);
};
function toggle(id, fn) {
  const el = document.getElementById(id);
  el.onchange = () => {
    fn(el.checked);
    localStorage.setItem(id.replace("toggle-", ""), el.checked);
  };
}
function setGraphicsLow() {
  REGEN_BUDGET = 10;
  REGEN_INTERVAL = 400;
  DESPAWN_RADIUS = SUPER_TILE * TILE * 6 * 3;
  RESPAWN_RADIUS = SUPER_TILE * TILE * 5 * 3;
  RENDER_RADIUS = blindnessMode ? 200 : RESPAWN_RADIUS * 1.25;
}
function setGraphicsMedium() {
  REGEN_BUDGET = 20;
  REGEN_INTERVAL = 300;
  DESPAWN_RADIUS = SUPER_TILE * TILE * 8 * 3;
  RESPAWN_RADIUS = SUPER_TILE * TILE * 7 * 3;
  RENDER_RADIUS = blindnessMode ? 200 : RESPAWN_RADIUS * 1.25;
}
function setGraphicsHigh() {
  REGEN_BUDGET = 30;
  REGEN_INTERVAL = 200;
  DESPAWN_RADIUS = SUPER_TILE * TILE * 10 * 3;
  RESPAWN_RADIUS = SUPER_TILE * TILE * 9 * 3;
  RENDER_RADIUS = blindnessMode ? 200 : RESPAWN_RADIUS * 1.25;
}
function setGraphicsUltra() {
  REGEN_BUDGET = 40;
  REGEN_INTERVAL = 100;
  DESPAWN_RADIUS = SUPER_TILE * TILE * 12 * 3;
  RESPAWN_RADIUS = SUPER_TILE * TILE * 11 * 3;
  RENDER_RADIUS = blindnessMode ? 200 : RESPAWN_RADIUS * 10;
}

document.getElementById("reset-settings").onclick = () => {
  localStorage.removeItem("border");
  localStorage.removeItem("floor");
  localStorage.removeItem("grids");
  localStorage.removeItem("skybox");
  localStorage.removeItem("timer");
  localStorage.removeItem("uldm");
  localStorage.removeItem("players");
  localStorage.removeItem("reduced-motion");
  localStorage.removeItem("deaf-mode");
  localStorage.removeItem("epileptic");
  localStorage.removeItem("blindness");
  localStorage.removeItem("drunk-camera");
  localStorage.removeItem("tripmine-hell");
  localStorage.removeItem("enable-void");
  localStorage.removeItem("wasd");
  localStorage.removeItem("enable-esp");
  localStorage.removeItem("enable-jesus");
  localStorage.removeItem("parry");
  localStorage.removeItem("accurate-cursor");
  localStorage.removeItem("graphicsLevel");
  localStorage.setItem("sfxVolume", "50");
  localStorage.setItem("musicVolume", "30");
  showBorder = true;
  showFloor = true;
  showGrids = false;
  showSkybox = true;
  showTimer = true;
  uldm = false;
  showPlayers = true;
  refreshPlayerPolling();
  reducedMotion = false;
  deafMode = true;
  epilepticMode = false;
  blindnessMode = false;
  drunkCamera = false;
  tripmineHell = false;
  enableVoid = true;
  wasdMode = false;
  esp = false;
  jesus = false;
  parry = false;
  accurateCursor = false;
  sfxVolume = 50;
  musicVolume = 30;
  document.getElementById("toggle-border").checked = true;
  document.getElementById("toggle-floor").checked = true;
  document.getElementById("toggle-grids").checked = false;
  document.getElementById("toggle-skybox").checked = true;
  document.getElementById("toggle-timer").checked = true;
  document.getElementById("toggle-uldm").checked = false;
  document.getElementById("toggle-players").checked = true;
  document.getElementById("toggle-reduced-motion").checked = false;
  document.getElementById("toggle-deaf-mode").checked = true;
  document.getElementById("toggle-epileptic").checked = false;
  document.getElementById("toggle-blindness").checked = false;
  document.getElementById("toggle-drunk-camera").checked = false;
  document.getElementById("toggle-tripmine-hell").checked = false;
  document.getElementById("toggle-enable-void").checked = true;
  document.getElementById("toggle-wasd").checked = false;
  document.getElementById("toggle-esp").checked = false;
  document.getElementById("toggle-jesus").checked = false;
  document.getElementById("toggle-parry").checked = false;
  document.getElementById("toggle-accurate-cursor").checked = false;
  document.getElementById("sfx-volume").value = 50;
  document.getElementById("music-volume").value = 30;
  graphicsSlider.value = 0;
  graphicsSlider.dispatchEvent(new Event("input"));
  canvas.style.animation = "bg 60s infinite";
  document.getElementById("timer").style.opacity = showTimer ? "100%" : "0%";
  canvas.style.boxShadow = "none";
  if (accurateCursor) {
    canvas.style.cursor = "none";
    entityCanvas.style.cursor = "none";
    entityCanvas2.style.cursor = "none";
  } else {
    canvas.style.cursor = "auto";
    entityCanvas.style.cursor = "auto";
    entityCanvas2.style.cursor = "auto";
  }
  checkDiff();

  RENDER_RADIUS = RESPAWN_RADIUS * 1.3;
};

/* ===== MULTIPLAYER ===== */
const API_BASE = "https://api.keyval.org";
async function set(key, value) {
  const response = await fetch(`${API_BASE}/set`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, val: value }),
  });
  return response.json();
}
async function get(key) {
  const response = await fetch(`${API_BASE}/get`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key }),
  });
  return response.json();
}
let lastValue = "ce5f87fe-78ea-4779-9530-6c842ca30da6";
let lastValueEntity = "ce5f87fe-78ea-4779-9530-6c842ca30da6";
set("crnsc-message", "ce5f87fe-78ea-4779-9530-6c842ca30da6");
set("crnsc-spawnentity", "ce5f87fe-78ea-4779-9530-6c842ca30da6");
setInterval(async () => {
  //message
  let value = await get("crnsc-message");
  value = value.val;
  const match = value.match(/^\[([^\]]+)\]([\s\S]*)$/);
  const color = match ? match[1] : "#ff0088";
  const text = match ? match[2] : value;
  if (value !== lastValue && value !== "ce5f87fe-78ea-4779-9530-6c842ca30da6") {
    lastValue = value;
    multiplayerMessage(entityHost, text, color);
  } else if (value === "ce5f87fe-78ea-4779-9530-6c842ca30da6") {
    lastValue = "ce5f87fe-78ea-4779-9530-6c842ca30da6";
  }
  //spawnentity
  let valueEntity = await get("crnsc-spawnentity");
  valueEntity = valueEntity.val;
  if (
    valueEntity !== lastValueEntity &&
    valueEntity !== "ce5f87fe-78ea-4779-9530-6c842ca30da6"
  ) {
    lastValueEntity = valueEntity;
    const entity = ENTITY_POOL.find(
      (e) => e.name.toLowerCase() === valueEntity,
    );
    entity.spawn();
    registerEntitySpawn(entity.name, entity.src);
  } else if (valueEntity === "ce5f87fe-78ea-4779-9530-6c842ca30da6") {
    lastValueEntity = "ce5f87fe-78ea-4779-9530-6c842ca30da6";
  }
}, 1000);
//players
const id = `${Math.floor(Math.random() * 1000)}`;
const col = `rgb(${192 + Math.floor(Math.random() * 64)},${192 + Math.floor(Math.random() * 64)},${192 + Math.floor(Math.random() * 64)})`;
let multiPlayers = true;
let playersToDraw = [];
let spectateTargetId = null;
let spectateTargetChangedAt = 0;
let playerPollSequence = 0;
let appliedPlayerPollSequence = 0;
let lastPublishedPlayerPos = null;
let lastPlayerMovementTime = Date.now();

async function pollPlayers() {
  const pollSequence = ++playerPollSequence;
  const now = Date.now();
  const pos = {
    x: Math.round(mouse.x),
    y: Math.round(mouse.y),
  };
  if (
    !lastPublishedPlayerPos ||
    pos.x !== lastPublishedPlayerPos.x ||
    pos.y !== lastPublishedPlayerPos.y
  ) {
    lastPlayerMovementTime = now;
  }
  lastPublishedPlayerPos = pos;

  if (!spectateMode) {
    void set(
      `crnsc-p${id}`,
      JSON.stringify({
        pos,
        col,
        upd: now,
        lmv: lastPlayerMovementTime,
      }),
    ).catch(console.error);
  }

  try {
    let value = await get("crnsc-players");
    value = value.val;

    let ids = value
      ? typeof value === "string"
        ? JSON.parse(value)
        : value
      : [];
    ids = [...new Set(ids)];
    const hadOwnId = ids.includes(id);

    if (!hadOwnId) {
      ids.push(id);
    }

    const players = await Promise.all(
      ids.map(async (pid) => {
        try {
          let player = await get(`crnsc-p${pid}`);
          player = player.val;

          if (!player) return null;
          player = typeof player === "string" ? JSON.parse(player) : player;
          if (Date.now() - player.upd > 60000) return null;

          return { id: pid, ...player };
        } catch {
          return null;
        }
      }),
    );

    if (pollSequence < appliedPlayerPollSequence || !multiPlayers) return;
    appliedPlayerPollSequence = pollSequence;

    const alivePlayers = players.filter(Boolean);
    const aliveIds = new Set([id, ...alivePlayers.map((player) => player.id)]);
    const previousPlayers = new Map(
      playersToDraw.map((player) => [player.id, player]),
    );

    playersToDraw = alivePlayers.map((player) => {
      const old = previousPlayers.get(player.id);
      return {
        ...player,
        drawPos: old?.drawPos ?? {
          x: player.pos.x,
          y: player.pos.y,
        },
      };
    });

    const nextIds = [...aliveIds];
    if (
      !hadOwnId ||
      nextIds.length !== ids.length ||
      nextIds.some((pid) => !ids.includes(pid))
    ) {
      void set("crnsc-players", JSON.stringify(nextIds)).catch(console.error);
    }
  } catch (err) {
    if (pollSequence >= appliedPlayerPollSequence) console.error(err);
  }
}

const PLAYER_POLL_INTERVAL = 250;
let playerPollInterval = null;
refreshPlayerPolling = () => {
  const shouldPoll = showPlayers || spectateMode;
  multiPlayers = shouldPoll;
  if (shouldPoll && playerPollInterval === null) {
    void pollPlayers();
    playerPollInterval = setInterval(() => {
      if (multiPlayers) void pollPlayers();
    }, PLAYER_POLL_INTERVAL);
  } else if (!shouldPoll && playerPollInterval !== null) {
    clearInterval(playerPollInterval);
    playerPollInterval = null;
    playersToDraw = [];
  }
};
refreshPlayerPolling();

/* ===== CONFIG ===== */
export const WORLD_WIDTH = 10000;
export const WORLD_HEIGHT = 10000;
function resizeCanvas() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  if (entityCanvas.width !== width) entityCanvas.width = width;
  if (entityCanvas.height !== height) entityCanvas.height = height;
  if (entityCanvas2.width !== width) entityCanvas2.width = width;
  if (entityCanvas2.height !== height) entityCanvas2.height = height;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

export let latestCollectedCount = 0;
export let collectedCount = 0;
let collectedCountBeforeCelestial = 0;
let lastGiftCollectSound = 0;
let giftMultiplier = 1;
export function setGiftMultiplier(v) {
  giftMultiplier = v;
}
let MAX_SPEED = 25;
const GRID_DIVS = 10;
const GIFT_SIZE = 30;
let HIT_RADIUS = GIFT_SIZE;
let cameraRadius = 0.4;
let dynamicHitRadius;
const SUPER_TILE = 3;
const PATTERN_RENDER_DELAY = 100;
let lagDebt = 0;
let lagFactor = 1;

/* ===== EVENTS ===== */
let bypassCheatCount = 0;
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey && ["w", "s", "d"].includes(e.key.toLowerCase())) {
    e.preventDefault();
  }
  if (e.repeat) return;
  if (e.key === "?" && e.shiftKey && e.ctrlKey) {
    if (topLeftInput.style.display === "none") {
      if (cheatDetector) disableProgression = true;
      topLeftInput.value = "";
      topLeftInput.style.display = "block";
      topLeftInput.focus();
    } else {
      applyCommand();
      topLeftInput.value = "";
      topLeftInput.style.display = "none";
      topLeftInput.blur();
    }
  }
  if (e.key === "|" && e.shiftKey && e.ctrlKey) {
    bypassCheatCount++;
    if (bypassCheatCount >= 10) {
      cheatDetector = false;
      differPickBias = 100;
    }
  }
  if (e.key.toLowerCase() === "m") {
    panelOpen = !panelOpen;
    panel.classList.toggle("open", panelOpen);
  }
  if (e.key === " " && !e.repeat) {
    spaceKeyHeld = true;
    spaceHeld = true;
    shiftlockEase = 0;
  }
  keysPressed[e.key.toLowerCase()] = true;
  if (abilityCooldown == 0 && !heavyCorrupt && !carryMedal) {
    if (e.key.toLowerCase() === "e") {
      abilityCooldown = 60;
      ability = true;
      setTimeout(() => {
        ability = false;
      }, 500);
      usedAbility = "e";
      speedBoostScale = 2;
    } else if (e.key.toLowerCase() === "r") {
      abilityCooldown = 60;
      ability = true;
      setTimeout(() => {
        ability = false;
      }, 500);
      if (!parry) {
        usedAbility = "e";
        speedBoostScale = 2;
      } else {
        usedAbility = "r";
      }
    }
  }
  if (e.key === "=" || e.key === "-") {
    if (e.key === "=") {
      masterVolume = Math.min(200, masterVolume + 10);
    } else if (e.key === "-") {
      masterVolume = Math.max(0, masterVolume - 10);
    }
    localStorage.setItem("masterVolume", masterVolume);
    for (let i = 1; i <= 10; i++) {
      const bar = document.getElementById(`v-${i}`);
      if (bar) {
        bar.classList.toggle("filled", masterVolume >= i * 10);
      }
    }
    for (let i = 11; i <= 20; i++) {
      const bar = document.getElementById(`v-${i}`);
      if (bar) {
        bar.style.display = masterVolume >= i * 10 ? "block" : "none";
      }
    }
    masterVolumeOpacity = 1;
  }
});
let spawnEntityRate = 200;
let disableProgression = false;
let firstDisableProgression = false;
let cheattimer = 0;
let tipstimer = 0;
let unlocktimer = 0;
const altars = [
  { name: "chance", activate: () => activateChance(), spawn: spawnAltarChance },
  { name: "chaos", activate: () => activateChaos(), spawn: spawnAltarChaos },
  { name: "echo", activate: () => activateEcho(), spawn: spawnAltarEcho },
  {
    name: "passage",
    activate: () => activatePassage(),
    spawn: spawnAltarPassage,
  },
  {
    name: "protection",
    activate: () => activateProtection(),
    spawn: spawnAltarProtection,
  },
  {
    name: "purgatory",
    activate: () => activatePurgatory(),
    spawn: spawnAltarPurgatory,
  },
  {
    name: "curses",
    activate: () => activateCurses(),
    // spawn: spawnAltarCurse,
  },
  {
    name: "reroll",
    activate: () => activateReroll(),
    // spawn: spawnAltarReroll,
  },
  {
    name: "wishes",
    activate: () => activateWishes(),
    // spawn: spawnAltarReroll,
  },
  {
    name: "purification",
    activate: () => activatePurification(),
    spawn: spawnAltarPurification,
  },
  {
    name: "duality",
    activate: () => activateDuality(),
    // spawn: spawnAltarDuality,
  },
  {
    name: "perfection",
    activate: () => activatePerfection(),
    // spawn: spawnAltarPerfection,
  },
];
export let soundStopped = false;
function applyCommand() {
  let rawInput = topLeftInput.value.trim().toLowerCase();
  if (rawInput === "\\") topLeftInput.value = "";
  const match = rawInput.match(/^(\d+)(.+)$/);
  let spawnCount = 1;
  let input = rawInput;
  if (match) {
    spawnCount = parseInt(match[1], 10);
    input = match[2];
  }
  if (input === "\\") topLeftInput.value = "";
  const delusion = DELUSIONS.find(
    (entry) => entry.name.toLowerCase() === input,
  );
  if (delusion) {
    delusion.activate();
    topLeftInput.value = "";
    return;
  }
  const entity =
    ENTITY_POOL.find((e) => e.name.toLowerCase() === input) ||
    ENTITY_POOL.find((e) => e.altName?.toLowerCase() === input) ||
    input.toLowerCase() === "catalyst" ||
    input.toLowerCase() === "pylons" ||
    input.toLowerCase() === "truepylons" ||
    input.toLowerCase() === "seamine" ||
    input.toLowerCase() === "jumppad" ||
    input.toLowerCase() === "medal" ||
    input.toLowerCase() === "realitycollapse" ||
    input.toLowerCase() === "grindrail" ||
    input.toLowerCase() === "beacon" ||
    input.toLowerCase() === "instrument" ||
    input.toLowerCase().startsWith("altar");
  if (entity) {
    let spawned = 0;
    const interval = setInterval(() => {
      if (spawned >= spawnCount) {
        clearInterval(interval);
        return;
      }
      spawned++;
      if (input.toLowerCase() === "catalyst") {
        spawnCatalyst(entityHost);
        spawnCatalystIntro();
        registerEntitySpawn("Catalyst", "./ASSET/Enemies/CatalystIcon.png");
      } else if (input.toLowerCase() === "pylons") {
        spawnPylons(entityHost);
      } else if (input.toLowerCase() === "truepylons") {
        spawnTruePylons(entityHost);
      } else if (input.toLowerCase() === "seamine") {
        spawnSeamine(entityHost, casualMode, hardMode);
      } else if (input.toLowerCase() === "grindrail") {
        spawnGrindrail(entityHost);
      } else if (input.toLowerCase() === "beacon") {
        spawnBeacon(entityHost, deafMode);
      } else if (input.toLowerCase() === "jumppad") {
        for (let i = 1; i <= 10; i++) {
          if (i <= 5) {
            jumppadSpawns.push(spawnJumpPad(entityHost));
          } else if (i <= 8) {
            spawnJumpPad(entityHost, true);
          } else {
            spawnTriaOrb(entityHost);
          }
        }
      } else if (input.toLowerCase() === "medal") {
        spawnMedal(entityHost);
      } else if (input.toLowerCase() === "realitycollapse") {
        spawnRealityCollapse(entityHost, true);
        spawnRealityCollapse(entityHost);
      } else if (input.toLowerCase() === "instrument") {
        instrumentToSpawn[0] += 1;
      } else if (input.toLowerCase().startsWith("altar")) {
        const name = input.slice(5).trim().toLowerCase();
        if (!name) {
          altars.forEach((altar) => {
            if (typeof altar.spawn === "function")
              altar.spawn(entityHost, hardMode);
          });
        } else {
          const altar = altars.find((a) => a.name === name);
          if (altar && altar.spawn) {
            altar.spawn(entityHost, hardMode);
          }
        }
      } else if (entity.name === "Random") {
        const randUnlocked = chaosMode
          ? ENTITY_POOL.filter((e) => {
              if (e.name === "Celestial" || e.name === "Catalyst") return false;
              if (e.name === "Random") return false;
              if (e.curseType) return false;
              return true;
            })
          : ENTITY_POOL.filter((e) => {
              if (e.chaosOnly) return false;
              if (e.name === "Random") return false;
              if (collectedCount < e.start) return false;
              if (e.unstackable) return false;
              return true;
            });
        if (randUnlocked.length !== 0) {
          let randPick =
            randUnlocked[(Math.random() * randUnlocked.length) | 0];
          randPick.spawn();
          registerEntitySpawn(entity.name, entity.src);
        }
      } else {
        entity.spawn();
        registerEntitySpawn(entity.name, entity.src);
      }
    }, spawnEntityRate);
    topLeftInput.value = "";
  }
  const msgMatch = topLeftInput.value.trim().match(/^msg\(([\s\S]*)\)$/i);
  if (msgMatch) {
    const value = msgMatch[1];
    set("crnsc-message", value);
    setTimeout(() => {
      set("crnsc-message", "ce5f87fe-78ea-4779-9530-6c842ca30da6");
      lastValue = "ce5f87fe-78ea-4779-9530-6c842ca30da6";
    }, 2000);
    topLeftInput.value = "";
  }
  if (input.toLowerCase().startsWith("globalspawn")) {
    const entity = ENTITY_POOL.find(
      (e) =>
        e.name.toLowerCase() ===
        input.slice("globalspawn".length).toLowerCase(),
    );
    if (entity) {
      set("crnsc-spawnentity", entity.name.toLowerCase());
      setTimeout(() => {
        set("crnsc-spawnentity", "ce5f87fe-78ea-4779-9530-6c842ca30da6");
        lastValueEntity = "ce5f87fe-78ea-4779-9530-6c842ca30da6";
      }, 2000);
      topLeftInput.value = "";
    }
  }
  if (input === "silencecelestial") {
    spawnCelestial(entityHost, casualMode, hardMode, false, true);
    topLeftInput.value = "";
  }
  if (input === "truecelestial") {
    spawnCelestialIntro();
    topLeftInput.value = "";
  }
  if (input === "celestialending") {
    startCelestialOutro(entityHost);
    topLeftInput.value = "";
  }
  if (input === "toggledeath" || input === "noclip") {
    toggleToggleDeath();
    topLeftInput.value = "";
  }
  if (input === "disablespawn" || input === "togglespawn") {
    disablespawn = !disablespawn;
    topLeftInput.value = "";
  }
  if (input === "disableknockback" || input === "toggleknockback") {
    disableKnockback = !disableKnockback;
    topLeftInput.value = "";
  }
  if (input === "shield") {
    activateShield();
    topLeftInput.value = "";
  }
  if (input === "highrise") {
    highriseEnabled = !highriseEnabled;
    topLeftInput.value = "";
  }
  if (input === "icetile") {
    isIceTileEnabled = true;
    if (!disableIceTile) {
      changePatterns("ice");
      ROTATED_PATTERNS = PATTERNS.map((base) => {
        const r0 = base;
        const r1 = rotateMatrix90(r0);
        const r2 = rotateMatrix90(r1);
        const r3 = rotateMatrix90(r2);
        return [r0, r1, r2, r3];
      });
    }
    topLeftInput.value = "";
  }
  if (input === "garden") {
    if (!spawnedGardenBiome) {
      spawnedGardenBiome = true;
      changePatterns("garden");
      ROTATED_PATTERNS = PATTERNS.map((base) => {
        const r0 = base;
        const r1 = rotateMatrix90(r0);
        const r2 = rotateMatrix90(r1);
        const r3 = rotateMatrix90(r2);
        return [r0, r1, r2, r3];
      });
    }
    topLeftInput.value = "";
  }
  if (input === "commandlist") {
    const commandList = document.getElementById("spawn-input-commands");
    commandList.style.opacity = 1;
    commandList.style.pointerEvents = "auto";
    topLeftInput.value = "";
  }
  if (input === "biggerradius") {
    if (HIT_RADIUS === GIFT_SIZE) {
      HIT_RADIUS = GIFT_SIZE * 10;
    } else {
      HIT_RADIUS = GIFT_SIZE;
    }
    topLeftInput.value = "";
  }
  if (input === "togglebelleffect" || input === "belleffect") {
    togglebelleffect = !togglebelleffect;
    topLeftInput.value = "";
  }
  if (input === "immunedebuff") {
    immunedebuff = !immunedebuff;
    topLeftInput.value = "";
  }
  if (input === "panic") {
    permanentpanic = !permanentpanic;
    topLeftInput.value = "";
  }
  if (input === "idolbuff") {
    idolbuff = !idolbuff;
    topLeftInput.value = "";
  }
  if (input === "fannypackbuff") {
    fannyPackBuff = !fannyPackBuff;
    topLeftInput.value = "";
  }
  if (input === "revive" || input === "rev") {
    revive();
    soundStopped = false;
    topLeftInput.value = "";
  }
  if (input === "oneofeach") {
    for (const entity of ENTITY_POOL) {
      if (typeof entity.spawn !== "function" || entity.chaosOnly) continue;
      entity.spawn();
      if (entity.name === "Catalyst") spawnCatalystIntro();
      if (entity.src) registerEntitySpawn(entity.name, entity.src);
    }
    topLeftInput.value = "";
  }
  if (input === "oneofeach+") {
    for (const entity of ENTITY_POOL) {
      if (typeof entity.spawn !== "function") continue;
      entity.spawn();
      if (entity.name === "Catalyst") spawnCatalystIntro();
      if (entity.src) registerEntitySpawn(entity.name, entity.src);
    }
    topLeftInput.value = "";
  }
  if (input === "differpick") {
    differPickBias = 100;
    topLeftInput.value = "";
  }
  if (input === "basicenemies") {
    if (basicEnemiesSpawn <= 10) {
      basicEnemiesSpawn = 1000;
    } else {
      basicEnemiesSpawn = 0;
    }
    topLeftInput.value = "";
  }
  if (input === "spectate") {
    spectateMode = !spectateMode;
    spectateTargetId = null;
    spectateTargetChangedAt = 0;
    refreshPlayerPolling();
    topLeftInput.value = "";
  }
  if (input === "youwillnotsurvivethis") {
    let i = 0;
    let interval = setInterval(() => {
      i++;
      spawnGlitch(entityHost, true);
      if (i >= 10) clearInterval(interval);
    }, 100);
    topLeftInput.value = "";
  }
  if (input === "suicide" || input === "die") {
    death("Suicide");
    topLeftInput.value = "";
  }
  if (input === "slowmode") {
    slowmode = !slowmode;
    topLeftInput.value = "";
  }
  if (input === "fastmode") {
    ultrafastmode = !ultrafastmode;
    topLeftInput.value = "";
  }
  for (const altar of altars) {
    if (input === altar.name) {
      for (let i = 0; i < spawnCount; i++) {
        setTimeout(() => {
          altar.activate();
        }, i * 100);
      }
      topLeftInput.value = "";
      break;
    }
  }
  const setgiftmultiplierMatch = input.match(/^setgiftmultiplier\(([\d.]+)\)$/);
  if (setgiftmultiplierMatch) {
    setGiftMultiplier(parseFloat(setgiftmultiplierMatch[1]));
    topLeftInput.value = "";
  }
  const entityspawndelayMatch = input.match(/^entityspawndelay\((\d+)\)$/);
  if (entityspawndelayMatch) {
    spawnEntityRate = parseInt(entityspawndelayMatch[1], 10);
    topLeftInput.value = "";
  }
  const patternMatch = input.match(/^patternspawn\((\d+)\)$/);
  if (patternMatch) {
    const index = parseInt(patternMatch[1], 10);
    const base = AllPatterns[index];
    if (!base) return;

    const sx = Math.floor(mouse.x / (SUPER_TILE * TILE));
    const sy = Math.floor(mouse.y / (SUPER_TILE * TILE));

    // find existing pattern at this super tile
    let target = null;
    for (const p of patternsState.values()) {
      if (p.sx === sx && p.sy === sy) {
        target = p;
        break;
      }
    }

    if (target) {
      destroyPattern(target);

      for (let y = 0; y < target.ph; y++) {
        for (let x = 0; x < target.pw; x++) {
          superOccupied[target.sy + y][target.sx + x] = false;
        }
      }
    }

    placeSuper(sx, sy, base);

    topLeftInput.value = "";
  }
}
const topLeftInput = document.getElementById("spawn-input");
topLeftInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    applyCommand();
  }
});
let reducedMotionHoldActive = false;
let reducedMotionBeforeHold = reducedMotion;
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey && ["w", "s", "d"].includes(e.key.toLowerCase())) {
    e.preventDefault();
  }
  if (e.repeat) return;
  if (reducedMotionHoldActive) return;
  if (e.key !== "Shift" && e.key !== "Control") return;

  reducedMotionHoldActive = true;
  reducedMotionBeforeHold = reducedMotion;
  reducedMotion = !reducedMotionBeforeHold;
});
window.addEventListener("keyup", (e) => {
  if (e.key === " ") {
    spaceKeyHeld = false;
    spaceHeld = false;
    shiftlockEase = 0;
  }
  keysPressed[e.key.toLowerCase()] = false;

  if (!reducedMotionHoldActive) return;
  if (e.key !== "Shift" && e.key !== "Control") return;

  reducedMotion = reducedMotionBeforeHold;
  reducedMotionHoldActive = false;
});
window.addEventListener("blur", () => {
  for (const key in keysPressed) {
    keysPressed[key] = false;
  }
  spaceKeyHeld = false;
  spaceHeld = false;
  shiftlockEase = 0;
  if (reducedMotionHoldActive) {
    reducedMotion = reducedMotionBeforeHold;
    reducedMotionHoldActive = false;
  }
});
const input = document.getElementById("death-input");
const img = document.getElementById("death-image");
let wobbleTimer;
input.addEventListener("input", () => {
  playSound("./ASSET/Sound/Domasp/Domasp_CodeType.ogg");
  const value = input.value.toLowerCase();

  const target = [
    {
      text: "shutup",
      activate: () => {
        location.reload();
      },
    },
    {
      text: "football",
      activate: () => {
        img.src = "./ASSET/Misc/Football.png";
        setTimeout(() => {
          location.reload();
        }, 2000);
      },
    },
    {
      text: "pondererisbackforblood",
      activate: () => {
        img.src = "./ASSET/Enemies/PondererIcon.png";
        setTimeout(() => {
          location.reload();
        }, 2000);
      },
    },
    {
      text: "yippee",
      activate: () => {
        img.style.transition = "transform 0.15s cubic-bezier(0, 0, 0.4, 1)";
        img.style.transform = "translate(-50%, -50%) translateY(-200px)";
        setTimeout(() => {
          img.style.transition = "transform 0.15s cubic-bezier(0.4, 0, 1, 1)";
          img.style.transform = "translate(-50%, -50%) translateY(0)";
        }, 150);
        let count = 0;
        let jump = setInterval(() => {
          count++;
          if (count >= 4) {
            clearInterval(jump);
            return;
          }
          img.style.transition = "transform 0.15s cubic-bezier(0, 0, 0.4, 1)";
          img.style.transform = "translate(-50%, -50%) translateY(-200px)";
          setTimeout(() => {
            img.style.transition = "transform 0.15s cubic-bezier(0.4, 0, 1, 1)";
            img.style.transform = "translate(-50%, -50%) translateY(0)";
          }, 150);
        }, 300);
        setTimeout(() => {
          location.reload();
        }, 2000);
      },
    },
    {
      text: "explode",
      activate: () => {
        img.style.transition = "none";
        img.style.transform = "translate(-50%, -50%) rotate(60deg)";
        setTimeout(() => {
          img.style.transition = "transform 0.25s ease-out";
          img.style.transform =
            "translate(-50%, -50%) rotate(60deg) translateY(-100vw)";
        }, 10);
        const clone = img.cloneNode(true);
        clone.src = "./ASSET/Misc/Explode.png";
        clone.style.transition = "none";
        clone.style.transform = "translate(-50%, -50%) rotate(0deg) scale(1.3)";
        clone.style.opacity = "1";
        img.parentNode.insertBefore(clone, img.nextSibling);
        requestAnimationFrame(() => {
          clone.style.transition = "all 0.4s ease-out";
          clone.style.transform =
            "translate(-50%, -50%) rotate(360deg) scale(1.3)";
          clone.style.opacity = "0";
        });
        setTimeout(() => {
          location.reload();
        }, 500);
      },
    },
    {
      text: "minesweeper",
      activate: () => {
        window.open("https://minesweeper.online/start/1", "_blank");
        location.reload();
      },
    },
    {
      text: "mminesweeper",
      activate: () => {
        window.open("https://minesweeper.online/start/2", "_blank");
        location.reload();
      },
    },
    {
      text: "mmminesweeper",
      activate: () => {
        window.open("https://minesweeper.online/start/3", "_blank");
        location.reload();
      },
    },
    {
      text: "telefragger",
      activate: () => {
        img.src = "./ASSET/Misc/Telefragger.gif";
        img.style.transform = "translate(-50%, -50%) scale(1.25)";
        setTimeout(() => {
          location.reload();
        }, 22000);
      },
    },
    {
      text: "boyquiet",
      activate: () => {
        localStorage.setItem("boyquiet", "true");
        location.reload();
      },
    },
    {
      text: "spectate",
      activate: () => {
        revive();
        spectateMode = !spectateMode;
        spectateTargetId = null;
        spectateTargetChangedAt = 0;
        refreshPlayerPolling();
      },
    },
  ];

  const match = target.find((t) => t.text.startsWith(value));

  if (match && value.length > 0) {
    input.style.color = "lime";
  } else {
    input.style.color = "";
  }

  const exact = target.find((t) => t.text === value);
  if (exact) {
    exact.activate();
    input.readOnly = true;
  }
});
let clickedRefresh = 0;
img.addEventListener("click", () => {
  clickedRefresh++;

  clearTimeout(wobbleTimer);

  img.style.transition = "none";
  img.style.transform = `translate(-50%, -50%) scale(0.95)`;

  wobbleTimer = setTimeout(() => {
    img.style.transition = "transform 0.5s ease-out";
    img.style.transform = "translate(-50%, -50%) scale(1)";
  }, 10);

  if (clickedRefresh >= 2) setTimeout(location.reload(), 200);
});

/* ===== REGEN THROTTLE ===== */
let REGEN_BUDGET = 10;
let REGEN_INTERVAL = 400;
let lastRegenTime = 0;

/* ===== GRID / SUPERGRID CALC ===== */
const SUPER_W = Math.max(1, Math.floor(WORLD_WIDTH / (TILE_SIZE * SUPER_TILE)));
const SUPER_H = Math.max(
  1,
  Math.floor(WORLD_HEIGHT / (TILE_SIZE * SUPER_TILE)),
);

const MAP_TILES_X = SUPER_W * SUPER_TILE;
export const TILE = WORLD_WIDTH / MAP_TILES_X;
let prevMouseWorld = { x: 0, y: 0 };

/* radii use TILE (world units) */
let DESPAWN_RADIUS = SUPER_TILE * TILE * 6 * 3;
let RESPAWN_RADIUS = SUPER_TILE * TILE * 5 * 3;
let RENDER_RADIUS = blindnessMode ? 200 : RESPAWN_RADIUS * 1.25;

/* ===== MAP OCCUPANCY ===== */
const superOccupied = Array.from({ length: SUPER_H }, () =>
  Array(SUPER_W).fill(false),
);
const superOwner = Array.from({ length: SUPER_H }, () =>
  Array(SUPER_W).fill(null),
);

/* ===== STATE ===== */
let camX = 0;
let camY = 0;
let camVX = 0;
let camVY = 0;
export let slowness = false;
export let heavyCorrupt = false;
let heavyCorruptContact = false;
let cursorOnCorruptedTile = false;
let slownessCooldown = false;
let slownessTime = 0;

/* ===== TILE DATA ===== */
let giftPositions = [];
let floorTiles = [];
const giftIndex = new Map();
const floorTileIndex = new Map();

function addGift(gift) {
  giftIndex.set(gift, giftPositions.length);
  giftPositions.push(gift);
}
function removeGift(gift) {
  const i = giftIndex.get(gift);
  if (i === undefined) return;
  const last = giftPositions.length - 1;
  if (i !== last) {
    const swapped = giftPositions[last];
    giftPositions[i] = swapped;
    giftIndex.set(swapped, i);
  }
  giftPositions.pop();
  giftIndex.delete(gift);
}
function addFloorTile(tile) {
  floorTileIndex.set(tile, floorTiles.length);
  floorTiles.push(tile);
}
function removeFloorTile(tile) {
  const i = floorTileIndex.get(tile);
  if (i === undefined) return;
  const last = floorTiles.length - 1;
  if (i !== last) {
    const swapped = floorTiles[last];
    floorTiles[i] = swapped;
    floorTileIndex.set(swapped, i);
  }
  floorTiles.pop();
  floorTileIndex.delete(tile);
}

/* ===== PATTERN STATE ===== */
const patternsState = new Map();
canvas.style.animation = epilepticMode
  ? "bg-epileptic-lol 1s infinite"
  : "bg 60s infinite";
document.getElementById("timer").style.opacity = showTimer ? "100%" : "0%";
canvas.style.boxShadow = "none";
RENDER_RADIUS = blindnessMode ? 200 : RESPAWN_RADIUS * 1.3;
if (graphicsSlider.value === "0") setGraphicsLow();
else if (graphicsSlider.value === "1") setGraphicsMedium();
else if (graphicsSlider.value === "2") setGraphicsHigh();
else setGraphicsUltra();
if (accurateCursor) {
  canvas.style.cursor = "none";
  entityCanvas.style.cursor = "none";
  entityCanvas2.style.cursor = "none";
} else {
  canvas.style.cursor = "auto";
  entityCanvas.style.cursor = "auto";
  entityCanvas2.style.cursor = "auto";
}
checkDiff();

/* ===== SOUND ===== */
const activeSounds = new Set();
export function playSound(
  soundPath,
  rate = 1,
  clip = { start: 0, end: 1 },
  music = false,
  onEnd = null,
  important = false,
) {
  if (
    soundStopped &&
    soundPath != "./ASSET/Sound/Enemies/Catalyst/CataOnCollapse.mp3" &&
    soundPath != "./ASSET/Sound/Enemies/Catalyst/CataScream_v3.mp3" &&
    soundPath != "./ASSET/Sound/Enemies/Catalyst/CataCutsceneOnBeacon.mp3" &&
    soundPath != "./ASSET/Sound/Enemies/ending_2.mp3" &&
    soundPath !=
      "./ASSET/Sound/Enemies/Celestial/Celestial_Cutscene_Music.ogg" &&
    soundPath != "./ASSET/Sound/Enemies/Celestial/Celestial_Intro.ogg" &&
    soundPath !=
      "./ASSET/Sound/Enemies/Celestial/Talking/Celestial_Talk_5.ogg" &&
    soundPath != "./ASSET/Sound/Enemies/BeaconSpawn.ogg" &&
    soundPath != "./ASSET/Sound/Enemies/BeaconEnter.ogg" &&
    !soundPath.startsWith("./ASSET/Sound/Domasp/")
  )
    return;
  rate = Math.min(16, rate);
  const cachedAudio = getAsset(soundPath);
  const audio = cachedAudio ? cachedAudio.cloneNode() : new Audio(soundPath);
  audio.playbackRate = rate * (ultrafastmode ? 3 : slowmode ? 0.5 : 1);
  if (typeof important === "string") {
    if (
      soundPath ==
        "./ASSET/Sound/Enemies/Celestial/Talking/Celestial_Talk_5.ogg" &&
      originalVolume[1]
    ) {
      audio.volume = Math.max(
        0,
        Math.min(1, originalVolume[1] / Number(important)),
      );
    } else {
      audio.volume = Math.max(0, Math.min(1, sfxVolume / Number(important)));
    }
  } else {
    audio.volume = Math.max(
      0,
      Math.min(
        1,
        important ? sfxVolume / 100 : (music ? musicVolume : sfxVolume) / 200,
      ),
    );
  }
  audio.volume *= masterVolume / 100;

  audio.addEventListener("loadedmetadata", () => {
    const startTime = clip.start * audio.duration;
    const endTime = clip.end * audio.duration;

    audio.currentTime = startTime;
    audio.play().catch(() => {});

    const stopAt = () => {
      if (audio.currentTime >= endTime) {
        stop();
        if (onEnd) onEnd();
      } else {
        requestAnimationFrame(stopAt);
      }
    };

    requestAnimationFrame(stopAt);
  });

  function stop() {
    audio.pause();
    audio.src = "";
    if (Number.isFinite(audio.duration)) {
      audio.currentTime = clip.start * audio.duration;
    } else {
      audio.currentTime = 0;
    }
    activeSounds.delete(entry);
  }
  const entry = { stop, audio };
  if (
    soundPath != "./ASSET/Sound/Enemies/Catalyst/CataOnCollapse.mp3" &&
    soundPath != "./ASSET/Sound/Enemies/Catalyst/CataScream_v3.mp3" &&
    soundPath != "./ASSET/Sound/Enemies/Catalyst/CataCutsceneOnBeacon.mp3" &&
    soundPath != "./ASSET/Sound/Enemies/ending_2.mp3" &&
    soundPath !=
      "./ASSET/Sound/Enemies/Celestial/Celestial_Cutscene_Music.ogg" &&
    soundPath != "./ASSET/Sound/Enemies/Celestial/Celestial_Intro.ogg" &&
    soundPath !=
      "./ASSET/Sound/Enemies/Celestial/Talking/Celestial_Talk_5.ogg" &&
    soundPath != "./ASSET/Sound/Enemies/BeaconSpawn.ogg" &&
    soundPath != "./ASSET/Sound/Enemies/BeaconEnter.ogg" &&
    !soundPath.startsWith("./ASSET/Sound/Domasp/")
  )
    activeSounds.add(entry);

  return stop;
}
export function stopAllSounds() {
  soundStopped = true;
  const fadeDuration = 1000;
  const start = performance.now();

  for (const { audio, stop } of activeSounds) {
    const startVolume = audio.volume;

    const fade = (now) => {
      const t = Math.min(1, (now - start) / fadeDuration);
      audio.volume = startVolume * (1 - t);

      if (t < 1) {
        requestAnimationFrame(fade);
      } else {
        audio.volume = 0;
        stop();
      }
    };

    requestAnimationFrame(fade);
  }

  setTimeout(() => {
    for (const { audio } of activeSounds) {
      audio.pause();
      audio.src = "";
    }
    activeSounds.clear();
  }, fadeDuration);
}
const musicList = [
  //Volume 1
  {
    start: 100,
    end: 999,
    src: "./ASSET/Sound/Music/Void_Explorer.ogg",
  },
  {
    start: 100,
    end: 599,
    src: "./ASSET/Sound/Music/Mart.ogg",
  },
  {
    start: 500,
    end: 999,
    src: "./ASSET/Sound/Music/Baby_Face.ogg",
  },
  {
    start: 100,
    end: 999,
    src: "./ASSET/Sound/Music/Seems_you_got_Telefragged.ogg",
  },
  {
    start: 100,
    end: 999,
    src: "./ASSET/Sound/Music/Paradox_Trip.ogg",
  },
  {
    start: 1000,
    end: 2999,
    src: "./ASSET/Sound/Music/Line_of_Fire.ogg",
  },
  {
    start: 2000,
    end: 3099,
    src: "./ASSET/Sound/Music/Conviction_(feat._SPIRIT_GARDEN_).ogg",
  },
  {
    start: 1000,
    end: 1999,
    src: "./ASSET/Sound/Music/Congratulations,_you_beat_the_Tutorial.ogg",
  },
  {
    start: 1000,
    end: 2999,
    src: "./ASSET/Sound/Music/FearOfShadow.ogg",
  },
  {
    start: 2000,
    end: 3999,
    src: "./ASSET/Sound/Music/AudioDetermination.ogg",
  },
  {
    start: 1000,
    end: 2999,
    src: "./ASSET/Sound/Music/AudioInescapable.ogg",
  },
  {
    start: 3000,
    end: 4099,
    src: "./ASSET/Sound/Music/AudioTHISWORLDWILLCOLLAPSE.ogg",
  },
  //Volume 2
  {
    start: 100,
    end: 599,
    src: "./ASSET/Sound/Music/Kenophobia.mp3",
  },
  {
    start: 500,
    end: 999,
    src: "./ASSET/Sound/Music/Dimension.mp3",
  },
  {
    start: 100,
    end: 999,
    src: "./ASSET/Sound/Music/A-Delightful-New-Death.mp3",
  },
  {
    start: 1000,
    end: 2099,
    src: "./ASSET/Sound/Music/Conga-Line.mp3",
  },
  {
    start: 2000,
    end: 3099,
    src: "./ASSET/Sound/Music/Former-Gardens.mp3",
  },
  {
    start: 2000,
    end: 3099,
    src: "./ASSET/Sound/Music/Death-Defiance.mp3",
  },
  {
    start: 2000,
    end: 3999,
    src: "./ASSET/Sound/Music/Void-Breaker.mp3",
  },
  {
    start: 3000,
    end: 4999,
    src: "./ASSET/Sound/Music/IMPERIAL-ENIGMA.mp3",
  },
  {
    start: 3000,
    end: 4999,
    src: "./ASSET/Sound/Music/Temporal-Tenacity.mp3",
  },
  {
    start: 4000,
    end: 5099,
    src: "./ASSET/Sound/Music/DECAY-TRUE.mp3",
  },
  {
    start: 1500,
    end: 2999,
    src: "./ASSET/Sound/Music/Find-your-Flame.mp3",
  },
  //Volume 3
  {
    start: 100,
    end: 999,
    src: "./ASSET/Sound/Music/Checkmate.mp3",
  },
  {
    start: 100,
    end: 999,
    src: "./ASSET/Sound/Music/Domasp's_Gift.mp3",
  },
  {
    start: 100,
    end: 1999,
    src: "./ASSET/Sound/Music/Self_Destruct.mp3",
  },
  {
    start: 100,
    end: 999,
    src: "./ASSET/Sound/Music/Inter-Continental_Ballistic_Missile.mp3",
  },
  {
    start: 1000,
    end: 1999,
    src: "./ASSET/Sound/Music/Disruption_and_Dissonance.mp3",
  },
  {
    start: 1000,
    end: 2999,
    src: "./ASSET/Sound/Music/Vein_Blood.mp3",
  },
  {
    start: 1000,
    end: 2999,
    src: "./ASSET/Sound/Music/Monolith.mp3",
  },
  {
    start: 3000,
    end: 4099,
    src: "./ASSET/Sound/Music/Cognition.mp3",
  },
  {
    start: 3000,
    end: 4099,
    src: "./ASSET/Sound/Music/Won-t-you-hear-my-Symphony.mp3",
  },
  {
    start: 3000,
    end: 4099,
    src: "./ASSET/Sound/Music/Aerodynamics.mp3",
  },
  {
    start: 5000,
    end: 10000,
    src: "./ASSET/Sound/Music/Insurmountable_Abyss.mp3",
  },
  {
    start: 3000,
    end: 4099,
    src: "./ASSET/Sound/Music/It_Doesn't_End_Here.mp3",
  },
  {
    start: 10000,
    end: 0,
    src: "./ASSET/Sound/Music/AudioTHISWORLDWILLCOLLAPSE.ogg",
  },
];
let lobbyMusic = null;
let celestialMusic = null;
let forceCelestialMusic = false;
let startCelestialMusic = false;
let stopMusic = null;
let lastMusicSrc = null;
let currentMusic = null;
function playNextMusic() {
  const candidates = musicList.filter((m) => {
    if (collectedCount < m.start) return false;
    if (m.end !== 0 && collectedCount > m.end) return false;
    if (m.src === lastMusicSrc) return false; // prevent repeat
    return true;
  });

  // fallback: if only one valid song exists, allow repeat
  const pool = candidates.length
    ? candidates
    : musicList.filter((m) => {
        if (collectedCount < m.start) return false;
        if (m.end !== 0 && collectedCount > m.end) return false;
        return true;
      });

  if (pool.length === 0) return;

  if (stopMusic) {
    stopMusic();
    stopMusic = null;
  }

  const pick = pool[Math.floor(Math.random() * pool.length) | 0];
  lastMusicSrc = pick.src;
  currentMusic = pick;

  if (!forceCelestialMusic) {
    stopMusic = playSound(
      pick.src,
      1,
      { start: 0, end: 1 },
      true,
      () => {
        playNextMusic();
      },
      false,
    );
  }
}

/* ===== ESP ===== */
const espQueue = [];
export function ESP(x, y, size, text = "") {
  espQueue.push({ x, y, size, text });
}
export function drawESP(ctx) {
  ctx.save();

  ctx.strokeStyle = "#00ff00";
  ctx.fillStyle = "#00ff00";
  ctx.lineWidth = 2;
  ctx.font = "14px Arial";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  for (const e of espQueue) {
    ctx.strokeRect(
      Math.round(e.x - e.size / 2),
      Math.round(e.y - e.size / 2),
      Math.round(e.size),
      Math.round(e.size),
    );

    if (e.text) {
      ctx.textBaseline = "bottom";
      ctx.fillText(
        e.text,
        Math.round(e.x - e.size / 2 + 4),
        Math.round(e.y + e.size / 2 - 2),
      );
    }
  }

  ctx.restore();

  espQueue.length = 0;
}

/* ===== HELPERS ===== */
export function setSlowness(v) {
  slowness = v;
  if (!v) {
    heavyCorrupt = false;
    slownessTime = 0;
  }
}
export function applyLightFlesh() {
  if (!slowness || heavyCorrupt) {
    playSound("./ASSET/Sound/Enemies/Flesh/Flesh_Effect_Apply.ogg");
  }
  slowness = true;
  heavyCorrupt = false;
  slownessCooldown = false;
  slownessTime = 0;
}
function updateCorruptionState() {
  heavyCorruptContact = false;
  for (const f of [...fleshContactPositions]) {
    if (f.until <= performance.now()) {
      fleshContactPositions.delete(f);
      continue;
    }
    const dx = mouse.x - f.x;
    const dy = mouse.y - f.y;
    if (dx * dx + dy * dy <= f.radius * f.radius) {
      heavyCorruptContact = true;
      break;
    }
  }
  if (heavyCorruptContact) {
    if (!slowness || !heavyCorrupt) {
      playSound("./ASSET/Sound/Enemies/Flesh/Heavy_fleshed.ogg");
    }
    slowness = true;
    heavyCorrupt = true;
    slownessCooldown = false;
    slownessTime = 0;
    return;
  }
  if (cursorOnCorruptedTile && !slowness && !slownessCooldown) {
    if (hardMode) {
      if (!slowness || !heavyCorrupt) {
        playSound("./ASSET/Sound/Enemies/Flesh/Heavy_fleshed.ogg");
      }
      slowness = true;
      heavyCorrupt = true;
      slownessCooldown = false;
      slownessTime = 0;
      return;
    } else {
      slowness = true;
      slownessTime = 0;
      playSound("./ASSET/Sound/Enemies/Flesh/Flesh_Effect_Apply.ogg");
    }
  }
  if (!slowness) return;
  slownessTime++;
  if (slownessTime < 150) return;
  slowness = false;
  heavyCorrupt = false;
  slownessTime = 0;
  playSound("./ASSET/Sound/Enemies/Flesh/Flesh_Effect_End.ogg");
  slownessCooldown = true;
  setTimeout(() => {
    slownessCooldown = false;
  }, 2000);
}
export function getCameraPos() {
  return { x: -camX, y: -camY };
}
export function moveCamera(x, y, instant = false) {
  if (disableCollect || disableKnockback || spectateMode) return;
  if (instant) {
    camX += x;
    camY += y;
  } else {
    camVX += x;
    camVY += y;
  }
}
export function isCursorOnFloor(custom) {
  if (jumppadActive) return true;
  for (const py of pylonLocations) {
    if (
      mouse.x >= py[0] - (27 * TILE) / 2 &&
      mouse.x < py[0] + (27 * TILE) / 2 &&
      mouse.y >= py[1] - (27 * TILE) / 2 &&
      mouse.y < py[1] + (27 * TILE) / 2
    ) {
      return true;
    }
  }
  if (onCelestialIntro) return true;
  for (const t of floorTiles) {
    if (custom) {
      if (
        custom.x >= t.x &&
        custom.x < t.x + TILE &&
        custom.y >= t.y &&
        custom.y < t.y + TILE
      ) {
        return true;
      }
    } else {
      if (
        mouse.x >= t.x &&
        mouse.x < t.x + TILE &&
        mouse.y >= t.y &&
        mouse.y < t.y + TILE
      ) {
        if (
          t.wall[0] ||
          (t.deco[0] && t.deco[1] && t.deco[3] >= 0.4 && t.deco[3] <= 0.6)
        )
          if (t.wall[1] == 6 || t.wall[1] == 66 || t.wall[1] == 56) {
            wallScale = 0.5;
          } else if (t.wall[1] == 36) {
            wallScale = 0.01;
          } else if (t.wall[1] == 76) {
            wallScale = Math.min(wallScale, 0.75);
          }
        if (t.highrise[0] && t.highrise[1] == 38) {
          scorched = true;
          scorchedTime++;
          if (scorchedTime >= 30) {
            death("Hazards");
          }
          playSound("./ASSET/Sound/Global/ScorchedEarth_Hit.ogg");
          scorchedSound = playSound("./ASSET/Sound/Global/ScorchedEarth_StatusEffect.ogg");
          clearTimeout(scorchedTimeout);
          scorchedTimeout = setTimeout(() => {
            scorched = false;
            scorchedTime = 0;
            scorchedTimeout = null;
            scorchedSound();
            scorchedSound = null;
          }, 10000);
        }
        if (t.ice) {
          lastTouchedIce = performance.now();
          iceEffect = true;
        }
        return true;
      }
    }
  }
  return false;
}
export function jumppadHit(v) {
  if (v == "get") {
    return jumppadActive;
  } else if (v == "set") {
    jumppadActive = true;
    setTimeout(() => {
      jumppadActive = false;
    }, 200);
  }
}

function registerEntitySpawn(name, imageSrc, temp = false) {
  const map = temp ? tempEntityCounts : entityCounts;

  let data = map.get(name);
  if (imageSrc) {
    if (!data) {
      data = {
        count: 0,
        img: imageSrc,
        desc:
          ENTITY_POOL.find((e) => e.name === name)?.desc ??
          DELUSIONS.find((e) => e.name === name)?.desc ??
          "",
      };
      map.set(name, data);
    }

    if (!DELUSIONS.find((e) => e.name === name)) data.count++;
  }

  let total = 0;
  for (const d of entityCounts.values()) {
    total += d.count;
  }

  let tempTotal = 0;
  for (const d of tempEntityCounts.values()) {
    tempTotal += d.count;
  }

  const el = document.getElementById("entity-panel-count");

  el.textContent =
    tempTotal > 0
      ? `EntityCount: ${total} (+${tempTotal})`
      : `EntityCount: ${total}`;

  if (total >= 100) {
    el.textContent = "EntityCount: 100+";
  }

  renderPanel();
}

function renderPanel() {
  content.innerHTML = "";

  const sorted = [...entityCounts.entries()].sort((a, b) => {
    if (DELUSIONS.find((e) => e.name === a[0])) return 1;
    if (DELUSIONS.find((e) => e.name === b[0])) return -1;
    const curseA = ENTITY_POOL.find((e) => e.name === a[0])?.curseType ?? false;
    const curseB = ENTITY_POOL.find((e) => e.name === b[0])?.curseType ?? false;
    if (curseA === curseB) return 0;
    return curseA ? 1 : -1;
  });
  for (const [name, data] of sorted) {
    const slot = document.createElement("div");
    slot.className = "entity-slot";

    const img = document.createElement("img");
    img.src = data.img;
    img.alt = name;
    img.title = `${name}${data.desc ? `⠀|⠀${data.desc}` : ""}`;
    if (name == "Hope") img.style.opacity = hopeUsed[1] ? "0.5" : "1";

    slot.appendChild(img);

    if (data.count >= 2) {
      const badge = document.createElement("div");
      badge.className = "entity-count";
      badge.textContent = data.count;
      slot.appendChild(badge);
    }

    content.appendChild(slot);
  }
  for (const [name, data] of tempEntityCounts) {
    const slot = document.createElement("div");
    slot.className = "entity-slot";

    const img = document.createElement("img");
    img.src = data.img;
    img.alt = name;
    img.style.opacity = 0.6;

    slot.appendChild(img);

    if (data.count >= 2) {
      const badge = document.createElement("div");
      badge.className = "entity-count";
      badge.textContent = data.count;
      slot.appendChild(badge);
    }

    content.appendChild(slot);
  }
}

function trackHighestEntity(unregister, startValue, name) {
  if (typeof unregister !== "function") return;

  highestEntitySpawned.push({ unregister, start: startValue, name });
  highestEntitySpawned.sort((a, b) => b.start - a.start);

  if (highestEntitySpawned.length > 3) {
    highestEntitySpawned.length = 3;
  }
}

function removeTrackedDelusionEnemies(enemies, delusionName) {
  for (const enemy of enemies) {
    if (typeof enemy?.unregister !== "function") continue;
    enemy.unregister();
    highestEntitySpawned = highestEntitySpawned.filter(
      (tracked) => tracked.unregister !== enemy.unregister,
    );
    spawnedUnstackables.delete(enemy.name);
    spawnedCurses.delete(enemy.name);
    const data = entityCounts.get(enemy.name);
    if (!data) continue;
    data.count--;
    if (data.count <= 0) entityCounts.delete(enemy.name);
  }

  let total = 0;
  for (const data of entityCounts.values()) total += data.count;
  let tempTotal = 0;
  for (const data of tempEntityCounts.values()) tempTotal += data.count;

  const el = document.getElementById("entity-panel-count");
  el.textContent =
    tempTotal > 0
      ? `EntityCount: ${total} (+${tempTotal})`
      : `EntityCount: ${total}`;
  if (total >= 100) el.textContent = "EntityCount: 100+";
  const delusionData = entityCounts.get(delusionName);
  if (delusionData) {
    delusionData.count--;
    if (delusionData.count <= 0) entityCounts.delete(delusionName);
  }
  renderPanel();
}

function rotateMatrix90(m) {
  const h = m.length;
  const w = m[0].length;
  const r = Array.from({ length: w }, () => Array(h).fill(0));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) r[x][h - 1 - y] = m[y][x];
  return r;
}

function patternCenter(sx, sy) {
  return {
    x: (sx * SUPER_TILE + SUPER_TILE / 2) * TILE,
    y: (sy * SUPER_TILE + SUPER_TILE / 2) * TILE,
  };
}

function pickPatternsBySize(patterns) {
  return patterns
    .map((p) => {
      const area = p.length * p[0].length;
      const weight = 1 / area;

      // Generate weighted random key
      // Higher weight => higher chance of larger key
      const key = Math.pow(Math.random(), 1 / weight);

      return { p, key };
    })
    .sort((a, b) => b.key - a.key)
    .map((obj) => obj.p);
}

function countPatterns(length) {
  let count = 0;
  for (const p of patternsState.values()) {
    if (p.pw === length && p.ph === length) count++;
  }
  return count;
}

function findReplacementSlot(mouseWorld) {
  const r2 = (DESPAWN_RADIUS * 1.2) ** 2;
  for (const p of patternsState.values()) {
    if (p.collapsing) continue;
    const dx = (p.sx * SUPER_TILE + SUPER_TILE / 2) * TILE - mouseWorld.x;
    const dy = (p.sy * SUPER_TILE + SUPER_TILE / 2) * TILE - mouseWorld.y;

    if (dx * dx + dy * dy > r2) {
      return p;
    }
  }
  return null;
}

function forceSpawn3x3(mouseWorld) {
  ensurePatternCaches();
  if (!base3x3Patterns.length) return;

  const target = findReplacementSlot(mouseWorld);
  if (!target) return;

  destroyPattern(target);

  const shuffled = pickPatternsBySize(base3x3Patterns);
  const chosen = choosePattern(shuffled, target.sx, target.sy, true, false);
  if (chosen) {
    placeSuper(target.sx, target.sy, chosen.pattern);
    markPatternUsed(chosen.base);
  }
}
function forceSpawnHighrise(mouseWorld) {
  ensurePatternCaches();
  if (!baseHighrisePatterns.length) return;

  const target = findReplacementSlot(mouseWorld);
  if (!target) return;

  destroyPattern(target);

  const slots = new Map();
  for (const pattern of patternsState.values()) {
    if (!pattern.isHighrise) continue;

    const adjacentSlots = [
      { sx: pattern.sx - 15, sy: pattern.sy },
      { sx: pattern.sx + pattern.pw, sy: pattern.sy },
      { sx: pattern.sx, sy: pattern.sy - 15 },
      { sx: pattern.sx, sy: pattern.sy + pattern.ph },
    ];
    for (const slot of adjacentSlots) {
      if (slot.sx < 0 || slot.sy < 0) continue;
      slots.set(`${slot.sx},${slot.sy}`, slot);
    }
  }

  const adjacentSlots = [...slots.values()].sort(
    (a, b) =>
      Math.hypot(a.sx - target.sx, a.sy - target.sy) -
      Math.hypot(b.sx - target.sx, b.sy - target.sy),
  );
  adjacentSlots.push({ sx: target.sx, sy: target.sy });

  const shuffled = pickPatternsBySize(baseHighrisePatterns);
  for (const slot of adjacentSlots) {
    const chosen = choosePattern(shuffled, slot.sx, slot.sy, true, false);
    if (chosen) {
      placeSuper(slot.sx, slot.sy, chosen.pattern);
      markPatternUsed(chosen.base);
      return;
    }
  }
}

function getAdjacentPatterns(sx, sy, pw = 1, ph = 1) {
  const adjacent = { left: [], right: [], top: [], bottom: [] };
  const collect = (key, x0, y0, x1, y1) => {
    const owners = new Set();
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= SUPER_H) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= SUPER_W) continue;
        const owner = superOwner[y][x];
        if (owner) owners.add(owner);
      }
    }
    adjacent[key] = [...owners];
  };
  collect("left", sx - 1, sy, sx - 1, sy + ph - 1);
  collect("right", sx + pw, sy, sx + pw, sy + ph - 1);
  collect("top", sx, sy - 1, sx + pw - 1, sy - 1);
  collect("bottom", sx, sy + ph, sx + pw - 1, sy + ph);
  return adjacent;
}

function hasNeighbor(sx, sy, pw = 1, ph = 1) {
  const adjacent = getAdjacentPatterns(sx, sy, pw, ph);
  return (
    adjacent.left.length > 0 ||
    adjacent.right.length > 0 ||
    adjacent.top.length > 0 ||
    adjacent.bottom.length > 0
  );
}

function superRangeFromRadius(x, y, r) {
  const minSX = Math.max(0, Math.floor((x - r) / (SUPER_TILE * TILE)));
  const maxSX = Math.min(
    SUPER_W - 1,
    Math.floor((x + r) / (SUPER_TILE * TILE)),
  );
  const minSY = Math.max(0, Math.floor((y - r) / (SUPER_TILE * TILE)));
  const maxSY = Math.min(
    SUPER_H - 1,
    Math.floor((y + r) / (SUPER_TILE * TILE)),
  );
  return { minSX, maxSX, minSY, maxSY };
}

function pickRotatedPattern(index) {
  ensurePatternCaches();
  const variants = ROTATED_PATTERNS[index];
  if (!variants) return null;
  return variants[(Math.random() * 4) | 0];
}
function pickBiasedRotatedPattern(baseIndex, sx, sy, patternsState) {
  ensurePatternCaches();
  const variants = ROTATED_PATTERNS[baseIndex];
  if (!variants) return null;

  let bestScore = 0;
  let bestList = [];

  for (let i = 0; i < 4; i++) {
    const pat = variants[i];
    const h = pat.length;
    const w = pat[0].length;
    const width = w / SUPER_TILE;
    const height = h / SUPER_TILE;
    const adjacent = { left: [], right: [], top: [], bottom: [] };

    const collect = (key, x0, y0, x1, y1) => {
      const owners = new Set();
      for (let y = y0; y <= y1; y++) {
        if (y < 0 || y >= SUPER_H) continue;
        for (let x = x0; x <= x1; x++) {
          if (x < 0 || x >= SUPER_W) continue;
          const owner = superOwner[y][x];
          if (owner) owners.add(owner);
        }
      }
      const matches = [];
      for (const neighbor of owners) {
        const rightEdge = neighbor.sx + neighbor.pw;
        const bottomEdge = neighbor.sy + neighbor.ph;
        const verticalOverlap = neighbor.sy < sy + height && bottomEdge > sy;
        const horizontalOverlap = neighbor.sx < sx + width && rightEdge > sx;
        if (
          (key === "left" && rightEdge === sx && verticalOverlap) ||
          (key === "right" && sx + width === neighbor.sx && verticalOverlap) ||
          (key === "top" && bottomEdge === sy && horizontalOverlap) ||
          (key === "bottom" && sy + height === neighbor.sy && horizontalOverlap)
        ) {
          matches.push(neighbor);
        }
      }
      adjacent[key] = matches;
    };

    collect("left", sx - 1, sy, sx - 1, sy + height - 1);
    collect("right", sx + width, sy, sx + width, sy + height - 1);
    collect("top", sx, sy - 1, sx + width - 1, sy - 1);
    collect("bottom", sx, sy + height, sx + width - 1, sy + height);

    let score = 0;

    for (const neighbor of adjacent.left) {
      const offsetY = (sy - neighbor.sy) * SUPER_TILE;
      const edgeX = neighbor.pattern[0].length - 1;
      for (let y = 0; y < h; y++) {
        if (
          CONNECTOR_TILES.has(neighbor.pattern[offsetY + y]?.[edgeX]) &&
          CONNECTOR_TILES.has(pat[y][0])
        )
          score++;
      }
    }

    for (const neighbor of adjacent.right) {
      const offsetY = (sy - neighbor.sy) * SUPER_TILE;
      for (let y = 0; y < h; y++) {
        if (
          CONNECTOR_TILES.has(neighbor.pattern[offsetY + y]?.[0]) &&
          CONNECTOR_TILES.has(pat[y][w - 1])
        )
          score++;
      }
    }

    for (const neighbor of adjacent.top) {
      const offsetX = (sx - neighbor.sx) * SUPER_TILE;
      const edgeY = neighbor.pattern.length - 1;
      for (let x = 0; x < w; x++) {
        if (
          CONNECTOR_TILES.has(neighbor.pattern[edgeY]?.[offsetX + x]) &&
          CONNECTOR_TILES.has(pat[0][x])
        )
          score++;
      }
    }

    for (const neighbor of adjacent.bottom) {
      const offsetX = (sx - neighbor.sx) * SUPER_TILE;
      for (let x = 0; x < w; x++) {
        if (
          CONNECTOR_TILES.has(neighbor.pattern[0]?.[offsetX + x]) &&
          CONNECTOR_TILES.has(pat[h - 1][x])
        )
          score++;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestList = [i];
    } else if (score === bestScore && score > 0) {
      bestList.push(i);
    }
  }

  const chosen = bestList.length
    ? bestList[(Math.random() * bestList.length) | 0]
    : (Math.random() * 4) | 0;
  return { pattern: variants[chosen], score: bestScore };
}

function countPatternConnections(p) {
  const pat = p.pattern;
  const h = pat.length;
  const w = pat[0].length;
  const adjacent = getAdjacentPatterns(p.sx, p.sy, p.pw, p.ph);
  let score = 0;

  for (const neighbor of adjacent.left) {
    const offsetY = (p.sy - neighbor.sy) * SUPER_TILE;
    const edgeX = neighbor.pattern[0].length - 1;
    for (let y = 0; y < h; y++) {
      if (
        CONNECTOR_TILES.has(neighbor.pattern[offsetY + y]?.[edgeX]) &&
        CONNECTOR_TILES.has(pat[y][0])
      )
        score++;
    }
  }

  for (const neighbor of adjacent.right) {
    const offsetY = (p.sy - neighbor.sy) * SUPER_TILE;
    for (let y = 0; y < h; y++) {
      if (
        CONNECTOR_TILES.has(neighbor.pattern[offsetY + y]?.[0]) &&
        CONNECTOR_TILES.has(pat[y][w - 1])
      )
        score++;
    }
  }

  for (const neighbor of adjacent.top) {
    const offsetX = (p.sx - neighbor.sx) * SUPER_TILE;
    const edgeY = neighbor.pattern.length - 1;
    for (let x = 0; x < w; x++) {
      if (
        CONNECTOR_TILES.has(neighbor.pattern[edgeY]?.[offsetX + x]) &&
        CONNECTOR_TILES.has(pat[0][x])
      )
        score++;
    }
  }

  for (const neighbor of adjacent.bottom) {
    const offsetX = (p.sx - neighbor.sx) * SUPER_TILE;
    for (let x = 0; x < w; x++) {
      if (
        CONNECTOR_TILES.has(neighbor.pattern[0]?.[offsetX + x]) &&
        CONNECTOR_TILES.has(pat[h - 1][x])
      )
        score++;
    }
  }

  return score;
}

function spawnCatalystIntro() {
  setGiftMultiplier(1);
  SHAKE = true;
  changePatterns("final");
  rebuildPatternCaches();

  const base3x3 = base3x3Patterns;
  if (!base3x3.length) return;
  const existing3x3 = [];
  for (const p of patternsState.values()) {
    if (!p.collapsing && p.pw === 9 && p.ph === 9) {
      existing3x3.push(p);
    }
  }
  for (const target of existing3x3) {
    destroyPattern(target);

    const shuffled = pickPatternsBySize(base3x3);
    const chosen = choosePattern(shuffled, target.sx, target.sy, true, false);
    if (chosen) {
      placeSuper(target.sx, target.sy, chosen.pattern);
      markPatternUsed(chosen.base);
    }
  }

  setInterval(() => {
    if (Math.random() < 0.5) {
      spawnCatalystHunger(entityHost, 0.82 + Math.random() * 0.2);
    } else {
      spawnCatalystHand(entityHost);
    }
  }, 15000);
}
export function spawnCelestialIntro() {
  if (!celestialEncountered)
    localStorage.setItem("unlock-msg", "Celestial Mode");
  localStorage.setItem("celestialEncounter", "true");
  stopAllSounds();
  soundStopped = false;
  setGiftMultiplier(1);
  onCelestial = true;
  onCelestialIntro = true;
  disableCollect = true;
  activateShield();
  activateShield();
  startCelestialIntro(entityHost);
  stopAllEntity = true;
  disablespawn = true;
  disableIceTile = true;
  highriseEnabled = false;
  collectedCountBeforeCelestial = collectedCount;
  collectedCount = 5000;
  counterEl.textContent = `Gift(s) Collected: ${collectedCount}`;
  lvlEl.textContent = `Lvl ${Math.floor(latestCollectedCount / 100)}`;
  forceCelestialMusic = true;
  if (stopMusic) {
    stopMusic();
    stopMusic = null;
  }
}
export function spawnCelestialAfterIntro() {
  celestialBG = true;
  startCelestialMusic = true;
  changePatterns("none");
  ROTATED_PATTERNS = PATTERNS.map((base) => {
    const r0 = base;
    const r1 = rotateMatrix90(r0);
    const r2 = rotateMatrix90(r1);
    const r3 = rotateMatrix90(r2);
    return [r0, r1, r2, r3];
  });
  for (const [key, p] of patternsState) {
    destroyPattern(p);
    patternsState.delete(key);
  }
  setTimeout(() => {
    onCelestialIntro = false;
    disableCollect = false;
    if (chaosMode) {
      spawnCatalyst(entityHost);
      spawnCatalystIntro();
      registerEntitySpawn("Catalyst", "./ASSET/Enemies/CatalystIcon.png");
    }
    spawnCelestial(entityHost, casualMode, hardMode, true);
    registerEntitySpawn("Celestial", "./ASSET/Enemies/Celestial.png");
  }, 1000);
}
export function startCelestialPhase4() {
  spawnTruePylons(entityHost);
  stopCollect[0] = true;
  allGold = true;
  giftPositions.forEach((gift) => {
    if (gift.type === "gift") {
      gift.golden = true;
    }
  });
}
export function spawnCelestialEnding() {
  if (disableProgression) return;
  stopCollect[0] = false;
  onCelestial = false;
  disableIceTile = false;
  highriseEnabled = true;
  forceCelestialMusic = false;
  startCelestialMusic = false;
  startCelestialOutro(entityHost);
  toggleImmortality(true);
  canvas.style.cursor = "none";
  entityCanvas.style.cursor = "none";
  entityCanvas2.style.cursor = "none";
  disableCollect = true;
  originalVolume = [musicVolume, sfxVolume];
  changePatterns("normal");
  ROTATED_PATTERNS = PATTERNS.map((base) => {
    const r0 = base;
    const r1 = rotateMatrix90(r0);
    const r2 = rotateMatrix90(r1);
    const r3 = rotateMatrix90(r2);
    return [r0, r1, r2, r3];
  });
  stopAllSounds();
  musicVolume = 0;
  sfxVolume = 0;
  localStorage.setItem("GameBeaten", `${new Date()}`);
  localStorage.setItem("Blossom", "true");
  setStars();
  if (casualMode) {
    localStorage.setItem("win-casual", `${new Date()}`);
  } else if (hardMode) {
    localStorage.removeItem("win-casual");
    localStorage.removeItem("win-normal");
    localStorage.setItem("win-hard", `${new Date()}`);
  } else {
    localStorage.removeItem("win-casual");
    localStorage.setItem("win-normal", `${new Date()}`);
  }
  SHAKE = false;
  sfxVolume = originalVolume[1];
  playSound(`./ASSET/Sound/Enemies/BeaconSpawn.ogg`);
  playSound(`./ASSET/Sound/Enemies/BeaconEnter.ogg`);
  playSound(
    `./ASSET/Sound/Enemies/Celestial/Celestial_Cutscene_Music.ogg`,
    undefined,
    undefined,
    undefined,
    undefined,
    "50",
  );
  sfxVolume = 0;
  setTimeout(() => {
    if (chaosMode) {
      despawnCatalyst = true;
    }
    despawnCelestial = true;
    collectedCount = collectedCountBeforeCelestial;
    latestCollectedCount = collectedCountBeforeCelestial;
    counterEl.textContent = `Gift(s) Collected: ${collectedCount}`;
    lvlEl.textContent = `Lvl ${Math.floor(latestCollectedCount / 100)}`;
    lastEntitySpawnAt = collectedCount;
  }, 2000);
  console.log(onCelestial);
}
export function spawnCelestialAfterEnding() {
  stopAllEntity = false;
  soundStopped = false;
  for (const [key, p] of patternsState) {
    destroyPattern(p);
    patternsState.delete(key);
  }
  celestialBG = false;
  musicVolume = originalVolume[0];
  sfxVolume = originalVolume[1];
  allGold = false;
  disablespawn = false;
  if (accurateCursor) {
    canvas.style.cursor = "none";
    entityCanvas.style.cursor = "none";
    entityCanvas2.style.cursor = "none";
  } else {
    canvas.style.cursor = "auto";
    entityCanvas.style.cursor = "auto";
    entityCanvas2.style.cursor = "auto";
  }
  setTimeout(() => {
    disableCollect = false;
    toggleImmortality(false);
  }, 2000);
}
/* ===== ALTARS ===== */
let lastAltar = null;
function ENTITY_SPAWN(
  temp = false,
  exceptEntity = null,
  chaosIncluded = false,
  higherEnemies = false,
  onSpawn = null,
) {
  const progressionTick = arguments.length === 0;
  let shouldSpawnEntity = !progressionTick;

  if (collectedCount >= 500 && !spawnedMedal && !disablespawn) {
    spawnedMedal = true;
    spawnMedal(entityHost);
  }
  if (collectedCount >= 800) fannyPackUnlocked = true;
  if (collectedCount >= 1500 && !spawnedGardenBiome) {
    spawnedGardenBiome = true;
    changePatterns("garden");
    ROTATED_PATTERNS = PATTERNS.map((base) => {
      const r0 = base;
      const r1 = rotateMatrix90(r0);
      const r2 = rotateMatrix90(r1);
      const r3 = rotateMatrix90(r2);
      return [r0, r1, r2, r3];
    });
  }
  if (collectedCount >= 3500 && !spawnedPylon && !disablespawn) {
    spawnedPylon = true;
    spawnPylons(entityHost);
  }

  while (assuranceActive && collectedCount >= assuranceLastRandomAt + 800) {
    const randomEntity = ENTITY_POOL.filter(
      (entity) => entity.name === "Random" && entity.start <= collectedCount,
    );
    const randomPick = randomEntity[(Math.random() * randomEntity.length) | 0];
    const randUnlocked = chaosMode
      ? ENTITY_POOL.filter((entity) => {
          if (entity.name === "Celestial" || entity.name === "Catalyst")
            return false;
          if (entity.name === "Random" || entity.curseType) return false;
          return true;
        })
      : ENTITY_POOL.filter((entity) => {
          if (entity.chaosOnly || entity.name === "Random") return false;
          if (collectedCount < entity.start) return false;
          if (entity.unstackable && spawnedUnstackables.has(entity.name))
            return false;
          return true;
        });
    if (randomPick && randUnlocked.length > 0) {
      const randomEnemy =
        randUnlocked[(Math.random() * randUnlocked.length) | 0];
      const unregister = randomEnemy.spawn();
      if (typeof unregister === "function") {
        const trackedEnemy = { unregister, name: randomPick.name };
        assuranceEnemy.push(trackedEnemy);
        trackHighestEntity(unregister, randomPick.start, randomPick.name);
      }
      registerEntitySpawn(randomPick.name, randomPick.src);
    }
    assuranceLastRandomAt += 800;
  }

  if (!temp) {
    const spawnIntervalReached =
      (!hardMode &&
        (Math.floor(collectedCount / 200) >
          Math.floor(lastEntitySpawnAt / 200) ||
          (collectedCount >= 100 && lastEntitySpawnAt < 100))) ||
      (hardMode &&
        Math.floor(collectedCount / 100) > Math.floor(lastEntitySpawnAt / 100));

    if (spawnIntervalReached) {
      lastEntitySpawnAt = collectedCount;
      const progressionUnlocked = chaosMode
        ? ENTITY_POOL.filter((e) => {
            if (e.name === "Celestial" || e.name === "Catalyst") return false;
            if (e.curseType && spawnedCurses.has(e.name)) return false;
            return true;
          })
        : ENTITY_POOL.filter((e) => {
            if (e.chaosOnly) return false;
            if (collectedCount < e.start) return false;
            if (e.unstackable && spawnedUnstackables.has(e.name)) return false;
            return true;
          });

      if (collectedCount >= 100 && !spawnedVoid) {
        spawnedVoid = true;
        spawnVoid(entityHost, enableVoid, showFloor);
        if (chaosMode) {
          activateShield();
          setInterval(() => {
            activateShield();
          }, 60000);
        }
        if (celestialMode) {
          if (cheatDetector) disableProgression = true;
          activateShield();
          spawnCelestialIntro();
          isSeamineEnabled = true;
          for (let i = 1; i <= 10; i++) {
            if (i <= 5) {
              jumppadSpawns.push(spawnJumpPad(entityHost));
            } else if (i <= 8) {
              spawnJumpPad(entityHost, true);
            } else {
              spawnTriaOrb(entityHost);
            }
          }
          spawnSeamine(entityHost, casualMode, hardMode);
          spawnSeamine(entityHost, casualMode, hardMode);
          spawnSeamine(entityHost, casualMode, hardMode);
          spawnGrindrail(entityHost);
          spawnGrindrail(entityHost);
          spawnGrindrail(entityHost);
        }
        for (let i = 1; i <= 10; i++) {
          if (i <= 5) {
            jumppadSpawns.push(spawnJumpPad(entityHost));
          } else if (i <= 8) {
            spawnJumpPad(entityHost, true);
          } else {
            spawnTriaOrb(entityHost);
          }
        }
        if (Math.random() < 0.01) spawnGlitch(entityHost);
        if (Math.random() < 0.01) {
          const pool = chaosMode
            ? ENTITY_POOL.filter((e) => e.name !== "Random")
            : ENTITY_POOL.filter((e) => e.name !== "Random" && !e.chaosOnly);
          const pick = pool[(Math.random() * pool.length) | 0];

          let spawned = 0;

          const interval = setInterval(() => {
            if (spawned >= 50) {
              clearInterval(interval);
              return;
            }

            pick.spawn();
            registerEntitySpawn(pick.name, pick.src);
            spawned++;
          }, 200);

          activateShield();
          setInterval(() => {
            activateShield();
          }, 60000);
        }
      }
      if (collectedCount >= 300 && !spawnedAltar[0]) {
        spawnedAltar[0] = true;
        spawnAltarChance(entityHost, hardMode);
        spawnAltarChaos(entityHost, hardMode);
        if (chaosMode) {
          spawnAltarChance(entityHost, hardMode);
          spawnAltarChance(entityHost, hardMode);
          spawnAltarChance(entityHost, hardMode);
          spawnAltarChance(entityHost, hardMode);
        }
      }
      if (collectedCount >= 800 && !spawnedAltar[1]) {
        spawnedAltar[1] = true;
        spawnAltarEcho(entityHost, hardMode);
        spawnAltarPassage(entityHost, hardMode);
        spawnAltarProtection(entityHost, hardMode);
        spawnAltarPurgatory(entityHost, hardMode);
      }
      if (collectedCount >= 1400 && !spawnedAltar[2]) {
        spawnedAltar[2] = true;
        spawnAltarPurification(entityHost, hardMode);
      }

      if (progressionTick) {
        shouldSpawnEntity =
          progressionUnlocked.length > 0 &&
          (!disablespawn ||
            (collectedCount >= 12500 && collectedCount <= 12699)) &&
          (spawnedCatalyst ? collectedCount >= 12500 : true);
      }
    } else if (progressionTick) {
      shouldSpawnEntity = false;
    }
  }

  if (!shouldSpawnEntity) return null;

  let name = null;
  let unlocked =
    chaosMode || chaosIncluded
      ? ENTITY_POOL.filter((e) => {
          if (e.name === "Celestial" || e.name === "Catalyst") return false;
          if (exceptEntity && e.name === exceptEntity) return false;
          if (e.curseType && spawnedCurses.has(e.name)) return false;
          return true;
        })
      : ENTITY_POOL.filter((e) => {
          if (e.chaosOnly) return false;
          if (collectedCount < e.start) return false;
          if (e.unstackable && spawnedUnstackables.has(e.name)) return false;
          if (exceptEntity && e.name === exceptEntity) return false;
          return true;
        });
  if (unlocked.length == 0 || basicEnemiesSpawn > 0) {
    basicEnemiesSpawn = Math.max(0, basicEnemiesSpawn - 1);
    unlocked = ENTITY_POOL.filter((e) => {
      if (e.chaosOnly) return false;
      if (e.start != 0) return false;
      return true;
    });
  }
  if (unlocked.length > 0) {
    let pick;
    if (
      collectedCount >= 10000 &&
      !spawnedCatalyst &&
      (!progressionTick || !disablespawn)
    ) {
      spawnedCatalyst = true;
      spawnCatalystIntro();
      pick = {
        name: "Catalyst",
        spawn: () => spawnCatalyst(entityHost),
        start: 5000,
        src: "./ASSET/Enemies/CatalystIcon.png",
        desc: "למה לבזבז את כל הזמן הזה באור? תהיה איתי בחושך.",
      };
    } else {
      const weighted = [];
      let totalWeight = 0;
      const tiers = higherEnemies
        ? [...new Set(unlocked.map((e) => e.start))].sort((a, b) => a - b)
        : [];
      const tierCount = tiers.length;
      for (const e of unlocked) {
        const baseWeight = pickedOnce.has(e.name) ? 1 : differPickBias;
        if (higherEnemies) {
          const tierRank = tiers.indexOf(e.start);
          const tierWeight = 1 + (tierRank / Math.max(1, tierCount - 1)) * 2;
          const weight = baseWeight * tierWeight;
          weighted.push({ entity: e, weight });
          totalWeight += weight;
        } else {
          for (let i = 0; i < baseWeight; i++) weighted.push(e);
        }
      }
      while (true) {
        if (higherEnemies) {
          let target = Math.random() * totalWeight;
          for (const entry of weighted) {
            target -= entry.weight;
            if (target < 0) {
              pick = entry.entity;
              break;
            }
          }
        } else {
          pick = weighted[(Math.random() * weighted.length) | 0];
        }
        if (lastEntityPicked !== pick.name) {
          if (pick.rare) {
            if (Math.random() >= 0.25) {
              continue;
            }
          }
          lastEntityPicked = pick.name;
          pickedOnce.add(pick.name);
          break;
        }
      }
    }
    if (pick.name === "Random") {
      const randUnlocked = chaosMode
        ? ENTITY_POOL.filter((e) => {
            if (e.name === "Celestial" || e.name === "Catalyst") return false;
            if (e.name === "Random") return false;
            if (e.curseType) return false;
            return true;
          })
        : ENTITY_POOL.filter((e) => {
            if (e.chaosOnly) return false;
            if (e.name === "Random") return false;
            if (collectedCount < e.start) return false;
            if (e.unstackable) return false;
            return true;
          });
      if (randUnlocked.length !== 0) {
        let randPick = randUnlocked[(Math.random() * randUnlocked.length) | 0];
        const unregister = randPick.spawn();
        if (typeof unregister === "function") {
          if (!temp)
            trackHighestEntity(unregister, randPick.start, randPick.name);
          onSpawn?.({ unregister, name: pick.name });
        }
        if (temp && typeof unregister === "function") {
          setTimeout(
            () => {
              unregister();
              spawnedUnstackables.delete(pick.name);
              spawnedCurses.delete(pick.name);

              const data = tempEntityCounts.get(pick.name);
              if (data) {
                data.count--;

                if (data.count <= 0) {
                  tempEntityCounts.delete(pick.name);
                }
              }

              let total = 0;
              for (const d of entityCounts.values()) total += d.count;

              let tempTotal = 0;
              for (const d of tempEntityCounts.values()) tempTotal += d.count;

              const el = document.getElementById("entity-panel-count");

              el.textContent =
                tempTotal > 0
                  ? `EntityCount: ${total} (+${tempTotal})`
                  : `EntityCount: ${total}`;

              if (total >= 100) {
                el.textContent = "EntityCount: 100+";
              }

              renderPanel();
            },
            perseveranceActive ? 90000 : 60000,
          );
        }
      }
    } else if (pick.name === "Catalyst") {
      const unregister = pick.spawn();
      if (typeof unregister === "function") {
        if (!temp) trackHighestEntity(unregister, pick.start, pick.name);
        onSpawn?.({ unregister, name: pick.name });
      }
      if (temp && typeof unregister === "function") {
        setTimeout(
          () => {
            unregister();
            spawnedUnstackables.delete(pick.name);
            spawnedCurses.delete(pick.name);

            const data = tempEntityCounts.get(pick.name);
            if (data) {
              data.count--;

              if (data.count <= 0) {
                tempEntityCounts.delete(pick.name);
              }
            }

            let total = 0;
            for (const d of entityCounts.values()) total += d.count;

            let tempTotal = 0;
            for (const d of tempEntityCounts.values()) tempTotal += d.count;

            const el = document.getElementById("entity-panel-count");

            el.textContent =
              tempTotal > 0
                ? `EntityCount: ${total} (+${tempTotal})`
                : `EntityCount: ${total}`;

            if (total >= 100) {
              el.textContent = "EntityCount: 100+";
            }

            renderPanel();
          },
          perseveranceActive ? 90000 : 60000,
        );
      }
    } else {
      const unregister = pick.spawn();
      if (typeof unregister === "function") {
        if (!temp) trackHighestEntity(unregister, pick.start, pick.name);
        onSpawn?.({ unregister, name: pick.name });
      }
      if (temp && typeof unregister === "function") {
        setTimeout(
          () => {
            unregister();
            spawnedUnstackables.delete(pick.name);
            spawnedCurses.delete(pick.name);

            const data = tempEntityCounts.get(pick.name);
            if (data) {
              data.count--;

              if (data.count <= 0) {
                tempEntityCounts.delete(pick.name);
              }
            }

            let total = 0;
            for (const d of entityCounts.values()) total += d.count;

            let tempTotal = 0;
            for (const d of tempEntityCounts.values()) tempTotal += d.count;

            const el = document.getElementById("entity-panel-count");

            el.textContent =
              tempTotal > 0
                ? `EntityCount: ${total} (+${tempTotal})`
                : `EntityCount: ${total}`;

            if (total >= 100) {
              el.textContent = "EntityCount: 100+";
            }

            renderPanel();
          },
          perseveranceActive ? 90000 : 60000,
        );
      }
    }
    if (pick.src) {
      name = pick.name;
      registerEntitySpawn(pick.name, pick.src, temp);
    }
    if (collectedCount >= 1800 && !highriseEnabled) {
      highriseEnabled = true;
    }
    if (collectedCount >= 800 && !isIceTileEnabled) {
      isIceTileEnabled = true;
      if (!disableIceTile) {
        changePatterns("ice");
        ROTATED_PATTERNS = PATTERNS.map((base) => {
          const r0 = base;
          const r1 = rotateMatrix90(r0);
          const r2 = rotateMatrix90(r1);
          const r3 = rotateMatrix90(r2);
          return [r0, r1, r2, r3];
        });
      }
    }
    if (collectedCount >= 1000 && !isSeamineEnabled && !disablespawn) {
      isSeamineEnabled = true;
      for (let i = 1; i <= 10; i++) {
        if (i <= 5) {
          jumppadSpawns.push(spawnJumpPad(entityHost));
        } else if (i <= 8) {
          spawnJumpPad(entityHost, true);
        } else {
          spawnTriaOrb(entityHost);
        }
      }
      spawnSeamine(entityHost, casualMode, hardMode);
      spawnSeamine(entityHost, casualMode, hardMode);
      spawnSeamine(entityHost, casualMode, hardMode);
      spawnGrindrail(entityHost);
      spawnGrindrail(entityHost);
      spawnGrindrail(entityHost);
    }
    if (collectedCount >= 1500 && !spawnedGardenBiome) {
      spawnedGardenBiome = true;
      changePatterns("garden");
      ROTATED_PATTERNS = PATTERNS.map((base) => {
        const r0 = base;
        const r1 = rotateMatrix90(r0);
        const r2 = rotateMatrix90(r1);
        const r3 = rotateMatrix90(r2);
        return [r0, r1, r2, r3];
      });
    }
    if (collectedCount >= 3500 && !spawnedPylon && !disablespawn) {
      spawnedPylon = true;
      spawnPylons(entityHost);
    }
    if (pick.unstackable) {
      spawnedUnstackables.add(pick.name);
    }
    if (pick.curseType) {
      spawnedCurses.add(pick.name);
    }
  }
  return name;
}
export function activatePurgatory() {
  lastAltar = "Purgatory";
  let spawnCount;
  if (greedActive) {
    spawnCount =
      giftMultiplier < 4.429
        ? 7
        : giftMultiplier < 4.857
          ? 6
          : giftMultiplier < 5.286
            ? 5
            : giftMultiplier < 5.714
              ? 4
              : giftMultiplier < 6.143
                ? 3
                : giftMultiplier < 6.571
                  ? 2
                  : 1;
  } else {
    spawnCount =
      giftMultiplier < 3.4
        ? 5
        : giftMultiplier < 3.8
          ? 4
          : giftMultiplier < 4.2
            ? 3
            : giftMultiplier < 4.6
              ? 2
              : 1;
  }
  giftMultiplier += greedActive ? 3 : 2;
  if (altarWishCount == 0) {
    for (let i = 0; i < spawnCount; i++) {
      ENTITY_SPAWN(true, undefined, undefined, greedActive);
    }
    return false;
  } else {
    altarWishCount--;
    return true;
  }
}
export function activateCurses() {
  lastAltar = "Curses";
  giftMultiplier += 0.5;
  if (altarWishCount == 0) {
    ENTITY_SPAWN(true);
    return false;
  } else {
    altarWishCount--;
    return true;
  }
}
export function activateReroll() {
  if (altarWishCount == 0) {
    basicEnemiesSpawn++;
    return false;
  } else {
    altarWishCount--;
    basicEnemiesSpawn += 3;
    return true;
  }
}
export function activateWishes() {
  if (firstWish) {
    altarWishCount += 3;
    firstWish = false;
  } else {
    altarWishCount++;
  }
}
export function activateChaos() {
  if (!chaosEncountered) localStorage.setItem("unlock-msg", "Chaos Mode");
  localStorage.setItem("chaosEncounter", "true");
  if (altarWishCount == 0) {
    giftMultiplier += 1;
    ENTITY_SPAWN(undefined, undefined, true);
    return false;
  } else {
    altarWishCount--;
    boostWishCount++;
    return true;
  }
}
export function activateChance(mode = "normal", outcome = null) {
  lastAltar = "Chance";
  let chance;
  let resultDet;
  if (!outcome) outcome = Math.random() < 0.5 ? "positive" : "negative";
  if (outcome == "positive") {
    if (mode == "tweak" || casualMode) {
      chance = 1 + Math.floor(Math.random() * 3);
    } else {
      chance = 0 + Math.floor(Math.random() * 4);
    }
  } else if (outcome == "negative") {
    chance = 4 + Math.floor(Math.random() * 9);
  }
  if (outcome == "negative" && altarWishCount > 0) {
    chance = 100;
  }
  switch (chance) {
    case 0:
      // No Tripmines For 1 Minute
      disableTripmine = true;
      giftPositions.forEach((gift) => {
        if (gift.type === "tripmine") {
          gift.type = "gift";
        }
      });
      setTimeout(() => {
        disableTripmine = false;
      }, 60000);
      break;
    case 1:
      // +0.5x / +0.75x Gift Multiplier Increase
      let plus;
      if (Math.random() < 0.5) {
        plus = mode == "high" ? 0.75 : mode == "tweak" ? 0.25 : 0.5;
      } else {
        plus = mode == "high" ? 1.25 : mode == "tweak" ? 0.5 : 0.75;
      }
      giftMultiplier += plus;
      resultDet = `${plus}`;
      break;
    case 2:
      // Flesh BEGONE
      fleshPositions.clear();
      fleshContactPositions.clear();
      slowness = false;
      heavyCorrupt = false;
      slownessTime = 0;
      slownessCooldown = false;
      if (fleshSpawns.length != 0) {
        const removeCount = mode == "high" ? 2 : 1;
        const indices = [...Array(fleshSpawns.length).keys()];
        for (let i = indices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        const removed = [];
        indices
          .slice(0, removeCount)
          .sort((a, b) => b - a)
          .forEach((index) => {
            fleshSpawns[index]();
            fleshSpawns.splice(index, 1);
            removed.push(index);
          });
        setTimeout(() => {
          for (const index of removed) {
            fleshSpawns.push(spawnFlesh(entityHost, hardMode));
          }
        }, 60000);
      }
      break;
    case 3:
      // Extra Shield
      activateShield();
      break;
    case 4:
      // Martpocalypse
      for (let i = 0; i < 6; i++) {
        const unregister = spawnMart(
          entityHost,
          hardMode,
          mode == "high" ? 2 : 1,
        );
        setTimeout(
          () => {
            unregister();
          },
          perseveranceActive ? 90000 : 60000,
        );
      }
      break;
    case 5:
      // 2 Random Enemies
      for (let i = 0; i < (mode == "high" ? 4 : 2); i++) ENTITY_SPAWN(true);
      break;
    case 6:
      // Mart and Springer
      fasterMart[0]++;
      fasterSpringer[0]++;
      break;
    case 7:
      // It's Here
      for (let i = 0; i < (mode == "high" ? 3 : 1); i++) {
        const unregister = spawnSpringer(entityHost, hardMode, 3);
        setTimeout(
          () => {
            unregister();
          },
          perseveranceActive ? 90000 : 60000,
        );
      }
      break;
    case 8:
      // 40-60% Less Jump Pads
      const percentJ = mode == "high" ? 1 : 0.4 + Math.random() * 0.2;
      resultDet = `${Math.round(percentJ * 100)}`;
      if (jumppadSpawns.length != 0) {
        const removeCount = Math.max(
          1,
          Math.floor(jumppadSpawns.length * percentJ),
        );
        const indices = [...Array(jumppadSpawns.length).keys()];
        for (let i = indices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        const removed = [];
        indices
          .slice(0, removeCount)
          .sort((a, b) => b - a)
          .forEach((index) => {
            jumppadSpawns[index]();
            jumppadSpawns.splice(index, 1);
            removed.push(index);
          });
        setTimeout(() => {
          for (const index of removed) {
            jumppadSpawns.push(spawnJumpPad(entityHost));
          }
        }, 60000);
      }
      break;
    case 9:
      // 40-60% More Seamines
      const percentS = (mode == "high" ? 1 : 0.4) + Math.random() * 0.2;
      resultDet = `${Math.round(percentS * 100)}`;
      for (let i = 0; i < Math.round(percentS * 3); i++) {
        const unregister = spawnSeamine(entityHost, casualMode, hardMode);
        setTimeout(
          () => {
            unregister();
          },
          perseveranceActive ? 90000 : 60000,
        );
      }
      break;
    case 10:
      // Oops, all Flesh!
      fleshPositions.add({
        x: 0,
        y: 0,
        until: performance.now() + 25000,
        oopsAllFlesh: true,
      });
      for (let i = 0; i < (mode == "high" ? 3 : 1); i++) {
        const unregister = spawnFlesh(entityHost, hardMode);
        setTimeout(
          () => {
            unregister();
          },
          perseveranceActive ? 90000 : 60000,
        );
      }
      break;
    case 11:
      // -0.25x Gift Multiplier
      let minus = mode == "high" ? 0.5 : 0.25;
      giftMultiplier -= minus;
      break;
    case 12:
      // Oh The Symphony (1 instrument)
      instrumentToSpawn[0] += mode == "high" ? 2 : 1;
      break;
    case 100:
      // No Downsides
      altarWishCount--;
      break;
  }
  return [chance, resultDet];
}
export function activateProtection(echo = false) {
  if (echo) {
    activateShield();
    return;
  }
  lastAltar = "Protection";
  if (
    shieldActive[0] === false ||
    shieldActive[1] === false ||
    shieldActive[2] === false ||
    shieldActive[3] === false ||
    shieldActive[4] === false
  ) {
    if (altarWishCount == 0 && collectedCount >= 1000) {
      collectedCount -= 1000;
      if (latestCollectedCount >= 10000 && latestCollectedCount <= 12500) {
        counterEl.textContent = `Gift(s) Collected: ${-12500 + Math.floor(Math.random() * 25000)}`;
        lvlEl.textContent = `lvl 100`;
      } else {
        counterEl.textContent = `Gift(s) Collected: ${collectedCount}`;
        lvlEl.textContent = `Lvl ${Math.floor(latestCollectedCount / 100)}`;
      }
      activateShield();
      return [true, false];
    } else if (altarWishCount > 0) {
      altarWishCount--;
      activateShield();
      return [true, true];
    }
  }
  return [false, false];
}
export function activatePassage(echo = false) {
  if (echo) {
    if (!disableCollect || !spectateMode)
      collectedCount += 100 + Math.floor(Math.random() * 5) * 100;
    if (latestCollectedCount >= 10000 && latestCollectedCount <= 12500) {
      counterEl.textContent = `Gift(s) Collected: ${-12500 + Math.floor(Math.random() * 25000)}`;
      lvlEl.textContent = `lvl 100`;
    } else {
      counterEl.textContent = `Gift(s) Collected: ${collectedCount}`;
      lvlEl.textContent = `Lvl ${Math.floor(latestCollectedCount / 100)}`;
    }
    ENTITY_SPAWN();
    return;
  }
  lastAltar = "Passage";
  passageGoldPattern += 20;
  changePatterns("passage");
  ROTATED_PATTERNS = PATTERNS.map((base) => {
    const r0 = base;
    const r1 = rotateMatrix90(r0);
    const r2 = rotateMatrix90(r1);
    const r3 = rotateMatrix90(r2);
    return [r0, r1, r2, r3];
  });
}
export function activateEcho() {
  const beforeLastAltar = lastAltar ?? "Echo";

  switch (beforeLastAltar) {
    case "Protection":
      activateProtection(true);
      break;
    case "Chance":
      activateChance();
      break;
    case "Passage":
      activatePassage(true);
      break;
    case "Purgatory":
      activatePurgatory();
      break;
    case "Curses":
      activateCurses();
      break;
    case "Echo":
      break;
  }

  lastAltar = "Echo";

  return `Altar of ${beforeLastAltar}`;
}
export function activateDuality() {
  const active = DELUSIONS.filter((delusion) =>
    entityCounts.has(delusion.name),
  );
  const removable = active.filter(
    (delusion) => typeof delusion.remove === "function" && !delusion.noWish,
  );
  if (altarWishCount > 0 && removable.length > 0) {
    const available = DELUSIONS.filter(
      (delusion) =>
        !entityCounts.has(delusion.name) &&
        typeof delusion.activate === "function",
    );
    if (available.length === 0) return null;

    const removedDelusion = removable[(Math.random() * removable.length) | 0];
    const replacement = available[(Math.random() * available.length) | 0];
    removedDelusion.remove();
    entityCounts.delete(removedDelusion.name);
    altarWishCount--;
    replacement.activate();
    renderPanel();
    return [removedDelusion.name, replacement.name, true];
  }

  if (active.length >= 3) return null;
  const available = DELUSIONS.filter(
    (delusion) =>
      !entityCounts.has(delusion.name) &&
      typeof delusion.activate === "function",
  );
  if (available.length === 0) return null;

  const delusion = available[(Math.random() * available.length) | 0];
  delusion.activate();
  return [null, delusion.name, false];
}
export function activatePerfection() {
  if (altarWishCount == 0) {
    if (!disableCollect || !spectateMode) collectedCount += 1000;
    if (latestCollectedCount >= 10000 && latestCollectedCount <= 12500) {
      counterEl.textContent = `Gift(s) Collected: ${-12500 + Math.floor(Math.random() * 25000)}`;
      lvlEl.textContent = `lvl 100`;
    } else {
      counterEl.textContent = `Gift(s) Collected: ${collectedCount}`;
      lvlEl.textContent = `Lvl ${Math.floor(latestCollectedCount / 100)}`;
    }
    ENTITY_SPAWN();
    ENTITY_SPAWN(true);
    ENTITY_SPAWN(true);
    ENTITY_SPAWN(true);
    return false;
  } else {
    altarWishCount--;
    boostWishCount++;
    return true;
  }
}
export function activatePurification() {
  if (highestEntitySpawned.length === 0) return false;
  const index = (Math.random() * highestEntitySpawned.length) | 0;
  const chosen = highestEntitySpawned[index];
  const replacedEntity = chosen.name;

  chosen.unregister();
  spawnedUnstackables.delete(chosen.name);
  spawnedCurses.delete(chosen.name);

  highestEntitySpawned.splice(index, 1);

  const data = entityCounts.get(chosen.name);
  if (data) {
    data.count--;

    if (data.count <= 0) {
      entityCounts.delete(chosen.name);
    }
  }

  let total = 0;
  for (const d of entityCounts.values()) {
    total += d.count;
  }

  let tempTotal = 0;
  for (const d of tempEntityCounts.values()) {
    tempTotal += d.count;
  }

  const el = document.getElementById("entity-panel-count");

  el.textContent =
    tempTotal > 0
      ? `EntityCount: ${total} (+${tempTotal})`
      : `EntityCount: ${total}`;

  if (total >= 100) {
    el.textContent = "EntityCount: 100+";
  }

  renderPanel();
  let newEntity;
  let wished = false;
  if (altarWishCount == 0) {
    newEntity = ENTITY_SPAWN(false, chosen.name);
    collectedCount -= chosen.start / 2;
    if (latestCollectedCount >= 10000 && latestCollectedCount <= 12500) {
      counterEl.textContent = `Gift(s) Collected: ${-12500 + Math.floor(Math.random() * 25000)}`;
      lvlEl.textContent = `lvl 100`;
    } else {
      counterEl.textContent = `Gift(s) Collected: ${collectedCount}`;
      lvlEl.textContent = `Lvl ${Math.floor(latestCollectedCount / 100)}`;
    }
  } else {
    altarWishCount--;
    wished = true;
  }
  return [replacedEntity, newEntity, chosen.start / 2, wished];
}

/* ===== PRECOMPUTE ROTATED PATTERNS ===== */
let ROTATED_PATTERNS = [];
let patternIndex = new Map();
let base3x3Patterns = [];
let baseHighrisePatterns = [];
let lastPatternSource = null;
const CONNECTOR_TILES = new Set([8, 9, 29, 39, 58, 59, 78, 79]);

function rebuildPatternCaches() {
  ROTATED_PATTERNS = PATTERNS.map((base) => {
    const r0 = base;
    const r1 = rotateMatrix90(r0);
    const r2 = rotateMatrix90(r1);
    const r3 = rotateMatrix90(r2);
    return [r0, r1, r2, r3];
  });
  patternIndex = new Map(PATTERNS.map((p, i) => [p, i]));
  base3x3Patterns = PATTERNS.filter(
    (p) => p.length / SUPER_TILE === 9 && p[0].length / SUPER_TILE === 9,
  );
  baseHighrisePatterns = PATTERNS.filter(
    (p) => p.length / SUPER_TILE === 15 && p[0].length / SUPER_TILE === 15,
  );
  lastPatternSource = PATTERNS;
}
function ensurePatternCaches() {
  if (lastPatternSource !== PATTERNS) rebuildPatternCaches();
}
ensurePatternCaches();

const recentBases = [];
const recentBaseSet = new Set();
const RECENT_BASE_LIMIT = 12;

function markPatternUsed(base) {
  if (recentBaseSet.has(base)) return;
  recentBases.push(base);
  recentBaseSet.add(base);
  if (recentBases.length > RECENT_BASE_LIMIT) {
    recentBaseSet.delete(recentBases.shift());
  }
}

function buildSelectionPool(shuffled) {
  const pool = [];
  const poolSize = Math.min(shuffled.length, 96);
  for (let i = 0; i < poolSize; i++) {
    const r = Math.random();
    let lo = 0;
    let hi = shuffled.length;
    if (r < 0.7) {
      hi = Math.min(24, shuffled.length);
    } else if (r < 0.9) {
      lo = Math.min(24, shuffled.length);
      hi = Math.min(72, shuffled.length);
    } else {
      lo = Math.min(72, shuffled.length);
      hi = Math.min(200, shuffled.length);
    }
    if (hi <= lo) {
      lo = 0;
      hi = shuffled.length;
    }
    pool.push(shuffled[lo + ((Math.random() * (hi - lo)) | 0)]);
  }
  return pool;
}

function choosePattern(
  pool,
  sx,
  sy,
  skipRecent = true,
  requireConnection = true,
) {
  const start = (Math.random() * pool.length) | 0;
  const limit = Math.min(pool.length, 24);
  for (let pass = skipRecent ? 0 : 1; pass < 2; pass++) {
    for (let i = 0; i < limit; i++) {
      const base = pool[(start + i) % pool.length];
      if (pass === 0 && recentBaseSet.has(base)) continue;
      const baseIndex = patternIndex.get(base);
      if (baseIndex === undefined) continue;
      const picked = pickBiasedRotatedPattern(baseIndex, sx, sy, patternsState);
      if (!picked) continue;
      if (requireConnection && picked.score < 1) continue;
      const pat = picked.pattern;
      if (pat.length % SUPER_TILE !== 0 || pat[0].length % SUPER_TILE !== 0)
        continue;
      if (canPlaceSuper(sx, sy, pat)) return { base, pattern: pat };
    }
  }
  const base = pool[start];
  const baseIndex = patternIndex.get(base);
  if (baseIndex !== undefined) {
    const picked = pickBiasedRotatedPattern(baseIndex, sx, sy, patternsState);
    const pat = picked ? picked.pattern : pickRotatedPattern(baseIndex);
    if (pat && canPlaceSuper(sx, sy, pat)) return { base, pattern: pat };
  }
  return null;
}

/* ===== PATTERN PLACEMENT ===== */
function canPlaceSuper(sx, sy, pattern) {
  const ph = pattern.length / SUPER_TILE;
  const pw = pattern[0].length / SUPER_TILE;

  if (sx + pw > SUPER_W || sy + ph > SUPER_H) return false;

  for (let y = 0; y < ph; y++)
    for (let x = 0; x < pw; x++)
      if (superOccupied[sy + y][sx + x]) return false;

  if (sx > 0 && sy > 0 && sx + pw < SUPER_W && sy + ph < SUPER_H) return true;

  // --- NEW EDGE SAFETY CHECK ---
  for (let ty = 0; ty < pattern.length; ty++) {
    for (let tx = 0; tx < pattern[ty].length; tx++) {
      const value = pattern[ty][tx];
      if (value === 0) continue;

      const worldX = sx * SUPER_TILE + tx;
      const worldY = sy * SUPER_TILE + ty;

      const isEdge =
        worldX === 0 ||
        worldY === 0 ||
        worldX === SUPER_W * SUPER_TILE - 1 ||
        worldY === SUPER_H * SUPER_TILE - 1;

      if (isEdge) return false;
    }
  }

  return true;
}

function placeSuper(sx, sy, pattern, fannyPackEligible = false) {
  const isFannyPackPattern =
    fannyPackEligible &&
    ((fannyPackUnlocked && Math.random() < (corrosionActive ? 0.05 : 0.025)) ||
      fannyPackBuff);
  const ph = pattern.length;
  const pw = pattern[0].length;
  let isHighrise = false;
  let hasConnectors = false;
  let isPassage = false;
  for (const row of pattern) {
    for (const tile of row) {
      if (tile >= 32 && tile <= 42) isHighrise = true;
      if (CONNECTOR_TILES.has(tile)) hasConnectors = true;
      if (tile >= 51 && tile <= 59) isPassage = true;
    }
  }
  const ownedTiles = [];
  const ownedGifts = [];

  let gifts = 0;

  // mark super-tile occupancy
  for (let y = 0; y < ph / SUPER_TILE; y++)
    for (let x = 0; x < pw / SUPER_TILE; x++)
      superOccupied[sy + y][sx + x] = true;

  // stamp tiles (use TILE for positions so rendering grid lines up)
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const wx = (sx * SUPER_TILE + x) * TILE;
      const wy = (sy * SUPER_TILE + y) * TILE;

      if (
        pattern[y][x] === 1 ||
        pattern[y][x] === 2 ||
        pattern[y][x] === 4 ||
        pattern[y][x] === 5 ||
        pattern[y][x] === 6 ||
        pattern[y][x] === 8 ||
        pattern[y][x] === 9 ||
        pattern[y][x] === 10 ||
        pattern[y][x] === 11 ||
        pattern[y][x] === 12 ||
        pattern[y][x] === 13 ||
        pattern[y][x] === 14 ||
        pattern[y][x] === 15 ||
        pattern[y][x] === 16 ||
        pattern[y][x] === 21 ||
        pattern[y][x] === 22 ||
        pattern[y][x] === 25 ||
        pattern[y][x] === 29 ||
        pattern[y][x] === 31 ||
        pattern[y][x] === 32 ||
        pattern[y][x] === 33 ||
        pattern[y][x] === 34 ||
        pattern[y][x] === 35 ||
        pattern[y][x] === 36 ||
        pattern[y][x] === 37 ||
        pattern[y][x] === 38 ||
        pattern[y][x] === 39 ||
        pattern[y][x] === 41 ||
        pattern[y][x] === 42 ||
        pattern[y][x] === 66 ||
        pattern[y][x] === 51 ||
        pattern[y][x] === 52 ||
        pattern[y][x] === 54 ||
        pattern[y][x] === 55 ||
        pattern[y][x] === 56 ||
        pattern[y][x] === 58 ||
        pattern[y][x] === 59 ||
        pattern[y][x] === 71 ||
        pattern[y][x] === 72 ||
        pattern[y][x] === 73 ||
        pattern[y][x] === 74 ||
        pattern[y][x] === 75 ||
        pattern[y][x] === 76 ||
        pattern[y][x] === 77 ||
        pattern[y][x] === 78 ||
        pattern[y][x] === 79
      ) {
        const tile = {
          x: wx,
          y: wy,
          sx,
          sy,
          bornAt: performance.now(),
          passageGoldPattern: passageGoldPattern > 0,
          fannyPackTile:
            isFannyPackPattern &&
            ![
              21, 22, 25, 29, 32, 33, 34, 35, 36, 37, 38, 39, 41, 42, 51, 52,
              54, 55, 56, 58, 59, 71, 72, 73, 74, 75, 76, 77, 78, 79,
            ].includes(pattern[y][x]),
          diorite: pattern[y][x] === 10 || pattern[y][x] === 14,
          wood:
            pattern[y][x] === 11 ||
            pattern[y][x] === 12 ||
            pattern[y][x] === 15 ||
            pattern[y][x] === 16,
          garden: pattern[y][x] === 13 || pattern[y][x] === 77,
          wall: [
            pattern[y][x] === 6 ||
              pattern[y][x] === 36 ||
              pattern[y][x] === 66 ||
              pattern[y][x] === 56 ||
              pattern[y][x] === 76,
            pattern[y][x],
          ],
          ice:
            pattern[y][x] === 21 ||
            pattern[y][x] === 22 ||
            pattern[y][x] === 25 ||
            pattern[y][x] === 29,
          highrise: [
            pattern[y][x] === 31 ||
              pattern[y][x] === 32 ||
              pattern[y][x] === 33 ||
              pattern[y][x] === 34 ||
              pattern[y][x] === 35 ||
              pattern[y][x] === 37 ||
              pattern[y][x] === 38 ||
              pattern[y][x] === 39 ||
              pattern[y][x] === 41 ||
              pattern[y][x] === 42,
            pattern[y][x],
          ],
          passage:
            pattern[y][x] === 51 ||
            pattern[y][x] === 52 ||
            pattern[y][x] === 54 ||
            pattern[y][x] === 55 ||
            pattern[y][x] === 56 ||
            pattern[y][x] === 58 ||
            pattern[y][x] === 59,
          gardenBiome:
            pattern[y][x] === 71 ||
            pattern[y][x] === 72 ||
            pattern[y][x] === 73 ||
            pattern[y][x] === 74 ||
            pattern[y][x] === 75 ||
            pattern[y][x] === 76 ||
            pattern[y][x] === 78 ||
            pattern[y][x] === 79,
          deco: [
            !isFannyPackPattern &&
              (pattern[y][x] === 1 || pattern[y][x] === 13),
            Math.random() <
              Math.min(
                0.05,
                Math.max(0.01, Number(graphicsSlider.value) * 0.025),
              ) *
                (pattern[y][x] === 13 ? 5 : 1),
            Math.random(),
            Math.random(),
            Math.random() <
              Math.min(
                0.05,
                Math.max(0.01, Number(graphicsSlider.value) * 0.025),
              ),
            Math.random() < 0.5,
            Math.random(),
            Math.random(),
            Math.random(),
            Math.random(),
            Math.random(),
            Math.random(),
          ],
          collapsing: [false, false],
        };
        addFloorTile(tile);
        ownedTiles.push(tile);
      }

      const isTripmineEnabled =
        !disableTripmine &&
        !casualMode &&
        collectedCount > (hardMode ? 300 : 500);

      if (
        pattern[y][x] === 2 ||
        pattern[y][x] === 3 ||
        pattern[y][x] === 5 ||
        pattern[y][x] === 9 ||
        pattern[y][x] === 12 ||
        pattern[y][x] === 15 ||
        pattern[y][x] === 22 ||
        pattern[y][x] === 25 ||
        pattern[y][x] === 29 ||
        pattern[y][x] === 32 ||
        pattern[y][x] === 35 ||
        pattern[y][x] === 39 ||
        pattern[y][x] === 42 ||
        pattern[y][x] === 52 ||
        pattern[y][x] === 55 ||
        pattern[y][x] === 59 ||
        pattern[y][x] === 72 ||
        pattern[y][x] === 75 ||
        pattern[y][x] === 79
      ) {
        const r = Math.random();
        let type = "gift";
        if (passageGoldPattern > 0) {
          type = "gold";
        } else if (allGold) {
          type =
            !disableTripmine && !casualMode
              ? r < (tripmineHell ? 0.5 : 0.9)
                ? "gold"
                : "tripmine"
              : "gold";
        } else if (isTripmineEnabled) {
          if (
            r <
            (tripmineHell
              ? Math.min(
                  0.00025 * (collectedCount - (hardMode ? 300 : 500)),
                  0.5, // 0-50%
                )
              : Math.min(
                  0.00005 * (collectedCount - (hardMode ? 300 : 500)),
                  0.05, // 0-5%
                ))
          )
            type = "tripmine";
          else type = "gift"; // 100-95%
        } else {
          type = "gift"; // original
        }

        const gift = {
          x: wx,
          y: wy,
          sx,
          sy,
          bornAt: performance.now(),
          type, // "gift", "gold", or "tripmine"
          golden: type === "gold",
        };
        addGift(gift);
        ownedGifts.push(gift);

        if (type !== "tripmine") gifts++; // tripmine does not count
      }
    }
  }

  const spw = pw / SUPER_TILE;
  const sph = ph / SUPER_TILE;

  const coords4or5 = [];
  for (let y = 0; y < pattern.length; y++) {
    for (let x = 0; x < pattern[0].length; x++) {
      const v = pattern[y][x];
      if (
        v === 4 ||
        v === 5 ||
        v === 14 ||
        v === 15 ||
        v === 16 ||
        v === 25 ||
        v === 54 ||
        v === 55 ||
        v === 74 ||
        v === 75
      ) {
        coords4or5.push({ x, y });
      }
    }
  }

  const state = {
    sx,
    sy,
    pw: spw,
    ph: sph,
    giftsLeft: gifts,
    giftCount: gifts,
    fannyPack: isFannyPackPattern,
    fannyPackBonusAwarded: false,
    cleared: gifts === 0,
    pattern,
    has4or5: coords4or5.length > 0,
    coords4or5,
    passageGoldPattern: passageGoldPattern > 0,
    tiles: ownedTiles,
    gifts: ownedGifts,
    isHighrise,
    hasConnectors,
    isPassage,
    collapsing: false,
    collapseTimers: [],
  };
  patternsState.set(`${sx},${sy}`, state);
  for (let y = 0; y < sph; y++) {
    for (let x = 0; x < spw; x++) {
      if (sx + x < SUPER_W && sy + y < SUPER_H)
        superOwner[sy + y][sx + x] = state;
    }
  }
  if (passageGoldPattern > 0) {
    passageGoldPattern--;
    if (passageGoldPattern === 0) {
      changePatterns("normal");
      ROTATED_PATTERNS = PATTERNS.map((base) => {
        const r0 = base;
        const r1 = rotateMatrix90(r0);
        const r2 = rotateMatrix90(r1);
        const r3 = rotateMatrix90(r2);
        return [r0, r1, r2, r3];
      });
    }
  }
}

function destroyPattern(p) {
  if (!p) return;

  if (p.collapseTimers) {
    for (const id of p.collapseTimers) clearTimeout(id);
    p.collapseTimers.length = 0;
  }

  const key = `${p.sx},${p.sy}`;
  if (patternsState.get(key) !== p) return;

  if (p.tiles) for (const tile of p.tiles) removeFloorTile(tile);
  if (p.gifts) for (const gift of p.gifts) removeGift(gift);

  for (let y = 0; y < p.ph; y++) {
    for (let x = 0; x < p.pw; x++) {
      if (superOwner[p.sy + y][p.sx + x] !== p) continue;
      superOccupied[p.sy + y][p.sx + x] = false;
      superOwner[p.sy + y][p.sx + x] = null;
    }
  }

  patternsState.delete(key);
}

let lastMouseX;
let lastMouseY;
setTimeout(() => {
  lastMouseX = mouse.x;
  lastMouseY = mouse.y;
}, 100);
let headingX = 1; // default direction (right)
let headingY = 0;

let lastPicked4or5 = { x: 0, y: 0 };
export function pickRandomPlaced4or5(minRadius = 0) {
  while (true) {
    // --- Update heading ---
    const dxMove = mouse.x - lastMouseX;
    const dyMove = mouse.y - lastMouseY;
    const moveLen = Math.hypot(dxMove, dyMove);

    if (moveLen > 0.001) {
      headingX = dxMove / moveLen;
      headingY = dyMove / moveLen;
    }

    lastMouseX = mouse.x;
    lastMouseY = mouse.y;

    // --- Build candidate list ---
    const candidates = [];
    const maxRadius = minRadius + 1000;

    for (const p of patternsState.values()) {
      if (!p.pattern || !p.has4or5) continue;

      const center = patternCenter(p.sx, p.sy);
      const dx = center.x - mouse.x;
      const dy = center.y - mouse.y;
      const d2 = dx * dx + dy * dy;

      if (d2 < minRadius * minRadius || d2 > maxRadius * maxRadius) continue;

      // 180° forward check
      const dot = dx * headingX + dy * headingY;
      if (dot <= 0) continue;

      candidates.push(p);
    }

    let pool = candidates;

    // --- Fallback ---
    if (pool.length === 0) {
      for (const p of patternsState.values()) {
        if (!p.pattern || !p.has4or5) continue;
        pool.push(p);
      }

      if (pool.length === 0) {
        return { x: mouse.x, y: mouse.y };
      }
    }

    // --- Random pick ---
    const pickedPattern = pool[(Math.random() * pool.length) | 0];
    const coords = pickedPattern.coords4or5;
    const c = coords[(Math.random() * coords.length) | 0];

    const worldX = (pickedPattern.sx * SUPER_TILE + c.x) * TILE + TILE / 2;
    const worldY = (pickedPattern.sy * SUPER_TILE + c.y) * TILE + TILE / 2;

    if (lastPicked4or5.x != worldX || lastPicked4or5.y != worldY) {
      lastPicked4or5 = { x: worldX, y: worldY };
      return { x: worldX, y: worldY };
    }
  }
}

/* ===== DRAW ===== */
function drawGrid() {
  cursorOnCorruptedTile = false;
  const drawNow = performance.now();

  const visibleX = -camX;
  const visibleY = -camY;
  const visibleW = viewport.clientWidth;
  const visibleH = viewport.clientHeight;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(1, 0, 0, 1, camX, camY);
  entityCtx.setTransform(1, 0, 0, 1, 0, 0);
  entityCtx2.setTransform(1, 0, 0, 1, 0, 0);
  entityCtx.clearRect(0, 0, entityCanvas.width, entityCanvas.height);
  entityCtx2.clearRect(0, 0, entityCanvas2.width, entityCanvas2.height);

  if (showSkybox && !epilepticMode) {
    if (celestialBG) {
      scrollCelestial -= 5;
      if (scrollCelestial <= -window.innerWidth) {
        scrollCelestial += window.innerWidth;
      }
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.drawImage(
        celestialBGimg,
        -camX + scrollCelestial,
        -camY,
        window.innerWidth,
        window.innerHeight,
      );
      ctx.drawImage(
        celestialBGimg,
        -camX + scrollCelestial + window.innerWidth,
        -camY,
        window.innerWidth,
        window.innerHeight,
      );

      const centerX = -camX + window.innerWidth / 2;
      const centerY = -camY + window.innerHeight / 2;
      const lookStrength = -0.05;
      const cx = centerX + (mouse.x - centerX) * lookStrength;
      const cy = centerY + (mouse.y - centerY) * lookStrength;
      if (Number.isFinite(cx) && Number.isFinite(cy)) {
        const grad = ctx.createRadialGradient(
          cx,
          cy,
          0,
          cx,
          cy,
          Math.min(window.innerWidth, window.innerHeight) * 0.5,
        );
        grad.addColorStop(0, "rgba(0, 0, 0, 1)");
        grad.addColorStop(0.1, "rgba(0, 0, 0, 1)");
        grad.addColorStop(0.101, "rgba(255, 0, 192, 0.5)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          Math.min(window.innerWidth, window.innerHeight) * 0.5,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.restore();
    } else {
      scrollSkybox -= 5;
      if (scrollSkybox <= -window.innerWidth) {
        scrollSkybox += window.innerWidth;
      }
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.drawImage(
        skybox,
        -camX + scrollSkybox,
        -camY,
        window.innerWidth,
        window.innerHeight,
      );
      ctx.drawImage(
        skybox,
        -camX + scrollSkybox + window.innerWidth,
        -camY,
        window.innerWidth,
        window.innerHeight,
      );
      ctx.restore();
    }
  }
  if (OblivionActive) {
    scrollOblivion -= 20;
    if (scrollOblivion <= -window.innerHeight) {
      scrollOblivion += window.innerHeight;
    }
    ctx.save();
    ctx.globalAlpha = OblivionActive * 0.5;
    ctx.drawImage(
      oblivionBGimg,
      -camX,
      -camY + scrollOblivion,
      window.innerWidth,
      window.innerHeight,
    );
    ctx.drawImage(
      oblivionBGimg,
      -camX,
      -camY + scrollOblivion + window.innerHeight,
      window.innerWidth,
      window.innerHeight,
    );
    ctx.restore();
    if (Oblivion_Rift_Animation.length && !uldm) {
      riftFrame = (riftFrame + 1) % Oblivion_Rift_Animation.length;
      const rift = Oblivion_Rift_Animation[riftFrame];
      if (rift && rift.complete && rift.naturalWidth) {
        let exit = 0;
        if (OblivionDissapear) {
          exit = Math.min(1, Math.max(0, (1 - OblivionActive) * 2));
        }
        const eased = exit * exit;
        const appearT = 1 - Math.sqrt(Math.max(0, 1 - OblivionActive));
        const growT = OblivionDissapear ? 1 : Math.min(1, appearT / 0.05);
        const grow = 1 - (1 - growT) * (1 - growT);
        const scale = ((window.innerHeight * 1.25) / 512) * grow * (1 - eased);
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.translate(
          -camX + window.innerWidth / 2,
          -camY + window.innerHeight / 2,
        );
        ctx.rotate(eased * Math.PI);
        ctx.scale(scale, scale);
        const glow = getRiftGlowCanvas();
        if (glow) {
          ctx.save();
          ctx.globalAlpha = 0.5;
          ctx.drawImage(
            glow,
            -RIFT_GLOW_SIZE / 2,
            -RIFT_GLOW_SIZE / 2,
            RIFT_GLOW_SIZE,
            RIFT_GLOW_SIZE,
          );
          ctx.restore();
        }
        ctx.drawImage(rift, -256, -256, 512, 512);
        ctx.restore();
      }
    }
  }

  // Floors (existing culling is fine, but ensure RENDER_RADIUS isn't too large)
  if (showFloor) {
    const key = (x, y) => `${Math.round(x)},${Math.round(y)}`;
    const floorSet = new Set(floorTiles.map((t) => key(t.x, t.y)));
    const gardenCornerCenter = (t, left, right, up, down) => {
      if (t.wall[1] !== 73 && t.wall[1] !== 77) return null;
      if ((!left ? 1 : 0) + (!right ? 1 : 0) !== 1) return null;
      if ((!up ? 1 : 0) + (!down ? 1 : 0) !== 1) return null;
      if (!left && !up) return [t.x + TILE, t.y + TILE];
      if (!right && !up) return [t.x, t.y + TILE];
      if (!left && !down) return [t.x + TILE, t.y];
      return [t.x, t.y];
    };
    const gardenQuarterPath = (t, center, radius) => {
      const [cx, cy] = center;
      const baseAngle = Math.atan2(t.y + TILE / 2 - cy, t.x + TILE / 2 - cx);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, baseAngle - Math.PI / 4, baseAngle + Math.PI / 4);
      ctx.closePath();
    };
    for (const t of floorTiles) {
      if (drawNow - t.bornAt < PATTERN_RENDER_DELAY) continue;
      if (
        t.x + TILE < visibleX ||
        t.x > visibleX + visibleW ||
        t.y + TILE < visibleY ||
        t.y > visibleY + visibleH
      )
        continue;

      const cx = t.x + TILE / 2;
      const cy = t.y + TILE / 2;

      const dx = cx - mouse.x;
      const dy = cy - mouse.y;
      if (dx * dx + dy * dy > RENDER_RADIUS * RENDER_RADIUS) continue;

      let corrupted = false;
      let blocked = false;

      for (const z of cleanseZones) {
        const zx = cx - z.x;
        const zy = cy - z.y;
        if (zx * zx + zy * zy < z.r * z.r) {
          blocked = true;
          break;
        }
      }

      if (!blocked) {
        for (const f of fleshPositions) {
          const ddx = cx - f.x;
          const ddy = cy - f.y;
          if (
            ddx * ddx + ddy * ddy <
            (f.oopsAllFlesh ? Infinity : (TILE * 3) ** 2)
          ) {
            corrupted = true;
            break;
          }
        }
      }

      const left = floorSet.has(key(t.x - TILE, t.y));
      const right = floorSet.has(key(t.x + TILE, t.y));
      const up = floorSet.has(key(t.x, t.y - TILE));
      const down = floorSet.has(key(t.x, t.y + TILE));
      const isEdge = !left || !right || !up || !down;
      if (
        isEdge &&
        !t.collapsing[1] &&
        (t.fannyPackTile || (!t.diorite && !t.wood && !t.ice && !t.passage))
      ) {
        ctx.fillStyle =
          (t.wall[0] && t.wall[1] != 76) || t.highrise[0]
            ? "#222"
            : t.fannyPackTile
              ? t.fannyPackCleared
                ? "#555"
                : "#ff0"
              : corrupted || t.passageGoldPattern || t.deco[4]
                ? "#800"
                : "#666";
        const gardenCorner = gardenCornerCenter(t, left, right, up, down);
        if (gardenCorner) {
          gardenQuarterPath(t, gardenCorner, TILE * 1.1);
          ctx.fill();
        } else {
          ctx.fillRect(
            t.x - TILE * 0.1,
            t.y - TILE * 0.1,
            TILE * 1.2,
            TILE * 1.2,
          );
        }
      }
      if (t.ice && !t.fannyPackTile) {
        const h = TILE / 2;

        // top-left
        ctx.fillStyle = corrupted
          ? `rgba(${90 + Math.random() * 60}, 0, 0, 1)`
          : "#77f";
        ctx.fillRect(t.x + h, t.y - h, h, h);
        ctx.fillRect(t.x - h, t.y + h, h, h);
        ctx.fillRect(t.x + h, t.y + h, h, h);

        // top-right
        ctx.fillStyle = corrupted
          ? `rgba(${90 + Math.random() * 60}, 0, 0, 1)`
          : "#88f";
        ctx.fillRect(t.x, t.y - h, h, h);
        ctx.fillRect(t.x, t.y + h, h, h);
        ctx.fillRect(t.x + 2 * h, t.y + h, h, h);

        // bottom-left
        ctx.fillStyle = corrupted
          ? `rgba(${90 + Math.random() * 60}, 0, 0, 1)`
          : "#87f";
        ctx.fillRect(t.x - h, t.y, h, h);
        ctx.fillRect(t.x + h, t.y, h, h);
        ctx.fillRect(t.x + h, t.y + 2 * h, h, h);

        // bottom-right
        ctx.fillStyle = corrupted
          ? `rgba(${90 + Math.random() * 60}, 0, 0, 1)`
          : "#98f";
        ctx.fillRect(t.x, t.y, h, h);
        ctx.fillRect(t.x + 2 * h, t.y, h, h);
        ctx.fillRect(t.x, t.y + 2 * h, h, h);
      }
      if (t.passage && !t.fannyPackTile) {
        ctx.fillStyle = corrupted
          ? `rgba(${90 + Math.random() * 60}, 0, 0, 1)`
          : "#833";
        ctx.fillRect(
          t.x - TILE * 0.51,
          t.y - TILE * 0.01,
          TILE * 2.02,
          TILE * 1.02,
        );
        ctx.fillRect(
          t.x - TILE * 0.01,
          t.y - TILE * 0.51,
          TILE * 1.02,
          TILE * 2.02,
        );
      }
    }
    for (const t of floorTiles) {
      if (drawNow - t.bornAt < PATTERN_RENDER_DELAY) continue;
      if (
        t.x + TILE < visibleX ||
        t.x > visibleX + visibleW ||
        t.y + TILE < visibleY ||
        t.y > visibleY + visibleH
      )
        continue;

      const cx = t.x + TILE / 2;
      const cy = t.y + TILE / 2;

      const dx = cx - mouse.x;
      const dy = cy - mouse.y;
      if (dx * dx + dy * dy > RENDER_RADIUS * RENDER_RADIUS) continue;

      let corrupted = false;
      let blocked = false;

      for (const z of cleanseZones) {
        const zx = cx - z.x;
        const zy = cy - z.y;
        if (zx * zx + zy * zy < z.r * z.r) {
          blocked = true;
          break;
        }
      }

      if (!blocked) {
        for (const f of fleshPositions) {
          const ddx = cx - f.x;
          const ddy = cy - f.y;
          if (
            ddx * ddx + ddy * ddy <
            (f.oopsAllFlesh ? Infinity : (TILE * 3) ** 2)
          ) {
            corrupted = true;
            break;
          }
        }
      }

      const left = floorSet.has(key(t.x - TILE, t.y));
      const right = floorSet.has(key(t.x + TILE, t.y));
      const up = floorSet.has(key(t.x, t.y - TILE));
      const down = floorSet.has(key(t.x, t.y + TILE));
      const isEdge = !left || !right || !up || !down;
      if (
        !t.diorite &&
        !t.wood &&
        !t.fannyPackTile &&
        !t.ice &&
        !t.passage &&
        isEdge &&
        t.deco[4] &&
        !t.wall[0] &&
        !t.highrise[0] &&
        !t.collapsing[1]
      ) {
        ctx.save();

        // center of tile (IMPORTANT)
        ctx.translate(t.x + TILE / 2, t.y + TILE / 2);
        ctx.scale(0.5, 0.5);

        const half = TILE * 1.75;
        const step = TILE * 0.8; // evenly spaced across edge

        const placements = [];

        // top edge (facing up)
        for (let i = -1; i <= 1; i++) {
          placements.push([
            i * step,
            -half + 10 * Math.abs(i),
            -Math.PI / 2 + (i * Math.PI) / 6,
          ]);
        }

        // bottom edge (facing down)
        for (let i = -1; i <= 1; i++) {
          placements.push([
            i * step,
            half - 10 * Math.abs(i),
            Math.PI / 2 - (i * Math.PI) / 6,
          ]);
        }

        // left edge (facing left)
        for (let i = -1; i <= 1; i++) {
          placements.push([
            -half + 10 * Math.abs(i),
            i * step,
            Math.PI - (i * Math.PI) / 6,
          ]);
        }

        // right edge (facing right)
        for (let i = -1; i <= 1; i++) {
          placements.push([
            half - 10 * Math.abs(i),
            i * step,
            0 + (i * Math.PI) / 6,
          ]);
        }

        for (const [ox, oy, rot] of placements) {
          ctx.save();
          ctx.translate(ox, oy);
          ctx.rotate(rot + Math.PI / 2);

          // leaf shape
          ctx.beginPath();
          ctx.moveTo(0, -20);
          ctx.bezierCurveTo(15, -10, 20, 10, 0, 25);
          ctx.bezierCurveTo(-20, 10, -15, -10, 0, -20);
          ctx.closePath();

          ctx.fillStyle = "#900";
          ctx.fill();

          ctx.strokeStyle = "#700";
          ctx.lineWidth = 4;
          ctx.stroke();

          // center vein
          ctx.beginPath();
          ctx.moveTo(0, -20);
          ctx.lineTo(0, 25);
          ctx.stroke();

          // side veins
          ctx.beginPath();
          ctx.moveTo(0, 3);
          ctx.lineTo(10, -5);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, 10);
          ctx.lineTo(-12, 2);
          ctx.stroke();

          ctx.restore();
        }

        ctx.restore();
      }
    }
    for (const t of floorTiles) {
      if (drawNow - t.bornAt < PATTERN_RENDER_DELAY) continue;
      if (
        t.x + TILE < visibleX ||
        t.x > visibleX + visibleW ||
        t.y + TILE < visibleY ||
        t.y > visibleY + visibleH
      )
        continue;
      const cx = t.x + TILE / 2;
      const cy = t.y + TILE / 2;

      const dx = cx - mouse.x;
      const dy = cy - mouse.y;
      if (dx * dx + dy * dy > RENDER_RADIUS * RENDER_RADIUS) continue;

      let corrupted = false;
      let blocked = false;

      for (const z of cleanseZones) {
        const zx = cx - z.x;
        const zy = cy - z.y;
        if (zx * zx + zy * zy < z.r * z.r) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        for (const f of fleshPositions) {
          const fx = f.x;
          const fy = f.y;

          const ddx = cx - fx;
          const ddy = cy - fy;

          if (
            ddx * ddx + ddy * ddy <
            (f.oopsAllFlesh ? Infinity : (TILE * 3) ** 2)
          ) {
            corrupted = true;
            break;
          }
        }
      }

      if (corrupted) {
        const insideTile =
          mouse.x >= t.x &&
          mouse.x <= t.x + TILE &&
          mouse.y >= t.y &&
          mouse.y <= t.y + TILE;

        if (insideTile) cursorOnCorruptedTile = true;
      }

      if (t.collapsing[1]) {
        ctx.fillStyle = "#fff";
        ctx.fillRect(
          t.x + (Math.random() - 0.5) * 5,
          t.y + (Math.random() - 0.5) * 5,
          TILE,
          TILE,
        );
      } else if (corrupted) {
        ctx.fillStyle = `rgba(${90 + Math.random() * 60}, 0, 0, 1)`;
        ctx.fillRect(t.x, t.y, TILE, TILE);
      } else {
        if (t.fannyPackTile) {
          const gridX = Math.round(t.x / TILE);
          const gridY = Math.round(t.y / TILE);
          const randomAt = (x, y, salt) => {
            let value =
              (Math.imul(x + salt * 31, 374761393) +
                Math.imul(y - salt * 17, 668265263)) |
              0;
            value = Math.imul(value ^ (value >>> 13), 1274126177);
            return ((value ^ (value >>> 16)) >>> 0) / 4294967295;
          };
          const edgePoint = (x, y, salt) => 0.3 + randomAt(x, y, salt) * 0.4;
          const top = {
            x: t.x + TILE * edgePoint(gridX, gridY, 1),
            y: t.y,
          };
          const right = {
            x: t.x + TILE,
            y: t.y + TILE * edgePoint(gridX + 1, gridY, 2),
          };
          const bottom = {
            x: t.x + TILE * edgePoint(gridX, gridY + 1, 1),
            y: t.y + TILE,
          };
          const left = {
            x: t.x,
            y: t.y + TILE * edgePoint(gridX, gridY, 2),
          };
          const center = {
            x: t.x + TILE * (0.4 + randomAt(gridX, gridY, 3) * 0.2),
            y: t.y + TILE * (0.4 + randomAt(gridX, gridY, 4) * 0.2),
          };
          ctx.fillStyle = t.fannyPackCleared ? "#444" : "#ee0";
          ctx.fillRect(
            t.x - TILE * 0.05,
            t.y - TILE * 0.05,
            TILE * 1.1,
            TILE * 1.1,
          );
          ctx.strokeStyle = t.fannyPackCleared ? "#333" : "#dd0";
          ctx.lineWidth = Math.max(1, TILE * 0.045);
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(top.x, top.y);
          ctx.lineTo(center.x, center.y);
          ctx.lineTo(right.x, right.y);
          ctx.moveTo(bottom.x, bottom.y);
          ctx.lineTo(center.x, center.y);
          ctx.lineTo(left.x, left.y);
          ctx.stroke();
        } else if (t.diorite) {
          const h = TILE / 2;

          // top-left
          ctx.fillStyle = "#778";
          ctx.fillRect(t.x, t.y, h, h);

          // top-right
          ctx.fillStyle = "#658";
          ctx.fillRect(t.x + h, t.y, h, h);

          // bottom-left
          ctx.fillStyle = "#557";
          ctx.fillRect(t.x, t.y + h, h, h);

          // bottom-right
          ctx.fillStyle = "#446";
          ctx.fillRect(t.x + h, t.y + h, h, h);
        } else if (t.wood) {
          const h = TILE / 2;

          // left
          ctx.fillStyle = "#844";
          ctx.fillRect(t.x, t.y, h, TILE);

          // right
          ctx.fillStyle = "#744";
          ctx.fillRect(t.x + h, t.y, h, TILE);
        } else if (t.garden) {
          const gardenCorner =
            t.wall[1] === 77
              ? gardenCornerCenter(
                  t,
                  floorSet.has(key(t.x - TILE, t.y)),
                  floorSet.has(key(t.x + TILE, t.y)),
                  floorSet.has(key(t.x, t.y - TILE)),
                  floorSet.has(key(t.x, t.y + TILE)),
                )
              : null;
          ctx.fillStyle = "#800";
          if (gardenCorner) {
            gardenQuarterPath(t, gardenCorner, TILE);
            ctx.fill();
          } else {
            ctx.fillRect(t.x, t.y, TILE, TILE);
          }
        } else if (t.wall[0] && t.wall[1] != 76) {
          if (t.wall[1] == 6 || t.wall[1] == 66) {
            ctx.fillStyle = "#aaa";
            ctx.fillRect(t.x, t.y, TILE, TILE);
          } else if (t.wall[1] == 36) {
            ctx.fillStyle = "#444";
            ctx.fillRect(t.x, t.y, TILE, TILE);
          } else if (t.wall[1] == 56) {
            ctx.fillStyle = "#080";
            ctx.fillRect(t.x, t.y, TILE, TILE);
          }
        } else if (t.ice) {
        } else if (t.passage) {
          ctx.fillStyle = "#933";
          ctx.fillRect(t.x, t.y, TILE, TILE);
        } else if (t.highrise[0]) {
          if (
            t.highrise[1] == 31 ||
            t.highrise[1] == 32 ||
            t.highrise[1] == 39
          ) {
            ctx.fillStyle = "#888";
            ctx.fillRect(t.x, t.y, TILE, TILE);
            ctx.fillStyle = "#222";
            ctx.fillRect(
              t.x - TILE * 0.01,
              t.y + TILE * 0.05,
              TILE * 0.46,
              TILE * 0.4,
            );
            ctx.fillRect(
              t.x + TILE * 0.55,
              t.y + TILE * 0.05,
              TILE * 0.46,
              TILE * 0.4,
            );
            ctx.fillRect(
              t.x + TILE * 0.05,
              t.y + TILE * 0.55,
              TILE * 0.9,
              TILE * 0.4,
            );
          }
          if (t.highrise[1] == 33) {
            ctx.fillStyle = "#444";
            ctx.fillRect(t.x, t.y, TILE, TILE);
            ctx.fillStyle = "#222";
            ctx.fillRect(
              t.x + TILE * 0.125,
              t.y + TILE * 0.125,
              TILE * 0.75,
              TILE * 0.75,
            );
          }
          if (t.highrise[1] == 34 || t.highrise[1] == 35) {
            const h = TILE / 2;
            ctx.fillStyle = "#800";
            ctx.fillRect(t.x, t.y, h, h);
            ctx.fillStyle = "#700";
            ctx.fillRect(t.x + h, t.y, h, h);
            ctx.fillStyle = "#700";
            ctx.fillRect(t.x, t.y + h, h, h);
            ctx.fillStyle = "#800";
            ctx.fillRect(t.x + h, t.y + h, h, h);
          }
          if (t.highrise[1] == 37) {
            const h = TILE / 2;
            ctx.fillStyle = "#999";
            ctx.fillRect(t.x, t.y, h, h);
            ctx.fillStyle = "#888";
            ctx.fillRect(t.x + h, t.y, h, h);
            ctx.fillStyle = "#777";
            ctx.fillRect(t.x, t.y + h, h, h);
            ctx.fillStyle = "#666";
            ctx.fillRect(t.x + h, t.y + h, h, h);
          }
          if (t.highrise[1] == 38) {
            const h = TILE / 2;
            const rand1 = Math.floor(4 + Math.random() * 5);
            const rand2 = Math.floor(4 + Math.random() * 5);
            ctx.fillStyle = `#f${rand1}0`;
            ctx.fillRect(t.x, t.y, h, h);
            ctx.fillStyle = `#f${rand2}0`;
            ctx.fillRect(t.x + h, t.y, h, h);
            ctx.fillStyle = `#f${rand2}0`;
            ctx.fillRect(t.x, t.y + h, h, h);
            ctx.fillStyle = `#f${rand1}0`;
            ctx.fillRect(t.x + h, t.y + h, h, h);
          }
          if (t.highrise[1] == 41 || t.highrise[1] == 42) {
            const h = TILE / 2;
            ctx.fillStyle = "#444";
            ctx.fillRect(t.x, t.y, h, h);
            ctx.fillStyle = "#222";
            ctx.fillRect(t.x + h, t.y, h, h);
            ctx.fillStyle = "#222";
            ctx.fillRect(t.x, t.y + h, h, h);
            ctx.fillStyle = "#444";
            ctx.fillRect(t.x + h, t.y + h, h, h);
          }
        } else if (t.gardenBiome) {
          const h = TILE / 3;
          const hasLeft = floorSet.has(key(t.x - TILE, t.y));
          const hasRight = floorSet.has(key(t.x + TILE, t.y));
          const hasUp = floorSet.has(key(t.x, t.y - TILE));
          const hasDown = floorSet.has(key(t.x, t.y + TILE));
          const gardenCorner = gardenCornerCenter(
            t,
            hasLeft,
            hasRight,
            hasUp,
            hasDown,
          );
          ctx.fillStyle = "#f44";
          if (gardenCorner) {
            gardenQuarterPath(t, gardenCorner, TILE);
            ctx.fill();
          } else {
            ctx.fillRect(t.x, t.y, TILE, TILE);
          }

          ctx.fillStyle = "#8004";
          if (gardenCorner) {
            ctx.save();
            gardenQuarterPath(t, gardenCorner, TILE);
            ctx.clip();
          }
          ctx.fillRect(t.x, t.y, h, h);
          ctx.fillRect(t.x + h * 2, t.y, h, h);
          ctx.fillRect(t.x, t.y + h * 2, h, h);
          ctx.fillRect(t.x + h * 2, t.y + h * 2, h, h);
          ctx.fillRect(t.x + h, t.y + h, h, h);
          if (gardenCorner) ctx.restore();
        } else {
          const h = TILE / 2;

          // top-left
          ctx.fillStyle = "#888";
          ctx.fillRect(t.x, t.y, h, h);

          // top-right
          ctx.fillStyle = "#222";
          ctx.fillRect(t.x + h, t.y, h, h);

          // bottom-left
          ctx.fillStyle = "#222";
          ctx.fillRect(t.x, t.y + h, h, h);

          // bottom-right
          ctx.fillStyle = "#888";
          ctx.fillRect(t.x + h, t.y + h, h, h);
        }
      }

      if (t.collapsing[0]) {
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = Math.max(1, TILE * 0.05);

        const rand = (n) => {
          const x = Math.sin(Math.random() * 1000 + n * 91.73) * 43758.5453;
          return x - Math.floor(x);
        };

        const side = Math.floor(rand(0) * 4);

        let x, y, dx, dy;

        if (side === 0) {
          x = t.x;
          y = t.y + rand(1) * TILE;
          dx = 1;
          dy = 0;
        } else if (side === 1) {
          x = t.x + TILE;
          y = t.y + rand(1) * TILE;
          dx = -1;
          dy = 0;
        } else if (side === 2) {
          x = t.x + rand(1) * TILE;
          y = t.y;
          dx = 0;
          dy = 1;
        } else {
          x = t.x + rand(1) * TILE;
          y = t.y + TILE;
          dx = 0;
          dy = -1;
        }

        ctx.beginPath();
        ctx.moveTo(x, y);

        for (let i = 0; i < 6; i++) {
          x += dx * TILE * 0.15 + (rand(i + 2) - 0.5) * TILE * 0.2;
          y += dy * TILE * 0.15 + (rand(i + 20) - 0.5) * TILE * 0.2;
          ctx.lineTo(x, y);

          if (rand(i + 40) < 0.35) {
            ctx.moveTo(x, y);
            ctx.lineTo(
              x + (rand(i + 60) - 0.5) * TILE * 0.3,
              y + (rand(i + 80) - 0.5) * TILE * 0.3,
            );
            ctx.moveTo(x, y);
          }
        }

        ctx.stroke();
      }
    }
    for (const t of floorTiles) {
      if (drawNow - t.bornAt < PATTERN_RENDER_DELAY) continue;
      if (
        t.x + TILE < visibleX ||
        t.x > visibleX + visibleW ||
        t.y + TILE < visibleY ||
        t.y > visibleY + visibleH
      )
        continue;

      const cx = t.x + TILE / 2;
      const cy = t.y + TILE / 2;

      const dx = cx - mouse.x;
      const dy = cy - mouse.y;
      if (dx * dx + dy * dy > RENDER_RADIUS * RENDER_RADIUS) continue;

      let corrupted = false;
      let blocked = false;

      for (const z of cleanseZones) {
        const zx = cx - z.x;
        const zy = cy - z.y;
        if (zx * zx + zy * zy < z.r * z.r) {
          blocked = true;
          break;
        }
      }

      if (!blocked) {
        for (const f of fleshPositions) {
          const ddx = cx - f.x;
          const ddy = cy - f.y;
          if (
            ddx * ddx + ddy * ddy <
            (f.oopsAllFlesh ? Infinity : (TILE * 3) ** 2)
          ) {
            corrupted = true;
            break;
          }
        }
      }

      if (
        !corrupted &&
        !t.diorite &&
        !t.wood &&
        !t.collapsing[1] &&
        t.deco[0] &&
        t.deco[1]
      ) {
        let variant = 1;
        if (t.deco[2] > 0.667) variant = 3;
        else if (t.deco[2] > 0.333) variant = 2;
        else variant = 1;

        const cx = t.x + TILE / 2;
        const cy = t.y + TILE / 2;
        const s = TILE * 0.5;

        const r = t.garden ? (t.deco[5] ? 0.6 : 0.8) : t.deco[3]; // stable random

        if (r < 0.2) {
          const drawVase = (ox, oy) => {
            ctx.fillStyle = "#886655";
            ctx.beginPath();
            ctx.ellipse(ox, oy - s * 0.3, s * 0.5, s * 0.2, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#664433";
            ctx.beginPath();
            ctx.moveTo(ox - s * 0.5, oy - s * 0.3);
            ctx.lineTo(ox + s * 0.5, oy - s * 0.3);
            ctx.lineTo(ox + s * 0.25, oy + s * 0.5);
            ctx.lineTo(ox - s * 0.25, oy + s * 0.5);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#553322";
            ctx.beginPath();
            ctx.ellipse(
              ox,
              oy + s * 0.5,
              s * 0.25,
              s * 0.12,
              0,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          };

          if (variant === 1) {
            drawVase(cx, cy);
          } else if (variant === 2) {
            drawVase(cx - TILE * 0.15, cy + TILE * 0.08);
            drawVase(cx + TILE * 0.15, cy - TILE * 0.08);
          } else {
            drawVase(cx, cy - TILE * 0.12);
            drawVase(cx - TILE * 0.22, cy + TILE * 0.12);
            drawVase(cx + TILE * 0.22, cy + TILE * 0.06);
          }
        } else if (r < 0.4) {
          const drawBox = (ox, oy) => {
            const size = s;

            ctx.fillStyle = "#775533";
            ctx.fillRect(ox - size / 2, oy - size / 2, size, size);

            ctx.strokeStyle = "#442200";
            ctx.lineWidth = 2;
            ctx.strokeRect(ox - size / 2, oy - size / 2, size, size);

            ctx.beginPath();
            ctx.moveTo(ox - size / 2, oy - size / 2);
            ctx.lineTo(ox + size / 2, oy + size / 2);
            ctx.moveTo(ox + size / 2, oy - size / 2);
            ctx.lineTo(ox - size / 2, oy + size / 2);
            ctx.stroke();
          };

          if (variant === 1) {
            drawBox(cx, cy);
          } else if (variant === 2) {
            drawBox(cx - TILE * 0.17, cy + TILE * 0.09);
            drawBox(cx + TILE * 0.17, cy - TILE * 0.09);
          } else {
            drawBox(cx, cy - TILE * 0.14);
            drawBox(cx - TILE * 0.21, cy + TILE * 0.14);
            drawBox(cx + TILE * 0.21, cy + TILE * 0.07);
          }
        } else if (r < 0.6) {
          const drawPillar = (cx, cy, w, h, d) => {
            ctx.fillStyle = "#aaa";
            ctx.beginPath();
            ctx.moveTo(cx, cy - h); // top peak
            ctx.lineTo(cx + w, cy - h + d);
            ctx.lineTo(cx, cy - h + d * 2);
            ctx.lineTo(cx - w, cy - h + d);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#666";
            ctx.beginPath();
            ctx.moveTo(cx - w, cy - h + d);
            ctx.lineTo(cx, cy - h + d * 2);
            ctx.lineTo(cx, cy + d * 2);
            ctx.lineTo(cx - w, cy + d);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#555";
            ctx.beginPath();
            ctx.moveTo(cx + w, cy - h + d);
            ctx.lineTo(cx, cy - h + d * 2);
            ctx.lineTo(cx, cy + d * 2);
            ctx.lineTo(cx + w, cy + d);
            ctx.closePath();
            ctx.fill();
          };

          drawPillar(cx, cy - TILE * 0.1, TILE * 0.4, TILE * 0.25, TILE * 0.2);
          drawPillar(cx, cy - TILE * 0.25, TILE * 0.2, TILE * 1.7, TILE * 0.1);
          drawPillar(cx, cy - TILE * 2.1, TILE * 0.4, TILE * 0.25, TILE * 0.2);
        } else if (r < 0.8) {
          ctx.fillStyle = "#4a2b1a";
          ctx.fillRect(
            cx - TILE * 0.1,
            cy - TILE * 0.45,
            TILE * 0.2,
            TILE * 0.5,
          );

          ctx.fillStyle = "rgba(0,0,0,0.2)";
          ctx.beginPath();
          ctx.ellipse(
            cx,
            cy + TILE * 0.1,
            TILE * 0.4,
            TILE * 0.2,
            0,
            0,
            Math.PI * 2,
          );
          ctx.fill();

          const drawLeaves = (topY, w, y) => {
            ctx.fillStyle = "#700";
            ctx.beginPath();
            ctx.moveTo(cx, topY);
            ctx.lineTo(cx - w, cy - y);
            ctx.lineTo(cx, cy - y);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#900";
            ctx.beginPath();
            ctx.moveTo(cx, topY);
            ctx.lineTo(cx + w, cy - y);
            ctx.lineTo(cx, cy - y);
            ctx.closePath();
            ctx.fill();
          };
          drawLeaves(cy - TILE * 1, TILE * 0.4, TILE * 0.35);
          drawLeaves(cy - TILE * 1.2, TILE * 0.35, TILE * 0.6);
          drawLeaves(cy - TILE * 1.4, TILE * 0.3, TILE * 0.85);
        } else if (r < 0.9) {
          const r = TILE * 0.5;

          ctx.save();
          ctx.translate(cx, cy + 5);

          ctx.beginPath();
          ctx.rect(-r * 2, -r, r * 4, r * 1.2);
          ctx.clip();

          function drawSpikeShape(scale) {
            ctx.save();
            ctx.scale(scale, scale);

            ctx.beginPath();
            const spikes = 10;
            for (let i = 0; i < spikes * 2; i++) {
              const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
              const rr = i & 1 ? r * 0.75 : r;

              const x = Math.cos(a) * rr;
              const y = Math.sin(a) * rr;

              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();

            ctx.restore();
          }

          ctx.fillStyle = "#900";
          drawSpikeShape(1);

          ctx.fillStyle = "#700";
          drawSpikeShape(0.667);

          ctx.restore();
        } else {
          ctx.fillStyle = "#774433";
          ctx.beginPath();
          ctx.moveTo(cx - s * 0.4, cy + s * 0.2);
          ctx.lineTo(cx + s * 0.4, cy + s * 0.2);
          ctx.lineTo(cx + s * 0.25, cy + s * 0.6);
          ctx.lineTo(cx - s * 0.25, cy + s * 0.6);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#332211";
          ctx.beginPath();
          ctx.ellipse(cx, cy + s * 0.2, s * 0.35, s * 0.12, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#5a5";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy + s * 0.2);
          ctx.lineTo(cx, cy - s * 0.2);
          ctx.stroke();

          ctx.fillStyle = "#f55";
          ctx.beginPath();
          ctx.arc(cx, cy - s * 0.3, s * 0.15, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#faa";
          for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            ctx.beginPath();
            ctx.arc(
              cx + Math.cos(angle) * s * 0.2,
              cy - s * 0.3 + Math.sin(angle) * s * 0.2,
              s * 0.08,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }
        }
      }
      if (t.passage && !t.fannyPackTile && t.wall[1] != 56) {
        if (t.deco[11] < 0.25) {
          const fx = t.x + TILE / 2 + (t.deco[3] - 0.5) * TILE;
          const fy = t.y + TILE / 2 + (t.deco[9] - 0.5) * TILE;
          const v = t.deco[2];
          let fill = "#dd0";
          let stroke = null;
          let gradient = null;
          if (v < 0.2) {
            gradient = ctx.createRadialGradient(fx, fy, 0, fx, fy, TILE * 0.3);
            gradient.addColorStop(0, "#00f");
            gradient.addColorStop(1, "#9cf");
            stroke = "#fff";
          } else if (v < 0.4) {
            gradient = ctx.createRadialGradient(fx, fy, 0, fx, fy, TILE * 0.3);
            gradient.addColorStop(0, "#0a0");
            gradient.addColorStop(1, "#ee0");
            stroke = "#ee0";
          } else if (v < 0.6) {
            gradient = ctx.createRadialGradient(fx, fy, 0, fx, fy, TILE * 0.3);
            gradient.addColorStop(0, "#f00");
            gradient.addColorStop(1, "#500");
            stroke = "#a0f";
          } else if (v < 0.7) fill = "#dd0";
          else if (v < 0.8) fill = "#0a0";
          else if (v < 0.9) fill = "#d00";
          else fill = "#44f";
          for (let i = 0; i < 5; i++) {
            const a = (i * Math.PI * 2) / 5;
            const px = fx + Math.cos(a) * TILE * 0.16;
            const py = fy + Math.sin(a) * TILE * 0.16;
            ctx.beginPath();
            ctx.arc(px, py, TILE * 0.12, 0, Math.PI * 2);
            ctx.fillStyle = gradient || fill;
            ctx.fill();
            if (stroke) {
              ctx.strokeStyle = stroke;
              ctx.lineWidth = TILE * 0.04;
              ctx.stroke();
            }
          }
          ctx.beginPath();
          ctx.arc(fx, fy, TILE * 0.08, 0, Math.PI * 2);
          ctx.fillStyle = gradient || fill;
          ctx.fill();
        } else if (t.deco[6] < 0.25) {
          const hasLeft = floorSet.has(key(t.x - TILE, t.y));
          const hasRight = floorSet.has(key(t.x + TILE, t.y));
          const hasUp = floorSet.has(key(t.x, t.y - TILE));
          const hasDown = floorSet.has(key(t.x, t.y + TILE));
          const sides = [];
          if (!hasLeft) sides.push([-1, 0]);
          if (!hasRight) sides.push([1, 0]);
          if (!hasUp) sides.push([0, -1]);
          if (!hasDown) sides.push([0, 1]);
          if (sides.length) {
            const [sx, sy] =
              sides[Math.floor(t.deco[8] * sides.length) % sides.length];
            const bx =
              t.x + TILE / 2 + sx * TILE * (t.deco[7] < 0.5 ? 0.5 : 0.075);
            const by =
              t.y + TILE / 2 + sy * TILE * (t.deco[7] < 0.5 ? 0.5 : 0.075);
            const ex = bx + sx * TILE * 0.7;
            const ey = by + sy * TILE * 0.7;
            const nx = -sy;
            const ny = sx;
            const wave = TILE * 0.08;
            const mx = bx + (ex - bx) / 2;
            const my = by + (ey - by) / 2;
            ctx.strokeStyle = "#933";
            ctx.lineWidth = TILE * 0.18;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.quadraticCurveTo(
              bx + (ex - bx) / 3 + nx * wave,
              by + (ey - by) / 3 + ny * wave,
              mx,
              my,
            );
            ctx.quadraticCurveTo(
              bx + ((ex - bx) * 2) / 3 - nx * wave,
              by + ((ey - by) * 2) / 3 - ny * wave,
              ex,
              ey,
            );
            ctx.stroke();
            ctx.fillStyle = "#933";
            ctx.beginPath();
            ctx.moveTo(ex + sx * TILE * 0.25, ey + sy * TILE * 0.25);
            ctx.lineTo(
              ex - nx * TILE * 0.1 - sx * TILE * 0.05,
              ey - ny * TILE * 0.1 - sy * TILE * 0.05,
            );
            ctx.lineTo(
              ex + nx * TILE * 0.1 - sx * TILE * 0.05,
              ey + ny * TILE * 0.1 - sy * TILE * 0.05,
            );
            ctx.closePath();
            ctx.fill();
            if (t.deco[7] < 0.5) {
              const bushBlobs = [
                [0, 0, 0.38, "#035"],
                [-0.15, -0.12, 0.28, "#045"],
                [0.15, -0.12, 0.28, "#045"],
                [-0.15, 0.14, 0.28, "#055"],
                [0.15, 0.14, 0.28, "#055"],
                [0, -0.25, 0.23, "#055"],
                [0, 0.25, 0.23, "#045"],
                [0, 0, 0.18, "#065"],
              ];
              for (const [ox, oy, r, color] of bushBlobs) {
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(
                  ex + ox * TILE,
                  ey + oy * TILE,
                  r * TILE,
                  0,
                  Math.PI * 2,
                );
                ctx.fill();
              }
            }
          }
        } else if (t.deco[9] < 0.05) {
          if (guardian && guardian.complete && guardian.naturalWidth) {
            ctx.save();
            ctx.translate(t.x + TILE / 2, t.y + TILE / 2);
            ctx.rotate((t.deco[10] - 0.5) * 0.3);
            ctx.drawImage(guardian, -TILE / 2, -TILE / 2, TILE, TILE);
            ctx.restore();
          }
        }
      }
    }
  }
  // gifts (center inside the tile)
  if (gift.complete) {
    for (const g of giftPositions) {
      if (drawNow - g.bornAt < PATTERN_RENDER_DELAY) continue;
      if (
        g.x + TILE < visibleX ||
        g.x > visibleX + visibleW ||
        g.y + TILE < visibleY ||
        g.y > visibleY + visibleH
      )
        continue;
      const dx = g.x + TILE / 2 - mouse.x;
      const dy = g.y + TILE / 2 - mouse.y;
      if (dx * dx + dy * dy > RENDER_RADIUS * RENDER_RADIUS) continue;

      const img = g.golden ? goldGift : g.type === "tripmine" ? tripmine : gift;

      if (g.type === "tripmine") {
        const centerX = g.x + GIFT_SIZE / 2;
        const centerY = g.y + GIFT_SIZE / 2;

        const gradient = ctx.createRadialGradient(
          centerX,
          centerY,
          0,
          centerX,
          centerY,
          TILE * 1.5,
        );

        gradient.addColorStop(0, "rgba(255, 0, 255, 0.5)"); // strong purple center
        gradient.addColorStop(1, "rgba(255, 0, 255, 0)"); // fully transparent edge

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, TILE * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.drawImage(
        img,
        g.x + (TILE - GIFT_SIZE) / 2,
        g.y + (TILE - GIFT_SIZE) / 2,
        GIFT_SIZE,
        GIFT_SIZE,
      );
    }
  }

  if (showFloor) {
    const tileMap = new Map(
      floorTiles.map((tile) => [
        `${Math.round(tile.x)},${Math.round(tile.y)}`,
        tile,
      ]),
    );
    const hasGatePair = (x, y, dx, dy) => {
      const a = tileMap.get(`${Math.round(x)},${Math.round(y)}`);
      const b = tileMap.get(`${Math.round(x + dx)},${Math.round(y + dy)}`);
      return a?.wall[1] === 76 && b?.wall[1] === 76;
    };
    for (const t of floorTiles) {
      if (drawNow - t.bornAt < PATTERN_RENDER_DELAY) continue;
      if (
        t.x + TILE < visibleX ||
        t.x > visibleX + visibleW ||
        t.y + TILE < visibleY ||
        t.y > visibleY + visibleH
      )
        continue;
      const dx = t.x + TILE / 2 - mouse.x;
      const dy = t.y + TILE / 2 - mouse.y;
      if (dx * dx + dy * dy > RENDER_RADIUS * RENDER_RADIUS) continue;
      if (t.wall[0] && t.wall[1] == 56) {
        const cx = t.x + TILE / 2;
        const cy = t.y + TILE / 2;
        const blobs = [
          [0, 0, 1.15, "#035"],
          [-0.55, -0.45, 0.8, "#045"],
          [0.55, -0.45, 0.8, "#045"],
          [-0.55, 0.5, 0.8, "#055"],
          [0.55, 0.5, 0.8, "#055"],
          [0, -0.85, 0.72, "#055"],
          [0, 0.85, 0.72, "#045"],
          [-0.9, 0, 0.68, "#055"],
          [0.9, 0, 0.68, "#055"],
          [-0.75, -0.75, 0.55, "#065"],
          [0.75, -0.75, 0.55, "#065"],
          [-0.75, 0.75, 0.55, "#075"],
          [0.75, 0.75, 0.55, "#075"],
          [-0.45, -0.15, 0.7, "#075"],
          [0.45, -0.15, 0.7, "#075"],
          [-0.4, 0.35, 0.68, "#085"],
          [0.4, 0.35, 0.68, "#085"],
          [0, -0.45, 0.62, "#085"],
          [0, 0.45, 0.62, "#065"],
          [-0.2, -0.6, 0.5, "#095"],
          [0.2, -0.6, 0.5, "#095"],
          [0, 0, 0.5, "#0a5"],
        ];
        for (const [ox, oy, r, color] of blobs) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(cx + ox * TILE, cy + oy * TILE, r * TILE, 0, Math.PI * 2);
          ctx.fill();
        }
        // ctx.fillStyle = "#630";
        // ctx.beginPath();
        // ctx.arc(cx, cy, TILE * 0.18, 0, Math.PI * 2);
        // ctx.fill();
      }
      if (t.wall[0] && t.wall[1] == 66) {
        ctx.fillStyle = "#333";
        ctx.beginPath();
        ctx.moveTo(t.x + TILE * 0.5, t.y - TILE * 0.75);
        ctx.lineTo(t.x + TILE * 1.75, t.y + TILE * 0.5);
        ctx.lineTo(t.x + TILE * 0.5, t.y + TILE * 1.75);
        ctx.lineTo(t.x - TILE * 0.75, t.y + TILE * 0.5);
        ctx.closePath();
        ctx.fill();
        function roundRect(cx, cy, w, h, r, rot) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.moveTo(-w / 2 + r, -h / 2);
          ctx.lineTo(w / 2 - r, -h / 2);
          ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
          ctx.lineTo(w / 2, h / 2 - r);
          ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
          ctx.lineTo(-w / 2 + r, h / 2);
          ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
          ctx.lineTo(-w / 2, -h / 2 + r);
          ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
          ctx.closePath();
          ctx.fill();
          const grad = ctx.createRadialGradient(
            0,
            0,
            0,
            0,
            0,
            Math.max(w, h) * 0.5,
          );
          grad.addColorStop(0, "rgba(255,255,255,0)");
          grad.addColorStop(0.65, "rgba(0,0,0,0)");
          grad.addColorStop(1, "rgba(0,0,0,0.25)");
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.restore();
        }
        function rect(cx, cy, w, h, rot) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rot);
          ctx.fillRect(-w / 2, -h / 2, w, h);
          const grad = ctx.createRadialGradient(
            0,
            0,
            0,
            0,
            0,
            Math.max(w, h) * 0.5,
          );
          grad.addColorStop(0, "rgba(255,255,255,0)");
          grad.addColorStop(0.65, "rgba(0,0,0,0)");
          grad.addColorStop(1, "rgba(0,0,0,0.25)");
          ctx.fillStyle = grad;
          ctx.fillRect(-w / 2, -h / 2, w, h);
          ctx.restore();
        }
        // right leg
        ctx.fillStyle = "#555";
        rect(t.x + TILE * 0.9, t.y + TILE * 0, TILE * 0.5, TILE * 1.25, -0.3);
        // left arm
        ctx.fillStyle = "#555";
        rect(t.x - TILE * 0.1, t.y - TILE * 2.2, TILE * 0.5, TILE * 1.25, -0.2);
        // body
        ctx.fillStyle = "#666";
        rect(t.x + TILE * 0.5, t.y - TILE * 1.2, TILE * 1, TILE * 1.25, 0.1);
        // left leg
        ctx.fillStyle = "#777";
        rect(t.x + TILE * 0, t.y - TILE * 0.3, TILE * 0.5, TILE * 1.25, 0.05);
        // right arm
        ctx.fillStyle = "#777";
        rect(t.x + TILE * 1.3, t.y - TILE * 1, TILE * 0.5, TILE * 1.25, -0.1);
        // head
        ctx.fillStyle = "#777";
        roundRect(
          t.x + TILE * 0.7,
          t.y - TILE * 2.05,
          TILE * 0.6,
          TILE * 0.6,
          TILE * 0.2,
          0.5,
        );
        // gift
        ctx.fillStyle = "#505";
        rect(t.x - TILE * 0.3, t.y - TILE * 3.2, TILE * 0.75, TILE * 0.75, 0.2);
        ctx.fillStyle = "#606";
        rect(t.x - TILE * 0.25, t.y - TILE * 3.5, TILE * 0.85, TILE * 0.2, 0.2);
        // left bow loop
        ctx.strokeStyle = "#707";
        ctx.lineWidth = TILE * 0.05;
        ctx.save();
        ctx.translate(t.x - TILE * 0.35, t.y - TILE * 3.65);
        ctx.rotate(0.8);
        ctx.beginPath();
        ctx.ellipse(0, 0, TILE * 0.16, TILE * 0.08, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        // right bow loop
        ctx.save();
        ctx.translate(t.x - TILE * 0.1, t.y - TILE * 3.6);
        ctx.rotate(-0.3);
        ctx.beginPath();
        ctx.ellipse(0, 0, TILE * 0.16, TILE * 0.08, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (t.wall[1] === 76) {
        for (const [ox, oy, rot] of [
          [TILE * 2, 0, 0],
          [0, TILE * 2, Math.PI / 2],
        ]) {
          const other = tileMap.get(
            `${Math.round(t.x + ox)},${Math.round(t.y + oy)}`,
          );
          if (!other || other.wall[1] !== 76) continue;
          const isVertical = rot !== 0;
          const hasMate = isVertical
            ? hasGatePair(t.x + TILE, t.y, 0, TILE * 2) ||
              hasGatePair(t.x - TILE, t.y, 0, TILE * 2)
            : hasGatePair(t.x, t.y + TILE, TILE * 2, 0) ||
              hasGatePair(t.x, t.y - TILE, TILE * 2, 0);
          const isPrimary = isVertical
            ? hasGatePair(t.x + TILE, t.y, 0, TILE * 2)
            : hasGatePair(t.x, t.y + TILE, TILE * 2, 0);
          ctx.save();
          if (isPrimary) {
            ctx.save();
            const p0 = t.y + TILE + TILE * 0.7;
            const p1 = t.y + TILE - TILE * 0.35;
            const archY = (u) =>
              (1 - u) ** 2 * p0 + 2 * (1 - u) * u * p1 + u ** 2 * p0;
            const archAngle = (u) =>
              Math.atan2(2 * (p1 - p0) * (1 - 2 * u), TILE * 3);
            ctx.strokeStyle = "#aaa";
            ctx.lineWidth = TILE * 0.1;
            for (let i = 0; i < 3; i++) {
              const u = (i + 0.5) / 3;
              const px = isVertical
                ? t.x + TILE
                : t.x + TILE * 0.7 + i * TILE * 0.8;
              const py = isVertical
                ? t.y + TILE * 0.5 + i * TILE
                : archY(u) - TILE * 0.6 - Math.abs(i - 1) * TILE * 0.1;
              const s = TILE * 0.5;
              ctx.save();
              if (!isVertical) {
                ctx.translate(px, py);
                ctx.rotate(archAngle(u));
                ctx.beginPath();
                ctx.moveTo(-s, -s);
                ctx.lineTo(s, s);
                ctx.moveTo(s, -s);
                ctx.lineTo(-s, s);
                ctx.stroke();
              } else {
                ctx.beginPath();
                ctx.moveTo(px - s, py - s);
                ctx.lineTo(px + s, py + s);
                ctx.moveTo(px + s, py - s);
                ctx.lineTo(px - s, py + s);
                ctx.stroke();
              }
              ctx.restore();
            }
            const cx = isVertical ? t.x + TILE : t.x + TILE * 1.5;
            const cy = isVertical ? t.y + TILE * 1.5 : archY(0.5) - TILE * 0.6;
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
              const a = (i * Math.PI) / 4 - Math.PI / 2;
              const r = i % 2 === 0 ? TILE * 0.35 : TILE * 0.12;
              const px = cx + Math.cos(a) * r;
              const py = cy + Math.sin(a) * r;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
          ctx.save();
          if (isVertical) {
            ctx.fillStyle = "#888";
            ctx.fillRect(t.x + TILE * 0.35, t.y, TILE * 0.3, TILE * 3);
            if (!hasMate) {
              ctx.fillStyle = "#fff";
              ctx.beginPath();
              for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI) / 4 - Math.PI / 2;
                const r = i % 2 === 0 ? TILE * 0.2 : TILE * 0.07;
                const px = t.x + TILE / 2 + Math.cos(a) * r;
                const py = t.y + TILE * 1.5 + Math.sin(a) * r;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.fill();
            }
          } else {
            ctx.translate(t.x, t.y);
            const w = TILE * 3;
            const h = TILE;
            ctx.fillStyle = "#aaa";
            ctx.fillRect(0, h * 0.5, TILE * 0.3, h * 0.5);
            ctx.fillRect(w - TILE * 0.3, h * 0.5, TILE * 0.3, h * 0.5);
            ctx.fillStyle = "#888";
            ctx.beginPath();
            ctx.moveTo(0, h * 0.7);
            ctx.quadraticCurveTo(w / 2, -h * 0.35, w, h * 0.7);
            ctx.lineTo(w, h * 0.4);
            ctx.quadraticCurveTo(w / 2, -h * 0.6, 0, h * 0.4);
            ctx.closePath();
            ctx.fill();
            if (!hasMate) {
              ctx.fillStyle = "#fff";
              ctx.beginPath();
              for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI) / 4 - Math.PI / 2;
                const r = i % 2 === 0 ? TILE * 0.2 : TILE * 0.07;
                const px = w / 2 + Math.cos(a) * r;
                const py = -h * 0.1 + Math.sin(a) * r;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.fill();
            }
          }
          ctx.restore();
          break;
        }
      }
    }
  }

  ctx.setTransform(1, 0, 0, 1, camX, camY);
  if (showBorder) {
    const borderSize = TILE * 3;
    let gradient = ctx.createLinearGradient(0, 0, borderSize, 0);
    gradient.addColorStop(0, "rgba(255, 0, 0, 1)");
    gradient.addColorStop(1, "rgba(255, 0, 0, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, borderSize, WORLD_HEIGHT);

    gradient = ctx.createLinearGradient(
      WORLD_WIDTH - borderSize,
      0,
      WORLD_WIDTH,
      0,
    );
    gradient.addColorStop(0, "rgba(255, 0, 0, 0)");
    gradient.addColorStop(1, "rgba(255, 0, 0, 1)");
    ctx.fillStyle = gradient;
    ctx.fillRect(WORLD_WIDTH - borderSize, 0, borderSize, WORLD_HEIGHT);

    gradient = ctx.createLinearGradient(0, 0, 0, borderSize);
    gradient.addColorStop(0, "rgba(255, 0, 0, 1)");
    gradient.addColorStop(1, "rgba(255, 0, 0, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WORLD_WIDTH, borderSize);

    gradient = ctx.createLinearGradient(
      0,
      WORLD_HEIGHT - borderSize,
      0,
      WORLD_HEIGHT,
    );
    gradient.addColorStop(0, "rgba(255, 0, 0, 0)");
    gradient.addColorStop(1, "rgba(255, 0, 0, 1)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, WORLD_HEIGHT - borderSize, WORLD_WIDTH, borderSize);
  }
  if (showGrids) {
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    const stepX = WORLD_WIDTH / GRID_DIVS;
    const stepY = WORLD_HEIGHT / GRID_DIVS;
    for (let i = 1; i < GRID_DIVS; i++) {
      ctx.beginPath();
      ctx.moveTo(i * stepX, 0);
      ctx.lineTo(i * stepX, WORLD_HEIGHT);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * stepY);
      ctx.lineTo(WORLD_WIDTH, i * stepY);
      ctx.stroke();
    }
  }
}

/* ===== CAMERA + GAME LOGIC ===== */
function getLimits() {
  return {
    maxX: 0,
    maxY: 0,
    minX: viewport.clientWidth - WORLD_WIDTH,
    minY: viewport.clientHeight - WORLD_HEIGHT,
  };
}

window.addEventListener("mousemove", (e) => {
  mouse._clientX = e.clientX;
  mouse._clientY = e.clientY;
});

window.addEventListener("click", () => {
  if (!spectateMode) return;

  const spectateTargets = playersToDraw
    .filter(
      (player) =>
        player.id !== id &&
        Number.isFinite(player.pos?.x) &&
        Number.isFinite(player.pos?.y) &&
        (player.pos.x >= 1 || player.pos.y >= 1),
    )
    .sort((a, b) =>
      String(a.id).localeCompare(String(b.id), undefined, { numeric: true }),
    );
  if (spectateTargets.length === 0) return;

  const currentIndex = spectateTargets.findIndex(
    (player) => player.id === spectateTargetId,
  );
  const nextIndex =
    currentIndex < 0 ? 0 : (currentIndex + 1) % spectateTargets.length;
  spectateTargetId = spectateTargets[nextIndex].id;
  spectateTargetChangedAt = Date.now();
});

function updateCamera() {
  const w = viewport.clientWidth;
  const h = viewport.clientHeight;
  const cameraStartX = camX;
  const cameraStartY = camY;

  let vx = 0,
    vy = 0;

  let edgeFactorX = 0;
  let edgeFactorY = 0;

  MAX_SPEED =
    (25 + Math.min(25, collectedCount / 200)) *
    (panic[0] || permanentpanic ? 1.5 : 1) *
    (desireActive ? 1.5 : 1) *
    (carryMedal && !perseveranceActive ? 1.5 : 1) *
    1.5 ** boostWishCount;

  if (scorched && !wasdMode) {
    const cx = mouse._clientX - w * 0.5;
    const cy = mouse._clientY - h * 0.5;

    const len = Math.hypot(cx, cy) || 1;

    vx = -(cx / len) * MAX_SPEED;
    vy = -(cy / len) * MAX_SPEED;

    edgeFactorX = 1;
    edgeFactorY = 1;
  } else {
    if (!wasdMode) {
      cameraRadius = spaceHeld ? 0.49 : 0.4;
      if (mouse._clientX < w * cameraRadius) {
        vx = MAX_SPEED * (1 - mouse._clientX / (w * cameraRadius));
        edgeFactorX = 1 - mouse._clientX / (w * cameraRadius);
      } else if (mouse._clientX > w * (1 - cameraRadius)) {
        vx =
          -MAX_SPEED *
          ((mouse._clientX - w * (1 - cameraRadius)) / (w * cameraRadius));
        edgeFactorX =
          (mouse._clientX - w * (1 - cameraRadius)) / (w * cameraRadius);
      }

      if (mouse._clientY < h * cameraRadius) {
        vy = MAX_SPEED * (1 - mouse._clientY / (h * cameraRadius));
        edgeFactorY = 1 - mouse._clientY / (h * cameraRadius);
      } else if (mouse._clientY > h * (1 - cameraRadius)) {
        vy =
          -MAX_SPEED *
          ((mouse._clientY - h * (1 - cameraRadius)) / (h * cameraRadius));
        edgeFactorY =
          (mouse._clientY - h * (1 - cameraRadius)) / (h * cameraRadius);
      }
    } else {
      if (keysPressed["w"] || keysPressed["arrowup"]) {
        vy = MAX_SPEED * 0.667;
        edgeFactorY = 1;
      }
      if (keysPressed["s"] || keysPressed["arrowdown"]) {
        vy = -MAX_SPEED * 0.667;
        edgeFactorY = 1;
      }
      if (keysPressed["a"] || keysPressed["arrowleft"]) {
        vx = MAX_SPEED * 0.667;
        edgeFactorX = 1;
      }
      if (keysPressed["d"] || keysPressed["arrowright"]) {
        vx = -MAX_SPEED * 0.667;
        edgeFactorX = 1;
      }
      if (
        (keysPressed["w"] || keysPressed["arrowup"]) &&
        (keysPressed["s"] || keysPressed["arrowdown"])
      ) {
        vy = 0;
        edgeFactorY = 0;
      }
      if (
        (keysPressed["a"] || keysPressed["arrowleft"]) &&
        (keysPressed["d"] || keysPressed["arrowright"])
      ) {
        vx = 0;
        edgeFactorX = 0;
      }
      if (vx !== 0 || vy !== 0) {
        wasdLastDirX = vx;
        wasdLastDirY = vy;
      }
      if (scorched && vx === 0 && vy === 0) {
        vx = wasdLastDirX;
        vy = wasdLastDirY;
        edgeFactorX = vx !== 0 ? 1 : 0;
        edgeFactorY = vy !== 0 ? 1 : 0;
      }
    }
  }

  const edgeFactor = Math.max(edgeFactorX, edgeFactorY);
  let edgeMultiplier = 1;
  if (reducedMotion) {
    edgeMultiplier = drunkCamera ? 1 : 0.5;
  } else {
    edgeMultiplier = drunkCamera ? 1.5 : 1;
  }

  let aggroMagnet = 0;
  for (const d of entityCounts.values()) aggroMagnet += d.count;
  let debuffMagnet = 0;
  if (scorched) debuffMagnet += 1;
  if (slowness) debuffMagnet += 1;
  if (bellHit.count >= 3) debuffMagnet += 1;
  if (gravityTime[0] > 0) debuffMagnet += 1;

  dynamicHitRadius =
    HIT_RADIUS *
    lagFactor *
    (1 + edgeFactor * edgeMultiplier * 0.5) *
    Math.min(1.5, 1 + aggroMagnet / 52) *
    (1 + debuffMagnet / 8) *
    (panic[0] || permanentpanic ? 1.5 : 1) *
    (desireActive ? 1.5 : 1) *
    1.5 ** boostWishCount;

  if (lastTouchedIce && performance.now() - lastTouchedIce > 1000) {
    lastTouchedIce = null;
    iceEffect = false;
  }

  if (!spectateMode) {
    const motionScale = reducedMotion ? 0.5 : 1;
    const slowScale = slowness ? 0.333 : 1;
    const settingScale = settingsPanel.style.display === "block" ? 0.01 : 1;
    const disableCollectScale = disableCollect ? 0.01 : 1;
    const extremeScale = hardMode ? 0.667 : 1;
    const ultrafastScale = ultrafastmode ? 3 : 1;
    const higherGravityScale = higherGravity[0] ? 0.667 : 1;
    isCursorOnFloor();
    if (iceEffect) {
      camVX +=
        vx *
        motionScale *
        slowScale *
        settingScale *
        voidScale *
        seamineScale *
        grindrailScale *
        wallScale *
        pillarGazeScale *
        disableCollectScale *
        speedBoostScale *
        extremeScale *
        ultrafastScale *
        spaceHeldScale *
        higherGravityScale *
        0.1;
      camVY +=
        vy *
        motionScale *
        slowScale *
        settingScale *
        voidScale *
        seamineScale *
        grindrailScale *
        wallScale *
        pillarGazeScale *
        disableCollectScale *
        speedBoostScale *
        extremeScale *
        ultrafastScale *
        spaceHeldScale *
        higherGravityScale *
        0.1;
    } else {
      camX +=
        vx *
        motionScale *
        slowScale *
        settingScale *
        voidScale *
        seamineScale *
        grindrailScale *
        wallScale *
        pillarGazeScale *
        disableCollectScale *
        speedBoostScale *
        extremeScale *
        ultrafastScale *
        spaceHeldScale *
        higherGravityScale;
      camY +=
        vy *
        motionScale *
        slowScale *
        settingScale *
        voidScale *
        seamineScale *
        grindrailScale *
        wallScale *
        pillarGazeScale *
        disableCollectScale *
        speedBoostScale *
        extremeScale *
        ultrafastScale *
        spaceHeldScale *
        higherGravityScale;
    }
    // camera smoothing
    camX += camVX;
    camY += camVY;
    camVX *= iceEffect ? 0.96 : 0.88;
    camVY *= iceEffect ? 0.96 : 0.88;
  } else {
    const spectateTargets = playersToDraw
      .filter(
        (player) =>
          player.id !== id &&
          Number.isFinite(player.pos?.x) &&
          Number.isFinite(player.pos?.y) &&
          (player.pos.x >= 1 || player.pos.y >= 1),
      )
      .sort((a, b) =>
        String(a.id).localeCompare(String(b.id), undefined, { numeric: true }),
      );

    if (spectateTargets.length === 0) {
      spectateTargetId = null;
      spectateTargetChangedAt = 0;
      camVX = 0;
      camVY = 0;
    } else {
      const now = Date.now();
      let target = spectateTargets.find(
        (player) => player.id === spectateTargetId,
      );
      if (!target || now - spectateTargetChangedAt >= 10000) {
        const currentIndex = spectateTargets.findIndex(
          (player) => player.id === spectateTargetId,
        );
        const nextIndex =
          currentIndex < 0 ? 0 : (currentIndex + 1) % spectateTargets.length;
        target = spectateTargets[nextIndex];
        spectateTargetId = target.id;
        spectateTargetChangedAt = now;
      }

      const targetX = target.pos.x + camX;
      const targetY = target.pos.y + camY;
      const desiredVX = w * 0.5 - targetX;
      const desiredVY = h * 0.5 - targetY;
      camX += desiredVX * 0.1;
      camY += desiredVY * 0.1;
      camVX = 0;
      camVY = 0;
    }
  }

  const lim = getLimits();
  let requestedCamX = camX;
  let requestedCamY = camY;
  if (wasdMode && wasdCursorOffsetX !== 0) {
    const delta = requestedCamX - cameraStartX;
    if (wasdCursorOffsetX * delta > 0) {
      const absorbed = Math.min(Math.abs(wasdCursorOffsetX), Math.abs(delta));
      wasdCursorOffsetX -= Math.sign(wasdCursorOffsetX) * absorbed;
      requestedCamX =
        cameraStartX + Math.sign(delta) * (Math.abs(delta) - absorbed);
      camVX = 0;
    }
  }
  if (wasdMode && wasdCursorOffsetY !== 0) {
    const delta = requestedCamY - cameraStartY;
    if (wasdCursorOffsetY * delta > 0) {
      const absorbed = Math.min(Math.abs(wasdCursorOffsetY), Math.abs(delta));
      wasdCursorOffsetY -= Math.sign(wasdCursorOffsetY) * absorbed;
      requestedCamY =
        cameraStartY + Math.sign(delta) * (Math.abs(delta) - absorbed);
      camVY = 0;
    }
  }
  const clampedCamX = Math.max(lim.minX, Math.min(lim.maxX, requestedCamX));
  const clampedCamY = Math.max(lim.minY, Math.min(lim.maxY, requestedCamY));
  if (wasdMode) {
    wasdCursorOffsetX = Math.max(
      -w / 2,
      Math.min(w / 2, wasdCursorOffsetX + clampedCamX - requestedCamX),
    );
    wasdCursorOffsetY = Math.max(
      -h / 2,
      Math.min(h / 2, wasdCursorOffsetY + clampedCamY - requestedCamY),
    );
  } else {
    wasdCursorOffsetX = 0;
    wasdCursorOffsetY = 0;
  }
  camX = clampedCamX;
  camY = clampedCamY;

  const previousSpaceHeld = spaceHeld;
  if (spaceKeyHeld && !wasdMode) {
    const centerX = -camX + w / 2;
    const centerY = -camY + h / 2;
    const minX = w / 2 + 1;
    const maxX = WORLD_WIDTH - w / 2 - 1;
    const minY = h / 2 + 1;
    const maxY = WORLD_HEIGHT - h / 2 - 1;
    const safelyInside =
      centerX > minX && centerX < maxX && centerY > minY && centerY < maxY;
    const atEdge =
      centerX <= minX || centerX >= maxX || centerY <= minY || centerY >= maxY;
    if (spaceHeld ? atEdge : safelyInside) spaceHeld = !spaceHeld;
  } else {
    spaceHeld = false;
  }
  if (spaceHeld !== previousSpaceHeld) shiftlockEase = 0;
  if (drunkCamera) {
    const t = performance.now() * 0.002;
    camX += Math.sin(t * 1.3) * 2;
    camY += Math.cos(t * 1.7) * 2;
  }
  // canvas.style.transform = `translate(${camX}px, ${camY}px)`;
  // entityCanvas.style.transform = `translate(${camX}px, ${camY}px)`;
  // entityCanvas2.style.transform = `translate(${camX}px, ${camY}px)`;
  canvas.style.left = "0px";
  canvas.style.top = "0px";
  entityCanvas.style.left = "0px";
  entityCanvas.style.top = "0px";
  entityCanvas2.style.left = "0px";
  entityCanvas2.style.top = "0px";
  // entityCanvas.style.left = `${-camX}px`;
  // entityCanvas.style.top = `${-camY}px`;
  // entityCanvas2.style.left = `${-camX}px`;
  // entityCanvas2.style.top = `${-camY}px`;
  if (SHAKE) {
    canvas.style.rotate = `${-0.05 + Math.random() * 0.1}deg`;
    entityCanvas.style.rotate = `${-0.05 + Math.random() * 0.1}deg`;
    entityCanvas2.style.rotate = `${-0.05 + Math.random() * 0.1}deg`;
  }

  // mouseWorld = screenToWorld(mouseX, mouseY);

  // cursor spreads infection while slowed
  if (slowness) {
    const now = performance.now();

    if (now - lastCursorInfectAt > 120) {
      fleshPositions.add({
        x: mouse.x,
        y: mouse.y,
        until: now + 18750,
        fromFlesh: false,
      });

      lastCursorInfectAt = now;
    }
  }

  const bonusGifts = new Set();
  const insidePylonAt = (x, y) =>
    pylonLocations.some(
      (py) =>
        x >= py[0] - (27 * TILE) / 2 &&
        x < py[0] + (27 * TILE) / 2 &&
        y >= py[1] - (27 * TILE) / 2 &&
        y < py[1] + (27 * TILE) / 2,
    );
  const giftValue = (g) =>
    (g.golden ? 4 : 1) *
    (Math.floor(giftMultiplier) + (Math.random() < giftMultiplier % 1 ? 1 : 0));
  const clearGiftPattern = (g) => {
    const p = patternsState.get(`${g.sx},${g.sy}`);
    if (!p || p.giftsLeft <= 0) return;
    p.giftsLeft--;
    if (p.giftsLeft !== 0) return;
    p.cleared = true;
    if (p.fannyPack && !p.fannyPackBonusAwarded) {
      p.fannyPackBonusAwarded = true;
      playSound("./ASSET/Sound/Global/AllGoldGifts.ogg");
      let bonus = 0;
      for (const gift of p.gifts) {
        if (gift.type === "tripmine") continue;
        bonus += giftValue(gift);
      }
      collectedCount += bonus * (corrosionActive ? 4 : 2);
      for (const tile of p.tiles) {
        tile.fannyPackCleared = true;
      }
      if (latestCollectedCount >= 10000 && latestCollectedCount <= 12500) {
        counterEl.textContent = `Gift(s) Collected: ${-12500 + Math.floor(Math.random() * 25000)}`;
        lvlEl.textContent = "lvl 100";
      } else {
        counterEl.textContent = `Gift(s) Collected: ${collectedCount}`;
        lvlEl.textContent = `Lvl ${Math.floor(latestCollectedCount / 100)}`;
      }
      ENTITY_SPAWN();
    }
  };

  /* collect gifts */
  for (let i = giftPositions.length - 1; i >= 0; i--) {
    const g = giftPositions[i];
    if (!g || !mouse) return;
    if (bonusGifts.has(g)) continue;
    const dx = g.x + TILE / 2 - mouse.x;
    const dy = g.y + TILE / 2 - mouse.y;

    const radius = g.type === "tripmine" ? GIFT_SIZE * 0.5 : dynamicHitRadius;
    const withinRadius = dx * dx + dy * dy < radius * radius;

    if (g.type === "tripmine") {
      if (!withinRadius) {
        g.tripmineEnteredAt = null;
      } else {
        if (g.tripmineEnteredAt == null)
          g.tripmineEnteredAt = performance.now();
        if (performance.now() - g.tripmineEnteredAt < 50) continue;
      }
    }

    if (withinRadius) {
      const lowGravChance = Math.random() < 0.5;
      if ((!lowerGravity[0] || lowGravChance) && !spectateMode) removeGift(g);

      const insidePylon = insidePylonAt(mouse.x, mouse.y);

      if (g.type === "tripmine") {
        if (!insidePylon) {
          tripmineExplosion = {
            x: g.x + TILE / 2,
            y: g.y + TILE / 2,
            t: performance.now(),
          };
          playSound("./ASSET/Sound/Enemies/Tripmine/subspace-tripmine.mp3");
        }
        continue;
      }

      const value = giftValue(g);
      if (
        !disableCollect &&
        !insidePylon &&
        !stopCollect[0] &&
        !spectateMode &&
        (!lowerGravity[0] || lowGravChance)
      ) {
        if (collectedCount >= 2000 || idolbuff) {
          idolCount++;
          if (idolCount >= (idolbuff ? 1 : 100) || Math.random() < 0.01) {
            idolCount = 0;
            playSound("./ASSET/Sound/Global/GiftIdol_Collect.ogg");
            const bonusCandidates = giftPositions
              .filter(
                (candidate) =>
                  candidate &&
                  !bonusGifts.has(candidate) &&
                  candidate.type !== "tripmine" &&
                  !insidePylonAt(
                    candidate.x + TILE / 2,
                    candidate.y + TILE / 2,
                  ),
              )
              .map((candidate) => ({
                gift: candidate,
                dist:
                  (candidate.x + TILE / 2 - mouse.x) ** 2 +
                  (candidate.y + TILE / 2 - mouse.y) ** 2,
              }))
              .sort((a, b) => a.dist - b.dist)
              .slice(0, 9);
            for (const { gift } of bonusCandidates) {
              bonusGifts.add(gift);
              collectedCount += giftValue(gift);
              clearGiftPattern(gift);
            }
            const idolTime = performance.now();
            const originX = g.x + TILE / 2;
            const originY = g.y + TILE / 2;
            for (const { gift } of bonusCandidates) {
              idolLines.push({
                x1: originX,
                y1: originY,
                x2: gift.x + TILE / 2,
                y2: gift.y + TILE / 2,
                t: idolTime,
              });
            }
          }
        }
        collectedCount += value;
        if (performance.now() - lastGiftCollectSound >= 100) {
          lastGiftCollectSound = performance.now();
          if (g.golden) {
            if (Math.random() > 0.00001) {
              playSound("./ASSET/Sound/Global/GoldGiftCollect.ogg");
            } else {
              playSound("./ASSET/Sound/Global/RareGoldGiftCollect.ogg");
            }
          } else {
            playSound("./ASSET/Sound/Global/GiftCollect.ogg");
          }
        }
      }
      if (latestCollectedCount >= 10000 && latestCollectedCount <= 12500) {
        counterEl.textContent = `Gift(s) Collected: ${-12500 + Math.floor(Math.random() * 25000)}`;
        lvlEl.textContent = `lvl 100`;
      } else {
        counterEl.textContent = `Gift(s) Collected: ${collectedCount}`;
        lvlEl.textContent = `Lvl ${Math.floor(latestCollectedCount / 100)}`;
      }

      ENTITY_SPAWN();

      clearGiftPattern(g);
    }
  }
  if (bonusGifts.size > 0) {
    for (const g of bonusGifts) removeGift(g);
    bonusGifts.clear();
  }
  if (collectedCount >= 100 && settingsEnabled) {
    settingsBtn.style.opacity = "0";
    settingsBtn.style.pointerEvents = "none";
    settingsEnabled = false;
    settingsPanel.style.display = "none";
  }

  /* despawn cleared patterns */
  const despawnR2 = DESPAWN_RADIUS * DESPAWN_RADIUS;
  for (const p of [...patternsState.values()]) {
    if (!p.cleared || p.collapsing) continue;
    const dx = (p.sx * SUPER_TILE + SUPER_TILE / 2) * TILE - mouse.x;
    const dy = (p.sy * SUPER_TILE + SUPER_TILE / 2) * TILE - mouse.y;
    if (dx * dx + dy * dy > despawnR2) destroyPattern(p);
  }

  /* regenerate empty slots (THROTTLED + BUDGETED) */
  const now = performance.now();

  // Clean expired zones
  for (let i = cleanseZones.length - 1; i >= 0; i--) {
    if (cleanseZones[i].expiresAt <= now) {
      cleanseZones.splice(i, 1);
    }
  }

  if (now - lastRegenTime > REGEN_INTERVAL) {
    lastRegenTime = now;
    ensurePatternCaches();

    const current3x3 = countPatterns(9);
    if (current3x3 < 5) forceSpawn3x3(mouse);
    const currentHighrise = countPatterns(15);
    if (highriseEnabled && currentHighrise < 5) {
      forceSpawnHighrise(mouse);
    } else if (!highriseEnabled) {
      for (const p of [...patternsState.values()]) {
        if (p.collapsing) continue;
        if (p.pattern[0].length == 45 && p.pattern.length == 45) {
          destroyPattern(p);
          break;
        }
      }
    }

    let regenLeft = REGEN_BUDGET;
    const { minSX, maxSX, minSY, maxSY } = superRangeFromRadius(
      mouse.x,
      mouse.y,
      RESPAWN_RADIUS,
    );
    const respawnR2 = RESPAWN_RADIUS * RESPAWN_RADIUS;
    const pool = buildSelectionPool(pickPatternsBySize(PATTERNS));
    const touching = [];
    const isolated = [];

    for (let sy = minSY; sy <= maxSY; sy++) {
      for (let sx = minSX; sx <= maxSX; sx++) {
        if (superOccupied[sy][sx]) continue;

        const c = patternCenter(sx, sy);
        const dx = c.x - mouse.x;
        const dy = c.y - mouse.y;
        if (dx * dx + dy * dy > respawnR2) continue;

        (hasNeighbor(sx, sy) ? touching : isolated).push({ sx, sy });
      }
    }

    for (const slots of [touching, isolated]) {
      for (const slot of slots) {
        if (regenLeft <= 0) break;
        const chosen = choosePattern(pool, slot.sx, slot.sy);
        if (chosen) {
          placeSuper(
            slot.sx,
            slot.sy,
            chosen.pattern,
            GiftPatterns.includes(chosen.base),
          );
          markPatternUsed(chosen.base);
          regenLeft--;
        }
      }
    }
  }
}
function updateScorchBurnSound() {
  let inRange = false;
  for (const t of floorTiles) {
    if (!t.highrise[0] || t.highrise[1] != 38) continue;
    const dx = Math.max(t.x - mouse.x, 0, mouse.x - (t.x + TILE));
    const dy = Math.max(t.y - mouse.y, 0, mouse.y - (t.y + TILE));
    if (dx * dx + dy * dy <= 1000 * 1000) {
      inRange = true;
      break;
    }
  }

  if (inRange && !scorchBurnSoundStop) {
    scorchBurnSoundStop = playSound(
      "./ASSET/Sound/Global/Scorchedearth_burning.mp3",
      1,
      undefined,
      undefined,
      () => {
        scorchBurnSoundStop = null;
      },
    );
  } else if (!inRange && scorchBurnSoundStop) {
    scorchBurnSoundStop();
    scorchBurnSoundStop = null;
  }
}
/* ===== LOOP ===== */
function loop(now) {
  // limit FPS to ~30
  if (!loop.lastTime) loop.lastTime = now;
  const dt = (now - loop.lastTime) / 1000;

  // only update ~30fps
  // const FRAME_TIME = 1;
  const FRAME_TIME = 33.333;
  if (now - loop.lastTime < FRAME_TIME) {
    requestAnimationFrame(loop);
    return;
  }

  loop.lastTime = now;

  ensurePatternCaches();

  if (dies) {
    requestAnimationFrame(loop);
    return;
  }

  resizeCanvas();
  updateCamera();
  updateMouseWorld(canvas, camX, camY);
  if (wasdMode && (wasdCursorOffsetX || wasdCursorOffsetY)) {
    mouse.x = Math.max(
      0,
      Math.min(
        WORLD_WIDTH,
        -camX + viewport.clientWidth / 2 + wasdCursorOffsetX,
      ),
    );
    mouse.y = Math.max(
      0,
      Math.min(
        WORLD_HEIGHT,
        -camY + viewport.clientHeight / 2 + wasdCursorOffsetY,
      ),
    );
  }
  drawGrid();
  const cleanupR2 = DESPAWN_RADIUS * DESPAWN_RADIUS;
  for (const p of [...patternsState.values()]) {
    if (p.collapsing || p.isHighrise || !p.hasConnectors) continue;
    const dx = (p.sx * SUPER_TILE + SUPER_TILE / 2) * TILE - mouse.x;
    const dy = (p.sy * SUPER_TILE + SUPER_TILE / 2) * TILE - mouse.y;
    if (dx * dx + dy * dy > cleanupR2) continue;
    if (!hasNeighbor(p.sx, p.sy, p.pw, p.ph)) continue;
    if (countPatternConnections(p) > 0) continue;
    if (p.isPassage && p.passageGoldPattern) {
      passageGoldPattern += 1;
      changePatterns("passage");
      ROTATED_PATTERNS = PATTERNS.map((base) => {
        const r0 = base;
        const r1 = rotateMatrix90(r0);
        const r2 = rotateMatrix90(r1);
        const r3 = rotateMatrix90(r2);
        return [r0, r1, r2, r3];
      });
    }
    destroyPattern(p);
  }

  entityCtx.setTransform(1, 0, 0, 1, 0, 0);
  entityCtx2.setTransform(1, 0, 0, 1, 0, 0);
  entityCtx.translate(camX, camY);
  entityCtx2.translate(camX, camY);
  entityHost.update(dt);
  entityHost.draw();
  if (esp) drawESP(ctx);

  if (collectedCount > latestCollectedCount)
    latestCollectedCount = collectedCount;

  if (collectedCount < latestCollectedCount && !debtAltar) {
    debtAltar = spawnAltarPurgatory(entityHost, hardMode);
  } else if (collectedCount >= latestCollectedCount && debtAltar) {
    debtAltar();
    debtAltar = null;
  }

  const cam = getCameraPos();
  const screenX = cam.x;
  const screenY = cam.y;
  const w = window.innerWidth;
  const h = window.innerHeight;

  const displayMultiplier =
    giftMultiplier >= 1
      ? Math.ceil(giftMultiplier * 10) / 10
      : Math.floor(giftMultiplier * 10) / 10;
  document.getElementById("entity-panel-multiplier").innerHTML =
    `${displayMultiplier}x`;

  // music
  if (!lobbyMusic) {
    let rand = Math.random();
    lobbyMusic = playSound(
      rand < 0.333
        ? "./ASSET/Sound/Music/Voidbound.mp3"
        : rand < 0.667
          ? "./ASSET/Sound/Music/Your_New_Prision.mp3"
          : "./ASSET/Sound/Music/Nullscape.ogg",
      1,
      { start: 0, end: 1 },
      true,
      () => {
        lobbyMusic = null;
      },
      false,
    );
  }
  if (forceCelestialMusic && startCelestialMusic && !celestialMusic) {
    celestialMusic = playSound(
      "./ASSET/Sound/Music/It_Doesn't_End_Here.mp3",
      1,
      { start: 0, end: 1 },
      true,
      () => {
        celestialMusic = null;
      },
      false,
    );
  }
  if (collectedCount >= 100 && !stopMusic) {
    lobbyMusic();
    playNextMusic();
  }
  if (
    currentMusic &&
    currentMusic.end !== 0 &&
    collectedCount > currentMusic.end
  ) {
    playNextMusic();
  }

  //shiftlock
  shiftlockEase += 0.133;
  if (shiftlockEase > 1) shiftlockEase = 1;
  if (spaceHeld || wasdMode || shiftlockEase < 1) {
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 12, 0, Math.PI * 2);
    ctx.stroke();
    const tInner = 12;
    const tOuter = 18;
    const tX = [0, 0, -1, 1];
    const tY = [-1, 1, 0, 0];
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(mouse.x + tX[i] * tInner, mouse.y + tY[i] * tInner);
      ctx.lineTo(mouse.x + tX[i] * tOuter, mouse.y + tY[i] * tOuter);
      ctx.stroke();
    }
    if (!wasdMode) {
      const dotX = mouse._clientX - camX;
      const dotY = mouse._clientY - camY;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 4, 0, Math.PI * 2);
      ctx.fillStyle = "white";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(mouse.x, mouse.y);
      ctx.lineTo(dotX, dotY);
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // simple cursor
  if (accurateCursor || spaceHeld || wasdMode || shiftlockEase < 1) {
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
  }

  // hitradius
  if (
    Number.isFinite(mouse.x) &&
    Number.isFinite(mouse.y) &&
    Number.isFinite(dynamicHitRadius)
  ) {
    const g = ctx.createRadialGradient(
      mouse.x,
      mouse.y,
      0,
      mouse.x,
      mouse.y,
      dynamicHitRadius,
    );
    g.addColorStop(0, "rgba(0, 0, 255, 0)");
    g.addColorStop(1, `rgba(0, 0, 255, 0.25)`);
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, dynamicHitRadius - GIFT_SIZE / 2, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
  }

  // shield
  if (
    shieldBroken[0] ||
    shieldBroken[1] ||
    shieldBroken[2] ||
    shieldBroken[3] ||
    shieldBroken[4]
  ) {
    const size = TILE * (1 + Math.random());
    const shieldg = ctx.createRadialGradient(
      mouse.x,
      mouse.y,
      0,
      mouse.x,
      mouse.y,
      size,
    );
    shieldg.addColorStop(0, "rgba(255, 0, 0, 0)");
    shieldg.addColorStop(
      1,
      `rgba(${128 + Math.floor(Math.random() * 128)}, 0, 0, 0.5)`,
    );
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, size - GIFT_SIZE / 2, 0, Math.PI * 2);
    ctx.fillStyle = shieldg;
    ctx.fill();
  } else if (
    shieldActive[0] ||
    shieldActive[1] ||
    shieldActive[2] ||
    shieldActive[3] ||
    shieldActive[4]
  ) {
    const shieldg = ctx.createRadialGradient(
      mouse.x,
      mouse.y,
      0,
      mouse.x,
      mouse.y,
      TILE,
    );
    if (shieldActive[4]) {
      shieldg.addColorStop(0, "#ffffff00");
      shieldg.addColorStop(1, `#ffffff`);
    } else if (shieldActive[3]) {
      shieldg.addColorStop(0, "#ffff0000");
      shieldg.addColorStop(1, `#ffff00`);
    } else if (shieldActive[2]) {
      shieldg.addColorStop(0, "#00ff0000");
      shieldg.addColorStop(1, `#00ff00`);
    } else if (shieldActive[1]) {
      shieldg.addColorStop(0, "#a834eb00");
      shieldg.addColorStop(1, `#a834eb`);
    } else if (shieldActive[0]) {
      shieldg.addColorStop(0, "#00ffff00");
      shieldg.addColorStop(1, `#00ffff`);
    }
    ctx.fillStyle = shieldg;
    ctx.beginPath();
    ctx.arc(
      mouse.x,
      mouse.y,
      (TILE - GIFT_SIZE / 2) * (1 - (now % 1000) / 1000),
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.beginPath();
    ctx.arc(
      mouse.x,
      mouse.y,
      (TILE - GIFT_SIZE / 2) * (1 - ((now + 500) % 1000) / 1000),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  if (shieldLostMsg[1] > 0) {
    shieldLostMsg[1]--;
    // jesus
    if (jesus) {
      if (shieldLostMsg[1] - 177 > 0 && !vineBoom) {
        vineBoom = playSound(
          "./ASSET/Sound/Global/vine-boom.mp3",
          undefined,
          undefined,
          undefined,
          () => {
            vineBoom = null;
          },
        );
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, (shieldLostMsg[1] - 150) / 30);
      ctx.drawImage(
        jesusImg,
        -camX,
        -camY,
        window.innerWidth,
        window.innerHeight,
      );
      ctx.restore();
    } else {
      if (shieldLostMsg[1] - 177 > 0 && !vineBoom) {
        vineBoom = playSound(
          "./ASSET/Sound/Global/Shield_Break.ogg",
          undefined,
          undefined,
          undefined,
          () => {
            vineBoom = null;
          },
        );
      }
    }
    ctx.save();
    const boxHeight = 100;
    const boxX = cam.x + w * 0.25;
    const boxY = cam.y + h - boxHeight * 1.5;
    const shieldCount = shieldActive.filter(
      (_, i) => shieldActive[i] && !shieldBroken[i],
    ).length;
    let text = `Shield lost to ${shieldLostMsg[0]}`;
    let text2 =
      shieldCount > 0
        ? `${shieldCount} Shield remaining.`
        : `No shields remaining.`;

    ctx.globalAlpha = Math.min(1, shieldLostMsg[1] / 30);
    ctx.fillStyle = `#0a3cff80`;
    ctx.fillRect(boxX, boxY, w * 0.5, boxHeight);
    ctx.strokeStyle = `#0a3cff`;
    ctx.strokeRect(boxX, boxY, w * 0.5, boxHeight);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 2;
    ctx.font = "30px sans-serif";
    ctx.fillStyle = "#f00";
    ctx.strokeText(text, boxX + w * 0.25, boxY + boxHeight / 2 - 15);
    ctx.fillText(text, boxX + w * 0.25, boxY + boxHeight / 2 - 15);
    ctx.font = "20px sans-serif";
    ctx.fillStyle = "#0ff";
    ctx.strokeText(text2, boxX + w * 0.25, boxY + boxHeight / 2 + 20);
    ctx.fillText(text2, boxX + w * 0.25, boxY + boxHeight / 2 + 20);
    ctx.restore();
  }

  // scorched
  updateScorchBurnSound();
  if (Number.isFinite(mouse.x) && Number.isFinite(mouse.y) && scorched) {
    const g = ctx.createRadialGradient(
      mouse.x,
      mouse.y,
      0,
      mouse.x,
      mouse.y,
      50,
    );
    g.addColorStop(0, `rgba(255, 64, 0, ${0.25 + Math.random() * 0.25})`);
    g.addColorStop(1, `rgba(255, 64, 0, 0)`);
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 50, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ctx.fillStyle = "rgba(255, 64, 0, 0.2)";
    ctx.fillRect(screenX, screenY, w, h);
    ctx.restore();
  }

  // lag detection
  const dx = mouse.x - prevMouseWorld.x;
  const dy = mouse.y - prevMouseWorld.y;
  const dist = Math.hypot(dx, dy);
  const TELEPORT_THRESHOLD = TILE * 2;
  if (dist > TELEPORT_THRESHOLD) {
    lagDebt += (dist / TELEPORT_THRESHOLD) * 0.15;
  } else {
    lagDebt -= 0.08;
  }
  lagDebt = Math.max(0, Math.min(lagDebt, 1));
  lagFactor = 1 + lagDebt * 0.5;
  prevMouseWorld.x = mouse.x;
  prevMouseWorld.y = mouse.y;

  // tripmine explosion
  if (tripmineExplosion) {
    const age = performance.now() - tripmineExplosion.t;
    const r = TILE * (4 + age * 0.04);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    const g = ctx.createRadialGradient(
      tripmineExplosion.x,
      tripmineExplosion.y,
      0,
      tripmineExplosion.x,
      tripmineExplosion.y,
      r,
    );

    g.addColorStop(0, "rgba(255, 0, 255, 0.5)");
    g.addColorStop(1, "rgba(255, 0, 255, 0.1)");

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(tripmineExplosion.x, tripmineExplosion.y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    if (age > 80) {
      tripmineExplosion = null;
      death("Tripmine", "#FF00FF");
    }
  }

  if (idolLines.length > 0) {
    ctx.save();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    for (let i = idolLines.length - 1; i >= 0; i--) {
      const line = idolLines[i];
      const age = performance.now() - line.t;
      if (age >= 250) {
        idolLines.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = 1 - age / 250;
      ctx.beginPath();
      ctx.moveTo(line.x1, line.y1);
      ctx.lineTo(line.x2, line.y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  heavyCorruptContact = false;
  for (const f of [...fleshContactPositions]) {
    if (f.until <= now) {
      fleshContactPositions.delete(f);
      continue;
    }
    const dx = mouse.x - f.x;
    const dy = mouse.y - f.y;
    if (dx * dx + dy * dy <= f.radius * f.radius) {
      heavyCorruptContact = true;
      break;
    }
  }
  updateCorruptionState();

  // panic
  if (panic[0] || permanentpanic || immunedebuff) {
    clearTimeout(scorchedTimeout);
    scorched = false;
    scorchedTime = 0;
    scorchedTimeout = null;
    scorchedSound();
    scorchedSound = null;
    if (bellHit.count > 2) bellHit.count -= 1;
    slowness = false;
    heavyCorrupt = false;
    slownessTime = 0;
    slownessCooldown = false;
  }

  // medal
  if (lastMedalState && !carryMedal) {
    lastMedalState = false;
    if (!disableCollect || !spectateMode) {
      lastMedalAmount += 50;
      collectedCount += lastMedalAmount * (perseveranceActive ? 2 : 1);
    }
    if (latestCollectedCount >= 10000 && latestCollectedCount <= 12500) {
      counterEl.textContent = `Gift(s) Collected: ${-12500 + Math.floor(Math.random() * 25000)}`;
      lvlEl.textContent = `lvl 100`;
    } else {
      counterEl.textContent = `Gift(s) Collected: ${collectedCount}`;
      lvlEl.textContent = `Lvl ${Math.floor(latestCollectedCount / 100)}`;
    }
    ENTITY_SPAWN();
  } else if (!lastMedalState && carryMedal) {
    lastMedalState = true;
  }

  // gravity
  gravityTime[0] -= 0.033;
  if (gravityTime[0] < 0) {
    gravityTime[0] = 0;
    higherGravity[0] = false;
    lowerGravity[0] = false;
  }
  if (lowerGravity[0]) {
    ctx.save();
    ctx.fillStyle = "rgba(255, 0, 255, 0.1)";
    ctx.fillRect(screenX, screenY, w, h);
    ctx.restore();
  } else if (higherGravity[0]) {
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 255, 0.1)";
    ctx.fillRect(screenX, screenY, w, h);
    ctx.restore();
  }

  // slowness
  if (slowness) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 0, 0, ${heavyCorrupt ? 0.2 : 0.1})`;
    ctx.fillRect(screenX, screenY, w, h);
    ctx.restore();
  }
  masterVolumeOpacity -= 0.033;
  if (masterVolumeOpacity < 0) masterVolumeOpacity = 0;
  document.getElementById("volume-adjustment").style.opacity =
    masterVolumeOpacity;
  seamineScale += 0.025;
  if (seamineScale > 1) seamineScale = 1;
  abilityCooldown--;
  if (abilityCooldown < 0) abilityCooldown = 0;
  speedBoostScale -= 0.033;
  if (speedBoostScale < 1) speedBoostScale = 1;
  const spaceChange = 0.033;
  spaceHeldScale +=
    spaceHeldScale < (spaceHeld || wasdMode ? 1.5 : 1)
      ? spaceChange
      : spaceHeldScale > (spaceHeld || wasdMode ? 1.5 : 1)
        ? -spaceChange
        : 0;
  if (
    Math.abs(spaceHeldScale - (spaceHeld || wasdMode ? 1.5 : 1)) < spaceChange
  )
    spaceHeldScale = spaceHeld || wasdMode ? 1.5 : 1;
  const change = 1 / (30 * 30);
  giftMultiplier +=
    giftMultiplier < (corrosionActive ? 0.75 : 1)
      ? change
      : giftMultiplier > (corrosionActive ? 0.75 : 1)
        ? -change
        : 0;
  if (Math.abs(giftMultiplier - (corrosionActive ? 0.75 : 1)) < change)
    giftMultiplier = corrosionActive ? 0.75 : 1;
  if (giftMultiplier > (greedActive ? 7 : 5))
    giftMultiplier -= Math.min(
      Math.abs(giftMultiplier - (greedActive ? 7 : 5)),
      1,
    );
  grindrailScale -= 0.017;
  if (grindrailScale < 1) grindrailScale = 1;
  wallScale += 0.017;
  if (wallScale > 1) wallScale = 1;
  pillarGazeScale += 0.017;
  if (pillarGazeScale > 1) pillarGazeScale = 1;
  for (const f of [...fleshPositions]) {
    if (f.until <= now) fleshPositions.delete(f);
  }

  function drawCooldownBar(x, y, width, height, cooldown) {
    ctx.save();
    const percent = Math.max(0, Math.min(cooldown / 60, 1));
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);
    const fillWidth = width * percent;
    const centerX = x + width / 2;
    ctx.fillStyle = "white";
    ctx.fillRect(
      centerX - fillWidth / 2,
      y + height * 0.125,
      fillWidth,
      height * 0.75,
    );
    ctx.restore();
  }
  if (abilityCooldown > 0)
    drawCooldownBar(
      screenX + w * 0.25,
      screenY + h - 40,
      w * 0.5,
      20,
      60 - abilityCooldown,
    );
  if (parried && parry) {
    if (!soundParry) {
      soundParry = true;
      speedBoostScale = 2;
      playSound("./ASSET/Sound/Global/parry-ultrakill.mp3");
      setTimeout(() => {
        parried = false;
        soundParry = false;
      }, 500);
    }
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.drawImage(ctx.canvas, 0, 0);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "white";
    ctx.fillRect(screenX, screenY, w, h);
    ctx.restore();
  }

  //holy beacon
  if (collectedCount >= 12500 && !transformAllGift) {
    transformAllGift = true;
    allGold = true;
    giftPositions.forEach((gift) => {
      if (gift.type === "gift") {
        gift.golden = true;
      }
    });
    if (!disableProgression) {
      spawnBeacon(entityHost, deafMode);
      playSound(`./ASSET/Sound/Enemies/BeaconSpawn.ogg`);
      beaconSpawned = true;
    }
  }
  if (beaconSpawned && !beaconed && !beaconAmbience) {
    beaconAmbience = playSound(
      `./ASSET/Sound/Enemies/BeaconAmbience.ogg`,
      undefined,
      undefined,
      undefined,
      () => {
        beaconAmbience = null;
      },
    );
  }

  //mart merge
  if (!martSlideActive[0]) {
    let toRemove = new Set();
    let toSpawn = [];

    for (let i = 0; i < martStack.length; i++) {
      for (let j = i + 1; j < martStack.length; j++) {
        const a = martStack[i];
        const b = martStack[j];

        if (toRemove.has(a) || toRemove.has(b)) continue;

        const dx = a.state.x - b.state.x;
        const dy = a.state.y - b.state.y;
        const dist = Math.hypot(dx, dy);

        const maxStack = Math.max(a.state._stack, b.state._stack);
        const mergeDist = (0.6 + Math.sqrt(maxStack) * 0.4) * 75;
        const newStack = (a.state._stack || 1) + (b.state._stack || 1);
        if (dist <= mergeDist && newStack <= 10) {
          toRemove.add(a);
          toRemove.add(b);

          toSpawn.push([newStack, { x: a.state.x, y: a.state.y }]);
        }
      }
    }
    toRemove.forEach((e) => {
      e.unregister();
      martStack = martStack.filter((e) => !toRemove.has(e));
    });
    toSpawn.forEach(([stack, pos]) => {
      playSound(`./ASSET/Sound/Enemies/Mart/Mart_Merge.ogg`);
      spawnMart(entityHost, hardMode, stack, pos);
    });

    toRemove = new Set();
    toSpawn = [];

    for (let i = 0; i < redMartStack.length; i++) {
      for (let j = i + 1; j < redMartStack.length; j++) {
        const a = redMartStack[i];
        const b = redMartStack[j];

        if (toRemove.has(a) || toRemove.has(b)) continue;

        const dx = a.state.x - b.state.x;
        const dy = a.state.y - b.state.y;
        const dist = Math.hypot(dx, dy);

        const maxStack = Math.max(a.state._stack, b.state._stack);
        const mergeDist = (0.6 + Math.sqrt(maxStack) * 0.4) * 75;
        const newStack = (a.state._stack || 1) + (b.state._stack || 1);
        if (dist <= mergeDist && newStack <= 10) {
          toRemove.add(a);
          toRemove.add(b);

          toSpawn.push([newStack, { x: a.state.x, y: a.state.y }]);
        }
      }
    }
    toRemove.forEach((e) => {
      e.unregister();
      redMartStack = redMartStack.filter((e) => !toRemove.has(e));
    });
    toSpawn.forEach(([stack, pos]) => {
      playSound(`./ASSET/Sound/Enemies/Mart/Mart_Merge.ogg`);
      spawnRedMart(entityHost, hardMode, stack, pos);
    });
  }

  //players
  const spectateTargets = playersToDraw
    .filter(
      (player) =>
        player.id !== id &&
        Number.isFinite(player.pos?.x) &&
        Number.isFinite(player.pos?.y) &&
        (player.pos.x >= 1 || player.pos.y >= 1),
    )
    .sort((a, b) =>
      String(a.id).localeCompare(String(b.id), undefined, { numeric: true }),
    );
  if (spectateMode && spectateTargets.length === 0) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#fff";
    ctx.font = "30px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("No players", w / 2, h / 2);
    ctx.restore();
  }
  if (showPlayers || spectateMode) {
    for (const player of playersToDraw) {
      if (player.id === id) continue;

      if (!player.drawPos) {
        player.drawPos = {
          x: player.pos.x,
          y: player.pos.y,
        };
      }

      player.drawPos.x += (player.pos.x - player.drawPos.x) * 0.25;
      player.drawPos.y += (player.pos.y - player.drawPos.y) * 0.25;

      const inactiveFor = player.lmv ? Math.max(0, Date.now() - player.lmv) : 0;
      ctx.save();
      ctx.globalAlpha = 1 - Math.min(1, inactiveFor / 60000);
      ctx.fillStyle = player.col;
      ctx.beginPath();

      let x = player.drawPos.x;
      let y = player.drawPos.y - 2.5;

      ctx.moveTo(x, y);
      ctx.lineTo(x + 0, y + 18);
      ctx.lineTo(x + 5, y + 14);
      ctx.lineTo(x + 9, y + 21);
      ctx.lineTo(x + 10, y + 20);
      ctx.lineTo(x + 7, y + 13);
      ctx.lineTo(x + 13, y + 13);
      ctx.lineTo(x, y);
      ctx.closePath();
      ctx.fill();

      const playerScreenX = player.drawPos.x + camX;
      const playerScreenY = player.drawPos.y + camY;
      if (
        playerScreenX < 0 ||
        playerScreenX > w ||
        playerScreenY < 0 ||
        playerScreenY > h
      ) {
        const centerX = w / 2;
        const centerY = h / 2;
        const dx = playerScreenX - centerX;
        const dy = playerScreenY - centerY;
        const margin = 8;
        const scaleX = (centerX - margin) / Math.abs(dx);
        const scaleY = (centerY - margin) / Math.abs(dy);
        const scale = Math.min(scaleX, scaleY);
        const edgeX = centerX + dx * scale;
        const edgeY = centerY + dy * scale;

        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.strokeStyle = player.col;
        ctx.lineWidth = 4;
        ctx.beginPath();
        if (scaleX <= scaleY) {
          ctx.moveTo(edgeX, edgeY - 14);
          ctx.lineTo(edgeX, edgeY + 14);
        } else {
          ctx.moveTo(edgeX - 14, edgeY);
          ctx.lineTo(edgeX + 14, edgeY);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  //hope
  if (
    (hopeUsed[0] || hopeUsed[1]) &&
    hopeUsed[2] !== -1 &&
    hopeUsed[2] !== null
  ) {
    const elapsed = performance.now() - hopeUsed[2];
    if (elapsed < 3000) {
      if (hopeUsed[1]) {
        if (elapsed <= 2500) {
          const progress = elapsed / 2500;
          const easedProgress = 1 - (1 - progress) ** 2;
          const targetReduction = Math.floor((hopeUsed[3] / 2) * easedProgress);
          const reduction = targetReduction - hopeReductionApplied;
          collectedCount = Math.max(0, Math.floor(collectedCount) - reduction);
          hopeReductionApplied = targetReduction;
        } else {
          const targetReduction = Math.floor(hopeUsed[3] / 2);
          const reduction = targetReduction - hopeReductionApplied;
          collectedCount = Math.max(0, Math.floor(collectedCount) - reduction);
          hopeReductionApplied = targetReduction;
          document.body.classList.add("fade-out");
        }
        if (latestCollectedCount >= 10000 && latestCollectedCount <= 12500) {
          counterEl.textContent = `Gift(s) Collected: ${-12500 + Math.floor(Math.random() * 25000)}`;
          lvlEl.textContent = `lvl 100`;
        } else {
          counterEl.textContent = `Gift(s) Collected: ${collectedCount}`;
          lvlEl.textContent = `Lvl ${Math.floor(latestCollectedCount / 100)}`;
        }
      }
    } else {
      document.body.classList.remove("player-dead", "fade-out");
      stopCollect[0] = false;
      toggleImmortality(false);
      hopeUsed[2] = -1;
      renderPanel();
    }
  }

  //deathglow
  if (
    deathOpacity > 0 &&
    Number.isFinite(screenX) &&
    Number.isFinite(screenY)
  ) {
    const border = 150;
    ctx.save();
    deathOpacity -= 0.033;
    if (deathOpacity < 0) deathOpacity = 0;
    ctx.globalAlpha = deathOpacity;
    const color = "255,0,0";

    let grad = ctx.createLinearGradient(0, screenY, 0, screenY + border);
    grad.addColorStop(0, `rgba(${color},1)`);
    grad.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(screenX, screenY, w, border);

    grad = ctx.createLinearGradient(0, screenY + h - border, 0, screenY + h);
    grad.addColorStop(0, `rgba(${color},0)`);
    grad.addColorStop(1, `rgba(${color},1)`);
    ctx.fillStyle = grad;
    ctx.fillRect(screenX, screenY + h - border, w, border);

    grad = ctx.createLinearGradient(screenX, 0, screenX + border, 0);
    grad.addColorStop(0, `rgba(${color},1)`);
    grad.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(screenX, screenY, border, h);

    grad = ctx.createLinearGradient(screenX + w - border, 0, screenX + w, 0);
    grad.addColorStop(0, `rgba(${color},0)`);
    grad.addColorStop(1, `rgba(${color},1)`);
    ctx.fillStyle = grad;
    ctx.fillRect(screenX + w - border, screenY, border, h);

    ctx.restore();
  }
  if (bellHit.count >= 3) {
    const tilerand = TILE * (0.5 + Math.random() * 0.5);
    const bellg = ctx.createRadialGradient(
      mouse.x,
      mouse.y,
      0,
      mouse.x,
      mouse.y,
      tilerand,
    );
    bellg.addColorStop(0, "#fff0");
    bellg.addColorStop(0.99, "#fff0");
    bellg.addColorStop(1, "#fff");
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, tilerand, 0, Math.PI * 2);
    ctx.fillStyle = bellg;
    ctx.fill();
    const border = 200;
    ctx.save();
    ctx.globalAlpha = 0.5;
    const color = "0,0,0";
    let grad = ctx.createLinearGradient(0, screenY, 0, screenY + border);
    grad.addColorStop(0, `rgba(${color},1)`);
    grad.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(screenX, screenY, w, border);
    grad = ctx.createLinearGradient(0, screenY + h - border, 0, screenY + h);
    grad.addColorStop(0, `rgba(${color},0)`);
    grad.addColorStop(1, `rgba(${color},1)`);
    ctx.fillStyle = grad;
    ctx.fillRect(screenX, screenY + h - border, w, border);
    grad = ctx.createLinearGradient(screenX, 0, screenX + border, 0);
    grad.addColorStop(0, `rgba(${color},1)`);
    grad.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(screenX, screenY, border, h);
    grad = ctx.createLinearGradient(screenX + w - border, 0, screenX + w, 0);
    grad.addColorStop(0, `rgba(${color},0)`);
    grad.addColorStop(1, `rgba(${color},1)`);
    ctx.fillStyle = grad;
    ctx.fillRect(screenX + w - border, screenY, border, h);
    ctx.restore();
  }

  //unlock
  if (unlocktimer > 0 && localStorage.getItem("unlock-msg") != null) {
    unlocktimer--;
    ctx.save();

    const boxHeight = 100;

    const boxX = cam.x + w * 0.25;
    const boxY = cam.y + h * 0.5 - boxHeight * 0.5;

    let text;
    let color = "#0a3cff";
    text = `${localStorage.getItem("unlock-msg")} Unlocked!`;
    if (unlocktimer < 5 && unlocktimer > 3) color = "#ff0a0a";
    if (unlocktimer < 2 && unlocktimer > 0) color = "#ff0a0a";

    ctx.globalAlpha = 1;
    ctx.fillStyle = `${color}80`;
    ctx.fillRect(boxX, boxY, w * 0.5, boxHeight);
    ctx.strokeStyle = color;
    ctx.strokeRect(boxX, boxY, w * 0.5, boxHeight);
    ctx.lineWidth = 2;
    ctx.font = "20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.strokeText(text, boxX + w * 0.25, boxY + boxHeight / 2);
    ctx.fillText(text, boxX + w * 0.25, boxY + boxHeight / 2);

    ctx.restore();
    if (unlocktimer == 0) {
      localStorage.removeItem("unlock-msg");
    }
  }

  //tips
  const lv50reached =
    localStorage.getItem("lv50-casual") != null ||
    localStorage.getItem("lv50-normal") != null ||
    localStorage.getItem("lv50-hard") != null;
  if (tipstimer > 0 && !lv50reached && !disableProgression) {
    tipstimer--;
    ctx.save();

    const boxHeight = 100;

    const boxX = cam.x + w * 0.25;
    const boxY = cam.y + h - boxHeight * 1.5;

    let text;
    let text2;
    let color = "#0a3cff";
    if (tipstimer > 726) {
      text = "Use your cursor to move around.";
      if (tipstimer > 898) color = "#ff0a0a";
      if (tipstimer < 897 && tipstimer > 895) color = "#ff0a0a";
    } else if (tipstimer > 552) {
      text = "Hold SHIFT or CTRL to slow down movement.";
      text2 = "Alternatively use Reduced motion option.";
      if (tipstimer > 724) color = "#ff0a0a";
      if (tipstimer < 723 && tipstimer > 721) color = "#ff0a0a";
    } else if (tipstimer > 378) {
      text = "Collect the gifts you see scattered across the map.";
      text2 = "Enemies will appear soon.";
      if (tipstimer > 550) color = "#ff0a0a";
      if (tipstimer < 549 && tipstimer > 547) color = "#ff0a0a";
    } else if (tipstimer > 204) {
      text = "Press E or R to boost movement.";
      text2 = "Hold Space for centered movement.";
      if (tipstimer > 376) color = "#ff0a0a";
      if (tipstimer < 375 && tipstimer > 373) color = "#ff0a0a";
    } else if (tipstimer > 30) {
      text = "Hover to the enemy icon above to avoid death.";
      text2 = "Press M to open/close the topbar.";
      if (tipstimer > 202) color = "#ff0a0a";
      if (tipstimer < 201 && tipstimer > 199) color = "#ff0a0a";
    } else {
      text = "Goodluck.";
      if (tipstimer > 28) color = "#ff0a0a";
      if (tipstimer < 27 && tipstimer > 25) color = "#ff0a0a";
    }

    ctx.globalAlpha = tipstimer > 30 ? 1 : tipstimer / 30;

    ctx.fillStyle = `${color}80`;
    ctx.fillRect(boxX, boxY, w * 0.5, boxHeight);
    ctx.strokeStyle = color;
    ctx.strokeRect(boxX, boxY, w * 0.5, boxHeight);

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;

    ctx.font = "20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    if (!text2) {
      ctx.strokeText(text, boxX + w * 0.25, boxY + boxHeight / 2);
      ctx.fillText(text, boxX + w * 0.25, boxY + boxHeight / 2);
    } else {
      ctx.strokeText(text, boxX + w * 0.25, boxY + boxHeight / 2 - 10);
      ctx.fillText(text, boxX + w * 0.25, boxY + boxHeight / 2 - 10);
      ctx.strokeText(text2, boxX + w * 0.25, boxY + boxHeight / 2 + 20);
      ctx.fillText(text2, boxX + w * 0.25, boxY + boxHeight / 2 + 20);
    }

    ctx.restore();
  }

  //cheat
  const zoom = window.outerWidth / window.document.documentElement.clientWidth;
  if ((zoom > 1.25 || zoom < 0.75) && cheatDetector) disableProgression = true;
  document.getElementById("spawn-input").style.display === "block"
    ? (document.getElementById("spawn-input-text").style.display = "block")
    : (document.getElementById("spawn-input-text").style.display = "none");
  const commandList = document.getElementById("spawn-input-commands");
  commandList.style.opacity = Math.max(
    0,
    commandList.style.opacity - 1 / (30 * 60),
  );
  if (commandList.style.opacity <= 0) commandList.style.pointerEvents = "none";
  if (disableProgression) {
    if (!firstDisableProgression) {
      cheattimer = 300;
      firstDisableProgression = true;
    }
    ctx.save();
    if (cheattimer > 0) {
      cheattimer--;

      const boxHeight = 100;

      const boxX = cam.x + w * 0.25;
      const boxY = cam.y + h - boxHeight * 1.5;

      ctx.globalAlpha = cheattimer / 300;

      ctx.fillStyle = "#0a3cff80";
      ctx.fillRect(boxX, boxY, w * 0.5, boxHeight);
      ctx.strokeStyle = "#0a3cff";
      ctx.strokeRect(boxX, boxY, w * 0.5, boxHeight);

      ctx.strokeStyle = "#0a3cff";
      ctx.lineWidth = 2;

      ctx.font = "30px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#f00";
      ctx.strokeText("Cheater...", boxX + w * 0.25, boxY + boxHeight / 2 - 15);
      ctx.fillText("Cheater...", boxX + w * 0.25, boxY + boxHeight / 2 - 15);

      ctx.font = "20px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff";
      ctx.strokeText(
        "Run will not be submitted and ending will not appear.",
        boxX + w * 0.25,
        boxY + boxHeight / 2 + 20,
      );
      ctx.fillText(
        "Run will not be submitted and ending will not appear.",
        boxX + w * 0.25,
        boxY + boxHeight / 2 + 20,
      );
    }

    ctx.restore();
  }

  requestAnimationFrame(loop);
}
// center camera
camX = (viewport.clientWidth - WORLD_WIDTH) / 2;
camY = (viewport.clientHeight - WORLD_HEIGHT) / 2;

let windowClicked = false;
const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
if (isMobile) {
  const mobileScreen = document.getElementById("mobile-screen");
  document.getElementById("intro-screen").style.display = "none";
  mobileScreen.style.display = "flex";
}
let timerInterval = null;
let startTime = 0;
function startTimer() {
  if (timerInterval) return;
  startTime = Date.now();
  timerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const minutes = String(Math.floor(elapsed / 60)).padStart(2, "0");
    const seconds = String(elapsed % 60).padStart(2, "0");
    document.getElementById("timer").innerHTML = `${minutes}:${seconds}`;
  }, 100);
}
export function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}
const unlock = () => {
  if (isMobile) return;
  document.getElementById("intro-screen").style.display = "none";
  if (!panelOpen) {
    panelOpen = !panelOpen;
    panel.classList.toggle("open", panelOpen);
  }
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
  if (windowClicked) return;
  windowClicked = true;
  tipstimer = 900;
  if (localStorage.getItem("unlock-msg") != null) unlocktimer = 155;
  panel.classList.toggle("init");
  setInterval(() => {
    const basicEnemies = ENTITY_POOL.filter((e) => {
      if (e.chaosOnly) return false;
      if (e.start != 0) return false;
      return true;
    });
    if (basicEnemies.length > 0 && !disablespawn && collectedCount > 100) {
      const pick = basicEnemies[(Math.random() * basicEnemies.length) | 0];
      pick.spawn();
    }
    if (bellHit.count <= 2) {
      bellHit.count -= 1;
      if (bellHit.count < 0) bellHit.count = 0;
    }
  }, 60000);
  startTimer();
  loop();
};
window.addEventListener("click", unlock);
document.getElementById("intro-screen").addEventListener("click", unlock);

function schedulePatternCollapse(p) {
  if (!p || p.collapsing) return;
  const key = `${p.sx},${p.sy}`;
  if (patternsState.get(key) !== p) return;

  p.collapsing = true;
  for (const tile of p.tiles) tile.collapsing = [true, false];

  const collapseTimer = setTimeout(() => {
    if (patternsState.get(key) !== p) return;
    for (const tile of p.tiles) tile.collapsing = [false, true];
    const destroyTimer = setTimeout(() => {
      destroyPattern(p);
    }, 1000);
    p.collapseTimers.push(destroyTimer);
  }, 2000);
  p.collapseTimers.push(collapseTimer);
}

setInterval(() => {
  for (const p of patternsState.values()) {
    if (p.collapsing) continue;
    if (p.passageGoldPattern) {
      schedulePatternCollapse(p);
      break;
    }
  }
  const viewX = -camX;
  const viewY = -camY;
  const viewW = window.innerWidth;
  const viewH = window.innerHeight;
  function isOutside(x, y) {
    return x < viewX || x > viewX + viewW || y < viewY || y > viewY + viewH;
  }
  for (const p of patternsState.values()) {
    if (p.collapsing) continue;
    const c = patternCenter(p.sx, p.sy);
    if (isOutside(c.x, c.y)) {
      schedulePatternCollapse(p);
      break;
    }
  }
}, 1000);

let originalVolume = [0, 0];
export function onFinalContact() {
  if (disableProgression) return;
  beaconed = true;
  toggleImmortality(true);
  canvas.style.cursor = "none";
  entityCanvas.style.cursor = "none";
  entityCanvas2.style.cursor = "none";
  playSound(`./ASSET/Sound/Enemies/BeaconEnter.ogg`);
  playSound(
    "./ASSET/Sound/Enemies/Catalyst/CataOnCollapse.mp3",
    1,
    undefined,
    undefined,
    undefined,
    "50",
  );
  playSound(
    "./ASSET/Sound/Enemies/Catalyst/CataScream_v3.mp3",
    1,
    undefined,
    undefined,
    undefined,
    "50",
  );
  setTimeout(() => {
    playSound(
      "./ASSET/Sound/Enemies/Catalyst/CataCutsceneOnBeacon.mp3",
      1,
      undefined,
      undefined,
      undefined,
      "50",
    );
  }, 1500);
  disableCollect = true;
  setTimeout(() => {
    originalVolume = [musicVolume, sfxVolume];
    changePatterns("normal");
    ROTATED_PATTERNS = PATTERNS.map((base) => {
      const r0 = base;
      const r1 = rotateMatrix90(r0);
      const r2 = rotateMatrix90(r1);
      const r3 = rotateMatrix90(r2);
      return [r0, r1, r2, r3];
    });
    stopAllSounds();
    musicVolume = 0;
    sfxVolume = 0;
    localStorage.setItem("GameBeaten", `${new Date()}`);
    setStars();
    if (casualMode) {
      localStorage.setItem("win-casual", `${new Date()}`);
    } else if (hardMode) {
      localStorage.removeItem("win-casual");
      localStorage.removeItem("win-normal");
      localStorage.setItem("win-hard", `${new Date()}`);
    } else {
      localStorage.removeItem("win-casual");
      localStorage.setItem("win-normal", `${new Date()}`);
    }
    SHAKE = false;
    setTimeout(() => {
      despawnCatalyst = true;
      sfxVolume = originalVolume[1];
      playSound(
        "./ASSET/Sound/Enemies/ending_2.mp3",
        0.626,
        undefined,
        undefined,
        undefined,
        "50",
      );
      sfxVolume = 0;
    }, 1400);
    setTimeout(() => {
      soundStopped = false;
      for (const [key, p] of patternsState) {
        destroyPattern(p);
        patternsState.delete(key);
      }
      musicVolume = originalVolume[0];
      sfxVolume = originalVolume[1];
      allGold = false;
      if (accurateCursor) {
        canvas.style.cursor = "none";
        entityCanvas.style.cursor = "none";
        entityCanvas2.style.cursor = "none";
      } else {
        canvas.style.cursor = "auto";
        entityCanvas.style.cursor = "auto";
        entityCanvas2.style.cursor = "auto";
      }
      document.body.classList.add("player-dead");
      setTimeout(() => {
        document.body.classList.add("fade-out");
        setTimeout(() => {
          document.body.classList.remove("player-dead", "fade-out");
          disableCollect = false;
          toggleImmortality(false);
        }, 500);
      }, 6667);
    }, 33833);
  }, 2000);
}
export function setStars() {
  if (disableProgression) return;
  const level = Math.floor(latestCollectedCount / 100);

  if (!casualMode) {
    const highest = localStorage.getItem("highest-level-reached")
      ? parseInt(
          localStorage.getItem("highest-level-reached").split(" ")[0],
          10,
        )
      : 0;
    if (collectedCount > highest)
      localStorage.setItem(
        "highest-level-reached",
        `${collectedCount} ${level}`,
      );
  }

  if (level >= 15) {
    if (casualMode) {
      if (!lv15casual)
        localStorage.setItem("unlock-msg", "Standard Difficulty");
      localStorage.setItem("lv15-casual", `${new Date()}`);
    } else {
      if (!lv15normal) localStorage.setItem("unlock-msg", "Extreme Difficulty");
      localStorage.setItem("lv15-normal", `${new Date()}`);
    }
  }
  if (casualMode) {
    if (level >= 50) {
      localStorage.removeItem("lv5-casual");
      localStorage.removeItem("lv12-casual");
      localStorage.removeItem("lv25-casual");
      localStorage.setItem("lv50-casual", `${new Date()}`);
    } else if (level >= 25) {
      localStorage.removeItem("lv5-casual");
      localStorage.removeItem("lv12-casual");
      localStorage.setItem("lv25-casual", `${new Date()}`);
    } else if (level >= 12) {
      localStorage.removeItem("lv5-casual");
      localStorage.setItem("lv12-casual", `${new Date()}`);
    } else if (level >= 5) {
      localStorage.setItem("lv5-casual", `${new Date()}`);
    }
  } else if (hardMode) {
    if (level >= 50) {
      localStorage.removeItem("lv5-casual");
      localStorage.removeItem("lv12-casual");
      localStorage.removeItem("lv25-casual");
      localStorage.removeItem("lv50-casual");

      localStorage.removeItem("lv5-normal");
      localStorage.removeItem("lv12-normal");
      localStorage.removeItem("lv25-normal");
      localStorage.removeItem("lv50-normal");

      localStorage.removeItem("lv5-hard");
      localStorage.removeItem("lv12-hard");
      localStorage.removeItem("lv25-hard");
      localStorage.setItem("lv50-hard", `${new Date()}`);
    } else if (level >= 25) {
      localStorage.removeItem("lv5-casual");
      localStorage.removeItem("lv12-casual");
      localStorage.removeItem("lv25-casual");

      localStorage.removeItem("lv5-normal");
      localStorage.removeItem("lv12-normal");
      localStorage.removeItem("lv25-normal");

      localStorage.removeItem("lv5-hard");
      localStorage.removeItem("lv12-hard");
      localStorage.setItem("lv25-hard", `${new Date()}`);
    } else if (level >= 12) {
      localStorage.removeItem("lv5-casual");
      localStorage.removeItem("lv12-casual");

      localStorage.removeItem("lv5-normal");
      localStorage.removeItem("lv12-normal");

      localStorage.removeItem("lv5-hard");
      localStorage.setItem("lv12-hard", `${new Date()}`);
    } else if (level >= 5) {
      localStorage.removeItem("lv5-casual");

      localStorage.removeItem("lv5-normal");

      localStorage.setItem("lv5-hard", `${new Date()}`);
    }
  } else {
    if (level >= 50) {
      localStorage.removeItem("lv5-casual");
      localStorage.removeItem("lv12-casual");
      localStorage.removeItem("lv25-casual");
      localStorage.removeItem("lv50-casual");

      localStorage.removeItem("lv5-normal");
      localStorage.removeItem("lv12-normal");
      localStorage.removeItem("lv25-normal");
      localStorage.setItem("lv50-normal", `${new Date()}`);
    } else if (level >= 25) {
      localStorage.removeItem("lv5-casual");
      localStorage.removeItem("lv12-casual");
      localStorage.removeItem("lv25-casual");

      localStorage.removeItem("lv5-normal");
      localStorage.removeItem("lv12-normal");
      localStorage.setItem("lv25-normal", `${new Date()}`);
    } else if (level >= 12) {
      localStorage.removeItem("lv5-casual");
      localStorage.removeItem("lv12-casual");

      localStorage.removeItem("lv5-normal");
      localStorage.setItem("lv12-normal", `${new Date()}`);
    } else if (level >= 5) {
      localStorage.removeItem("lv5-casual");

      localStorage.setItem("lv5-normal", `${new Date()}`);
    }
  }
}
