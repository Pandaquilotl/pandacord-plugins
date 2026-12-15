// @description Picks how long new server invites last and how often they can be used.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author VillainsRule
// @original-authors VillainsRule
// @platform desktop
// @tags servers
// @permissions discord
// @ts-check

/*
 * InviteDefaults for Pandacord, a port of InviteDefaults
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/inviteDefaults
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

const settings = phoenix.settings.define({
  age: {
    type: "select",
    title: "Invites last",
    options: [
      { value: "0", label: "Forever" },
      { value: "1800", label: "30 minutes" },
      { value: "3600", label: "1 hour" },
      { value: "21600", label: "6 hours" },
      { value: "43200", label: "12 hours" },
      { value: "86400", label: "1 day" },
      { value: "604800", label: "7 days" },
    ],
    default: "0",
  },
  uses: {
    type: "select",
    title: "Invites work for",
    options: [
      { value: "0", label: "Any number of people" },
      { value: "1", label: "1 person" },
      { value: "5", label: "5 people" },
      { value: "10", label: "10 people" },
      { value: "25", label: "25 people" },
      { value: "50", label: "50 people" },
      { value: "100", label: "100 people" },
    ],
    default: "0",
  },
  temporary: { type: "switch", title: "Remove people who get no role once they go offline", default: false },
});

/** How long Discord's own invites last unless you choose otherwise. */
const USUAL_AGE = 604_800;

phoenix.discord.onRequest({ method: "POST", pathPrefix: "/channels/", pathSuffix: "/invites" }, (request) => {
  /** @type {{ max_age?: number, max_uses?: number, target_type?: number } | null} */
  const invite = request.json();
  // Anything but the usual values was picked in the invite window, and an invite to a stream or an
  // activity is made for the moment.
  if (!invite || invite.target_type) return;
  if ((invite.max_age ?? USUAL_AGE) !== USUAL_AGE || invite.max_uses) return;
  return {
    body: { ...invite, max_age: Number(settings.age), max_uses: Number(settings.uses), temporary: settings.temporary },
  };
});
