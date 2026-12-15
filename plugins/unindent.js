// @description Removes the extra indentation from code blocks when you send them, so pasted code lines up
// @version 0.1.0
// @author ported from Unindent (Vencord/Equicord contributors) for Pandacord
// @platform desktop
// @tags chat, code
// @permissions messages
// @ts-check

/*
 * Unindent for Pandacord, a port of Unindent
 * https://github.com/Equicord/Equicord/tree/main/src/plugins/unindent
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Changed in December 2026: rewritten for Pandacord's plugin API. It does what the original's
 * description says, but none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

const BLOCK = /(```[^\n`]*\n)([\s\S]*?)(```)/g;

/** @param {string} code */
function dedent(code) {
  const lines = code.split("\n");
  const filled = lines.filter((line) => line.trim() !== "");
  if (filled.length === 0) return code;
  const indent = Math.min(...filled.map((line) => (line.match(/^[ \t]*/) ?? [""])[0].length));
  return indent === 0 ? code : lines.map((line) => line.slice(indent)).join("\n");
}

phoenix.messages.onSend((text) => {
  const out = text.replace(BLOCK, (_all, open, code, close) => open + dedent(code) + close);
  return out === text ? undefined : out;
});
