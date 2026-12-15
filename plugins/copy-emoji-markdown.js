// @description Copies the custom emojis in a message as text you can paste into your own.
// @version 0.1.0
// @author Happy enderman, Vishnya
// @original-authors Happy enderman (1083437693347827764), Vishnya (282541644484575233)
// @platform desktop
// @tags chat, emojis
// @permissions messages
// @ts-check

/*
 * CopyEmojiMarkdown for Pandacord, a port of CopyEmojiMarkdown
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/copyEmojiMarkdown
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

/** @param {Phoenix.MessageContext} context */
const emojis = ({ message }) => [...new Set(message?.content?.match(/<a?:\w+:\d+>/g) ?? [])];

phoenix.ui.addMessageAction({
  label: "Copy Emoji Markdown",
  visible: (context) => emojis(context).length > 0,
  onPress(context) {
    const found = emojis(context);
    phoenix.ui.copy(found.join(" "));
    phoenix.ui.toast(found.length === 1 ? "Emoji copied" : `${found.length} emojis copied`);
  },
});
