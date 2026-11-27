//! Delegates npm installation and plugin entrypoint resolution to `k1rothic`.

use k1rothic_local::cli_config::{self, CliConfig, Plugin};
use k1rothic_local::paths::Paths;
use k1rothic_service::delegate;
use k1rothic_service::ts_command::TsCommand;
use k1rothic_util::error;

use super::Context;
use crate::args::{PluginArgs, PluginCommand};
use crate::output::Exit;

pub fn run(_context: &Context, args: &PluginArgs) -> error::Result<()> {
    // The TypeScript binary replaces this process, or runs beside it, so this process's queued records go first.
    match &args.command {
        None => crate::help::print(&["plugin"]),
        Some(PluginCommand::Add) => {
            crate::telemetry::flush();
            add()
        }
        Some(_) => {
            crate::telemetry::flush();
            Err(delegate::forward().into())
        }
    }
}

/// Reports newly installed TUI plugins that this client cannot load.
fn add() -> error::Result<()> {
    let config = CliConfig::new(&Paths::from_env()?);
    let before = targets(&config);
    let child = delegate::spawn(&TsCommand::from_env(), std::env::args_os().skip(1))?;
    let code = delegate::exit_code(crate::signals::wait_child("plugin add", child, false)?);
    if code != 0 {
        return Err(Exit(u8::try_from(code).unwrap_or(1)).into());
    }
    for added in targets(&config).into_iter().filter(|target| !before.contains(target)) {
        if let Some(line) = not_loaded(&added) {
            println!("{line}");
        }
    }
    Ok(())
}

/// What `plugin add` says of the TUI package `added` when `k1rothic-native` will not load it: this build has no JS host
/// (ts-feature), or `K1ROTHIC_PLUGIN_JS` turns it off. With the JS host on it says nothing more, as TS.
fn not_loaded(added: &str) -> Option<String> {
    #[cfg(not(feature = "ts"))]
    return Some(format!(
        "k1rothic-native will not load TUI plugin \"{added}\": this build has no TypeScript plugin support (built \
         without the ts feature). The TypeScript client (k1rothic) loads it as it is."
    ));
    #[cfg(feature = "ts")]
    return k1rothic_plugin::pipe::turned_off(std::env::var_os("K1ROTHIC_PLUGIN_JS").as_deref()).then(|| {
        format!(
            "k1rothic-native loads TUI plugin \"{added}\" on its JS host, which K1ROTHIC_PLUGIN_JS turns off: unset it \
             to load it. The TypeScript client (k1rothic) loads it as it is."
        )
    });
}

/// The `plugins` targets of `cli.json` as the file holds them now.
fn targets(config: &CliConfig) -> Vec<String> {
    let info = std::fs::read_to_string(config.path()).ok().and_then(|text| cli_config::decode_text(&text));
    let plugins = info.and_then(|info| info.plugins).unwrap_or_default();
    plugins
        .into_iter()
        .map(|plugin| match plugin {
            Plugin::Name(name) => name,
            Plugin::Package { package, .. } => package,
        })
        .collect()
}
