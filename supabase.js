"use strict";
// Zero-dependency Supabase client (Node 18+ fetch).
// SUPABASE_URL aur SUPABASE_SERVICE_ROLE_KEY set na hon to server local files hi use karta hai.

const URL_BASE = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
const KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const BUCKET = "chat-voice";
const enabled = Boolean(URL_BASE && KEY);

if (!enabled && (URL_BASE || KEY)) {
  throw new Error("SUPABASE_URL aur SUPABASE_SERVICE_ROLE_KEY dono set karein.");
}

async function call(route, { method = "GET", headers = {}, body } = {}) {
  const auth = { apikey: KEY };
  // Purani JWT keys ko Authorization header chahiye; nayi sb_secret_ keys ko nahi.
  if (KEY.startsWith("eyJ")) auth.Authorization = `Bearer ${KEY}`;
  const res = await fetch(URL_BASE + route, { method, headers: { ...auth, ...headers }, body, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`Supabase ${method} ${route} -> ${res.status} ${await res.text()}`);
  return res;
}

async function loadState() {
  const res = await call("/rest/v1/app_state?id=eq.main&select=data");
  const rows = await res.json();
  return rows.length ? rows[0].data : null;
}

async function writeState(json) {
  await call("/rest/v1/app_state", {
    method: "POST",
    headers: { "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
    body: `{"id":"main","updated_at":"${new Date().toISOString()}","data":${json}}`,
  });
}

// Saves ek ke baad ek jaate hain; beech ke changes ek hi save mein jud jaate hain.
let pending = null;
let running = null;

function queueState(json) {
  pending = json;
  if (!running) running = drain();
}

async function drain() {
  await new Promise((r) => setTimeout(r, 500));
  while (pending !== null) {
    const json = pending;
    pending = null;
    try {
      await writeState(json);
    } catch (e) {
      console.error("[Supabase Save Error]", e.message);
      if (pending === null) pending = json;
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
  running = null;
}

async function flush() {
  while (running) await running;
}

const objectPath = (rel) => `/storage/v1/object/${BUCKET}/` + rel.replace(/\\/g, "/").replace(/^chat-voice\//, "").split("/").map(encodeURIComponent).join("/");

async function uploadAudio(rel, data, contentType) {
  await call(objectPath(rel), { method: "POST", headers: { "Content-Type": contentType, "x-upsert": "true" }, body: data });
}

async function downloadAudio(rel) {
  const res = await call(objectPath(rel));
  return Buffer.from(await res.arrayBuffer());
}

module.exports = { enabled, loadState, writeState, queueState, flush, uploadAudio, downloadAudio };
