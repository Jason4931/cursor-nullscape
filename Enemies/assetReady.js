const warnedImages = new WeakSet();

export function createAssetReady(label, ...sources) {
  let settled = false;

  function isReady() {
    if (settled) return true;

    const images = [];
    let hasEmptyArray = false;
    const collect = (source) => {
      if (Array.isArray(source)) {
        if (source.length === 0) hasEmptyArray = true;
        for (const item of source) collect(item);
      } else if (
        source &&
        typeof source === "object" &&
        "complete" in source &&
        "naturalWidth" in source
      ) {
        images.push(source);
      }
    };

    for (const source of sources) collect(source);
    if (images.length === 0 || hasEmptyArray) return false;

    let ready = true;
    for (const image of images) {
      if (!image.src) {
        ready = false;
      } else if (!image.complete) {
        ready = false;
      } else if (image.naturalWidth === 0) {
        if (!warnedImages.has(image)) {
          warnedImages.add(image);
          console.warn(`[${label}] Failed to load image: ${image.src}`);
        }
      }
    }

    if (ready) settled = true;
    return ready;
  }

  return isReady;
}
