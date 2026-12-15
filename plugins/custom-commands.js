// @description Makes your own slash commands that send text you saved.
// @version 0.1.1
// @author V, Luny
// @original-authors V (343383572805058560), Luny (821472922140803112)
// @platform desktop
// @tags chat, commands
// @ts-check

/*
 * CustomCommands for Pandacord, a port of CustomCommands
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/customCommands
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

const settings = phoenix.settings.define({
  commands: {
    type: "text",
    multiline: true,
    title: "Commands",
    description:
      "One per line, like brb: be right back. Write \\n for a new line, and {text} where the text typed after the command goes.",
    default: "",
    onChange: (text) => register(text),
  },
});

/** @type {Phoenix.Remover[]} */
let registered = [];

/** @param {string} text */
function register(text) {
  for (const remove of registered) remove();
  registered = [];
  const names = new Set();
  const skipped = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const parts = /^\s*\/?([a-z0-9_-]{1,32})\s*:\s*(.+)$/.exec(line);
    if (!parts || names.has(parts[1])) {
      skipped.push(line.trim().slice(0, 30));
      continue;
    }
    const [, name, saved] = parts;
    names.add(name);
    const answer = saved.trim().replace(/\\n/g, "\n");
    registered.push(
      phoenix.commands.register({
        name,
        description: answer.replace(/\s+/g, " ").slice(0, 90),
        options: answer.includes("{text}") ? [{ name: "text", description: "Text to put in", required: true }] : [],
        execute: (args) => answer.split("{text}").join(args.trim()),
      }),
    );
  }
  if (skipped.length) phoenix.ui.toast(`Not a command, or named twice: ${skipped.join(", ")}`);
}
register(settings.commands);
