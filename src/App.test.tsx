// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test } from "vitest";
import { App } from "./App";
import { leererFortschritt } from "./lernen/fortschritt";
import { type Pruefstand, leererPruefstand, setzeStatus, speicherePruefstand } from "./lernen/pruefstand";
import { SCHLUESSEL, ladeFortschritt, speichereFortschritt } from "./lernen/speicher";
import { beginneTag, schliesseUebung } from "./lernen/tag";
import { deutsch, items, mathe } from "./lernen/testhilfen";
import { bildeUebungen } from "./lernen/uebungen";
import type { Aufgabe, Fortschritt } from "./modell/typen";

afterEach(() => {
  cleanup();
  window.location.hash = "";
});

const POOL: Aufgabe[] = [
  mathe("p-1", "M4"),
  mathe("p-2", "M5", { schwierigkeit: 3 }),
  mathe("k-1", "M1"),
  deutsch("s-1", "D1", { items: items(1) }),
  deutsch("s-2", "D2", { items: items(1) }),
  deutsch("s-3", "D3", { items: items(1) }),
  deutsch("s-4", "D4", { items: items(1), schwierigkeit: 3 }),
];
const UEBUNGEN = bildeUebungen(POOL);

function ablage(stand?: Fortschritt) {
  const daten = new Map<string, string>();
  const speicher = {
    getItem: (schluessel: string) => daten.get(schluessel) ?? null,
    setItem: (schluessel: string, wert: string) => void daten.set(schluessel, wert),
  };
  if (stand) speichereFortschritt(speicher, stand);
  return speicher;
}

/** Ein Stand, in dem die Tageseinheiten der genannten Tage ganz richtig gelöst sind. */
function geuebt(...tage: string[]): Fortschritt {
  return tage.reduce((stand, tag) => {
    let neu = beginneTag(stand, UEBUNGEN, tag);
    for (const id of neu.tage[tag]?.plan ?? []) neu = schliesseUebung(neu, tag, id, { a: "richtig" });
    return { ...neu, abzeichenNeu: [] };
  }, leererFortschritt());
}

function starte(
  optionen: { speicher?: ReturnType<typeof ablage>; tag?: string; freigaben?: Pruefstand } = {},
) {
  const speicher = optionen.speicher ?? ablage();
  const uhr = { tag: optionen.tag ?? "2027-01-06" };
  const jetzt = () => new Date(`${uhr.tag}T16:30:00`);
  const ansicht = render(
    <App
      aufgaben={POOL}
      freigaben={optionen.freigaben ?? leererPruefstand()}
      ablage={speicher}
      jetzt={jetzt}
      installiert
    />,
  );
  return { speicher, uhr, nutzer: userEvent.setup(), stand: () => ladeFortschritt(speicher), ...ansicht };
}

type Nutzer = ReturnType<typeof userEvent.setup>;
const knopf = (name: string | RegExp) => screen.getByRole("button", { name });

/** Löst die angezeigte Aufgabe bis zum Knopf nach dem Lösungsweg. */
async function loese(nutzer: Nutzer, richtig = true) {
  const mathe = screen.queryByRole("button", { name: "Dezimalpunkt" }) !== null;
  await nutzer.click(knopf(mathe ? (richtig ? "7" : "1") : richtig ? "richtig" : "falsch"));
  await nutzer.click(knopf("Prüfen"));
  await nutzer.click(knopf("Weiter"));
  const ja = screen.queryByRole("button", { name: "Ja" });
  if (ja) await nutzer.click(ja);
  await nutzer.click(knopf(/^(Nächste Aufgabe|Zum Abschluss)$/));
}

async function loeseTag(nutzer: Nutzer, richtig = true) {
  await nutzer.click(knopf("Heute üben"));
  for (let i = 0; i < 4; i++) await loese(nutzer, richtig);
}

describe("Startbildschirm", () => {
  test("macht vor der ersten Aufgabe Mut", () => {
    starte();
    expect(screen.getByText("Du schaffst das!")).toBeTruthy();
    expect(screen.queryByText("Weiter geht’s")).toBeNull();
  });

  test("zählt keine Tage bis zur Prüfung herunter", () => {
    starte({ speicher: ablage(geuebt("2027-01-05")), tag: "2027-01-06" });
    expect(screen.queryByText(/Noch \d+ Tage?/)).toBeNull();
    cleanup();
    starte({ tag: "2027-03-07" });
    expect(screen.queryByText(/Noch \d+ Tage?/)).toBeNull();
  });

  test("zeigt, wie viele Aufgaben schon gemacht sind", () => {
    starte({ speicher: ablage(geuebt("2027-01-04", "2027-01-05")) });
    expect(screen.getByText("Du hast schon 8 Aufgaben gemacht!")).toBeTruthy();
    expect(screen.getByText("Weiter geht’s")).toBeTruthy();
  });

  test("eine einzelne Aufgabe steht in der Einzahl", () => {
    const tag = "2027-01-06";
    const begonnen = beginneTag(leererFortschritt(), UEBUNGEN, tag);
    const erste = begonnen.tage[tag]?.plan[0] ?? "";
    starte({ speicher: ablage(schliesseUebung(begonnen, tag, erste, { a: "falsch" })), tag });
    expect(screen.getByText("Du hast schon 1 Aufgabe gemacht!")).toBeTruthy();
  });

  test("nach der Tageseinheit steht kein «Weiter geht’s» mehr", () => {
    starte({ speicher: ablage(geuebt("2027-01-06")) });
    expect(screen.getByText("Du hast schon 4 Aufgaben gemacht!")).toBeTruthy();
    expect(screen.queryByText("Weiter geht’s")).toBeNull();
  });

  test("am Prüfungstag wünscht die App viel Erfolg", () => {
    starte({ tag: "2027-03-08" });
    expect(screen.getByText(/Heute ist die Prüfung/)).toBeTruthy();
  });

  test("bietet die Tageseinheit an", () => {
    starte();
    expect(knopf("Heute üben")).toBeTruthy();
    expect(screen.getByText("4 Aufgaben, rund 15 Minuten")).toBeTruthy();
  });

  test("zeigt die Serie", () => {
    starte({ speicher: ablage(geuebt("2027-01-04", "2027-01-05")) });
    expect(screen.getByText("2 Tage in Folge")).toBeTruthy();
  });

  test("zeigt, ob der Joker der Woche noch da ist", () => {
    starte({ speicher: ablage(geuebt("2027-01-04")), tag: "2027-01-06" });
    expect(screen.getByText(/Joker dieser Woche: gebraucht/)).toBeTruthy();
    cleanup();
    starte({ speicher: ablage(geuebt("2027-01-05")), tag: "2027-01-06" });
    expect(screen.getByText(/Joker dieser Woche: bereit/)).toBeTruthy();
  });

  test("zeigt die gesammelten Sterne", () => {
    starte({ speicher: ablage(geuebt("2027-01-04", "2027-01-05")) });
    expect(screen.getByText("6 Sterne gesammelt")).toBeTruthy();
  });
});

describe("Tageseinheit", () => {
  test("beginnt mit der ersten von vier Aufgaben", async () => {
    const { nutzer } = starte();
    await nutzer.click(knopf("Heute üben"));
    expect(screen.getByLabelText("Aufgabe 1 von 4")).toBeTruthy();
    expect(screen.getByText("Mathematik")).toBeTruthy();
    expect(screen.getByText("Aufgabe p-1")).toBeTruthy();
  });

  test("führt durch vier Aufgaben zum Abschluss", async () => {
    const { nutzer, stand } = starte();
    await nutzer.click(knopf("Heute üben"));
    for (let i = 0; i < 3; i++) await loese(nutzer);
    expect(screen.getByLabelText("Aufgabe 4 von 4")).toBeTruthy();
    expect(stand().tage["2027-01-06"]?.erledigt).toBe(false);

    await loese(nutzer);
    expect(screen.getByRole("heading", { name: "Geschafft für heute" })).toBeTruthy();
    expect(stand().tage["2027-01-06"]?.erledigt).toBe(true);
  });

  test("schreibt den Fortschritt bei jeder Antwort", async () => {
    const { nutzer, stand } = starte();
    await nutzer.click(knopf("Heute üben"));
    await nutzer.click(knopf("7"));
    await nutzer.click(knopf("Prüfen"));
    expect(stand().tage["2027-01-06"]?.laufend).toEqual({
      uebung: "p-1",
      ergebnisse: { a: "richtig" },
      antworten: { a: "7" },
    });
  });

  test("«Pause» führt zurück zum Start, und die Einheit geht an derselben Stelle weiter", async () => {
    const { nutzer } = starte();
    await nutzer.click(knopf("Heute üben"));
    await loese(nutzer);
    await loese(nutzer);
    await nutzer.click(knopf("Pause"));
    expect(screen.getByText("Aufgabe 3 von 4 wartet")).toBeTruthy();

    await nutzer.click(knopf("Heute üben"));
    expect(screen.getByLabelText("Aufgabe 3 von 4")).toBeTruthy();
  });

  test("nach Schliessen und Neustart geht die Einheit an derselben Stelle weiter", async () => {
    const erste = starte();
    await erste.nutzer.click(knopf("Heute üben"));
    await loese(erste.nutzer);
    await loese(erste.nutzer);
    erste.unmount();

    const { nutzer } = starte({ speicher: erste.speicher });
    await nutzer.click(knopf("Heute üben"));
    expect(screen.getByLabelText("Aufgabe 3 von 4")).toBeTruthy();
    expect(screen.getByText("Deutsch")).toBeTruthy();
  });

  test("kennzeichnet eine Wiederholung", async () => {
    const vorher: Fortschritt = {
      ...leererFortschritt(),
      aufgaben: {
        "p-1": { fach: 1, faelligAm: "2027-01-05", versuche: [{ datum: "2027-01-04", bewertung: "falsch" }] },
      },
    };
    const { nutzer } = starte({ speicher: ablage(vorher) });
    await nutzer.click(knopf("Heute üben"));
    expect(screen.getByText("Aufgabe p-1")).toBeTruthy();
    expect(screen.getByText("Wiederholung")).toBeTruthy();
  });
});

describe("Abschluss", () => {
  test("zeigt die Sterne des Tages mit ihren Bedingungen", async () => {
    const { nutzer, stand } = starte();
    await loeseTag(nutzer);
    expect(screen.getByLabelText("3 von 3 Sternen")).toBeTruthy();
    expect(screen.getByText("Tageseinheit abgeschlossen")).toBeTruthy();
    expect(screen.getByText("Alle 4 Aufgaben richtig")).toBeTruthy();
    expect(stand().sterne).toEqual({ "2027-01-06": 3 });
  });

  test("ein schlechter Tag gibt einen Stern", async () => {
    const { nutzer } = starte();
    await loeseTag(nutzer, false);
    expect(screen.getByLabelText("1 von 3 Sternen")).toBeTruthy();
  });

  test("fasst die vier Aufgaben zusammen", async () => {
    const { nutzer } = starte();
    await loeseTag(nutzer);
    const rueckblick = screen.getByRole("list", { name: "Deine Aufgaben" });
    const zeilen = within(rueckblick).getAllByRole("listitem");
    expect(zeilen).toHaveLength(4);
    expect(zeilen[0]?.textContent).toContain("Proportionalität");
    expect(zeilen[0]?.textContent).toContain("Richtig");
    expect(zeilen[0]?.textContent).toContain("Lösungsweg nachvollziehbar: Ja");
  });

  test("zeigt die neue Serie", async () => {
    const { nutzer } = starte({ speicher: ablage(geuebt("2027-01-05")) });
    await loeseTag(nutzer);
    expect(screen.getByText("2 Tage in Folge")).toBeTruthy();
  });

  test("«Fertig» führt zum Start, der den Tag als geschafft zeigt", async () => {
    const { nutzer } = starte();
    await loeseTag(nutzer);
    await nutzer.click(knopf("Fertig"));
    expect(screen.getByRole("heading", { name: "Für heute geschafft" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Heute üben" })).toBeNull();
  });

  test("nach Schliessen und Neustart sind Serie und Sterne erhalten", async () => {
    const erste = starte();
    await loeseTag(erste.nutzer);
    erste.unmount();

    starte({ speicher: erste.speicher });
    expect(screen.getByRole("heading", { name: "Für heute geschafft" })).toBeTruthy();
    expect(screen.getByText("1 Tag in Folge")).toBeTruthy();
    expect(screen.getByText("3 Sterne gesammelt")).toBeTruthy();
  });
});

describe("Abzeichen", () => {
  const zweiTage = () => ablage(geuebt("2027-01-04", "2027-01-05"));

  test("ein neues Abzeichen wird nach der Tageseinheit eingeblendet", async () => {
    const { nutzer } = starte({ speicher: zweiTage() });
    await loeseTag(nutzer);
    const einblendung = screen.getByRole("region", { name: "Neues Abzeichen" });
    expect(within(einblendung).getByText("3 Tage in Folge")).toBeTruthy();
  });

  test("ohne neues Abzeichen gibt es keine Einblendung", async () => {
    const { nutzer } = starte();
    await loeseTag(nutzer);
    expect(screen.queryByRole("region", { name: "Neues Abzeichen" })).toBeNull();
  });

  test("die Einblendung erscheint genau einmal", async () => {
    const erste = starte({ speicher: zweiTage() });
    await loeseTag(erste.nutzer);
    expect(erste.stand().abzeichenNeu).toEqual([]);
    expect(erste.stand().abzeichen).toEqual({ "serie-3": "2027-01-06" });
    erste.unmount();

    starte({ speicher: erste.speicher });
    expect(screen.queryByRole("region", { name: "Neues Abzeichen" })).toBeNull();
  });

  test("wurde die App vor der Einblendung geschlossen, erscheint sie beim nächsten Start", () => {
    const stand = geuebt("2027-01-04", "2027-01-05", "2027-01-06");
    starte({ speicher: ablage({ ...stand, abzeichenNeu: ["serie-3"] }) });
    expect(screen.getByRole("region", { name: "Neues Abzeichen" })).toBeTruthy();
  });

  test("die Einblendung nennt die Belohnung der Eltern", async () => {
    const stand = { ...geuebt("2027-01-04", "2027-01-05"), elternBelohnungen: { "serie-3": "Glace nach Wahl" } };
    const { nutzer } = starte({ speicher: ablage(stand) });
    await loeseTag(nutzer);
    const einblendung = screen.getByRole("region", { name: "Neues Abzeichen" });
    expect(within(einblendung).getByText(/Glace nach Wahl/)).toBeTruthy();
  });

  test("die Sammlung zeigt erreichte Abzeichen mit Datum und die übrigen mit ihrer Bedingung", async () => {
    const stand = {
      ...geuebt("2027-01-04", "2027-01-05", "2027-01-06"),
      elternBelohnungen: { "serie-5": "Kinoabend" },
    };
    const { nutzer } = starte({ speicher: ablage(stand) });
    await nutzer.click(knopf(/^Abzeichen/));
    expect(screen.getByRole("heading", { name: "Abzeichen" })).toBeTruthy();

    const eintraege = within(screen.getByRole("list", { name: "Serie" })).getAllByRole("listitem");
    expect(eintraege).toHaveLength(6);
    expect(eintraege[0]?.textContent).toContain("3 Tage in Folge");
    expect(eintraege[0]?.textContent).toContain("Erhalten am 6. Januar");
    expect(eintraege[1]?.textContent).toContain("Übe 5 Tage in Folge.");
    expect(eintraege[1]?.textContent).toContain("Belohnung: Kinoabend");

    await nutzer.click(knopf("Zurück"));
    expect(screen.getByRole("heading", { name: "Zapp" })).toBeTruthy();
  });
});

describe("Weiter üben", () => {
  test("bringt nach der Tageseinheit weitere Aufgaben", async () => {
    const { nutzer, stand } = starte();
    await loeseTag(nutzer);
    const plan = stand().tage["2027-01-06"]!.plan;
    await nutzer.click(knopf("Weiter üben"));
    await loese(nutzer, false);

    const zusatz = Object.keys(stand().aufgaben).filter((id) => !plan.includes(id));
    expect(zusatz).toHaveLength(1);
  });

  test("zählt nicht für Sterne und Serie", async () => {
    const { nutzer, stand } = starte();
    await loeseTag(nutzer);
    const vorher = stand();
    await nutzer.click(knopf("Weiter üben"));
    await loese(nutzer, false);
    expect(stand().sterne).toEqual(vorher.sterne);
    expect(stand().serie).toEqual(vorher.serie);
    expect(stand().tage).toEqual(vorher.tage);
  });

  test("endet am Start, wenn es keine weitere Aufgabe gibt", async () => {
    const { nutzer } = starte();
    await loeseTag(nutzer);
    await nutzer.click(knopf("Weiter üben"));
    for (let i = 0; i < 3; i++) await loese(nutzer);
    expect(screen.getByRole("heading", { name: "Für heute geschafft" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Weiter üben" })).toBeNull();
  });

  test("«Fertig» führt jederzeit zurück zum Start", async () => {
    const { nutzer } = starte();
    await loeseTag(nutzer);
    await nutzer.click(knopf("Weiter üben"));
    await nutzer.click(knopf("Fertig"));
    expect(screen.getByRole("heading", { name: "Für heute geschafft" })).toBeTruthy();
  });
});

describe("neuer Tag", () => {
  test("wird die App am nächsten Tag wieder sichtbar, beginnt ein neuer Tag", async () => {
    const { nutzer, uhr } = starte();
    await loeseTag(nutzer);
    await nutzer.click(knopf("Fertig"));
    expect(screen.queryByRole("button", { name: "Heute üben" })).toBeNull();

    uhr.tag = "2027-01-07";
    document.dispatchEvent(new Event("visibilitychange"));
    expect(await screen.findByRole("button", { name: "Heute üben" })).toBeTruthy();
    expect(screen.getByText(/Heute, 7\. Januar/)).toBeTruthy();
    expect(screen.getByText("Weiter geht’s")).toBeTruthy();
  });
});

describe("Installation", () => {
  test("im Browser erklärt ein Hinweis die Installation auf dem Home-Bildschirm", () => {
    render(<App aufgaben={POOL} ablage={ablage()} jetzt={() => new Date("2027-01-06T10:00:00")} />);
    expect(screen.getByText(/Zum Home-Bildschirm/)).toBeTruthy();
  });

  test("als installierte App erscheint der Hinweis nicht", () => {
    starte();
    expect(screen.queryByText(/Zum Home-Bildschirm/)).toBeNull();
  });

  test("der Hinweis bleibt nach «Verstanden» weg", async () => {
    const speicher = ablage();
    const zeige = () =>
      render(<App aufgaben={POOL} ablage={speicher} jetzt={() => new Date("2027-01-06T10:00:00")} />);
    const erste = zeige();
    await userEvent.setup().click(knopf("Verstanden"));
    expect(screen.queryByText(/Zum Home-Bildschirm/)).toBeNull();
    erste.unmount();

    zeige();
    expect(screen.queryByText(/Zum Home-Bildschirm/)).toBeNull();
  });
});

test("der gespeicherte Stand liegt unter einem Schlüssel", async () => {
  const { nutzer, speicher } = starte();
  await nutzer.click(knopf("Heute üben"));
  expect(speicher.getItem(SCHLUESSEL)).not.toBeNull();
});

test("meldet, wenn der Fortschritt nicht gespeichert werden kann", async () => {
  const voll = {
    getItem: () => null,
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
  };
  render(<App aufgaben={POOL} ablage={voll} jetzt={() => new Date("2027-01-06T10:00:00")} installiert />);
  expect(screen.queryByRole("alert")).toBeNull();
  await userEvent.setup().click(knopf("Heute üben"));
  expect(screen.getByRole("alert").textContent).toContain("nicht gespeichert");
});

describe("Prüfmodus", () => {
  const gesperrt = (id: string) => setzeStatus(leererPruefstand(), leererPruefstand(), id, "gesperrt");

  test("unter #/pruefen erscheint der Prüfmodus", () => {
    window.location.hash = "#/pruefen";
    starte();
    expect(screen.getByRole("heading", { name: "Prüfmodus" })).toBeTruthy();
    expect(within(screen.getByRole("list", { name: "Aufgaben" })).getAllByRole("listitem")).toHaveLength(POOL.length);
  });

  test("eine auf dem Gerät gesperrte Aufgabe kommt in der Tageseinheit nicht vor", async () => {
    const speicher = ablage();
    speicherePruefstand(speicher, gesperrt("p-1"));
    const { nutzer, stand } = starte({ speicher });
    await nutzer.click(knopf("Heute üben"));
    expect(screen.getByText("Aufgabe p-2")).toBeTruthy();
    expect(stand().tage["2027-01-06"]?.plan).not.toContain("p-1");
  });

  test("eine im Repository gesperrte Aufgabe kommt in der Tageseinheit nicht vor", async () => {
    const { nutzer, stand } = starte({ freigaben: gesperrt("p-1") });
    await nutzer.click(knopf("Heute üben"));
    expect(stand().tage["2027-01-06"]?.plan).not.toContain("p-1");
  });

  test("fünfmal schnell auf die Wortmarke tippen öffnet den Prüfmodus", async () => {
    const { nutzer } = starte();
    const wortmarke = screen.getByRole("heading", { name: /Zapp/ });
    for (let i = 0; i < 4; i++) await nutzer.click(wortmarke);
    expect(window.location.hash).not.toBe("#/pruefen");
    await nutzer.click(wortmarke);
    expect(await screen.findByRole("heading", { name: "Prüfmodus" })).toBeTruthy();
  });

  test("zurück in der App gilt eine im Prüfmodus hinterlegte Belohnung", async () => {
    window.location.hash = "#/pruefen";
    const { nutzer } = starte();
    await nutzer.type(screen.getByRole("textbox", { name: "3 Tage in Folge" }), "Glace");
    await nutzer.click(screen.getByRole("link", { name: "Zur App" }));
    await nutzer.click(await screen.findByRole("button", { name: /Abzeichen/ }));
    expect(screen.getByText("Belohnung: Glace")).toBeTruthy();
  });
});
