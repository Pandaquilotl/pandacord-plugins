// @description Colors all of Discord in shades of one color you pick.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Nuckyz
// @original-authors Nuckyz (235834946571337729)
// @platform desktop
// @tags appearance
// @ts-check

/*
 * ClientTheme for Pandacord, a port of ClientTheme
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/clientTheme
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

const settings = phoenix.settings.define({
  color: { type: "text", title: "Color", description: "Six digits, like #313338", default: "#313338", onChange: () => apply() },
});

/** `part` moved toward black or white by `by`, from -1 to 1. @param {number} part @param {number} by */
const shade = (part, by) => Math.round(by < 0 ? part * (1 + by) : part + (255 - part) * by);

/** @param {number[]} color @param {number} by */
const hex = (color, by) => `#${color.map((part) => shade(part, by).toString(16).padStart(2, "0")).join("")}`;

function apply() {
  const digits = /^#?([0-9a-f]{6})$/i.exec(settings.color.trim())?.[1];
  if (!digits) return phoenix.ui.toast("Write the color as six digits, like #313338");
  const color = [0, 2, 4].map((at) => parseInt(digits.slice(at, at + 2), 16));
  const light = (color[0] * 299 + color[1] * 587 + color[2] * 114) / 1000 > 140;
  const css = `:root {
    --bg-primary: ${hex(color, 0)};
    --bg-secondary: ${hex(color, -0.12)};
    --bg-tertiary: ${hex(color, -0.25)};
    --bg-elevated: ${hex(color, light ? 0.3 : 0.07)};
    --ui-border-color: ${hex(color, light ? -0.3 : 0.15)};
    --text-normal: ${light ? "#1e1f22" : "#f2f3f5"};
    --text-muted: ${hex(color, light ? -0.6 : 0.55)};
  }`;
  if (!phoenix.themes?.setCss(css)) phoenix.ui.toast("This Discord version cannot be themed");
}
apply();
