//! The items most modules of the crate use. A module takes them with `use crate::prelude::*;`.

pub use std::cell::{Cell, RefCell};
pub use std::collections::HashMap;
pub use std::rc::{Rc, Weak};
pub use std::time::Duration;

pub use k1rothic_api::generated::{SessionID, SessionMessageInfo};
pub use k1rothic_store::{Changes, Touched};
pub use k1rothic_ui::bind;
pub use k1rothic_ui::dialog::{DialogOptions, DialogSize, HeaderProps, header};
pub use k1rothic_ui::keymap::{Bind, KeymapLayer, TuiCommand};
pub use k1rothic_ui::select::{self, SelectOption, SelectProps};
pub use k1rothic_ui::theme::{Live, Paints, Theme};
pub use k1rothic_ui::toast::{ToastOptions, Variant};
pub use opentui::keymap::{Condition, Disposer};
pub use opentui::prelude::*;
pub use serde_json::{Value, json};

pub use crate::app::Tui;
pub use crate::routes::Route;
