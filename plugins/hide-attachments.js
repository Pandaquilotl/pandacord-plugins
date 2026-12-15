// @description Hides the attachments and embeds of single messages, only for you.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author V, c0nnorgg
// @original-authors V (343383572805058560), c0nnorgg (1088882977985003620)
// @platform desktop
// @tags chat, media
// @permissions messages
// @ts-check

/*
 * HideAttachments for Pandacord, a port of HideAttachments
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/hideAttachments
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors
 *
 * Written in December 2026 for Pandacord's plugin API. It follows the original's description, but
 * none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

/** What was taken off each message. @type {Map<string, Pick<Phoenix.Message, "attachments" | "embeds">>} */
const hidden = new Map();

phoenix.ui.addMessageAction({
  label: "Hide Attachments",
  visible: ({ messageId, message }) =>
    !hidden.has(messageId) && Boolean(message?.attachments?.length || message?.embeds?.length),
  onPress({ message }) {
    if (!message) return;
    const { id, channel_id, attachments, embeds } = message;
    if (phoenix.messages.updateLocal({ id, channel_id, attachments: [], embeds: [] })) hidden.set(id, { attachments, embeds });
    else phoenix.ui.toast("Could not hide them");
  },
});

phoenix.ui.addMessageAction({
  label: "Show Attachments",
  visible: ({ messageId }) => hidden.has(messageId),
  onPress({ messageId, message }) {
    const parts = hidden.get(messageId);
    if (!parts || !message) return;
    phoenix.messages.updateLocal({ id: messageId, channel_id: message.channel_id, ...parts });
    hidden.delete(messageId);
  },
});
