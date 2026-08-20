# Attribution

**Porã** is licensed under the GNU General Public License v3.0 (see [LICENSE](LICENSE)).

## Icon theme

The `icons/Pora` base icon set is a rebranded fork of
[Hatter](https://github.com/Mibea/Hatter) by Waarisbal (Mibea), itself GPLv3, which in turn
credits:

- [WhiteSur-icon-theme](https://github.com/vinceliuice/WhiteSur-icon-theme) by Vince Liuice
- [Adwaita](https://gitlab.gnome.org/GNOME/adwaita-icon-theme) (GNOME)

The original Hatter license and authors file are preserved unmodified in
[LICENSES/HATTER-COPYING](LICENSES/HATTER-COPYING) and
[LICENSES/HATTER-AUTHORS](LICENSES/HATTER-AUTHORS).

The 8 accent color overlays (`icons/accents/*.sed`) are adapted from Hatter's own
`colors/*.sh` recolor scripts.

## Shell theme

`shell/vendor/` contains GNOME's own Adwaita GNOME Shell stylesheet
(`gnome-shell-dark.css`, `gnome-shell-light.css`, `pad-osd.css`, and a few SVG assets),
extracted unmodified from the `gnome-shell` package's `gnome-shell-theme.gresource`, licensed
GNU Lesser General Public License v2.1 (full text preserved in
[LICENSES/GNOME-SHELL-LGPL-2.1](LICENSES/GNOME-SHELL-LGPL-2.1)). Copyright 2009, 2015 Red Hat,
Inc. and the GNOME Project — source at
[gitlab.gnome.org/GNOME/gnome-shell](https://gitlab.gnome.org/GNOME/gnome-shell).

`shell/overrides.scss` is compiled and appended after the vendored dark base by
`shell/build.sh` to produce the single `Pora` theme (`gnome-shell-light.css` is vendored for
reference but not currently built — Porã is one always-dark glass theme, not a light+dark
pair). It's intentionally near-empty: the glass/blur look used to live here as hand-written
overrides, but now comes from `extension/` instead — see below — matching how upstream itself
ships zero theme changes and does everything from the extension side.

## Companion extension

`extension/` ("Porã Menu Blur", uuid `pora-menu-blur@aguia.dev`) blurs the top bar itself, its
dropdown menus (quick settings, calendar/notifications, app menus), the Activities overview,
and open app-folder dialogs — self-contained, no dependency on
[Blur my Shell](https://extensions.gnome.org/extension/3193/blur-my-shell/).

`extension/vendor/blur-my-shell/` is adapted from
[aunetx/blur-my-shell](https://github.com/aunetx/blur-my-shell) (GPLv3, same license as
Porã; upstream license preserved unmodified at
[extension/vendor/blur-my-shell/LICENSE](extension/vendor/blur-my-shell/LICENSE)): its
`components/popup/` "blur surface" implementation (position/size tracking, fade transitions,
notification-banner stacking) and `components/panel.js` (the top-bar equivalent — window
proximity detection, overview show/hide, Dash to Panel/hidetopbar compatibility), plus the
minimal `conveniences/` and `effects/` they need (`Shell.BlurEffect`/`gi://Blur` wrappers,
plus `effects/corner.js`+`corner.glsl` — a GLSL corner-rounding shader chained onto the popup
blur actor in `blur_surface.js`'s `attach_corner_effect()`, ported from
`components/popup/static_corner.js`'s `attach_external_effect_as_outermost()` pattern, needed
because `Shell.BlurEffect` has no `corner-radius` property on this GNOME/Mutter build — the
panel doesn't need it, it's square-cornered by default upstream too). Trimmed out: the GTK4
preferences UI, the D-Bus cross-extension API, the rest of the custom shader-pipeline system
(noise/color/pixelize/refraction — used for effects beyond plain blur), and popup's own
"static blur" mode (`components/popup/static_actor.js`) — popup's blur always uses the
dynamic `BACKGROUND`-mode path. **Panel does not follow that pattern**: it was initially
forced to dynamic too, but was reverted to upstream's real default (`static-blur: true`),
reusing the same `Pipeline`/`PipelinesManager` infrastructure `overview.js` already needed —
see below.

`extension/stylesheet.css` (built by `extension/build-stylesheet.sh` from
`extension/vendor/blur-my-shell/styles/*.css`, git-ignored like the other build outputs) is a
verbatim concatenation of upstream's `src/styles/panel.css`, `panel-light-text.css`,
`overview.css`, `appfolders.css`, and `popup/{base,dark,light,transparent,menu-items}.css`.
GNOME Shell auto-loads a file named exactly `stylesheet.css` from an enabled extension's root
directory, applying it independently of whatever Shell theme is active — this is how upstream
itself styles things (translucent `dark-panel`/`bms-popup-background-dark`/
`overview-components-dark` etc.), and Porã now does the exact same thing instead of
hand-written selector overrides in `shell/overrides.scss`. The gschema
(`extension/schemas/org.gnome.shell.extensions.pora-menu-blur.gschema.xml`) mirrors upstream's
`popup`/`panel`/`hidetopbar`/`dash-to-panel`/`overview`/`appfolder` sub-schema keys/defaults
under Porã's own schema id so it can't collide with a real Blur my Shell install, with every
`override-background`-style toggle set to `true` (matching upstream) so the components
actually apply those style classes, and every `style-*` enum pinned to its "dark" value
(Porã is a single always-dark theme, not upstream's mixed light/dark/transparent defaults).
It also keeps the `hacks-level` key (default `1`) since `blur_surface.js`/`panel.js` only
connect repaint-on-paint tracking at that level.

Four GObject type names upstream registers (`NativeStaticBlurEffect`/`NativeDynamicBlurEffect`/
`CornerEffect` in `effects/`, `BmsPaintCallbackEffect` in `conveniences/paint_signals.js`) are
renamed with a `Pora`/`PoraNative` prefix — GNOME Shell runs every enabled extension in one process, so
having both this extension and a real Blur my Shell install register the *same* type name
crashes whichever loads second (`Type name ... is already registered`).

`components/overview.js` (Activities overview blur, plus a `WorkspaceAnimationController`
monkey-patch for the workspace-switch animation) is also vendored, near-verbatim except one
change: it needs the *real* `conveniences/pipeline.js`/`pipelines_manager.js` (not
`DummyPipeline` — its default pipeline, `pipeline_default`, uses `native_static_gaussian_blur`
in `Shell.BlurMode.ACTOR` mode against a real `Background.BackgroundManager`-rendered mirror of
the desktop wallpaper, rather than a `BACKGROUND`-mode blit of whatever's behind an arbitrary
actor — this is *why* overview blur only ever shows the wallpaper, by design, never open
windows: `Background.BackgroundManager` renders the desktop background specifically, nothing
else). Upstream fetches the pipelines manager via a `global.blur_my_shell._pipelines_manager`
global its own `extension.js` sets; ours doesn't set that global, so it's passed into
`OverviewBlur`'s constructor directly instead — `PanelBlur`'s constructor now takes the same
extra `pipelines_manager` argument, for the same reason, now that its own static-blur path
(`blur_panel()`'s `if (static_blur) { pipeline = new Pipeline(...) ... }` branch) is restored
rather than forced off. The `pipelines` key (general, root schema) is copied verbatim from
upstream's default, since `pipeline.js` expects its two built-in entries (`pipeline_default`,
`pipeline_default_rounded`) to exist. `overview.js` also reads
`settings.applications.BLUR`/`.BLACKLIST` directly (for its workspace-switch patch) even though
`components/applications.js` itself isn't ported yet — the `applications` schema exists just to
satisfy that read, defaulting `blur` to `false` (upstream's own default) so the code path is a
no-op until `applications.js` lands.

`components/appfolders.js` (blur behind an open app-folder dialog, e.g. the "Office"/"System"
folders in the app grid) is vendored verbatim — no adaptation needed, since unlike every other
component it doesn't use `Pipeline`/`DummyPipeline` at all: it applies a plain
`Shell.BlurEffect` directly to the folder dialog actor (`icon._dialog`) and monkey-patches the
dialog's own `_zoomAndFadeIn`/`_zoomAndFadeOut` open/close animation methods to animate the
blur radius/brightness in step. Its `style-dialogs` default (`1`, "transparent") makes the
dialog's own background fully transparent — both via a direct `set_background_color()` call
and the `appfolder-dialogs-transparent` CSS class (from the vendored `appfolders.css`, part of
`extension/stylesheet.css` — see above) — so the blur effect is the only visual treatment,
not stacked under any additional tint.

`extension/extension.js` is Porã's own thin orchestrator wiring the vendored `PopupBlur`,
`PanelBlur`, `OverviewBlur` and `AppFoldersBlur` components up.

### Preferences UI

`extension/prefs.js` + `extension/preferences/*.js` + `extension/resources/ui/*.ui` are
adapted from upstream's own `src/prefs.js` + `src/preferences/*.js` + `resources/ui/*.ui`
(GPLv3): a page per ported component (Panel, Popups, Overview — with app-folder blur folded
in, matching upstream — and a small Other page), each a GtkBuilder-templated
`Adw.PreferencesPage` binding its widgets straight to the matching gschema keys via
`Gio.Settings.bind()`, reusing the same `Settings`/`KEYS` wrapper the runtime components
already depend on. `GTypeName`s get the same `Pora` prefix as every other vendored GObject
class in this project (precautionary — each `gnome-extensions prefs` invocation runs in its
own process, so there's no real collision risk here unlike the runtime effects, which do
share the single Shell process with a real Blur my Shell install).

Deliberately not ported, because the underlying component isn't ported either: the
**Pipelines** page (upstream's custom shader-chain editor — noise/color/pixelize/refraction;
Porã only ever uses the built-in `pipeline_default`, so every page also drops the embedded
"choose which pipeline" row upstream shows in static-blur mode), the **Dash** page
(dash-to-dock blur), and the **Applications** page (per-window blur list). The **Other**
page is trimmed to just the `debug` switch and a reset-to-defaults button — upstream's
lockscreen/screenshot/window-list/coverflow-alt-tab rows have no corresponding component
here, and the `hacks-level` dropdown is left unexposed on purpose: `blur_surface.js`'s
`connect_repaints()` is coupled to the exact value `1` (see the `keys.js` comment above),
and letting someone pick `0`/`2` blind, with none of upstream's own explanation of what
those levels do, risks silently breaking popup blur. It's still reachable via
`gsettings`/`dconf-editor` for advanced troubleshooting.

The Panel page also drops the corner-radius row entirely: unlike popup's `blur_surface.js`,
`panel.js` never chains a `CornerEffect` onto its blurred actor (the panel gschema's
`corner-radius` key exists but nothing reads it), so showing a control that does nothing
would be misleading. Popup's corner-radius rows, by contrast, are never gated behind
upstream's own "install the GNOME Rounded Blur library" notice — Porã's `CornerEffect` port
works unconditionally, with no external Mutter patch required (see the "Companion extension"
section above).

## Name

"Porã" (also written Pora) means "beautiful"/"pretty" in Tupi-Guarani, one of the major
indigenous language families of Brazil.
