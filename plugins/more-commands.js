// @description Adds kaomoji commands such as /lenny, /smug and /happy.
// @version 0.1.4
// @author ArjixWasTaken, Amy, Samu, zyqunix, Shady Goat, thororen, Korbo, verticalsync., Samwich, Fafa, Jacob.Tm, voidbbg
// @original-authors ArjixWasTaken (674710789138939916), Amy (603229858612510720), Samu (702973430449832038), zyqunix (1201415921802170388), Shady Goat (376079696489742338), thororen (848339671629299742), Korbo (455856406420258827), verticalsync. (1207087393929171095), Samwich (976176454511509554), Fafa (428188716641812481), Jacob.Tm (302872992097107991), voidbbg (117126234588184582)
// @platform desktop
// @tags chat, commands, fun
// @ts-check

/*
 * MoreCommands for Pandacord, a port of MoreCommands
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/moreCommands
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
    options: [{ name: "message", description: "Text to put before the face" }],
    execute(args) {
      const text = args.trim();
      return text ? `${text} ${face}` : face;
    },
  });
}
