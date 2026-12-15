// @description Shows people's local time next to their name in chat, once you set their time zone.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Syncxv, creations
// @original-authors Syncxv (549244932213309442), creations (209830981060788225)
// @platform desktop
// @tags chat, time, profiles
// @permissions messages
// @ts-check

/*
 * Timezones for Pandacord, a port of Timezones
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/timezones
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

/** Minutes ahead of UTC, by user id. @type {Record<string, number>} */
const zones = phoenix.storage.get("zones") ?? {};

/** @param {number} value */
const two = (value) => String(value).padStart(2, "0");

/** @param {number} minutes */
function clock(minutes) {
  const at = new Date(Date.now() + minutes * 60_000);
  return `${two(at.getUTCHours())}:${two(at.getUTCMinutes())}`;
}

/** @param {number} minutes */
const label = (minutes) =>
  `UTC${minutes < 0 ? "-" : "+"}${Math.floor(Math.abs(minutes) / 60)}:${two(Math.abs(minutes) % 60)}`;

/** The minutes in text like "UTC+2", "-5" or "+5:30", or null. @param {string} text */
function parse(text) {
  const parts = /^\s*(?:utc|gmt)?\s*(?:([+-])\s*(\d{1,2})(?::?([0-5]\d))?)?\s*$/i.exec(text);
  if (!parts || !text.trim()) return null;
  const minutes = Number(parts[2] ?? 0) * 60 + Number(parts[3] ?? 0);
  return minutes > 14 * 60 ? null : parts[1] === "-" ? 0 - minutes : minutes;
}

const times = phoenix.ui.addMessageHeaderDecoration?.({
  render({ userId }) {
    return userId in zones ? { text: clock(zones[userId]), color: 0xff949ba4 } : null;
  },
});

let running = true;
phoenix.onUnload(() => {
  running = false;
});
(async () => {
  while (running) {
    await phoenix.sleep(60_000 - (Date.now() % 60_000) + 50);
    if (running) for (const user of Object.keys(zones)) times?.update?.(user);
  }
})();

/** @param {string} user @param {number | null} minutes */
function choose(user, minutes) {
  if (minutes === null) delete zones[user];
  else zones[user] = minutes;
  phoenix.storage.set("zones", zones);
  times?.update?.(user);
  page.update?.(user);
}

// Desktop opens this from the menu of a message, for the person who wrote it.
const page = phoenix.ui.addProfileTab({
  title: "Time Zone",
  render({ userId }) {
    if (!userId) return [{ type: "text", text: "Could not tell whose profile this is." }];
    const set = userId in zones;
    /** @type {Phoenix.ProfileBlock[]} */
    const blocks = [
      { type: "text", text: set ? `It is ${clock(zones[userId])} for them (${label(zones[userId])}).` : "No time zone set." },
      { type: "text", text: "This is a fixed offset, so change it when their clocks change for summer or winter." },
      {
        type: "input",
        placeholder: "Like UTC+2, -5 or +5:30",
        sendButton: true,
        onSubmit(text) {
          const minutes = parse(text);
          if (minutes === null) phoenix.ui.toast("Write it like UTC+2, -5 or +5:30");
          else choose(userId, minutes);
        },
      },
    ];
    if (set) blocks.push({ type: "button", label: "Remove time zone", danger: true, onPress: () => choose(userId, null) });
    return blocks;
  },
});
