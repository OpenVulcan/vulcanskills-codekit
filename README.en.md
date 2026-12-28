<div align="center">

<img src="assets/vulcan-logo.png" alt="OpenVulcan" width="120" />

# VulcanSkills CodeKit

**Navigate, search and edit a live codebase with AI**

VulcanSkills · Rust FFI · ast-grep · ripgrep · Node.js

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Issues](https://img.shields.io/github/issues/OpenVulcan/vulcanskills-codekit)](https://github.com/OpenVulcan/vulcanskills-codekit/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

**English** | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Русский](README.ru.md) | [Português](README.pt-BR.md)

</div>

> The [Simplified Chinese README](README.zh-CN.md) is authoritative. Translation fixes are welcome.

---

## About

CodeKit is a native skill for VulcanSkills. It reads the current working tree, including local changes, without building a persistent index. In DeepSeek Harness (DSH), OpenVulcan manages installation, tool visibility and file permissions.

## Highlights

- **`repo_map` · `ast_tree` · `ast_detail`** — Map the repository and narrow a large directory down to the files and declarations that matter.
- **`rg` · `markdown_menu`** — Search with a regular expression, follow matches to their enclosing declarations or browse Markdown headings.
- **`node_source` · `patch`** — Read the exact source of a node before replacing a function or method. CodeKit rejects stale references. DSH checks permissions before writing.

## Getting started

1. Enable VulcanSkills in OpenVulcan. Open **Settings → VulcanSkills → Official skills** and install CodeKit when a compatible release is available. An offline test build can supply the same package.
2. Type `/codekit` in a session. Explicit tools are visible directly. Implicit actions are available on demand through `vulcan_skills_call`.

> Find the function that loads configuration. Show its callers and source before editing anything.

## Compatibility

One npm archive includes five prebuilt targets. The host extracts only the current platform. The minimum applies to the **native protocol**. A matching product version alone does not establish support. The host also checks the manifest, driver and required capabilities.

- npm · `@openvulcan/vulcanskills-codekit`
- [VulcanSkills](vulcan-skill.json) · `>=0.1.0 <0.2.0` · `codekit-v1`
- [Windows x64 · macOS arm64 / x64 · Linux arm64 / x64](scripts/targets.json)

## Development

Run `npm test` for source checks. See the [build guide](docs/build.md) and [manifest contract](docs/manifest.md) for packaging and upgrades.

## Contributing

Report issues with the platform, host version and a minimal example. Pull requests with tests are welcome.

[Issues](https://github.com/OpenVulcan/vulcanskills-codekit/issues) · [Pull Requests](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

## Acknowledgments and license

Built with ast-grep, ripgrep, tokei and Koffi. See [third-party notices](THIRD_PARTY_NOTICES.md) and the [MIT license](LICENSE).
