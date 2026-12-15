// @description Adds "ington" to a random word in your messages. Off until you turn it on.
// @version 0.1.1
// @author zyqunix, BioTomateDE
// @original-authors zyqunix (1201415921802170388), BioTomateDE (553499669226061844)
// @platform desktop
// @tags chat, fun
// @permissions messages
// @ts-check

/*
 * Ingtoninator for Pandacord, a port of Ingtoninator
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/ingtoninator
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

const settings = phoenix.settings.define({
  on: { type: "switch", title: "Change my messages", default: false },
  chance: { type: "number", title: "Chance for each message, in percent", default: 100 },
});

phoenix.messages.onSend((text) => {
  if (!settings.on || Math.random() * 100 >= settings.chance || /`|https?:\/\//.test(text)) return;
  const words = [...text.matchAll(/(?<![\w<@#:&/'’])[a-z]{3,}(?![\w>:'’])/gi)];
  if (!words.length) return;
  const word = words[Math.floor(Math.random() * words.length)];
  const end = (word.index ?? 0) + word[0].length;
  const shouting = word[0] === word[0].toUpperCase();
  return text.slice(0, end) + (shouting ? "INGTON" : "ington") + text.slice(end);
});
