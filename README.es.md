<div align="center">

<img src="assets/vulcan-logo.png" alt="OpenVulcan" width="120" />

# VulcanSkills CodeKit

**Explora, busca y edita el código de tu proyecto con IA**

VulcanSkills · Rust FFI · ast-grep · ripgrep · Node.js

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Issues](https://img.shields.io/github/issues/OpenVulcan/vulcanskills-codekit)](https://github.com/OpenVulcan/vulcanskills-codekit/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

[English](README.en.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | **Español** | [Français](README.fr.md) | [Deutsch](README.de.md) | [Русский](README.ru.md) | [Português](README.pt-BR.md)

</div>

> En caso de discrepancia prevalece el [original en chino simplificado](README.zh-CN.md). Agradecemos las correcciones de traducción.

---

## Acerca de CodeKit

CodeKit es una habilidad nativa de VulcanSkills. Lee el árbol de trabajo, incluidos los cambios sin confirmar, sin crear un índice permanente. En DeepSeek Harness (DSH), OpenVulcan gestiona la instalación y el registro de herramientas. DSH controla los permisos de acceso a los archivos.

## Funciones principales

- **`repo_map` · `ast_tree` · `ast_detail`** — Consulta la estructura del repositorio y las estadísticas por lenguaje para localizar archivos y declaraciones.
- **`rg` · `markdown_menu`** — Busca con expresiones regulares, identifica la declaración que contiene cada coincidencia o consulta los títulos de un documento Markdown.
- **`node_source` · `patch`** — Lee el código de un nodo antes de sustituir una función o método completo. CodeKit rechaza referencias obsoletas y DSH comprueba los permisos de escritura.

## Primeros pasos

1. Activa VulcanSkills en OpenVulcan y abre **Ajustes → VulcanSkills → Habilidades oficiales**. Instala CodeKit cuando haya una versión compatible. Las versiones de prueba que incluyen el paquete permiten instalarlo sin conexión.
2. Escribe `/codekit` en la sesión. Las herramientas explícitas aparecen en la lista. Las acciones implícitas se consultan e invocan bajo demanda con `vulcan_skills_call`.

> Busca la función que carga la configuración. Muéstrame dónde se llama y su código sin modificar nada.

## Compatibilidad

Un solo paquete npm contiene binarios para cinco plataformas. Solo se extraen los de la plataforma actual. El requisito mínimo se refiere al **protocolo nativo**. Aunque coincidan las versiones del producto, el anfitrión debe admitir el manifiesto, el controlador y las capacidades necesarias.

- npm · `@openvulcan/vulcanskills-codekit`
- [VulcanSkills](vulcan-skill.json) · `>=0.1.0 <0.2.0` · `codekit-v1`
- [Windows x64 · macOS arm64 / x64 · Linux arm64 / x64](scripts/targets.json)

## Desarrollo

Ejecuta `npm test` para validar la configuración. Consulta la [guía de compilación](docs/build.md) y la [especificación del manifiesto](docs/manifest.md).

## Contribuciones

Al comunicar un problema, indica la plataforma, la versión del anfitrión y un ejemplo mínimo. Agradecemos las propuestas con pruebas.

[Issues](https://github.com/OpenVulcan/vulcanskills-codekit/issues) · [Pull Requests](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

## Agradecimientos y licencia

CodeKit utiliza ast-grep, ripgrep, tokei y Koffi. Consulta los [avisos de terceros](THIRD_PARTY_NOTICES.md) y la [licencia MIT](LICENSE).
