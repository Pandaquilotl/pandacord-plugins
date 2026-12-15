// @description Hides Discord's shop, Nitro, quest and gift buttons.
// @version 0.1.1
// @author Leon135, prism, Kyuuhachi, SomeAspy
// @original-authors Leon135 (309275452231385088), prism (390884143749136386), Kyuuhachi (236588665420251137), SomeAspy (516750892372852754)
// @platform desktop
// @tags interface
// @ts-check

/*
 * Declutter for Pandacord, a port of Declutter
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/declutter
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Written in December 2026 for Pandacord's plugin API. It does what the original's description
 * says, but none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

/** @type {Map<string, Phoenix.Remover>} */
const held = new Map();

/** @param {string} part @param {boolean} on */
function set(part, on) {
  held.get(part)?.();
  held.delete(part);
  if (on) held.set(part, phoenix.ui.hide(part));
}

const settings = phoenix.settings.define({
  gift: { type: "switch", title: "Hide the gift button in the message box", default: true, onChange: (on) => set("composer.gift", on) },
  nitro: { type: "switch", title: "Hide Nitro in the DM list", default: true, onChange: (on) => set("dm.nitro", on) },
  shop: { type: "switch", title: "Hide Shop in the DM list", default: true, onChange: (on) => set("dm.shop", on) },
  quests: { type: "switch", title: "Hide Quests in the DM list", default: true, onChange: (on) => set("dm.quests", on) },
});
set("composer.gift", settings.gift);
set("dm.nitro", settings.nitro);
set("dm.shop", settings.shop);
set("dm.quests", settings.quests);
