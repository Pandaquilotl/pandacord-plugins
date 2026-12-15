// @description Covers messages that contain words you choose. Click one to read it.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.2
// @author camila314
// @original-authors camila314 (738592270617542716)
// @platform desktop
// @tags chat, privacy
// @permissions gateway, discord
// @ts-check

/*
 * ContentWarning for Pandacord, a port of ContentWarning
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/contentWarning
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
});

/** One spoiler around everything. */
const COVERED = /^\|\|(?:(?!\|\|)[\s\S])+\|\|$/;

/** Covers the message like a spoiler, and says whether it did. @param {Phoenix.Message} message */
function change(message) {
  const { content } = message;
  if (typeof content !== "string" || !content || COVERED.test(content)) return false;
  const lower = content.toLowerCase();
  const words = settings.words.split("\n").map((word) => word.trim().toLowerCase());
  if (!words.some((word) => word && lower.includes(word))) return false;
  // Spoilers inside would end the outer one early.
  message.content = `||${content.replace(/\|\|/g, "")}||`;
  return true;
}

phoenix.hook(phoenix.gateway.messageCreate, {
  before(message) {
    if (change(message)) return message;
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
