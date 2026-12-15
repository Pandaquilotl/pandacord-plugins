// @description Jumps from a message to the replies it got.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author newwares
// @original-authors newwares (421405303951851520)
// @platform desktop
// @tags chat
// @permissions gateway, messages, discord
// @ts-check

/*
 * FindReply for Pandacord, a port of FindReply
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/findReply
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

const settings = phoenix.settings.define({
  pages: { type: "number", title: "How far to look, in hundreds of messages", default: 5 },
});

/** The replies to `id` among the messages after it. @param {string} channel @param {string} id */
async function replies(channel, id) {
  /** @type {Phoenix.Message[]} */
  const found = [];
  let after = id;
  for (let page = 0; page < Math.min(Math.max(settings.pages, 1), 20); page++) {
    const answer = await phoenix.discord.get(`/channels/${channel}/messages?after=${after}&limit=100`);
    if (!answer.ok) throw new Error(`Discord answered ${answer.status}`);
    /** Newest first. @type {Phoenix.Message[]} */
    const messages = answer.json();
    // A forward points at its message too.
    const here = messages.filter(({ message_reference: to }) => to?.message_id === id && to.type !== 1);
    found.push(...here.reverse());
    if (messages.length < 100) break;
    after = messages[0].id;
  }
  return found;
}

phoenix.ui.addMessageAction({
  label: "Find Replies",
  async onPress({ messageId, message, channelId }) {
    const channel = message?.channel_id ?? channelId;
    if (!channel) return;
    try {
      const found = await replies(channel, messageId);
      if (!found.length) return phoenix.ui.toast("No replies found");
      const options = found
        .slice(0, 25)
        .map(({ author, content }) => `${author.global_name ?? author.username}: ${content.slice(0, 60) || "(no text)"}`);
      const pick = found.length === 1 ? 0 : await phoenix.ui.choose({ title: `${found.length} replies`, options });
      if (pick < 0) return;
      phoenix.ui.openUrl?.(`discord://-/channels/${(await serverOf(channel)) ?? "@me"}/${channel}/${found[pick].id}`);
    } catch (error) {
      phoenix.log.warn(String(error));
      phoenix.ui.toast("Could not look for replies");
    }
  },
});
