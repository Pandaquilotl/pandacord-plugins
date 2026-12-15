// @description Lists the servers you share with someone, with their nickname, roles and join date there.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Z1xus
// @original-authors Z1xus (377450600797044746)
// @platform desktop
// @tags profiles, servers
// @permissions gateway, discord
// @ts-check

/*
 * BetterMutualServers for Pandacord, a port of BetterMutualServers
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/betterMutualServers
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

/** @param {string} text @returns {Phoenix.ProfileBlock[]} */
const say = (text) => [{ type: "text", text }];

/** @param {string} table @param {string} key */
async function read(table, key) {
  const [row] = await phoenix.stores.sql(`SELECT CAST(v AS TEXT) AS v FROM ${table} WHERE k = ?`, key);
  return row ? JSON.parse(String(row.v)) : null;
}

// Desktop opens this from the menu of a message, for the person who wrote it.
phoenix.ui.addProfileTab({
  title: "Mutual Servers",
  async render({ userId }) {
    if (!userId) return say("Could not tell whose profile this is.");
    const answer = await phoenix.discord.get(`/users/${userId}/profile?with_mutual_guilds=true`).catch(() => null);
    if (!answer?.ok) return say("Could not load this profile.");
    /** @type {{ mutual_guilds?: { id: string, nick?: string | null }[] }} */
    const { mutual_guilds: shared = [] } = answer.json();
    if (!shared.length) return say("You share no servers.");
    /** @type {Phoenix.ProfileBlock[]} */
    const blocks = [];
    for (const { id, nick } of shared) {
      const guild = await read("guilds", pad(id));
      const member = await read("members", `${pad(id)}:${pad(userId)}`);
      const { name = "Unknown server", icon, owner_id: owner } = guild?.properties ?? {};
      /** @type {Phoenix.Role[]} */
      const roles = (guild?.roles ?? []).filter((/** @type {Phoenix.Role} */ role) => member?.roles?.includes(role.id));
      const names = roles.sort((a, b) => b.position - a.position).map((role) => role.name);
      blocks.push({
        type: "entry",
        ...(icon && { avatar: `https://cdn.discordapp.com/icons/${id}/${icon}.png?size=64` }),
        title: name + (owner === userId ? " (owner)" : ""),
        subtitle: [nick, member?.joined_at && `joined ${new Date(member.joined_at).toDateString()}`].filter(Boolean).join(", "),
        text: names.slice(0, 8).join(", ") + (names.length > 8 ? ` and ${names.length - 8} more roles` : ""),
        actions: [{ label: "Go there", onPress: () => phoenix.ui.openUrl?.(`discord://-/channels/${id}`) }],
      });
    }
    return blocks;
  },
});
