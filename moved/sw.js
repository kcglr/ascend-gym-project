// The service worker that takes the place of the first app's. Ascend: Daily Quest lived at the top of the
// site until 30 Nov 2026; Ascend 66, in 66/, is the app now.
//
// A phone that kept the first app still has that app's worker, which answers the main link from its own
// offline copy, so the phone would never see that the site has changed. The browser does look for a new
// sw.js whenever the old app is opened, finds this file, and this file undoes the old one: it takes over at
// once, deletes the first app's offline copy, removes its own registration and sends every open window of
// the first app on to Ascend 66. From then on the main link is answered by the network, where index.html
// forwards to 66/.
//
// It leaves alone the first app's save (still in the browser, under its own key) and everything of
// Ascend 66, which has its own worker for 66/ and keeps its copies under "ascend66:".
//
// Keep this file here for as long as a phone may still hold the first app. It answers no requests.
const SCOPE = new URL(self.registration.scope).pathname;
const OLD = 'ascend:' + SCOPE + ':';   // the names the first app's worker gave its copies
const NEXT = SCOPE + '66/';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(OLD)) await caches.delete(key);
    await self.clients.claim();   // a worker can only send a window elsewhere once it controls it
    const windows = await self.clients.matchAll({ type: 'window' });
    await self.registration.unregister();
    for (const w of windows) {
      if (new URL(w.url).pathname.startsWith(NEXT)) continue;   // already in Ascend 66
      try { await w.navigate(NEXT); } catch (e) {}              // a window that cannot be sent is forwarded when it next loads
    }
  })());
});
