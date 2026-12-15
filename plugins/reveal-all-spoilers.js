// @description Shows a message with all of its spoilers revealed.
// @version 0.1.0
// @author whqwert
// @original-authors whqwert (586239091520176128)
// @platform desktop
// @tags chat
// @permissions messages
// @ts-check

/*
 * RevealAllSpoilers for Pandacord, a port of RevealAllSpoilers
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/revealAllSpoilers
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

const SPOILER = /\|\|([\s\S]+?)\|\|/g;

phoenix.ui.addMessageAction({
  label: "Reveal Spoilers",
  visible: ({ message }) => (message?.content ?? "").search(SPOILER) >= 0,
  onPress({ message }) {
    phoenix.ui.showSheet({ title: "Spoilers revealed", text: (message?.content ?? "").replace(SPOILER, "$1") });
  },
});
