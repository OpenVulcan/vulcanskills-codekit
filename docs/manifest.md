# Native skill contract

[The skill manifest](../vulcan-skill.json) defines the public tools, their JSON Schemas, registration defaults and runtime requirements. The host owns the official catalog, allowed package identities, drivers, tools' permission checks and user preferences. Package metadata cannot grant host privileges.

## Compatibility in both directions

| Field | Authority | Rule |
| --- | --- | --- |
| `id`, `name`, `version` | Skill and npm package | The release version must match the package. Keep the ID stable across updates. |
| `format`, `manifestVersion` | Skill and installed reader | Require an exact reader for the declared schema. Unknown fields are rejected. |
| `protocol` | Skill | A bounded interval such as `>=0.1.0 <0.2.0`. The lower bound is inclusive. Multiple supported intervals may be joined by ` \|\| `. |
| Implemented protocols | Host | Choose the highest explicitly implemented version inside the range. Reject an empty intersection, including when a newer host drops the last compatible version. |
| `driver`, `requires` | Host and skill | The catalog must authorize the driver. The driver must implement every required capability. |
| `platforms` | Skill and catalog | The current OS and architecture must be approved and present in the resource index. |
| `ffiVersion` | [Cargo package](../codekit-ffi/Cargo.toml) | Every bundled platform must agree. The library reports its version and its individual capability protocols when loaded. |

The initial native protocol minimum is **0.1.0**. A host with only 0.0.9 is too old. A host with only 0.2.0 is outside the upper bound. A host with both 0.1.0 and 0.2.0 can select 0.1.0. The VulcanSkills product version alone is insufficient. Older Node.js and Python runners lack the native driver. The Rust ABI capability revisions are independent of these protocol versions.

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
