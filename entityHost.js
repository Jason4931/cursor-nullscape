export const mouse = {
  x: 0,
  y: 0,
  _clientX: window.innerWidth / 2,
  _clientY: window.innerHeight / 2,
};
let prevMouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
import {
  collectedCount,
  setStars,
  latestCollectedCount,
  stopAllSounds,
  TILE,
  setDeathOpacity,
  ability,
  setParried,
  slowmode,
  ultrafastmode,
  stopTimer,
  usedAbility,
  stopAllEntity,
  spectateMode,
  spaceHeld,
  shiftlockEase,
  playSound,
  onCelestialIntro,
  wasdMode,
  panic,
  panicTimeout,
  hopeUsed,
  stopCollect,
} from "./main.js";
export function updateMouseWorld(canvas, camX, camY) {
  if (!spaceHeld && !wasdMode) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const dirX = mouse._clientX - prevMouse.x;
    const dirY = mouse._clientY - prevMouse.y;
    const len = Math.hypot(dirX, dirY) || 1;
    const targetX =
      (mouse._clientX - rect.left) * scaleX - camX + (dirX / len) * TILE * 0.5;
    const targetY =
      (mouse._clientY - rect.top) * scaleY - camY + (dirY / len) * TILE * 0.5;

    mouse.x += (targetX - mouse.x) * shiftlockEase;
    mouse.y += (targetY - mouse.y) * shiftlockEase;
  } else {
    const targetX = -camX + window.innerWidth / 2;
    const targetY = -camY + window.innerHeight / 2;
    mouse.x += (targetX - mouse.x) * shiftlockEase;
    mouse.y += (targetY - mouse.y) * shiftlockEase;
  }

  prevMouse.x = mouse._clientX;
  prevMouse.y = mouse._clientY;
}
export function createEntityHost(canvas, ctx, ctx2, backctx) {
  const entities = new Set();

  function register({ update, draw, name }) {
    const entity = { update, draw };
    if (name) entity.name = name;
    entities.add(entity);
    return () => {
      entities.delete(entity);
    };
  }

  function update(dt) {
    for (const e of [...entities]) {
      if (
        spectateMode
          ? false
          : stopAllEntity
            ? e.name === "Celestial" ||
              e.name === "Catalyst" ||
              e.name === "CelestialCutscene" ||
              e.name === "Pylons" ||
              e.name === "TruePylons" ||
              e.name === "Void" ||
              e.name === "Seamine" ||
              e.name === "Jumppad" ||
              e.name === "Grindrail"
            : true
      ) {
        e.update?.(dt * (ultrafastmode ? 3 : slowmode ? 0.5 : 1));
      }
    }
  }

  function draw() {
    let celestial = [];
    let catalyst = [];
    let celestialcutscene = [];
    let terminusGaze = [];
    let beacon;
    let voidE;
    for (const e of entities) {
      if (e.name === "Pylons" || e.name === "TruePylons") {
        e.draw?.(backctx);
      }
    }
    for (const e of entities) {
      if (
        spectateMode
          ? false
          : stopAllEntity
            ? e.name === "Celestial" ||
              e.name === "Catalyst" ||
              e.name === "CelestialCutscene" ||
              e.name === "Pylons" ||
              e.name === "TruePylons" ||
              e.name === "Void" ||
              e.name === "Seamine" ||
              e.name === "Jumppad" ||
              e.name === "Grindrail"
            : true
      ) {
        if (e.name === "Beacon") {
          beacon = e;
          continue;
        } else if (e.name === "Void") {
          voidE = e;
          continue;
        } else if (e.name === "Pylons" || e.name === "TruePylons") {
          continue;
        } else if (e.name === "Celestial") {
          celestial.push(e);
          continue;
        } else if (e.name === "Catalyst") {
          catalyst.push(e);
          continue;
        } else if (e.name === "CelestialCutscene") {
          celestialcutscene.push(e);
          continue;
        } else if (e.name === "TerminusGaze") {
          terminusGaze.push(e);
          continue;
        }
        if (e.name === "Bell") {
          e.draw?.(backctx);
        } else {
          Math.random() < 0.5 ? e.draw?.(ctx) : e.draw?.(ctx2);
        }
      }
    }
    for (const e of terminusGaze) {
      e?.draw?.(ctx2);
    }
    for (const e of celestial) {
      e?.draw?.(ctx2);
    }
    for (const e of catalyst) {
      e?.draw?.(ctx2);
    }
    for (const e of celestialcutscene) {
      e?.draw?.(ctx2);
    }
    voidE?.draw?.(ctx2);
    beacon?.draw?.(ctx2);
  }

  return {
    canvas,
    ctx,
    register,
    update,
    draw,
  };
}

const DEATH_MESSAGES = {
  Bell: [
    "You couldn't handle the power... of MUSIC!",
    "You reverberated.",
    "You hear the bells.",
    "You... Please... leave the bell alone...",
    "You rang the bell too much.",
  ],
  Mart: [
    "You something Mart something dead.",
    "You are Dead (probably.)",
    "You are not friends with Mart.",
    "Mart just had it out for you, sorry.",
    "You are no longer with us courtesy of Mart.",
    "Mart just... wait really..? uh.. You are dead.",
    "Mart destroyed your overconfidence.",
    "Mart seized your living license.",
    "Mart killed you in cold blood.",
    "You were killed by Mart.",
  ],
  RedMart: ["You blew up."],
  Baby: [
    "You got cornered and killed by Baby.",
    "You killed Baby. Wait, no, Baby killed you.",
    "You are dead. Baby may or may not be involved.",
    "Baby headshot you.",
    "You got too confident and died to Baby.",
    "You couldn't survive Baby.",
    "You died. Blame the Baby. Maybe consider not picking Baby next time?",
    "Baby just clipped you.",
    "You died to Baby.",
    "You became victim to Baby.",
  ],
  ICBM: [
    "You got nuked.",
    "You got streamsniped with an ICBM.",
    "You took the epic way out, dying in a fiery explosion.",
    "You tried to face-tank an ICBM.",
    "You has exploded into about 6.5 pieces.",
    "You got killed! (ICBM)",
    "You are is death. ICBM is win.",
    "Winner! A Winner is you!",
    "You are out of this world!",
    "You ended being nothing more then ICBM target practice.",
  ],
  Husk: [
    "You were AFK and got promptly punished by Husk.",
    "You forgot Husk was active.",
    "You ran into Husk while trying to survive.",
    "Husk killed you just by copying your moves.",
    "You died. Consider not dying next time.",
    "You couldn't dodge Husk.",
    "Husk killed you without doing anything.",
    "You died at the hands of Husk.",
    "You ran into Husk.",
    "Avoiding the Husk proved beyond your abilities.",
  ],
  Springer: [
    "You? Checkmate.",
    "You were flattened.",
    "You need to be scraped off the floor.",
    "You are a little bit shorter now... a bit dead too.",
    "You are a pancake now!",
    "That's some poor Chess Play from you.",
    "I dub thee, Flats-a-Lot!",
    "Anyone got a mop?",
    "Talk about a headache...",
  ],
  Tripmine: [
    "Tripmine killed you through its murderous aura.",
    "You died, I wasn't paying attention though so don't know why.",
    "You couldn't handle the nullscape and died to a tripmine.",
    "You died to a tripmine.",
    "You tripped over a mine.",
    "You ran into a tripmine.",
    "You, remember to watch where your going.",
    "You stopped paying attention.",
    "You exploded.",
    "Tripmine fragged you.",
  ],
  Flesh: [
    "You were assimilated.",
    "You were taken by the flesh.",
    "You have been assimilated.",
    "You were absorbed.",
    "You got grabbed by the flesh.",
    "You are failure. Flesh wins.",
    "You are part of the flesh.",
    "You failed to run from flesh.",
    "You forgot you couldn't use your abilities.",
    "You have always been part of the flesh.",
  ],
  NIL: [
    "You are not a real thing. You were just imagining things.",
    "Nobody died.",
    "You? You aren't here. You were never here.",
    "It says here I'm supposed to write a death message.. but no death has occurred.",
    "You.",
    "There is no such thing as nil. You must be hallucinating. You were never here in the first place.",
    "What? You can't be dead, because you don't exist.",
    "A mysterious message appeared to me, saying a death has occurred. But nothing happened.. how spooky.",
    "Nil.",
    "Everyone is healthy and alive.",
  ],
  Guardian: [
    "You can hear a faint Nyehehehehehee in the distance...",
    "YOU JUST GOT YOUR BONES... TROUSLED!",
    "I hear a dance coming on.",
    "You got sniped to the bone.",
    "You were expelled from the level by Guardian.",
    "You are never going to recover from Guardian's outplay.",
    "You, did you seriously die like that? Guardian will remember that.",
    "You failed to move out of Guardian's projectiles.",
    "You are horrible at dodging, said Guardian. Not me though, I think you're fine.",
    "You are scared of Guardian.",
  ],
  Operator: [
    "Life comes at you fast... just ask yourself.",
    "Red Light! Oh... you did not stop.",
    "You crossed the road with a red light.",
    "You failed your drivers test.",
    "You forgot to check both ways before crossing.",
    "Caution: you ahead.",
    "Why did the chicken cross the road? To get to the other side!",
    "You went over the speed limit.",
  ],
  Telefragger: [
    "You got completely telefragged.",
    "You were killed by unforeseen quantum mechanics.",
    "You dived into Telefragger's loving arms.",
    "You were killed by unfair game design.",
    "You tried to escape the nullscape, but Telefragger put a stop to it.",
    "Man, this telefragger guy is so annoying! Right?",
    "You died to Telefragger.",
    "Telefragger successfully killed you.",
    "You failed to remember that Telefragger existed.",
    "You dived head first into Telefragger.",
  ],
  Seamine: [
    "You were playing Barotrauma.",
    "You were not, in fact, a Good Demoman.",
    "You flagged the wrong Tile.",
    "You are really bad at Minesweeper.",
    "It'd be a shame if something bad happened to you, good thing- Oh? Nevemind.",
    "You died to a stationary object.",
    "Was that a firework?",
    "Happy 4th of July to you!",
  ],
  Kolona: [
    "You attempted to use Kolona as a Christmas decoration.",
    "You found your flame.",
    "You were immolated.",
    "You were burnt to a crisp.",
    "Someone PLEASE teach you how to count.",
  ],
  VoidImplosions: [
    "You fizzled out of existence.",
    "You couldn't stay in your reality.",
    "You imploded.",
    "You have become... null. cue title card.",
  ],
  Oblivion: [
    "The void reached out to you, and you reached back.",
    "You got obliterated.",
    "You were too busy stargazing.",
    "You thought the weather forecast said 'light' rain.",
    "You disintegrated into oblivion.",
    "Rocks were thrown at you.",
    "YOU HAVE BEEN DESTROYED.",
    "You suffered from a memory leak.",
  ],
  Razorbloom: [
    "Hey, you know there was a Jump Pad right next to you, right?",
    "Watch out for your head!",
    "Is it a bird? A plane? No it's your head!",
  ],
  Ponderer: [
    "You stopped paying attention.",
    "You wandered too far, and Ponderer noticed.",
    "You let the timer run out.",
    "You thought distance meant safety.",
    "You failed to keep Ponderer calm.",
    "You gave it too much time to think.",
    "You broke eye contact for too long.",
    "You ignored the quiet warning.",
    "You drifted away, and paid for it.",
    "You let Ponderer make up its mind.",
  ],
  Voidbreaker: [
    "You were dismantled.",
    "You got bisected.",
    "You were broken by the Voidbreaker.",
    "You were cut down.",
    "You were sliced and diced by Voidbreaker.",
    "You have been seperated courtesy of Voidbreaker.",
    "You were disassembled by Voidbreaker.",
    "You were annihilated by Voidbreaker.",
    "You got killed by Voidbreaker.",
    "You failed to parry Voidbreaker.",
  ],
  Cadence: [
    "You didn't keep watch.",
    "You ran out of time.",
    "You forgot to look.",
    "You didn't watch Cadence.",
    "You didn't pay Cadence enough attention.",
    "You were.. what? did anyone else hear that?",
    "You were sealed away.",
    "You were snatched into the darkness.",
    "Your soul now screams with the rest.",
    "You were imprisoned.",
  ],
  Sigil: [
    "You were vaporized.",
    "You returned to the stars.",
    "You gazed at the wrong star.",
    "Twinkle twinkle, little star!",
  ],
  Scrapmaw: [
    "NULLKIND IS DEAD. YOU ARE FUEL. NULLSCAPE IS FULL.",
    "Yoy failed the laser QTE.",
    "You didn't realize Scrapmaw was the light at the end of the tunnel.",
    "You got speedblitzed.",
    "You became fuel.",
    "Train time.",
    "You are no scrap... but I shall feast upon your essence regardless!",
    ":disintegrate you",
    "GET OUT OF MY WAY!!!!.",
    "DID YOU SEE THAT?!",
  ],
  Visage: ["YOU WERE CAUGHT"],
  Hazards: [
    "You can't parkour.",
    "You didn't watch out for stage hazards.",
    "You are questioning your platforming skills.",
  ],
  RealityCollapse: [
    "You couldn't handle the collapse.",
    "You were obliterated.",
    "You got destroyed.",
  ],
  Catalyst: [
    "YOU ENTERED PARADISE.",
    "YOU HAVE ASCENDED.",
    "YOU ARE FREE.",
    "YOU ARE PART OF SOMETHING BIGGER.",
    "YOU MET AN ANGEL.",
    "YOU SAW A HOLY FIGURE.",
    "YOU WERE ACCEPTED.",
    "YOU WERE RAPTURED.",
    "YOU WERE SAVED.",
    "YOU WERE VISITED BY A HOLY SPIRIT.",
  ],
  Celestial: [
    "YOU FOUGHT IN VAIN.",
    "FAREWELL.",
    "FELLED.",
    "MERELY MORTAL.",
    "FRAGILE.",
  ],
  Void: [
    "You are null.",
    "You fell off.",
    "You fell off (in both ways).",
    "You can no longer be found.",
    "Somebody fell into the void. Not gonna say who though.",
    "You voided.",
    "You voided, but forgot this isn't bedwars.",
    "You have been enlightened by the void.",
    "You were deleted.",
    "You fell into the void.",
  ],
  Suicide: ["You died."],
  Unknown: [
    "You didn’t see it coming.",
    "Something found you first.",
    "You made a fatal mistake.",
    "You vanished without explanation.",
    "Whatever that was, it won.",
    "You were erased from the equation.",
    "You crossed the wrong path.",
    "You survived everything… except this.",
    "You are gone. No further details available.",
    "You were defeated by something unnamed.",
  ],
};
function getDeathMessage(name) {
  let list;
  if (name === "Catalyst" || name === "Celestial") {
    list = DEATH_MESSAGES[name] || DEATH_MESSAGES.Unknown;
  } else {
    if (name === "VoidboundBaby") {
      name = "Baby";
    } else if (name === "VoidboundGuardian") {
      name = "Guardian";
    } else if (name === "VoidboundOperator") {
      name = "Operator";
    }
    list =
      Math.random() < 0.99
        ? DEATH_MESSAGES[name] || DEATH_MESSAGES.Unknown
        : DEATH_MESSAGES.Unknown;
  }
  return list[(Math.random() * list.length) | 0];
}

export let dies = false;
let toggleDeath = true;
let immortality = false;
let springerImmortality = false;
let bellLeniency = false;
let tripmineLeniency = false;
export let shieldLostMsg = [null, 0];
export let shieldActive = [false, false, false, false, false];
export let shieldBroken = [false, false, false, false, false];
export function activateShield() {
  if (!shieldActive[0]) {
    shieldActive[0] = true;
    return;
  }
  if (!shieldActive[1]) {
    shieldActive[1] = true;
    return;
  }
  if (!shieldActive[2]) {
    shieldActive[2] = true;
    return;
  }
  if (!shieldActive[3]) {
    shieldActive[3] = true;
    return;
  }
  if (!shieldActive[4]) {
    shieldActive[4] = true;
    return;
  }
}
export function toggleToggleDeath() {
  toggleDeath = !toggleDeath;
  document.getElementById("death-counter").style.display = !toggleDeath
    ? "block"
    : "none";
}
export function toggleImmortality(state) {
  immortality = state;
}
export function toggleSpringerImmortality(state) {
  springerImmortality = state;
}
export function toggleBellLeniency(state) {
  bellLeniency = state;
}
export function toggleTripmineLeniency(state) {
  tripmineLeniency = state;
}
let lastdeathTime = null;
let deathCounter = 0;
export function death(name = "Unknown", color = "#f70000") {
  if (dies || immortality || springerImmortality || onCelestialIntro) return;
  if (
    ability &&
    usedAbility == "r" &&
    name != "Operator" &&
    name != "Suicide" &&
    name != "Void"
  ) {
    setParried(true);
    return;
  }
  if (bellLeniency && Math.random() < 0.667) return;
  if (name === "Tripmine" && tripmineLeniency && Math.random() < 0.667) return;
  if (name == "Void") {
    if (shieldActive[0]) {
      shieldLostMsg = [name, 180];
      panic[0] = true;
      clearTimeout(panicTimeout[0]);
      panicTimeout[0] = setTimeout(() => {
        panic[0] = false;
        panicTimeout[0] = null;
      }, 40000);
      for (let i = 0; i < shieldActive.length; i++) {
        shieldBroken[i] = shieldActive[i];
      }
      setTimeout(() => {
        for (let i = 0; i < shieldActive.length; i++) {
          shieldBroken[i] = false;
          shieldActive[i] = false;
        }
      }, 1000);
      return;
    }
  } else {
    if (shieldActive[4]) {
      shieldLostMsg = [name, 180];
      shieldBroken[4] = true;
      setTimeout(() => {
        shieldBroken[4] = false;
        shieldActive[4] = false;
      }, 1000);
      return;
    }
    if (shieldActive[3] && !shieldActive[4]) {
      shieldLostMsg = [name, 180];
      shieldBroken[3] = true;
      setTimeout(() => {
        shieldBroken[3] = false;
        shieldActive[3] = false;
      }, 1000);
      return;
    }
    if (shieldActive[2] && !shieldActive[3]) {
      shieldLostMsg = [name, 180];
      shieldBroken[2] = true;
      setTimeout(() => {
        shieldBroken[2] = false;
        shieldActive[2] = false;
      }, 1000);
      return;
    }
    if (shieldActive[1] && !shieldActive[2]) {
      shieldLostMsg = [name, 180];
      shieldBroken[1] = true;
      setTimeout(() => {
        shieldBroken[1] = false;
        shieldActive[1] = false;
      }, 1000);
      return;
    }
    if (shieldActive[0] && !shieldActive[1]) {
      shieldLostMsg = [name, 180];
      shieldBroken[0] = true;
      panic[0] = true;
      clearTimeout(panicTimeout[0]);
      panicTimeout[0] = setTimeout(() => {
        panic[0] = false;
        panicTimeout[0] = null;
      }, 40000);
      setTimeout(() => {
        shieldBroken[0] = false;
        shieldActive[0] = false;
      }, 1000);
      return;
    }
  }
  if (
    name != "Catalyst" &&
    name != "Celestial" &&
    name != "Suicide" &&
    Math.random() < Math.min(0.333, collectedCount / 15000)
  )
    return;
  if (!toggleDeath) {
    setDeathOpacity(1);
    const now = performance.now();
    if (lastdeathTime === null || now - lastdeathTime >= 1000) {
      deathCounter++;
      lastdeathTime = now;
      document.getElementById("death-counter").innerHTML =
        `Deaths: ${deathCounter} (${name})`;
    }
    return;
  }
  if (!hopeUsed[0] || (hopeUsed[1] != null && !hopeUsed[1])) {
    setDeathOpacity(1);
    toggleImmortality(true);
    stopCollect[0] = true;
    document.body.classList.add("player-dead");
    hopeUsed[2] = performance.now();
    hopeUsed[3] = collectedCount;
    if (!hopeUsed[0]) hopeUsed[0] = true;
    else hopeUsed[1] = true;
    return;
  }
  dies = true;
  document.body.classList.add("player-dead");
  stopTimer();
  setTimeout(() => {
    document.body.classList.remove("player-dead");
    const canvas = document.getElementById("screen");
    const entityCanvas = document.getElementById("entities");
    const image = document.getElementById("death-image");
    const screen = document.getElementById("death-screen");
    const text = document.getElementById("death-text");
    const input = document.getElementById("death-input");
    const retry = document.getElementById("retry-btn");
    const counterEl = document.getElementById("counter");
    const lvlEl = document.getElementById("lvl");

    counterEl.textContent = `Gift(s) Collected: ${collectedCount}`;
    lvlEl.textContent = `Lvl ${Math.floor(latestCollectedCount / 100)}`;
    canvas.style.display = "none";
    entityCanvas.style.display = "none";
    text.textContent = getDeathMessage(name);
    text.style.color = color;
    if (name === "Celestial") {
      text.style.color = "#d05e8b";
      text.style.fontSize = "4vw";
      text.style.top = "2vw";
      text.style.left = "0.25vw";
      text.style.fontFamily = "CelestialDeathFont";
    }
    if (name === "Visage") {
      text.style.color = "#ff0000";
      text.style.fontSize = "1.25vw";
      text.style.fontFamily = "VisageFont";
    }
    screen.style.display = "block";
    input.focus();
    input.select();
    setTimeout(() => {
      image.style.opacity = "1";
    }, 200);
    setTimeout(() => {
      stopAllSounds();
      let deathSound = [
        "DeathVoicelines/Domasp1",
        "DeathVoicelines/Domasp2",
        "DeathVoicelines/Domasp3",
        "DeathVoicelines/Domasp4",
        "DeathVoicelines/Domasp5",
        "DeathVoicelines/Domasp6",
        "DeathVoicelines/Domasp7",
        "DeathVoicelines/Domasp8",
        "DeathVoicelines/Domasp9",
        "DeathVoicelines/Domasp10",
        "DeathVoicelines/Domasp11",
        "DeathVoicelines/Domasp12",
        "DeathVoicelines/Domasp13",
        "DeathVoicelines/Domasp14",
        "CodeAudios/Domasp_YIPPEE",
        "CodeAudios/DRHouse_Laugh",
        "CodeAudios/FOOTBALL",
        "CodeAudios/Garrys_lovely_story",
        "CodeAudios/KirbyTG_Secret",
        "CodeAudios/PondererStart",
        "CodeAudios/Subsical_Whistling",
        "CodeAudios/Virrevicke_Similarities",
      ];
      deathSound.push(
        ...deathSound.filter((s) => s.startsWith("DeathVoicelines/")),
        ...deathSound.filter((s) => s.startsWith("DeathVoicelines/")),
        ...deathSound.filter((s) => s.startsWith("DeathVoicelines/")),
        ...deathSound.filter((s) => s.startsWith("DeathVoicelines/")),
        ...deathSound.filter((s) => s.startsWith("DeathVoicelines/")),
      );
      playSound(
        `./ASSET/Sound/Domasp/${deathSound[Math.floor(Math.random() * deathSound.length)]}.ogg`,
      );
    }, 1000);
    if (localStorage.getItem("boyquiet")) {
      retry.style.opacity = "1";
      retry.style.pointerEvents = "auto";
      retry.onclick = () => location.reload();
    } else {
      setTimeout(() => {
        retry.style.opacity = "1";
        retry.style.pointerEvents = "auto";
        retry.onclick = () => location.reload();
      }, 5000);
    }
    playSound("./ASSET/Sound/Domasp/Domasp_Ambiance.ogg");
  }, 200);
  setStars();
}

export function revive() {
  dies = false;
  if (!immortality) {
    immortality = true;
    setTimeout(() => {
      immortality = false;
    }, 3000);
  }
  const canvas = document.getElementById("screen");
  const entityCanvas = document.getElementById("entities");
  const screen = document.getElementById("death-screen");
  canvas.style.display = "block";
  entityCanvas.style.display = "block";
  screen.style.display = "none";
}
