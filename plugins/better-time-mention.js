// @description Turns "@time 24m" or "@time 15:00 UTC+2" in your messages into a timestamp.
// @version 0.1.0
// @author creations
// @original-authors creations (209830981060788225)
// @platform desktop
// @tags chat, time
// @permissions messages
// @ts-check

/*
 * BetterTimeMention for Pandacord, a port of BetterTimeMention
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/betterTimeMention
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Written in December 2026 for Pandacord's plugin API. It follows the original, and its
 * pattern for time units is adapted from the original's code.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

/** @type {Record<string, number>} */
const SECONDS = { s: 1, m: 60, h: 3600, d: 86_400, w: 604_800 };
const UNIT = "(?:seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|wks?|w)";
const SPAN = `(-?)((?:\\d+(?:\\.\\d+)?\\s*${UNIT}(?![a-z])\\s*)+)`;
const ZONE = "(?:utc|gmt)(?:\\s*([+-])(\\d{1,2})(?::?([0-5]\\d))?(?!\\d))?";
const CLOCK = "(\\d{1,2}):([0-5]\\d)(?:\\s*(am|pm)(?![a-z]))?";

/** @param {string} text */
const find = (text) => new RegExp(`(?<!\\w)@time\\s+${text}`, "gi");

/** @param {string} match @param {string} sign @param {string} span */
function fromSpan(match, sign, span) {
  let seconds = 0;
  for (const [, amount, unit] of span.matchAll(/(\d+(?:\.\d+)?)\s*([a-z])[a-z]*/gi)) {
    seconds += Number(amount) * SECONDS[unit.toLowerCase()];
  }
  const at = Math.round(Date.now() / 1000 + (sign ? -seconds : seconds));
  return `<t:${at}:f>${/\s*$/.exec(span)?.[0] ?? ""}`;
}

/** @param {string} match @param {string[]} clock @param {string[]} zone */
function fromClock(match, [hour, minute, half], [sign, ahead, rest]) {
  let hours = Number(hour);
  if (half ? hours < 1 || hours > 12 : hours > 23) return match;
  if (half) hours = (hours % 12) + (half.toLowerCase() === "pm" ? 12 : 0);
  const offset = (sign === "-" ? -1 : 1) * (Number(ahead ?? 0) * 60 + Number(rest ?? 0)) * 60_000;
  const there = new Date(Date.now() + offset);
  let at = Date.UTC(there.getUTCFullYear(), there.getUTCMonth(), there.getUTCDate(), hours, Number(minute)) - offset;
  // A time already past means tomorrow's.
  if (at < Date.now()) at += 86_400_000;
  return `<t:${Math.round(at / 1000)}:t>`;
}

phoenix.messages.onSend((text) => {
  const out = text
    .replace(find(`${CLOCK}\\s*${ZONE}`), (match, ...parts) => fromClock(match, parts.slice(0, 3), parts.slice(3, 6)))
    .replace(find(`${ZONE}\\s+${CLOCK}`), (match, ...parts) => fromClock(match, parts.slice(3, 6), parts.slice(0, 3)))
    .replace(find(SPAN), fromSpan);
  if (out !== text) return out;
});
