# Daggerheart: Resource Macros

When the GM gains Fear or a player marks Hit Points, the only sign is a number changing on a sheet or in the corner of the screen, and the table often misses it.

Daggerheart: Resource Macros runs a macro of your choice whenever Fear, or a character's Hope, Stress, Hit Points or Armor, goes up, goes down, fills up or empties. The bundled macros post a chat card such as "+2 Fear" or "HP Maxed!", and you can write your own to play a sound, show an image or do anything else a macro can do.

<p align="center">
  <img width="400" src="docs/simplechat.webp" alt="A Fear chat card posted when Fear changes">
</p>


[![Buy Me a Coffee](https://img.shields.io/badge/Buy_Me_a_Coffee-Donate-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/mestredigital) [![More Modules](https://img.shields.io/badge/Foundry%20VTT-More%20Modules-red?style=for-the-badge&logo=gamepad)](https://mestredigital.online/pages/projetos-en)

## What it watches

The module watches five resources. Fear is global; the other four are watched on every player-owned character.

- Fear, the GM's global resource.
- Hope.
- Stress.
- Hit Points.
- Armor, counted as all the marks a character has, on the equipped armor and on anything else that grants Armor Score, such as a shield.

Each resource has four triggers (increase, decrease, max and zero), and you assign a separate macro to each one. Fear Max uses the maximum Fear set in the system's Homebrew settings.

The module also adds `Resource.Message()`, a function you can call inside any macro to send a styled Daggerheart chat card, with optional text, background image and sound.

## Getting started

The module includes a compendium named **Resource Macros** with example macros for every trigger.

1. Import the macros from the **Resource Macros** compendium into your world, or leave them in the compendium. Macros don't need to be in your world to be assigned.
2. Open **Module Settings** and click **Configure Fear Macros** (or the Hope, Stress, HP or Armor button).
3. Click **Get Default Macros** in each dialog to assign the bundled examples to every slot at once, or drag your own macros into individual slots.

<p align="center">
  <img width="400" src="docs/macros.webp" alt="Macros Example">
</p>

## Triggers

Each configuration dialog in **Module Settings** has four slots, listed below with the names shown in the dialog. The **Get Default Macros** button fills all four with the compendium examples, so drag-and-drop is only needed for your own macros. When a change reaches the maximum or zero, only the Max or Zero macro runs, not Increase or Decrease.

### Fear

| Slot | When it runs |
| :--- | :--- |
| **Increase Fear** | Fear goes up but does not reach the maximum. |
| **Decrease Fear** | Fear goes down but does not reach 0. |
| **Fear Max (System Limit)** | Fear reaches the maximum value set in the system settings. |
| **Fear Min (0)** | Fear reaches 0. |

### Hope

| Slot | When it runs |
| :--- | :--- |
| **Increase Hope** | A character's Hope goes up but does not reach the maximum. |
| **Decrease Hope** | A character's Hope goes down but does not reach 0. |
| **Hope Max** | Hope reaches the character's maximum. |
| **Hope Zero (0)** | Hope reaches 0. |

### Stress

Stress counts the Stress a character has marked.

| Slot | When it runs |
| :--- | :--- |
| **Increase Stress** | A character marks Stress but does not mark all of it. |
| **Decrease Stress** | A character clears Stress but still has some marked. |
| **Stress Max** | Every Stress slot is marked. |
| **Stress Zero (0)** | All Stress is cleared. |

### HP

Hit Points count the Hit Points a character has marked, so taking damage makes the value go up.

| Slot | When it runs |
| :--- | :--- |
| **Increase HP** | A character marks Hit Points but does not mark all of them. |
| **Decrease HP** | A character clears Hit Points but still has some marked. |
| **HP Max** | Every Hit Point is marked, the point where the character makes a death move. |
| **HP Zero (0)** | All Hit Points are cleared. |

### Armor

Armor counts every Armor mark a character has: the ones on the equipped armor and the ones on anything else that grants Armor Score, such as a shield. The maximum is the character's Armor Score. Equipping or removing something with marks on it changes the total but runs no macro.

| Slot | When it runs |
| :--- | :--- |
| **Increase Armor** | A character marks Armor but does not mark every slot. |
| **Decrease Armor** | A character clears Armor marks but still has some. |
| **Armor Max** | Every Armor slot is marked. |
| **Armor Zero (0)** | All Armor marks are cleared. |

The macros run on one client only, the active GM's, so an effect never plays twice. Hope, Stress, HP and Armor macros receive the `actor` variable in scope, so the macro can refer to the character whose resource changed. Every trigger, Fear included, also receives `newValue`, `previousValue`, `delta` and `max`, so the macro can report the real amount changed. See [docs/WIKI.md](docs/WIKI.md#macro-scope-variables) for details.

<p align="center">
  <img width="600" src="docs/settings.webp" alt="Settings Example">
</p>

## Resource.Message(), the chat card API

`Resource.Message()` can be used inside any macro to send a styled Daggerheart chat card to all players.

The full documentation is in [docs/WIKI.md](docs/WIKI.md).

A card with only a header, for a short announcement:
```js
Resource.Message({ header: "-1 Fear" });
```

## Installation

Install it from the Foundry VTT module browser, or use this manifest link in the **Install Module** dialog:

```js
https://github.com/brunocalado/daggerheart-fear-macros/releases/latest/download/module.json
```

It requires Foundry VTT 14 and version 2.14.1 or later of the Daggerheart system.

## Changelog

The full history of changes is in the [CHANGELOG](CHANGELOG.md).

## ⚖️ License

Code license at [LICENSE](LICENSE).

This module is an independent project and is not affiliated with the official Daggerheart system creators.
# 🧰 My Daggerheart Modules

| Module | Description |
| :--- | :--- |
| 💀 [**Adversary Manager**](https://github.com/brunocalado/daggerheart-advmanager) | Scale adversaries instantly and build balanced encounters. |
| 🖼️ [**Art Mapper**](https://github.com/brunocalado/dh-assets) | Automatically assigns artwork to system compendiums, actors, tokens, and custom module content — keeping your visuals organized and up to date. |
| 💥 [**Critical**](https://github.com/brunocalado/daggerheart-critical) | Animated criticals. |
| 💠 [**Custom Stat Tracker**](https://github.com/brunocalado/dh-new-stat-tracker) | Add custom trackers to actors. |
| ☠️ [**Death Moves**](https://github.com/brunocalado/daggerheart-death-moves) | Enhances the Death Move moment with a dramatic interface and full automation. |
| 📏 [**Distances**](https://github.com/brunocalado/daggerheart-distances) | Visualizes combat ranges with customizable rings and hover calculations. |
| 📦 [**Extra Content**](https://github.com/brunocalado/daggerheart-extra-content) | Homebrew content pack. |
| 😱 [**Fear Tracker**](https://github.com/brunocalado/daggerheart-fear-tracker) | Adds an animated slider bar with configurable fear tokens to the UI. |
| 🧟 [**Horde**](https://github.com/brunocalado/dh-horde) | Explode single horde tokens into dozens of individual tokens and manage their movement and stats automatically. |
| 🎁 [**Mystery Box**](https://github.com/brunocalado/dh-mystery-box) | Introduces mystery box mechanics for random loot and surprises. |
| 📝 [**Nice Sheets**](https://github.com/brunocalado/dh-nice-sheets) | An alternative character sheet with a resource sidebar, ranked trait plaques, and the character's art filling the background. |
| ⚡ [**Quick Actions**](https://github.com/brunocalado/daggerheart-quickactions) | Quick access to common mechanics like Falling Damage, Downtime, etc. |
| 📜 [**Quick Rules**](https://github.com/brunocalado/daggerheart-quickrules) | Fast and accessible reference guide for the core rules. |
| 🤖 [**Resource Macros**](https://github.com/brunocalado/daggerheart-fear-macros) | Automatically executes macros when the Fear, Hope, Stress, HP, or Armor resources change. |
| 🎲 [**Stats**](https://github.com/brunocalado/daggerheart-stats) | Tracks dice rolls from GM and Players. |
| 🧠 [**Stats Toolbox**](https://github.com/brunocalado/dh-statblock-importer) | Import actors using a statblock. |
| 🛒 [**Store**](https://github.com/brunocalado/daggerheart-store) | A dynamic, interactive, and fully configurable in-game store. |
| 🔍 [**Unidentified**](https://github.com/brunocalado/dh-unidentified) | Obfuscates item names and descriptions until they are identified by the players. |
| 🌌 [**Void**](https://github.com/brunocalado/the-void-unofficial) | Unofficial module that brings The Void playtesting content — experimental classes, subclasses, ancestries, communities, adversaries, loot, weapons, and more. |

# 🗺️ Adventures

| Adventure | Description |
| :--- | :--- |
| ✨ [**I Wish**](https://github.com/brunocalado/i-wish-daggerheart-adventure) | A wealthy merchant is cursed; one final expedition may be the only hope. |
| 💣 [**Suicide Squad**](https://github.com/brunocalado/suicide-squad-daggerheart-adventure) | Criminals forced to serve a ruthless master in a land on the brink of war. |
