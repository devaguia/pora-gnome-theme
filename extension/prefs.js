import { ExtensionPreferences } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

import { Settings } from './vendor/blur-my-shell/conveniences/settings.js';
import { KEYS } from './vendor/blur-my-shell/conveniences/keys.js';

import { PanelPrefs } from './preferences/panel.js';
import { PopupPrefs } from './preferences/popup.js';
import { OverviewPrefs } from './preferences/overview.js';
import { OtherPrefs } from './preferences/other.js';

// Porã's own trimmed prefs entry point, modeled on blur-my-shell's own
// src/prefs.js (GPLv3, see NOTICE.md). Upstream also builds a
// PipelinesManager here and passes it (plus its "Pipelines" editor page)
// into every page's constructor so each one can embed a PipelineChooseRow.
// We don't support arbitrary shader pipelines or a pipeline picker (only
// the built-in "pipeline_default" is ever used), so none of that is
// ported — pages only need the Settings wrapper.
export default class PoraMenuBlurPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const preferences = new Settings(KEYS, this.getSettings());

        window.add(new PanelPrefs(preferences));
        window.add(new PopupPrefs(preferences));
        window.add(new OverviewPrefs(preferences));
        window.add(new OtherPrefs(preferences));

        window.search_enabled = true;
    }
}
