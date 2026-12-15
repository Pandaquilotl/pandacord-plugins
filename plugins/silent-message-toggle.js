// @description Adds a button to the message box that sends your messages without notifying anyone.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author Nuckyz, CatNoir
// @original-authors Nuckyz (235834946571337729), CatNoir (260371016348336128)
// @platform desktop
// @tags chat, notifications
// @permissions discord
// @ts-check

/*
 * SilentMessageToggle for Pandacord, a port of SilentMessageToggle
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/silentMessageToggle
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

const settings = phoenix.settings.define({
  sticky: {
    type: "switch",
    title: "Stay on after sending",
    description: "Off silences only the next message",
    default: false,
  },
});

/** Discord's flag for a message that notifies nobody. */
const SILENT = 1 << 12;
/** @param {string} extra */
const icon = (extra) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7v5l-2 3v1h18v-1l-2-3V9a7 7 0 0 0-7-7zm-2.5 18a2.5 2.5 0 0 0 5 0z"/>${extra}</svg>`;
const BELL = icon("");
const SLASHED = icon('<path d="M3.3 2 2 3.3 20.7 22l1.3-1.3z"/>');

let silent = false;
const button = phoenix.ui.addComposerButton({
  icon: BELL,
  label: "Send silently: off",
  onPress() {
    show(!silent);
  },
});

/** @param {boolean} on */
function show(on) {
  silent = on;
  button.update({
    icon: on ? SLASHED : BELL,
    label: `Send silently: ${on ? "on" : "off"}`,
    tint: on ? 0xfff0b232 : null,
  });
}

phoenix.discord.onRequest({ method: "POST", pathPrefix: "/channels/", pathSuffix: "/messages" }, (request) => {
  if (!silent) return;
  /** @type {{ flags?: number } | null} */
  const message = request.json();
  if (!message) return;
  if (!settings.sticky) show(false);
  return { body: { ...message, flags: (message.flags ?? 0) | SILENT } };
});
