# Wetterübersicht

![Build](https://github.com/Koscha91/TypeScript-Vite_Weather/actions/workflows/build.yml/badge.svg)

**[Live-Demo ausprobieren](https://koscha91.github.io/TypeScript-Vite_Weather/)**

Wetter-App im Browser: Orte suchen, aktuelles Wetter als Karten anzeigen und per Drag-and-drop sortieren. Die Liste bleibt im Browser gespeichert.

![Screenshot der Anwendung](docs/screenshot.png)

## Funktionen

- Ort über eine Geocoding-API suchen und hinzufügen
- Karten mit Temperatur, Wettersymbol, Beschreibung und Datenstand
- Sortieren per Drag-and-drop (auf Touchgeräten nach kurzem Halten)
- Ort löschen (Papierkorb per Hover, auf Touchgeräten und per Tastatur immer erreichbar)
- Liste leeren mit Sicherheitsabfrage
- Duplikate werden verhindert, Fehlermeldungen direkt unter dem Suchfeld
- Speicherung von Orten und Reihenfolge im `localStorage`
- Responsives Layout mit 1, 2 oder 4 Karten pro Zeile

## Technik

- **TypeScript** (strict), **Vite**, **SCSS**
- **Bootstrap 5** und **Bootstrap Icons**, **SortableJS** – typsicher eingebunden über `@types/*`
- **Open-Meteo** Geocoding- und Forecast-API (kein API-Schlüssel nötig)
- **GitHub Actions** – Typprüfung und Build bei jedem Push und Pull Request, automatische Veröffentlichung auf GitHub Pages
- Getrennte Module für API-Zugriff (`weather.ts`), Speicherung (`location-storage.ts`) und Oberfläche (`main.ts`)

Eingesetzte Konzepte u. a.: Typisierung von API-Antworten mit Prüfung zur Laufzeit, `async`/`await` mit Fehlerbehandlung, Klassen für die Speicherung, `<template>`-Elemente.

## Starten

Voraussetzung: Node.js 24 (siehe `.nvmrc`)

```bash
npm install
npm run dev     # Entwicklungsserver
npm run build   # Typprüfung und Build
```

## Entstehung

Eigenes Projekt aus meiner Weiterbildung Frontend-Entwicklung (2026). Den Code habe ich selbst geschrieben. KI habe ich für Fragen, einzelne Styling-Anpassungen, die GitHub-Actions-Workflows und Code-Reviews genutzt.

Wetterdaten: [Open-Meteo](https://open-meteo.com/) (Modell ICON des Deutschen Wetterdienstes).
