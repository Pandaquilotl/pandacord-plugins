// @description Hides messages that contain words you choose.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.2
// @author catcraft, secp192k1
// @original-authors catcraft (290162449213292546), secp192k1 (477497542205243392)
// @platform desktop
// @tags chat, privacy
// @permissions gateway, discord
// @ts-check

/*
 * BlockKeywords for Pandacord, a port of BlockKeywords
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/blockKeywords
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Written in December 2026 for Pandacord's plugin API. It does what the original's description
 * says, but none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

const settings = phoenix.settings.define({
  words: {
    type: "text",
    multiline: true,
    title: "Words",
    description: "One word or phrase per line. Capital letters make no difference.",
    default: "",
  },
  own: { type: "switch", title: "Hide my own messages too", default: false },
});

/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user?.id ?? null;
});
// Every account stays connected, and a switch only changes which one is yours.
phoenix.onAccountSwitch((user) => {
  me = user;
});

/** @param {string} text */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** @param {Phoenix.Message} message */
function blocked(message) {
  if (typeof message.content !== "string" || (!settings.own && message.author?.id === me)) return false;
  return settings.words
    .split("\n")
    .map((word) => word.trim())
    .some(
      (word) =>
        word && new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(word)}(?![\\p{L}\\p{N}])`, "iu").test(message.content),
    );
}

/** Older messages keep their place with their content gone, since Discord counts how many it got. @param {Phoenix.Message} message */
function change(message) {
  if (!blocked(message)) return false;
  message.content = "*Hidden by your blocked words*";
  message.embeds = [];
  message.attachments = [];
  return true;
}

phoenix.hook(phoenix.gateway.messageCreate, {
  before(message) {
    if (blocked(message)) return false;
  },
});
phoenix.hook(phoenix.gateway.messageUpdate, {
  before(message) {
    if (change(message)) return message;
  },
});

// Older messages come from Discord's API instead of the gateway.
phoenix.discord.onResponse({ method: "GET", pathPrefix: "/channels/", pathSuffix: "/messages" }, (response) => {
  /** @type {Phoenix.Message[] | null} */
  const messages = response.status === 200 ? response.json() : null;
  if (!Array.isArray(messages)) return;
  if (messages.map(change).some(Boolean)) return { body: messages };
});
