# Vorlagen für Mathematik

Eine Vorlage ist die parametrisierte Fassung einer Originalaufgabe (Spezifikation,
Abschnitt 7): dieselbe Geschichte, derselbe Lösungsweg, neue Zahlen. Aus jeder Vorlage
entstehen beim Start der App Varianten (`m-2011-04-v1`, `m-2011-04-v2`, …).

## Dateien

| Datei | Inhalt |
|---|---|
| `src/generatoren/vorlagen/mathe-JJJJ.ts` | die Vorlagen eines Jahrgangs, exportiert als `VORLAGEN_JJJJ` |
| `src/generatoren/vorlage.ts` | `vorlage({...})`, `Definition`, `Inhalt` |
| `src/generatoren/zufall.ts` | `Zufall`: `ganz(min, max, schritt?)`, `aus(liste)`, `mische(liste)`, `suche(versuch)` |
| `src/generatoren/hilfen.ts` | `glatt`, `stellen`, `istGanz`, `tausender`, `bruch`, `gemischt`, `ggT`, `kgV`, `kuerze`, `zahlwort`, `mehrzahl` |
| `src/generatoren/vorlagen.test.ts` | Tests, die für jede Vorlage gelten |

Als Muster dienen die beiden Vorlagen in `vorlagen/mathe-2011.ts`.

## Aufbau einer Vorlage

```ts
const aufgabe4 = vorlage({
  original: "m-2011-04",
  werte: { eigene: 4, wochen: 3, gaesteGross: 2, gaesteJung: 2 },   // Zahlen des Originals
  ziehe: (z) => z.suche(() => { /* neue Zahlen; null, wenn eine Randbedingung verletzt ist */ }),
  baue: (werte) => ({ text, items, loesungsweg }),                   // dazu stamm, tabelle, falls vorhanden
});
```

- `baue(werte)` muss **genau** die Originalaufgabe ergeben: `stamm`, `text`, `tabelle`,
  `items` (mit `rechnung`) und `loesungsweg`, Zeichen für Zeichen. Der Test vergleicht das.
  So ist sicher, dass die Vorlage nur die Zahlen ändert.
- Jede Zahl, die von den Werten abhängt, wird in `baue` gerechnet, auch jede Zwischenzahl
  im Lösungsweg. Im Text steht keine Zahl fest, die sich mit den Werten ändern müsste.
- `rechnung` ist ein Ausdruck mit den Zahlen der Aufgabe, nicht das fertige Resultat. Die
  Validierung rechnet ihn nach und vergleicht mit `loesung`.
- Die Originaldatei wird nicht angepasst, damit eine Vorlage leichter passt. Fällt im
  Original ein Fehler auf: nicht ändern, im Bericht nennen.

## Randbedingungen

`ziehe` liefert nur Zahlen, mit denen die Aufgabe so gut ist wie das Original:

- **Schöne Resultate.** Wo das Original ganze Zahlen hat, sind es ganze Zahlen, sonst
  höchstens so viele Nachkommastellen wie im Original. Das gilt auch für die Zwischenschritte
  des Lösungswegs. Nichts Negatives, keine Division mit Rest, wo das Original keinen hat.
- **Plausible Grössen.** Geschwindigkeiten, Preise, Alter, Gewichte, Uhrzeiten und Dauern
  passen zur Geschichte (ein Velo fährt nicht 80 km/h, ein Tag hat 24 Stunden).
- **Gleiche Schwierigkeit.** Zahlen in derselben Grössenordnung und mit derselben Tücke wie
  im Original (gemischte Zahlen bleiben gemischte Zahlen, ein Einheitenwechsel bleibt drin).
  Keine Sonderfälle, die die Aufgabe trivial machen (mal 1, zweimal dieselbe Zahl, Resultat 0).
- **Eindeutig.** Der Text passt zu den Zahlen: Einzahl und Mehrzahl («1 Stunde», «2 Stunden»),
  ausgeschriebene Zahlwörter wie im Original, Wortlaut der Antwort.
- **Genug Auswahl.** Es müssen viele verschiedene Varianten möglich sein, nicht nur zwei
  oder drei Zahlenkombinationen.

Aufgaben mit `zahlenliste` («finde alle Zahlen») lassen sich oft parametrisieren, indem die
Liste in `baue` durch Probieren aller Kandidaten berechnet wird. Bei `auswahl` (richtig oder
falsch) wird die Lösung aus den Zahlen berechnet.

## Was ein Einzelstück bleibt

- Das Bild enthält Zahlen oder Masse, die sich ändern müssten. Enthält das Bild keine
  solchen Angaben (nur Buchstaben oder die Form), geht es mit `mitBild: true`.
- Die Aufgabe lebt von einer besonderen Zahlenstruktur, die sich nicht sinnvoll neu ziehen
  lässt (z.B. Rechenquadrate mit Zusatzbedingungen).
- Der Lösungsweg müsste je nach Zahlen anders argumentieren.

Im Zweifel lieber ein Einzelstück als eine Vorlage, die manchmal schiefe Aufgaben liefert.

## Prüfen

```sh
VORLAGEN_JAHR=2012 npx vitest run src/generatoren/vorlagen.test.ts   # Tests nur für 2012
VORLAGEN_JAHR=2012 npm run -s varianten -- m-2012-04                  # Varianten lesen
npx tsc --noEmit
```

Die Tests prüfen pro Vorlage: Original wird genau getroffen, 60 Saaten ergeben gültige
Aufgaben (Schema, Nachrechnen, keine `NaN`, höchstens drei Nachkommastellen), es gibt genug
verschiedene Varianten. Das ersetzt das Lesen nicht: Von jeder Vorlage mehrere Varianten
durchlesen, wie ein Kind sie lesen würde, und den Lösungsweg von Hand nachrechnen.

Ohne Angabe gibt es fünf Varianten bei Kurzaufgaben (M1 bis M3) und zwei bei allen anderen.
`anzahl` in der Definition ändert das, wenn eine Vorlage weniger hergibt.
