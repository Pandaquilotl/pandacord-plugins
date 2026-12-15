// @description /google searches Google for you and sends the link
// @version 0.1.0
// @author ported from GoogleThat (Vencord/Equicord contributors) for Pandacord
// @platform desktop
// @tags chat, commands
// @permissions messages
// @ts-check

/*
 * GoogleThat for Pandacord, a port of GoogleThat
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/google-that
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
  execute(args, ctx) {
    const query = args.trim();
    if (!query) {
      ctx.reply("Type what to search for, like /google how do magnets work");
      return;
    }
    return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  },
});
