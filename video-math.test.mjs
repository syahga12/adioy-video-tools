import { test } from "node:test";
import assert from "node:assert/strict";
import { formatTime, clampTrim, parseRatio, cropRect, outputSize } from "./video-math.js";

test("formatTime formats minutes and seconds", () => {
  assert.equal(formatTime(0), "0:00");
  assert.equal(formatTime(5), "0:05");
  assert.equal(formatTime(65), "1:05");
  assert.equal(formatTime(600), "10:00");
  assert.equal(formatTime(3661), "1:01:01");
  assert.equal(formatTime(59.9), "0:59");
});

test("formatTime handles invalid input", () => {
  assert.equal(formatTime(NaN), "0:00");
  assert.equal(formatTime(-3), "0:00");
  assert.equal(formatTime(Infinity), "0:00");
  assert.equal(formatTime(undefined), "0:00");
});

test("clampTrim keeps a valid range untouched", () => {
  assert.deepEqual(clampTrim(2, 8, 10), { start: 2, end: 8 });
});

test("clampTrim clamps out-of-range values", () => {
  assert.deepEqual(clampTrim(-5, 99, 10), { start: 0, end: 10 });
  assert.deepEqual(clampTrim(NaN, NaN, 10), { start: 0, end: 10 });
});

test("clampTrim guarantees start < end", () => {
  const a = clampTrim(5, 5, 10);
  assert.ok(a.end > a.start);
  const b = clampTrim(10, 10, 10);
  assert.ok(b.end > b.start);
  assert.ok(b.start >= 0 && b.end <= 10);
  const c = clampTrim(8, 3, 10);
  assert.ok(c.end > c.start);
});

test("clampTrim handles missing duration", () => {
  assert.deepEqual(clampTrim(1, 2, 0), { start: 0, end: 0 });
  assert.deepEqual(clampTrim(1, 2, NaN), { start: 0, end: 0 });
});

test("parseRatio parses common ratios", () => {
  assert.deepEqual(parseRatio("9:16"), { w: 9, h: 16, value: 9 / 16 });
  assert.deepEqual(parseRatio("1:1"), { w: 1, h: 1, value: 1 });
  assert.equal(parseRatio("16/9").value, 16 / 9);
  assert.equal(parseRatio(" 4 : 5 ").value, 4 / 5);
});

test("parseRatio rejects original and invalid input", () => {
  assert.equal(parseRatio("original"), null);
  assert.equal(parseRatio(""), null);
  assert.equal(parseRatio("abc"), null);
  assert.equal(parseRatio("0:9"), null);
  assert.equal(parseRatio("9:0"), null);
  assert.equal(parseRatio(null), null);
  assert.equal(parseRatio(9 / 16), null);
});

test("cropRect returns full frame without a ratio", () => {
  assert.deepEqual(cropRect(1920, 1080, "original"), { x: 0, y: 0, width: 1920, height: 1080 });
  assert.deepEqual(cropRect(1920, 1080, null), { x: 0, y: 0, width: 1920, height: 1080 });
});

test("cropRect center-crops landscape to portrait", () => {
  // 1920x1080 -> 9:16 keeps full height, width = 1080 * 9/16 = 607.5 -> 608
  const r = cropRect(1920, 1080, "9:16");
  assert.equal(r.height, 1080);
  assert.equal(r.width, 608);
  assert.equal(r.x, Math.floor((1920 - 608) / 2));
  assert.equal(r.y, 0);
});

test("cropRect center-crops portrait to landscape", () => {
  const r = cropRect(1080, 1920, "16:9");
  assert.equal(r.width, 1080);
  assert.equal(r.height, 608);
  assert.equal(r.x, 0);
  assert.equal(r.y, Math.floor((1920 - 608) / 2));
});

test("cropRect square and numeric ratio", () => {
  assert.deepEqual(cropRect(1920, 1080, "1:1"), { x: 420, y: 0, width: 1080, height: 1080 });
  assert.deepEqual(cropRect(800, 600, 1), { x: 100, y: 0, width: 600, height: 600 });
});

test("cropRect handles degenerate sizes", () => {
  assert.deepEqual(cropRect(0, 1080, "9:16"), { x: 0, y: 0, width: 0, height: 0 });
  const r = cropRect(3, 3, "9:16");
  assert.ok(r.width >= 1 && r.height >= 1);
  assert.ok(r.x + r.width <= 3 && r.y + r.height <= 3);
});

test("outputSize keeps original size by default", () => {
  assert.deepEqual(outputSize(1920, 1080, "original", 0), { width: 1920, height: 1080 });
  assert.deepEqual(outputSize(1920, 1080, "9:16", null), { width: 608, height: 1080 });
});

test("outputSize scales down to max height", () => {
  assert.deepEqual(outputSize(1920, 1080, "original", 720), { width: 1280, height: 720 });
  assert.deepEqual(outputSize(1920, 1080, "original", 480), { width: 852, height: 480 });
  // Already smaller than the cap: unchanged.
  assert.deepEqual(outputSize(640, 360, "original", 720), { width: 640, height: 360 });
});

test("outputSize returns even dimensions", () => {
  const s = outputSize(1919, 1079, "original", 0);
  assert.equal(s.width % 2, 0);
  assert.equal(s.height % 2, 0);
  assert.deepEqual(outputSize(0, 0, "9:16", 720), { width: 0, height: 0 });
});
