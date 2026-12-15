// @description Marks channels and DMs in which someone is typing.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author Nuckyz, fawn, Sqaaakoi
// @original-authors Nuckyz (235834946571337729), fawn (336678828233588736), Sqaaakoi (259558259491340288)
// @platform desktop
// @tags chat
// @permissions gateway, discord
// @ts-check

/*
 * TypingIndicator for Pandacord, a port of TypingIndicator
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/typingIndicator
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors
 *
 * Written in December 2026 for Pandacord's plugin API. It follows the original's description, but
 * none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

/** How long Discord shows someone as typing, in milliseconds. */
const LASTS = 10_000;

/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user?.id ?? null;
});
// Every account stays connected, and a switch only changes which one is yours.
phoenix.onAccountSwitch((user) => {
  me = user;
});

/** When each person's typing ends, by channel. @type {Map<string, Map<string, number>>} */
const typing = new Map();
/** The same for the people typing in your DMs. @type {Map<string, number>} */
const direct = new Map();

const channels = phoenix.ui.addChannelDecoration?.({
  side: "end",
  render: ({ channelId }) => (typing.get(channelId)?.size ? { text: "\u2022\u2022\u2022", color: 0xffdbdee1 } : null),
});
const people = phoenix.ui.addMemberDecoration?.({
  render: ({ userId }) => (direct.has(userId) ? { text: "\u2022\u2022\u2022", color: 0xffdbdee1 } : null),
});

/** @param {string} channel @param {string} user */
function stop(channel, user) {
  const here = typing.get(channel);
  if (here?.delete(user) && !here.size) {
    typing.delete(channel);
    channels?.update?.(channel);
  }
  if (direct.delete(user)) people?.update?.(user);
}

const started = phoenix.gateway.typingStart;
if (started) {
  phoenix.on(started, async (payload) => {
    const event = /** @type {{ channel_id: string, user_id: string, guild_id?: string }} */ (payload);
    const { channel_id: channel, user_id: user } = event;
    if (!channel || !user || user === me) return;
    const until = Date.now() + LASTS;
    const here = typing.get(channel) ?? new Map();
    const first = !here.size;
    typing.set(channel, here.set(user, until));
    if (first) channels?.update?.(channel);
    if (!event.guild_id) {
      const before = direct.has(user);
      direct.set(user, until);
      if (!before) people?.update?.(user);
    }
    await phoenix.sleep(LASTS);
    // Someone who kept typing has a later end by now.
    if (typing.get(channel)?.get(user) === until) stop(channel, user);
  });
}
phoenix.on(phoenix.gateway.messageCreate, (message) => stop(message.channel_id, message.author.id));
