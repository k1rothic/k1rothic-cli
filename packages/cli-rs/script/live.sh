#!/bin/sh
# Runs k1rothic-native against the elected k1rothic background service, as the root `dev:live` does for the
# TypeScript TUI: the dev storage channel, the service's URL, and its private password.
#
# Usage: script/live.sh [k1rothic-native arguments...]
set -eu

rs=$(cd "$(dirname "$0")/.." && pwd)
server=$(k1rothic service status)
K1ROTHIC_PASSWORD=$(k1rothic service get password)
K1ROTHIC_TUI_CHANNEL=dev
export K1ROTHIC_PASSWORD K1ROTHIC_TUI_CHANNEL
# Builds from the workspace so cargo reads .cargo/config.toml, then runs in the caller's directory.
(cd "$rs" && cargo build --quiet --bin k1rothic-native)
exec "$rs/target/debug/k1rothic-native" "$@" --server "$server"
