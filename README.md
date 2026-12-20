# Caesar-Chiffre – interaktive Schulprojekt-Webseite

Eine moderne, vollständig im Browser laufende Lernwebseite zur Caesar-Chiffre. Gebaut mit **HTML, CSS und JavaScript** – ohne Framework, Build-Schritt oder Server.

## Starten

Am einfachsten `index.html` direkt im Browser öffnen (Doppelklick). Alternativ über einen lokalen Server:

```bash
cd caesar-chiffre
python3 -m http.server 8000
# http://localhost:8000
```

## Aufbau der Seite

1. **Werkzeug** – Live ver- und entschlüsseln mit Schlüssel 1–25, Buchstaben-Zuordnung und Beispielen.
2. **Prinzip** – Funktionsweise der Verschiebung und der Gedanke des Buchstabenkreises.
3. **Mathematik** – Schreibweise mit Modulo (`E(x) = (x + k) mod 26`), Erklärung von A = 0 bis Z = 25 und ein durchgerechnetes Beispiel (`HALLO → KDOOR`).
4. **Bewertung** – Stärken und Schwächen der Chiffre sowie eine Vergleichstabelle mit Vigenère und AES-256.
5. **Knacken** – Brute-Force-Codeknacker mit allen 25 Schlüsseln und ein Abschnitt zur Häufigkeitsanalyse inklusive Balkendiagramm zur deutschen Buchstabenhäufigkeit.
6. **Geschichte** – Sueton-Zitat, Hintergründe und eine Zeitleiste von Caesar bis AES.
7. **Glossar** – zehn zentrale Begriffe der Kryptografie, kurz erklärt. Gepunktet unterstrichene Begriffe im Text öffnen die passende Definition als Pop-up.
8. **Schulprojekt** – Erklärung der Umsetzung, Lernziele und Quellen zum Weiterlesen.

## Funktionen

- **Live ver- und entschlüsseln:** Jede Eingabe wird sofort umgerechnet.
- **Schlüssel 1–25:** Slider, Plus/Minus-Stepper, Schnellauswahl (Caesar 3, 7, ROT13) und Tastaturbedienung.
- **Kopieren, Tauschen, Leeren:** Ergebnis in die Zwischenablage kopieren, Ein- und Ausgabe tauschen oder die Eingabe leeren.
- **Beispiele:** Lateinischer Klassiker, deutscher Beispielsatz und ein Beispiel-Geheimtext.
- **Buchstaben-Zuordnung:** Zeigt für alle 26 Buchstaben, wie verschoben wird – passend zum aktuellen Modus.
- **Codeknacker:** Probiert alle 25 Schlüssel gleichzeitig aus. Ein Klick auf eine Zeile übernimmt den Schlüssel und entschlüsselt den Text.
- **Lerninhalte:** Erklärtexte, Formeln, Tabellen, Zeitleiste, Häufigkeitsdiagramm, Glossar und Quellen – passend für ein Schulprojekt.
- **Responsive Design:** Eigene mobile Navigation, gestapelte Bedienelemente, horizontal scrollbare Vergleichstabelle und angepasste Schriftgrößen.
- **Barrierefreiheit:** Skip-Link, Fokus-Stile, beschriftete Bedienelemente, `aria-pressed`, `aria-current`, Statusmeldungen für Screenreader und Unterstützung für `prefers-reduced-motion`.

## Hinweise

- Verschlüsselt wird das lateinische Alphabet **A–Z**. Umlaute, ß, Ziffern, Leerzeichen und Sonderzeichen bleiben unverändert.
- Die Seite ist ein Lernprojekt. Die Caesar-Chiffre bietet nur 25 Schlüssel und ist für echte Geheimnisse nicht sicher.
- Die Schriften werden über Google Fonts geladen. Ohne Internet greifen lokale Fallback-Schriften.
- Alle Berechnungen finden lokal im Browser statt; es werden keine Texte übertragen oder gespeichert.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html` | Semantische Struktur und alle Lerninhalte |
| `styles.css` | Design, Layout, Animationen und responsive Regeln |
| `script.js` | Verschlüsselungslogik, Interaktionen, Navigation und Codeknacker |
| `glossary.js` | Glossarbegriffe im Text erkennen und Definitionen anzeigen |
