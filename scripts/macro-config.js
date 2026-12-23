/*!
 * Daggerheart: Resource Macros
 * 2025 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID, RESOURCES } from './constants.js';
import { findDefaultMacroUuid } from './helpers.js';

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * Dialog that assigns macros (by UUID) to the four triggers of one resource.
 * Opened from Module Settings, through the per-resource classes made by createMacroConfig().
 */
class ResourceMacroConfig extends HandlebarsApplicationMixin(ApplicationV2) {
    /** The RESOURCES entry this dialog edits. Set by createMacroConfig(). */
    static RESOURCE = null;

    static DEFAULT_OPTIONS = {
        classes: [MODULE_ID],
        position: { width: 480 },
        actions: {
            assignDefaults: ResourceMacroConfig.#onAssignDefaults,
            clearMacro: ResourceMacroConfig.#onClearMacro
        }
    };

    static PARTS = {
        form: { template: `modules/${MODULE_ID}/templates/macro-config.hbs` }
    };

    /** @override */
    async _prepareContext(options) {
        const triggers = Object.values(this.constructor.RESOURCE.triggers);
        const slots = await Promise.all(triggers.map(async ({ setting, label, hint }) => {
            const uuid = game.settings.get(MODULE_ID, setting);
            const macro = uuid ? await fromUuid(uuid).catch(() => null) : null;
            return { setting, label, hint, macroName: macro?.name };
        }));
        return { slots };
    }

    /** @override */
    async _onRender(context, options) {
        await super._onRender(context, options);
        new foundry.applications.ux.DragDrop.implementation({
            dropSelector: '.fmc-drop-zone',
            callbacks: {
                // The browser hides the dragged data until the drop, so any drag highlights the slot
                // and #onDrop is what checks for a Macro.
                dragover: event => event.currentTarget.classList.add('drag-over'),
                dragleave: event => event.currentTarget.classList.remove('drag-over'),
                drop: this.#onDrop.bind(this)
            }
        }).bind(this.element);
    }

    /**
     * Assign the dropped Macro to the slot it was dropped on.
     * @param {DragEvent} event
     */
    async #onDrop(event) {
        // Read before the first await: the browser clears currentTarget once the handler yields.
        const slot = event.currentTarget;
        slot.classList.remove('drag-over');

        const data = foundry.applications.ux.TextEditor.implementation.getDragEventData(event);
        if (data.type !== 'Macro') {
            ui.notifications.warn('Only Macros can be dropped here.');
            return;
        }

        const macro = await fromUuid(data.uuid).catch(() => null);
        if (macro?.documentName !== 'Macro') {
            ui.notifications.warn('Could not resolve the dropped document as a Macro.');
            return;
        }

        await game.settings.set(MODULE_ID, slot.dataset.setting, macro.uuid);
        this.render();
    }

    /**
     * Assign the bundled compendium macros to all four slots.
     * @this {ResourceMacroConfig}
     */
    static async #onAssignDefaults() {
        const { triggers, defaultsFolder } = this.constructor.RESOURCE;

        let missing = 0;
        for (const { setting, defaultMacro } of Object.values(triggers)) {
            const uuid = await findDefaultMacroUuid(defaultMacro, defaultsFolder);
            if (uuid) await game.settings.set(MODULE_ID, setting, uuid);
            else missing++;
        }
        if (missing > 0) {
            ui.notifications.warn(`${MODULE_ID} | Could not find ${missing} default macro(s) — is the "Resource Macros" compendium still present?`);
        }

        this.render();
    }

    /**
     * Empty the slot the clicked button belongs to.
     * @this {ResourceMacroConfig}
     * @param {PointerEvent} event
     * @param {HTMLElement} target - The clear button
     */
    static async #onClearMacro(event, target) {
        await game.settings.set(MODULE_ID, target.closest('[data-setting]').dataset.setting, '');
        this.render();
    }
}

/**
 * Make the dialog class for one resource. A settings menu instantiates its `type` without
 * arguments, so each resource needs a class of its own.
 * @param {string} id - A key of RESOURCES
 * @returns {typeof ResourceMacroConfig}
 */
export function createMacroConfig(id) {
    const resource = RESOURCES[id];
    return class extends ResourceMacroConfig {
        static RESOURCE = resource;

        static DEFAULT_OPTIONS = {
            id: `${id}-macro-config`,
            window: { title: `Daggerheart: ${resource.label} Macro Configuration` }
        };
    };
}
