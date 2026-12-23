/*!
 * Daggerheart: Resource Macros
 * 2025 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

export const MODULE_ID = 'daggerheart-fear-macros';
export const FEAR_SETTING_KEY = 'daggerheart.ResourcesFear';

/**
 * Every watched resource and its four triggers.
 * `setting` is the world setting that stores the assigned macro's UUID. Those keys are in users'
 * worlds, so never rename one. Fear's predate the other resources, hence their different pattern.
 * `systemKey` is the resource's key in `actor.system.resources`; Fear is a system setting and has none.
 * `defaultMacro` names the bundled compendium macro that "Get Default Macros" assigns.
 */
export const RESOURCES = {
    fear: {
        label: 'Fear',
        icon: 'fas fa-dragon',
        menu: 'macroConfigMenu',
        menuHint: 'Assign macros to each Fear trigger event.',
        // The compendium has two Fear sets that share macro names; this folder holds the plain one.
        defaultsFolder: 'Fear Chat Message - Simple',
        triggers: {
            increase: { setting: 'macroIncrease', defaultMacro: 'Increase Fear', label: 'Increase Fear', hint: 'Triggered when Fear increases (not at Max).' },
            decrease: { setting: 'macroDecrease', defaultMacro: 'Decrease Fear', label: 'Decrease Fear', hint: 'Triggered when Fear decreases (not 0).' },
            max: { setting: 'macroMaxFear', defaultMacro: 'Fear Max', label: 'Fear Max (System Limit)', hint: 'Triggered instead of Increase when Fear hits Max.' },
            zero: { setting: 'macroZeroFear', defaultMacro: 'Fear Min', label: 'Fear Min (0)', hint: 'Triggered instead of Decrease when Fear reaches 0.' }
        }
    },
    hope: {
        systemKey: 'hope',
        label: 'Hope',
        icon: 'fas fa-sun',
        menu: 'hopeConfigMenu',
        menuHint: 'Assign macros to each Hope trigger event (non-GM player actors only).',
        triggers: {
            increase: { setting: 'hopeIncrease', defaultMacro: 'Increase Hope', label: 'Increase Hope', hint: "Triggered when a player actor's Hope increases (not at Max)." },
            decrease: { setting: 'hopeDecrease', defaultMacro: 'Decrease Hope', label: 'Decrease Hope', hint: "Triggered when a player actor's Hope decreases (not 0)." },
            max: { setting: 'hopeMax', defaultMacro: 'Hope Max', label: 'Hope Max', hint: 'Triggered instead of Increase when Hope reaches its maximum value.' },
            zero: { setting: 'hopeZero', defaultMacro: 'Hope Min', label: 'Hope Zero (0)', hint: 'Triggered instead of Decrease when Hope reaches exactly 0.' }
        }
    },
    stress: {
        systemKey: 'stress',
        label: 'Stress',
        icon: 'fas fa-heart-crack',
        menu: 'stressConfigMenu',
        menuHint: 'Assign macros to each Stress trigger event (non-GM player actors only).',
        triggers: {
            increase: { setting: 'stressIncrease', defaultMacro: 'Increase Stress', label: 'Increase Stress', hint: "Triggered when a player actor's Stress increases (not at Max)." },
            decrease: { setting: 'stressDecrease', defaultMacro: 'Decrease Stress', label: 'Decrease Stress', hint: "Triggered when a player actor's Stress decreases (not 0)." },
            max: { setting: 'stressMax', defaultMacro: 'Stress Max', label: 'Stress Max', hint: 'Triggered instead of Increase when Stress reaches its maximum value.' },
            zero: { setting: 'stressZero', defaultMacro: 'Stress Min', label: 'Stress Zero (0)', hint: 'Triggered instead of Decrease when Stress reaches exactly 0.' }
        }
    },
    hp: {
        systemKey: 'hitPoints',
        label: 'HP',
        icon: 'fas fa-heart-pulse',
        menu: 'hpConfigMenu',
        menuHint: 'Assign macros to each HP trigger event (non-GM player actors only).',
        triggers: {
            increase: { setting: 'hpIncrease', defaultMacro: 'Increase HP', label: 'Increase HP', hint: "Triggered when a player actor's HP increases (not at Max)." },
            decrease: { setting: 'hpDecrease', defaultMacro: 'Decrease HP', label: 'Decrease HP', hint: "Triggered when a player actor's HP decreases (not 0)." },
            max: { setting: 'hpMax', defaultMacro: 'HP Max', label: 'HP Max', hint: 'Triggered instead of Increase when every HP is marked (death move).' },
            zero: { setting: 'hpZero', defaultMacro: 'HP Min', label: 'HP Zero (0)', hint: 'Triggered instead of Decrease when every HP is cleared.' }
        }
    },
    armor: {
        systemKey: 'armor',
        label: 'Armor',
        icon: 'fas fa-shield-halved',
        menu: 'armorConfigMenu',
        menuHint: 'Assign macros to each Armor trigger event (non-GM player actors only).',
        triggers: {
            increase: { setting: 'armorIncrease', defaultMacro: 'Increase Armor', label: 'Increase Armor', hint: 'Triggered when a player actor marks Armor (not at Max).' },
            decrease: { setting: 'armorDecrease', defaultMacro: 'Decrease Armor', label: 'Decrease Armor', hint: 'Triggered when a player actor clears Armor marks (not 0).' },
            max: { setting: 'armorMax', defaultMacro: 'Armor Max', label: 'Armor Max', hint: 'Triggered instead of Increase when all Armor slots are marked.' },
            zero: { setting: 'armorZero', defaultMacro: 'Armor Min', label: 'Armor Zero (0)', hint: 'Triggered instead of Decrease when Armor has no marks left.' }
        }
    }
};
