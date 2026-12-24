# Karten: Grafikspeicher nur für sichtbare Karten (#889)

**Ausgangslage:** Im scrollenden Layout bleibt jeder besuchte Bereich eingehängt, samt eigenem WebGL-Renderer. Umfeldkarte, Kartenbereich und weitere Karten belegen dann gleichzeitig Grafikspeicher. Das ist eine plausible, aber nicht belegte Ursache für Speicherdruck auf iPhone und iPad.

**Lösung:** `src/mapGpuLifecycle.ts`, eingebunden an einer Stelle in `MidMapLibre`. Damit gilt sie für alle MapLibre-Karten.

- Eine Karte, die länger als 5 s mehr als 600 px außerhalb des Bildschirms liegt, gibt ihren Renderer frei, wenn eine andere Karte in Gebrauch ist.
- Sie startet neu, sobald sie auf 600 px herankommt. Selbst gewählter Kartenausschnitt bleibt erhalten; feste Ausschnitte werden neu eingepasst.
- Bereich, Zeitschritt, Modell, Daten und Bedienung bleiben eingehängt. Laufende Datenabrufe ändern sich nicht.
- Die einzige Karte wird nie freigegeben, ebenso keine Karte mit Tastaturfokus. Ohne `IntersectionObserver` bleibt alles wie bisher.
- Eine ruhende Karte meldet keinen Fehler.

**Unterschied zu #889:** #889 pausiert Umfeldkarte und Kartenbereich über eigene Schalter in App, Panels und Datenabrufen. Hier genügt der gemeinsame Kartenkern. Das Anhalten der Datenabrufe ist nicht enthalten.

**Nebenwirkung:** Ein geöffneter Punktwert auf der Karte ist nach dem Neustart geschlossen.
