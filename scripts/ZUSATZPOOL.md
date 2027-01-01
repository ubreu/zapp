# Zusatzpool Deutsch

Die Prüfungen liefern zu wenig Deutsch-Sets für die Zeit bis zur Prüfung. Der Zusatzpool
ergänzt sie mit neuen Items im Stil der Originale (Spezifikation, Abschnitt 7). Jedes Set
wartet auf die Freigabe im Prüfmodus (`geprueft: false`) und erscheint erst danach in der
Tageseinheit.

## Dateien und Felder

Pro Thema eine Datei `src/daten/zusatz/deutsch-dNN.json` (z.B. `deutsch-d06.json` für D6)
mit einer Liste von Aufgaben. Das Modell steht in `src/modell/typen.ts`, die Schreibweise
der Texte (Fettdruck, Lücken, Anführungszeichen) in `scripts/EXTRAKTION.md`.

| Feld | Wert |
|---|---|
| `id` | `dz-NN-MM`: Thema und laufende Nummer, z.B. `dz-06-03` |
| `fach`, `thema` | `"deutsch"`, `"D6"` |
| `quelle` | `{ "art": "generiert" }` |
| `umfang` | `"set"` |
| `schwierigkeit` | 1 bis 3, gemessen an den Originalen (die meisten sind 2) |
| `text` | Auftrag und Beispiel, formuliert wie in den Originalen des Themas |
| `items` | höchstens fünf, damit das Set eine einzige Übung ist |
| `loesungsweg` | zwei bis vier Schritte: die Regel und wie sie hier zur Lösung führt |
| `geprueft` | `false` |

## Vorgehen

1. Alle Originale des Themas in `src/daten/original/deutsch-*.json` lesen: Auftrag, Format,
   Länge, Antwortlisten, Lösungsweg. Der Zusatzpool sieht für das Kind gleich aus.
2. Neue Items schreiben. Keine Sätze und Wörter aus den Originalen wiederverwenden, keine
   Frage doppelt im Zusatzpool.
3. Jedes Item selbst lösen, als wäre man das Kind, und dabei jede weitere richtige Antwort
   suchen. Dann jede eingetragene Antwort einzeln im Satz prüfen.
4. Validieren (siehe unten).

## Regeln für den Inhalt

- **Schweizer Hochdeutsch:** «ss» statt Eszett, Anführungszeichen « », Wörter wie Velo,
  Znüni oder Trottoir sind erlaubt, aber nicht gehäuft.
- **Stufe:** 6. Klasse, Vorbereitung aufs Langgymnasium. Wortschatz und Satzbau wie in den
  Originalen, also anspruchsvoll, aber aus Alltag, Schule, Natur und Jugendbüchern. Keine
  heiklen Themen, keine Markennamen, keine realen Personen.
- **Eindeutigkeit:** Zu jedem Item gibt es eine klar richtige Lösung. Wo mehrere Antworten
  richtig sind (`text_liste`), stehen **alle** in `akzeptiert`. Typische falsche Antworten
  stehen in `falsch` mit einem Hinweis, der die Regel nennt. Eine unvollständige Liste ist
  der häufigste Fehler: Sie erklärt eine richtige Antwort des Kindes für falsch.
- **Grammatik ohne Streitfälle:** Keine Items, bei denen Grammatiken sich uneinig sind oder
  die Lösung vom Dialekt abhängt (z.B. Perfekt mit «haben» oder «sein» bei «sitzen», «stehen»,
  «liegen»: beide Formen akzeptieren oder das Verb meiden).
- **Abwechslung:** verschiedene Wörter, Satzmuster und Themen innerhalb eines Sets und über
  die Sets hinweg. Die richtige Option steht bei `auswahl` nicht immer an derselben Stelle.
- **Gross- und Kleinschreibung:** `grossKlein` nur dann `"ignorieren"`, wenn die Schreibung
  nicht Teil der Aufgabe ist. Bei Nomen ist sie meist Teil der Aufgabe.
- **Lösungsweg:** erklärt die Regel so, dass das Kind sie beim nächsten Mal anwenden kann,
  und nennt die Lösungen dieses Sets. Kein «weil es so ist».

## Umfang pro Thema

| Thema | Sets | Form |
|---|---|---|
| D1 Wortarten | 12 | ein `zuordnung`-Item mit 8 fett gedruckten Wörtern in Sätzen, Kategorien wie im Original |
| D2 Verbformen bilden | 14 | aus der Verbtabelle erzeugt, fünf `text_liste`-Items |
| D3 Verbformen bestimmen | 16 | aus der Verbtabelle erzeugt, zwei Sätze mit je zwei `auswahl`-Items |
| D5 Lückenwort | 12 | vier bis fünf `text_liste`-Items |
| D6 Wortfamilie | 12 | die Aufgabenformen der Originale im Wechsel |
| D7 Wortschatz | 14 | die Aufgabenformen der Originale im Wechsel |
| D8 Fehler und Varianten | 12 | richtige Variante wählen (`auswahl`) und Fehler korrigieren (`markieren`) im Wechsel |
| D10 Satzglieder | 8 | zwei bis drei `zuordnung`-Items mit Fragewörtern |

D4, D9 und D11 erhalten keinen Zusatz: D4 und D11 brauchen Selbstkontrolle, D9 ist nicht
im Pool.

## Prüfen

```sh
npm run -s validiere -- src/daten/zusatz/deutsch-d06.json   # Schema, ID, Thema, kein Eszett
npx vitest run src/daten/zusatz.test.ts                      # der ganze Zusatzpool
```

Die Validierung prüft die Form, nicht die Sprache. Ob ein Satz stimmt und die Antwortliste
vollständig ist, zeigt nur das eigene Durchlesen.
