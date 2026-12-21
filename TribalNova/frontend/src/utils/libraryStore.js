// IndexedDB storage for the Offline Knowledge Library.
//   meta      – the downloaded content pack (version, time, published schemes)
//   bookmarks – saved article ids
//   files     – PDFs and videos the user adds from this device (stored as Blobs)

const DB_NAME = "tribalnova-offline-library";
const DB_VERSION = 1;
const LEGACY_SCHEME_KEY = "gramagpt-offline-scheme-library";

export const APP_CACHE = "tribalnova-app-v1";

let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("indexeddb-unsupported"));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
      if (!db.objectStoreNames.contains("bookmarks")) db.createObjectStore("bookmarks", { keyPath: "id" });
      if (!db.objectStoreNames.contains("files")) db.createObjectStore("files", { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("indexeddb-blocked"));
  });
  dbPromise.catch(() => { dbPromise = null; });
  return dbPromise;
}

async function run(storeName, mode, action) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const request = action(transaction.objectStore(storeName));
    let result;
    if (request) request.onsuccess = () => { result = request.result; };
    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error || new Error("transaction-aborted"));
  });
}

/* ---------------- Content pack ---------------- */

export async function readPack() {
  const pack = await run("meta", "readonly", (store) => store.get("pack"));
  if (pack) return pack;
  return migrateLegacySchemes();
}

export function savePack(pack) {
  return run("meta", "readwrite", (store) => store.put(pack, "pack"));
}

export async function removePack() {
  await run("meta", "readwrite", (store) => store.delete("pack"));
  if (typeof caches !== "undefined") await caches.delete(APP_CACHE);
}

// Earlier versions kept published schemes in localStorage; move them into IndexedDB once.
async function migrateLegacySchemes() {
  let legacy;
  try {
    legacy = JSON.parse(window.localStorage.getItem(LEGACY_SCHEME_KEY) || "null");
  } catch {
    legacy = null;
  }
  if (!legacy || !Array.isArray(legacy.schemes)) return null;
  const pack = { version: null, savedAt: legacy.syncedAt || null, schemes: legacy.schemes, appCached: false };
  await savePack(pack);
  window.localStorage.removeItem(LEGACY_SCHEME_KEY);
  return pack;
}

/* ---------------- Bookmarks ---------------- */

export async function listBookmarks() {
  const rows = await run("bookmarks", "readonly", (store) => store.getAll());
  return (rows || []).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

export function addBookmark(id) {
  return run("bookmarks", "readwrite", (store) => store.put({ id, savedAt: new Date().toISOString() }));
}

export function removeBookmark(id) {
  return run("bookmarks", "readwrite", (store) => store.delete(id));
}

/* ---------------- Files (PDF library, video lessons) ---------------- */

export async function listFiles(kind) {
  const rows = await run("files", "readonly", (store) => store.getAll());
  return (rows || [])
    .filter((row) => row.kind === kind)
    .map(({ blob, ...info }) => ({ ...info, size: blob?.size ?? info.size }))
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

export async function addFile(kind, file) {
  const row = {
    id: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    kind,
    name: file.name,
    type: file.type,
    size: file.size,
    addedAt: new Date().toISOString(),
    blob: file,
  };
  await run("files", "readwrite", (store) => store.put(row));
  return row.id;
}

export async function getFileBlob(id) {
  const row = await run("files", "readonly", (store) => store.get(id));
  return row?.blob || null;
}

export function removeFile(id) {
  return run("files", "readwrite", (store) => store.delete(id));
}

/* ---------------- Device storage ---------------- */

export async function storageEstimate() {
  if (!navigator.storage?.estimate) return null;
  try {
    const { usage, quota } = await navigator.storage.estimate();
    return { usage: usage || 0, quota: quota || 0 };
  } catch {
    return null;
  }
}

// Asks the browser not to clear the library when the device runs low on space.
export async function requestPersistence() {
  try {
    return (await navigator.storage?.persist?.()) || false;
  } catch {
    return false;
  }
}

// Saves the app's own files, and the library pictures, so the page opens with no network.
// The service worker answers from the same cache. Returns true when the app files were saved.
export async function cacheAppFiles(imageUrls) {
  if (typeof caches === "undefined") return false;
  const cache = await caches.open(APP_CACHE);
  const sameOrigin = (url) => {
    try {
      const parsed = new URL(url, window.location.href);
      return parsed.origin === window.location.origin && !parsed.pathname.startsWith("/api");
    } catch {
      return false;
    }
  };
  await Promise.allSettled(imageUrls.map((url) => cache.add(url)));
  if (!import.meta.env.PROD) return false; // the dev server's modules are not worth keeping
  const shell = await fetch("/", { cache: "reload" });
  if (!shell.ok) return false;
  await cache.put("/index.html", shell);
  const loaded = performance.getEntriesByType("resource")
    .map((entry) => entry.name)
    .filter(sameOrigin)
    .filter((url) => /\/assets\/|\/images\//.test(new URL(url).pathname));
  await Promise.allSettled([...new Set(loaded)].map((url) => cache.add(url)));
  return true;
}
