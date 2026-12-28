<div align="center">

<img src="assets/vulcan-logo.png" alt="OpenVulcan" width="120" />

# VulcanSkills CodeKit

**AI と一緒に作業中のコードをたどり、検索し、編集する**

VulcanSkills · Rust FFI · ast-grep · ripgrep · Node.js

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Issues](https://img.shields.io/github/issues/OpenVulcan/vulcanskills-codekit)](https://github.com/OpenVulcan/vulcanskills-codekit/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

[English](README.en.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | **日本語** | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Русский](README.ru.md) | [Português](README.pt-BR.md)

</div>

> 内容に相違がある場合は[簡体字中国語版](README.zh-CN.md)が優先されます。翻訳の修正も歓迎します。

---

## 概要

CodeKit は VulcanSkills のネイティブスキルです。作業ツリーを直接読むため、未コミットの変更も反映され、事前の索引作成は不要です。DeepSeek Harness（DSH）では OpenVulcan がインストールとツール登録を担当し、ファイル操作には DSH の権限設定が適用されます。

## 主な機能

- **`repo_map` · `ast_tree` · `ast_detail`** — ディレクトリ構成や言語ごとの行数を確認し、目的のファイルと宣言を絞り込みます。
- **`rg` · `markdown_menu`** — 正規表現で検索し、一致箇所を含む宣言を特定できます。Markdown の見出しも一覧できます。
- **`node_source` · `patch`** — ノードのソースを確認してから関数やメソッド全体を置き換えます。古いノードは拒否され、書き込み前に DSH が権限を確認します。

## 使い始める

1. OpenVulcan で VulcanSkills を有効にし、**設定 → VulcanSkills → 公式スキル** を開きます。互換バージョンがあれば CodeKit を選んでインストールします。スキル同梱のテスト版ではオフラインでも利用できます。
2. セッションで `/codekit` と入力するとガイドが開きます。明示ツールは一覧に表示され、暗黙のアクションは `vulcan_skills_call` で必要なときに検索して呼び出せます。

> 設定を読み込む関数を探し、呼び出し元とソースを表示してください。まだ編集しないでください。

## 互換性

ひとつの npm パッケージに 6 環境分のビルド済みファイルを収録し、使用中の環境の分だけを展開します。VulcanSkills は最低バージョンを満たし、このスキルのプロトコル、ドライバー、必要な機能を引き続きサポートしている必要があります。

- npm · `vulcanskills-codekit` · `@openvulcan/vulcanskills-codekit`
- [VulcanSkills](vulcan-skill.json) · `>=0.1.0` · ネイティブプロトコル `>=1` (v1) · `codekit-v1`
- [Windows arm64 / x64 · macOS arm64 / x64 · Linux arm64 / x64](scripts/targets.json)

## 開発

`npm test` で設定を検証します。[ビルド手順](docs/build.md)と[マニフェスト仕様](docs/manifest.md)もご覧ください。

## 貢献

不具合の報告には環境、ホストのバージョン、最小の再現例を添えてください。テスト付きのプルリクエストを歓迎します。

[Issues](https://github.com/OpenVulcan/vulcanskills-codekit/issues) · [Pull Requests](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

## 謝辞とライセンス

ast-grep、ripgrep、tokei、Koffi を利用しています。[第三者の権利表記](THIRD_PARTY_NOTICES.md)と [MIT ライセンス](LICENSE)をご覧ください。
