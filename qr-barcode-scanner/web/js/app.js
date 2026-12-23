const $ = id => document.getElementById(id);
const reader = window.ZXing?.BrowserMultiFormatReader ? new window.ZXing.BrowserMultiFormatReader() : null;
let stream = null, rafId = null, lastText = "";
const historyItems = [];

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function pushHistory(format, text) {
  const entry = `[${format}] ${text}`;
  if (historyItems[0] === entry) return;
  historyItems.unshift(entry);
  if (historyItems.length > 15) historyItems.pop();
  $("history").innerHTML = historyItems.map(x => `<li>${escapeHtml(x)}</li>`).join("");
}
function showResult(text, format = "CODE") {
  lastText = text;
  $("formatBadge").textContent = format;
  $("result").textContent = text;
  pushHistory(format, text);
}
async function decodeImg(img) {
  if ("BarcodeDetector" in window) {
    try { const c = await new BarcodeDetector().detect(img); if (c.length) { showResult(c[0].rawValue, c[0].format || "BarcodeDetector"); $("status").textContent = "OK (BarcodeDetector)"; return; } } catch (_) {}
  }
  if (reader) {
    try { const r = await reader.decodeFromImageElement(img); showResult(r.getText(), "ZXing"); $("status").textContent = "OK (ZXing)"; return; } catch (_) {}
  }
  $("status").textContent = "Код не знайдено.";
}
async function loop() {
  const v = $("video");
  if (stream && v.readyState >= 2 && "BarcodeDetector" in window) {
    try { const c = await new BarcodeDetector().detect(v); if (c.length) { showResult(c[0].rawValue, c[0].format || "CAM"); $("status").textContent = "Знайдено з камери."; } } catch (_) {}
  }
  rafId = requestAnimationFrame(loop);
}
$("btnStart").onclick = async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    const v = $("video"); v.srcObject = stream; await v.play();
    $("btnStart").disabled = true; $("btnStop").disabled = false;
    $("status").textContent = "Камера активна.";
    rafId = requestAnimationFrame(loop);
  } catch (e) { $("status").textContent = "Помилка камери: " + (e?.message || e); }
};
$("btnStop").onclick = () => {
  if (rafId) cancelAnimationFrame(rafId);
  stream?.getTracks().forEach(t => t.stop());
  stream = null; $("video").srcObject = null;
  $("btnStart").disabled = false; $("btnStop").disabled = true;
  $("status").textContent = "Зупинено.";
};
$("fileInput").onchange = e => {
  const f = e.target.files?.[0]; if (!f) return;
  const u = URL.createObjectURL(f); const img = new Image();
  img.onload = async () => { await decodeImg(img); URL.revokeObjectURL(u); };
  img.src = u;
};
$("btnCopy").onclick = async () => {
  if (!lastText) return;
  try { await navigator.clipboard.writeText(lastText); $("status").textContent = "Скопійовано."; } catch (_) {}
};
