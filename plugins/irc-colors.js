// @description Gives every person their own color in chat, for their name and messages.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Grzesiek11, jamesbt365
// @original-authors Grzesiek11 (368475654662127616), jamesbt365 (158567567487795200)
// @platform desktop
// @tags appearance, chat
// @permissions gateway
// @ts-check

/*
 * IrcColors for Pandacord, a port of IrcColors
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/ircColors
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

/** Cache keys hold ids padded to 20 digits. @param {string} id */
const pad = (id) => id.padStart(20, "0");

/** Recent messages by id, as the cache may hold a new one only a moment later. @type {Map<string, Phoenix.GatewayMessage>} */
const recent = new Map();

/** @param {Phoenix.GatewayMessage} message */
function remember(message) {
  recent.set(message.id, message);
  if (recent.size > 300) recent.delete([...recent.keys()][0]);
}

/** @param {string} id @returns {Promise<Phoenix.GatewayMessage | null>} */
async function find(id) {
  const held = recent.get(id);
  if (held) return held;
  const rows = await phoenix.stores.sql(
    "SELECT CAST(v AS TEXT) AS v FROM messages WHERE k LIKE ? LIMIT 1",
    `%:${pad(id)}`,
  );
  return rows.length ? JSON.parse(String(rows[0].v)) : null;
}

const settings = phoenix.settings.define({
  lightness: {
    type: "number",
    title: "Lightness, in percent",
    description: "Lower it if the colors are too bright, as in a light theme",
    default: 70,
    onChange: () => colors.update?.(),
  },
});

/** The same color for the same person every time. @param {string} id */
function colorOf(id) {
  let hash = 0;
  for (const digit of id) hash = (hash * 31 + digit.charCodeAt(0)) % 360_007;
  const hue = hash % 360;
  const light = Math.min(Math.max(settings.lightness, 0), 100) / 100;
  const strength = 0.75 * Math.min(light, 1 - light);
  const part = (/** @type {number} */ offset) => {
    const at = (offset + hue / 30) % 12;
    return Math.round(255 * (light - strength * Math.max(-1, Math.min(at - 3, 9 - at, 1))));
  };
  return 0xff000000 + part(0) * 0x10000 + part(8) * 0x100 + part(4);
}

phoenix.on(phoenix.gateway.messageCreate, remember);

const colors = phoenix.ui.addMessageAccessory({
  async render({ messageId }) {
    const message = await find(messageId);
    return message ? { text: "", tint: colorOf(message.author.id) } : null;
  },
});
