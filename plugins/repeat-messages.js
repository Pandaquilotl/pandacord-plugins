// @description Adds Repeat to the message menu, which sends the same text again without pinging anyone.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author ✨Tolgchu✨, thororen
// @original-authors ✨Tolgchu✨ (329671025312923648), thororen (848339671629299742)
// @platform desktop
// @tags chat, fun
// @permissions discord
// @ts-check

/*
 * RepeatMessages for Pandacord, a port of RepeatMessages
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/repeatMessages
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

phoenix.ui.addMessageAction({
  label: "Repeat",
  visible: ({ message }) => !!message?.content,
  async onPress({ message }) {
    if (!message?.content) return;
    const answer = await phoenix.discord
      .post(`/channels/${message.channel_id}/messages`, { content: message.content, allowed_mentions: { parse: [] } })
      .catch(() => null);
    if (!answer?.ok) phoenix.ui.toast("Could not repeat this message");
  },
});
