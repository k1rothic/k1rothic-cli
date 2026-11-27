#!/usr/bin/env bash
# publish-github-release.sh <dir>...: attaches the CLI archives and desktop builds in the given artifact dirs, plus
# a SHA256SUMS, to the v<version> GitHub release with K1ROTHIC_RELEASE_NOTES. Immutable releases lock assets once
# published, so they go to a draft first.
. "$(dirname "$0")/lib.sh"

assets=$(mktemp -d)
for dir in "$@"; do
  find "$dir" -maxdepth 1 -type f \( -name 'k1rothic-*.zip' -o -name 'k1rothic-*.tar.gz' -o -name 'k1rothic-desktop-*' \) \
    ! -name '*.tgz' ! -name '*.app.tar' -exec cp {} "$assets/" \;
done
(cd "$assets" && sha256 -- * > SHA256SUMS && cat SHA256SUMS)
printf '%s\n' "${K1ROTHIC_RELEASE_NOTES:-}" > "$assets.md"
if dry_run; then exit 0; fi

tag="v$K1ROTHIC_VERSION"
# K1rothic 1 update paths (CLI upgrade, electron-updater, Scoop) follow GitHub's Latest release, which must stay on 1.x.
gh release view "$tag" > /dev/null 2>&1 ||
  gh release create "$tag" --draft --verify-tag --latest=false --title "$tag" --notes-file "$assets.md"
gh release upload "$tag" "$assets"/* --clobber
gh release edit "$tag" --draft=false --latest=false
