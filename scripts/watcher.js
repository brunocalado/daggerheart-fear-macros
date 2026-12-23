/*!
 * Daggerheart: Resource Macros
 * 2025 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { FEAR_SETTING_KEY, RESOURCES } from './constants.js';
import { triggerMacro } from './helpers.js';

/** Resources written straight to the actor. Armor is a total the system derives from its sources. */
const DIRECT_RESOURCES = ['hope', 'stress', 'hp'];

/**
 * How long an actor's armor must stay unchanged before it is reported.
 * The system writes each armor source in its own database update, so clearing the marks of an armor
 * and a shield arrives as two hooks; 50 to 210 ms apart was measured on a local server. The hook of an
 * effect that sits on an item also runs before the actor is prepared again, with the old total.
 */
const ARMOR_SETTLE_MS = 300;

/** @type {number|null} */
let previousFear = null;

/**
 * Last known prepared values of each world actor, keyed by RESOURCES id.
 * @type {WeakMap<Actor, Record<string, number|undefined>>}
 */
const snapshots = new WeakMap();

/** Actors that changed less than ARMOR_SETTLE_MS ago. @type {Map<Actor, {timer: number, marked: boolean}>} */
const settling = new Map();

/**
 * Remember every current value and start watching for changes. Call once, from `ready`, on GM clients
 * only: trigger macros run on the active GM's client, and any GM can become the active one.
 * @returns {void}
 */
export function startWatching() {
    previousFear = readFear().value;

    // Every actor, not just the player-owned ones: an actor given to a player later needs its
    // previous values too. Ownership is checked when a change is reported.
    for (const actor of game.actors) snapshots.set(actor, readValues(actor));

    // A world setting has no document until its first change, which therefore creates one.
    Hooks.on('createSetting', onFearSetting);
    Hooks.on('updateSetting', onFearSetting);

    Hooks.on('createActor', actor => snapshots.set(actor, readValues(actor)));
    Hooks.on('updateActor', onUpdateActor);

    Hooks.on('updateItem', (item, changes) => settle(
        item.actor,
        item.type === 'armor' && item.system.equipped && changes.system?.armor?.current !== undefined
    ));
    Hooks.on('updateActiveEffect', (effect, changes) => settle(
        effect.actor,
        !!changes.system?.changes?.some(change => change.type === 'armor')
    ));
    for (const hook of ['createItem', 'deleteItem', 'createActiveEffect', 'deleteActiveEffect']) {
        Hooks.on(hook, document => settle(document.actor, false));
    }
}

/**
 * Pick the trigger for a change. Reaching a limit wins over the direction of the change.
 * @param {number} value
 * @param {number} previous
 * @param {number} max
 * @returns {"increase"|"decrease"|"max"|"zero"}
 */
function classify(value, previous, max) {
    if (max > 0 && value >= max) return 'max';
    if (value <= 0) return 'zero';
    return value > previous ? 'increase' : 'decrease';
}

/**
 * Read Fear within its limits. The system lets a GM's client store a value past them and corrects
 * the maximum with a second update, which would otherwise report the same limit twice.
 * @returns {{value: number, max: number}}
 */
function readFear() {
    const [namespace, key] = FEAR_SETTING_KEY.split('.');
    const max = game.system.settings.homebrew.maxFear;
    return { value: Math.clamp(Number(game.settings.get(namespace, key)), 0, max), max };
}

/**
 * @param {Setting} setting
 * @returns {void}
 */
function onFearSetting(setting) {
    if (setting.key !== FEAR_SETTING_KEY) return;

    const { value, max } = readFear();
    const previous = previousFear;
    previousFear = value;
    if (value === previous) return;
    triggerMacro('fear', classify(value, previous, max), {
        newValue: value, previousValue: previous, delta: value - previous, max
    });
}

/**
 * Read an actor's prepared values, which the system keeps between 0 and the maximum. The raw values
 * in an update can be past them. A resource its actor type lacks is undefined.
 * @param {Actor} actor
 * @returns {Record<string, number|undefined>}
 */
function readValues(actor) {
    const values = {};
    for (const [id, { systemKey }] of Object.entries(RESOURCES)) {
        if (systemKey) values[id] = actor.system.resources?.[systemKey]?.value;
    }
    return values;
}

/**
 * Trigger the macro for one resource of an actor, if its value differs from the remembered one.
 * @param {Actor} actor
 * @param {string} id - A key of RESOURCES that has a `systemKey`
 * @returns {void}
 */
function report(actor, id) {
    if (actor.pack || !actor.hasPlayerOwner) return;

    const previous = snapshots.get(actor)?.[id];
    if (previous === undefined) return;

    const { value, max } = actor.system.resources[RESOURCES[id].systemKey];
    if (value === previous) return;
    triggerMacro(id, classify(value, previous, max), {
        actor, newValue: value, previousValue: previous, delta: value - previous, max
    });
}

/**
 * @param {Actor} actor
 * @param {object} changes
 * @returns {void}
 */
function onUpdateActor(actor, changes) {
    const written = changes.system?.resources;
    for (const id of DIRECT_RESOURCES) {
        // Only a written value counts: a lower maximum also moves the prepared one.
        if (written?.[RESOURCES[id].systemKey]?.value !== undefined) report(actor, id);
    }

    // Armor keeps its remembered value, which settle() still has to compare against.
    snapshots.set(actor, { ...readValues(actor), armor: snapshots.get(actor)?.armor });
    settle(actor, false);
}

/**
 * Wait until an actor stops changing, then report its armor if marks were written, and remember every
 * value. Equipping a shield moves the armor total and an effect can move a maximum, and with it the
 * prepared value of any resource; neither is reported, but the next change must start from there.
 * @param {Actor|null} actor - Null for an item or effect outside an actor
 * @param {boolean} marked - Whether this change wrote armor marks
 * @returns {void}
 */
function settle(actor, marked) {
    if (!actor) return;

    const pending = settling.get(actor);
    clearTimeout(pending?.timer);
    marked ||= pending?.marked ?? false;

    const timer = setTimeout(() => {
        settling.delete(actor);
        if (marked) report(actor, 'armor');
        snapshots.set(actor, readValues(actor));
    }, ARMOR_SETTLE_MS);
    settling.set(actor, { timer, marked });
}
