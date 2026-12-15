// @description Gives people a color you choose, for their name and messages.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author mochie
// @original-authors mochie (1043599230247374869)
// @platform desktop
// @tags appearance, chat
// @permissions gateway, messages
// @ts-check

/*
 * CustomUserColors for Pandacord, a port of CustomUserColors
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/customUserColors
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

/** Colors as #rrggbb, by user id. @type {Record<string, string>} */
const chosen = phoenix.storage.get("colors") ?? {};

/** @param {string} color */
const argb = (color) => 0xff000000 + parseInt(color.slice(1), 16);

phoenix.on(phoenix.gateway.messageCreate, remember);

const lines = phoenix.ui.addMessageAccessory({
  async render({ messageId }) {
    const message = await find(messageId);
    const color = message && chosen[message.author.id];
    return color ? { text: "", tint: argb(color) } : null;
  },
});

/** @param {string} user @param {string | null} color */
function choose(user, color) {
  if (color) chosen[user] = color;
  else delete chosen[user];
  phoenix.storage.set("colors", chosen);
  lines.update?.();
  page.update?.(user);
}

// Desktop opens this from the menu of a message, for the person who wrote it.
const page = phoenix.ui.addProfileTab({
  title: "Color",
  render({ userId }) {
    if (!userId) return [{ type: "text", text: "Could not tell whose profile this is." }];
    const color = chosen[userId];
    /** @type {Phoenix.ProfileBlock[]} */
    const blocks = [
      { type: "text", text: color ? `Their color is ${color}.` : "They have no color yet.", ...(color && { color: argb(color) }) },
      {
        type: "input",
        placeholder: "A color like #ff8800",
        sendButton: true,
        onSubmit(text) {
          const hex = /^#?([0-9a-f]{6})$/i.exec(text.trim())?.[1];
          if (hex) choose(userId, `#${hex.toLowerCase()}`);
          else phoenix.ui.toast("Write six digits from 0 to 9 and a to f, like #ff8800");
        },
      },
    ];
    if (color) blocks.push({ type: "button", label: "Remove color", danger: true, onPress: () => choose(userId, null) });
    return blocks;
  },
});
