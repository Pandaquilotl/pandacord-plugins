// @description Keeps Spotify playing while you talk in voice, and keeps showing it while you are idle.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Cynosphere, Nuckyz
// @original-authors Cynosphere (150745989836308480), Nuckyz (235834946571337729)
// @platform desktop
// @tags music, voice
// @ts-check

/*
 * SpotifyCrack for Pandacord, a port of SpotifyCrack
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/spotifyCrack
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

const settings = phoenix.settings.define({
  voice: { type: "switch", title: "Do not pause Spotify while I talk", default: true, onChange: () => apply() },
  idle: { type: "switch", title: "Keep showing what I listen to while I am idle", default: true, onChange: () => apply() },
});

/** @type {(Phoenix.Remover | undefined)[]} */
let held = [];

function apply() {
  for (const remove of held) remove?.();
  held = [
    settings.voice ? phoenix.spotify?.keepPlayingInVoice?.() : undefined,
    settings.idle ? phoenix.spotify?.keepActivityWhenIdle?.() : undefined,
  ];
}
apply();
