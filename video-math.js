// Pure helpers for adioy-video-tools. No DOM access here, so this file can
// be unit-tested with `node --test`.

/**
 * Format seconds as "m:ss" (or "h:mm:ss" when an hour or more).
 * Invalid input (NaN, negative, non-finite) becomes "0:00".
 */
export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const s = total % 60;
  const m = Math.floor(total / 60) % 60;
  const h = Math.floor(total / 3600);
  const ss = String(s).padStart(2, "0");
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${ss}`;
  return `${m}:${ss}`;
}

/**
 * Clamp a trim range into [0, duration] and guarantee start < end
 * (minimum length 0.1s where the duration allows it).
 */
export function clampTrim(start, end, duration) {
  if (!Number.isFinite(duration) || duration <= 0) return { start: 0, end: 0 };
  let s = Number.isFinite(start) ? start : 0;
  let e = Number.isFinite(end) ? end : duration;
  s = Math.min(Math.max(s, 0), duration);
  e = Math.min(Math.max(e, 0), duration);
  if (e <= s) {
    e = Math.min(duration, s + 0.1);
    if (e <= s) s = Math.max(0, e - 0.1);
  }
  return { start: s, end: e };
}

/**
 * Parse an aspect-ratio string like "9:16" into { w, h, value } where
 * value = w / h. Returns null for "original", empty, or invalid input.
 */
export function parseRatio(text) {
  if (typeof text !== "string") return null;
  const match = text.trim().match(/^(\d+(?:\.\d+)?)\s*[:/x]\s*(\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const w = Number(match[1]);
  const h = Number(match[2]);
  if (!(w > 0) || !(h > 0)) return null;
  return { w, h, value: w / h };
}

function ratioValue(ratio) {
  if (typeof ratio === "number" && Number.isFinite(ratio) && ratio > 0) return ratio;
  const parsed = parseRatio(ratio);
  return parsed ? parsed.value : null;
}

/**
 * Center-crop rectangle inside a srcW x srcH frame that matches `ratio`
 * (a number w/h or a string like "9:16"). With no valid ratio, returns the
 * full frame. Result is integer pixels, always inside the source.
 */
export function cropRect(srcW, srcH, ratio) {
  const width = Math.max(0, Math.floor(srcW) || 0);
  const height = Math.max(0, Math.floor(srcH) || 0);
  if (width === 0 || height === 0) return { x: 0, y: 0, width: 0, height: 0 };
  const value = ratioValue(ratio);
  if (value === null) return { x: 0, y: 0, width, height };

  let cropW = width;
  let cropH = Math.round(width / value);
  if (cropH > height) {
    cropH = height;
    cropW = Math.round(height * value);
  }
  cropW = Math.min(Math.max(cropW, 1), width);
  cropH = Math.min(Math.max(cropH, 1), height);
  return {
    x: Math.floor((width - cropW) / 2),
    y: Math.floor((height - cropH) / 2),
    width: cropW,
    height: cropH,
  };
}

/**
 * Output pixel size for an export: the crop rectangle for `ratio`,
 * scaled down so its height does not exceed `maxHeight` (0/null = original).
 * Dimensions are rounded down to even numbers (friendlier for encoders),
 * with a minimum of 2.
 */
export function outputSize(srcW, srcH, ratio, maxHeight) {
  const crop = cropRect(srcW, srcH, ratio);
  if (crop.width === 0 || crop.height === 0) return { width: 0, height: 0 };
  let { width, height } = crop;
  if (Number.isFinite(maxHeight) && maxHeight > 0 && height > maxHeight) {
    width = Math.round(width * (maxHeight / height));
    height = Math.round(maxHeight);
  }
  const even = (n) => Math.max(2, n - (n % 2));
  return { width: even(width), height: even(height) };
}
