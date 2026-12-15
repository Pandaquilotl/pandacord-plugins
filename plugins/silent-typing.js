// @description Port of Vencord/Equicord SilentTyping: stops Discord from telling others you are typing. Toggle it in the plugin's settings.
// @version 0.1.0
// @author ported from Vencord's SilentTyping (Vendicated, Nuckyz, Sqaaakoi) for Pandacord
// @platform desktop
// @tags privacy, chat
// @permissions discord

/*
 * SilentTyping for Pandacord, a port of Vencord's SilentTyping
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/silentTyping
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors
 *
 * This program is free software: you can redistribute it and/or modify it under
 * the terms of the GNU General Public License as published by the Free Software
 * Foundation, either version 3 of the License, or (at your option) any later
 * version. It is distributed WITHOUT ANY WARRANTY; see the LICENSE file.
 */

const settings = phoenix.settings.define({
  enabled: {
    type: "switch",
    title: "Hide my typing indicator",
    description: "While on, the typing request is dropped before it reaches Discord. Messages still send normally.",
    default: true,
  },
});

let dropped = 0;

// Discord sends POST /channels/{id}/typing while you type. Dropping it in the request
// hook (matched by path suffix in Rust, so other calls never enter JS) is the whole plugin.
const remove = phoenix.discord.onRequest({ method: "POST", pathSuffix: "/typing" }, () => {
  if (!settings.enabled) return;
  dropped += 1;
  if (dropped === 1) phoenix.log.info("silent-typing: dropping typing requests");
  return false;
});

phoenix.onUnload(() => {
  if (typeof remove === "function") remove();
});
