// @description Keeps you in a call when you are alone in a DM call or inactive in a server.
// @version 0.1.1
// @author Nuckyz
// @original-authors Nuckyz (235834946571337729)
// @platform desktop
// @tags voice
// @ts-check

/*
 * DisableCallIdle for Pandacord, a port of DisableCallIdle
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/disableCallIdle
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors
 *
 * Written in December 2026 for Pandacord's plugin API. It does what the original's description
 * says, but none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

/** @typedef {"dmCall" | "guildAfk"} Timer */
/** @type {Map<Timer, Phoenix.Remover | undefined>} */
const held = new Map();

/** @param {Timer} timer @param {boolean} on */
function set(timer, on) {
  held.get(timer)?.();
  held.delete(timer);
  if (on) held.set(timer, phoenix.ui.disableCallIdle?.(timer));
}

const settings = phoenix.settings.define({
  dms: {
    type: "switch",
    title: "Stay in DM calls",
    description: "Discord leaves after 3 minutes alone",
    default: true,
    onChange: (on) => set("dmCall", on),
  },
  servers: {
    type: "switch",
    title: "Stay in server voice channels",
    description: "Discord moves you to the AFK channel",
    default: true,
    onChange: (on) => set("guildAfk", on),
  },
});
set("dmCall", settings.dms);
set("guildAfk", settings.servers);
