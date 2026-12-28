<div align="center">

<img src="assets/vulcan-logo.png" alt="OpenVulcan" width="120" />

# VulcanSkills CodeKit

**Изучайте, ищите и редактируйте код в рабочем дереве с помощью ИИ**

VulcanSkills · Rust FFI · ast-grep · ripgrep · Node.js

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Issues](https://img.shields.io/github/issues/OpenVulcan/vulcanskills-codekit)](https://github.com/OpenVulcan/vulcanskills-codekit/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

[English](README.en.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Русский** | [Português](README.pt-BR.md)

</div>

> При расхождениях приоритет имеет [оригинал на упрощённом китайском](README.zh-CN.md). Исправления перевода приветствуются.

---

## О проекте

CodeKit — нативный навык для VulcanSkills. Он читает рабочее дерево с учётом незакоммиченных изменений без предварительной индексации. В DeepSeek Harness (DSH) установкой и регистрацией инструментов управляет OpenVulcan, а права доступа к файлам проверяет DSH.

## Возможности

- **`repo_map` · `ast_tree` · `ast_detail`** — Изучайте дерево каталогов и статистику по языкам, чтобы найти нужные файлы и объявления.
- **`rg` · `markdown_menu`** — Ищите по регулярным выражениям, переходите от совпадений к содержащим их объявлениям или просматривайте заголовки Markdown.
- **`node_source` · `patch`** — Читайте исходный код узла перед заменой целой функции или метода. CodeKit отклоняет устаревшие ссылки, а DSH проверяет права на запись.

## Начало работы

1. Включите VulcanSkills в OpenVulcan и откройте **Настройки → VulcanSkills → Официальные навыки**. Установите CodeKit, когда появится совместимая версия. В тестовых сборках со встроенным пакетом доступна установка без сети.
2. Введите `/codekit` в сеансе. Явные инструменты отображаются в списке, а неявные действия можно найти и вызвать по запросу через `vulcan_skills_call`.

> Найди функцию загрузки конфигурации. Покажи места вызова и исходный код, пока ничего не меняй.

## Совместимость

Один пакет npm содержит готовые файлы для шести платформ. Распаковываются только файлы для текущей системы. VulcanSkills должен соответствовать требованию к минимальной версии и по-прежнему поддерживать протокол, драйвер и функции этого навыка.

- npm · `vulcanskills-codekit` · `@openvulcan/vulcanskills-codekit`
- [VulcanSkills](vulcan-skill.json) · `>=0.1.0` · Нативный протокол `>=1` (v1) · `codekit-v1`
- [Windows arm64 / x64 · macOS arm64 / x64 · Linux arm64 / x64](scripts/targets.json)

## Разработка

Запустите `npm test` для проверки конфигурации. См. [инструкцию по сборке](docs/build.md) и [спецификацию манифеста](docs/manifest.md).

## Участие

При сообщении об ошибке укажите платформу, версию хоста и минимальный пример. Приветствуются изменения с тестами.

[Issues](https://github.com/OpenVulcan/vulcanskills-codekit/issues) · [Pull Requests](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

## Благодарности и лицензия

CodeKit использует ast-grep, ripgrep, tokei и Koffi. См. [уведомления сторонних разработчиков](THIRD_PARTY_NOTICES.md) и [лицензию MIT](LICENSE).
