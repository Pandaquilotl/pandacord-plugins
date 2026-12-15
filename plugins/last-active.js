// @description Jumps to the last message you or someone else sent in a channel.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Crxa
// @original-authors Crxa (711604934201704469)
// @platform desktop
// @tags chat
// @permissions gateway, messages, discord
// @ts-check

/*
 * LastActive for Pandacord, a port of LastActive
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/lastActive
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

/** @param {string} channel @param {string} user */
async function jump(channel, user) {
  const server = await serverOf(channel);
  const base = server ? `/guilds/${server}` : `/channels/${channel}`;
  const where = server ? `&channel_id=${channel}` : "";
  const answer = await phoenix.discord
    .get(`${base}/messages/search?author_id=${user}${where}&sort_by=timestamp&sort_order=desc`)
    .catch(() => null);
  // Discord answers 202 while it still prepares a channel for searching.
  if (answer?.status === 202) return phoenix.ui.toast("Discord is getting the search ready. Try again in a moment.");
  if (!answer?.ok) return phoenix.ui.toast("Could not search this channel");
  /** @type {{ messages?: Phoenix.Message[][] }} */
  const { messages = [] } = answer.json();
  const last = messages.flat().find(({ author }) => author.id === user);
  if (!last) return phoenix.ui.toast("No messages found");
  phoenix.ui.openUrl?.(`discord://-/channels/${server ?? "@me"}/${last.channel_id}/${last.id}`);
}

phoenix.ui.addMessageAction({
  label: "Jump to Their Last Message",
  visible: ({ message }) => Boolean(message && !message.webhook_id),
  onPress({ message }) {
    if (message) jump(message.channel_id, message.author.id);
  },
});

phoenix.ui.addMenuAction?.({
  target: "channel",
  label: "Jump to My Last Message",
  onPress({ channelId, currentUserId }) {
    if (channelId && currentUserId) jump(channelId, currentUserId);
  },
});
