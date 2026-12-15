// @description Adds a download option to voice messages.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author puv
// @original-authors puv (469441552251355137)
// @platform desktop
// @tags chat, media
// @permissions messages
// @ts-check

/*
 * VoiceDownload for Pandacord, a port of VoiceDownload
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/voiceDownload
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

/** Discord's flag for a voice message. */
const VOICE = 1 << 13;

phoenix.ui.addMessageAction({
  label: "Download Voice Message",
  visible: ({ message }) => Boolean((message?.flags ?? 0) & VOICE && message?.attachments?.length),
  onPress({ message }) {
    const file = message?.attachments?.[0];
    if (file) phoenix.ui.openUrl?.(file.url);
  },
});
