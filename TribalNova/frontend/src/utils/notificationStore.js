// IndexedDB storage for notifications, so saved alerts stay readable without internet.
//   cache   – the last list received from the server and when it was received
//   pending – "mark as read" actions made while offline, sent when the network returns
//   local   – alerts made on this device itself (Offline Library updates)
// Everything here is cleared when the user signs out.

const DB_NAME = "tribalnova-notifications";
const DB_VERSION = 1;
const STORE = "kv";
const LOCAL_LIMIT = 20;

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
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("indexeddb-blocked"));
  });
  dbPromise.catch(() => { dbPromise = null; });
  return dbPromise;
}

async function run(mode, action) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
    let result;
    if (request) request.onsuccess = () => { result = request.result; };
    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error || new Error("transaction-aborted"));
  });
}

const get = (key) => run("readonly", (store) => store.get(key));
const put = (key, value) => run("readwrite", (store) => store.put(value, key));

// Storage can fail (private mode, full disk); notifications still work online then.
async function safely(action, fallback) {
  try {
    return await action();
  } catch {
    return fallback;
  }
}

// Updates are applied one after another so two quick changes cannot overwrite each other.
let queue = Promise.resolve();
function serial(action) {
  const next = queue.then(action, action);
  queue = next.catch(() => {});
  return next;
}

/* ---------------- Server list ---------------- */

export function readCache() {
  return safely(() => get("cache"), null);
}

export function saveCache({ notifications, unreadCount }) {
  return serial(() => safely(() => put("cache", {
    notifications,
    unreadCount,
    syncedAt: new Date().toISOString(),
  })));
}

function countUnread(notifications) {
  return notifications.filter((item) => !item.readAt).length;
}

// Changes saved notifications in place (after "mark as read" or a live alert).
export function updateCache(change) {
  return serial(() => safely(async () => {
    const cache = await get("cache");
    if (!cache) return;
    const notifications = change(cache.notifications);
    await put("cache", { ...cache, notifications, unreadCount: countUnread(notifications) });
  }));
}

export function rememberNotification(notification) {
  return updateCache((items) => (
    items.some((item) => item.id === notification.id)
      ? items
      : [notification, ...items].slice(0, 100)
  ));
}

/* ---------------- Offline "mark as read" ---------------- */

export function queueRead(id) {
  return serial(() => safely(async () => {
    const pending = (await get("pending")) || { readIds: [], readAll: false };
    if (!pending.readIds.includes(id)) pending.readIds.push(id);
    await put("pending", pending);
  }));
}

export function queueReadAll() {
  return serial(() => safely(() => put("pending", { readIds: [], readAll: true })));
}

export function readPending() {
  return safely(() => get("pending"), null);
}

export function clearPending() {
  return serial(() => safely(() => put("pending", { readIds: [], readAll: false })));
}

/* ---------------- Alerts made on this device ---------------- */

export function listLocal() {
  return safely(async () => (await get("local")) || [], []);
}

// Adds an alert once; an id that is already saved is left as it is.
export function addLocal(notification) {
  return serial(() => safely(async () => {
    const items = (await get("local")) || [];
    if (items.some((item) => item.id === notification.id)) return;
    const next = [{ readAt: null, createdAt: new Date().toISOString(), ...notification }, ...items];
    await put("local", next.slice(0, LOCAL_LIMIT));
  }));
}

export function markLocalRead(ids) {
  const wanted = new Set(ids);
  return serial(() => safely(async () => {
    const items = (await get("local")) || [];
    const readAt = new Date().toISOString();
    await put("local", items.map((item) => (
      wanted.has(item.id) && !item.readAt ? { ...item, readAt } : item
    )));
  }));
}

/* ---------------- Sign out ---------------- */

export function clearNotificationStore() {
  return serial(() => safely(() => run("readwrite", (store) => store.clear())));
}
