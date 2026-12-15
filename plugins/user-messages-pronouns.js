// @description Shows people's pronouns next to their name in chat, once you have opened their profile.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Tyman, TheKodeToad, V, Elvyra
// @original-authors Tyman (487443883127472129), TheKodeToad (706152404072267788), V (343383572805058560), Elvyra (708275751816003615)
// @platform desktop
// @tags chat, profiles
// @permissions discord
// @ts-check

/*
 * UserMessagesPronouns for Pandacord, a port of UserMessagesPronouns
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/userMessagesPronouns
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

/** Pronouns by user id. @type {Record<string, string>} */
const known = phoenix.storage.get("pronouns") ?? {};

const names = phoenix.ui.addMessageHeaderDecoration?.({
  render({ userId }) {
    return known[userId] ? { text: known[userId], color: 0xff949ba4 } : null;
  },
});

// Asking Discord for every profile in a chat would be far too many requests, so this only reads
// the profiles you open.
phoenix.discord.onResponse({ method: "GET", pathPrefix: "/users/", pathSuffix: "/profile" }, (response) => {
  /** @type {{ user?: { id: string }, user_profile?: { pronouns?: string }, guild_member_profile?: { pronouns?: string } } | null} */
  const profile = response.status === 200 ? response.json() : null;
  if (!profile?.user) return;
  const { id } = profile.user;
  const pronouns = (profile.guild_member_profile?.pronouns || profile.user_profile?.pronouns || "").trim().toLowerCase();
  if ((known[id] ?? "") === pronouns) return;
  if (pronouns) known[id] = pronouns;
  else delete known[id];
  phoenix.storage.set("pronouns", known);
  names?.update?.(id);
});
