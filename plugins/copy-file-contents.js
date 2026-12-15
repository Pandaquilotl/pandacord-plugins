// @description Copies the text inside an attached text file.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Obsidian, Nuckyz
// @original-authors Obsidian (683171006717755446), Nuckyz (235834946571337729)
// @platform desktop
// @tags chat, text
// @permissions messages, http
// @ts-check

/*
 * CopyFileContents for Pandacord, a port of CopyFileContents
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/copyFileContents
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

/** The most text worth putting on the clipboard, in bytes. */
const LIMIT = 2 << 20;
const TEXT = /\.(txt|md|log|json|jsonc|js|mjs|ts|tsx|jsx|css|scss|html?|xml|ya?ml|toml|ini|cfg|conf|csv|tsv|py|rs|go|c|h|cpp|hpp|cs|java|kt|lua|rb|php|sh|ps1|bat|sql|diff|patch)$/i;

/** @param {Phoenix.MessageContext} context */
const files = ({ message }) =>
  (message?.attachments ?? []).filter(
    ({ filename, content_type: type, size }) => size <= LIMIT && (type?.startsWith("text/") || TEXT.test(filename)),
  );

phoenix.ui.addMessageAction({
  label: "Copy File Contents",
  visible: (context) => files(context).length > 0,
  async onPress(context) {
    const found = files(context);
    const pick =
      found.length === 1 ? 0 : await phoenix.ui.choose({ title: "Copy which file?", options: found.map((file) => file.filename) });
    if (pick < 0) return;
    const answer = await phoenix.fetch(found[pick].url).catch(() => null);
    if (answer?.ok) phoenix.ui.copy(answer.text());
    phoenix.ui.toast(answer?.ok ? `Copied ${found[pick].filename}` : "Could not read the file");
  },
});
