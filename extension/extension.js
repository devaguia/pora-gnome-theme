import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

import { Connections } from './vendor/blur-my-shell/conveniences/connections.js';
import { EffectsManager } from './vendor/blur-my-shell/conveniences/effects_manager.js';
import { PipelinesManager } from './vendor/blur-my-shell/conveniences/pipelines_manager.js';
import { Settings } from './vendor/blur-my-shell/conveniences/settings.js';
import { KEYS } from './vendor/blur-my-shell/conveniences/keys.js';
import { PopupBlur } from './vendor/blur-my-shell/components/popup/index.js';
import { PanelBlur } from './vendor/blur-my-shell/components/panel.js';
import { OverviewBlur } from './vendor/blur-my-shell/components/overview.js';
import { AppFoldersBlur } from './vendor/blur-my-shell/components/appfolders.js';

// Blurs the top bar, its dropdown menus (quick settings,
// calendar/notifications, app menus), the Activities overview, and open
// app-folder dialogs — self-contained, no dependency on the
// separately-installed Blur my Shell extension. Built on blur-my-shell's own
// "popup", "panel", "overview" and "appfolders" components (GPLv3, vendored
// and trimmed under vendor/blur-my-shell/ — see NOTICE.md) rather than a
// from-scratch reimplementation, since actor lifecycle/positioning bugs in
// this area are easy to get wrong (see git history of this file).
export default class PoraMenuBlurExtension extends Extension {
    enable() {
        this._settings = new Settings(KEYS, this.getSettings());
        this._connections = new Connections();
        this._effects_manager = new EffectsManager(this._connections);
        this._pipelines_manager = new PipelinesManager(this._settings);

        this._popup = new PopupBlur(
            new Connections(),
            this._settings,
            this._effects_manager
        );
        this._popup.enable();

        this._panel = new PanelBlur(
            new Connections(),
            this._settings,
            this._effects_manager,
            this._pipelines_manager
        );
        this._panel.enable();

        this._overview = new OverviewBlur(
            new Connections(),
            this._settings,
            this._effects_manager,
            this._pipelines_manager
        );
        this._overview.enable();

        this._appfolders = new AppFoldersBlur(
            new Connections(),
            this._settings,
            this._effects_manager
        );
        this._appfolders.enable();
    }

    disable() {
        this._appfolders?.disable();
        this._appfolders = null;

        this._overview?.disable();
        // Separate from disable() upstream too: undoes the
        // WorkspaceAnimationController monkey-patch overview.js's enable()
        // installs, which disable() alone leaves in place.
        this._overview?.restore_patched_proto();
        this._overview = null;

        this._panel?.disable();
        this._panel = null;

        this._popup?.disable();
        this._popup = null;

        this._pipelines_manager?.destroy();
        this._pipelines_manager = null;

        this._effects_manager?.destroy_all();
        this._effects_manager = null;

        this._connections?.disconnect_all();
        this._connections = null;

        this._settings = null;
    }
}
