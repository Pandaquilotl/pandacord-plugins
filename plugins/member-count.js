// @description Shows how many members a server has, and how many are online, when you point at it.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author V, Commandtechno, Apexo
// @original-authors V (343383572805058560), Commandtechno (296776625432035328), Apexo (228548952687902720)
// @platform desktop
// @tags servers
// @permissions gateway, discord
// @ts-check

/*
 * MemberCount for Pandacord, a port of MemberCount
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/memberCount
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

/** @typedef {{ at: number, members: number, online: number | null }} Count */
/** @type {Map<string, Count>} */
const counts = new Map();

/** 12,345 for 12345. @param {number} value */
const commas = (value) => String(value).replace(/\B(?=(\d{3})+$)/g, ",");

/** @param {string} guild */
async function load(guild) {
  counts.set(guild, { at: Date.now(), members: counts.get(guild)?.members ?? 0, online: counts.get(guild)?.online ?? null });
  const rows = await phoenix.stores.sql(
    "SELECT json_extract(CAST(v AS TEXT), '$.member_count') AS members FROM guilds WHERE k = ?",
    pad(guild),
  );
  /** @type {Count} */
  const count = { at: Date.now(), members: Number(rows[0]?.members ?? 0), online: null };
  counts.set(guild, count);
  tooltip?.update?.(guild);
  // Discord is asked only about a server the pointer rests on.
  await phoenix.sleep(400);
  if (tooltip?.isLatest && !tooltip.isLatest(guild)) return void (count.at = 0);
  const answer = await phoenix.discord.get(`/guilds/${guild}?with_counts=true`).catch(() => null);
  if (!answer?.ok) return;
  /** @type {{ approximate_member_count?: number, approximate_presence_count?: number }} */
  const live = answer.json();
  count.members = live.approximate_member_count ?? count.members;
  count.online = live.approximate_presence_count ?? null;
  tooltip?.update?.(guild);
}

const tooltip = phoenix.ui.addServerTooltip?.({
  render({ guildId }) {
    const count = counts.get(guildId);
    if (!count || Date.now() - count.at > 300_000) load(guildId).catch((error) => phoenix.log.warn(String(error)));
    if (!count?.members) return null;
    const members = { text: `${commas(count.members)} members`, color: 0xff949ba4 };
    return count.online === null ? members : [{ text: `${commas(count.online)} online`, color: 0xff23a55a }, members];
  },
});
