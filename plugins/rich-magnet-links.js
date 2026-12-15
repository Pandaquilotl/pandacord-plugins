// @description Shows the name and size of what a magnet link points to.
// @version 0.1.1
// @author cassie, mochie, secp192k1
// @original-authors cassie (280411966126948353), mochie (1043599230247374869), secp192k1 (477497542205243392)
// @platform desktop
// @tags chat
// @permissions gateway
// @ts-check

/*
 * RichMagnetLinks for Pandacord, a port of RichMagnetLinks
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/richMagnetLinks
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

/** @param {string} text */
function decode(text) {
  try {
    return decodeURIComponent(text.replace(/\+/g, " "));
  } catch {
    return text;
  }
}

/** @param {number} bytes */
function size(bytes) {
  const step = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), 4);
  return `${(bytes / 1024 ** step).toFixed(step ? 1 : 0)} ${["B", "KB", "MB", "GB", "TB"][step]}`;
}

phoenix.on(phoenix.gateway.messageCreate, remember);
phoenix.on(phoenix.gateway.messageUpdate, (message) => {
  if (typeof message.content !== "string") return;
  remember({ ...recent.get(message.id), ...message });
  lines.update?.(message.id);
});

const lines = phoenix.ui.addMessageAccessory({
  async render({ messageId }) {
    const link = /magnet:\?([^\s<>`]+)/.exec((await find(messageId))?.content ?? "")?.[1];
    if (!link) return null;
    const parts = link.split("&").map((part) => part.split("="));
    const value = (/** @type {string} */ key) => parts.find(([name]) => name === key)?.[1];
    const bytes = Number(value("xl") ?? 0);
    const trackers = parts.filter(([name]) => name === "tr").length;
    return [`Magnet link: ${decode(value("dn") ?? "no name")}`, bytes > 0 && size(bytes), trackers > 0 && `${trackers} trackers`]
      .filter(Boolean)
      .join(", ");
  },
});
