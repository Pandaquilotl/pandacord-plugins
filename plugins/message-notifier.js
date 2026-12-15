// @description Shows a notification whenever someone you choose sends a message.
// @version 0.1.1
// @author cassie, mochie
// @original-authors cassie (280411966126948353), mochie (1043599230247374869)
// @platform desktop
// @tags notifications
// @permissions gateway, discord
// @ts-check

/*
 * MessageNotifier for Pandacord, a port of MessageNotifier
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/messageNotifier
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
  users: {
    type: "text",
    multiline: true,
    title: "User IDs to watch",
    description: "One user ID per line or separated by commas. Turn on Developer Mode in Discord's settings to copy an ID.",
    default: "",
  },
});

phoenix.on(phoenix.gateway.messageCreate, (message) => {
  if (!settings.users.split(/[\s,]+/).includes(message.author.id)) return;
  phoenix.ui.notify({
    title: `${message.author.global_name ?? message.author.username} sent a message`,
    body: message.content.slice(0, 200) || "(no text)",
  });
});
