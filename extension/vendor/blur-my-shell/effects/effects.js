// Trimmed for Porã: upstream blur-my-shell's effects.js registers ~15 GLSL
// pipeline effects (gaussian_blur, noise, color, pixelize, refraction, ...)
// for its custom shader-pipeline system. We only use the two native
// Shell.BlurEffect wrappers plus the corner-rounding shader (chained onto
// the blur actor in blur_surface.js, since Shell.BlurEffect has no
// corner-radius property on this GNOME/Mutter build) — effects_manager.js
// (vendored unmodified) only ever looks at `.class`/`.class.default_params`,
// so the `name`/`description`/`editable_params` metadata (used by upstream's
// preferences UI, which we don't have) is omitted.
import { NativeDynamicBlurEffect } from './native_dynamic_gaussian_blur.js';
import { NativeStaticBlurEffect } from './native_static_gaussian_blur.js';
import { CornerEffect } from './corner.js';

export function get_supported_effects(_ = () => "") {
    return {
        native_dynamic_gaussian_blur: {
            class: NativeDynamicBlurEffect
        },

        native_static_gaussian_blur: {
            class: NativeStaticBlurEffect
        },

        corner: {
            class: CornerEffect
        },
    };
}
