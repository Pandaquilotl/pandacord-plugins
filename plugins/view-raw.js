// @description Adds View Raw to the message menu, which shows a message's unformatted text and data.
// @version 0.1.1
// @author King Fish, V, rad, lillith <3
// @original-authors King Fish (499400512559382538), V (343383572805058560), rad (610945092504780823), lillith <3 (799319081723232267)
// @platform desktop
// @tags chat, developer
// @ts-check

/*
 * ViewRaw for Pandacord, a port of ViewRaw
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/viewRaw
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

phoenix.ui.addMessageAction({
  label: "View Raw",
  visible: ({ message }) => !!message,
  async onPress({ message }) {
    if (!message) return;
    const data = JSON.stringify(message, null, 2);
    const options = message.content ? ["Copy Text", "Copy Data"] : ["Copy Data"];
    const picked = await phoenix.ui.showSheet({
      title: "Raw message",
      text: message.content ? `${message.content}\n\n${data}` : data,
      monospace: true,
      options,
    });
    if (picked < 0) return;
    phoenix.ui.copy(options[picked] === "Copy Text" ? message.content : data);
    phoenix.ui.toast("Copied");
  },
});
