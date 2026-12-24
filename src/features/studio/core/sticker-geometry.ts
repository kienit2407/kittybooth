/** Uniformly scale the original sticker so its longest edge is 20% of the shorter print edge. */
export function computeStickerDrawSize(printWidth: number, printHeight: number, scale: number, imageWidth: number, imageHeight: number) {
  const w = Math.max(1, imageWidth);
  const h = Math.max(1, imageHeight);
  const longest = Math.min(printWidth, printHeight) * 0.2 * scale;
  const factor = longest / Math.max(w, h);
  return { width: w * factor, height: h * factor };
}

export function stickerImageSize(image: CanvasImageSource | undefined) {
  if (image && "naturalWidth" in image && image.naturalWidth > 0 && image.naturalHeight > 0) {
    return { width: image.naturalWidth, height: image.naturalHeight };
  }
  if (image && "width" in image && "height" in image && typeof image.width === "number" && typeof image.height === "number") {
    return { width: Math.max(1, image.width), height: Math.max(1, image.height) };
  }
  return { width: 1, height: 1 };
}
