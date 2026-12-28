<div align="center">

<img src="assets/vulcan-logo.png" alt="OpenVulcan" width="120" />

# VulcanSkills CodeKit

**AI와 함께 현재 작업 중인 코드를 탐색하고 검색하고 수정하세요**

VulcanSkills · Rust FFI · ast-grep · ripgrep · Node.js

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Issues](https://img.shields.io/github/issues/OpenVulcan/vulcanskills-codekit)](https://github.com/OpenVulcan/vulcanskills-codekit/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

[English](README.en.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | **한국어** | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Русский](README.ru.md) | [Português](README.pt-BR.md)

</div>

> 내용이 다를 경우 [중국어 간체 원문](README.zh-CN.md)을 우선합니다. 번역 수정도 환영합니다.

---

## 소개

CodeKit은 VulcanSkills에서 관리하는 네이티브 스킬입니다. 작업 트리를 직접 읽어 커밋하지 않은 변경 사항까지 반영하며 사전 색인이 필요 없습니다. DeepSeek Harness(DSH)에서는 OpenVulcan이 설치와 도구 등록을 관리하고 파일 작업에는 DSH 권한이 적용됩니다.

## 주요 기능

- **`repo_map` · `ast_tree` · `ast_detail`** — 디렉터리 구조와 언어별 코드 규모를 살펴보고 필요한 파일과 선언을 찾습니다.
- **`rg` · `markdown_menu`** — 정규식으로 코드를 검색해 일치하는 부분이 속한 선언을 찾거나 Markdown 제목을 확인합니다.
- **`node_source` · `patch`** — 노드의 소스를 읽고 함수나 메서드 전체를 교체합니다. 오래된 노드는 거부되며 쓰기 전에 DSH가 권한을 확인합니다.

## 시작하기

1. OpenVulcan에서 VulcanSkills를 활성화하고 **설정 → VulcanSkills → 공식 스킬**을 엽니다. 호환 버전이 있으면 CodeKit을 설치합니다. 스킬이 포함된 테스트 버전에서는 오프라인 설치도 가능합니다.
2. 세션에서 `/codekit`을 입력해 안내를 확인하세요. 명시적 도구는 목록에 표시되고 암시적 작업은 `vulcan_skills_call`로 필요할 때 조회하고 호출합니다.

> 설정을 읽는 함수를 찾아 호출 위치와 소스를 보여 줘. 아직 수정하지 마.

## 호환성

npm 패키지 하나에 여섯 플랫폼의 사전 빌드 파일을 포함하고 현재 플랫폼만 압축 해제합니다. VulcanSkills는 최소 버전 요건을 충족하고 이 스킬이 쓰는 프로토콜, 드라이버 및 필수 기능을 지원해야 합니다.

- npm · `vulcanskills-codekit` · `@openvulcan/vulcanskills-codekit`
- [VulcanSkills](vulcan-skill.json) · `>=0.1.0` · 네이티브 프로토콜 `>=1` (v1) · `codekit-v1`
- [Windows arm64 / x64 · macOS arm64 / x64 · Linux arm64 / x64](scripts/targets.json)

## 개발

`npm test`로 소스 설정을 검사합니다. [빌드 안내](docs/build.md)와 [매니페스트 규격](docs/manifest.md)을 참고하세요.

## 기여

오류를 보고할 때 플랫폼, 호스트 버전과 최소 재현 예시를 알려 주세요. 테스트를 포함한 풀 리퀘스트를 환영합니다.

[Issues](https://github.com/OpenVulcan/vulcanskills-codekit/issues) · [Pull Requests](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

## 감사의 말 및 라이선스

ast-grep, ripgrep, tokei, Koffi를 사용합니다. [제삼자 고지](THIRD_PARTY_NOTICES.md)와 [MIT 라이선스](LICENSE)를 참고하세요.
