// @description Shows people's Discord badges next to their name in chat.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Inbestigator, krystalskullofficial
// @original-authors Inbestigator (761777382041714690), krystalskullofficial (929208515883569182)
// @platform desktop
// @tags chat, profiles
// @permissions gateway
// @ts-check

/*
 * ShowBadgesInChat for Pandacord, a port of ShowBadgesInChat
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/showBadgesInChat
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

/** The bit in a user's public flags, the badge's name and its image. @type {[number, string, string][]} */
const BADGES = [
  [0, "Staff", "5e74e9b61934fc1f67c65515d1f7e60d"],
  [1, "Partner", "3f9748e53446a137a052f3454e2de41e"],
  [18, "Moderator Alumni", "fee1624003e2fee35cb398e125dc479b"],
  [2, "HypeSquad Events", "bf01d1073931f921909045f3a39fd264"],
  [6, "HypeSquad Bravery", "8a88d63823d8a71cd5e390baa45efa02"],
  [7, "HypeSquad Brilliance", "011940fd013da3f7fb926e4a1cd2e618"],
  [8, "HypeSquad Balance", "3aa41de486fa12454c3761e8e223442e"],
  [3, "Bug Hunter", "2717692c7dca7289b35297368a940dd0"],
  [14, "Bug Hunter Gold", "848f79194d4be5ff5f81505cbd0ce1e6"],
  [22, "Active Developer", "6bdc42827a38498929a4920da12695d9"],
  [17, "Early Verified Bot Developer", "6df5892e0f35b051f8b61eace34f4967"],
  [9, "Early Supporter", "7060786766c9c840eb3019e725d2b358"],
];
/** Drawn where the badge's image cannot be. */
const DOT = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="m12 2 3 7h7l-5.500 4.500L18.500 21 12 16.500 5.500 21l2-7.500L2 9h7z"/></svg>';

/** Public flags by user id, null while they load. @type {Map<string, number | null>} */
const flags = new Map();

const badges = phoenix.ui.addMessageHeaderDecoration?.({
  render({ userId }) {
    const held = flags.get(userId);
    if (held === undefined) load(userId);
    const own = BADGES.filter(([bit]) => (held ?? 0) & (1 << bit));
    if (!own.length) return null;
    return {
      icons: own.map(([, , image]) => ({ svg: DOT, color: 0xff5865f2, uri: `https://cdn.discordapp.com/badge-icons/${image}.png` })),
    };
  },
});

/** @param {string} user */
async function load(user) {
  flags.set(user, null);
  const rows = await phoenix.stores.sql(
    "SELECT json_extract(CAST(v AS TEXT), '$.public_flags') AS flags FROM users WHERE k = ?",
    pad(user),
  );
  set(user, Number(rows[0]?.flags ?? 0));
}

/** @param {string} user @param {number} value */
function set(user, value) {
  const before = flags.get(user) ?? 0;
  flags.set(user, value);
  if (before !== value) badges?.update?.(user);
}

phoenix.on(phoenix.gateway.messageCreate, ({ author, webhook_id: hook }) => {
  if (!hook && typeof author.public_flags === "number") set(author.id, author.public_flags);
});
