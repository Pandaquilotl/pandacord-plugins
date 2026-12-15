// @description Shows a server's age, owner, members, boosts and more from its menu.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author V, Nuckyz
// @original-authors V (343383572805058560), Nuckyz (235834946571337729)
// @platform desktop
// @tags servers
// @permissions gateway, discord
// @ts-check

/*
 * ServerInfo for Pandacord, a port of ServerInfo
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/serverInfo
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

/** Ids hold the time they were made. @param {string} id */
const made = (id) => new Date(Number(BigInt(id) >> 22n) + 1_420_070_400_000).toDateString();

/** @param {string} id */
async function nameOf(id) {
  const rows = await phoenix.stores.sql(
    "SELECT json_extract(CAST(v AS TEXT), '$.username') AS name FROM users WHERE k = ?",
    pad(id),
  );
  return rows.length ? `@${rows[0].name} (${id})` : id;
}

phoenix.ui.addMenuAction?.({
  target: "guild",
  label: "Server Info",
  async onPress({ guildId }) {
    if (!guildId) return;
    const [row] = await phoenix.stores.sql("SELECT CAST(v AS TEXT) AS v FROM guilds WHERE k = ?", pad(guildId));
    if (!row) return phoenix.ui.toast("Discord has not loaded this server yet");
    const { properties: guild, roles, emojis, member_count: members, joined_at_ms: joined } = JSON.parse(String(row.v));
    const [{ channels }] = await phoenix.stores.sql("SELECT count(*) AS channels FROM channels WHERE k LIKE ?", `${pad(guildId)}:%`);
    const answer = await phoenix.discord.get(`/guilds/${guildId}?with_counts=true`).catch(() => null);
    /** @type {{ approximate_member_count?: number, approximate_presence_count?: number }} */
    const live = answer?.ok ? answer.json() : {};
    const online = live.approximate_presence_count;
    const lines = [
      guild.description,
      `Made: ${made(guildId)}`,
      joined && `You joined: ${new Date(joined).toDateString()}`,
      `Owner: ${await nameOf(String(guild.owner_id))}`,
      `Members: ${live.approximate_member_count ?? members}${online === undefined ? "" : `, ${online} online`}`,
      `Channels you can see: ${channels}`,
      `Roles: ${roles.length}`,
      `Emojis: ${emojis.length}`,
      `Boosts: ${guild.premium_subscription_count ?? 0} (level ${guild.premium_tier ?? 0})`,
      guild.vanity_url_code && `Invite: discord.gg/${guild.vanity_url_code}`,
      `Id: ${guildId}`,
    ];
    phoenix.ui.showSheet({ title: guild.name, text: lines.filter(Boolean).join("\n") });
  },
});
