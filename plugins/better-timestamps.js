// @description Turns times like `18:30`, @time 15:00 UTC+2 or @time 24m in your messages into timestamps everyone sees in their own time zone.
// @version 0.1.1
// @author V, GGTyler, Grzesiek11, creations
// @original-authors V (343383572805058560), GGTyler (143117463788191746), Grzesiek11 (368475654662127616), creations (209830981060788225)
// @platform desktop
// @tags chat, time
// @permissions messages
// @ts-check

/*
 * BetterTimestamps for Pandacord, which combines ports of SendTimestamps and BetterTimeMention
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/sendTimestamps
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/betterTimeMention
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Written in December 2026 for Pandacord's plugin API. It does what both originals' descriptions
 * say, and its pattern for time units is adapted from BetterTimeMention's code.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

const settings = phoenix.settings.define({
  backticks: {
    type: "switch",
    title: "Times in backticks",
    description: "Turns `18:30` or `6:30 PM` into that time in your time zone",
    default: true,
  },
  mentions: {
    type: "switch",
    title: "@time",
    description: "Turns @time 18:30, @time 15:00 UTC+2 and @time 24m into timestamps",
    default: true,
  },
});

/** @type {Record<string, number>} */
const SECONDS = { s: 1, m: 60, h: 3600, d: 86_400, w: 604_800 };
const UNIT = "(?:seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|wks?|w)";
const SPAN = `(-?)((?:\\d+(?:\\.\\d+)?\\s*${UNIT}(?![a-z])\\s*)+)`;
const ZONE = "(?:utc|gmt)(?:\\s*([+-])(\\d{1,2})(?::?(\\d{2}))?(?!\\d))?";
const CLOCK = "(\\d{1,2}):([0-5]\\d)(?:\\s*(am|pm)(?![a-z]))?";
/** @param {string} pattern */
const mention = (pattern) => new RegExp(`(?<!\\w)@time\\s+${pattern}`, "gi");

/** The hour on a 24-hour clock, or undefined when the clock never shows that time.
 * @param {string} hour @param {string} minute @param {string | undefined} half
 */
function hour24(hour, minute, half) {
  const hours = Number(hour);
  if (Number(minute) > 59) return undefined;
  if (!half) return hours > 23 ? undefined : hours;
  if (hours < 1 || hours > 12) return undefined;
  return (hours % 12) + (half.toLowerCase() === "pm" ? 12 : 0);
}

/** A timestamp of the next time the clock shows `hours:minutes`, in the zone `offset` ms ahead
 * of UTC, or in your own zone without one. A time that passed less than a minute ago stays today.
 * @param {number} hours @param {number} minutes @param {number} [offset]
 */
function next(hours, minutes, offset) {
  const now = Date.now();
  if (offset === undefined) {
    const day = new Date(now);
    day.setHours(hours, minutes, 0, 0);
    if (day.getTime() + 60_000 <= now) {
      // Setting today's time may have shifted it across a daylight-saving gap.
      day.setTime(now);
      day.setDate(day.getDate() + 1);
      day.setHours(hours, minutes, 0, 0);
    }
    return `<t:${Math.round(day.getTime() / 1000)}:t>`;
  }
  const there = new Date(now + offset);
  let at = Date.UTC(there.getUTCFullYear(), there.getUTCMonth(), there.getUTCDate(), hours, minutes) - offset;
  if (at + 60_000 <= now) at += 86_400_000;
  return `<t:${Math.round(at / 1000)}:t>`;
}

/** @param {string | undefined} sign @param {string | undefined} ahead @param {string | undefined} rest */
function offsetOf(sign, ahead, rest) {
  const hours = Number(ahead ?? 0);
  const minutes = Number(rest ?? 0);
  if (hours > 23 || minutes > 59) return null;
  return (sign === "-" ? -1 : 1) * (hours * 60 + minutes) * 60_000;
}

/** @param {string} match @param {string} hour @param {string} minute @param {string | undefined} half @param {number | null} [offset] */
function clock(match, hour, minute, half, offset) {
  const hours = hour24(hour, minute, half);
  return hours === undefined || offset === null ? match : next(hours, Number(minute), offset);
}

/** @param {string} _match @param {string} sign @param {string} span */
function fromSpan(_match, sign, span) {
  let seconds = 0;
  for (const [, amount, unit] of span.matchAll(/(\d+(?:\.\d+)?)\s*([a-z])[a-z]*/gi)) {
    seconds += Number(amount) * SECONDS[unit.toLowerCase()];
  }
  const at = Math.round(Date.now() / 1000 + (sign ? -seconds : seconds));
  return `<t:${at}:f>${/\s*$/.exec(span)?.[0] ?? ""}`;
}

phoenix.messages.onSend((text) => {
  let out = text;
  if (settings.backticks) {
    out = out.replace(/(?<!`)`(\d{1,2}):(\d{2}) ?(AM|PM)?`(?!`)/gi, (match, hour, minute, half) => clock(match, hour, minute, half));
  }
  if (settings.mentions) {
    out = out
      .replace(mention(`${CLOCK}(?:\\s*(${ZONE}))?`), (match, hour, minute, half, zone, sign, ahead, rest) =>
        clock(match, hour, minute, half, zone ? offsetOf(sign, ahead, rest) : undefined))
      .replace(mention(`${ZONE}\\s+${CLOCK}`), (match, sign, ahead, rest, hour, minute, half) =>
        clock(match, hour, minute, half, offsetOf(sign, ahead, rest)))
      .replace(mention(SPAN), fromSpan);
  }
  return out === text ? undefined : out;
});
