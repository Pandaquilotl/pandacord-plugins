// @description Hides games and other activities you choose from your status.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Nuckyz, Cookie
// @original-authors Nuckyz (235834946571337729), Cookie (721853658941227088)
// @platform desktop
// @tags privacy, status, games
// @permissions gateway-send
// @ts-check

/*
 * IgnoreActivities for Pandacord, a port of IgnoreActivities
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/ignoreActivities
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
  names: {
    type: "text",
    multiline: true,
    title: "Hide these",
    description: "One name per line, as it shows on your profile. Upper and lower case do not matter.",
    default: "",
  },
  only: {
    type: "switch",
    title: "Show only these instead",
    description: "Turns the list around, so everything not on it is hidden",
    default: false,
  },
  all: { type: "switch", title: "Hide every activity", default: false },
});

/** The kind that is a custom status, which always stays. */
const CUSTOM = 4;

phoenix.gateway.onSend(3, (presence) => {
  if (!Array.isArray(presence.activities)) return;
  const names = settings.names.split("\n").map((name) => name.trim().toLowerCase());
  const activities = presence.activities.filter((activity) => {
    if (activity?.type === CUSTOM) return true;
    if (settings.all) return false;
    const name = String(activity?.name ?? "").trim().toLowerCase();
    return names.includes(name) === settings.only;
  });
  if (activities.length !== presence.activities.length) return { ...presence, activities };
});
