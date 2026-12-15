// @description Stops mentions from people you choose from pinging you. You still see their messages.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author DKA
// @original-authors DKA (119386840624005121)
// @platform desktop
// @tags notifications
// @permissions gateway
// @ts-check

/*
 * SilenceUsers for Pandacord, a port of SilenceUsers
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/silenceUsers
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
    title: "User IDs to silence",
    description: "One user ID per line or separated by commas. Turn on Developer Mode in Discord's settings to copy an ID.",
    default: "",
  },
});

/** @param {Phoenix.GatewayMessage} message */
function silence(message) {
  if (!message.author || !settings.users.split(/[\s,]+/).includes(message.author.id)) return;
  message.mention_everyone = false;
  message.mention_roles = [];
  message.mentions = [];
  return message;
}

phoenix.hook(phoenix.gateway.messageCreate, { before: silence });
phoenix.hook(phoenix.gateway.messageUpdate, { before: silence });
