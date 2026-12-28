<div align="center">

<img src="assets/vulcan-logo.png" alt="OpenVulcan" width="120" />

# VulcanSkills CodeKit

**让 AI 在当前工作区中定位、搜索和修改代码**

VulcanSkills · Rust FFI · ast-grep · ripgrep · Node.js

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Issues](https://img.shields.io/github/issues/OpenVulcan/vulcanskills-codekit)](https://github.com/OpenVulcan/vulcanskills-codekit/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

[English](README.en.md) | **简体中文** | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Русский](README.ru.md) | [Português](README.pt-BR.md)

</div>

> 简体中文是本文档的基准版本。欢迎提交 Pull Request 改进翻译。

---

## 项目介绍

CodeKit 是由 VulcanSkills 管理的原生技能。它直接读取工作树，能看到尚未提交的改动，无需预先建立整库索引。在 DeepSeek Harness（DSH）中，OpenVulcan 负责安装和工具注册，文件读写沿用 DSH 的权限规则。

## 主要功能

- **`repo_map` · `ast_tree` · `ast_detail`** — 查看仓库的目录、语言与代码量，逐步缩小范围，定位到文件和声明。
- **`rg` · `markdown_menu`** — 用正则搜索源码，查看命中位置所属的声明，或按标题浏览 Markdown 文档。
- **`node_source` · `patch`** — 读取节点的准确源码，再整体替换函数或方法。文件变化后旧节点会失效，写入前由 DSH 检查权限。

## 快速开始

1. 在 OpenVulcan 中启用 VulcanSkills，打开 **设置 → VulcanSkills → 官方技能**。有兼容版本时，选择 CodeKit 并安装。内嵌技能包的测试版支持离线安装。
2. 在会话中输入 `/codekit` 查看指引。显式工具直接出现在工具列表中，隐式动作由 AI 通过 `vulcan_skills_call` 按需查询和调用。

> 找到读取配置的函数，列出调用位置，再给我看函数源码。先不要修改。

## 兼容性

一个 npm 包包含六个平台的预编译资源，安装时只展开当前平台。宿主必须满足 VulcanSkills 最低版本要求，并保留对本技能所用协议、驱动和能力的支持。

- npm · `vulcanskills-codekit` · `@openvulcan/vulcanskills-codekit`
- [VulcanSkills](vulcan-skill.json) · `>=0.1.0` · 原生协议 `>=1` (v1) · `codekit-v1`
- [Windows arm64 / x64 · macOS arm64 / x64 · Linux arm64 / x64](scripts/targets.json)

## 开发与构建

执行 `npm test` 检查源码配置。打包和升级规则见[构建指南](docs/build.md)与[清单契约](docs/manifest.md)。

## 参与贡献

反馈问题时请提供平台、宿主版本和最小复现示例。欢迎提交带测试的 Pull Request。

[Issues](https://github.com/OpenVulcan/vulcanskills-codekit/issues) · [Pull Requests](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

## 致谢与许可

感谢 ast-grep、ripgrep、tokei 和 Koffi。详见[第三方声明](THIRD_PARTY_NOTICES.md)和 [MIT 许可证](LICENSE)。
