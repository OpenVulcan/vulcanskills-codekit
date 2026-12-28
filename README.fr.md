<div align="center">

<img src="assets/vulcan-logo.png" alt="OpenVulcan" width="120" />

# VulcanSkills CodeKit

**Explorer, rechercher et modifier le code en cours de développement avec l’IA**

VulcanSkills · Rust FFI · ast-grep · ripgrep · Node.js

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Issues](https://img.shields.io/github/issues/OpenVulcan/vulcanskills-codekit)](https://github.com/OpenVulcan/vulcanskills-codekit/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

[English](README.en.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | **Français** | [Deutsch](README.de.md) | [Русский](README.ru.md) | [Português](README.pt-BR.md)

</div>

> En cas de divergence, la [version chinoise simplifiée](README.zh-CN.md) fait foi. Les corrections de traduction sont les bienvenues.

---

## Présentation

CodeKit est une compétence native de VulcanSkills. Elle lit directement l’arborescence de travail, y compris les changements non validés, sans index permanent. Dans DeepSeek Harness (DSH), OpenVulcan gère l’installation et l’enregistrement des outils. DSH contrôle les droits d’accès aux fichiers.

## Fonctionnalités

- **`repo_map` · `ast_tree` · `ast_detail`** — Parcourez les répertoires et les statistiques par langage pour repérer les fichiers et les déclarations utiles.
- **`rg` · `markdown_menu`** — Recherchez par expression régulière, retrouvez la déclaration contenant chaque occurrence ou consultez les titres des documents Markdown.
- **`node_source` · `patch`** — Lisez le code du nœud avant de remplacer une fonction ou une méthode entière. CodeKit refuse les références périmées et DSH vérifie les droits d’écriture.

## Prise en main

1. Activez VulcanSkills dans OpenVulcan puis ouvrez **Paramètres → VulcanSkills → Compétences officielles**. Installez CodeKit dès qu’une version compatible est disponible. Les versions de test qui incluent le paquet permettent une installation hors ligne.
2. Saisissez `/codekit` dans la session. Les outils explicites figurent dans la liste. Les actions implicites se découvrent et s’exécutent à la demande avec `vulcan_skills_call`.

> Trouve la fonction qui charge la configuration. Montre son code et les endroits où elle est appelée sans modifier de fichier.

## Compatibilité

Un seul paquet npm contient les binaires de six plateformes. Seuls ceux de la plateforme courante sont extraits. VulcanSkills doit satisfaire à la version minimale et continuer à prendre en charge le protocole, le pilote et les fonctions de cette compétence.

- npm · `vulcanskills-codekit` · `@openvulcan/vulcanskills-codekit`
- [VulcanSkills](vulcan-skill.json) · `>=0.1.0` · Protocole natif `>=1` (v1) · `codekit-v1`
- [Windows arm64 / x64 · macOS arm64 / x64 · Linux arm64 / x64](scripts/targets.json)

## Développement

Exécutez `npm test` pour vérifier la configuration. Consultez le [guide de compilation](docs/build.md) et la [spécification du manifeste](docs/manifest.md).

## Contribuer

Pour signaler un problème, précisez la plateforme, la version de l’hôte et un exemple minimal. Les contributions avec tests sont les bienvenues.

[Issues](https://github.com/OpenVulcan/vulcanskills-codekit/issues) · [Pull Requests](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

## Remerciements et licence

CodeKit utilise ast-grep, ripgrep, tokei et Koffi. Voir les [mentions des tiers](THIRD_PARTY_NOTICES.md) et la [licence MIT](LICENSE).
