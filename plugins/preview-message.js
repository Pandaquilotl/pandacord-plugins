// @description Adds /preview, which shows you how a message will look before you send it.
// @version 0.1.1
// @author Syncxv
// @original-authors Syncxv (549244932213309442)
// @platform desktop
// @tags chat, commands
// @permissions messages
// @ts-check

/*
 * PreviewMessage for Pandacord, a port of PreviewMessage
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/previewMessage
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

phoenix.commands.register({
  name: "preview",
  description: "Shows a message only to you",
  options: [{ name: "message", description: "The message to preview", required: true }],
  execute(args, ctx) {
    const text = args.trim().replace(/\\n/g, "\n");
    if (!text) return;
    if (ctx.channelId) phoenix.messages.addLocal(ctx.channelId, text, { author: "Preview" });
    else ctx.reply(text);
  },
});
