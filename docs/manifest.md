# Native skill contract

[The skill manifest](../vulcan-skill.json) defines the public tools, their JSON Schemas, registration defaults and runtime requirements. The host owns the official catalog, allowed package identities, drivers, tools' permission checks and user preferences. Package metadata cannot grant host privileges.

## Compatibility in both directions

| Field | Authority | Rule |
| --- | --- | --- |
| `id`, `name`, `version` | Skill and npm package | The release version must match the package. Keep the ID stable across updates. |
| `format`, `manifestVersion` | Skill and installed reader | Require an exact reader for the declared schema. Unknown fields are rejected. |
| `engines.vulcanSkills` | Skill | Inclusive minimum VulcanSkills version in the form `>=X.Y.Z`. No implicit upper bound. |
| `protocol` | Skill | Positive integer identifying the wire protocol this package actually speaks. The current protocol is **1**. |
| Supported protocols | Host | The host must implement this specific revision. A newer protocol may coexist with older ones or drop them. |
| `driver`, `requires` | Host and skill | The catalog must authorize the driver. The driver must implement every required capability. |
| `platforms` | Skill and catalog | The current OS and architecture must be approved and present in the resource index. |
| `ffiVersion` | [Cargo package](../codekit-ffi/Cargo.toml) | Every bundled platform must agree. The library reports its version and its individual capability protocols when loaded. |

CodeKit requires VulcanSkills `>=0.1.0` and uses native protocol 1. A host at 0.2.0 that implements protocols 1 and 2 can still run it. A host that only implements protocol 2 cannot. A future protocol 2 skill declares its own minimum VulcanSkills version, independently of the protocol number. A compatible product version alone does not supply missing drivers or capabilities. The manifest reader and Rust ABI revisions are separate contracts.

## Registration and invocation

- The host reserves `registration.name` and `registration.prefix` for the official skill. The guide is [SKILL.md](../SKILL.md). The slash command is `/codekit`.
- Each tool inherits `registration.invocation` unless its own `invocation` overrides it. Explicit tools expose their input schema directly. Implicit actions require the guide and use `vulcan_skills_call`.
- `guideMode` may be `auto`, `always` or `manual`. Under `auto`, a guide with only explicit tools remains user-invocable. Implicit actions always make the guide discoverable. A user's preference resumes when the last implicit action becomes explicit.
- The driver passes a single JSON request with `action` and `args` to the worker. Search uses a separate host-confined ripgrep process. Patch preparation produces a proposed edit. DSH checks reads, approvals and writes, then the worker verifies the result.

Example of an implicit request after switching `repo_map` to implicit mode

```json
{"operation":"call","skill":"codekit","action":"repo_map","arguments":{"max_depth":2}}
```

## Install and upgrade

The build derives the npm `vulcanSkills` header and the offline pin from the same fields. The host checks this header before downloading, pins the release with SHA-512 and checks it again against the inner manifest before activation. The outer archive contains `native/index.json` and one SHA-256-verified archive per target. Only the active target is expanded.

A failed check leaves the active generation unchanged. An explicit upgrade retains the enabled state and compatible per-tool and guide preferences. The DSH adapter can reopen its existing platform-specific `openvulcan.native/1` installations. New installations use the universal package only.
