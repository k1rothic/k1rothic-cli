## [API](https://opencode.ai/docs/api)

K1rothic exposes an HTTP API from its server.

Use your built-in tools first (including `tools.k1rothic.*` and other Code Mode
namespaces in `search(...)`). Only fall back to `fetch("k1rothic:///api/...")`
for things they do not cover. It reaches this K1rothic server,
already signed in, and uses the session's directory. `current` in place of a
session ID names the calling session:

```js
const session = await (await fetch("k1rothic:///api/session/current")).json()
```

Read `skill://k1rothic/api.md` for the available endpoints, then the file it
points to for the group you need.
