// @description Shows the embed of a link that was sent without one, only for you.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Suffocate
// @original-authors Suffocate (772601756776923187)
// @platform desktop
// @tags chat
// @permissions messages, discord
// @ts-check

/*
 * ShowMessageEmbeds for Pandacord, a port of ShowMessageEmbeds
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/showMessageEmbeds
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Written in December 2026 for Pandacord's plugin API. It follows the original's description, but
 * none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

/** @param {Phoenix.MessageContext} context */
const links = ({ message }) => [...new Set(message?.content?.match(/https?:\/\/[^\s<>]*[^\s<>.,:;"')|\]]/g) ?? [])].slice(0, 5);

phoenix.ui.addMessageAction({
  label: "Show Embeds",
  visible: (context) => links(context).length > 0 && !context.message?.embeds?.length,
  async onPress(context) {
    const { message } = context;
    if (!message) return;
    const answer = await phoenix.discord.post("/unfurler/embed-urls", { urls: links(context) }).catch(() => null);
    if (!answer?.ok) return phoenix.ui.toast("Discord could not load the embeds");
    /** @type {{ embeds?: Phoenix.Embed[] }} */
    const { embeds = [] } = answer.json();
    if (!embeds.length) return phoenix.ui.toast("These links have no embeds");
    phoenix.messages.updateLocal({ id: message.id, channel_id: message.channel_id, embeds });
  },
});
