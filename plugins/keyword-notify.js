// @description Shows a notification when someone's message contains a word you listed
// @version 0.1.0
// @author ported from KeywordNotify (Vencord/Equicord contributors) for Pandacord
// @platform desktop
// @tags notifications
// @permissions gateway, discord
// @ts-check

/*
 * KeywordNotify for Pandacord, a port of KeywordNotify
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/keyword-notify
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
  keywords: {
    type: "text",
    multiline: true,
    title: "Keywords",
    description: "One word or phrase per line. A message that contains one notifies you.",
    default: "",
  },
  ignoreBots: {
    type: "switch",
    title: "Ignore bots",
    default: true,
  },
  caseSensitive: {
    type: "switch",
    title: "Match case",
    default: false,
  },
});

/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user ? user.id : null;
});

/** @param {string} text */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

phoenix.on(phoenix.gateway.messageCreate, (message) => {
  if (message.author.id === me || (settings.ignoreBots && message.author.bot)) return;
  const flags = settings.caseSensitive ? "" : "i";
  for (const line of settings.keywords.split("\n")) {
    const keyword = line.trim();
    if (!keyword) continue;
    if (new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(keyword)}(?![\\p{L}\\p{N}])`, flags + "u").test(message.content)) {
      phoenix.ui.notify({
        title: `${message.author.username} said "${keyword}"`,
        body: message.content.slice(0, 200),
      });
      return;
    }
  }
});
