// Aufgabentexte sind einfaches Markdown: Absätze, **fett** und Brüche als {{bruch 3 4}}
// oder, als gemischte Zahl, {{bruch 6 5 8}}.

export type Segment =
  | { art: "text"; text: string }
  | { art: "fett"; text: string }
  | { art: "bruch"; ganze?: number; zaehler: number; nenner: number }
  | { art: "umbruch" };

const BRUCH = /\{\{bruch (\d+) (\d+)(?: (\d+))?\}\}/;
const BAUSTEINE = new RegExp(`${BRUCH.source}|\\*\\*(.+?)\\*\\*|\\n`, "g");

function zerlegeAbsatz(absatz: string): Segment[] {
  const segmente: Segment[] = [];
  const text = (stueck: string) => {
    if (stueck !== "") segmente.push({ art: "text", text: stueck });
  };

  let ende = 0;
  for (const treffer of absatz.matchAll(BAUSTEINE)) {
    text(absatz.slice(ende, treffer.index));
    ende = treffer.index + treffer[0].length;
    const [ganz, a, b, c, fett] = treffer;
    if (ganz === "\n") {
      segmente.push({ art: "umbruch" });
    } else if (fett !== undefined) {
      segmente.push({ art: "fett", text: fett });
    } else if (c !== undefined) {
      segmente.push({ art: "bruch", ganze: Number(a), zaehler: Number(b), nenner: Number(c) });
    } else {
      segmente.push({ art: "bruch", zaehler: Number(a), nenner: Number(b) });
    }
  }
  text(absatz.slice(ende));
  return segmente;
}

/** Zerlegt einen Aufgabentext in Absätze und diese in Stücke zum Anzeigen. */
export function zerlegeText(text: string): Segment[][] {
  return text
    .split(/\n\s*\n/)
    .map((absatz) => absatz.trim())
    .filter((absatz) => absatz !== "")
    .map(zerlegeAbsatz);
}

/** Platzhalter, die die Anzeige nicht versteht. Für die Validierung der Aufgaben. */
export function platzhalterFehler(text: string): string[] {
  return (text.match(/\{\{.*?\}\}/g) ?? []).filter((platzhalter) => {
    const treffer = BRUCH.exec(platzhalter);
    if (!treffer || treffer[0] !== platzhalter) return true;
    const nenner = Number(treffer[3] ?? treffer[2]);
    return nenner === 0;
  });
}
