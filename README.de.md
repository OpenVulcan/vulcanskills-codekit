<div align="center">

<img src="assets/vulcan-logo.png" alt="OpenVulcan" width="120" />

# VulcanSkills CodeKit

**Mit KI im aktuellen Quellcode navigieren, suchen und Änderungen vornehmen**

VulcanSkills · Rust FFI · ast-grep · ripgrep · Node.js

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Issues](https://img.shields.io/github/issues/OpenVulcan/vulcanskills-codekit)](https://github.com/OpenVulcan/vulcanskills-codekit/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

[English](README.en.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | **Deutsch** | [Русский](README.ru.md) | [Português](README.pt-BR.md)

</div>

> Im Zweifel gilt das [Original in vereinfachtem Chinesisch](README.zh-CN.md). Übersetzungskorrekturen sind willkommen.

---

## Über CodeKit

CodeKit ist ein nativer Skill für VulcanSkills. Er liest den Arbeitsbaum einschließlich lokaler Änderungen direkt und benötigt keinen dauerhaften Index. In DeepSeek Harness (DSH) verwaltet OpenVulcan die Installation und die Werkzeugregistrierung. DSH prüft die Dateiberechtigungen.

## Funktionen

- **`repo_map` · `ast_tree` · `ast_detail`** — Grenze die Suche anhand der Verzeichnisstruktur und der Sprachstatistik auf relevante Dateien und Deklarationen ein.
- **`rg` · `markdown_menu`** — Suche mit regulären Ausdrücken, springe zur umgebenden Deklaration oder durchsuche die Überschriften eines Markdown-Dokuments.
- **`node_source` · `patch`** — Lies den Quelltext eines Knotens, bevor du eine Funktion oder Methode vollständig ersetzt. CodeKit weist veraltete Verweise zurück und DSH prüft die Schreibrechte.

## Erste Schritte

1. Aktiviere VulcanSkills in OpenVulcan und öffne **Einstellungen → VulcanSkills → Offizielle Skills**. Installiere CodeKit, sobald eine kompatible Version verfügbar ist. Testversionen mit eingebettetem Paket ermöglichen die Offlineinstallation.
2. Gib in der Sitzung `/codekit` ein. Explizite Werkzeuge erscheinen in der Werkzeugliste. Implizite Aktionen lassen sich bei Bedarf mit `vulcan_skills_call` abfragen und ausführen.

> Finde die Funktion, die die Konfiguration lädt. Zeige mir die Aufrufstellen und den Quelltext, ohne Dateien zu ändern.

## Kompatibilität

Ein npm-Paket enthält Binärdateien für sechs Plattformen. Nur die Dateien der aktuellen Plattform werden entpackt. VulcanSkills muss die Mindestversion erfüllen und das Protokoll, den Treiber und die benötigten Funktionen dieses Skills weiterhin unterstützen.

- npm · `vulcanskills-codekit` · `@openvulcan/vulcanskills-codekit`
- [VulcanSkills](vulcan-skill.json) · `>=0.1.0` · Natives Protokoll `>=1` (v1) · `codekit-v1`
- [Windows arm64 / x64 · macOS arm64 / x64 · Linux arm64 / x64](scripts/targets.json)

## Entwicklung

Prüfe die Konfiguration mit `npm test`. Weitere Hinweise stehen in der [Build-Anleitung](docs/build.md) und der [Manifestspezifikation](docs/manifest.md).

## Mitwirken

Gib bei Fehlerberichten die Plattform, die Hostversion und ein minimales Beispiel an. Pull Requests mit Tests sind willkommen.

[Issues](https://github.com/OpenVulcan/vulcanskills-codekit/issues) · [Pull Requests](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

## Danksagung und Lizenz

CodeKit verwendet ast-grep, ripgrep, tokei und Koffi. Siehe [Hinweise zu Drittanbietern](THIRD_PARTY_NOTICES.md) und [MIT-Lizenz](LICENSE).
