// The service worker: keeps the site usable without a connection. The build
// writes it to out/sw.js (scripts/make-worker.mts) with the values below.
//
// Pages and page data come from the network first, so visitors always read the
// newest version, and from the saved copy when there is no connection. Build files
// have a new name whenever they change, so the saved copy is used straight away.
// Nothing sent to another site, such as a contact note, passes through here.

const VERSION = __VERSION__;
const OFFLINE = __OFFLINE__;
const FILES = __FILES__;

const PREFIX = "mtm-";
const CACHE = PREFIX + VERSION;
/** A page saved earlier is shown when the network takes longer than this. */
const PATIENCE_MS = 4000;
const AT_ONCE = 6;
// Hosts may vary answers by request headers; one saved copy serves them all.
const ANY = { cacheName: CACHE, ignoreVary: true };

/** A redirected answer cannot be given to a page request, so it is rebuilt. */
const plain = (response) =>
  response.redirected
    ? new Response(response.body, { status: response.status, statusText: response.statusText, headers: response.headers })
    : response;

async function save(cache, address) {
  // Asks the host whether the browser's own copy is still current.
  const response = await fetch(address, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${address} answered ${response.status}`);
  await cache.put(address, plain(response));
}

async function install() {
  const cache = await caches.open(CACHE);
  // A visitor who asked to save data gets the offline page now and the rest as it is read.
  const wanted = [OFFLINE, ...(self.navigator.connection?.saveData ? [] : FILES)];
  // A few at a time, so saving never crowds out the page being read.
  let next = 0;
  const worker = async () => {
    while (next < wanted.length) await save(cache, wanted[next++]);
  };
  // All or nothing: if one file fails, the browser tries again on a later visit.
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
}

async function clearOld() {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)));
  // Looks after the page that installed it, without waiting for a reload.
  await self.clients.claim();
}

// A new version waits until every tab of the old one is closed, so an open page
// never loses the files it is using.
self.addEventListener("install", (event) => event.waitUntil(install()));
self.addEventListener("activate", (event) => event.waitUntil(clearOld()));

/** Keeps a copy of a good answer, without making the page wait for it. */
function keep(event, key, response) {
  if (response.status === 200 && response.type === "basic") {
    const copy = plain(response.clone());
    // A full disk must not break the page.
    event.waitUntil(caches.open(CACHE).then((cache) => cache.put(key, copy)).catch(() => {}));
  }
  return response;
}

/**
 * The saved copy of a page or its data. The query is left out: it never changes
 * which file a static host sends.
 */
async function saved(url) {
  const found = await caches.match(url.pathname, ANY);
  if (found || url.pathname.endsWith("/") || /\.[a-z0-9]+$/i.test(url.pathname)) return found;
  // "/about" is "/about/".
  return caches.match(`${url.pathname}/`, ANY);
}

async function networkFirst(event, url, isPage) {
  const old = await saved(url);
  const fresh = fetch(event.request).then((response) => keep(event, url.pathname, response));
  try {
    if (!old) return await fresh;
    let timer;
    const slow = new Promise((resolve) => {
      timer = setTimeout(() => resolve(old.clone()), PATIENCE_MS);
    });
    // A slow answer still arrives and updates the saved copy.
    event.waitUntil(fresh.catch(() => {}));
    return await Promise.race([fresh, slow]).finally(() => clearTimeout(timer));
  } catch {
    if (old) return old;
    if (isPage) return (await caches.match(OFFLINE, ANY)) ?? Response.error();
    return Response.error();
  }
}

async function savedFirst(event) {
  const found = await caches.match(event.request, ANY);
  if (found) return found;
  return keep(event, event.request, await fetch(event.request));
}

/** Pictures and icons: the saved copy at once, refreshed for next time. */
async function savedThenRefresh(event, url) {
  const found = (await caches.match(event.request, ANY)) ?? (await caches.match(url.pathname, ANY));
  const fresh = fetch(event.request).then((response) => keep(event, event.request, response));
  if (!found) return fresh;
  event.waitUntil(fresh.catch(() => {}));
  return found;
}

/** The router asks for a page's headers alone before it fetches the page's data. */
async function headersOnly(event, url) {
  try {
    return await fetch(event.request);
  } catch {
    const old = await saved(url);
    return old ? new Response(null, { status: 200, headers: old.headers }) : Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname === "/sw.js") return;
  // The host's measurement scripts and the CV always come fresh from the network.
  if (url.pathname.startsWith("/_vercel/") || url.pathname.endsWith(".pdf")) return;
  if (request.method === "HEAD") return event.respondWith(headersOnly(event, url));
  if (request.method !== "GET" || request.headers.has("range")) return;

  if (request.mode === "navigate") event.respondWith(networkFirst(event, url, true));
  else if (url.pathname.startsWith("/_next/static/")) event.respondWith(savedFirst(event));
  else if (url.pathname.endsWith(".txt")) event.respondWith(networkFirst(event, url, false));
  else event.respondWith(savedThenRefresh(event, url));
});
