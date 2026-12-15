// @description Shows how long you have been in a voice call, above your account at the bottom left.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author V
// @original-authors V (343383572805058560)
// @platform desktop
// @tags voice
// @permissions gateway, discord
// @ts-check

/*
 * CallTimer for Pandacord, a port of CallTimer
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/callTimer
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

/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user?.id ?? null;
});

/** @type {string | null} */
let channel = null;
let started = 0;
const panel = phoenix.ui.addUserPanel({ title: "In call" });
panel.update(null);

/** @param {number} ms */
function clock(ms) {
  const seconds = Math.floor(ms / 1000);
  const pad = (/** @type {number} */ value) => String(value).padStart(2, "0");
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return hours ? `${hours}:${pad(minutes)}:${pad(seconds % 60)}` : `${minutes}:${pad(seconds % 60)}`;
}

/** Counts until the call that began at `since` is over. @param {number} since */
async function count(since) {
  while (started === since) {
    const passed = Date.now() - since;
    panel.update({ title: "In call", subtitle: clock(passed) });
    await phoenix.sleep(1000 - (passed % 1000));
  }
}

/** @param {unknown} payload */
function follow(payload) {
  const state = /** @type {{ user_id?: string, channel_id?: string | null }} */ (payload);
  if (!me || state.user_id !== me || (state.channel_id ?? null) === channel) return;
  channel = state.channel_id ?? null;
  started = channel ? Date.now() : 0;
  if (channel) count(started);
  else panel.update(null);
}

const states = phoenix.gateway.voiceStateUpdate;
if (states) phoenix.on(states, follow);
phoenix.onUnload(() => {
  started = 0;
});
