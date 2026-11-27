--!strict
-- The distractor of the views machine (parity/machines/plugins.json), k1rothic-native side: `tui.tsx` in Luau, whose
-- setup throws, with its own cause, under the option fail.
local plugin = require("@k1rothic/plugin")

return plugin.define(function(setup)
    if setup.options and setup.options.fail then
        error("other setup fails as it loads")
    end
end)
