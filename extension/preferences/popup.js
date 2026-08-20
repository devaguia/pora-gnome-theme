import Adw from 'gi://Adw';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Gio from 'gi://Gio';

// Adapted from blur-my-shell's src/preferences/popup.js (GPLv3, see
// NOTICE.md). Trimmed: no blur-type toggle or PipelineChooseRow — Porã's
// popup component (blur_surface.js) always uses the dynamic blur path,
// there's no "static-blur"/"pipeline" key for popup at all (see keys.js).
// Unlike upstream, the corner-radius rows are never gated behind a
// "install the GNOME Rounded Blur library" notice: blur_surface.js chains
// its own ported CornerEffect shader onto every popup surface (see
// attach_corner_effect(), NOTICE.md), so corner radius always works here.
export const PopupPrefs = GObject.registerClass({
    GTypeName: 'PoraPopupPrefs',
    Template: GLib.uri_resolve_relative(import.meta.url, '../resources/ui/popup.ui', GLib.UriFlags.NONE),
    InternalChildren: [
        'blur',
        'sigma',
        'brightness',
        'menu_corner_radius',
        'quick_settings_corner_radius',
        'notification_corner_radius',
        'osd_corner_radius',
        'dialog_corner_radius',
        'corner_radius',
        'override_background',
        'preserve_shell_theme',
        'style_popup',
    ],
}, class PopupPrefs extends Adw.PreferencesPage {
    constructor(preferences) {
        super({});

        this.preferences = preferences;

        this.preferences.popup.settings.bind(
            'blur', this._blur, 'active',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.popup.settings.bind(
            'sigma', this._sigma, 'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.popup.settings.bind(
            'brightness', this._brightness, 'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.popup.settings.bind(
            'menu-corner-radius', this._menu_corner_radius, 'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.popup.settings.bind(
            'quick-settings-corner-radius', this._quick_settings_corner_radius, 'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.popup.settings.bind(
            'notification-corner-radius', this._notification_corner_radius, 'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.popup.settings.bind(
            'osd-corner-radius', this._osd_corner_radius, 'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.popup.settings.bind(
            'dialog-corner-radius', this._dialog_corner_radius, 'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.popup.settings.bind(
            'corner-radius', this._corner_radius, 'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.popup.settings.bind(
            'override-background',
            this._override_background, 'enable-expansion',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.popup.settings.bind(
            'preserve-shell-theme',
            this._preserve_shell_theme, 'active',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.popup.settings.bind(
            'style-popup', this._style_popup, 'selected',
            Gio.SettingsBindFlags.DEFAULT
        );
    }
});
