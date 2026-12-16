// @description Turns a time typed between backticks, like `18:30`, into a timestamp everyone sees in their own time zone.
// @version 0.1.2
// @author V, GGTyler, Grzesiek11
// @original-authors V (343383572805058560), GGTyler (143117463788191746), Grzesiek11 (368475654662127616)
// @platform desktop
// @tags chat, time
// @permissions messages
// @ts-check

/*
 * SendTimestamps for Pandacord, a port of SendTimestamps
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/sendTimestamps
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors
 *
 * Written in December 2026 for Pandacord's plugin API. It does what the original's description
 * says, but none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

/** @param {string} match @param {string} hour @param {string} minute @param {string | undefined} half */
function stamp(match, hour, minute, half) {
  let hours = Number(hour);
  const minutes = Number(minute);
  if (half) {
    if (hours < 1 || hours > 12) return match;
    hours = (hours % 12) + (half.toUpperCase() === "PM" ? 12 : 0);
  }
  if (hours > 23 || minutes > 59) return match;
  const at = new Date();
  at.setHours(hours, minutes, 0, 0);
  // A time already past means tomorrow's. The current minute is not past yet.
  if (at.getTime() + 60_000 <= Date.now()) at.setDate(at.getDate() + 1);
  return `<t:${Math.round(at.getTime() / 1000)}:t>`;
}

phoenix.messages.onSend((text) => {
  const out = text.replace(/(?<!`)`(\d{1,2}):(\d{2}) ?(AM|PM)?`(?!`)/gi, stamp);
  if (out !== text) return out;
});
