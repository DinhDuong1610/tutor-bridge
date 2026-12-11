#!/bin/sh
# Breaking changes to the public API need /api/v2 or a compatible path (NFR15), so block them here.
# The internal API of the worker (/internal/v1) is checked the same way: Spring and a worker of the
# previous release run side by side during a rolling update.
# Usage: sh scripts/ci/contract-check.sh <base-ref> [spec ...]
# Without specs, checks contracts/openapi.yaml and contracts/internal-openapi.yaml.
# Uses a local oasdiff if one is on PATH, otherwise the pinned Docker image.
set -eu

base="${1:?usage: contract-check.sh <base-ref> [spec ...]}"
shift
[ "$#" -gt 0 ] || set -- contracts/openapi.yaml contracts/internal-openapi.yaml
image="tufin/oasdiff:v1.34.1@sha256:67a23cfea7d251e2ae34ee703ac8733c5d96bc2e7b90fd0f4d475ec99367b85f"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

if command -v oasdiff >/dev/null 2>&1; then
  run() { oasdiff "$@" "$tmp/base.yaml" "$tmp/head.yaml"; }
else
  # Without this, a stopped Docker daemon would be reported below as a breaking change.
  if ! docker info >/dev/null 2>&1; then
    echo "contract-check: no oasdiff on PATH and Docker is not reachable; start Docker or install oasdiff" >&2
    exit 2
  fi
  run() { docker run --rm -v "$tmp:/specs:ro" "$image" "$@" /specs/base.yaml /specs/head.yaml; }
fi

failed=0
for spec in "$@"; do
  if ! git cat-file -e "$base:$spec" 2>/dev/null; then
    echo "contract-check: $spec does not exist at $base, nothing to compare"
    continue
  fi
  if [ ! -f "$spec" ]; then
    echo "contract-check: $spec exists at $base but was deleted" >&2
    failed=1
    continue
  fi
  # Runs even when the spec is unchanged, so every PR proves the tool itself still works.
  git show "$base:$spec" > "$tmp/base.yaml"
  cp "$spec" "$tmp/head.yaml"
  # Warnings are printed for the reviewer; only errors fail the check.
  if run breaking --fail-on ERR; then
    echo "contract-check: $spec ok"
  else
    echo "contract-check: breaking change in $spec. Keep it compatible or add a versioned path, see docs/playbooks/contract-change.md" >&2
    failed=1
  fi
done

[ "$failed" -eq 0 ] || exit 1
echo "contract-check: ok"
