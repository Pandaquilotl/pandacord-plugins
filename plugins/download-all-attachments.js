// @description Opens every file attached to a message in your browser, to save them in one go.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author dhopcs, sprxsheep
// @original-authors dhopcs (206309860038410240), sprxsheep (130964561900732416)
// @platform desktop
// @tags chat, media
// @permissions messages
// @ts-check

/*
 * DownloadAllAttachments for Pandacord, a port of DownloadAllAttachments
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/downloadAllAttachments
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

phoenix.ui.addMessageAction({
  label: "Download All Attachments",
  visible: ({ message }) => (message?.attachments?.length ?? 0) > 1,
  async onPress({ message }) {
    const files = message?.attachments ?? [];
    const go = await phoenix.ui.choose({
      title: "Download all attachments",
      message: `This opens ${files.length} files in your browser. Only do this if you trust the sender.`,
      options: ["Open them", "Cancel"],
    });
    if (go !== 0) return;
    for (const { url } of files) {
      phoenix.ui.openUrl?.(url);
      await phoenix.sleep(400);
    }
  },
});
