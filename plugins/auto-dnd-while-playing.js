// @description Shows you as Do Not Disturb to others while you play a game.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author thororen
// @original-authors thororen (848339671629299742)
// @platform desktop
// @tags status, games
// @permissions gateway-send
// @ts-check

/*
 * AutoDNDWhilePlaying for Pandacord, a port of AutoDNDWhilePlaying
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/autoDndWhilePlaying.discordDesktop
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
  status: {
    type: "select",
    title: "Status while playing",
    description: "This changes what others see. Your own notifications stay as they are.",
    options: [
      { value: "dnd", label: "Do Not Disturb" },
      { value: "idle", label: "Idle" },
      { value: "invisible", label: "Invisible" },
      { value: "online", label: "Online" },
    ],
    default: "dnd",
  },
});

phoenix.gateway.onSend(3, (presence) => {
  const activities = Array.isArray(presence.activities) ? presence.activities : [];
  if (presence.status === "invisible" || !activities.some((activity) => activity?.type === 0)) return;
  return { ...presence, status: settings.status };
});
