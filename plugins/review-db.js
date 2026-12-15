// @description Reads the reviews people left about someone on ReviewDB.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author mantikafasi, V
// @original-authors mantikafasi (287555395151593473), V (343383572805058560)
// @platform desktop
// @tags profiles
// @permissions messages, http
// @ts-check

/*
 * ReviewDB for Pandacord, a port of ReviewDB
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/reviewDB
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

/** @typedef {{ comment: string, timestamp: number, type: number,
 *   sender: { discordID: string, username: string, profilePhoto: string } }} Review */

/** @param {string} text @returns {Phoenix.ProfileBlock[]} */
const say = (text) => [{ type: "text", text }];

/** ReviewDB's own notices come as reviews of this kind. */
const NOTICE = 3;

// Desktop opens this from the menu of a message, for the person who wrote it.
phoenix.ui.addProfileTab({
  title: "Reviews",
  async render({ userId }) {
    if (!userId) return say("Could not tell whose profile this is.");
    const answer = await phoenix
      .fetch(`https://manti.vendicated.dev/api/reviewdb/users/${userId}/reviews?flags=0&offset=0`, {
        headers: { "User-Agent": "phoenix-plugin" },
      })
      .catch(() => null);
    if (!answer?.ok) return say("ReviewDB did not answer. Try again later.");
    /** @type {{ reviews?: Review[], reviewCount?: number, hasOptedOut?: boolean }} */
    const { reviews = [], reviewCount = 0, hasOptedOut } = answer.json();
    if (hasOptedOut) return say("They do not want reviews.");
    const shown = reviews.filter(({ type }) => type !== NOTICE).slice(0, 30);
    if (!shown.length) return say("Nobody has reviewed them yet.");
    return [
      { type: "text", title: `${reviewCount} reviews`, text: "Anyone can write these. They are opinions, not facts." },
      ...shown.map((review) => ({
        type: /** @type {const} */ ("entry"),
        avatar: review.sender.profilePhoto,
        title: review.sender.username,
        subtitle: new Date(review.timestamp * 1000).toDateString(),
        text: review.comment,
      })),
    ];
  },
});
