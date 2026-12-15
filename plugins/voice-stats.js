// @description Counts how long you spent in voice with each person, shown with /voicestats.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author Moowi
// @original-authors Moowi (246128594756173824)
// @platform desktop
// @tags voice, friends, commands
// @permissions gateway, discord
// @ts-check

/*
 * VoiceStats for Pandacord, a port of VoiceStats
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/voiceStats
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

/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user?.id ?? null;
});
// Every account stays connected, and a switch only changes which one is yours.
phoenix.onAccountSwitch((user) => {
  count();
  me = user;
});

/** @param {string[]} ids @returns {Promise<Map<string, string>>} */
async function namesOf(ids) {
  if (!ids.length) return new Map();
  const rows = await phoenix.stores.sql(
    `SELECT json_extract(CAST(v AS TEXT), '$.id') AS id, coalesce(json_extract(CAST(v AS TEXT), '$.global_name'), json_extract(CAST(v AS TEXT), '$.username')) AS name FROM users WHERE k IN (${ids.map(() => "?").join(", ")})`,
    ...ids.map(pad),
  );
  return new Map(rows.map(({ id, name }) => [String(id), String(name)]));
}

/** Milliseconds together, by user id. @type {Record<string, number>} */
const together = phoenix.storage.get("together") ?? {};
let counted = Date.now();

/** Adds the time since it last ran for everyone in your channel. */
function count() {
  const passed = Date.now() - counted;
  counted = Date.now();
  const here = me && places.get(me);
  if (!here) return;
  let any = false;
  for (const [user, channel] of places) {
    if (user === me || channel !== here) continue;
    together[user] = (together[user] ?? 0) + passed;
    any = true;
  }
  if (any) phoenix.storage.set("together", together);
}

/** Runs after `places` changed, so the time before goes to who was here. @param {string} user @param {string | null} before @param {string | null} after */
function moved(user, before, after) {
  if (before) places.set(user, before);
  else places.delete(user);
  count();
  if (after) places.set(user, after);
  else places.delete(user);
}

/** The voice channel each person is in, by user id. @type {Map<string, string>} */
const places = new Map();

/** @param {{ user_id?: string, channel_id?: string | null }} state */
function move({ user_id: user, channel_id: channel }) {
  if (!user) return;
  const before = places.get(user) ?? null;
  if (before === (channel ?? null)) return;
  if (channel) places.set(user, channel);
  else places.delete(user);
  moved(user, before, channel ?? null);
}

// Discord tells who is in voice already as it starts, and only changes after that.
const { readySupplemental, guildCreate, voiceStateUpdate } = phoenix.gateway;
/** @param {unknown} guild */
const fill = (guild) => /** @type {{ voice_states?: object[] }} */ (guild).voice_states?.forEach(move);
if (readySupplemental) {
  phoenix.on(readySupplemental, (payload) => /** @type {{ guilds?: object[] }} */ (payload).guilds?.forEach(fill));
}
if (guildCreate) phoenix.on(guildCreate, fill);
if (voiceStateUpdate) phoenix.on(voiceStateUpdate, (payload) => move(/** @type {object} */ (payload)));

let running = true;
phoenix.onUnload(() => {
  running = false;
  count();
});
(async () => {
  while (running) {
    await phoenix.sleep(60_000);
    if (running) count();
  }
})();

/** @param {number} ms */
function span(ms) {
  const minutes = Math.floor(ms / 60_000);
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

phoenix.commands.register({
  name: "voicestats",
  description: "Shows who you spent the most time in voice with",
  async execute() {
    count();
    const top = Object.entries(together)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 25);
    const names = await namesOf(top.map(([id]) => id));
    const text = top.map(([id, ms], at) => `${at + 1}. ${names.get(id) ?? id}: ${span(ms)}`).join("\n");
    phoenix.ui.showSheet({ title: "Time in voice together", text: text || "Nothing counted yet." });
  },
});
