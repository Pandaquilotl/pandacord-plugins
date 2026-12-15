// @description Stops your replies from pinging the person you reply to.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author DustyAngel47, rae, pylix, outfoxxed
// @original-authors DustyAngel47 (714583473804935238), rae (1398136199503282277), pylix (492949202121261067), outfoxxed (837425748435796060)
// @platform desktop
// @tags chat, notifications
// @permissions discord
// @ts-check

/*
 * NoReplyMention for Pandacord, a port of NoReplyMention
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/noReplyMention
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

phoenix.discord.onRequest({ method: "POST", pathPrefix: "/channels/", pathSuffix: "/messages" }, (request) => {
  /** @type {{ message_reference?: { type?: number }, allowed_mentions?: object } | null} */
  const message = request.json();
  // Type 1 is a forward, which pings nobody.
  if (!message?.message_reference || message.message_reference.type === 1) return;
  // Without this list Discord would take the missing kinds as turned off too.
  const mentions = message.allowed_mentions ?? { parse: ["users", "roles", "everyone"] };
  return { body: { ...message, allowed_mentions: { ...mentions, replied_user: false } } };
});
