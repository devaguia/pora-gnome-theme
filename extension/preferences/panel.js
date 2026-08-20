import Adw from 'gi://Adw';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Gio from 'gi://Gio';

// Adapted from blur-my-shell's src/preferences/panel.js (GPLv3, see
// NOTICE.md). Trimmed: no PipelineChooseRow (we don't have a pipeline
// picker — static mode implicitly uses "pipeline_default"), no
// corner-radius row (panel.js never chains a CornerEffect, unlike popup's
// blur_surface.js — the panel is square-cornered by design, see NOTICE.md,
// so exposing a control that does nothing would be misleading).
export const PanelPrefs = GObject.registerClass({
    GTypeName: 'PoraPanelPrefs',
    Template: GLib.uri_resolve_relative(import.meta.url, '../resources/ui/panel.ui', GLib.UriFlags.NONE),
    InternalChildren: [
        'blur',
        'mode_static',
        'mode_dynamic',
        'sigma_row',
        'sigma',
        'brightness_row',
        'brightness',
        'unblur_in_overview',
        'force_light_text',
        'override_background',
        'style_panel',
        'override_background_dynamically',
        'override_background_dynamically_mode_row',
        'override_background_dynamically_mode',
        'gradient_panel_row',
        'gradient_panel',
        'gradient_panel_mode_row',
        'gradient_panel_mode',
        'hidetopbar_compatibility',
        'dtp_blur_original_panel',
    ],
}, class PanelPrefs extends Adw.PreferencesPage {
    constructor(preferences) {
        super({});

        this.preferences = preferences;

        this.preferences.panel.settings.bind(
            'blur', this._blur, 'active',
            Gio.SettingsBindFlags.DEFAULT
        );

        this.change_blur_mode(this.preferences.panel.STATIC_BLUR, true);

        this._mode_static.connect('toggled',
            () => this.preferences.panel.STATIC_BLUR = this._mode_static.active
        );
        this.preferences.panel.STATIC_BLUR_changed(
            () => this.change_blur_mode(this.preferences.panel.STATIC_BLUR, false)
        );

        this.preferences.panel.settings.bind(
            'sigma', this._sigma, 'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.panel.settings.bind(
            'brightness', this._brightness, 'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.panel.settings.bind(
            'unblur-in-overview', this._unblur_in_overview, 'active',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.panel.settings.bind(
            'force-light-text', this._force_light_text, 'active',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.panel.settings.bind(
            'override-background',
            this._override_background, 'enable-expansion',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.panel.settings.bind(
            'style-panel', this._style_panel, 'selected',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.panel.settings.bind(
            'override-background-dynamically',
            this._override_background_dynamically, 'active',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.panel.settings.bind(
            'override-background-dynamically-mode',
            this._override_background_dynamically_mode, 'selected',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.panel.settings.bind(
            'gradient-panel', this._gradient_panel, 'active',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.panel.settings.bind(
            'gradient-panel-mode', this._gradient_panel_mode, 'selected',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.panel.OVERRIDE_BACKGROUND_DYNAMICALLY_changed(
            () => this.proximity_option_changed()
        );
        this.preferences.panel.OVERRIDE_BACKGROUND_DYNAMICALLY_MODE_changed(
            () => this.proximity_option_changed()
        );
        this.preferences.panel.GRADIENT_PANEL_changed(
            () => this.proximity_option_changed()
        );
        this.preferences.hidetopbar.settings.bind(
            'compatibility', this._hidetopbar_compatibility, 'active',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.dash_to_panel.settings.bind(
            'blur-original-panel', this._dtp_blur_original_panel, 'active',
            Gio.SettingsBindFlags.DEFAULT
        );

        this.proximity_option_changed();
    }

    proximity_option_changed() {
        this._override_background_dynamically_mode_row.set_visible(this.preferences.panel.OVERRIDE_BACKGROUND_DYNAMICALLY);
        this._gradient_panel_row.set_visible(this.preferences.panel.OVERRIDE_BACKGROUND_DYNAMICALLY && this.preferences.panel.OVERRIDE_BACKGROUND_DYNAMICALLY_MODE == 0);
        this._gradient_panel_mode_row.set_visible(this.preferences.panel.OVERRIDE_BACKGROUND_DYNAMICALLY && this.preferences.panel.GRADIENT_PANEL && this.preferences.panel.OVERRIDE_BACKGROUND_DYNAMICALLY_MODE == 0);
    }

    change_blur_mode(is_static_blur, first_run) {
        this._mode_static.set_active(is_static_blur);
        if (first_run)
            this._mode_dynamic.set_active(!is_static_blur);

        this._sigma_row.set_visible(!is_static_blur);
        this._brightness_row.set_visible(!is_static_blur);
    }
});
