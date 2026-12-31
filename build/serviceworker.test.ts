import { describe, expect, test, vi } from "vitest";
import { cacheDateien, serviceWorkerQuelle } from "./serviceworker";

const URSPRUNG = "https://beispiel.ch";
const DATEIEN = ["/zapp/", "/zapp/assets/app-abc.js", "/zapp/bilder/m-2011-03.png"];

type Anfrage = { url: string; method: string; mode?: string; cache?: string };

/** Führt den erzeugten Service Worker in einer nachgebauten Umgebung aus. */
function starte(alteCaches: string[] = []) {
  const speicher = new Map<string, Map<string, unknown>>(alteCaches.map((name) => [name, new Map()]));
  const geholt: Anfrage[] = [];
  const pfad = (url: string) => new URL(url, URSPRUNG).pathname;

  const fetch = vi.fn(async (anfrage: Anfrage) => {
    geholt.push(anfrage);
    return { von: "netz", url: anfrage.url };
  });

  const caches = {
    open: async (name: string) => {
      if (!speicher.has(name)) speicher.set(name, new Map());
      const eintraege = speicher.get(name)!;
      return {
        addAll: async (anfragen: Anfrage[]) => {
          for (const anfrage of anfragen) {
            await fetch(anfrage);
            eintraege.set(pfad(anfrage.url), { von: "cache", url: pfad(anfrage.url) });
          }
        },
        match: async (anfrage: Anfrage | string) =>
          eintraege.get(pfad(typeof anfrage === "string" ? anfrage : anfrage.url)),
      };
    },
    keys: async () => [...speicher.keys()],
    delete: async (name: string) => speicher.delete(name),
  };

  class Request {
    url: string;
    method = "GET";
    cache?: string;
    constructor(url: string, optionen: { cache?: string } = {}) {
      this.url = url;
      this.cache = optionen.cache;
    }
  }

  const lauscher: Record<string, (ereignis: unknown) => void> = {};
  const self = {
    addEventListener: (typ: string, fn: (ereignis: unknown) => void) => void (lauscher[typ] = fn),
    skipWaiting: vi.fn(async () => {}),
    clients: { claim: vi.fn(async () => {}) },
    location: { origin: URSPRUNG },
  };

  new Function("self", "caches", "fetch", "Request", serviceWorkerQuelle(DATEIEN, "v2", "/zapp/"))(
    self,
    caches,
    fetch,
    Request,
  );

  const loese = async (typ: "install" | "activate") => {
    const wartet: Promise<unknown>[] = [];
    lauscher[typ]?.({ waitUntil: (versprechen: Promise<unknown>) => wartet.push(versprechen) });
    await Promise.all(wartet);
  };

  const hole = async (anfrage: Partial<Anfrage> & { url: string }) => {
    let antwort: Promise<unknown> | undefined;
    lauscher.fetch?.({
      request: { method: "GET", ...anfrage },
      respondWith: (versprechen: Promise<unknown>) => void (antwort = versprechen),
    });
    return antwort === undefined ? "nicht behandelt" : await antwort;
  };

  return { speicher, geholt, fetch, self, loese, hole };
}

describe("Service Worker", () => {
  test("legt bei der Installation alle Dateien in den Cache", async () => {
    const { speicher, loese } = starte();
    await loese("install");
    expect([...(speicher.get("zapp-v2")?.keys() ?? [])]).toEqual(DATEIEN);
  });

  test("holt die Dateien am HTTP-Cache vorbei, damit sie zur Version passen", async () => {
    const { geholt, loese } = starte();
    await loese("install");
    expect(geholt.map((anfrage) => anfrage.cache)).toEqual(["reload", "reload", "reload"]);
  });

  test("übernimmt sofort, ohne auf das Schliessen der App zu warten", async () => {
    const { self, loese } = starte();
    await loese("install");
    await loese("activate");
    expect(self.skipWaiting).toHaveBeenCalled();
    expect(self.clients.claim).toHaveBeenCalled();
  });

  test("räumt beim Aktivieren die Caches älterer Versionen weg", async () => {
    const { speicher, loese } = starte(["zapp-v1", "fremd"]);
    await loese("install");
    await loese("activate");
    expect([...speicher.keys()].sort()).toEqual(["fremd", "zapp-v2"]);
  });

  test("beantwortet eine Datei aus dem Cache, ohne Netz", async () => {
    const { fetch, loese, hole } = starte();
    await loese("install");
    fetch.mockClear();
    const antwort = await hole({ url: `${URSPRUNG}/zapp/assets/app-abc.js` });
    expect(antwort).toEqual({ von: "cache", url: "/zapp/assets/app-abc.js" });
    expect(fetch).not.toHaveBeenCalled();
  });

  test("beantwortet einen Seitenaufruf mit der Startseite", async () => {
    const { loese, hole } = starte();
    await loese("install");
    const antwort = await hole({ url: `${URSPRUNG}/zapp/index.html`, mode: "navigate" });
    expect(antwort).toEqual({ von: "cache", url: "/zapp/" });
  });

  test("holt, was nicht im Cache liegt, aus dem Netz", async () => {
    const { loese, hole } = starte();
    await loese("install");
    const antwort = await hole({ url: `${URSPRUNG}/zapp/neu.png` });
    expect(antwort).toMatchObject({ von: "netz" });
  });

  test("lässt fremde Adressen und schreibende Anfragen in Ruhe", async () => {
    const { loese, hole } = starte();
    await loese("install");
    expect(await hole({ url: "https://anderswo.ch/zapp/" })).toBe("nicht behandelt");
    expect(await hole({ url: `${URSPRUNG}/zapp/`, method: "POST" })).toBe("nicht behandelt");
  });
});

describe("cacheDateien", () => {
  test("setzt den Pfad der App davor und nimmt die Startseite statt index.html", () => {
    expect(cacheDateien(["index.html", "assets/app-abc.js", "bilder/a.png"], "/zapp/")).toEqual([
      "/zapp/",
      "/zapp/assets/app-abc.js",
      "/zapp/bilder/a.png",
    ]);
  });

  test("lässt den Service Worker selbst weg", () => {
    expect(cacheDateien(["index.html", "sw.js"], "/zapp/")).toEqual(["/zapp/"]);
  });
});
