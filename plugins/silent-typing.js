// @description Hides that you are typing, with a button in the message box to turn it off and on.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author V, rini, Im_Banana
// @original-authors V (343383572805058560), rini, Im_Banana (635250116688871425)
// @platform desktop
// @tags privacy, chat
// @permissions discord
// @ts-check

/*
 * SilentTyping for Pandacord, a port of SilentTyping
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/silentTyping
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
  hide: { type: "switch", title: "Hide that I'm typing", default: true, onChange: () => draw() },
  button: { type: "switch", title: "Show the button in the message box", default: true, onChange: () => place() },
});

const ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm1 3v2h2V8zm4 0v2h2V8zm4 0v2h2V8zm4 0v2h2V8zM8 14v2h8v-2z"/></svg>';

/** @type {Phoenix.ButtonRemover | null} */
let button = null;

function draw() {
  button?.update({
    label: settings.hide ? "Typing is hidden" : "Typing is shown",
    tint: settings.hide ? 0xfff23f43 : null,
  });
}

function place() {
  button?.();
  button = null;
  if (!settings.button) return;
  button = phoenix.ui.addComposerButton({
    icon: ICON,
    label: "Typing",
    onPress() {
      settings.hide = !settings.hide;
      draw();
    },
  });
  draw();
}
place();

// Answered here, so Discord's client takes it as sent.
phoenix.discord.onRequest({ method: "POST", pathPrefix: "/channels/", pathSuffix: "/typing" }, () => {
  if (settings.hide) return { response: { status: 204, body: "" } };
});
