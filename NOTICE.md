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

`shell/overrides.scss` is Porã's own Sass layer, compiled and appended after the vendored dark
base by `shell/build.sh` to produce the single `Pora` theme (`gnome-shell-light.css` is
vendored for reference but not currently built — Porã is one always-dark glass theme, not a
light+dark pair).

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
(noise/color/pixelize/refraction — used for effects beyond plain blur), and the "static blur"
mode (`components/popup/static_actor.js`, and panel's own static path in `blur_panel()`) —
Porã's port always uses dynamic background blur, for both components, unlike upstream which
defaults the panel to static blur. The gschema
(`extension/schemas/org.gnome.shell.extensions.pora-menu-blur.gschema.xml`) mirrors
upstream's `popup`/`panel`/`hidetopbar`/`dash-to-panel` sub-schema keys/defaults under Porã's
own schema id so it can't collide with a real Blur my Shell install (`override-background` on
both `popup` and `panel` defaults to `false`, since `shell/overrides.scss` already makes both
translucent — this extension only adds the blur behind them); it also keeps the
`hacks-level` key (default `1`) since `blur_surface.js`/`panel.js` only connect
repaint-on-paint tracking at that level.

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
`OverviewBlur`'s constructor directly instead. The `pipelines` key (general, root schema) is
copied verbatim from upstream's default, since `pipeline.js` expects its two built-in entries
(`pipeline_default`, `pipeline_default_rounded`) to exist. `overview.js` also reads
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
and the `appfolder-dialogs-transparent` CSS class, adapted verbatim into `shell/overrides.scss`
from upstream's `src/styles/appfolders.css` — so the blur effect is the only visual treatment,
not stacked under Porã's own glass tint.

`extension/extension.js` is Porã's own thin orchestrator wiring the vendored `PopupBlur`,
`PanelBlur`, `OverviewBlur` and `AppFoldersBlur` components up.

## Name

"Porã" (also written Pora) means "beautiful"/"pretty" in Tupi-Guarani, one of the major
indigenous language families of Brazil.
