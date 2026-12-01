#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
: "${1:?Usage: mcpb/build.sh /absolute/output/directory}"
case "$1" in /*) ;; *) printf '%s\n' 'Output directory must be absolute.' >&2; exit 1 ;; esac
mkdir -p "$1"
npx -y @anthropic-ai/mcpb validate mcpb/manifest.json
npx -y @anthropic-ai/mcpb pack mcpb "$1/warehouse.mcpb"
