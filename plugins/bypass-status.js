// @description Still tells you about chosen people, channels and servers while you are on Do Not Disturb.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author Inbestigator
// @original-authors Inbestigator (761777382041714690)
// @platform desktop
// @tags notifications
// @permissions gateway, discord
// @ts-check

/*
 * BypassStatus for Pandacord, a port of BypassStatus
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/bypassStatus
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

/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user?.id ?? null;
});
// Every account stays connected, and a switch only changes which one is yours.
phoenix.onAccountSwitch((user) => {
  me = user;
});

const list = (/** @type {string} */ title, /** @type {string} */ description) =>
  /** @type {const} */ ({ type: "text", multiline: true, title, description, default: "" });
const settings = phoenix.settings.define({
  people: list("People", "User IDs, one per line. You hear about all of their DMs and pings."),
  channels: list("Channels", "Channel IDs, one per line. You hear about every message."),
  servers: list("Servers", "Server IDs, one per line. You hear about messages that ping you."),
});

/** @param {string} text @param {string | undefined} id */
const has = (text, id) => id !== undefined && text.split(/[\s,]+/).includes(id);

/** Your status, or null until Discord says. @type {string | null} */
let status = null;
/** @param {unknown} sessions */
function read(sessions) {
  if (!Array.isArray(sessions)) return;
  status = (sessions.find((session) => session?.session_id === "all") ?? sessions[0])?.status ?? status;
}
const { ready, sessionsReplace } = phoenix.gateway;
if (ready) phoenix.on(ready, (payload) => read(/** @type {{ sessions?: unknown }} */ (/** @type {unknown} */ (payload)).sessions));
if (sessionsReplace) phoenix.on(sessionsReplace, read);

phoenix.on(phoenix.gateway.messageCreate, (message) => {
  // On any other status Discord tells you itself.
  if ((status !== null && status !== "dnd") || message.author.id === me) return;
  const { author, guild_id: server, channel_id: channel } = message;
  const pinged = message.mention_everyone || message.mentions.some(({ id }) => id === me);
  const wanted =
    has(settings.channels, channel) ||
    (has(settings.people, author.id) && (!server || pinged)) ||
    (has(settings.servers, server) && pinged);
  if (!wanted) return;
  phoenix.ui.notify({
    title: author.global_name ?? author.username,
    body: message.content.slice(0, 200) || "(no text)",
    onPress: () => phoenix.ui.openUrl?.(`discord://-/channels/${server ?? "@me"}/${channel}/${message.id}`),
  });
});
