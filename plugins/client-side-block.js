// @description Hides messages from people you choose, on this device only, without blocking them on Discord.
// @version 0.1.3
// @author Samwich, KamiRu
// @original-authors Samwich (976176454511509554), KamiRu (819191621676695563)
// @platform desktop
// @tags privacy, chat
// @permissions gateway discord
// @ts-check

/*
 * ClientSideBlock for Pandacord, a port of ClientSideBlock
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/clientSideBlock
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
  users: {
    type: "text",
    multiline: true,
    title: "User IDs to hide",
    description: "One user ID per line or separated by commas. Turn on Developer Mode in Discord's settings to copy an ID.",
    default: "",
  },
});

/** @param {string} id */
function hidden(id) {
  return settings.users.split(/[\s,]+/).includes(id);
}

phoenix.hook(phoenix.gateway.messageCreate, {
  before(message) {
    if (hidden(message.author.id)) return false;
  },
});
phoenix.hook(phoenix.gateway.messageUpdate, {
  before(message) {
    if (message.author && hidden(message.author.id)) return false;
  },
});

// Older messages come from Discord's API instead of the gateway. They keep their place with their content gone, since
// Discord counts how many it got.
phoenix.discord.onResponse({ method: "GET", pathPrefix: "/channels/", pathSuffix: "/messages" }, (response) => {
  /** @type {Phoenix.Message[] | null} */
  const messages = response.status === 200 ? response.json() : null;
  if (!Array.isArray(messages)) return;
  const theirs = messages.filter((message) => message.author && hidden(message.author.id));
  if (!theirs.length) return;
  for (const message of theirs) {
    message.content = "*Hidden by client-side-block*";
    message.embeds = [];
    message.attachments = [];
    message.sticker_items = [];
  }
  return { body: messages };
});
