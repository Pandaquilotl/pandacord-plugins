// @description Mutes servers as you join them, and sets their other notification settings.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Glitchy, Nuckyz, carince, Mopi, GabiRP
// @original-authors Glitchy (269567451199569920), Nuckyz (235834946571337729), carince (818323528755314698), Mopi (1022189106614243350), GabiRP (507955112027750401)
// @platform desktop
// @tags servers, notifications
// @permissions gateway, discord
// @ts-check

/*
 * NewGuildSettings for Pandacord, a port of NewGuildSettings
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/newGuildSettings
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
  mute: { type: "switch", title: "Mute new servers", default: true },
  everyone: { type: "switch", title: "Suppress @everyone and @here", default: true },
  roles: { type: "switch", title: "Suppress role mentions", default: true },
  events: { type: "switch", title: "Mute new events", default: true },
  messages: {
    type: "select",
    title: "Notify me about",
    options: [
      { value: "3", label: "What the server suggests" },
      { value: "0", label: "All messages" },
      { value: "1", label: "Only mentions" },
      { value: "2", label: "Nothing" },
    ],
    default: "3",
  },
});

/** @param {string} server */
async function apply(server) {
  const answer = await phoenix.discord
    .patch(`/users/@me/guilds/${server}/settings`, {
      muted: settings.mute,
      suppress_everyone: settings.everyone,
      suppress_roles: settings.roles,
      mute_scheduled_events: settings.events,
      ...(settings.messages !== "3" && { message_notifications: Number(settings.messages) }),
    })
    .catch(() => null);
  phoenix.ui.toast(answer?.ok ? "Applied your settings for new servers" : "Could not change the server's settings");
}

phoenix.on(phoenix.gateway.guildCreate, (guild) => {
  const { joined_at: joined, id } = /** @type {Phoenix.GatewayGuild & { joined_at?: string }} */ (guild);
  // Servers you are in already come the same way, as Discord starts.
  if (joined && Math.abs(Date.now() - Date.parse(joined)) < 60_000) apply(id);
});

phoenix.ui.addMenuAction?.({
  target: "guild",
  label: "Apply New Server Settings",
  onPress({ guildId }) {
    if (guildId) apply(guildId);
  },
});
