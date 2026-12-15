// @description Keeps messages other people delete, marked as deleted, and shows what an edited message said before. It only knows messages seen while Discord was open.
// @warning Experimental. It stops Discord from removing messages other people delete, which is only tested against a mock of the plugin API, not live Discord.
// @version 0.1.0
// @author ported from MessageLoggerEnhanced (Vencord/Equicord contributors) for Pandacord
// @platform desktop
// @tags chat, privacy
// @permissions gateway, messages
// @ts-check

/*
 * MessageLogger for Pandacord, a port of MessageLoggerEnhanced
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/messageLoggerEnhanced
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Changed in December 2026: rewritten for Pandacord's plugin API. It does what the original's
 * description says, but none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

const settings = phoenix.settings.define({
  deletes: { type: "switch", title: "Keep deleted messages", default: true },
  edits: { type: "switch", title: "Show what edited messages said before", default: true },
  own: {
    type: "switch",
    title: "Keep my own deleted messages too",
    description: "Off lets your own deletes go through, so deleting your messages still works",
    default: false,
  },
});

const LIMIT = 2000;
/** @type {Map<string, { channel: string, author: string, content: string }>} */
const seen = new Map();
/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user ? user.id : null;
});

/** @param {string} id @param {{ channel: string, author: string, content: string }} entry */
function remember(id, entry) {
  seen.delete(id);
  seen.set(id, entry);
  if (seen.size > LIMIT) {
    const oldest = seen.keys().next().value;
    if (oldest !== undefined) seen.delete(oldest);
  }
}

phoenix.on(phoenix.gateway.messageCreate, (message) => {
  remember(message.id, { channel: message.channel_id, author: message.author.id, content: message.content });
});

phoenix.hook(phoenix.gateway.messageUpdate, {
  before(message) {
    const old = seen.get(message.id);
    if (typeof message.content !== "string") return;
    if (old && settings.edits && old.content !== message.content && old.content !== "") {
      const before = old.content.length > 300 ? `${old.content.slice(0, 300)}...` : old.content;
      remember(message.id, { ...old, content: message.content });
      message.content = `${message.content}\n> edited, was: ${before.replace(/\n/g, "\n> ")}`;
      return message;
    }
    if (old) remember(message.id, { ...old, content: message.content });
  },
});

phoenix.hook(phoenix.gateway.messageDelete, {
  before(event) {
    const old = seen.get(event.id);
    if (!settings.deletes || !old || old.content === "") return;
    if (old.author === me && !settings.own) return;
    phoenix.messages.updateLocal({
      id: event.id,
      channel_id: old.channel,
      content: `${old.content}\n> deleted`,
    });
    return false;
  },
});
