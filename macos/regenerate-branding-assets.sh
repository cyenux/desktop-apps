#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
# SPDX-FileCopyrightText: Euro-Office contributors
# SPDX-FileCopyrightText: Halo Business
# Modified by Halo Business, see MODIFICATIONS.txt

# Regenerates the macOS app icon and title-bar icon PNGs from source SVGs.
# Defaults to the Euro-Office SVG source art already shipped for win-linux
# (desktop-apps/win-linux/res/icons) - re-run with no arguments if those ever
# change. CI overrides the three source paths per brand (e.g. from the
# nextcloud-office-brand repo's own svg/ files) to produce a differently
# branded, ephemeral (not committed) set of PNGs for that build only. The
# PNGs this writes are otherwise committed as the real asset files - Xcode's
# asset catalog compiler consumes static PNGs, nothing regenerates them at
# build time.
#
# The Tabs imageset used to be rendered from a wordmark SVG (icon + baked-in
# product-name text) - that's why it could never reflect a build-time brand.
# It's now rendered from the same icon-only source as the app icon (just a
# differently-colored variant per theme); the product name is real text set
# in code (ASCTitleBarController.mm), not part of this image at all.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ICONS_DIR="${SCRIPT_DIR}/../win-linux/res/icons"
ASSETS_DIR="${SCRIPT_DIR}/Euro-Office/Images.xcassets"

APP_ICON_SRC="${ICONS_DIR}/app-icon-halo.svg"
if [ ! -f "${APP_ICON_SRC}" ]; then
    APP_ICON_SRC="${ICONS_DIR}/app-icon-eo.svg"
fi
# TAB_ICON_LIGHT_SRC: the "for light backgrounds" (dark-colored glyph) source,
# used for logo-tab-dark.imageset (shown in the LIGHT app theme).
TAB_ICON_LIGHT_SRC="${ICONS_DIR}/app-icon-eo.svg"
# TAB_ICON_DARK_SRC: the "for dark backgrounds" (light-colored glyph) source,
# used for logo-tab-light.imageset (shown in the DARK app theme).
TAB_ICON_DARK_SRC="${ICONS_DIR}/app-icon-eo-dark.svg"
HAS_OVERRIDE=0
FORCE=0

usage() {
    cat <<EOF
Usage: $(basename "$0") [--app-icon-svg <path>] [--tab-icon-light-svg <path>] [--tab-icon-dark-svg <path>] [--force]

All optional; each defaults to the committed Halo Office source SVG.
EOF
}

while [ $# -gt 0 ]; do
    case "$1" in
        --app-icon-svg) APP_ICON_SRC="$2"; HAS_OVERRIDE=1; shift 2 ;;
        --tab-icon-light-svg) TAB_ICON_LIGHT_SRC="$2"; HAS_OVERRIDE=1; shift 2 ;;
        --tab-icon-dark-svg) TAB_ICON_DARK_SRC="$2"; HAS_OVERRIDE=1; shift 2 ;;
        --force) FORCE=1; shift ;;
        -h|--help) usage; exit 0 ;;
        *) echo "error: unknown argument: $1" 1>&2; usage 1>&2; exit 1 ;;
    esac
done

APPICONSET="${ASSETS_DIR}/AppIcon.appiconset"
TABS_DIR="${ASSETS_DIR}/Tabs"
if [ "${HAS_OVERRIDE}" -eq 0 ] && [ "${FORCE}" -eq 0 ] \
   && [ -f "${APPICONSET}/1024x1024.png" ] \
   && [ -f "${TABS_DIR}/logo-tab-dark.imageset/logo.png" ] \
   && [ -f "${TABS_DIR}/logo-tab-light.imageset/logo_white.png" ]; then
    echo "==> Branding PNGs already present; skipping regeneration (pass --force to overwrite)."
    exit 0
fi

if ! command -v rsvg-convert >/dev/null 2>&1 && ! command -v sips >/dev/null 2>&1; then
    echo "error: neither rsvg-convert nor sips found." 1>&2
    exit 1
fi

render_png() {
    local src="$1"; local dest="$2"; local size="$3"
    if command -v rsvg-convert >/dev/null 2>&1; then
        rsvg-convert -w "${size}" -h "${size}" "${src}" -o "${dest}"
    else
        sips -s format png -Z "${size}" "${src}" --out "${dest}" >/dev/null
    fi
}

echo "==> App icon (AppIcon.appiconset) from $(basename "${APP_ICON_SRC}")"
render_square() {
    local size="$1"; local dest="$2"
    render_png "${APP_ICON_SRC}" "${APPICONSET}/${dest}" "${size}"
}
render_square 16   "16x16.png"
render_square 32   "32x32.png"
render_square 32   "32x32-1.png"
render_square 64   "64x64.png"
render_square 128  "128x128.png"
render_square 256  "256x256.png"
render_square 256  "256x256-1.png"
render_square 512  "512x512.png"
render_square 512  "512x512-1.png"
render_square 1024 "1024x1024.png"

echo "==> Title-bar icon (Tabs imagesets) from $(basename "${TAB_ICON_LIGHT_SRC}") / $(basename "${TAB_ICON_DARK_SRC}")"
render_tab_icon() {
    local src="$1"; local dest="$2"; local size="$3"
    render_png "${src}" "${dest}" "${size}"
}
# logo-tab-dark.imageset is used in the LIGHT theme -> needs the dark-colored glyph.
render_tab_icon "${TAB_ICON_LIGHT_SRC}" "${TABS_DIR}/logo-tab-dark.imageset/logo.png" 18
render_tab_icon "${TAB_ICON_LIGHT_SRC}" "${TABS_DIR}/logo-tab-dark.imageset/logo_2x.png" 36
# logo-tab-light.imageset is used in the DARK theme -> needs the light-colored glyph.
render_tab_icon "${TAB_ICON_DARK_SRC}" "${TABS_DIR}/logo-tab-light.imageset/logo_white.png" 18
render_tab_icon "${TAB_ICON_DARK_SRC}" "${TABS_DIR}/logo-tab-light.imageset/logo_white_2x.png" 36

echo ""
echo "Done. Regenerated:"
echo "  ${APPICONSET}/ (10 files)"
echo "  ${TABS_DIR}/logo-tab-dark.imageset/ (2 files)"
echo "  ${TABS_DIR}/logo-tab-light.imageset/ (2 files)"
