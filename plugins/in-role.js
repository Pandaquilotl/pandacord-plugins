// @description Lists who has a role with the /inrole command.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author nin0dev
// @original-authors nin0dev (1395533040914141235)
// @platform desktop
// @tags servers, commands
// @permissions gateway, discord
// @ts-check

/*
 * InRole for Pandacord, a port of InRole
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/inRole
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

/** The server `channel` is in, or null for a DM. @param {string} channel */
async function serverOf(channel) {
  const rows = await phoenix.stores.sql("SELECT k FROM channels WHERE k LIKE ? LIMIT 1", `%:${pad(channel)}`);
  return rows.length ? String(rows[0].k).split(":")[0].replace(/^0+/, "") || null : null;
}

phoenix.commands.register({
  name: "inrole",
  description: "Lists who has a role",
  options: [{ name: "role", description: "The role to look up", type: "role", required: true }],
  async execute(_, context) {
    const role = String(context.options?.role ?? "");
    const server = context.channelId && (await serverOf(context.channelId));
    if (!server || !role) return void context.reply("This works only in a server.");
    if (role === server) return void context.reply("Everyone has that role.");
    const answer = await phoenix.discord.get(`/guilds/${server}/roles/${role}/member-ids`).catch(() => null);
    if (!answer?.ok) return void context.reply("Discord did not say who has this role.");
    /** @type {string[]} */
    const ids = answer.json();
    if (!ids.length) return void context.reply("Nobody has this role.");
    const asked = ids.slice(0, 100);
    const rows = await phoenix.stores.sql(
      `SELECT json_extract(CAST(v AS TEXT), '$.id') AS id, json_extract(CAST(v AS TEXT), '$.username') AS name FROM users WHERE k IN (${asked.map(() => "?").join(", ")})`,
      ...asked.map(pad),
    );
    const names = new Map(rows.map(({ id, name }) => [String(id), `@${name}`]));
    const known = asked.map((id) => names.get(id)).filter(Boolean);
    const text = [
      // Discord never lists more than 100 here.
      `${ids.length}${ids.length >= 100 ? " or more" : ""} with this role`,
      known.join("\n"),
      known.length < ids.length && `${ids.length - known.length} of them are people Discord has not loaded yet.`,
    ];
    phoenix.ui.showSheet({ title: "Members with the role", text: text.filter(Boolean).join("\n\n") });
  },
});
