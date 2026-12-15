// @description Keeps a list of who joined and left voice channels while Discord is open.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Sqaaakoi, thororen, verticalsync., Moxxie, fres, Amy
// @original-authors Sqaaakoi (259558259491340288), thororen (848339671629299742), verticalsync. (1207087393929171095), Moxxie (712653921692155965), fres (843448897737064448), Amy (603229858612510720)
// @platform desktop
// @tags voice, servers
// @permissions gateway
// @ts-check

/*
 * VoiceChannelLog for Pandacord, a port of VoiceChannelLog
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/voiceChannelLog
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

/** @typedef {{ user_id?: string, channel_id?: string | null, guild_id?: string,
 *   member?: { nick?: string | null, user?: Phoenix.User } }} VoiceState */

/** Lines by channel, newest last. @type {Map<string, string[]>} */
const logs = new Map();
/** Where each person is, by server and user. @type {Map<string, string>} */
const places = new Map();
/** @type {Set<string>} */
const voice = new Set();

phoenix.stores
  .sql("SELECT k FROM channels WHERE json_extract(CAST(v AS TEXT), '$.type') IN (2, 13)")
  .then((rows) => {
    for (const { k } of rows) voice.add(String(k).split(":")[1].replace(/^0+/, ""));
  })
  .catch((error) => phoenix.log.warn(String(error)));

/** @param {string} channel @param {string} text */
function write(channel, text) {
  const lines = logs.get(channel) ?? [];
  lines.push(`${new Date().toTimeString().slice(0, 8)}  ${text}`);
  if (lines.length > 200) lines.shift();
  logs.set(channel, lines);
  voice.add(channel);
}

const states = phoenix.gateway.voiceStateUpdate;
if (states) {
  phoenix.on(states, async (payload) => {
    const state = /** @type {VoiceState} */ (payload);
    const { user_id: user, channel_id: channel } = state;
    if (!user) return;
    const key = `${state.guild_id}:${user}`;
    const before = places.get(key);
    if (before === channel || (!before && !channel)) return;
    if (channel) places.set(key, channel);
    else places.delete(key);
    let name = state.member?.nick ?? state.member?.user?.global_name ?? state.member?.user?.username;
    if (!name) {
      const [row] = await phoenix.stores.sql(
        "SELECT json_extract(CAST(v AS TEXT), '$.username') AS name FROM users WHERE k = ?",
        pad(user),
      );
      name = row?.name ? String(row.name) : user;
    }
    if (before) write(before, `${name} left`);
    // Someone who was here before Discord opened shows up at their first change, like a mute.
    if (channel) write(channel, before ? `${name} joined from another channel` : `${name} is here`);
  });
}

phoenix.ui.addMenuAction?.({
  target: "channel",
  label: "Voice Log",
  visible: ({ id }) => voice.has(id),
  onPress({ id }) {
    const lines = [...(logs.get(id) ?? [])].reverse();
    phoenix.ui.showSheet({ title: "Voice log, newest first", text: lines.join("\n") || "Nothing happened here yet." });
  },
});
