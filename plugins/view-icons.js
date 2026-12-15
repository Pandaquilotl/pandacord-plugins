// @description Opens avatars, banners and server icons in full size.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author V, TheKodeToad, Nuckyz, verticalsync.
// @original-authors V (343383572805058560), TheKodeToad (706152404072267788), Nuckyz (235834946571337729), verticalsync. (1207087393929171095)
// @platform desktop
// @tags media, profiles, servers
// @permissions gateway, discord
// @ts-check

/*
 * ViewIcons for Pandacord, a port of ViewIcons
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/viewIcons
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

/** @param {string} folder @param {string} id @param {string | null | undefined} hash */
function show(folder, id, hash) {
  if (!hash) return phoenix.ui.toast("There is none");
  const ending = hash.startsWith("a_") ? "gif" : "png";
  phoenix.ui.openUrl?.(`https://cdn.discordapp.com/${folder}/${id}/${hash}.${ending}?size=4096`);
}

/** @param {string | undefined} id @param {"avatar" | "banner"} part */
async function person(id, part) {
  if (!id) return;
  const answer = await phoenix.discord.get(`/users/${id}`).catch(() => null);
  if (!answer?.ok) return phoenix.ui.toast("Could not load this person");
  /** @type {{ avatar?: string | null, banner?: string | null }} */
  const user = answer.json();
  if (part === "avatar" && !user.avatar) {
    return phoenix.ui.openUrl?.(`https://cdn.discordapp.com/embed/avatars/${(BigInt(id) >> 22n) % 6n}.png`);
  }
  show(`${part}s`, id, user[part]);
}

/** @param {string | undefined} id @param {"icon" | "banner" | "splash"} part @param {string} folder */
async function server(id, part, folder) {
  if (!id) return;
  const rows = await phoenix.stores.sql(
    `SELECT json_extract(CAST(v AS TEXT), '$.properties.${part}') AS hash FROM guilds WHERE k = ?`,
    pad(id),
  );
  show(folder, id, rows[0]?.hash ? String(rows[0].hash) : null);
}

phoenix.ui.addMenuAction?.({
  target: "user",
  label: "View Images",
  children: [
    { label: "Avatar", onPress: ({ userId }) => void person(userId, "avatar") },
    { label: "Banner", onPress: ({ userId }) => void person(userId, "banner") },
  ],
});

phoenix.ui.addMenuAction?.({
  target: "guild",
  label: "View Images",
  children: [
    { label: "Icon", onPress: ({ guildId }) => void server(guildId, "icon", "icons") },
    { label: "Banner", onPress: ({ guildId }) => void server(guildId, "banner", "banners") },
    { label: "Invite background", onPress: ({ guildId }) => void server(guildId, "splash", "splashes") },
  ],
});
