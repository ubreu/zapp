// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test } from "vitest";
import { ladePruefstand, leererPruefstand, type Pruefstand } from "../lernen/pruefstand";
import { ladeFortschritt } from "../lernen/speicher";
import { deutsch, mathe } from "../lernen/testhilfen";
import type { Aufgabe } from "../modell/typen";
import { Pruefmodus } from "./Pruefmodus";

afterEach(cleanup);

const POOL: Aufgabe[] = [
  mathe("m-2021-03", "M5", {
    quelle: { art: "original", jahr: 2021, nummer: "3" },
    text: "Ein Zug fährt 90 km in 30 Minuten.",
    items: [{ id: "a", format: "zahl", loesung: 180, einheit: "km/h", rechnung: "90 * 2" }],
    loesungsweg: ["30 Minuten sind eine halbe Stunde.", "2 · 90 km = 180 km"],
  }),
  deutsch("d-2022-13", "D6", {
    quelle: { art: "original", jahr: 2022, nummer: "13" },
    text: "Bilde ein Nomen aus der Wortfamilie.",
    items: [
      {
        id: "a",
        frage: "leiden",
        format: "text_liste",
        loesung: "Leiden",
        akzeptiert: ["Leidenschaft"],
        toleriert: ["Leidender"],
        falsch: [{ antwort: "Leid", hinweis: "Das ist ein anderes Wort der Familie." }],
      },
    ],
    loesungsweg: ["Nomen schreibt man gross."],
  }),
  deutsch("d-gen-01", "D2", {
    quelle: { art: "generiert" },
    text: "Setze das Verb in die verlangte Form.",
    geprueft: false,
  }),
];

function ablage() {
  const daten = new Map<string, string>();
  return {
    getItem: (schluessel: string) => daten.get(schluessel) ?? null,
    setItem: (schluessel: string, wert: string) => void daten.set(schluessel, wert),
  };
}

function zeige(optionen: { freigaben?: Pruefstand; speicher?: ReturnType<typeof ablage> } = {}) {
  const speicher = optionen.speicher ?? ablage();
  const exporte: string[] = [];
  render(
    <Pruefmodus
      aufgaben={POOL}
      freigaben={optionen.freigaben ?? leererPruefstand()}
      ablage={speicher}
      onExport={(inhalt) => exporte.push(inhalt)}
    />,
  );
  return { speicher, exporte, nutzer: userEvent.setup() };
}

const liste = () => screen.getByRole("list", { name: "Aufgaben" });
const zeile = (id: string) => {
  const kopf = within(liste()).getByRole("button", { name: new RegExp(`^${id}\\b`) });
  return kopf.closest("li") as HTMLElement;
};
const oeffne = async (nutzer: ReturnType<typeof userEvent.setup>, id: string) => {
  await nutzer.click(within(zeile(id)).getByRole("button", { name: new RegExp(`^${id}\\b`) }));
  return within(zeile(id));
};

describe("Liste", () => {
  test("zeigt alle Aufgaben mit Thema, Quelle und Status", () => {
    zeige();
    expect(within(liste()).getAllByRole("listitem")).toHaveLength(3);
    const original = within(zeile("m-2021-03"));
    expect(original.getByText(/Geschwindigkeit, Weg, Zeit/)).toBeTruthy();
    expect(original.getByText(/Prüfung 2021, Aufgabe 3/)).toBeTruthy();
    expect(original.getByText("Freigegeben")).toBeTruthy();
    const generiert = within(zeile("d-gen-01"));
    expect(generiert.getByText(/Generiert/)).toBeTruthy();
    expect(generiert.getByText("Gesperrt")).toBeTruthy();
  });

  test("nennt, wie viele Aufgaben freigegeben und gesperrt sind", () => {
    zeige();
    expect(screen.getByText("3 Aufgaben · 2 freigegeben · 1 gesperrt")).toBeTruthy();
  });

  test("eine geöffnete Aufgabe zeigt Text, Lösung, Rechnung und Lösungsweg", async () => {
    const { nutzer } = zeige();
    expect(screen.queryByText("Ein Zug fährt 90 km in 30 Minuten.")).toBeNull();
    const aufgabe = await oeffne(nutzer, "m-2021-03");
    expect(aufgabe.getByText("Ein Zug fährt 90 km in 30 Minuten.")).toBeTruthy();
    expect(aufgabe.getByText("180 km/h")).toBeTruthy();
    expect(aufgabe.getByText("90 * 2")).toBeTruthy();
    expect(aufgabe.getByText("2 · 90 km = 180 km")).toBeTruthy();
  });

  test("zeigt akzeptierte, tolerierte und falsche Antworten mit Hinweis", async () => {
    const { nutzer } = zeige();
    const aufgabe = await oeffne(nutzer, "d-2022-13");
    expect(aufgabe.getByText("Leiden")).toBeTruthy();
    expect(aufgabe.getByText("Leidenschaft")).toBeTruthy();
    expect(aufgabe.getByText("Leidender")).toBeTruthy();
    expect(aufgabe.getByText(/Leid: Das ist ein anderes Wort der Familie\./)).toBeTruthy();
  });

  test("eine Aufgabe lässt sich wieder schliessen", async () => {
    const { nutzer } = zeige();
    await oeffne(nutzer, "m-2021-03");
    await oeffne(nutzer, "m-2021-03");
    expect(screen.queryByText("Ein Zug fährt 90 km in 30 Minuten.")).toBeNull();
  });

  test("eine Aufgabe lässt sich ausprobieren", async () => {
    const { nutzer } = zeige();
    const aufgabe = await oeffne(nutzer, "m-2021-03");
    await nutzer.click(aufgabe.getByRole("button", { name: "Ausprobieren" }));
    expect(aufgabe.getByRole("button", { name: "Prüfen" })).toBeTruthy();
  });
});

describe("Freigabe", () => {
  test("sperren hält die Aufgabe als gesperrt fest", async () => {
    const { nutzer, speicher } = zeige();
    const aufgabe = await oeffne(nutzer, "m-2021-03");
    await nutzer.click(aufgabe.getByRole("button", { name: "Sperren" }));
    expect(aufgabe.getByText("Gesperrt")).toBeTruthy();
    expect(ladePruefstand(speicher).aufgaben["m-2021-03"]).toEqual({ status: "gesperrt" });
    expect(screen.getByText("3 Aufgaben · 1 freigegeben · 2 gesperrt")).toBeTruthy();
  });

  test("freigeben nimmt eine erzeugte Aufgabe in den Pool auf", async () => {
    const { nutzer, speicher } = zeige();
    const aufgabe = await oeffne(nutzer, "d-gen-01");
    expect(aufgabe.getByRole("button", { name: "Sperren" }).getAttribute("aria-pressed")).toBe("true");
    await nutzer.click(aufgabe.getByRole("button", { name: "Freigeben" }));
    expect(aufgabe.getByText("Freigegeben")).toBeTruthy();
    expect(ladePruefstand(speicher).aufgaben["d-gen-01"]).toEqual({ status: "frei" });
  });

  test("der Stand aus dem Repository gilt, bis er auf dem Gerät geändert wird", async () => {
    const freigaben: Pruefstand = { version: 1, aufgaben: { "d-gen-01": { status: "frei" } } };
    const { nutzer, speicher } = zeige({ freigaben });
    expect(within(zeile("d-gen-01")).getByText("Freigegeben")).toBeTruthy();
    const aufgabe = await oeffne(nutzer, "d-gen-01");
    await nutzer.click(aufgabe.getByRole("button", { name: "Sperren" }));
    expect(aufgabe.getByText("Gesperrt")).toBeTruthy();
    expect(ladePruefstand(speicher).aufgaben["d-gen-01"]).toEqual({ status: "gesperrt" });
  });

  test("eine Notiz wird gespeichert und in der Liste angezeigt", async () => {
    const { nutzer, speicher } = zeige();
    const aufgabe = await oeffne(nutzer, "d-2022-13");
    await nutzer.type(aufgabe.getByRole("textbox", { name: "Notiz" }), "Liste prüfen");
    expect(ladePruefstand(speicher).aufgaben["d-2022-13"]).toEqual({ notiz: "Liste prüfen" });
    expect(aufgabe.getByText("Notiz", { selector: ".pruef-status" })).toBeTruthy();
  });

  test("ein gespeicherter Stand ist beim nächsten Öffnen wieder da", async () => {
    const { nutzer, speicher } = zeige();
    const aufgabe = await oeffne(nutzer, "m-2021-03");
    await nutzer.click(aufgabe.getByRole("button", { name: "Sperren" }));
    cleanup();
    zeige({ speicher });
    expect(within(zeile("m-2021-03")).getByText("Gesperrt")).toBeTruthy();
  });
});

describe("Filter", () => {
  test("nach Fach", async () => {
    const { nutzer } = zeige();
    const fach = within(screen.getByRole("group", { name: "Fach" }));
    await nutzer.click(fach.getByRole("button", { name: "Mathematik" }));
    expect(within(liste()).getAllByRole("listitem")).toHaveLength(1);
    await nutzer.click(fach.getByRole("button", { name: "Deutsch" }));
    expect(within(liste()).getAllByRole("listitem")).toHaveLength(2);
    await nutzer.click(fach.getByRole("button", { name: "Alle" }));
    expect(within(liste()).getAllByRole("listitem")).toHaveLength(3);
  });

  test("nach Status", async () => {
    const { nutzer } = zeige();
    const status = within(screen.getByRole("group", { name: "Status" }));
    await nutzer.click(status.getByRole("button", { name: "Gesperrt" }));
    expect(within(liste()).getAllByRole("listitem")).toHaveLength(1);
    expect(zeile("d-gen-01")).toBeTruthy();
    await nutzer.click(status.getByRole("button", { name: "Freigegeben" }));
    expect(within(liste()).getAllByRole("listitem")).toHaveLength(2);
  });

  test("nach Quelle", async () => {
    const { nutzer } = zeige();
    const quelle = within(screen.getByRole("group", { name: "Quelle" }));
    await nutzer.click(quelle.getByRole("button", { name: "Zusatzpool" }));
    expect(within(liste()).getAllByRole("listitem")).toHaveLength(1);
    expect(zeile("d-gen-01")).toBeTruthy();
    await nutzer.click(quelle.getByRole("button", { name: "Prüfungen" }));
    expect(within(liste()).getAllByRole("listitem")).toHaveLength(2);
    await nutzer.click(quelle.getByRole("button", { name: "Varianten" }));
    expect(screen.getByText("Keine Aufgabe passt zu dieser Auswahl.")).toBeTruthy();
  });

  test("nach Notiz", async () => {
    const freigaben: Pruefstand = { version: 1, aufgaben: { "d-2022-13": { notiz: "ansehen" } } };
    const { nutzer } = zeige({ freigaben });
    const status = within(screen.getByRole("group", { name: "Status" }));
    await nutzer.click(status.getByRole("button", { name: "Mit Notiz" }));
    expect(within(liste()).getAllByRole("listitem")).toHaveLength(1);
    expect(zeile("d-2022-13")).toBeTruthy();
  });

  test("passt keine Aufgabe, steht das da", async () => {
    const { nutzer } = zeige();
    const status = within(screen.getByRole("group", { name: "Status" }));
    await nutzer.click(status.getByRole("button", { name: "Mit Notiz" }));
    expect(screen.getByText("Keine Aufgabe passt zu dieser Auswahl.")).toBeTruthy();
  });
});

describe("Export", () => {
  test("die Datei enthält den Stand aus dem Repository und die Änderungen auf dem Gerät", async () => {
    const freigaben: Pruefstand = { version: 1, aufgaben: { "d-gen-01": { status: "frei" } } };
    const { nutzer, exporte } = zeige({ freigaben });
    const aufgabe = await oeffne(nutzer, "m-2021-03");
    await nutzer.click(aufgabe.getByRole("button", { name: "Sperren" }));
    await nutzer.click(screen.getByRole("button", { name: "Freigaben exportieren" }));
    expect(exporte).toHaveLength(1);
    expect(JSON.parse(exporte[0] ?? "")).toEqual({
      version: 1,
      aufgaben: { "d-gen-01": { status: "frei" }, "m-2021-03": { status: "gesperrt" } },
    });
  });

  test("was der Aufgabe entspricht, steht nicht in der Datei", async () => {
    const { nutzer, exporte } = zeige();
    const aufgabe = await oeffne(nutzer, "m-2021-03");
    await nutzer.click(aufgabe.getByRole("button", { name: "Sperren" }));
    await nutzer.click(aufgabe.getByRole("button", { name: "Freigeben" }));
    await nutzer.click(screen.getByRole("button", { name: "Freigaben exportieren" }));
    expect(JSON.parse(exporte[0] ?? "")).toEqual({ version: 1, aufgaben: {} });
  });
});

describe("Belohnungen der Eltern", () => {
  test("zu jedem Abzeichen lässt sich ein Text hinterlegen", async () => {
    const { nutzer, speicher } = zeige();
    await nutzer.type(screen.getByRole("textbox", { name: "5 Tage in Folge" }), "Glace nach Wahl");
    expect(ladeFortschritt(speicher).elternBelohnungen).toEqual({ "serie-5": "Glace nach Wahl" });
  });

  test("ein geleerter Text entfernt die Belohnung", async () => {
    const { nutzer, speicher } = zeige();
    const feld = screen.getByRole("textbox", { name: "5 Tage in Folge" });
    await nutzer.type(feld, "Kino");
    await nutzer.clear(feld);
    expect(ladeFortschritt(speicher).elternBelohnungen).toEqual({});
  });

  test("hinterlegte Texte stehen beim Öffnen in den Feldern", async () => {
    const { nutzer, speicher } = zeige();
    await nutzer.type(screen.getByRole("textbox", { name: "10 Tage in Folge" }), "Kinoabend");
    cleanup();
    zeige({ speicher });
    expect((screen.getByRole("textbox", { name: "10 Tage in Folge" }) as HTMLInputElement).value).toBe("Kinoabend");
  });
});

test("ein Link führt zurück zur App", () => {
  zeige();
  expect(screen.getByRole("link", { name: "Zur App" }).getAttribute("href")).toBe("#/");
});
