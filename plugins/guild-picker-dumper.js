// @description Copies links to all of a server's emojis or stickers.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Cortex, Samwich, synthxcx, thororen
// @original-authors Cortex (913205935319691335), Samwich (976176454511509554), synthxcx (1116836557396119613), thororen (848339671629299742)
// @platform desktop
// @tags servers, emojis
// @permissions gateway
// @ts-check

/*
 * GuildPickerDumper for Pandacord, a port of GuildPickerDumper
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/guildPickerDumper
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

/** @param {string | undefined} server @param {string} what @param {() => Promise<string[]>} list */
async function copy(server, what, list) {
  if (!server) return;
  const links = await list();
  if (links.length) phoenix.ui.copy(links.join("\n"));
  phoenix.ui.toast(links.length ? `Copied links to ${links.length} ${what}` : `This server has no ${what}`);
}

/** @param {string} server */
async function emojis(server) {
  const [row] = await phoenix.stores.sql("SELECT json_extract(CAST(v AS TEXT), '$.emojis') AS list FROM guilds WHERE k = ?", pad(server));
  /** @type {Phoenix.Emoji[]} */
  const found = JSON.parse(String(row?.list ?? "[]"));
  return found.map(({ id, name, animated }) => `${name}: https://cdn.discordapp.com/emojis/${id}.${animated ? "gif" : "png"}`);
}

/** @param {string} server */
async function stickers(server) {
  const [row] = await phoenix.stores.sql("SELECT CAST(v AS TEXT) AS list FROM guild_stickers WHERE k = ?", pad(server));
  /** @type {Phoenix.Sticker[]} */
  const found = JSON.parse(String(row?.list ?? "[]"));
  // Kind 4 is a GIF. The animated PNGs of kind 2 end in png too.
  return found.map(({ id, name, format_type: kind }) => `${name}: https://media.discordapp.net/stickers/${id}.${kind === 4 ? "gif" : "png"}`);
}

phoenix.ui.addMenuAction?.({
  target: "guild",
  label: "Copy Links To",
  children: [
    { label: "Emojis", onPress: ({ guildId }) => void copy(guildId, "emojis", () => emojis(String(guildId))) },
    { label: "Stickers", onPress: ({ guildId }) => void copy(guildId, "stickers", () => stickers(String(guildId))) },
  ],
});
