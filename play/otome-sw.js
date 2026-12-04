// Otome Hearth's service worker (on the device only; the hosted app unregisters it):
// 1. Pictures: answers <img src="/api/.../file/..."> from the files store the app keeps in IndexedDB
//    (packages/app/src/device/idb.ts: database "otome-hearth", store "files", keyed by the path; a record is
//    { bytes, type }, or { blob, type } when it was saved before 0.1.5).
// 2. The installable web app (PWA): keeps the app's own files, so it opens without a network once it has been opened
//    online. Pages are fetched from the network first and the kept copy is used offline; the build's files (their
//    names change with every build) and the icons are kept the first time they load and served from there.
//    ponytail: files of older builds stay in the cache until the browser clears it; stamp a cache version per build
//    (and delete other versions on activate) when the cache size matters.
// 3. A web version built for a sub-path (OTOME_BASE_PATH, such as the tester page's /otome-hearth-test/play/): the
//    app's files are under that path, but Otome still asks for its packaged art at /api/capability-packages/..., so
//    those requests are answered from the copy under the sub-path. Picture addresses stay at the root in every mode.
// Everything else (provider calls) goes to the network as usual.
const DB_NAME = "otome-hearth";
const FILES = "files";
const FILE_PATH = /^\/api\/(?:global-gallery\/file|avatars\/file|sprites\/[^/]+\/file|characters\/(?:personas\/)?[^/]+\/gallery\/file)\//u;
const SHELL_CACHE = "otome-hearth-shell-v1";
/** "/", or the sub-path this worker (and the app) is served from. */
const BASE = new URL("./", self.location.href).pathname;
const PACKAGE_ASSETS = "/api/capability-packages/otome-forge/assets/";
const SHELL = [
  "",
  "manifest.webmanifest",
  "host-mode.js",
  "otome-hearth-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
].map((path) => BASE + path);
const KEPT_PREFIXES = ["assets/", "icons/", PACKAGE_ASSETS.slice(1)].map((path) => BASE + path);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

function readFile(path) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB_NAME);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      if (!db.objectStoreNames.contains(FILES)) {
        db.close();
        resolve(null);
        return;
      }
      const request = db.transaction(FILES, "readonly").objectStore(FILES).get(path);
      request.onsuccess = () => {
        db.close();
        resolve(request.result ?? null);
      };
      request.onerror = () => {
        db.close();
        reject(request.error);
      };
    };
  });
}

/** The network's answer, kept for offline; the kept copy when the network fails. */
async function networkFirst(request, cacheKey) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(cacheKey, response.clone());
    return response;
  } catch (error) {
    const kept = await cache.match(cacheKey);
    if (kept) return kept;
    throw error;
  }
}

/** The kept copy, or the network's answer kept for next time. */
async function cacheFirst(request) {
  const cache = await caches.open(SHELL_CACHE);
  const kept = await cache.match(request);
  if (kept) return kept;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (FILE_PATH.test(url.pathname)) {
    event.respondWith(
      readFile(decodeURI(url.pathname)).then(
        (file) =>
          file
            ? new Response(file.bytes ?? file.blob, {
                headers: { "content-type": file.type, "cache-control": "no-cache" },
              })
            : new Response("Not found", { status: 404 }),
        () => new Response("Not found", { status: 404 }),
      ),
    );
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, BASE));
    return;
  }
  if (SHELL.includes(url.pathname)) {
    event.respondWith(networkFirst(request, url.pathname));
    return;
  }
  if (BASE !== "/" && url.pathname.startsWith(PACKAGE_ASSETS)) {
    event.respondWith(cacheFirst(new Request(BASE + url.pathname.slice(1) + url.search)));
    return;
  }
  if (KEPT_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) event.respondWith(cacheFirst(request));
});
