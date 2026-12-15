// @description Copies the colors of someone's profile from their menu.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Crxa, Cortex, gir0fa
// @original-authors Crxa (711604934201704469), Cortex (913205935319691335), gir0fa (1282734265955520545)
// @platform desktop
// @tags profiles
// @permissions discord
// @ts-check

/*
 * CopyProfileColors for Pandacord, a port of CopyProfileColors
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/copyProfileColors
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

phoenix.ui.addMenuAction?.({
  target: "user",
  label: "Copy Profile Colors",
  async onPress({ id }) {
    const answer = await phoenix.discord.get(`/users/${id}/profile?with_mutual_guilds=false`).catch(() => null);
    if (!answer?.ok) return phoenix.ui.toast("Could not load this profile");
    /** @type {{ user_profile?: { theme_colors?: number[] | null, accent_color?: number | null } }} */
    const { user_profile: profile } = answer.json();
    const colors = profile?.theme_colors ?? [profile?.accent_color].filter((color) => typeof color === "number");
    if (!colors.length) return phoenix.ui.toast("Their profile has no colors");
    const text = colors.map((color) => `#${color.toString(16).padStart(6, "0")}`).join(", ");
    phoenix.ui.copy(text);
    phoenix.ui.toast(`Copied ${text}`);
  },
});
