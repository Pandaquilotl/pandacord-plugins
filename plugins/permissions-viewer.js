// @description Shows what someone may do in a channel, and which roles allow it, with /permissions.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author Nuckyz, V
// @original-authors Nuckyz (235834946571337729), V (343383572805058560)
// @platform desktop
// @tags servers, commands
// @permissions gateway, discord
// @ts-check

/*
 * PermissionsViewer for Pandacord, a port of PermissionsViewer
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/permissionsViewer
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

/** @type {Record<string, number>} */
const NAMES = {
  Administrator: 3, "View channel": 10, "Manage channels": 4, "Manage roles": 28, "Manage server": 5,
  "Manage expressions": 30, "View audit log": 7, "Manage webhooks": 29, "Create invite": 0, "Change nickname": 26,
  "Manage nicknames": 27, "Kick members": 1, "Ban members": 2, "Time out members": 40, "Send messages": 11,
  "Send messages in threads": 38, "Create public threads": 35, "Create private threads": 36, "Embed links": 14,
  "Attach files": 15, "Add reactions": 6, "Use external emojis": 18, "Use external stickers": 37,
  "Mention everyone": 17, "Manage messages": 13, "Manage threads": 34, "Read message history": 16,
  "Use app commands": 31, "Connect to voice": 20, "Speak in voice": 21, "Share video": 9, "Priority speaker": 8,
  "Mute members": 22, "Deafen members": 23, "Move members": 24, "Manage events": 33,
};
const ADMIN = 1n << 3n;

/** @param {string} table @param {string} key */
async function read(table, key) {
  const rows = await phoenix.stores.sql(`SELECT CAST(v AS TEXT) AS v FROM ${table} WHERE k = ?`, key);
  return rows.length ? JSON.parse(String(rows[0].v)) : null;
}

/** @param {string} channel @param {string} user */
async function look(channel, user) {
  const [row] = await phoenix.stores.sql("SELECT k, CAST(v AS TEXT) AS v FROM channels WHERE k LIKE ? LIMIT 1", `%:${pad(channel)}`);
  const server = row && String(row.k).split(":")[0].replace(/^0+/, "");
  const guild = server && (await read("guilds", pad(server)));
  if (!guild) return "This works only in a server.";
  let member = await read("members", `${pad(server)}:${pad(user)}`);
  if (!member) {
    const answer = await phoenix.discord.get(`/guilds/${server}/members/${user}`).catch(() => null);
    if (!answer?.ok) return "They are not in this server.";
    member = answer.json();
  }

  /** @type {Phoenix.Role[]} */
  const roles = guild.roles.filter((/** @type {Phoenix.Role} */ { id }) => id === server || member.roles.includes(id));
  const from = (/** @type {bigint} */ bit) => roles.filter((role) => BigInt(role.permissions) & bit).map((role) => role.name);
  const base = roles.reduce((all, role) => all | BigInt(role.permissions), 0n);
  if (String(guild.properties.owner_id) === user) return "They own this server, so they may do everything.";
  if (base & ADMIN) return `They may do everything, as an administrator (${from(ADMIN).join(", ")}).`;

  let place = JSON.parse(String(row.v));
  // A thread has no rules of its own and follows its channel's.
  if (place.type >= 10 && place.type <= 12) place = await read("channels", `${pad(server)}:${pad(String(place.parent_id))}`);

  // A channel's own rules: everyone's, then those of all roles together, then the person's.
  /** @type {Phoenix.PermissionOverwrite[]} */
  const rules = place?.permission_overwrites ?? [];
  const steps = [
    rules.filter(({ id }) => id === server),
    rules.filter(({ id }) => id !== server && member.roles.includes(id)),
    rules.filter(({ id }) => id === user),
  ];
  let held = base;
  for (const step of steps) {
    held &= ~step.reduce((all, { deny }) => all | BigInt(deny), 0n);
    held |= step.reduce((all, { allow }) => all | BigInt(allow), 0n);
  }
  const can = [];
  const cannot = [];
  for (const [name, at] of Object.entries(NAMES)) {
    const bit = 1n << BigInt(at);
    const givers = from(bit);
    if (held & bit) can.push(`${name} (${givers.join(", ") || "this channel's rules"})`);
    else cannot.push(name + (givers.length ? " (taken away in this channel)" : ""));
  }
  return `May:\n${can.join("\n") || "nothing"}\n\nMay not:\n${cannot.join("\n") || "nothing"}`;
}

phoenix.commands.register({
  name: "permissions",
  description: "Shows what someone may do in this channel",
  options: [{ name: "user", description: "Who to look up, you if left out", type: "user" }],
  async execute(_, context) {
    const user = String(context.options?.user ?? context.currentUserId ?? "");
    if (!user || !context.channelId) return;
    phoenix.ui.showSheet({ title: "Permissions here", text: await look(context.channelId, user) });
  },
});
