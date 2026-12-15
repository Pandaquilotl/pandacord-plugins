// @description Adds Decode Base64 to the menu of messages that contain Base64 text.
// @version 0.1.1
// @author ThePirateStoner
// @original-authors ThePirateStoner (1196220620376121381)
// @platform desktop
// @tags chat, developer
// @ts-check

/*
 * BaseDecoder for Pandacord, a port of BaseDecoder
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/baseDecoder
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

const FOUND = /(?<![A-Za-z0-9+/_=-])[A-Za-z0-9+/_-]{8,}={0,2}(?![A-Za-z0-9+/_=-])/g;
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** The text `code` holds, or null when it is no Base64 of readable text. @param {string} code */
function decode(code) {
  const plain = code.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  if (plain.length % 4 === 1) return null;
  let bits = 0;
  let held = 0;
  let escaped = "";
  for (const letter of plain) {
    held = ((held << 6) | LETTERS.indexOf(letter)) & 0xffffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      escaped += `%${((held >> bits) & 255).toString(16).padStart(2, "0")}`;
    }
  }
  try {
    const text = decodeURIComponent(escaped);
    return /[\x00-\x08\x0e-\x1f\x7f]/.test(text) ? null : text;
  } catch {
    return null;
  }
}

/** @param {string | undefined} content */
const decoded = (content) =>
  (content?.match(FOUND) ?? []).map(decode).filter((text) => text !== null && text.trim() !== "");

phoenix.ui.addMessageAction({
  label: "Decode Base64",
  visible: ({ message }) => decoded(message?.content).length > 0,
  async onPress({ message }) {
    const text = decoded(message?.content).join("\n\n");
    if ((await phoenix.ui.showSheet({ title: "Decoded Base64", text, options: ["Copy"] })) === 0) {
      phoenix.ui.copy(text);
      phoenix.ui.toast("Copied");
    }
  },
});
