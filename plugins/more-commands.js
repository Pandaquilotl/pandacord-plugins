// @description Slash commands that add a kaomoji to your message: /lenny, /smug, /happy, /sad, /bear, /angry and /dissatisfaction
// @version 0.1.0
// @author ported from MoreCommands (Vencord/Equicord contributors) for Pandacord
// @platform desktop
// @tags chat, commands, fun
// @permissions messages
// @ts-check

/*
 * MoreCommands for Pandacord, a port of MoreCommands
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/more-commands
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

const FACES = {
  lenny: { face: "( ͡° ͜ʖ ͡°)", description: "Adds a lenny face" },
  dissatisfaction: { face: "＞﹏＜", description: "Adds a dissatisfied face" },
  smug: { face: "ಠ_ಠ", description: "Adds a smug face" },
  happy: { face: "(｡◕‿◕｡)", description: "Adds a happy face" },
  sad: { face: "(╥﹏╥)", description: "Adds a sad face" },
  bear: { face: "ʕ•ᴥ•ʔ", description: "Adds a bear" },
  angry: { face: "(╬ Ò﹏Ó)", description: "Adds an angry face" }
};

for (const [name, { face, description }] of Object.entries(FACES)) {
  phoenix.commands.register({
    name,
    description,
    execute(args) {
      const text = args.trim();
      return text ? `${text} ${face}` : face;
    },
  });
}
