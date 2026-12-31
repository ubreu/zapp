// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import beispiele from "../daten/beispiele.json";
import type { Aufgabe } from "../modell/typen";
import { AufgabeAnsicht } from "./AufgabeAnsicht";
import { Text } from "./Text";

afterEach(cleanup);

const AUFGABEN = beispiele as Aufgabe[];

function zeige(id: string) {
  const aufgabe = AUFGABEN.find((a) => a.id === id);
  if (!aufgabe) throw new Error(`Kein Beispiel mit der ID ${id}`);
  const onAbschluss = vi.fn();
  render(<AufgabeAnsicht aufgabe={aufgabe} onAbschluss={onAbschluss} />);
  return { onAbschluss, nutzer: userEvent.setup() };
}

const knopf = (name: string | RegExp) => screen.getByRole("button", { name });

async function tippe(nutzer: ReturnType<typeof userEvent.setup>, ziffern: string) {
  for (const zeichen of ziffern) {
    const name = zeichen === "." ? "Dezimalpunkt" : zeichen === "<" ? "Löschen" : zeichen;
    await nutzer.click(knopf(name));
  }
}

function rueckmeldungen(): string[] {
  return screen.getAllByRole("status").map((element) => element.textContent ?? "");
}

describe("alle Beispiele", () => {
  test.each(AUFGABEN.map((a) => [a.id, a] as const))("%s wird angezeigt", (_id, aufgabe) => {
    render(<AufgabeAnsicht aufgabe={aufgabe} />);
    expect(screen.getByRole("button", { name: /^(Prüfen|Lösung zeigen)$/ })).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
  });
});

describe("Text", () => {
  test("zeigt eine gemischte Zahl als Bruch mit lesbarem Namen", () => {
    render(<Text text="Addiere {{bruch 2 3 4}} und {{bruch 1 2}}." />);
    expect(screen.getByLabelText("2 3/4")).toBeTruthy();
    expect(screen.getByLabelText("1/2")).toBeTruthy();
  });
});

describe("Tabelle", () => {
  test("zeigt Brüche in Tabellenzellen als Bruch", () => {
    const aufgabe: Aufgabe = {
      ...AUFGABEN[0]!,
      tabelle: [
        ["Anteil", "Menge"],
        ["{{bruch 3 4}}", "12 kg"],
      ],
    };
    render(<AufgabeAnsicht aufgabe={aufgabe} />);
    expect(within(screen.getByRole("table")).getByLabelText("3/4")).toBeTruthy();
  });
});

describe("zahl", () => {
  test("Prüfen ist gesperrt, solange nichts eingegeben ist", () => {
    zeige("bsp-zahl");
    expect((knopf("Prüfen") as HTMLButtonElement).disabled).toBe(true);
  });

  test("Zahlen werden über das eigene Zahlenfeld eingegeben, nicht über ein Textfeld", () => {
    zeige("bsp-zahl");
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  test("richtige Eingabe ergibt «Richtig», den Lösungsweg und den Abschluss der Aufgabe", async () => {
    const { nutzer, onAbschluss } = zeige("bsp-zahl");
    await tippe(nutzer, "3700");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()).toEqual([expect.stringContaining("Richtig")]);
    expect(screen.getByText("25 · 4 = 100")).toBeTruthy();
    expect(onAbschluss).toHaveBeenCalledExactlyOnceWith({ a: "richtig" });
  });

  test("falsche Eingabe zeigt die Lösung", async () => {
    const { nutzer, onAbschluss } = zeige("bsp-zahl");
    await tippe(nutzer, "37");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Noch nicht richtig");
    expect(rueckmeldungen()[0]).toContain("3'700");
    expect(onAbschluss).toHaveBeenCalledExactlyOnceWith({ a: "falsch" });
  });

  test("die Löschtaste entfernt die letzte Ziffer", async () => {
    const { nutzer } = zeige("bsp-zahl");
    await tippe(nutzer, "38<700");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Richtig");
  });

  test("nach dem Prüfen lässt sich die Antwort nicht mehr ändern", async () => {
    const { nutzer } = zeige("bsp-zahl");
    await tippe(nutzer, "37");
    await nutzer.click(knopf("Prüfen"));
    expect(screen.queryByRole("button", { name: "Prüfen" })).toBeNull();
    expect(screen.queryByRole("button", { name: "7" })).toBeNull();
  });

  test("Ziffern lassen sich auch mit einer angeschlossenen Tastatur tippen", async () => {
    const { nutzer } = zeige("bsp-zahl");
    await nutzer.click(knopf("Antwort"));
    await nutzer.keyboard("3701{Backspace}0");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Richtig");
  });

  test("die Tastatur schreibt ins markierte Feld, ohne dass es zuerst angetippt wird", async () => {
    const { nutzer } = zeige("bsp-zahl");
    await nutzer.keyboard("3701{Backspace}0");
    expect(knopf("Antwort").textContent).toBe("3700");
  });

  test("die Tastatur schreibt weiter, wenn der Fokus auf einem anderen Knopf liegt", async () => {
    const { nutzer } = zeige("bsp-groesse");
    await nutzer.click(knopf("m"));
    knopf("m").blur();
    await nutzer.keyboard("35");
    expect(knopf("Antwort").textContent).toBe("35");
  });

  test("Tastenkürzel mit Befehls-, Steuerungs- oder Wahltaste schreiben nichts", async () => {
    const { nutzer } = zeige("bsp-zahl");
    await nutzer.keyboard("{Meta>}1{/Meta}{Control>}2{/Control}{Alt>}3{/Alt}");
    expect(knopf("Antwort").textContent).toBe("");
  });

  test("nach dem Prüfen schreibt die Tastatur nichts mehr", async () => {
    const { nutzer } = zeige("bsp-zahl");
    await nutzer.keyboard("37");
    await nutzer.click(knopf("Prüfen"));
    await nutzer.keyboard("5");
    expect(document.querySelector(".zahlfeld.gesperrt")?.textContent).toBe("37");
  });
});

describe("Tastatur bei mehreren Aufgaben auf einer Seite", () => {
  function zeigeMehrere(...ids: string[]) {
    render(
      <>
        {ids.map((id) => (
          <AufgabeAnsicht key={id} aufgabe={AUFGABEN.find((a) => a.id === id)!} />
        ))}
      </>,
    );
    return userEvent.setup();
  }
  const felder = () => screen.getAllByRole("button", { name: "Antwort" });

  test("ohne Fokus geht die Eingabe nur an das erste Zahlenfeld", async () => {
    const nutzer = zeigeMehrere("bsp-zahl", "bsp-groesse");
    await nutzer.keyboard("12");
    expect(felder().map((feld) => feld.textContent)).toEqual(["12", ""]);
  });

  test("mit Fokus geht die Eingabe nur an das angetippte Zahlenfeld", async () => {
    const nutzer = zeigeMehrere("bsp-zahl", "bsp-groesse");
    await nutzer.click(felder()[1]!);
    await nutzer.keyboard("12");
    expect(felder().map((feld) => feld.textContent)).toEqual(["", "12"]);
  });

  test("was in ein Textfeld getippt wird, landet nicht im Zahlenfeld", async () => {
    const nutzer = zeigeMehrere("bsp-zahl", "bsp-text-liste");
    const textfeld = screen.getAllByRole("textbox")[0] as HTMLInputElement;
    await nutzer.click(textfeld);
    await nutzer.keyboard("7");
    expect(textfeld.value).toBe("7");
    expect(felder()[0]!.textContent).toBe("");
  });
});

describe("groesse", () => {
  test("gleichwertige Angabe in einer anderen Einheit ist richtig", async () => {
    const { nutzer } = zeige("bsp-groesse");
    await tippe(nutzer, "3500");
    expect((knopf("Prüfen") as HTMLButtonElement).disabled).toBe(true);
    await nutzer.click(knopf("m"));
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Richtig");
  });
});

describe("zwei_einheiten", () => {
  test("die Dezimalform wird mit Hinweis abgelehnt", async () => {
    const { nutzer } = zeige("bsp-zwei-einheiten");
    await tippe(nutzer, "6.898");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Noch nicht richtig");
    expect(rueckmeldungen()[0]).toContain("in kg und g");
  });

  test("beide Felder lassen sich nacheinander füllen", async () => {
    const { nutzer } = zeige("bsp-zwei-einheiten");
    await tippe(nutzer, "6");
    await nutzer.click(knopf("g"));
    await tippe(nutzer, "898");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Richtig");
  });
});

describe("uhrzeit und dauer als Teilaufgaben", () => {
  test("die zweite Teilaufgabe wird erst nach der ersten bearbeitet", async () => {
    const { nutzer, onAbschluss } = zeige("bsp-zeit");
    expect(screen.getAllByRole("button", { name: "Prüfen" })).toHaveLength(1);

    await tippe(nutzer, "15");
    await nutzer.click(knopf("Minuten"));
    await tippe(nutzer, "23");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()).toEqual([expect.stringContaining("Richtig")]);
    expect(onAbschluss).not.toHaveBeenCalled();

    await tippe(nutzer, "1");
    await nutzer.click(knopf("Minuten"));
    await tippe(nutzer, "75");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[1]).toContain("Teilweise richtig");
    expect(rueckmeldungen()[1]).toContain("60 min = 1 h");
    expect(onAbschluss).toHaveBeenCalledExactlyOnceWith({ a: "richtig", b: "teilweise" });
  });

  test("in Feldern für Stunden und Minuten gibt es keinen Dezimalpunkt", () => {
    zeige("bsp-zeit");
    expect(screen.queryByRole("button", { name: "Dezimalpunkt" })).toBeNull();
  });
});

describe("bruch", () => {
  test("ungekürzter Bruch ist teilweise richtig", async () => {
    const { nutzer } = zeige("bsp-bruch");
    await tippe(nutzer, "18");
    await nutzer.click(knopf("Nenner"));
    await tippe(nutzer, "24");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Teilweise richtig");
    expect(rueckmeldungen()[0]).toContain("Kürze");
  });
});

describe("zahlenliste", () => {
  test("Zahlen werden einzeln hinzugefügt, die letzte zählt auch ohne Hinzufügen", async () => {
    const { nutzer } = zeige("bsp-zahlenliste");
    for (const zahl of ["14", "23", "32", "41"]) {
      await tippe(nutzer, zahl);
      await nutzer.click(knopf("Hinzufügen"));
    }
    await tippe(nutzer, "50");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Richtig");
  });

  test("eine hinzugefügte Zahl lässt sich wieder entfernen", async () => {
    const { nutzer } = zeige("bsp-zahlenliste");
    for (const zahl of ["14", "99", "23", "32", "41", "50"]) {
      await tippe(nutzer, zahl);
      await nutzer.click(knopf("Hinzufügen"));
    }
    await nutzer.click(knopf("99 entfernen"));
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Richtig");
  });

  test("die Rückmeldung nennt fehlende Zahlen", async () => {
    const { nutzer } = zeige("bsp-zahlenliste");
    for (const zahl of ["14", "23", "32"]) {
      await tippe(nutzer, zahl);
      await nutzer.click(knopf("Hinzufügen"));
    }
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Es fehlen: 41, 50.");
  });
});

describe("mehrere_zahlen", () => {
  test("jedes Feld wird einzeln gefüllt", async () => {
    const { nutzer } = zeige("bsp-mehrere-zahlen");
    await tippe(nutzer, "63");
    await nutzer.click(knopf("B"));
    await tippe(nutzer, "127");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Richtig");
  });
});

describe("auswahl", () => {
  test("drei Teilaufgaben werden nacheinander durch Antippen gelöst", async () => {
    const { nutzer, onAbschluss } = zeige("bsp-auswahl");
    for (const wahl of ["richtig", "richtig", "richtig"]) {
      await nutzer.click(knopf(wahl));
      await nutzer.click(knopf("Prüfen"));
    }
    expect(onAbschluss).toHaveBeenCalledExactlyOnceWith({
      a: "richtig",
      b: "falsch",
      c: "richtig",
    });
  });
});

describe("zuordnung", () => {
  test("nach jeder Kategorie springt die Auswahl zum nächsten Wort", async () => {
    const { nutzer } = zeige("bsp-zuordnung");
    for (const kategorie of ["Adjektiv", "Nomen", "Verb", "nichts davon", "Nomen"]) {
      await nutzer.click(knopf(kategorie));
    }
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Richtig");
  });

  test("ein Wort lässt sich antippen und neu zuordnen", async () => {
    const { nutzer } = zeige("bsp-zuordnung");
    for (const kategorie of ["Nomen", "Nomen", "Verb", "nichts davon", "Nomen"]) {
      await nutzer.click(knopf(kategorie));
    }
    await nutzer.click(knopf("kleine: Nomen"));
    await nutzer.click(knopf("Adjektiv"));
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Richtig");
  });

  test("nach dem Prüfen zeigt jedes falsch zugeordnete Wort die richtige Kategorie", async () => {
    const { nutzer } = zeige("bsp-zuordnung");
    for (let i = 0; i < 5; i++) await nutzer.click(knopf("Nomen"));
    await nutzer.click(knopf("Prüfen"));

    const falsch = screen.getByText("kleine").parentElement!;
    expect(falsch.className).toContain("stimmt-nicht");
    expect(falsch.textContent).toBe("kleineNomen Adjektiv");
    expect(falsch.querySelector("s")?.textContent).toBe("Nomen");

    const richtig = screen.getByText("Hund").parentElement!;
    expect(richtig.className).not.toContain("stimmt-nicht");
    expect(richtig.textContent).toBe("HundNomen");
  });

  test("die Rückmeldung wiederholt weder die falschen Wörter noch die Lösung als Text", async () => {
    const { nutzer } = zeige("bsp-zuordnung");
    for (let i = 0; i < 5; i++) await nutzer.click(knopf("Nomen"));
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toBe("Noch nicht richtig");
  });
});

describe("text_liste", () => {
  test("das Textfeld schaltet Autokorrektur und automatische Grossschreibung aus", () => {
    zeige("bsp-text-liste");
    const feld = screen.getByRole("textbox");
    expect(feld.getAttribute("autocorrect")).toBe("off");
    expect(feld.getAttribute("autocapitalize")).toBe("none");
    expect(feld.getAttribute("spellcheck")).toBe("false");
    expect(feld.getAttribute("autocomplete")).toBe("off");
  });

  test("eine im Korrekturschema als falsch genannte Antwort zeigt ihren Hinweis", async () => {
    const { nutzer } = zeige("bsp-text-liste");
    await nutzer.type(screen.getByRole("textbox"), "lest");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Noch nicht richtig");
    expect(rueckmeldungen()[0]).toContain("e wird zu ie");
  });

  test("eine Antwort aus keiner Liste führt zur Selbstkontrolle mit Musterlösung", async () => {
    const { nutzer, onAbschluss } = zeige("bsp-text-liste");
    await nutzer.type(screen.getByRole("textbox"), "las");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("liest");
    expect(screen.queryAllByRole("button", { name: "Prüfen" })).toHaveLength(0);

    await nutzer.click(knopf("Falsch"));
    expect(rueckmeldungen()[0]).toContain("Noch nicht richtig");

    await nutzer.type(screen.getByRole("textbox"), "liefen");
    await nutzer.click(knopf("Prüfen"));
    await nutzer.type(screen.getByRole("textbox"), "buk");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[2]).toContain("toleriert");
    expect(onAbschluss).toHaveBeenCalledExactlyOnceWith({
      a: "falsch",
      b: "richtig",
      c: "richtig",
    });
  });
});

describe("markieren", () => {
  test("Modus wort: Wort antippen und Korrektur eintippen", async () => {
    const { nutzer } = zeige("bsp-markieren-wort");
    await nutzer.click(knopf("Fahrad"));
    await nutzer.type(screen.getByLabelText("Korrektur für «Fahrad»"), "Fahrrad");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Richtig");
  });

  test("Modus wort: eine Markierung lässt sich durch erneutes Antippen aufheben", async () => {
    const { nutzer } = zeige("bsp-markieren-wort");
    await nutzer.click(knopf("Morgen"));
    await nutzer.click(knopf("Morgen"));
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  test("Modus luecke: Lücken antippen setzt das Komma", async () => {
    const { nutzer } = zeige("bsp-markieren-luecke");
    await nutzer.click(knopf("Lücke nach «begann»"));
    await nutzer.click(knopf("Lücke nach «Hause»"));
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Richtig");
  });

  test("Modus luecke: erneutes Antippen nimmt das Komma wieder weg", async () => {
    const { nutzer } = zeige("bsp-markieren-luecke");
    await nutzer.click(knopf("Lücke nach «begann»"));
    await nutzer.click(knopf("Lücke nach «Hause»"));
    await nutzer.click(knopf("Lücke nach «Als»"));
    await nutzer.click(knopf("Lücke nach «Als»"));
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()[0]).toContain("Richtig");
  });
});

describe("selbstkontrolle", () => {
  test("Musterlösung aufdecken, dann selbst bewerten", async () => {
    const { nutzer, onAbschluss } = zeige("bsp-selbstkontrolle");
    expect(screen.queryByText(/kann sich auf Lea oder auf Anna beziehen/)).toBeNull();
    await nutzer.click(knopf("Lösung zeigen"));
    const meldung = screen.getByRole("status");
    expect(meldung.textContent).toContain("kann sich auf Lea oder auf Anna beziehen");
    await nutzer.click(within(meldung).getByRole("button", { name: "Teilweise" }));
    expect(rueckmeldungen()[0]).toContain("Teilweise richtig");
    expect(onAbschluss).toHaveBeenCalledExactlyOnceWith({ a: "teilweise" });
  });
});

describe("text_liste mit Gruppe", () => {
  const aufgabe: Aufgabe = {
    id: "d-test-01",
    fach: "deutsch",
    thema: "D7",
    quelle: { art: "generiert" },
    umfang: "kurz",
    schwierigkeit: 1,
    text: "Finde zwei Adjektive mit der Endung -mütig.",
    items: [
      { id: "a", format: "text_liste", loesung: "gutmütig", akzeptiert: ["hochmütig"], gruppe: "mut" },
      { id: "b", format: "text_liste", loesung: "hochmütig", akzeptiert: ["gutmütig"], gruppe: "mut" },
    ],
    loesungsweg: [],
    geprueft: false,
  };

  test("dieselbe Antwort ein zweites Mal wird nicht bewertet, sondern zurückgewiesen", async () => {
    const nutzer = userEvent.setup();
    const onAbschluss = vi.fn();
    render(<AufgabeAnsicht aufgabe={aufgabe} onAbschluss={onAbschluss} />);

    await nutzer.type(screen.getByRole("textbox"), "hochmütig");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()).toHaveLength(1);
    expect(rueckmeldungen()[0]).toContain("Richtig");

    await nutzer.type(screen.getByRole("textbox"), "Hochmütig");
    await nutzer.click(knopf("Prüfen"));
    expect(screen.getByRole("alert").textContent).toContain("schon genannt");
    expect(rueckmeldungen()).toHaveLength(1);
    expect(onAbschluss).not.toHaveBeenCalled();

    await nutzer.clear(screen.getByRole("textbox"));
    expect(screen.queryByRole("alert")).toBeNull();
    await nutzer.type(screen.getByRole("textbox"), "gutmütig");
    await nutzer.click(knopf("Prüfen"));
    expect(rueckmeldungen()).toHaveLength(2);
    expect(onAbschluss).toHaveBeenCalledWith({ a: "richtig", b: "richtig" });
  });
});
