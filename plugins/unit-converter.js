// @description Adds Convert Units to the message menu, for metric to imperial and back.
// @version 0.1.2
// @author sadan
// @original-authors sadan (521819891141967883)
// @platform desktop
// @tags chat, tools
// @ts-check

/*
 * UnitConverter for Pandacord, a port of UnitConverter
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/unitConverter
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

/** @param {number} value */
const round = (value) => String(Math.round(value * 100) / 100);

/** @param {number} inches */
function feet(inches) {
  const whole = Math.round(inches);
  return whole >= 12 ? `${Math.floor(whole / 12)}ft ${whole % 12}in` : `${round(inches)}in`;
}

/** Each unit's names and what a number of it comes to. @type {[RegExp, (value: number) => string][]} */
const UNITS = [
  [/^(km\/h|kmh|kph)$/i, (v) => `${round(v / 1.609344)} mph`],
  [/^(mph|mi\/h)$/i, (v) => `${round(v * 1.609344)} km/h`],
  [/^(km|kilomet(er|re)s?)$/i, (v) => `${round(v / 1.609344)} miles`],
  [/^(miles?|mi)$/i, (v) => `${round(v * 1.609344)} km`],
  [/^(cm|centimet(er|re)s?)$/i, (v) => feet(v / 2.54)],
  [/^(mm|millimet(er|re)s?)$/i, (v) => `${round(v / 25.4)}in`],
  [/^(m|met(er|re)s?)$/, (v) => feet(v * 39.37008)],
  [/^(ft|feet|foot)$/i, (v) => `${round(v * 0.3048)} m`],
  [/^inch(es)?$/i, (v) => `${round(v * 2.54)} cm`],
  [/^(yards?|yd)$/i, (v) => `${round(v * 0.9144)} m`],
  [/^(kgs?|kilos?|kilograms?)$/i, (v) => `${round(v * 2.204623)} lbs`],
  [/^(lbs?|pounds?)$/i, (v) => `${round(v / 2.204623)} kg`],
  [/^(g|grams?)$/, (v) => `${round(v / 28.34952)} oz`],
  [/^(oz|ounces?)$/i, (v) => `${round(v * 28.34952)} g`],
  [/^(l|lit(er|re)s?)$/i, (v) => `${round(v / 3.785412)} US gallons`],
  [/^(gal|gallons?)$/i, (v) => `${round(v * 3.785412)} liters`],
  [/^(°? ?C|° ?c|celsius)$/, (v) => `${round(v * 1.8 + 32)}°F`],
  [/^(°? ?F|° ?f|fahrenheit)$/, (v) => `${round((v - 32) / 1.8)}°C`],
];

/** @param {string} text */
function convert(text) {
  /** @type {string[]} */
  const lines = [];
  // Heights like 5'11" or 5ft 11in, before their halves are read on their own.
  const rest = text.replace(
    /(?<![\w.])(\d+)(?: ?(?:ft|feet) ?(\d{1,2}) ?in(?:ch(?:es)?)?(?!\w)|' ?(\d{1,2})(?:"|''|(?!\w)))/gi,
    (all, whole, long, short) => {
      lines.push(`${all} = ${round((Number(whole) * 12 + Number(long ?? short)) * 0.0254)} m`);
      return " ";
    },
  );
  for (const [, number, unit] of rest.matchAll(/(?<![\w.]|\d,)(-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?) ?(°? ?[a-z]+(?:\/h)?)(?![\w/])/gi)) {
    const found = UNITS.find(([name]) => name.test(unit));
    if (found) lines.push(`${number} ${unit} = ${found[1](Number(number.replace(/,/g, "")))}`);
  }
  return lines;
}

/** @type {Map<string, string>} */
const shown = new Map();
const line = phoenix.ui.addMessageAccessory({ render: ({ messageId }) => shown.get(messageId) });

phoenix.ui.addMessageAction({
  label: "Convert Units",
  visible: ({ message }) => convert(message?.content ?? "").length > 0,
  onPress({ messageId, message }) {
    if (!shown.delete(messageId)) shown.set(messageId, convert(message?.content ?? "").join("\n"));
    line.update?.(messageId);
  },
});
