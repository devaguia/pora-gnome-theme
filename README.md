# Porã

*Porã* means "beautiful"/"pretty" in Tupi-Guarani, one of the major indigenous language
families of Brazil.

Porã is a GNOME Shell + icon theme: a single always-dark, glass-panel Shell theme, plus an
icon theme with 9 accent colors matching GNOME's own accent palette (Blue, Teal, Green,
Yellow, Orange, Red, Pink, Purple, Slate).

## What's included

- **GNOME Shell theme** (`shell/`) — a single `Pora` theme, built directly on GNOME's own
  Adwaita dark shell stylesheet (vendored from the installed `gnome-shell` package, see
  `shell/vendor/`), with `shell/overrides.scss` left nearly empty on top — the glass/blur
  look is entirely provided by `extension/` now (see below), not by the theme. Since GNOME
  Shell resolves `-st-accent-color` at runtime from `org.gnome.desktop.interface
  accent-color`, the theme automatically follows whichever system accent you pick in
  Settings — no per-accent Shell builds needed.
- **Icon theme** (`icons/`) — a rebranded fork of [Hatter](https://github.com/Mibea/Hatter),
  with 8 additional accent overlays recoloring folders and a curated set of app icons that
  use the accent color as their own brand color (Blue is the default/base set). Icons need
  their own per-accent builds since full-color SVGs can't read the accent setting live.
- **Porã Menu Blur** (`extension/`) — a companion GNOME Shell extension that adds *real*
  background blur to the top bar, its dropdown menus (quick settings,
  calendar/notifications, app menus, OSDs, dialogs), the Activities overview, and open
  app-folder dialogs — self-contained, no other extension required. Built on
  [blur-my-shell](https://github.com/aunetx/blur-my-shell)'s own popup, panel, overview and
  appfolders blur implementations (GPLv3, vendored under `extension/vendor/` — see
  [NOTICE.md](NOTICE.md) for exactly what was kept/trimmed), rather than a from-scratch
  reimplementation.

### About the blur

St/Clutter (GNOME Shell's CSS engine) has no `backdrop-filter`-style blur for arbitrary
actors, and the popular [Blur my Shell](https://extensions.gnome.org/extension/3193/blur-my-shell/)
extension's packaged release doesn't cover quick settings/calendar-style dropdown menus
(only the top bar strip, overview, dash, and a few others) — so a translucent-only CSS panel
is as far as CSS alone can go. `extension/` closes that gap using blur-my-shell's own proven
approach, faithfully — not just the blur mechanism, but the whole styling architecture:

- A tracked blur actor sits behind the panel and each menu (`Shell.BlurEffect`/`gi://Blur`).
  Panel uses upstream's real default, *static* blur (`Meta.BackgroundGroup` mirroring the
  desktop background via the same `Pipeline`/`PipelinesManager` machinery `overview.js`
  uses); popup menus use *dynamic* `BACKGROUND`-mode blur (see the known limitation below for
  why that distinction matters).
- The translucent "glass" tint is **not** a Porã theme override — it's
  `extension/stylesheet.css` (built from vendored `src/styles/*.css`), toggled onto the
  relevant actors by the components themselves (`dark-panel`, `bms-popup-background-dark`,
  `overview-components-dark`, etc.), exactly like upstream. This is why `shell/overrides.scss`
  is nearly empty: the look works even against stock Adwaita, same as a real Blur my Shell
  install would.

This is built on a semi-private Shell API (stable since ~GNOME 42, but not a public
extension API contract), so a future GNOME release could change its behavior.

**Known limitation**: popup blur (quick settings, calendar/notifications) reliably blurs the
desktop wallpaper behind it, but not the content of other open windows that happen to be
behind it — confirmed with both maximized and floating windows. `Shell.BlurEffect`'s
`BACKGROUND` mode is documented (in GNOME Shell's own `src/shell-blur-effect.c`) as blitting
"the pixels beneath the actor" from the current paint framebuffer, which in principle should
include windows — but empirically it doesn't here. Not root-caused: possibly a Mutter/Wayland
compositing-layer detail separating `Main.layoutManager.uiGroup` (where popups live) from
`global.window_group` (where windows live) at blit time, but that's unconfirmed without live
compositor debugging tools (Looking Glass, frame capture) this environment doesn't have.
Panel blur uses the exact same mechanism and may have the same limitation, but it's
untested — windows don't normally render behind the panel's reserved workarea strip, so
there's rarely anything to notice.

Note popup's "static blur" mode (`components/popup/static_actor.js`, not vendored) is *not*
a fix for this, unlike originally guessed here: porting `components/overview.js` clarified
that mode renders a `Background.BackgroundManager` mirror of the desktop wallpaper
specifically — by design it only ever shows the wallpaper, never other windows, same as
overview blur. Actually capturing window content behind a popup would need a different
technique entirely (unexplored).

Every tuning knob (blur sigma/brightness, corner radii, override-background style, etc.) is
also reachable through a real settings UI — Porã Menu Blur's own preferences window, ported
from blur-my-shell's own `Adw.PreferencesWindow` (see NOTICE.md for exactly what was kept vs.
trimmed):

```sh
gnome-extensions prefs pora-menu-blur@aguia.dev
```

or via the gear icon next to Porã Menu Blur in the Extensions app. Defaults (used the first
time, and by the preferences window's "Reset" button) live in
`extension/schemas/org.gnome.shell.extensions.pora-menu-blur.gschema.xml` — change the
`<default>` values and re-run `glib-compile-schemas extension/schemas/`.

## Install

```sh
./install.sh
```

This builds everything and copies it into `~/.themes/`, `~/.local/share/icons/`, and
`~/.local/share/gnome-shell/extensions/`. Then:

- **Settings > Appearance > Accent Color**: pick any of GNOME's 9 accents.
- **GNOME Tweaks > Appearance > Shell** (requires the User Themes extension): `Pora`.
- **GNOME Tweaks > Appearance > Icons**: `Pora` (default Blue) or `Pora-<Accent>`, matching
  whichever accent you picked above.
- **Enable the blur extension**: GNOME Shell only notices a brand-new extension UUID after
  a restart. On Wayland that means logging out and back in (X11: `Alt+F2`, `r`, `Enter`
  restarts the shell in place). After that:
  ```sh
  gnome-extensions enable pora-menu-blur@aguia.dev
  ```
  Re-running `./install.sh` after editing `extension/` only updates the files on disk —
  GNOME Shell caches an extension's already-loaded JS modules per-process, so
  `gnome-extensions disable` + `enable` does **not** pick up code changes (confirmed: it
  keeps showing the old `State: ERROR` / stale description). Only a Shell restart does —
  log out and back in on Wayland, `Alt+F2`, `r`, `Enter` on X11.

## Build only

```sh
./icons/build.sh                 # generates icons/build/Pora-<Accent>/
./shell/build.sh                 # generates shell/build/Pora/
./extension/build-stylesheet.sh  # generates extension/stylesheet.css
```

Both are regenerated deterministically from source — `icons/build/` and `shell/build/` are
git-ignored.

## License & credits

GPLv3 — see [LICENSE](LICENSE). Full attribution in [NOTICE.md](NOTICE.md):

- The icon set is a fork of Mibea's [Hatter](https://github.com/Mibea/Hatter), which itself
  credits [WhiteSur-icon-theme](https://github.com/vinceliuice/WhiteSur-icon-theme) and
  [Adwaita](https://gitlab.gnome.org/GNOME/adwaita-icon-theme).
- The Shell theme base (`shell/vendor/`) is GNOME's own Adwaita shell stylesheet
  (LGPL-2.1), extracted from the `gnome-shell` package.
- The menu-blur extension's core (`extension/vendor/blur-my-shell/`) is adapted from
  [aunetx/blur-my-shell](https://github.com/aunetx/blur-my-shell) (GPLv3).
