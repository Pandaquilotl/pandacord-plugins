// @description Shows when the message someone replies to was sent.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Kyuuhachi
// @original-authors Kyuuhachi (236588665420251137)
// @platform desktop
// @tags chat, time
// @permissions gateway
// @ts-check

/*
 * ReplyTimestamp for Pandacord, a port of ReplyTimestamp
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/replyTimestamp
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

/** Ids hold the time they were made. @param {string} id */
const sent = (id) => new Date(Number(BigInt(id) >> 22n) + 1_420_070_400_000);

phoenix.on(phoenix.gateway.messageCreate, remember);

phoenix.ui.addMessageAccessory({
  placement: "header",
  async render({ messageId }) {
    const reply = await find(messageId);
    const to = reply?.message_reference?.message_id;
    if (!to || reply?.type !== 19) return null;
    const at = sent(to);
    const clock = `${two(at.getHours())}:${two(at.getMinutes())}`;
    const sameDay = at.toDateString() === sent(messageId).toDateString();
    const day = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
    return `replying to ${sameDay ? clock : `${day} ${clock}`}`;
  },
});
