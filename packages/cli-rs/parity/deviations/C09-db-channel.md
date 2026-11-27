# C09: the database name in `debug paths`

TypeScript: `databasePath` names the file after the channel embedded at build time (`version.ts`):
`opencode.db` for `latest`, `dev`, `beta`, `next`, and `prod`, else `k1rothic-<channel>.db`. A build run from
source has channel `local`, so it prints `k1rothic-local.db`.

Rust: the same rule, `K1ROTHIC_DB` and `K1ROTHIC_DISABLE_CHANNEL_DB` included, but the channel is read at run
time: `K1ROTHIC_CHANNEL`, else `latest`. Without the variable it prints `opencode.db`, the
database of a released client.

Reason: the Rust client has no build channel, and `latest` is the channel whose service and
database it uses by default. The P-CLI scenario `C.1/debug-paths` sets `K1ROTHIC_DISABLE_CHANNEL_DB=1` so both
sides print `opencode.db`.
