import Adw from 'gi://Adw';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Gio from 'gi://Gio';

// Adapted from blur-my-shell's src/preferences/overview.js (GPLv3, see
// NOTICE.md). Trimmed: no PipelineChooseRow — overview.js always uses the
// built-in "pipeline_default" pipeline, there's no picker to embed.
export const OverviewPrefs = GObject.registerClass({
    GTypeName: 'PoraOverviewPrefs',
    Template: GLib.uri_resolve_relative(import.meta.url, '../resources/ui/overview.ui', GLib.UriFlags.NONE),
    InternalChildren: [
        'overview_blur',
        'overview_style_components',

        'appfolder_blur',
        'appfolder_sigma',
        'appfolder_brightness',
        'appfolder_style_dialogs',
    ],
}, class OverviewPrefs extends Adw.PreferencesPage {
    constructor(preferences) {
        super({});

        this.preferences = preferences;

        this.preferences.overview.settings.bind(
            'blur', this._overview_blur, 'active',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.overview.settings.bind(
            'style-components', this._overview_style_components, 'selected',
            Gio.SettingsBindFlags.DEFAULT
        );

        this.preferences.appfolder.settings.bind(
            'blur', this._appfolder_blur, 'active',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.appfolder.settings.bind(
            'sigma', this._appfolder_sigma, 'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.appfolder.settings.bind(
            'brightness', this._appfolder_brightness, 'value',
            Gio.SettingsBindFlags.DEFAULT
        );
        this.preferences.appfolder.settings.bind(
            'style-dialogs', this._appfolder_style_dialogs, 'selected',
            Gio.SettingsBindFlags.DEFAULT
        );
    }
});
