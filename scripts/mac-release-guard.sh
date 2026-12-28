#!/bin/sh
# Install outside the checkout as ACTIONS_RUNNER_HOOK_JOB_STARTED. Never source the job workspace.
# 安装在工作区外的启动钩子。任务脚本运行前独立校验发布来源。
set -eu
deny() { echo 'This Mac only runs manual CodeKit release jobs from main.' >&2; exit 1; }
repo=OpenVulcan/vulcanskills-codekit
[ "${GITHUB_REPOSITORY:-}" = "$repo" ] || deny
[ "${GITHUB_EVENT_NAME:-}" = workflow_dispatch ] || deny
[ "${GITHUB_REF:-}" = refs/heads/main ] || deny
[ "${GITHUB_WORKFLOW_REF:-}" = "$repo/.github/workflows/codekit.yml@refs/heads/main" ] || deny
case "${GITHUB_JOB:-}" in ffi|verify) ;; *) deny ;; esac
/usr/bin/jq -e --arg repo "$repo" '
  .repository.full_name == $repo and (.ref == "main" or .ref == "refs/heads/main") and
  (.inputs.publish | tostring) == "true" and (.inputs.hosted_macos | tostring) != "true"
' "${GITHUB_EVENT_PATH:?}" >/dev/null || deny
