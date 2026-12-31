import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import type { Plugin } from "vite";

// Der Service Worker macht die App offline nutzbar (Spezifikation, Abschnitt 10): Bei der
// Installation legt er alle Dateien der App in den Cache und beantwortet danach jede
// Anfrage von dort. Eine neue Version der App erhält einen neuen Cache.

const NAME = "sw.js";

/** Die Adressen für den Cache. `dateien` sind Pfade im Ausgabeordner. */
export function cacheDateien(dateien: string[], basis: string): string[] {
  return dateien
    .filter((datei) => datei !== NAME)
    .map((datei) => (datei === "index.html" ? basis : basis + datei));
}

/** Der Quelltext des Service Workers. `version` ändert sich mit jedem Inhalt der App. */
export function serviceWorkerQuelle(adressen: string[], version: string, basis: string): string {
  return `// Erzeugt von build/serviceworker.ts. Nicht von Hand ändern.
const CACHE = ${JSON.stringify(`zapp-${version}`)};
const START = ${JSON.stringify(basis)};
const DATEIEN = ${JSON.stringify(adressen, null, 2)};

self.addEventListener("install", (ereignis) => {
  ereignis.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(DATEIEN.map((datei) => new Request(datei, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (ereignis) => {
  ereignis.waitUntil(
    caches
      .keys()
      .then((namen) =>
        Promise.all(
          namen
            .filter((name) => name.startsWith("zapp-") && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (ereignis) => {
  const anfrage = ereignis.request;
  if (anfrage.method !== "GET") return;
  if (new URL(anfrage.url).origin !== self.location.origin) return;
  ereignis.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const treffer = await cache.match(anfrage, { ignoreSearch: true });
      if (treffer) return treffer;
      if (anfrage.mode === "navigate") {
        const start = await cache.match(START);
        if (start) return start;
      }
      return fetch(anfrage);
    }),
  );
});
`;
}

function alleDateien(ordner: string): string[] {
  return readdirSync(ordner, { withFileTypes: true }).flatMap((eintrag) => {
    const pfad = join(ordner, eintrag.name);
    return eintrag.isDirectory() ? alleDateien(pfad) : [pfad];
  });
}

/** Schreibt nach dem Build `sw.js` mit der Liste aller ausgelieferten Dateien. */
export function serviceWorker(): Plugin {
  let basis = "/";
  let ausgabe = "dist";
  return {
    name: "zapp-service-worker",
    apply: "build",
    configResolved(config) {
      basis = config.base;
      ausgabe = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const pfade = alleDateien(ausgabe)
        .filter((pfad) => relative(ausgabe, pfad) !== NAME)
        .sort();
      const hash = createHash("sha256");
      for (const pfad of pfade) hash.update(relative(ausgabe, pfad)).update(readFileSync(pfad));
      const dateien = pfade.map((pfad) => relative(ausgabe, pfad).split(sep).join("/"));
      writeFileSync(
        join(ausgabe, NAME),
        serviceWorkerQuelle(cacheDateien(dateien, basis), hash.digest("hex").slice(0, 12), basis),
      );
    },
  };
}
