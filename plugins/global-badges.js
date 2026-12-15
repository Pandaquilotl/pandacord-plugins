// @description Shows badges from other Discord mods in chat. Asks badges.equicord.org about each person you see.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author HypedDomi, wolfieeeeeeee, thororen, August (auggeeo)
// @original-authors HypedDomi (354191516979429376), wolfieeeeeeee (347096063569559553), thororen (848339671629299742), August (auggeeo) (594864203102158859)
// @platform desktop
// @tags chat, profiles
// @permissions http
// @ts-check

/*
 * GlobalBadges for Pandacord, a port of GlobalBadges
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/globalBadges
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

/** Badge images by user id, null while they load. @type {Map<string, string[] | null>} */
const badges = new Map();
/** When asking about someone failed, by user id. @type {Map<string, number>} */
const failed = new Map();
/** Drawn where a badge's image cannot be. */
const DOT = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="m12 2 3 7h7l-5.500 4.500L18.500 21 12 16.500 5.500 21l2-7.500L2 9h7z"/></svg>';

const shown = phoenix.ui.addMessageHeaderDecoration?.({
  render({ userId }) {
    const held = badges.get(userId);
    if (held === undefined && Date.now() - (failed.get(userId) ?? 0) > 60_000) load(userId);
    return held?.length ? { icons: held.map((uri) => ({ svg: DOT, color: 0xff5865f2, uri })) } : null;
  },
});

/** @param {string} user */
async function load(user) {
  badges.set(user, null);
  const answer = await phoenix
    .fetch(`https://badges.equicord.org/${user}`, { headers: { "User-Agent": "phoenix-plugin" } })
    .catch(() => null);
  if (!answer?.ok && answer?.status !== 404) {
    badges.delete(user);
    failed.set(user, Date.now());
    return;
  }
  /** @type {{ badges?: { badge: string }[] }} */
  const { badges: list = [] } = answer.json();
  // Discord's own badges are show-badges-in-chat's to draw, and SVG files cannot be drawn here.
  const images = list.map(({ badge }) => badge).filter((uri) => /^https:\/\//.test(uri) && !/\/discord\/|\.svg(\?|$)/.test(uri));
  badges.set(user, images.slice(0, 6));
  if (images.length) shown?.update?.(user);
}
