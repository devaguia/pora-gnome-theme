import Adw from 'gi://Adw';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Gio from 'gi://Gio';

// Adapted from blur-my-shell's src/preferences/other.js (GPLv3, see
// NOTICE.md). Trimmed to just the two general-schema keys that apply to
// Porã: "debug" and the reset action. Dropped: lockscreen/screenshot/
// window-list/coverflow-alt-tab blur (none of those components are
// ported) and the "hacks-level" dropdown — blur_surface.js's
// connect_repaints() is coupled to the exact value 1 (see keys.js), and
// exposing 0/2 without upstream's own explanation of what they do risks
// silently breaking popup blur. Still changeable via gsettings/dconf-editor
// for advanced troubleshooting.
export const OtherPrefs = GObject.registerClass({
    GTypeName: 'PoraOtherPrefs',
    Template: GLib.uri_resolve_relative(import.meta.url, '../resources/ui/other.ui', GLib.UriFlags.NONE),
    InternalChildren: [
        'debug',
        'reset',
    ],
}, class OtherPrefs extends Adw.PreferencesPage {
    constructor(preferences) {
        super({});

        this.preferences = preferences;

        this.preferences.settings.bind(
            'debug', this._debug, 'active',
            Gio.SettingsBindFlags.DEFAULT
        );

        this._reset.connect('clicked', () => this.preferences.reset());
    }
});
