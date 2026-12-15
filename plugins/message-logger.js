// @description Keeps deleted messages visible and shows what edited messages said before. It only covers messages seen while Discord was open.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.3
// @author Syncxv, Key
// @original-authors Syncxv (549244932213309442), Key (1230319937155760131)
// @platform desktop
// @tags chat, privacy
// @permissions gateway, messages, discord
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
/** A message as it is now, and the line that says what it was. @typedef {{ channel: string, author: string, content: string, note: string }} Seen */
/** @type {Map<string, Seen>} */
const seen = new Map();
/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user ? user.id : null;
});
// Every account stays connected, and a switch only changes which one is yours.
phoenix.onAccountSwitch((user) => {
  me = user;
});

/** @param {string} id @param {Seen} entry */
function remember(id, entry) {
  seen.delete(id);
  seen.set(id, entry);
  if (seen.size > LIMIT) {
    const oldest = seen.keys().next().value;
    if (oldest !== undefined) seen.delete(oldest);
  }
}

phoenix.on(phoenix.gateway.messageCreate, (message) => {
  remember(message.id, { channel: message.channel_id, author: message.author.id, content: message.content, note: "" });
});

phoenix.hook(phoenix.gateway.messageUpdate, {
  before(message) {
    const old = seen.get(message.id);
    if (typeof message.content !== "string") return;
    if (!old) return;
    let { note } = old;
    // Discord also sends an update once a link's preview is ready, which changes no text.
    if (old.content !== message.content) {
      const before = old.content.length > 300 ? `${old.content.slice(0, 300)}...` : old.content;
      note = settings.edits && before ? `\n> edited, was: ${before.replace(/\n/g, "\n> ")}` : "";
    }
    remember(message.id, { ...old, content: message.content, note });
    if (!note) return;
    message.content += note;
    return message;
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
      content: `${old.content}${old.note}\n> deleted`,
    });
    return false;
  },
});
