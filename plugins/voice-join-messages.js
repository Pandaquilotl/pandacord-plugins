// @description Tells you when a friend goes into a voice channel.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author Sqaaakoi, thororen
// @original-authors Sqaaakoi (259558259491340288), thororen (848339671629299742)
// @platform desktop
// @tags voice, friends, notifications
// @permissions gateway, discord
// @ts-check

/*
 * VoiceJoinMessages for Pandacord, a port of VoiceJoinMessages
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/voiceJoinMessages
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

/** Cache keys hold ids padded to 20 digits. @param {string} id */
const pad = (id) => id.padStart(20, "0");

const settings = phoenix.settings.define({
  only: {
    type: "text",
    multiline: true,
    title: "Only these friends",
    description: "User IDs, one per line. Leave it empty for all of your friends.",
    default: "",
  },
});

/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user?.id ?? null;
});
// Every account stays connected, and a switch only changes which one is yours.
phoenix.onAccountSwitch((user) => {
  me = user;
});

/** Where each person is, by user. @type {Map<string, string>} */
const places = new Map();

/** @param {string} table @param {string} field @param {string} condition @param {string} key */
async function read(table, field, condition, key) {
  const [row] = await phoenix.stores.sql(
    `SELECT json_extract(CAST(v AS TEXT), '$.${field}') AS value FROM ${table} WHERE ${condition}`,
    key,
  );
  return row?.value ?? null;
}

const states = phoenix.gateway.voiceStateUpdate;
if (states) {
  phoenix.on(states, async (payload) => {
    const state = /** @type {{ user_id?: string, channel_id?: string | null, guild_id?: string }} */ (payload);
    const { user_id: user, channel_id: channel } = state;
    if (!user || user === me) return;
    const before = places.get(user);
    if (channel) places.set(user, channel);
    else places.delete(user);
    if (!channel || before) return;
    const only = settings.only.split(/[\s,]+/).filter(Boolean);
    if (only.length && !only.includes(user)) return;
    if ((await read("relationships", "type", "k = ?", pad(user))) !== 1) return;
    const name = (await read("users", "global_name", "k = ?", pad(user))) ?? (await read("users", "username", "k = ?", pad(user)));
    const room = await read("channels", "name", "k LIKE ?", `%:${pad(channel)}`);
    const server = state.guild_id && (await read("guilds", "properties.name", "k = ?", pad(state.guild_id)));
    phoenix.ui.notify({
      title: `${name ?? "A friend"} is in voice`,
      body: [room, server].filter(Boolean).join(", ") || "A call",
      onPress: () => phoenix.ui.openUrl?.(`discord://-/channels/${state.guild_id ?? "@me"}/${channel}`),
    });
  });
}
