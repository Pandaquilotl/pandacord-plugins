// @description Fixes your last message with s/find/replace/: send it and your message is edited in place
// @warning Experimental. It edits your last message through Discord's API, which is tested against a mock, not live Discord.
// @version 0.1.0
// @author ported from SedEnhanced (Vencord/Equicord contributors) for Pandacord
// @platform desktop
// @tags chat, edit
// @permissions messages, gateway, discord
// @ts-check

/*
 * SedEnhanced for Pandacord, a port of SedEnhanced
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/sedEnhanced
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

const lastOwn = new Map();
const SED = /^s\/((?:\\\/|[^/])+)\/((?:\\\/|[^/])*)\/?([gimsuy]*)$/;

phoenix.on(phoenix.gateway.messageCreate, (message) => {
  phoenix.discord.me().then((me) => {
    if (me && message.author.id === me.id) {
      lastOwn.set(message.channel_id, { id: message.id, content: message.content });
    }
  });
});
phoenix.on(phoenix.gateway.messageUpdate, (message) => {
  const known = lastOwn.get(message.channel_id);
  if (known && known.id === message.id && typeof message.content === "string") {
    known.content = message.content;
  }
});

phoenix.messages.onSend((text, ctx) => {
  const found = SED.exec(text.trim());
  if (!found || !ctx.channelId) return;
  const channelId = ctx.channelId;
  const last = lastOwn.get(channelId);
  if (!last) {
    phoenix.ui.toast("No message of yours in this channel to fix yet");
    return false;
  }
  if (found[1].length > 200) {
    phoenix.ui.toast("That pattern is too long");
    return false;
  }
  let content;
  try {
    content = last.content.replace(new RegExp(found[1], found[3]), found[2].replace(/\\\//g, "/"));
  } catch {
    phoenix.ui.toast("That is not a valid pattern");
    return false;
  }
  if (content === last.content) {
    phoenix.ui.toast("Nothing in your last message matched");
    return false;
  }
  phoenix.discord
    .request(`/channels/${channelId}/messages/${last.id}`, { method: "PATCH", body: { content } })
    .then((response) => {
      if (!response.ok) phoenix.ui.toast(`Discord refused the edit (${response.status})`);
    });
  return false;
});
