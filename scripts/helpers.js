/*!
 * Daggerheart: Resource Macros
 * 2025 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID } from './constants.js';

/**
 * Resolve the UUID of one of this module's bundled example macros, by name.
 * Backs each config app's "Get Default Macros" button, which auto-assigns the
 * compendium's example macros instead of requiring manual drag-and-drop.
 * @param {string} macroName    - Exact name of the macro document (e.g. "Increase Hope")
 * @param {string} [folderName] - Disambiguates duplicate names — Fear ships two "Increase Fear"
 *                                macros (a plain one and a flavor-text one) in different folders.
 * @returns {Promise<string|null>} A resolvable UUID, or null if no compendium macro matched.
 */
export async function findDefaultMacroUuid(macroName, folderName = null) {
    const pack = game.packs.get(`${MODULE_ID}.daggerheart-fear-macros`);
    if (!pack) return null;

    const index = await pack.getIndex({ fields: ['folder'] });
    const candidates = index.filter(e => e.name === macroName);
    if (candidates.length === 0) return null;

    const entry = folderName
        ? (candidates.find(e => pack.folders.get(e.folder)?.name === folderName) ?? candidates[0])
        : candidates[0];

    return `Compendium.${pack.collection}.Macro.${entry._id}`;
}

/**
 * Transient actor context set by triggerMacro() before executing a Hope macro.
 * buildResourceMessage() consumes this as an automatic fallback so macros do not
 * need to pass `actor` explicitly. Cleared in a finally block after execution.
 * @type {Actor|null}
 */
let _macroActorContext = null;

/**
 * Resolve the stored macro UUID and execute it.
 * fromUuid works for both world macros and compendium macros in v14.
 * @param {string} settingKey - One of the macro setting keys (e.g. macroIncrease, hopeMax)
 * @param {object} [scope={}] - Optional scope injected into the macro's execution context.
 *                              Fear/Hope/Stress/HP/Armor triggers pass { newValue, previousValue, delta, max }
 *                              so the macro can report the real amount changed instead of a static string.
 *                              Hope/Stress/HP/Armor triggers additionally pass { actor } (Armor: the equipped
 *                              armor item's owning actor) so the script can use it as a local variable and
 *                              pass it to Resource.Message() to derive the correct chat speaker.
 * @returns {Promise<void>}
 */
export async function triggerMacro(settingKey, scope = {}) {
    // Every GM client watches the update hooks (so each keeps its previous-value cache
    // current), but only the designated active GM runs the macro. With a GM and an
    // Assistant GM both online, an isGM check alone would post every card twice.
    if (game.user !== game.users.activeGM) return;

    const uuid = game.settings.get(MODULE_ID, settingKey);
    if (!uuid) return;

    const macro = await fromUuid(uuid).catch(() => null);

    if (!macro || macro.documentName !== 'Macro') {
        ui.notifications.warn(`${MODULE_ID} | Macro not found for UUID: ${uuid}`);
        return;
    }

    try {
        // Expose actor context so buildResourceMessage() can derive the correct
        // speaker and author automatically, even if the macro script does not
        // pass actor to Resource.Message() explicitly.
        _macroActorContext = scope.actor || null;
        await macro.execute(scope);
    } catch (err) {
        console.error(`${MODULE_ID} | Macro execution error:`, err);
    } finally {
        _macroActorContext = null;
    }
}

/**
 * Builds and sends a styled Daggerheart chat card to all clients.
 * Optionally plays a broadcast sound.
 * Called via the public Resource.Message() API.
 *
 * @param {object}     options
 * @param {string}     options.header          - Required. Title text displayed in the card header.
 * @param {string}     [options.text]          - Optional. Body message text. If omitted, only the header is rendered.
 * @param {string}     [options.image]         - Optional. Background image path for the body. Only used when text is provided.
 * @param {string}     [options.sound]         - Optional. Path to audio file to broadcast to all clients.
 * @param {number}     [options.volume=0.8]    - Optional. Playback volume (0.0–1.0). Defaults to 0.8.
 * @param {Actor|null} [options.actor=null]    - Optional. When provided, derives the chat speaker from this actor
 *                                              via ChatMessage.getSpeaker(), showing the character name and active token.
 *                                              Hope macros receive this automatically via macro.execute(scope).
 *                                              Omit for Fear messages (speaker falls back to { alias: header }).
 * @returns {Promise<void>}
 */
export async function buildResourceMessage({ header, text, image, sound, volume = 0.8, actor = null } = {}) {
    if (!header) {
        console.warn(`${MODULE_ID} | Resource.Message() called without a required "header" parameter.`);
        return;
    }

    let content;

    if (text) {
        // Full card: header + body with optional background image
        const backgroundStyle = image
            ? `background-image: url('${image}'); background-repeat: no-repeat; background-position: center; background-size: cover;`
            : `background: #1a1a1a;`;

        content = `
<div class="chat-card" style="border: 2px solid #C9A060; border-radius: 8px; overflow: hidden;">
    <header class="card-header flexrow" style="background: #191919 !important; padding: 8px; border-bottom: 2px solid #C9A060;">
        <h3 class="noborder" style="margin: 0; font-weight: bold; color: #C9A060 !important; font-family: 'Aleo', serif; text-align: center; text-transform: uppercase; letter-spacing: 1px; width: 100%;">
            ${header}
        </h3>
    </header>
    <div class="card-content" style="${backgroundStyle} padding: 20px; min-height: 150px; display: flex; align-items: center; justify-content: center; text-align: center; position: relative;">
        <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); z-index: 0;"></div>
        <span style="color: #ffffff !important; font-size: 1.3em; font-weight: bold; text-shadow: 0px 0px 8px #000000; position: relative; z-index: 1; font-family: 'Lato', sans-serif; line-height: 1.4;">
            ${text}
        </span>
    </div>
</div>`;
    } else {
        // Header-only card
        content = `
<div class="chat-card" style="border: 2px solid #C9A060; border-radius: 8px; overflow: hidden;">
    <header class="card-header flexrow" style="background: #191919 !important; padding: 12px 8px; display: flex; align-items: center;">
        <h3 class="noborder" style="margin: 0; font-weight: bold; color: #C9A060 !important; font-family: 'Aleo', serif; text-align: center; text-transform: uppercase; letter-spacing: 1.5px; width: 100%; border: none;">
            ${header}
        </h3>
    </header>
</div>`;
    }

    // Resolve actor: explicit param takes priority, then the transient context
    // injected by triggerMacro() for Hope macros. Fear macros have neither.
    const effectiveActor = actor || _macroActorContext;

    // Actor-bound messages take the speaker from the actor (and its token when it is a
    // synthetic token actor), so the card shows the character's name, not a user's.
    // Fear messages fall back to the header alias since they have no associated actor.
    const speaker = effectiveActor
        ? ChatMessage.getSpeaker({ actor: effectiveActor, token: effectiveActor.token })
        : { alias: header };

    const messageData = { content, speaker };

    // The macro runs on the GM client, so `author` would default to the GM. Attribute
    // the card to the actor's player only when that player is unambiguous: the one who
    // has it assigned as their character, else the sole non-GM owner. With several
    // owners (e.g. "All Players = Owner") there is no right answer, so the GM keeps it.
    if (effectiveActor) {
        const author = resolveActorAuthor(effectiveActor);
        if (author) messageData.author = author.id;
    }

    await ChatMessage.create(messageData);

    // Play sound broadcast to all connected clients — independent of card rendering mode
    if (sound) {
        foundry.audio.AudioHelper.play({
            src: sound,
            volume: Number(volume) || 0.8,
            loop: false
        }, true);
    }
}

/**
 * Pick the player a chat card about this actor should be attributed to.
 * `user.character` is checked whether or not that user is online, because the
 * message is created by the GM on the player's behalf.
 * @param {Actor} actor
 * @returns {User|null} The player, or null when none is unambiguous.
 */
function resolveActorAuthor(actor) {
    const assigned = game.users.find(u => !u.isGM && u.character?.id === actor.id);
    if (assigned) return assigned;

    const owners = game.users.filter(u => !u.isGM && actor.testUserPermission(u, "OWNER"));
    return owners.length === 1 ? owners[0] : null;
}
