// @description Shows a sample of a color code like #FF0042 under the message. It shows the first color in each message.
// @version 0.1.1
// @author Hen
// @original-authors Hen (279266228151779329)
// @platform desktop
// @tags chat, design
// @permissions gateway
// @ts-check

/*
 * MessageColors for Pandacord, a port of MessageColors
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/messageColors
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

/** @param {string} content */
function color(content) {
  const code = /(?<![\w#&/<])#([0-9a-f]{6}|[0-9a-f]{3})(?![\w>])/i.exec(content)?.[1];
  // Three plain digits are more often a number than a color.
  if (!code || /^\d{3}$/.test(code)) return null;
  const full = code.length === 3 ? [...code].map((digit) => digit + digit).join("") : code;
  return { text: `■■■ #${full.toUpperCase()}`, color: 0xff000000 + parseInt(full, 16) };
}

const line = phoenix.ui.addMessageAccessory({
  render: async ({ messageId }) => color(await contentOf(messageId)),
});

/** Messages that arrived while the plugin runs. Discord's cache has the older ones. @type {Map<string, string>} */
const recent = new Map();

/** @param {string} id */
async function contentOf(id) {
  const held = recent.get(id);
  if (held !== undefined) return held;
  const rows = await phoenix.stores.sql(
    "SELECT json_extract(CAST(v AS TEXT), '$.content') AS content FROM messages WHERE k LIKE ? LIMIT 1",
    `%:${id.padStart(20, "0")}`,
  );
  return String(rows[0]?.content ?? "");
}

/** @param {Phoenix.GatewayMessage} message */
function remember(message) {
  if (typeof message.content !== "string") return;
  recent.delete(message.id);
  recent.set(message.id, message.content);
  if (recent.size > 500) recent.delete([...recent.keys()][0]);
}
phoenix.on(phoenix.gateway.messageCreate, remember);
phoenix.on(phoenix.gateway.messageUpdate, (message) => {
  remember(message);
  line.update?.(message.id);
});
