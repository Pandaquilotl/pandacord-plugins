// @description Adds Hide Message to the message menu. The message is hidden only for you, until Discord loads it again.
// @version 0.1.1
// @author yash
// @original-authors yash (889150838658977874)
// @platform desktop
// @tags chat, privacy
// @permissions messages
// @ts-check

/*
 * HideMessages for Pandacord, a port of HideMessages
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/hideMessages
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
  label: "Hide Message",
  visible: ({ message }) => !!message,
  onPress({ message }) {
    if (message && !phoenix.messages.deleteLocal(message.channel_id, message.id)) {
      phoenix.ui.toast("Could not hide this message");
    }
  },
});
