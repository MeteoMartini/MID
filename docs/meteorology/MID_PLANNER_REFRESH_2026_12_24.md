# Aktualisierung geplanter Events und Reisen (24.12.2026, #1045)

**Meldung:** Geplante Events und Reisen scheinen weder regelmäßig noch auf Anforderung aktualisiert zu werden.

**Nachstellung:** App v0.9.85.674 in Chromium (390 px) mit simulierten Wetterdaten und simulierter Uhr, MID-Datendienst nicht erreichbar (ungünstiger Fall), zwei Events mit drei Tage altem Stand, eine Reise in drei Tagen.

| Fall | vorher | nachher |
|---|---|---|
| Events nach App-Start | nach 30–60 s das erste, nach 60–90 s das zweite | bis 30 s das erste, bis 60 s das zweite |
| Eventplaner geöffnet, 30 s | keine Aktualisierung | beide aktualisiert |
| Reise, App 7 h offen | nie | aktualisiert |
| Reise, Knopf | neuer Zeitstempel, alte Werte | neue Werte |

**Ursachen**
1. Reisen: keine Aktualisierungsfunktion. „Festgepinnt aktualisieren“ speicherte die alte Auswertung mit neuem Zeitpunkt.
2. Events: Automatik erst nach 45 s Ruhe, bei Rückkehr zur App zusätzlich 30 s. Öffnen des Planers löste nichts aus. Ohne gewählten Ort lief sie nie.
3. Events: Die Vorhersage stand hinter rund 25 optionalen Abrufen und lief in ihr Zeitlimit, wenn der Datendienst fehlte.
4. Auf dem Handy waren die Aktualisieren-Knöpfe unbeschriftet; die Übersicht nannte keinen Stand; der Hilfetext versprach 30 min.

**Lastgrenzen:** Stundenfrist je Event, vier Events je Lauf und serielle Abarbeitung bleiben. Statt fester Wartezeit zählt die freie Abrufschlange. Reisen folgen dem Takt ihrer Quellen.

**Grenzen:** Keine Änderung der Prognose oder Bewertung; keine Aussage zur Prognosegüte. Nicht geprüft: iPhone, Android, echte Netzlast, Geräteabgleich.
