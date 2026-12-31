# Extraktion der Originalaufgaben

Anleitung für das Erfassen einer Prüfung (ein Fach, ein Jahr) aus den PDFs in `quellen/` als
JSON. Grundlage ist `gymi-lernapp-spec.md`, Abschnitte 2 bis 4, 6 und 8.

## Ergebnis

- `src/daten/original/mathe-JJJJ.json` oder `src/daten/original/deutsch-JJJJ.json`:
  eine Liste von Aufgaben nach dem Typ `Aufgabe` in `src/modell/typen.ts`.
- Bilder als `public/bilder/<aufgaben-id>.png`, in der Aufgabe als `"bild": "bilder/<id>.png"`.
- Sonst keine Datei ändern. Nichts committen.

Vorlagen: `src/modell/typen.ts` (alle Felder, mit Kommentaren) und
`src/daten/beispiele.json` (ein Beispiel pro Antwortformat).

## Dateien

| Jahr | Mathematik | Deutsch |
|---|---|---|
| 2011 bis 2014 | `aufnahmepruefung-langgymnasium-zuerich-JJJJ-mathematik.pdf`, `…-mathematik-loesungen.pdf` | `…-JJJJ-deutsch.pdf`, `…-deutsch-loesungen.pdf` |
| 2021 | `2021_mathematik_aufgaben.pdf`, `2021_mathematik_loesungen.pdf` (beide ein Scan ohne Textebene) | `2021_sprachpruefung_aufgaben.pdf`, `2021_sprachpruefung_loesung.pdf` |
| 2022 | `2022_mathematik_aufgaben.pdf`, `2022_mathematik_loesungen.pdf` | `2022_sprachpruefung_lg.pdf`, `2022_sprachpruefung_loesung_lg.pdf` |
| 2023, 2024 | `JJJJ_mathematik_aufgaben_lg.pdf`, `JJJJ_mathematik_loesungen_lg.pdf` | `JJJJ_sprachpruefung_lg.pdf`, `JJJJ_sprachpruefung_loesung_lg.pdf` |

## Seiten lesen

Die Seiten werden **als Bild gelesen**, nicht über die Textebene. Brüche, gemischte Zahlen,
Operatoren und Kästchen gehen in der Textebene verloren oder werden verfälscht.

```sh
cd /Users/ubreu/workspaces/private/zapp
nix-shell -p poppler-utils --run "pdftoppm -r 110 -png quellen/<datei>.pdf <eigener-ordner>/seite"
```

Danach jede PNG-Datei mit dem Read-Werkzeug ansehen. Für kleine Schrift (Brüche, Indizes)
die Seite mit `-r 200` oder einen Ausschnitt neu rendern. Bei Deutsch darf
`pdftotext -layout` helfen, lange Wortlisten ohne Tippfehler zu übernehmen. Massgebend
bleibt das Bild.

Bildausschnitt für eine Figur (Koordinaten in Pixeln bei der gewählten Auflösung):

```sh
nix-shell -p poppler-utils --run "pdftoppm -r 150 -f <seite> -l <seite> -x <x> -y <y> -W <breite> -H <hoehe> -singlefile -png quellen/<datei>.pdf public/bilder/<id>"
```

Der Ausschnitt zeigt nur die Figur mit wenig Rand, ohne Aufgabentext und ohne Karopapier.
Das Ergebnis ansehen und nachbessern, bis es stimmt.

## Für beide Fächer

| Feld | Regel |
|---|---|
| `id` | `m-JJJJ-NN` oder `d-JJJJ-NN`, NN ist die Nummer der Aufgabe in der Prüfung, zweistellig |
| `quelle` | `{ "art": "original", "jahr": JJJJ, "nummer": "N" }` |
| `umfang` | Mathematik `"pruefung"`, Deutsch `"set"` |
| `schwierigkeit` | 1 Routine, 2 übliche Prüfungsaufgabe, 3 mehrere Schritte oder Knobelaufgabe |
| `geprueft` | `true` |
| `items[].id` | `"a"`, `"b"`, `"c"` in der Reihenfolge der Prüfung |

- **Text wörtlich übernehmen**, in Schweizer Schreibweise (ss statt ß). Anweisungen, die nur
  auf Papier Sinn ergeben ("Markiere die Lösung deutlich", "Schreibe ins Kästchen"), fallen weg.
- Absätze mit einer Leerzeile trennen, Aufzählungen als Zeilen mit `• ` am Anfang.
- Hervorhebung mit `**fett**`. Unterstrichene oder kursive Wörter der Vorlage ebenfalls fett.
- Brüche als `{{bruch 3 4}}`, gemischte Zahlen als `{{bruch 6 5 8}}` (6 und fünf Achtel).
  Das gilt auch in Tabellenzellen, Fragen und im Lösungsweg.
- Zeichen: Mal `·`, Geteilt `:`, Minus `−`, Platzhalter `□`, Anführungszeichen `«»`.
- Tabellen als `tabelle`: Liste von Zeilen, die erste Zeile ist die Kopfzeile, alle Zeilen
  gleich lang.
- Hinweise und Lösungswege sprechen das Kind mit "du" an, sachlich und freundlich.
- **Nichts zurechtbiegen.** Passt eine Aufgabe in kein Format, das nächstliegende wählen oder
  die Aufgabe weglassen und im Bericht begründen.

## Mathematik

Erfasst werden alle neun Aufgaben ausser: Konstruktion mit Zirkel und Geodreieck,
Raumvorstellung (Würfel kippen, Netze, Würfelbauten), Koordinatensystem mit Zeichnen.
Rechnerische Geometrie mit Zahlen (Umfang, Fläche, Volumen) gehört dazu (Thema M12).

Eine Prüfungsaufgabe ist eine `Aufgabe`. Hat sie mehrere Fragen oder Resultate, erhält jede
ein eigenes Item mit `frage`.

Ab 2021 haben die Aufgaben Teilaufgaben a, b, c mit einzelnen Punkten. Jede Teilaufgabe ist
ein Item (`"a"`, `"b"`, `"c"`). Der gemeinsame Einleitungstext steht in `text`, die Frage der
Teilaufgabe in `frage`. Verlangt eine Teilaufgabe mehrere Resultate, ist sie ein Item im
Format `mehrere_zahlen`, oder sie wird in zwei Items geteilt (`"b1"`, `"b2"`). Fällt eine
Teilaufgabe weg (Zeichnen, Konstruieren), bleiben die übrigen erhalten, sofern sie ohne die
weggelassene lösbar sind. Im Bericht erwähnen.

Text und Fragen bleiben knapp wie im Original: Die Aufgabe muss auf dem iPad ohne Scrollen
Platz haben. Lange Einleitungen nicht ausschmücken.

| Kürzel | Thema |
|---|---|
| M1 | Rechnen mit Grössen und Einheiten |
| M2 | Brüche, Dezimalzahlen, Platzhalteraufgaben |
| M3 | Geschickt rechnen und Rechengesetze |
| M4 | Proportionalität (direkt und umgekehrt) |
| M5 | Geschwindigkeit, Weg, Zeit |
| M6 | Leistung und Zufluss |
| M7 | Textaufgaben mit Beziehungen |
| M8 | Zahlen und Ziffern |
| M9 | Muster, Folgen, Zahlenmauern |
| M10 | Tabellen und Daten lesen |
| M11 | Brüche am Zahlenstrahl und als Anteil |
| M12 | Rechnerische Geometrie |

### Format wählen

| Resultat | Format |
|---|---|
| Zahl, Dezimalzahl, Anzahl | `zahl`. Nennt die Frage die Einheit ("Wie viele Minuten"), steht sie als `einheit` neben dem Feld (freier Text, z.B. `"min"`, `"Tage"`, `"Orangen"`) |
| Grösse, bei der das Kind die Einheit selbst wählen muss ("Wie weit", "Wie schwer") | `groesse`. Nur Einheiten aus `src/formate/einheiten.ts` |
| "in kg und g", "in h und min" als zwei Einheiten | `zwei_einheiten`. Lässt das Korrekturschema auch eine einzige Einheit gelten ("oder 1.866 t und 1866 kg"), kommt `"auchEinzeln": true` dazu |
| Zeitpunkt | `uhrzeit` |
| Zeitspanne in Stunden und Minuten | `dauer` |
| gekürzter Bruch | `bruch` |
| "Finde alle Zahlen" | `zahlenliste` |
| mehrere benannte Werte (84 Hühner und 168 Schweine, A, B, C, Zahlenmauer) | `mehrere_zahlen`, `felder` benennt die Werte |
| richtig oder falsch, Auswahl | `auswahl` |
| Begründung, Beschreibung | `selbstkontrolle` mit Musterlösung |

Negative Zahlen lassen sich nicht eingeben. Lücken in Tabellen oder Zahlenmauern erhalten
Buchstaben (A, B, C) in der Tabelle, die `felder` heissen gleich.

### Nachrechnen

Jedes Item, dessen Resultat sich aus den Zahlen der Aufgabe berechnen lässt, erhält
`rechnung`: einen Ausdruck mit `+ - * /` und Klammern, der die Lösung ergeben muss. Das
Validierungsskript rechnet ihn exakt nach.

- Der Ausdruck verwendet **die Zahlen aus dem Aufgabentext**, nicht im Kopf gerechnete
  Zwischenresultate. So fällt eine falsch abgelesene Zahl auf.
- `groesse`: Wert in der Einheit der Lösung. `zwei_einheiten`: Wert in der kleineren Einheit.
  `uhrzeit` und `dauer`: Minuten (11:05 Uhr ist `11*60+5`). `bruch`: Wert des Bruchs.
  `mehrere_zahlen`: eine Liste mit einer Rechnung pro Feld.
- Brüche als Division schreiben: 6 5/8 ist `(6 + 5/8)`.
- Bei Knobelaufgaben, bei denen sich das Resultat nicht direkt ausrechnen lässt, steht als
  `rechnung` die Probe, die das Resultat ergibt, oder sie entfällt. Im Bericht erwähnen.

### Lösungsweg

`loesungsweg` sind 2 bis 6 kurze Schritte, die ein Kind der 6. Klasse nachvollziehen kann.
Der letzte Schritt nennt das Resultat. Die Lösungen 2011, 2013, 2014, 2021 und 2022 sind
einseitige Resultatlisten: Der Weg wird selbst hergeleitet und muss das offizielle Resultat
ergeben. 2012, 2023 und 2024 gibt es ein ausführliches Korrekturschema, der Weg folgt diesem.

Hat die Aufgabe mehrere Items, beginnt **jeder** Schritt mit der ID seines Items und einer
Klammer: `"a) 561 min : 17 = 33 min"`, `"b) …"` (Muster: `m-2013-01`). Pro Item sind es
1 bis 4 Schritte. Die App zeigt den ersten Schritt eines Items als Tipp, sofern das Item
mehr als einen Schritt hat. Der erste Schritt verrät deshalb nicht schon das Resultat.

**Stimmt die eigene Rechnung nicht mit dem offiziellen Resultat überein: nicht anpassen,
sondern im Bericht melden.**

## Deutsch

Erfasst wird nur **Teil B: Sprachbetrachtung**. Hauptquelle ist das Lösungs-PDF: Es enthält
die Aufgabenstellung, akzeptierte Varianten und ausdrücklich falsche Antworten. Das
Aufgaben-PDF braucht es für den Lesetext und zum Vergleich.

Ein Auftrag der Prüfung ist eine `Aufgabe`, jede einzelne Teilantwort ein Item. `text` ist
der Auftrag samt Beispiel aus der Prüfung, `frage` die einzelne Vorgabe.

- Verweist ein Auftrag auf den Lesetext ("Zeile 6"), wird der betreffende Satz in die Aufgabe
  kopiert, damit sie ohne Text lösbar ist. Geht das nicht, entfällt die Aufgabe.
- Aufträge, die Textverständnis prüfen, entfallen.

| Kürzel | Aufgabentyp | Format |
|---|---|---|
| D1 | Wortarten bestimmen | `zuordnung` |
| D2 | Verbformen bilden | `text_liste` |
| D3 | Verbformen bestimmen | `auswahl`: pro Satz ein Item "Person und Zahl?" und ein Item "Zeitform?" (Muster: `d-2013-07`) |
| D4 | Satz in andere Zeitform setzen | `text_liste` mit dem ganzen Satz |
| D5 | Lückenwort einsetzen | `text_liste` |
| D6 | Wortfamilie und Wortstamm | `text_liste` |
| D7 | Wortschatz: Synonym, Gegenteil, Wortbausteine, zusammengesetzte Adjektive, Analogien | `text_liste` oder `auswahl` |
| D8 | Fehler finden und korrigieren, richtige Variante wählen | `markieren` oder `auswahl` |
| D9 | Satzzeichen setzen | `markieren` mit Modus `luecke` |
| D10 | Satzglieder erfragen | `zuordnung` oder `auswahl` |
| D11 | Bezüge und Mehrdeutigkeit erklären | `selbstkontrolle` |

### Listen im Format `text_liste`

| Feld | Inhalt aus dem Korrekturschema |
|---|---|
| `loesung` | die erste oder naheliegendste richtige Antwort |
| `akzeptiert` | alle weiteren richtigen Antworten |
| `toleriert` | was das Schema "toleriert" |
| `teilweise` | Antworten mit Teilpunkten, je mit `hinweis` |
| `falsch` | ausdrücklich falsche Antworten, je mit `hinweis` |
| `grossKlein` | `"ignorieren"`, wenn das Schema Kleinschreibung toleriert oder Orthografie nicht wertet. Sonst weglassen |

- Der `hinweis` nennt den Grund, wenn er ersichtlich ist ("zwei Wörter, verlangt ist eines").
  Sonst: "Diese Antwort gilt laut Korrekturschema als falsch."
- Leerzeichen am Rand, doppelte Leerzeichen, ß/ss und das Satzschlusszeichen spielen beim
  Vergleich keine Rolle. Sie brauchen keine eigenen Einträge.
- Eine Antwort aus keiner Liste führt in der App zur Selbstkontrolle. Listen mit dem
  Vermerk "keine vollständige Liste" werden so übernommen, wie sie sind.
- Verlangt ein Auftrag mehrere Antworten aus derselben Liste ("je zwei Adjektive"), gibt es
  entsprechend viele Items, jedes mit der ganzen Liste, einer eigenen `loesung` und derselben
  `gruppe` (z.B. `"gruppe": "kalt"`). Die App lässt dieselbe Antwort in einer Gruppe nur
  einmal gelten.
- Freie Sätze und Erklärungen sind `selbstkontrolle`. `loesung` enthält die Musterlösungen
  und in einem Satz, worauf es ankommt.

Der `loesungsweg` erklärt bei Deutsch in 1 bis 3 Schritten die Regel hinter der Lösung.

## Prüfen

```sh
cd /Users/ubreu/workspaces/private/zapp
nix-shell --run 'npm run -s validiere -- src/daten/original/<fach>-JJJJ.json'
```

Wiederholen, bis keine Fehler bleiben. Danach jede gerenderte Seite noch einmal ansehen und
Zahlen, Wörter und Listen mit dem JSON vergleichen.

## Bericht

- pro Aufgabe der Prüfung: erfasst oder ausgeschlossen (mit Grund), Thema, Formate, Bild
- Abweichungen vom Originaltext und weggelassene Anweisungen
- Zweifel: unsichere Stellen beim Ablesen, strittige Lösungen, eigene Rechnung gegen
  offizielles Resultat
- Lücken im Datenmodell: was sich nicht sauber abbilden liess
- Items ohne `rechnung` und warum
