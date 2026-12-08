import { death, mouse } from "../entityHost.js";
import { createAssetReady } from "./assetReady.js";

const enemy = new Image();
const assetsReady = createAssetReady("SAMPLE", enemy);
function loadAssets() {
  enemy.src = "./ASSET/Enemies/Bell.png";
}

export function setup(host) {
  loadAssets();
  const state = {
    opacity: 1,
    //state
  };

  function update(dt) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;
    //process
  }

  function draw(ctx) {
    if (!assetsReady()) return;
    if (!Number.isFinite(mouse.x) || !Number.isFinite(mouse.y)) return;

    ctx.save();
    ctx.globalAlpha = state.opacity;

    //draw

    ctx.restore();
  }

  const unregister = host.register({ update, draw, name: "SAMPLE" });
  return unregister;
}
