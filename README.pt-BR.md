<div align="center">

<img src="assets/vulcan-logo.png" alt="OpenVulcan" width="120" />

# VulcanSkills CodeKit

**Explore, pesquise e edite o código em que você está trabalhando com a ajuda da IA**

VulcanSkills · Rust FFI · ast-grep · ripgrep · Node.js

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Issues](https://img.shields.io/github/issues/OpenVulcan/vulcanskills-codekit)](https://github.com/OpenVulcan/vulcanskills-codekit/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

[English](README.en.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Русский](README.ru.md) | **Português**

</div>

> Em caso de divergência, prevalece o [original em chinês simplificado](README.zh-CN.md). Correções de tradução são bem-vindas.

---

## Sobre o CodeKit

O CodeKit é uma habilidade nativa do VulcanSkills. Ele lê a árvore de trabalho, inclusive alterações ainda sem commit, sem criar um índice permanente. No DeepSeek Harness (DSH), o OpenVulcan gerencia a instalação e o registro das ferramentas. O DSH controla as permissões de acesso aos arquivos.

## Recursos

- **`repo_map` · `ast_tree` · `ast_detail`** — Veja a estrutura de diretórios e as estatísticas por linguagem para localizar arquivos e declarações.
- **`rg` · `markdown_menu`** — Pesquise com expressões regulares, identifique a declaração que contém cada ocorrência ou consulte os títulos de documentos Markdown.
- **`node_source` · `patch`** — Leia o código do nó antes de substituir uma função ou um método inteiro. O CodeKit rejeita referências desatualizadas e o DSH verifica as permissões de escrita.

## Primeiros passos

1. Ative o VulcanSkills no OpenVulcan e abra **Configurações → VulcanSkills → Habilidades oficiais**. Instale o CodeKit quando houver uma versão compatível. Versões de teste que incluem o pacote permitem a instalação offline.
2. Digite `/codekit` na sessão. Ferramentas explícitas aparecem na lista. Ações implícitas podem ser consultadas e executadas sob demanda com `vulcan_skills_call`.

> Encontre a função que carrega a configuração. Mostre onde ela é chamada e o código-fonte sem alterar nenhum arquivo.

## Compatibilidade

Um único pacote npm contém binários para seis plataformas. Apenas os arquivos da plataforma atual são extraídos. O VulcanSkills precisa atender à versão mínima e continuar oferecendo suporte ao protocolo, ao driver e aos recursos desta habilidade.

- npm · `vulcanskills-codekit` · `@openvulcan/vulcanskills-codekit`
- [VulcanSkills](vulcan-skill.json) · `>=0.1.0` · Protocolo nativo `>=1` (v1) · `codekit-v1`
- [Windows arm64 / x64 · macOS arm64 / x64 · Linux arm64 / x64](scripts/targets.json)

## Desenvolvimento

Execute `npm test` para verificar a configuração. Veja o [guia de compilação](docs/build.md) e a [especificação do manifesto](docs/manifest.md).

## Como contribuir

Ao relatar um problema, informe a plataforma, a versão do host e um exemplo mínimo. Pull requests com testes são bem-vindos.

[Issues](https://github.com/OpenVulcan/vulcanskills-codekit/issues) · [Pull Requests](https://github.com/OpenVulcan/vulcanskills-codekit/pulls)

## Agradecimentos e licença

O CodeKit usa ast-grep, ripgrep, tokei e Koffi. Consulte os [avisos de terceiros](THIRD_PARTY_NOTICES.md) e a [licença MIT](LICENSE).
