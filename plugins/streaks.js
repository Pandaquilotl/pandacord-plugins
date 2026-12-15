// @description Counts the days in a row you and a friend wrote each other, next to their name.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author Moowi, thororen
// @original-authors Moowi (246128594756173824), thororen (848339671629299742)
// @platform desktop
// @tags friends, fun
// @permissions gateway, discord
// @ts-check

/*
 * Streaks for Pandacord, a port of Streaks
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/streaks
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

/** Days are numbered, so yesterday is one less. @typedef {{ mine?: number, theirs?: number, last?: number, count: number }} Streak */
/** @type {Record<string, Streak>} */
const streaks = phoenix.storage.get("streaks") ?? {};

/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user?.id ?? null;
});
// Every account stays connected, and a switch only changes which one is yours.
phoenix.onAccountSwitch((user) => {
  me = user;
});

/** Today's number in your own time zone. */
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);

const flames = phoenix.ui.addMemberDecoration?.({
  render({ userId }) {
    const streak = streaks[userId];
    if (!streak?.last || streak.count < 2 || streak.last < today() - 1) return null;
    return { text: `\u{1f525} ${streak.count}`, color: 0xfff0b232 };
  },
});

// A flame is drawn once and kept, so a new day has to draw them again for one that is over to go.
let running = true;
phoenix.onUnload(() => {
  running = false;
});
(async () => {
  let day = today();
  while (running) {
    await phoenix.sleep(600_000);
    if (!running || day === today()) continue;
    day = today();
    for (const user of Object.keys(streaks)) flames?.update?.(user);
  }
})();

/** Who the DM `channel` is with. @param {string} channel */
async function partner(channel) {
  const [row] = await phoenix.stores.sql(
    "SELECT json_extract(CAST(v AS TEXT), '$.recipient_ids[0]') AS id FROM channels WHERE k LIKE ? LIMIT 1",
    `%:${pad(channel)}`,
  );
  return row?.id ? String(row.id) : null;
}

phoenix.on(phoenix.gateway.messageCreate, async (message) => {
  // Type 1 is a DM with one person.
  if (message.channel_type !== 1 || message.guild_id || message.author.bot || !me) return;
  const mine = message.author.id === me;
  const friend = mine ? await partner(message.channel_id) : message.author.id;
  if (!friend) return;
  const day = today();
  const streak = (streaks[friend] ??= { count: 0 });
  if (streak[mine ? "mine" : "theirs"] === day) return;
  streak[mine ? "mine" : "theirs"] = day;
  if (streak.mine === day && streak.theirs === day) {
    streak.count = streak.last === day - 1 ? streak.count + 1 : 1;
    streak.last = day;
  }
  phoenix.storage.set("streaks", streaks);
  flames?.update?.(friend);
});
