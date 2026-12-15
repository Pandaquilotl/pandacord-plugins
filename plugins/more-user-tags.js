// @description Marks server owners, admins, moderators and webhooks next to their messages.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Cynosphere, sunnie, RyanCaoDev, LordElias, AutumnVN, Hen, meowabyte
// @original-authors Cynosphere (150745989836308480), sunnie (406028027768733696), RyanCaoDev (952235800110694471), LordElias (319460781567639554), AutumnVN (393694671383166998), Hen (279266228151779329), meowabyte (105170831130234880)
// @platform desktop
// @tags chat, servers
// @permissions gateway
// @ts-check

/*
 * MoreUserTags for Pandacord, a port of MoreUserTags
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/moreUserTags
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

const settings = phoenix.settings.define({
  bots: { type: "switch", title: "Mark bots too", default: false, onChange: () => tags.update?.() },
});

/** From the strongest down: the tag and the permissions that earn it. @type {[string, bigint][]} */
const RANKS = [
  ["ADMIN", 1n << 3n],
  ["STAFF", (1n << 4n) | (1n << 5n) | (1n << 28n)],
  ["MOD", (1n << 1n) | (1n << 2n) | (1n << 13n) | (1n << 40n)],
];

/** Servers change little, so each is read once in a while. @type {Map<string, { at: number, owner: string, roles: Map<string, bigint> }>} */
const servers = new Map();

/** @param {string} id */
async function server(id) {
  const held = servers.get(id);
  if (held && Date.now() - held.at < 600_000) return held;
  const rows = await phoenix.stores.sql("SELECT CAST(v AS TEXT) AS v FROM guilds WHERE k = ?", pad(id));
  if (!rows.length) return null;
  /** @type {{ properties: { owner_id: string }, roles: Phoenix.Role[] }} */
  const guild = JSON.parse(String(rows[0].v));
  const roles = new Map(guild.roles.map((role) => [String(role.id), BigInt(role.permissions)]));
  const made = { at: Date.now(), owner: String(guild.properties.owner_id), roles };
  servers.set(id, made);
  return made;
}

phoenix.on(phoenix.gateway.messageCreate, remember);

const tags = phoenix.ui.addMessageAccessory({
  placement: "header",
  async render({ messageId }) {
    const message = await find(messageId);
    if (!message) return null;
    if (message.webhook_id) return { text: "WEBHOOK", color: 0xff949ba4 };
    if (!message.guild_id || (message.author.bot && !settings.bots)) return null;
    const guild = await server(message.guild_id);
    if (!guild) return null;
    if (guild.owner === message.author.id) return { text: "OWNER", color: 0xfff0b232 };
    const held = (message.member?.roles ?? []).reduce((all, role) => all | (guild.roles.get(String(role)) ?? 0n), 0n);
    const rank = RANKS.find(([, earns]) => held & earns);
    return rank ? { text: rank[0], color: 0xff5865f2 } : null;
  },
});
