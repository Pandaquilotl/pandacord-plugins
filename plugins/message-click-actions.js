// @description Double-click a message to reply to it, or your own message to edit it.
// @version 0.1.1
// @author V
// @original-authors V (343383572805058560)
// @platform desktop
// @tags chat, shortcuts
// @ts-check

/*
 * MessageClickActions for Pandacord, a port of MessageClickActions
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/messageClickActions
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
  reply: { type: "switch", title: "Reply to other people's messages", default: true },
  edit: { type: "switch", title: "Edit my own messages", default: true },
});

phoenix.ui.onEvent("rowDoubleTap", ({ message, currentUserId, press }) => {
  if (!message) return;
  const mine = message.author.id === currentUserId;
  if (mine && settings.edit) press?.("message.actions.edit");
  else if (!mine && settings.reply) press?.("message.actions.reply");
});
