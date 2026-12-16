#!/usr/bin/env bash
# Download the default base font (Apache 2.0) used by src/config/*.js.
set -o errexit -o nounset -o pipefail

FONT_URL='https://raw.githubusercontent.com/parlr/platform_frameworks_base/562c45cc841681ed80d4e94515b23c28eb60eae4/data/fonts/DroidSansFallbackFull.ttf'
FONT_PATH='./resources/fonts/DroidSansFallbackFull.ttf'

mkdir -p "$(dirname "$FONT_PATH")"
curl --fail --location --silent --show-error --output "$FONT_PATH" "$FONT_URL"
