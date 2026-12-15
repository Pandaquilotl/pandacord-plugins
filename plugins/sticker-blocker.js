// @description Hides stickers you block from new messages.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Samwich
// @original-authors Samwich (976176454511509554)
// @platform desktop
// @tags chat, emojis
// @permissions gateway, messages
// @ts-check

/*
 * StickerBlocker for Pandacord, a port of StickerBlocker
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/stickerBlocker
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

/** Names by sticker id. @type {Record<string, string>} */
let blocked = phoenix.storage.get("blocked") ?? {};

phoenix.settings.define({
  list: {
    type: "button",
    title: "Blocked stickers",
    description: "Shows them, and unblocks the one you pick",
    async onPress() {
      const ids = Object.keys(blocked);
      if (!ids.length) return phoenix.ui.toast("You have not blocked any stickers");
      const pick = await phoenix.ui.choose({ title: "Unblock which sticker?", options: ids.map((id) => blocked[id]) });
      if (pick < 0) return;
      const { [ids[pick]]: name, ...rest } = blocked;
      blocked = rest;
      phoenix.storage.set("blocked", blocked);
      phoenix.ui.toast(`Unblocked ${name}`);
    },
  },
});

phoenix.hook(phoenix.gateway.messageCreate, {
  before(message) {
    const stickers = message.sticker_items ?? [];
    const kept = stickers.filter(({ id }) => !(id in blocked));
    if (kept.length === stickers.length) return;
    return { ...message, sticker_items: kept, content: message.content || "*(blocked sticker)*" };
  },
});

phoenix.ui.addMessageAction({
  label: "Block Sticker",
  danger: true,
  visible: ({ message }) => Boolean(message?.sticker_items?.length),
  onPress({ message }) {
    if (!message) return;
    for (const { id, name } of message.sticker_items ?? []) blocked[id] = name;
    phoenix.storage.set("blocked", blocked);
    const { id, channel_id, content } = message;
    phoenix.messages.updateLocal({ id, channel_id, sticker_items: [], content: content || "*(blocked sticker)*" });
  },
});
