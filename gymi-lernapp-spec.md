# Zapp: Spezifikation V1

Stand: 30.12.2026. Dieses Dokument ist der Auftrag für die Umsetzung mit Claude Code.

## 1. Ziel und Rahmen

Ein Kind bereitet sich auf die Zentrale Aufnahmeprüfung (ZAP) für das Langgymnasium im Kanton Zürich vor. Die App führt jeden Tag durch eine Übungseinheit von rund 15 Minuten.

| Punkt | Festlegung |
|---|---|
| Name der App | Zapp (angelehnt an ZAP, Zentrale Aufnahmeprüfung) |
| Prüfungstermin | 8. März 2027 (68 Tage ab heute) |
| Nutzer | ein Kind, ein Gerät, kein Login |
| Gerät | iPad (Safari, als Web-App auf dem Home-Bildschirm) |
| Fächer | Mathematik (ohne Konstruktion und Raumvorstellung), Deutsch Sprachbetrachtung |
| Sprache der App | Deutsch, Schweizer Schreibweise (ss statt ß) |
| Betrieb | statische Webseite, kein Backend, keine KI zur Laufzeit |

**Nicht in V1:** Konstruktion und Raumvorstellung, Textverständnis, Aufsatz, mehrere Profile, Synchronisation, Eltern-Ansicht, Benachrichtigungen.

## 2. Quellmaterial

32 PDF-Dateien: die Originalprüfungen der Jahre 2011 bis 2014 und 2021 bis 2024, je Mathematik und Deutsch, je Aufgaben und Lösungen. Sie liegen im Ordner `quellen/` und werden nicht mit der App ausgeliefert.

Besonderheiten, die die Extraktion beachten muss:

- **Seiten visuell lesen, nicht per Textextraktion.** Brüche, gemischte Zahlen, Operatoren und Platzhalter gehen bei der Textextraktion verloren oder werden verfälscht (aus "6 5/8 kg" wird "6 85 kg", Malzeichen und Kästchen fehlen). Jede Aufgabe wird von der gerenderten Seite abgelesen.
- **Mathematik 2021 ist ein Scan** (Aufgaben und Lösungen ohne Textebene).
- **Mathe-Lösungen sind unterschiedlich ausführlich.** 2012, 2023 und 2024 sind mehrseitige Korrekturschemas. 2011, 2013, 2014, 2021 und 2022 sind einseitige Resultatlisten. Für diese Jahrgänge schreibt Claude Code den Lösungsweg selbst und prüft ihn gegen das offizielle Resultat.
- **Deutsch-Lösungen enthalten die Aufgabenstellung, akzeptierte Varianten und ausdrücklich falsche Antworten.** Sie sind die Hauptquelle für Deutsch. Relevant ist nur "Teil B: Sprachbetrachtung".
- **Manche Sprachaufgaben verweisen auf den Lesetext** ("Zeile 6"). Der betreffende Satz wird aus dem Lesetext in die Aufgabe kopiert, damit sie ohne Text lösbar ist. Ist das nicht möglich, entfällt die Aufgabe.

## 3. Inhalt Mathematik

Jede Prüfung hat 9 Aufgaben zu 4 Punkten in 60 Minuten, also knapp 7 Minuten pro Aufgabe. Von 72 Aufgaben sind 60 für die App geeignet.

| Gruppe | Anzahl | Entscheid |
|---|---|---|
| Rechnen, Sachaufgaben, Zahlenrätsel, Tabellen | 53 | in V1 |
| Rechnerische Geometrie (Umfang, Fläche, Volumen mit Zahlen) | 7 | in V1 (Thema M12) |
| Konstruktion mit Zirkel und Geodreieck | 6 | ausgeschlossen |
| Raumvorstellung (Würfel kippen, Netze, Würfelbauten) | 5 | ausgeschlossen |
| Koordinatensystem mit Zeichnen | 1 | ausgeschlossen |

### Themenkatalog

| Kürzel | Thema | Beispiele aus den Prüfungen |
|---|---|---|
| M1 | Rechnen mit Grössen und Einheiten | kg und g, h und min, hl und l, t und kg; Ergebnis in zwei Einheiten |
| M2 | Brüche, Dezimalzahlen, Platzhalteraufgaben | Gleichung mit Kästchen, Ergebnis als Dezimalzahl |
| M3 | Geschickt rechnen und Rechengesetze | Ausklammern, richtig oder falsch ohne Ausrechnen |
| M4 | Proportionalität (direkt und umgekehrt) | Futtervorrat, Arbeiter und Tage, Mehlpreise, Wertepaare |
| M5 | Geschwindigkeit, Weg, Zeit | Velorennen, Einholen, Entgegenfahren, Durchschnittsgeschwindigkeit |
| M6 | Leistung und Zufluss | Schwimmbecken füllen, Abfüllmaschinen, Badewanne |
| M7 | Textaufgaben mit Beziehungen | Tiere und Beine, Geld verteilen, Blumenstrauss, Bruchteile vom Ganzen |
| M8 | Zahlen und Ziffern | Wasserfallzahlen, Quersumme, alle Zahlen systematisch finden |
| M9 | Muster, Folgen, Zahlenmauern | Zahlenfolgen, Rechenquadrate, Zahlenmauern, gemeinsame Vielfache |
| M10 | Tabellen und Daten lesen | Preislisten, Fahrzeiten, Klimatabelle, Mittelwert |
| M11 | Brüche am Zahlenstrahl und als Anteil | Zahl in der Mitte, Anteil gefärbter Punkte |
| M12 | Rechnerische Geometrie | Umfang zusammengesetzter Rechtecke, Fläche aus Teilflächen, Paket mit Schnur, Volumen eines Quaders |

Die neueren Prüfungen (ab 2021) haben Teilaufgaben a, b, c mit einzelnen Punkten. Jede Teilaufgabe wird als eigenes Item erfasst und einer Stammaufgabe zugeordnet.

**Figuren und Tabellen:** Tabellen werden als HTML-Tabelle nachgebaut. Aufgaben, die eine Abbildung brauchen (z.B. Orangenstapel 2011, Punktmuster 2024 und fast alle Aufgaben aus M12), erhalten einen Bildausschnitt aus dem PDF als PNG. Bei Varianten zu M12 wird die Skizze als SVG mit den neuen Massen erzeugt, mit dem Vermerk "nicht massstäblich".

## 4. Inhalt Deutsch

Über acht Jahrgänge enthält Teil B 40 Aufgaben mit knapp 200 Einzelitems. Eine davon (2013, Aufgabe 9) ist Textverständnis und entfällt.

| Kürzel | Aufgabentyp | Jahrgänge | Kontrolle |
|---|---|---|---|
| D1 | Wortarten bestimmen (Nomen, Verb, Adjektiv, nichts davon) | 2014, 2021, 2024 | automatisch |
| D2 | Verbformen bilden (Person, Zahl, Zeitform) | 2012, 2021, 2022, 2023 | automatisch, Liste |
| D3 | Verbformen bestimmen | 2013, 2014 | automatisch |
| D4 | Satz in andere Zeitform setzen | 2011, 2024 | Liste, sonst Selbstkontrolle |
| D5 | Lückenwort einsetzen (Konjunktion, Pronomen, Präposition) | 2011, 2013, 2014, 2021 | Liste |
| D6 | Wortfamilie und Wortstamm | 2013, 2014, 2021, 2022, 2023, 2024 | Liste |
| D7 | Wortschatz: Synonym, Gegenteil, Wortbausteine, zusammengesetzte Adjektive, Analogien | 2011, 2012, 2014, 2022 | Liste oder Auswahl |
| D8 | Fehler finden und korrigieren, richtige Variante wählen | 2013, 2023, 2024 | automatisch |
| D9 | Satzzeichen setzen | 2021 | automatisch |
| D10 | Satzglieder erfragen (wer, wen, wem, wohin) | 2023 | automatisch |
| D11 | Bezüge und Mehrdeutigkeit erklären | 2011, 2022, 2024 | Selbstkontrolle |

Die Satzzeichen-Aufgabe von 2021 (Aufgabe 13) ist nicht im Pool. D9 hat damit keine Originalaufgabe.

"Liste" heisst: Die Eingabe wird mit den akzeptierten Antworten aus dem Korrekturschema verglichen. Die dort als "tolerieren" markierten Formen gelten als richtig, die als "falsch" markierten lösen eine gezielte Rückmeldung aus. Trifft die Eingabe keine Liste, zeigt die App die Musterlösungen und das Kind bewertet selbst.

## 5. Tageseinheit

### Zeitbudget

Zwei volle Prüfungsaufgaben in Mathematik brauchen bereits 13 Minuten. Damit die 15 Minuten halten, gilt:

| Teil | Inhalt | Richtzeit |
|---|---|---|
| Mathe 1 | eine Prüfungsaufgabe (Stammaufgabe mit allen Teilaufgaben) | 6 bis 7 min |
| Mathe 2 | eine Kurzaufgabe (einzelne Teilaufgabe oder Rechenaufgabe aus M1 bis M3) | 2 bis 3 min |
| Deutsch | zwei Itemsets zu je 3 bis 5 Items aus verschiedenen Typen | 3 bis 4 min |

### Ablauf

1. Startbildschirm mit einem Knopf "Heute üben", Serie und Zuspruch.
2. Vier Aufgaben nacheinander, Fortschrittsanzeige mit vier Punkten. Kein Zeitdruck, keine sichtbare Uhr.
3. Nach jeder Aufgabe sofort Rückmeldung mit Lösung und Lösungsweg.
4. Abschluss: Zusammenfassung, Serie erhöht, Schluss für heute.
5. "Weiter üben" ist danach möglich, zählt aber nicht für die Serie.

Eine abgebrochene Einheit wird am selben Tag an derselben Stelle fortgesetzt.

### Auswahl der Aufgaben

- **Wiederholung:** Leitner-System mit Abständen 1, 3, 7 und 14 Tage. Richtig gelöst rückt ein Fach vor, falsch gelöst geht zurück ins erste Fach. "Teilweise" bleibt im Fach. Eine neue Aufgabe, die auf Anhieb richtig ist, kommt direkt ins Fach 3.
- **Pro Tag:** höchstens zwei fällige Wiederholungen, der Rest sind neue Aufgaben. Sind mehr als zwei fällig, kommt zuerst das tiefste Fach und darin die am längsten fällige Aufgabe. So kehrt eine falsch gelöste Aufgabe rasch zurück. Mathe 1 und Mathe 2 stammen aus verschiedenen Themen, die zwei Deutsch-Sets aus verschiedenen Typen.
- **Phasen:** Bis 14. Februar neue Themen in aufsteigender Schwierigkeit. Ab 15. Februar nur noch Wiederholung der Schwachstellen und gemischte Aufgaben auf Prüfungsniveau.
- **Reihenfolge der Jahrgänge:** Alle Jahrgänge werden von Anfang an gemischt. Es wird kein Jahrgang zurückgehalten.

## 6. Antwortformate und Kontrolle

| Format | Verwendung | Regeln |
|---|---|---|
| `zahl` | Rechenergebnis | eigenes Zahlenfeld auf dem Bildschirm; Punkt und Komma als Dezimaltrennzeichen; Apostroph als Tausendertrenner erlaubt |
| `groesse` | Ergebnis mit Einheit | Zahl plus Einheit aus Auswahl; gleichwertige Einheiten gelten (350 m gleich 0.35 km) |
| `zwei_einheiten` | "in kg und g" | zwei Felder; die Form "6.898 kg" ist hier falsch, mit Hinweis darauf |
| `uhrzeit`, `dauer` | Zeitpunkt, Zeitspanne | Felder für Stunden und Minuten |
| `bruch` | gekürzter Bruch | Zähler und Nenner; ungekürzt gilt als "teilweise" |
| `zahlenliste` | "finde alle Zahlen" | Menge wird verglichen; Rückmeldung nennt fehlende und überzählige |
| `mehrere_zahlen` | A, B, C oder Zahlenmauer | ein Feld pro Wert |
| `auswahl` | Multiple Choice, richtig oder falsch | antippen |
| `zuordnung` | Wortarten, Satzglieder | Wort antippen, dann Kategorie antippen (kein Drag and Drop) |
| `text_liste` | Verbform, Lückenwort, Wortfamilie | Vergleich mit Listen `akzeptiert`, `toleriert`, `falsch`; Leerzeichen am Rand ignorieren; Gross- und Kleinschreibung nach Vorgabe der Aufgabe |
| `markieren` | Fehler im Satz finden, Satzzeichen setzen | Stelle antippen, Korrektur wählen oder eintippen |
| `selbstkontrolle` | Lösungsweg, freie Sätze | Musterlösung aufdecken, dann "richtig", "teilweise" oder "falsch" |

### Lösungsweg in Mathematik

An der Prüfung gibt ein richtiges Resultat ohne verständlichen Lösungsweg 0 Punkte. Die App übt das mit:

- Hinweis vor jeder Prüfungsaufgabe: "Löse auf Papier und schreibe deinen Weg auf."
- Ein Knopf "Tipp" zeigt vor der Eingabe den ersten Schritt des Lösungswegs. Es gibt nur diesen einen Tipp, und er ändert nichts an der Wertung. Besteht der Lösungsweg aus einem einzigen Schritt, gibt es keinen Tipp.
- Nach der Eingabe des Resultats zeigt die App den Lösungsweg in Schritten.
- Zusatzfrage zur Selbstkontrolle: "Könnte jemand anderes deinen Weg auf dem Papier nachvollziehen?" Die Antwort fliesst nicht in die Wertung ein, wird aber in der Zusammenfassung gezeigt.

## 7. Aufgabenpool und Varianten

Eine Tageseinheit braucht eine Prüfungsaufgabe, eine Kurzaufgabe und zwei Deutsch-Sets. Vom Jahresende bis zur Prüfung sind das rund 70 Prüfungsaufgaben, 70 Kurzaufgaben und 135 Deutsch-Sets; Wiederholungen senken den Bedarf an neuen Aufgaben etwas. Der Originalpool (61 Mathe-Aufgaben, davon 13 Kurzaufgaben, und 36 Deutsch-Aufgaben) reicht dafür nicht.

| Pool | Originale | dazu | Total |
|---|---|---|---|
| Prüfungsaufgaben Mathematik | 48 | 74 Varianten | 122 |
| Kurzaufgaben Mathematik | 13 | 65 Varianten | 78 |
| Deutsch-Sets | 36 | 100 im Zusatzpool | 136 |

**Reihenfolge:** Neue Aufgaben kommen in Runden. Zuerst alle Originale, dann die ersten Varianten und der Zusatzpool, dann die zweiten Varianten und so weiter. So ist keine Variante an der Reihe, solange es im selben Topf noch ein Original gibt.

### Mathematik: parametrisierte Vorlagen

- Für jede geeignete Originalaufgabe gibt es eine Vorlage (`src/generatoren/vorlagen/mathe-JJJJ.ts`): Sie zieht mit einem Startwert (Seed) neue Zahlen und liefert Aufgabentext, Resultat und Lösungsweg.
- Randbedingungen sichern "schöne" Resultate (ganze Zahlen, endliche Dezimalzahlen, plausible Grössen).
- Test für jede Vorlage: Mit den Originalzahlen muss wörtlich die Originalaufgabe mit dem offiziellen Resultat herauskommen. Dazu 60 Startwerte, deren Aufgaben gültig sein müssen.
- Die Varianten entstehen beim Start der App aus festen Startwerten und sind darum auf jedem Gerät dieselben. Sie heissen `m-2012-04-v1`, `-v2` und so weiter, tragen `quelle.art: "variante"` und gelten als freigegeben, weil ihre Resultate nachgerechnet sind. Im Prüfmodus lassen sie sich einzeln sperren.
- Anzahl: fünf Varianten pro Kurzaufgabe und pro Aufgabe aus M1 bis M3, sonst zwei. Lässt eine Vorlage nur wenige verschiedene Aufgaben zu, sind es weniger.
- 50 der 61 Originalaufgaben haben eine Vorlage, daraus entstehen 139 Varianten. `npm run varianten -- m-2012-04` zeigt die Varianten einer Aufgabe, `scripts/VORLAGEN.md` beschreibt, wie eine Vorlage entsteht.
- Einzelstücke bleiben Aufgaben, die sich nicht sinnvoll parametrisieren lassen: Rechenquadrate und Zahlenrätsel mit Zusatzbedingungen sowie Aufgaben, deren Zahlen im Bild stehen. Das trifft vor allem M12. Gezeichnete Skizzen (SVG) mit neuen Zahlen gibt es in V1 nicht.

### Deutsch: geprüfter Zusatzpool

- Die zusätzlichen Sets liegen als Daten in `src/daten/zusatz/deutsch-dNN.json` und entstehen nicht zur Laufzeit. Sie heissen `dz-NN-MM` (Typ, Laufnummer).
- D2 und D3 (Verbformen) aus einer Verbtabelle (`src/daten/verben.json`) mit 84 häufigen, vor allem unregelmässigen Verben. Verben mit strittigem Hilfsverb oder zwei Präteritumformen fehlen darin. `npm run verbsets` schreibt die beiden Dateien neu.
- D1, D5, D8 und D10 als neue Sätze im Stil der Originale, mit vollständiger Antwortliste.
- D6 und D7 als neue Wortfamilien und Wortpaare.
- D4 und D11 (Selbstkontrolle) und D9 (keine Originalaufgabe, siehe Abschnitt 4) erhalten keinen Zusatz.
- Umfang: D1 12 Sets, D2 14, D3 16, D5 12, D6 12, D7 14, D8 12, D10 8. `scripts/ZUSATZPOOL.md` beschreibt Felder und Regeln.
- Jedes Set trägt `quelle: { art: "generiert" }` und `geprueft: false`, bis es im Prüfmodus freigegeben wurde. Nur freigegebene Sets erscheinen in der Tageseinheit.

### Prüfmodus für Eltern

Eine versteckte Seite (`#/pruefen`) listet alle Aufgaben mit Lösung, akzeptierten Antworten und Quelle. Pro Aufgabe: freigeben, sperren, Notiz, ausprobieren. Filter nach Fach, Stand und Quelle (Prüfungen, Varianten, Zusatzpool). Der Stand lässt sich als JSON exportieren, damit die Freigaben ins Repository zurückfliessen.

- **Zugang:** die Adresse mit `#/pruefen` am Schluss, oder fünfmal rasch auf die Wortmarke des Startbildschirms tippen. Einen Verweis in der App gibt es nicht.
- **Zwei Ebenen:** `src/daten/freigaben.json` im Repository gilt auf allen Geräten. Was im Prüfmodus geändert wird, liegt zuerst nur auf dem Gerät (`localStorage`, Schlüssel `zapp-pruefstand`) und geht dort dem Repository vor. Ohne Eintrag gilt `geprueft` der Aufgabe.
- **Wirkung:** Eine gesperrte Aufgabe erscheint in keiner Tageseinheit mehr; steht sie im Plan von heute, fällt sie beim nächsten Öffnen heraus.
- **Export:** «Freigaben exportieren» lädt `freigaben.json` herunter. Die Datei enthält Repository und Gerät zusammen, ohne Einträge, die nichts ändern. Sie ersetzt `src/daten/freigaben.json`.
- **Belohnungen** (siehe Abschnitt Abzeichen) werden ebenfalls hier erfasst. Sie liegen im Fortschritt des Geräts und gehören nicht zum Export.

## 8. Datenmodell

```ts
type Aufgabe = {
  id: string;                    // z.B. "m-2014-06" oder "d-2021-14-c"
  fach: "mathe" | "deutsch";
  thema: string;                 // M1 bis M12, D1 bis D11
  quelle: { art: "original" | "variante" | "generiert"; jahr?: number; nummer?: string };
  umfang: "pruefung" | "kurz" | "set";
  schwierigkeit: 1 | 2 | 3;
  stamm?: string;                // gemeinsamer Einleitungstext bei Teilaufgaben
  text: string;                  // Markdown, Brüche als {{bruch 3 4}}
  bild?: string;                 // Pfad zum PNG
  tabelle?: string[][];
  items: Item[];
  loesungsweg: string[];         // Schritte
  geprueft: boolean;
};

type Item = {
  id: string;
  frage?: string;
  format: string;                // siehe Abschnitt 6
  loesung: unknown;              // je nach Format
  akzeptiert?: string[];
  toleriert?: string[];
  falsch?: { antwort: string; hinweis: string }[];
  einheit?: string;
};

type Fortschritt = {
  version: number;
  aufgaben: Record<string, { fach: number; faelligAm: string; versuche: Versuch[] }>;
  tage: Record<string, { erledigt: boolean; ergebnis: Record<string, "richtig" | "teilweise" | "falsch"> }>;
  serie: { aktuell: number; laengste: number; jokerWoche: string | null };
  sterne: Record<string, 0 | 1 | 2 | 3>;       // pro Tag
  abzeichen: Record<string, string>;           // Abzeichen-ID und Datum des Erhalts
  elternBelohnungen: Record<string, string>;   // Abzeichen-ID und frei wählbarer Text
};
```

Der Fortschritt liegt im `localStorage` unter einem Schlüssel und wird bei jeder Antwort geschrieben.

## 9. Motivation und Belohnungen

Grundsatz: Belohnt wird vor allem das Dranbleiben und das Aufarbeiten von Fehlern, nicht nur das richtige Resultat. So lohnt sich Raten nicht, und ein schlechter Tag kostet nichts.

### Serie, Zuspruch, Weg

- **Serie:** Zähler der Tage in Folge. Pro Kalenderwoche überbrückt ein Joker automatisch einen verpassten Tag. Ein überbrückter Tag erhält die Serie, gibt aber keine Sterne.
- **Zuspruch:** Der Startbildschirm zählt nicht die Tage bis zur Prüfung herunter, das macht Druck. Vor der ersten Aufgabe steht dort "Du schaffst das!", danach "Du hast schon 12 Aufgaben gemacht! Weiter geht's". Gezählt wird jede abgeschlossene Aufgabe, auch Wiederholungen.
- **Weg zur Prüfung:** Eine Reihe von 68 Feldern. Jeder erledigte Tag zeigt seine Sterne. Verpasste Tage bleiben leer, ohne rote Markierung.
- **Themenübersicht:** Pro Thema ein Balken mit dem Anteil sicher gelöster Aufgaben (Fach 3 oder höher).

### Sterne

Pro Tag gibt es bis zu drei Sterne, nur für die Tageseinheit (nicht für "Weiter üben"):

| Stern | Bedingung |
|---|---|
| 1 | Tageseinheit abgeschlossen |
| 2 | mindestens 3 von 4 Aufgaben richtig oder teilweise richtig |
| 3 | eine Wiederholungsaufgabe richtig gelöst; an Tagen ohne fällige Wiederholung: alle 4 Aufgaben richtig |

### Abzeichen

| Gruppe | Abzeichen |
|---|---|
| Serie | 3, 5, 10, 20, 30 und 50 Tage in Folge |
| Ausdauer | 10, 25, 40 und 60 Übungstage insgesamt |
| Themen | ein Abzeichen pro Thema, sobald 80 % der Aufgaben im Fach 3 oder höher liegen (23 Themen) |
| Comeback | 5, 15 und 30 früher falsch gelöste Aufgaben später richtig gelöst |
| Perfekter Tag | erstmals drei Sterne, danach 5 und 15 Tage mit drei Sternen |

Ein neues Abzeichen erscheint einmal als kurze Einblendung nach der Tageseinheit und liegt danach in der Sammlung. Noch nicht erreichte Abzeichen sind dort grau sichtbar, mit der Bedingung als Text.

### Stufen

Die Summe der Sterne ergibt eine Stufe. Maximal sind 204 Sterne möglich (68 Tage mal 3).

| Stufe | Name | ab Sternen |
|---|---|---|
| 1 | Talstation | 0 |
| 2 | Waldweg | 15 |
| 3 | Alp | 40 |
| 4 | Grat | 75 |
| 5 | Gipfelsicht | 120 |
| 6 | Gipfel | 165 |

Der Startbildschirm zeigt die aktuelle Stufe und die Sterne bis zur nächsten.

### Belohnungen der Eltern

Im Prüfmodus können Eltern zu jedem Abzeichen einen freien Text hinterlegen, z.B. "5 Tage in Folge: Glace nach Wahl". Der Text erscheint in der Sammlung beim Abzeichen und in der Einblendung beim Erreichen. Ohne hinterlegten Text bleibt es beim Abzeichen.

### Ton der Rückmeldungen

- Sachlich und freundlich. Bei Fehlern zuerst der Lösungsweg, dann "Diese Aufgabe kommt in ein paar Tagen wieder."
- Keine Ranglisten, keine Töne, kein Verlust von Sternen oder Abzeichen.

## 10. Technik

| Bereich | Entscheid |
|---|---|
| Stack | Vite, TypeScript, React |
| Installation | PWA mit Manifest und Service Worker, offline nutzbar; `name` und `short_name` im Manifest: "Zapp" |
| Daten | Aufgaben als JSON im Bundle, Bilder als PNG |
| Speicherung | `localStorage`, dazu Export und Import als Datei |
| Tests | Vitest für Generatoren, Antwortprüfung und Aufgabenauswahl |
| Validierung | Skript prüft alle Aufgaben gegen das Schema und rechnet Mathe-Resultate nach |
| Hosting | GitHub Pages, Deployment über GitHub Actions bei Push auf `main` |

**iPad:** Layout für Hoch- und Querformat, Antippflächen mindestens 44 px, eigenes Zahlenfeld statt iOS-Tastatur für Zahlen (zwei Reihen, damit «Prüfen» auch neben Bild oder Tabelle sichtbar bleibt), iOS-Tastatur mit ausgeschalteter Autokorrektur für Text. Die Installation auf dem Home-Bildschirm ist Pflicht, weil Safari die Daten normaler Webseiten nach längerer Nichtnutzung löschen kann. Beim ersten Start erklärt ein Hinweis die Installation.

**GitHub Pages:** Vite braucht `base: "/<repo-name>/"`, Manifest und Service Worker müssen denselben Pfad als `scope` und `start_url` verwenden. Die Seite erhält `<meta name="robots" content="noindex">`.

**Sichtbarkeit und Urheberrecht:** Eine Seite auf GitHub Pages ist für alle erreichbar, die die Adresse kennen. Im Gratis-Abo von GitHub muss zudem das Repository öffentlich sein, ein privates Repository mit Pages setzt ein bezahltes Abo voraus. Die App enthält Prüfungsaufgaben und einzelne Sätze aus Lesetexten und ist für den privaten Gebrauch gedacht: Adresse nicht verlinken, Repository wenn möglich privat halten. Die PDFs im Ordner `quellen/` stehen in `.gitignore` und werden nie eingecheckt.

## 11. Umsetzung in Etappen

| Etappe | Inhalt | Ergebnis |
|---|---|---|
| 1 | Projektgerüst, Datenmodell, Antwortformate mit Tests | Formate laufen mit Beispieldaten |
| 2 | Extraktion Mathematik 2011 bis 2014 und Deutsch 2011 bis 2014, Validierung | Originalpool Teil 1 als JSON |
| 3 | Tageseinheit, Serie, Sterne und Serien-Abzeichen, Speicherung, PWA | App ist täglich nutzbar |
| 4 | Prüfmodus, Extraktion 2021 bis 2024 | Originalpool vollständig |
| 5 | Mathe-Generatoren, Deutsch-Zusatzpool | Pool reicht bis zur Prüfung |
| 6 | Themenübersicht, restliche Abzeichen, Stufen, Phasenlogik, Export und Import | V1 fertig |

Ziel: Etappe 3 innert weniger Tage, damit das Üben beginnen kann. Etappen 4 bis 6 laufen parallel zur Nutzung.

## 12. Abnahmekriterien

- Eine Tageseinheit lässt sich auf dem iPad ohne Tastaturwechsel und ohne Scrollen innerhalb einer Aufgabe durchspielen.
- Alle Originalaufgaben liefern mit den offiziellen Lösungen "richtig".
- Jede im Korrekturschema als "falsch" genannte Antwort wird als falsch erkannt.
- Die App funktioniert im Flugmodus.
- Nach Schliessen und Neustart sind Serie, Sterne, Abzeichen und Fortschritt erhalten.
- Ein Abzeichen wird genau einmal vergeben und beim Erhalt einmal angezeigt.
- Export, Löschen der Daten und Import stellen den Stand vollständig wieder her.

## 13. Getroffene Entscheide

| Frage | Entscheid |
|---|---|
| Rechnerische Geometrie | in V1 enthalten (Thema M12) |
| Tagesumfang Mathematik | eine Prüfungsaufgabe plus eine Kurzaufgabe |
| Jahrgänge 2021 bis 2024 | von Anfang an gemischt, nichts wird aufgespart |
| Hosting | GitHub Pages |
| Belohnungen | Sterne, Abzeichen und Stufen, dazu frei wählbare Belohnungen der Eltern |
