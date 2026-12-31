// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { deutsch, mathe } from "../lernen/testhilfen";
import { bildeUebungen } from "../lernen/uebungen";
import type { Aufgabe, Item, LaufendeUebung } from "../modell/typen";
import { Uebungsansicht } from "./Uebungsansicht";

afterEach(cleanup);

const frage = (id: string, text: string): Item => ({
  id,
  frage: text,
  format: "auswahl",
  optionen: ["Nomen", "Verb"],
  loesung: 0,
});

const SET = deutsch("d-1", "D1", {
  text: "Bestimme die Wortart.",
  items: [frage("a", "Haus"), frage("b", "Baum")],
  loesungsweg: ["Nomen kann man anfassen oder sehen."],
});

const RECHNUNG = mathe("m-1", "M4", {
  text: "Wie viel ist 3 + 4?",
  loesungsweg: ["3 + 4 = 7"],
});

function zeige(aufgabe: Aufgabe, start?: LaufendeUebung) {
  const [uebung] = bildeUebungen([aufgabe]);
  const onItem = vi.fn();
  const onFertig = vi.fn();
  render(
    <Uebungsansicht
      uebung={uebung!}
      start={start}
      weiter="Nächste Aufgabe"
      onItem={onItem}
      onFertig={onFertig}
    />,
  );
  return { onItem, onFertig, nutzer: userEvent.setup() };
}

const knopf = (name: string | RegExp) => screen.getByRole("button", { name });

describe("ein Set in Schritten", () => {
  test("zeigt den Text der Aufgabe und nur das erste Item", () => {
    zeige(SET);
    expect(screen.getByText("Bestimme die Wortart.")).toBeTruthy();
    expect(screen.getByText("Haus")).toBeTruthy();
    expect(screen.queryByText("Baum")).toBeNull();
    expect(screen.getByText("Frage 1 von 2")).toBeTruthy();
  });

  test("nach dem Prüfen führt «Weiter» zum nächsten Item", async () => {
    const { nutzer, onItem } = zeige(SET);
    await nutzer.click(knopf("Nomen"));
    await nutzer.click(knopf("Prüfen"));
    expect(onItem).toHaveBeenCalledWith("a", "richtig", 0);
    expect(screen.getByRole("status").textContent).toContain("Richtig");

    await nutzer.click(knopf("Weiter"));
    expect(screen.getByText("Baum")).toBeTruthy();
    expect(screen.queryByText("Haus")).toBeNull();
    expect(screen.getByText("Frage 2 von 2")).toBeTruthy();
  });

  test("«Weiter» erscheint erst nach der Antwort", () => {
    zeige(SET);
    expect(screen.queryByRole("button", { name: "Weiter" })).toBeNull();
  });

  test("nach dem letzten Item folgen Ergebnis und Erklärung", async () => {
    const { nutzer, onFertig } = zeige(SET);
    await nutzer.click(knopf("Nomen"));
    await nutzer.click(knopf("Prüfen"));
    await nutzer.click(knopf("Weiter"));
    await nutzer.click(knopf("Verb"));
    await nutzer.click(knopf("Prüfen"));
    await nutzer.click(knopf("Weiter"));

    expect(screen.getByText("1 von 2 richtig")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Erklärung" })).toBeTruthy();
    expect(screen.getByText("Nomen kann man anfassen oder sehen.")).toBeTruthy();
    expect(screen.getByText("Diese Aufgabe kommt in ein paar Tagen wieder.")).toBeTruthy();
    expect(onFertig).not.toHaveBeenCalled();

    await nutzer.click(knopf("Nächste Aufgabe"));
    expect(onFertig).toHaveBeenCalledWith({ a: "richtig", b: "falsch" }, undefined);
  });

  test("ist alles richtig, steht nichts von einer Wiederholung", async () => {
    const { nutzer } = zeige(SET);
    for (let i = 0; i < 2; i++) {
      await nutzer.click(knopf("Nomen"));
      await nutzer.click(knopf("Prüfen"));
      await nutzer.click(knopf("Weiter"));
    }
    expect(screen.getByText("Alles richtig")).toBeTruthy();
    expect(screen.queryByText(/kommt in ein paar Tagen wieder/)).toBeNull();
  });
});

describe("eine Mathe-Prüfungsaufgabe", () => {
  test("erinnert daran, auf Papier zu lösen", () => {
    zeige(RECHNUNG);
    expect(screen.getByText("Löse auf Papier und schreibe deinen Weg auf.")).toBeTruthy();
  });

  test("zeigt nach der Antwort den Lösungsweg und fragt nach dem eigenen Weg", async () => {
    const { nutzer, onFertig } = zeige(RECHNUNG);
    await nutzer.click(knopf("7"));
    await nutzer.click(knopf("Prüfen"));
    await nutzer.click(knopf("Weiter"));

    expect(screen.getByText("Richtig gelöst")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Lösungsweg" })).toBeTruthy();
    expect(screen.getByText("3 + 4 = 7")).toBeTruthy();
    expect(
      screen.getByRole("group", {
        name: "Könnte jemand anderes deinen Weg auf dem Papier nachvollziehen?",
      }),
    ).toBeTruthy();
    expect(knopf("Nächste Aufgabe")).toHaveProperty("disabled", true);

    await nutzer.click(knopf("Teilweise"));
    await nutzer.click(knopf("Nächste Aufgabe"));
    expect(onFertig).toHaveBeenCalledWith({ a: "richtig" }, "teilweise");
  });

  test("ein Deutsch-Set fragt nicht nach dem Weg auf Papier", async () => {
    const { nutzer } = zeige({ ...SET, items: [frage("a", "Haus")] });
    expect(screen.queryByText(/Löse auf Papier/)).toBeNull();
    await nutzer.click(knopf("Nomen"));
    await nutzer.click(knopf("Prüfen"));
    await nutzer.click(knopf("Weiter"));
    expect(screen.queryByRole("group", { name: /nachvollziehen/ })).toBeNull();
    expect(knopf("Nächste Aufgabe")).toHaveProperty("disabled", false);
  });
});

describe("Tipp", () => {
  const FUTTER = mathe("m-2", "M4", {
    text: "Wie viele Tage reicht der Sack?",
    loesungsweg: ["Drei Wochen sind 21 Tage.", "4 · 21 = 84 Portionen", "84 : 12 = 7 Tage"],
  });
  const ZWEITEILIG = mathe("m-3", "M1", {
    items: [
      { id: "a", format: "zahl", loesung: 7 },
      { id: "b", format: "zahl", loesung: 7 },
    ],
    loesungsweg: ["a) Wandle in Minuten um.", "a) 561 : 17 = 33", "b) Wandle in kg um.", "b) 4 · 2 = 8"],
  });

  test("ist zuerst verborgen", () => {
    zeige(FUTTER);
    expect(knopf("Tipp")).toBeTruthy();
    expect(screen.queryByText("Drei Wochen sind 21 Tage.")).toBeNull();
  });

  test("zeigt den ersten Schritt des Lösungswegs, und nur diesen", async () => {
    const { nutzer } = zeige(FUTTER);
    await nutzer.click(knopf("Tipp"));
    expect(screen.getByRole("note").textContent).toBe("Tipp: Drei Wochen sind 21 Tage.");
    expect(screen.queryByText("4 · 21 = 84 Portionen")).toBeNull();
  });

  test("der geöffnete Tipp tritt an die Stelle des Hinweises aufs Papier", async () => {
    const { nutzer } = zeige(FUTTER);
    expect(screen.getByText(/Löse auf Papier/)).toBeTruthy();
    await nutzer.click(knopf("Tipp"));
    expect(screen.queryByText(/Löse auf Papier/)).toBeNull();
  });

  test("es gibt keinen zweiten Tipp", async () => {
    const { nutzer } = zeige(FUTTER);
    await nutzer.click(knopf("Tipp"));
    expect(screen.queryByRole("button", { name: /Tipp/ })).toBeNull();
  });

  test("nach der Antwort verschwindet der Tipp", async () => {
    const { nutzer } = zeige(FUTTER);
    await nutzer.click(knopf("Tipp"));
    await nutzer.click(knopf("7"));
    await nutzer.click(knopf("Prüfen"));
    expect(screen.queryByRole("note")).toBeNull();
    expect(screen.queryByRole("button", { name: "Tipp" })).toBeNull();
  });

  test("ändert nichts an der Bewertung", async () => {
    const { nutzer, onItem } = zeige(FUTTER);
    await nutzer.click(knopf("Tipp"));
    await nutzer.click(knopf("7"));
    await nutzer.click(knopf("Prüfen"));
    expect(onItem).toHaveBeenCalledWith("a", "richtig", "7");
  });

  test("jede Teilaufgabe hat ihren eigenen Tipp", async () => {
    const { nutzer } = zeige(ZWEITEILIG);
    await nutzer.click(knopf("Tipp"));
    expect(screen.getByRole("note").textContent).toBe("Tipp: Wandle in Minuten um.");
    await nutzer.click(knopf("7"));
    await nutzer.click(knopf("Prüfen"));
    await nutzer.click(knopf("Weiter"));

    expect(screen.queryByRole("note")).toBeNull();
    await nutzer.click(knopf("Tipp"));
    expect(screen.getByRole("note").textContent).toBe("Tipp: Wandle in kg um.");
  });

  test("ein Deutsch-Set hat keinen Tipp", () => {
    zeige({ ...SET, loesungsweg: ["Regel eins", "Regel zwei"] });
    expect(screen.queryByRole("button", { name: "Tipp" })).toBeNull();
  });

  test("eine Rechnung mit einem einzigen Schritt hat keinen Tipp", () => {
    zeige(RECHNUNG);
    expect(screen.queryByRole("button", { name: "Tipp" })).toBeNull();
  });
});

describe("nach einem Unterbruch", () => {
  test("geht es beim ersten offenen Item weiter", () => {
    zeige(SET, { uebung: "d-1", ergebnisse: { a: "falsch" }, antworten: { a: 1 } });
    expect(screen.getByText("Baum")).toBeTruthy();
    expect(screen.queryByText("Haus")).toBeNull();
  });

  test("zählen die früheren Antworten zum Ergebnis", async () => {
    const { nutzer, onFertig } = zeige(SET, {
      uebung: "d-1",
      ergebnisse: { a: "falsch" },
      antworten: { a: 1 },
    });
    await nutzer.click(knopf("Nomen"));
    await nutzer.click(knopf("Prüfen"));
    await nutzer.click(knopf("Weiter"));
    await nutzer.click(knopf("Nächste Aufgabe"));
    expect(onFertig).toHaveBeenCalledWith({ a: "falsch", b: "richtig" }, undefined);
  });

  test("gilt der Stand einer anderen Aufgabe nicht", () => {
    zeige(SET, { uebung: "d-9", ergebnisse: { a: "falsch" }, antworten: { a: 1 } });
    expect(screen.getByText("Haus")).toBeTruthy();
  });

  test("zählt eine schon genannte Antwort der Gruppe nicht nochmals", async () => {
    const wort = (id: string, loesung: string): Item => ({
      id,
      format: "text_liste",
      loesung,
      akzeptiert: ["gutmütig", "hochmütig"],
      gruppe: "mütig",
    });
    const gruppe = deutsch("d-2", "D7", {
      items: [wort("a", "gutmütig"), wort("b", "hochmütig")],
    });
    const { nutzer } = zeige(gruppe, {
      uebung: "d-2",
      ergebnisse: { a: "richtig" },
      antworten: { a: "gutmütig" },
    });
    await nutzer.type(screen.getByRole("textbox", { name: "Antwort" }), "Gutmütig");
    await nutzer.click(knopf("Prüfen"));
    expect(screen.getByRole("alert").textContent).toContain("schon genannt");
  });
});
