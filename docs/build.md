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

Pull requests and manual runs only produce test artifacts. Release tags use `v<package version>`. The repository root is private to prevent accidentally publishing a source-only package.

For the first release, npm requires the package to exist before it can accept a [trusted publisher](https://docs.npmjs.com/cli/v11/commands/npm-trust/). When the registry returns 404 for the package, the tag workflow builds and verifies all six platforms and skips automated publication. Download the successful tag run's `codekit-npm` artifact into an empty directory. Check the archive against the SHA-512 integrity in `openvulcan.codekit.json`, publish that exact tarball with `npm publish ./<filename>.tgz --access public --ignore-scripts`, and verify the registry integrity. Attach that archive and the JSON file to the same tag's GitHub release.

Before the next release, link this repository's `codekit.yml` workflow and GitHub `npm` environment to the package on npm. Subsequent matching tag pushes publish the verified tarball after all six smoke checks and attach it and the offline pin to the GitHub release. A change in the FFI requires a new package version to redistribute the binaries. A documentation or adapter release can keep the existing FFI version.
