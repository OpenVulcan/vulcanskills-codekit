<div align="center">

<img src="assets/vulcan-logo.png" alt="OpenVulcan" width="120" />

# VulcanSkills CodeKit

**讓 AI 在目前的工作區定位、搜尋與修改程式碼**

VulcanSkills · Rust FFI · ast-grep · ripgrep · Node.js

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Issues](https://img.shields.io/github/issues/OpenVulcan/vulcanskills-codekit)](https://github.com/OpenVulcan/vulcanskills-codekit/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

[English](README.en.md) | [简体中文](README.zh-CN.md) | **繁體中文** | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Русский](README.ru.md) | [Português](README.pt-BR.md)

</div>

> 本文以[簡體中文版](README.zh-CN.md)為準。歡迎提交翻譯修正。

---

## 專案介紹

CodeKit 是由 VulcanSkills 管理的原生技能。它直接讀取工作樹，能看見尚未提交的變更，無須預先建立整個專案的索引。在 DeepSeek Harness（DSH）中，OpenVulcan 負責安裝與工具註冊，檔案存取遵循 DSH 的權限設定。

## 主要功能

- **`repo_map` · `ast_tree` · `ast_detail`** — 查看目錄、程式語言和程式碼行數，逐步縮小範圍，找出檔案與宣告。
- **`rg` · `markdown_menu`** — 以正規表示式搜尋原始碼，查看符合位置所屬的宣告，或依標題瀏覽 Markdown 文件。
- **`node_source` · `patch`** — 讀取節點的原始碼後，整體替換函式或方法。檔案變更後舊節點會失效，寫入前由 DSH 檢查權限。

## 快速開始

1. 在 OpenVulcan 啟用 VulcanSkills，開啟 **設定 → VulcanSkills → 官方技能**。有相容版本時，選擇 CodeKit 並安裝。內含技能套件的測試版支援離線安裝。
2. 在對話中輸入 `/codekit` 查看說明。顯式工具會直接出現在工具清單中，隱式動作則由 AI 透過 `vulcan_skills_call` 按需查詢及呼叫。

> 找出讀取設定的函式，列出呼叫位置，再顯示原始碼。先不要修改。

## 相容性

一個 npm 套件包含六種平台的預先編譯資源，安裝時只解開目前平台的檔案。主程式須符合 VulcanSkills 最低版本要求，且仍支援本技能使用的通訊協定、驅動程式與功能。

- npm · `vulcanskills-codekit` · `@openvulcan/vulcanskills-codekit`
- [VulcanSkills](vulcan-skill.json) · `>=0.1.0` · 原生通訊協定 `>=1` (v1) · `codekit-v1`
- [Windows arm64 / x64 · macOS arm64 / x64 · Linux arm64 / x64](scripts/targets.json)

## 開發與建置

執行 `npm test` 檢查原始碼設定。封裝與升級規則請參閱[建置指南](docs/build.md)及[清單規格](docs/manifest.md)。

## 參與貢獻

回報問題時請提供平台、主程式版本和最小重現範例。歡迎提交附有測試的 Pull Request。

[Issues](https://github.com/OpenVulcan/vulcanskills-codekit/issues) · [Pull Requests](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

## 致謝與授權

感謝 ast-grep、ripgrep、tokei 和 Koffi。詳見[第三方聲明](THIRD_PARTY_NOTICES.md)與 [MIT 授權條款](LICENSE)。
