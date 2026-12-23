/*!
 * Daggerheart: Resource Macros
 * 2025 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID, RESOURCES } from './constants.js';
import { createMacroConfig } from './macro-config.js';
import { initializeFearCache } from './fear.js';
import { initializeHopeCache } from './hope.js';
import { initializeStressCache } from './stress.js';
import { initializeHpCache } from './hp.js';
import { initializeArmorCache } from './armor.js';
import { buildResourceMessage } from './helpers.js';

Hooks.once('init', () => {
    for (const [id, resource] of Object.entries(RESOURCES)) {
        // Macro UUIDs, edited through the menu below and hidden from the settings list.
        for (const { setting } of Object.values(resource.triggers)) {
            game.settings.register(MODULE_ID, setting, {
                scope: 'world', config: false, type: String, default: ''
            });
        }

        game.settings.registerMenu(MODULE_ID, resource.menu, {
            name: `Configure ${resource.label} Macros`,
            label: `Configure ${resource.label} Macros`,
            hint: resource.menuHint,
            icon: resource.icon,
            type: createMacroConfig(id),
            restricted: true
        });
    }
});

Hooks.once('ready', async () => {
    initializeFearCache();
    initializeHopeCache();
    initializeStressCache();
    initializeHpCache();
    initializeArmorCache();

    if (!game.user.isGM) return;
    await migrateFearMacroNames();

    // --- Public API ---
    // Exposed on globalThis so macros can call Resource.Message() without imports.
    // Defined here (ready) to ensure game context is available at call time.
    globalThis.Resource = {
        /**
         * Send a styled Daggerheart chat card and optionally play a broadcast sound.
         * @param {object} options - See buildResourceMessage() for full parameter docs.
         * @returns {Promise<void>}
         */
        Message: (options) => buildResourceMessage(options)
    };
});

/**
 * Convert Fear macros stored by display name, as early versions did, to UUIDs.
 * Only Fear existed back then. A UUID always has a '.', a stored name is taken as one without.
 * @returns {Promise<void>}
 */
async function migrateFearMacroNames() {
    for (const { setting } of Object.values(RESOURCES.fear.triggers)) {
        const stored = game.settings.get(MODULE_ID, setting);
        if (!stored || stored.includes('.')) continue;

        const macro = game.macros.getName(stored);
        if (!macro) continue;
        await game.settings.set(MODULE_ID, setting, macro.uuid);
        console.log(`${MODULE_ID} | Migrated setting "${setting}" from name "${stored}" to UUID.`);
    }
}
