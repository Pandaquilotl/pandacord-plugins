// @description Hides the number badges for friend requests and message requests.
// @version 0.1.1
// @author amia
// @original-authors amia (142007603549962240)
// @platform desktop
// @tags interface, friends
// @ts-check

/*
 * NoPendingCount for Pandacord, a port of NoPendingCount
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/noPendingCount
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

/** @typedef {"friendRequests" | "messageRequests"} Count */
/** @type {Map<Count, Phoenix.Remover | undefined>} */
const held = new Map();

/** @param {Count} count @param {boolean} on */
function set(count, on) {
  held.get(count)?.();
  held.delete(count);
  if (on) held.set(count, phoenix.ui.hideCount?.(count));
}

const settings = phoenix.settings.define({
  friends: { type: "switch", title: "Hide the friend request count", default: true, onChange: (on) => set("friendRequests", on) },
  messages: { type: "switch", title: "Hide the message request count", default: true, onChange: (on) => set("messageRequests", on) },
});
set("friendRequests", settings.friends);
set("messageRequests", settings.messages);
