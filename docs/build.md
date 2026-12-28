# Building CodeKit

Use Node.js 24 or later, npm, stable Rust, a native C/C++ toolchain and tar. Run commands from the repository root. The [target matrix](../scripts/targets.json) pins each Rust target, runner and ripgrep archive digest. The [workflow](../.github/workflows/codekit.yml) is the reference for runner setup.

## Check sources

```sh
npm test
```

These checks use Node.js built-ins only. They do not load a library, compile Rust or create an archive.

## Build one target

Run the following on a matching native machine. This example uses Linux x64.

```sh
npm ci --ignore-scripts --include=optional
rustup target add x86_64-unknown-linux-gnu
cargo test --locked --release --manifest-path codekit-ffi/Cargo.toml --target x86_64-unknown-linux-gnu
cargo build --locked --release --manifest-path codekit-ffi/Cargo.toml --target x86_64-unknown-linux-gnu
npm run prepare:target -- linux-x64
```

The preparation script checks the pinned download and adds ripgrep, its licenses, the Rust library and the matching Koffi binding. The matrix pins one ripgrep version across all targets. When updating it, refresh each SHA-256 against the matching upstream archive. Windows builds use the system tar.exe to read ZIP files. It writes `native/<target>.tgz` with a single `payload/` root and a JSON sidecar. Each runner must use the same revision. Installation never downloads a compiler or runs npm lifecycle hooks.

## Combine and verify

Collect the six archive and sidecar pairs in `native/` on the packaging machine. Run `npm run pack:all`. Missing platforms, duplicate targets, inconsistent versions and checksum mismatches stop assembly. The output is a single npm tarball plus `dist/openvulcan.codekit.json`. Keep these two files together. For a local DSH test build, point `OV_SKILLS_DIR` at that directory before running the host's local packaging command.

On every target, copy that exact pair into `dist/` and run `node scripts/smoke.mjs` in the same checkout. The check loads the packaged binding and library, verifies PCRE2, then maps a temporary repository and reads a JavaScript declaration. Use only artifacts from the trusted build job. DSH registration, sandbox policy and approval flows need a separate host integration test.

## Release controls

Each build produces `vulcanskills-codekit` and the compatibility package `@openvulcan/vulcanskills-codekit` at one version. Both contain the same six native payloads. Each has its own SHA-512 pin, `openvulcan.codekit.json` or `openvulcan.codekit.compat.json`. Verify and publish each archive with its matching pin. Configure trusted publishing for both names.

Always run **CodeKit → Run workflow** from the control branch `main`. Choose `source=main` for its dispatch commit or enter an existing release tag such as `v0.1.0`. The workflow resolves it once. Every build and smoke test checks out that commit. A tag fixes a version and does not trigger an upload.

- **Publish off** (default) builds test artifacts on GitHub-hosted machines. Pull requests also use only GitHub-hosted machines.
- **Publish on** authorizes an npm and GitHub release of the version in the selected source. A tag must match that version. If a release tag already points to another commit, the job stops. Use the existing tag as the source or bump the version on main. Published versions cannot be overwritten.
- **Force GitHub-hosted macOS** skips the local Mac pools. This is also the recovery option if a Mac goes offline after dispatch.

Only manual publication from `main` can route the macOS FFI and verification jobs to the matching Mac pools. The repository variable `CODEKIT_MACOS_RUNNERS` lists enabled labels separated by commas (`codekit-vulcan-macos-arm64,codekit-vulcan-macos-x64`). An empty list uses hosted machines. With an optional repository-scoped `RUNNER_STATUS_TOKEN` (Administration read-only), the selector uses online labels instead and falls back to hosted runners on API errors. Without this secret, keep the enabled list in sync with the machines. Selection happens once per run.

Use dedicated runner directories with no default labels. Install [mac-release-guard.sh](../scripts/mac-release-guard.sh) outside the workspace on each Mac and set `ACTIONS_RUNNER_HOOK_JOB_STARTED` to its absolute path in the runner's `.env` before startup. This checks GitHub's event and manual publication input independently of the matrix. Keep the Mac isolated from external contributions. The npm job runs on GitHub-hosted Linux.

For the first release, npm requires the package to exist before it can accept a [trusted publisher](https://docs.npmjs.com/cli/v11/commands/npm-trust/). On a registry 404, the workflow builds and verifies all six platforms and skips automatic upload. Download that run's `codekit-npm` artifact, verify SHA-512 against `openvulcan.codekit.json` and publish the exact file with `npm publish ./<filename>.tgz --access public --ignore-scripts`. Attach it and the JSON pin to a GitHub release at the verified commit.

Before the next release, link this repository's `codekit.yml` workflow and GitHub `npm` environment to the package on npm. A change in the FFI requires a new package version to redistribute the binaries. A documentation or adapter release can keep the existing FFI version.
