import { formatTime, clampTrim, cropRect, outputSize } from "./video-math.js";

const $ = (id) => document.getElementById(id);
const dropZone = $("drop-zone");
const fileInput = $("file-input");
const workspace = $("workspace");
const video = $("preview");
const fileInfo = $("file-info");
const statusEl = $("status");
const trimStart = $("trim-start");
const trimEnd = $("trim-end");
const ratioSelect = $("ratio");
const maxHeightSelect = $("max-height");
const bitrateSelect = $("bitrate");
const watermarkInput = $("watermark");
const exportBtn = $("export");
const cancelBtn = $("cancel-export");
const downloadLink = $("download");

let currentFile = null;
let objectUrl = null;
let downloadUrl = null;
let exporting = false;
let cancelRequested = false;

// Audio graph is created lazily and only once: createMediaElementSource()
// can be called just a single time per media element.
let audioCtx = null;
let audioStreamDest = null;

function setStatus(message) {
  statusEl.textContent = message;
}

function formatSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "-";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = units[0];
  for (let i = 1; i < units.length && value >= 1024; i += 1) {
    value /= 1024;
    unit = units[i];
  }
  return `${value.toFixed(value >= 100 ? 0 : 1)} ${unit}`;
}

function baseName(name) {
  return (name || "video").replace(/\.[^.]+$/, "") || "video";
}

function loadFile(file) {
  if (!file) return;
  if (file.type && !file.type.startsWith("video/")) {
    setStatus("File itu bukan video. Pilih file video ya.");
    return;
  }
  currentFile = file;
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  video.src = objectUrl;
  workspace.hidden = false;
  downloadLink.hidden = true;
  setStatus(`Memuat "${file.name}"…`);
}

fileInput.addEventListener("change", () => loadFile(fileInput.files[0]));

for (const eventName of ["dragenter", "dragover"]) {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add("drag-over");
  });
}
for (const eventName of ["dragleave", "drop"]) {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove("drag-over");
  });
}
dropZone.addEventListener("drop", (event) => {
  loadFile(event.dataTransfer?.files?.[0]);
});

video.addEventListener("loadedmetadata", () => {
  const duration = video.duration;
  trimStart.value = "0";
  trimEnd.value = Number.isFinite(duration) ? duration.toFixed(1) : "0";
  fileInfo.textContent =
    `${currentFile?.name ?? "Video"} — ${video.videoWidth}×${video.videoHeight}, ` +
    `durasi ${formatTime(duration)}, ukuran ${formatSize(currentFile?.size)}`;
  setStatus("Video siap. Ambil thumbnail atau atur potongan lalu ekspor.");
});

video.addEventListener("error", () => {
  setStatus("Browser ini tidak bisa memutar format video tersebut. Coba file MP4/WebM lain.");
});

$("set-start").addEventListener("click", () => {
  trimStart.value = video.currentTime.toFixed(1);
});
$("set-end").addEventListener("click", () => {
  trimEnd.value = video.currentTime.toFixed(1);
});

function seekTo(time) {
  return new Promise((resolve) => {
    const target = Math.min(Math.max(time, 0), Math.max(video.duration - 0.05, 0));
    if (Math.abs(video.currentTime - target) < 0.01 && video.readyState >= 2) {
      resolve();
      return;
    }
    const timer = setTimeout(done, 3000);
    function done() {
      clearTimeout(timer);
      video.removeEventListener("seeked", done);
      resolve();
    }
    video.addEventListener("seeked", done);
    video.currentTime = target;
  });
}

function capturePng(label) {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${baseName(currentFile?.name)}-thumbnail-${label}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      resolve(true);
    }, "image/png");
  });
}

function ensureVideo() {
  if (!currentFile || !video.videoWidth) {
    setStatus("Pilih video dulu ya.");
    return false;
  }
  return true;
}

$("thumb-now").addEventListener("click", async () => {
  if (!ensureVideo()) return;
  video.pause();
  const ok = await capturePng(formatTime(video.currentTime).replaceAll(":", "-"));
  setStatus(ok ? "Thumbnail PNG diunduh." : "Gagal mengambil thumbnail.");
});

$("thumb-set").addEventListener("click", async () => {
  if (!ensureVideo() || !Number.isFinite(video.duration)) return;
  video.pause();
  const resumeAt = video.currentTime;
  let saved = 0;
  for (const percent of [25, 50, 75]) {
    setStatus(`Mengambil thumbnail ${percent}%…`);
    await seekTo((video.duration * percent) / 100);
    if (await capturePng(`${percent}persen`)) saved += 1;
  }
  await seekTo(resumeAt);
  setStatus(saved === 3
    ? "Tiga thumbnail PNG diunduh (25%, 50%, 75%). Kalau hanya satu yang turun, izinkan unduhan ganda di browser."
    : `Berhasil mengunduh ${saved} dari 3 thumbnail.`);
});

function pickMimeType() {
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
}

function ensureAudioTrack() {
  try {
    if (!audioCtx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      audioCtx = new AudioCtor();
      const source = audioCtx.createMediaElementSource(video);
      audioStreamDest = audioCtx.createMediaStreamDestination();
      source.connect(audioStreamDest);
      source.connect(audioCtx.destination); // keep preview audible
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioStreamDest.stream.getAudioTracks()[0] || null;
  } catch {
    return null;
  }
}

function drawFrame(ctx, canvas, crop, watermark) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(
    video,
    crop.x, crop.y, crop.width, crop.height,
    0, 0, canvas.width, canvas.height,
  );
  if (watermark) {
    const fontSize = Math.max(14, Math.round(canvas.height * 0.045));
    const pad = Math.round(fontSize * 0.7);
    ctx.font = `600 ${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.shadowColor = "rgb(0 0 0 / 0.65)";
    ctx.shadowBlur = Math.round(fontSize * 0.25);
    ctx.fillStyle = "#fff";
    ctx.fillText(watermark, canvas.width - pad, canvas.height - pad);
    ctx.shadowBlur = 0;
  }
}

cancelBtn.addEventListener("click", () => {
  cancelRequested = true;
});

exportBtn.addEventListener("click", async () => {
  if (exporting || !ensureVideo()) return;

  const probeCanvas = document.createElement("canvas");
  if (typeof MediaRecorder === "undefined" || typeof probeCanvas.captureStream !== "function") {
    setStatus("Browser ini belum mendukung ekspor video (MediaRecorder/captureStream). Coba Chrome, Edge, atau Firefox versi terbaru di desktop/Android.");
    return;
  }

  const { start, end } = clampTrim(
    Number(trimStart.value), Number(trimEnd.value), video.duration,
  );
  trimStart.value = start.toFixed(1);
  trimEnd.value = end.toFixed(1);

  const ratio = ratioSelect.value;
  const crop = cropRect(video.videoWidth, video.videoHeight, ratio);
  const size = outputSize(
    video.videoWidth, video.videoHeight, ratio, Number(maxHeightSelect.value),
  );
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  const watermark = watermarkInput.value.trim();

  const stream = canvas.captureStream(30);
  const audioTrack = ensureAudioTrack();
  if (audioTrack) stream.addTrack(audioTrack);

  const bitrate = Number(bitrateSelect.value);
  const recorder = new MediaRecorder(stream, {
    mimeType: pickMimeType() || undefined,
    ...(bitrate > 0 ? { videoBitsPerSecond: bitrate } : {}),
  });
  const chunks = [];
  recorder.addEventListener("dataavailable", (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  });

  exporting = true;
  cancelRequested = false;
  exportBtn.disabled = true;
  cancelBtn.hidden = false;
  downloadLink.hidden = true;
  const wasMuted = video.muted;
  video.muted = false; // audio must flow into the recording

  try {
    video.pause();
    await seekTo(start);
    drawFrame(ctx, canvas, crop, watermark);
    recorder.start(250);
    await video.play();

    await new Promise((resolve) => {
      const tick = () => {
        const done = cancelRequested || video.ended || video.currentTime >= end;
        const percent = Math.min(
          100, Math.max(0, ((video.currentTime - start) / (end - start)) * 100),
        );
        setStatus(cancelRequested
          ? "Membatalkan ekspor…"
          : `Mengekspor… ${percent.toFixed(0)}% (${formatTime(video.currentTime - start)} dari ${formatTime(end - start)})`);
        drawFrame(ctx, canvas, crop, watermark);
        if (done) resolve();
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    video.pause();
    const stopped = new Promise((resolve) => {
      recorder.addEventListener("stop", resolve, { once: true });
    });
    recorder.stop();
    await stopped;

    if (cancelRequested) {
      setStatus("Ekspor dibatalkan. Tidak ada file yang dibuat.");
      return;
    }

    const blob = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    downloadUrl = URL.createObjectURL(blob);
    downloadLink.href = downloadUrl;
    downloadLink.download = `${baseName(currentFile?.name)}-potongan.webm`;
    downloadLink.hidden = false;
    downloadLink.click();
    setStatus(
      `Selesai! Hasil ${size.width}×${size.height}, ${formatSize(blob.size)}` +
      `${audioTrack ? ", dengan audio" : ", tanpa audio (browser tidak memberi akses audio)"}. ` +
      "Kalau unduhan tidak mulai, klik tombol Unduh hasil.",
    );
  } catch (error) {
    setStatus(`Ekspor gagal: ${error?.message || "terjadi kesalahan"}. Coba potongan lebih pendek atau browser lain.`);
    if (recorder.state !== "inactive") recorder.stop();
  } finally {
    exporting = false;
    exportBtn.disabled = false;
    cancelBtn.hidden = true;
    video.muted = wasMuted;
  }
});
