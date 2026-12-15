// @description Turns @someone in your message into a mention of a random person who talked in the channel.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author Joona
// @original-authors Joona (297410829589020673)
// @platform desktop
// @tags chat, fun
// @permissions messages, gateway, discord
// @ts-check

/*
 * AtSomeone for Pandacord, a port of AtSomeone
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/atSomeone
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

/** Who talked lately, by channel. @type {Map<string, Set<string>>} */
const talkers = new Map();

/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user?.id ?? null;
});
// Every account stays connected, and a switch only changes which one is yours.
phoenix.onAccountSwitch((user) => {
  me = user;
});

/** @param {string} channel @param {string} user */
function add(channel, user) {
  const people = talkers.get(channel) ?? new Set();
  talkers.set(channel, people.add(user));
}

// The filter below has to answer at once, so the cached messages are read ahead.
phoenix.stores
  .sql(
    "SELECT DISTINCT json_extract(CAST(v AS TEXT), '$.channel_id') AS channel, json_extract(CAST(v AS TEXT), '$.author.id') AS user FROM messages WHERE json_extract(CAST(v AS TEXT), '$.webhook_id') IS NULL AND NOT coalesce(json_extract(CAST(v AS TEXT), '$.author.bot'), 0)",
  )
  .then((rows) => {
    for (const { channel, user } of rows) add(String(channel), String(user));
  })
  .catch((error) => phoenix.log.warn(String(error)));

phoenix.on(phoenix.gateway.messageCreate, (message) => {
  if (!message.author.bot && !message.webhook_id) add(message.channel_id, message.author.id);
});

phoenix.messages.onSend((text, { channelId }) => {
  if (!channelId || !/(?<!\w)@someone\b/i.test(text)) return;
  const people = [...(talkers.get(channelId) ?? [])].filter((user) => user !== me);
  if (!people.length) {
    phoenix.ui.toast("Nobody else has talked here yet");
    return;
  }
  return text.replace(/(?<!\w)@someone\b/gi, () => `<@${people[Math.floor(Math.random() * people.length)]}>`);
});
