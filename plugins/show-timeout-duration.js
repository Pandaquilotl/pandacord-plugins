// @description Shows until when someone is timed out, next to their messages.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author V, Sqaaakoi
// @original-authors V (343383572805058560), Sqaaakoi (259558259491340288)
// @platform desktop
// @tags chat, servers
// @permissions gateway
// @ts-check

/*
 * ShowTimeoutDuration for Pandacord, a port of ShowTimeoutDuration
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/showTimeoutDuration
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

/** @param {number} value */
const two = (value) => String(value).padStart(2, "0");

phoenix.on(phoenix.gateway.messageCreate, remember);

phoenix.ui.addMessageAccessory({
  placement: "header",
  async render({ messageId }) {
    const message = await find(messageId);
    if (!message?.guild_id) return null;
    const [row] = await phoenix.stores.sql(
      "SELECT json_extract(CAST(v AS TEXT), '$.communication_disabled_until') AS until FROM members WHERE k = ?",
      `${pad(message.guild_id)}:${pad(message.author.id)}`,
    );
    const until = row?.until ? new Date(String(row.until)) : null;
    if (!until || !(until.getTime() > Date.now())) return null;
    const clock = `${two(until.getHours())}:${two(until.getMinutes())}`;
    const day = until.toDateString() === new Date().toDateString() ? "" : `${until.getFullYear()}-${two(until.getMonth() + 1)}-${two(until.getDate())} `;
    return { text: `timed out until ${day}${clock}`, color: 0xfff23f43 };
  },
});
