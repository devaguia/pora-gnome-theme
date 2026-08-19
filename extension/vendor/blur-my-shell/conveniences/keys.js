// Matches schemas/org.gnome.shell.extensions.pora-menu-blur.gschema.xml.
// popup's "static-blur"/"pipeline" are still dropped — blur_surface.js
// (adapted) always takes the dynamic-blur path there, and never selects a
// pipeline by name. panel's ARE kept (see the panel bundle below): panel.js
// reverted to upstream's real static-by-default behavior, reusing the same
// Pipeline/PipelinesManager infra overview.js already needed.
// "hacks-level" is kept even though we don't do the level-2 "restart on
// change" upstream does: blur_surface.js's connect_repaints() only runs
// when HACKS_LEVEL === 1, and without it the blur can go stale/flash black
// when the target repaints (e.g. a hover highlight appearing) — see NOTICE.md.
import { Type } from './settings.js';

export const KEYS = [
    {
        // "pipelines" is read by conveniences/pipelines_manager.js (vendored
        // unmodified), which overview.js's Pipeline-based (not DummyPipeline)
        // blur needs — its default value (see the gschema) bundles the two
        // built-in "pipeline_default"/"pipeline_default_rounded" entries.
        component: "general", schemas: [
            { type: Type.B, name: "debug" },
            { type: Type.I, name: "hacks-level" },
            { type: Type.PIPELINES, name: "pipelines" },
        ]
    },
    {
        component: "popup", schemas: [
            { type: Type.B, name: "blur" },
            { type: Type.I, name: "sigma" },
            { type: Type.D, name: "brightness" },
            { type: Type.I, name: "corner-radius" },
            { type: Type.I, name: "menu-corner-radius" },
            { type: Type.I, name: "quick-settings-corner-radius" },
            { type: Type.I, name: "notification-corner-radius" },
            { type: Type.I, name: "osd-corner-radius" },
            { type: Type.I, name: "dialog-corner-radius" },
            { type: Type.B, name: "override-background" },
            { type: Type.B, name: "preserve-shell-theme" },
            { type: Type.I, name: "style-popup" },
        ]
    },
    {
        // "customize", "color", "noise-amount", "noise-lightness" dropped —
        // both the static (Pipeline) and dynamic (DummyPipeline) paths only
        // ever read sigma/brightness/corner-radius, never those.
        component: "panel", schemas: [
            { type: Type.B, name: "blur" },
            { type: Type.B, name: "static-blur" },
            { type: Type.S, name: "pipeline" },
            { type: Type.I, name: "sigma" },
            { type: Type.D, name: "brightness" },
            { type: Type.I, name: "corner-radius" },
            { type: Type.B, name: "unblur-in-overview" },
            { type: Type.B, name: "force-light-text" },
            { type: Type.B, name: "override-background" },
            { type: Type.I, name: "style-panel" },
            { type: Type.B, name: "override-background-dynamically" },
            { type: Type.I, name: "override-background-dynamically-mode" },
            { type: Type.B, name: "gradient-panel" },
            { type: Type.I, name: "gradient-panel-mode" },
        ]
    },
    {
        // Read by panel.js's connect_to_overview() for compatibility with
        // the separate hidetopbar@mathieu.bidon.ca extension.
        component: "hidetopbar", schemas: [
            { type: Type.B, name: "compatibility" },
        ]
    },
    {
        // Read by panel.js's blur_dtp_panels() for compatibility with the
        // separate Dash to Panel extension.
        component: "dash-to-panel", schemas: [
            { type: Type.B, name: "blur-original-panel" },
        ]
    },
    {
        component: "overview", schemas: [
            { type: Type.B, name: "blur" },
            { type: Type.S, name: "pipeline" },
            { type: Type.I, name: "style-components" },
        ]
    },
    {
        // Not a ported component yet (see NOTICE.md/README's roadmap) — only
        // here because overview.js's workspace-switch animation patch reads
        // these two keys directly. Both default to upstream's values so that
        // code path stays a no-op (BLUR: false) until applications.js lands.
        component: "applications", schemas: [
            { type: Type.B, name: "blur" },
            { type: Type.AS, name: "blacklist" },
        ]
    },
    {
        // "customize", "color", "noise-amount", "noise-lightness" dropped —
        // appfolders.js applies Shell.BlurEffect directly (no Pipeline), so
        // only sigma/brightness/style-dialogs are ever read.
        component: "appfolder", schemas: [
            { type: Type.B, name: "blur" },
            { type: Type.I, name: "sigma" },
            { type: Type.D, name: "brightness" },
            { type: Type.I, name: "style-dialogs" },
        ]
    },
];
