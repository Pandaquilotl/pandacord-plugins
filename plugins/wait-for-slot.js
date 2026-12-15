// @description Tells you when a full voice channel has room again.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author omaw, prism
// @original-authors omaw (1155026301791514655), prism (390884143749136386)
// @platform desktop
// @tags voice, notifications
// @permissions gateway
// @ts-check

/*
 * WaitForSlot for Pandacord, a port of WaitForSlot
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/waitForSlot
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

/** Limits and names of the channels you wait for. @type {Map<string, { limit: number, name: string, server: string }>} */
const waiting = new Map();

/** @param {string} channel */
const count = (channel) => [...places.values()].filter((place) => place === channel).length;

/** @param {string} _ @param {string | null} before @param {string | null} _after */
function moved(_, before, _after) {
  const wait = before && waiting.get(before);
  if (!wait || count(before) >= wait.limit) return;
  waiting.delete(before);
  phoenix.ui.notify({
    title: `${wait.name} has room`,
    body: "Someone left the voice channel",
    durationMs: 0,
    onPress: () => phoenix.ui.openUrl?.(`discord://-/channels/${wait.server}/${before}`),
  });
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

/** Voice channels with a limit. @type {Map<string, { limit: number, name: string, server: string }>} */
const limited = new Map();
phoenix.stores
  .sql(
    "SELECT k, json_extract(CAST(v AS TEXT), '$.name') AS name, json_extract(CAST(v AS TEXT), '$.user_limit') AS size FROM channels WHERE json_extract(CAST(v AS TEXT), '$.type') = 2 AND json_extract(CAST(v AS TEXT), '$.user_limit') > 0",
  )
  .then((rows) => {
    for (const { k, name, size } of rows) {
      const [server, channel] = String(k).split(":").map((id) => id.replace(/^0+/, ""));
      limited.set(channel, { limit: Number(size), name: String(name), server });
    }
  })
  .catch((error) => phoenix.log.warn(String(error)));

phoenix.ui.addMenuAction?.({
  target: "channel",
  label: "Tell Me When There Is Room",
  visible: ({ id }) => limited.has(id) && !waiting.has(id),
  onPress({ id }) {
    const channel = limited.get(id);
    if (!channel) return;
    waiting.set(id, channel);
    phoenix.ui.toast(`You will hear when ${channel.name} has room`);
  },
});
phoenix.ui.addMenuAction?.({
  target: "channel",
  label: "Stop Waiting for Room",
  visible: ({ id }) => waiting.has(id),
  onPress: ({ id }) => void waiting.delete(id),
});
