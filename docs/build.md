# Building and releasing CodeKit

Maintainers assemble both npm packages, publish them, tag the commit and create the GitHub release locally. [CodeKit FFI](../.github/workflows/codekit.yml) only builds and checks native resources. It has read-only repository access. A push, tag or npm version change never starts a native build. Pull requests run source tests only.

Use Node.js 24 or later, npm and tar in the repository root. Pulling a new build also requires the GitHub CLI.

## Reuse the current FFI

For changes to the skill, JavaScript, rules or documentation, keep [native.lock.json](../native.lock.json) unchanged. It pins the FFI version, the native build inputs and the SHA-256 of each of the six target archives. The npm version is independent.

If the cache in `native/` is missing or stale, restore it from the published package. Skip this step when the cache already matches.

```sh
npm run ffi:restore
# Alternatively, restore from a local package containing the pinned resources.
npm run ffi:restore -- /path/to/vulcanskills-codekit-X.Y.Z.tgz
```

Restoration checks all six archives against the committed lock before changing the cache. It never updates the lock. If a new FFI has been built but has not shipped on npm yet, pull the matching Actions run instead.

## Build only when native resources change

1. Commit and push the native changes to `main`. For Rust releases, update the FFI crate version and Cargo lock together. The [matrix](../scripts/targets.json) pins the ripgrep downloads. Changes to these archives, platform targets, the Koffi bindings or the native preparation script also affect the payload.
2. Manually run **CodeKit FFI** on `main`. The selector compares the native inputs with the committed lock. Matching inputs skip the Rust, license and platform jobs. Changed inputs run the license check and six native builds. Each platform runs Rust tests and checks its library, ripgrep PCRE2 and AST operations before uploading its own `ffi-<target>` artifact.
3. After a successful run, retrieve the six artifacts locally with the numeric run ID. Use the same native inputs as the build. Review and commit the updated lock alongside the release preparation.

```sh
gh workflow run codekit.yml --ref main
gh run list --workflow codekit.yml --event workflow_dispatch
# Replace RUN_ID with the completed build's numeric ID.
npm run ffi:pull -- RUN_ID
git diff -- native.lock.json
```

The pull validates the workflow, branch, commit, inputs, FFI version, target set and archive hashes. An incomplete or mixed set cannot replace the cache. Keep binaries out of Git. Retain the local archives until the npm and offline packages are available.

### macOS runners

Hosted runners are the default. To opt in to dedicated Macs, install the current [start hook](../scripts/mac-release-guard.sh) outside the checkout on each isolated runner. Set `ACTIONS_RUNNER_HOOK_JOB_STARTED` to that absolute path before starting the runner. Replace any older hook before selecting `local_macos`. Use dedicated directories without default labels.

With `local_macos` selected, `CODEKIT_MACOS_RUNNERS` can list `codekit-vulcan-macos-arm64,codekit-vulcan-macos-x64`. If configured, the read-only `RUNNER_STATUS_TOKEN` supplies online labels instead. Missing labels or a failed status query select hosted runners.

### Check one platform locally

For troubleshooting, use stable Rust, a native C/C++ toolchain and the matching platform. This Linux x64 example builds one archive and a sidecar in `native/`. A single local build cannot update the release lock.

```sh
npm ci --ignore-scripts --include=optional
rustup target add x86_64-unknown-linux-gnu
cargo test --locked --release --manifest-path codekit-ffi/Cargo.toml --target x86_64-unknown-linux-gnu
cargo build --locked --release --manifest-path codekit-ffi/Cargo.toml --target x86_64-unknown-linux-gnu
npm run prepare:target -- linux-x64
node scripts/smoke.mjs linux-x64 --native
```

## Assemble and publish locally

Update the skill version in `package.json`, `package-lock.json` and `vulcan-skill.json` together. Check the intended release commit, then run the following on the maintainer machine.

```sh
npm test
npm run pack:all
node scripts/smoke.mjs
```

Assembly verifies the staged native files against the lock. Smoke tests verify both SHA-512 pins, metadata and the packaged native runtime on the current platform. The primary package uses `dist/openvulcan.codekit.json` and the compatibility package uses `dist/openvulcan.codekit.compat.json`. For a local DSH test, point `OV_SKILLS_DIR` to the directory holding the archives and pins.

Only for an approved release, replace `X.Y.Z` below with the verified version. Push the release commit and matching tag, publish the two exact files and verify the registry integrity values against the pins. Attach only these four files to the release.

```sh
git push origin main
git tag vX.Y.Z
git push origin vX.Y.Z
npm publish ./dist/vulcanskills-codekit-X.Y.Z.tgz --access public --ignore-scripts
npm publish ./dist/openvulcan-vulcanskills-codekit-X.Y.Z.tgz --access public --ignore-scripts
npm view vulcanskills-codekit@X.Y.Z dist.integrity
npm view @openvulcan/vulcanskills-codekit@X.Y.Z dist.integrity
gh release create vX.Y.Z --verify-tag --generate-notes dist/vulcanskills-codekit-X.Y.Z.tgz dist/openvulcan-vulcanskills-codekit-X.Y.Z.tgz dist/openvulcan.codekit.json dist/openvulcan.codekit.compat.json
```
