// Only serve a static offline notice. Never store page responses or account data.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.mode === "navigate" &&
    event.request.method === "GET" &&
    url.origin === self.location.origin &&
    !/^\/(admin|account|api)(\/|$)/.test(url.pathname)
  ) {
    event.respondWith(
      fetch(event.request).catch(
        () =>
          new Response(
            '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline | One Albuquerque Fund</title><main><h1>You are offline.</h1><p>Reconnect to explore One Albuquerque Fund programs or submit a request.</p><a href="/">Try the homepage</a></main></html>',
            {
              status: 503,
              headers: {
                "Content-Type": "text/html",
                "Cache-Control": "no-store",
              },
            },
          ),
      ),
    );
  }
});
