# Porã

*Porã* means "beautiful"/"pretty" in Tupi-Guarani, one of the major indigenous language
families of Brazil.

Porã is a GNOME Shell + icon theme with light and dark variants, and 9 accent colors matching
GNOME's own accent palette (Blue, Teal, Green, Yellow, Orange, Red, Pink, Purple, Slate).

## What's included

- **GNOME Shell theme** (`shell/`) — top bar, overview, notifications, calendar, OSD, alt-tab
  switcher, menus, dialogs, lock screen. 18 pre-built variants (9 accents × light/dark).
- **Icon theme** (`icons/`) — a rebranded fork of [Hatter](https://github.com/Mibea/Hatter),
  with 8 additional accent overlays recoloring folders and a curated set of app icons that
  use the accent color as their own brand color (Blue is the default/base set).

## Install

```sh
./install.sh
```

This builds everything and copies it into `~/.themes/` and `~/.local/share/icons/`. Then, in
GNOME Tweaks (or the Extensions app, if using the User Themes extension for the Shell theme):

- **Appearance > Shell**: pick a `Pora-<Accent>-<Light|Dark>` variant.
- **Appearance > Icons**: pick `Pora` (default Blue) or `Pora-<Accent>`.

## Build only

```sh
./icons/build.sh   # generates icons/build/Pora-<Accent>/
./shell/build.sh   # generates shell/build/Pora-<Accent>-<Mode>/
```

Both are regenerated deterministically from source — `icons/build/` and `shell/build/` are
git-ignored.

## License & credits

GPLv3 — see [LICENSE](LICENSE). Full attribution in [NOTICE.md](NOTICE.md): the icon set is a
fork of Mibea's [Hatter](https://github.com/Mibea/Hatter), which itself credits
[WhiteSur-icon-theme](https://github.com/vinceliuice/WhiteSur-icon-theme) and
[Adwaita](https://gitlab.gnome.org/GNOME/adwaita-icon-theme).
