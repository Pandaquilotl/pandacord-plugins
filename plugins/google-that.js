// @description Adds /google, which sends a Google search link for whatever you type.
// @version 0.1.4
// @author Samwich, krystalskullofficial
// @original-authors Samwich (976176454511509554), krystalskullofficial (929208515883569182)
// @platform desktop
// @tags chat, commands
// @ts-check

/*
 * GoogleThat for Pandacord, a port of GoogleThat
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/googleThat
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

phoenix.commands.register({
  name: "google",
  description: "Sends a Google search link for what you type",
  options: [{ name: "search", description: "What to search for", required: true }],
  execute(args, ctx) {
    const query = args.trim();
    if (!query) {
      ctx.reply("Type what to search for, like /google how do magnets work");
      return;
    }
    return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  },
});
