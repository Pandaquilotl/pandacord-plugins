// @description Shows a rank next to your friends in the member list, based on how long you have been friends.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author Samwich, luca.beyer
// @original-authors Samwich (976176454511509554), luca.beyer (405090676771127317)
// @platform desktop
// @tags friends
// @permissions discord
// @ts-check

/*
 * FriendshipRanks for Pandacord, a port of FriendshipRanks
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/friendshipRanks
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Written in December 2026 for Pandacord's plugin API. It does what the original's description
 * says, but none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

const DAY = 86_400_000;
/** Longest first: days, rank, color. @type {[number, string, number][]} */
const RANKS = [
  [1826, "Bestie", 0xffeb459e],
  [730, "Royal", 0xffa970ff],
  [365, "Star", 0xfff0b232],
  [182, "Fighter", 0xfff23f43],
  [90, "Burning", 0xffff7a33],
  [30, "Blooming", 0xff5eb3ff],
  [0, "Sprout", 0xff3ba55d],
];

/** When each friend was added. @type {Map<string, number>} */
let since = new Map();
const ranks = phoenix.ui.addMemberDecoration?.({
  render({ userId }) {
    const added = since.get(userId);
    if (added === undefined) return null;
    const days = (Date.now() - added) / DAY;
    const rank = RANKS.find(([least]) => days >= least);
    return rank ? { text: rank[1], color: rank[2] } : null;
  },
});

let running = true;
phoenix.onUnload(() => {
  running = false;
});

async function load() {
  // Requests fail until Discord has made one of its own.
  while (running) {
    const answer = await phoenix.discord.get("/users/@me/relationships").catch(() => null);
    if (answer?.ok) {
      /** @type {{ id: string, type: number, since?: string }[]} */
      const all = answer.json();
      since = new Map(
        all.filter(({ type, since }) => type === 1 && since).map((friend) => [friend.id, Date.parse(friend.since ?? "")]),
      );
      ranks?.update?.();
      return;
    }
    await phoenix.sleep(60_000);
  }
}
load();
phoenix.onAccountSwitch(() => {
  since = new Map();
  load();
});
