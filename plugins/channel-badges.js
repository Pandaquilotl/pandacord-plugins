// @description Marks private, age-restricted and slow channels in the channel list.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author creations, thororen
// @original-authors creations (209830981060788225), thororen (848339671629299742)
// @platform desktop
// @tags servers, appearance
// @permissions gateway
// @ts-check

/*
 * ChannelBadges for Pandacord, a port of ChannelBadges
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/channelBadges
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

const settings = phoenix.settings.define({
  which: {
    type: "multiselect",
    title: "Mark these",
    options: [
      { value: "PRIVATE", label: "Private channels" },
      { value: "18+", label: "Age-restricted channels" },
      { value: "SLOW", label: "Channels with slow mode" },
      { value: "NEWS", label: "Announcement channels" },
    ],
    default: ["PRIVATE", "18+"],
    onChange: () => redraw(),
  },
});

/** @returns {void} */
function redraw() {
  marks?.update?.();
}

const VIEW = 1n << 10n;
/** What fits each channel, by its id. @type {Map<string, string[]>} */
const kinds = new Map();

const marks = phoenix.ui.addChannelDecoration?.({
  side: "end",
  render({ channelId }) {
    const text = (kinds.get(channelId) ?? []).filter((kind) => settings.which.some((wanted) => wanted === kind)).join(" ");
    return text ? { text, color: 0xff949ba4 } : null;
  },
});

/** @param {Phoenix.Channel} channel @param {string} server */
function sort(channel, server) {
  const rules = channel.permission_overwrites ?? [];
  const found = [
    rules.some(({ id, deny }) => id === server && BigInt(deny) & VIEW) && "PRIVATE",
    channel.nsfw && "18+",
    (channel.rate_limit_per_user ?? 0) > 0 && "SLOW",
    channel.type === 5 && "NEWS",
  ].filter((kind) => typeof kind === "string");
  kinds.set(channel.id, found);
}

phoenix.stores
  .sql("SELECT k, CAST(v AS TEXT) AS v FROM channels WHERE k NOT LIKE '00000000000000000000:%'")
  .then((rows) => {
    for (const { k, v } of rows) sort(JSON.parse(String(v)), String(k).split(":")[0].replace(/^0+/, ""));
    marks?.update?.();
  })
  .catch((error) => phoenix.log.warn(String(error)));

const { channelCreate, channelUpdate } = phoenix.gateway;
/** @param {unknown} payload */
function changed(payload) {
  const channel = /** @type {Phoenix.Channel} */ (payload);
  if (!channel.guild_id) return;
  sort(channel, channel.guild_id);
  marks?.update?.(channel.id);
}
if (channelCreate) phoenix.on(channelCreate, changed);
if (channelUpdate) phoenix.on(channelUpdate, changed);
