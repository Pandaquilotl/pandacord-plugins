// @description Jumps to the very first or the newest message of a channel.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Samwich, thororen
// @original-authors Samwich (976176454511509554), thororen (848339671629299742)
// @platform desktop
// @tags chat
// @permissions gateway, discord
// @ts-check

/*
 * JumpTo for Pandacord, a port of JumpTo
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/jumpTo
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Written in December 2026 for Pandacord's plugin API. It follows the original's description, but
 * none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

/** Cache keys hold ids padded to 20 digits. @param {string} id */
const pad = (id) => id.padStart(20, "0");

/** The server `channel` is in, or null for a DM. @param {string} channel */
async function serverOf(channel) {
  const rows = await phoenix.stores.sql("SELECT k FROM channels WHERE k LIKE ? LIMIT 1", `%:${pad(channel)}`);
  return rows.length ? String(rows[0].k).split(":")[0].replace(/^0+/, "") || null : null;
}

/** @param {string | undefined} channel @param {string} query What goes before the limit, ending in & */
async function jump(channel, query) {
  if (!channel) return;
  const answer = await phoenix.discord.get(`/channels/${channel}/messages?${query}limit=1`).catch(() => null);
  if (!answer?.ok) return phoenix.ui.toast("Could not read this channel");
  /** @type {Phoenix.Message[]} */
  const [message] = answer.json();
  if (!message) return phoenix.ui.toast("This channel has no messages");
  phoenix.ui.openUrl?.(`discord://-/channels/${(await serverOf(channel)) ?? "@me"}/${channel}/${message.id}`);
}

phoenix.ui.addMenuAction?.({
  target: "channel",
  label: "Jump To",
  children: [
    { label: "First message", onPress: ({ channelId }) => void jump(channelId, "after=0&") },
    { label: "Newest message", onPress: ({ channelId }) => void jump(channelId, "") },
  ],
});
