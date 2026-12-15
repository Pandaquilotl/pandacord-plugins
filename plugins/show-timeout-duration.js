// @description Shows until when someone is timed out, next to their messages.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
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

/** When timeouts that changed since the start end, 0 for a lifted one, by server and user. @type {Map<string, number>} */
const ends = new Map();
/** Who has had a line drawn. @type {Set<string>} */
const marked = new Set();

/** @param {unknown} until */
const time = (until) => (until ? Date.parse(String(until)) || 0 : 0);

phoenix.on(phoenix.gateway.messageCreate, remember);

const changed = phoenix.gateway.guildMemberUpdate;
if (changed) {
  phoenix.on(changed, (payload) => {
    const member = /** @type {{ guild_id?: string, user?: { id: string }, communication_disabled_until?: string | null }} */ (
      /** @type {unknown} */ (payload)
    );
    if (!member.guild_id || !member.user) return;
    const key = `${pad(member.guild_id)}:${pad(member.user.id)}`;
    const end = time(member.communication_disabled_until);
    // The event comes for every change to a member, like a new role.
    if (end === ends.get(key) || (end <= Date.now() && !marked.has(key) && !ends.has(key))) return;
    ends.set(key, end);
    lines.update?.();
  });
}

const lines = phoenix.ui.addMessageAccessory({
  placement: "header",
  async render({ messageId }) {
    const message = await find(messageId);
    if (!message?.guild_id) return null;
    const key = `${pad(message.guild_id)}:${pad(message.author.id)}`;
    let end = ends.get(key);
    if (end === undefined) {
      const [row] = await phoenix.stores.sql(
        "SELECT json_extract(CAST(v AS TEXT), '$.communication_disabled_until') AS until FROM members WHERE k = ?",
        key,
      );
      end = time(row?.until);
    }
    const left = end - Date.now();
    if (left <= 0) return null;
    marked.add(key);
    // Drawn once and kept, so it takes an update to go away. A sleep lasts an hour at most.
    phoenix.sleep(Math.min(left, 3_600_000) + 500).then(() => lines.update?.(messageId));
    const until = new Date(end);
    const clock = `${two(until.getHours())}:${two(until.getMinutes())}`;
    const day = until.toDateString() === new Date().toDateString() ? "" : `${until.getFullYear()}-${two(until.getMonth() + 1)}-${two(until.getDate())} `;
    return { text: `timed out until ${day}${clock}`, color: 0xfff23f43 };
  },
});
