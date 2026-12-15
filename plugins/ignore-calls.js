// @description Stops calls from people you choose from ringing. The call stays there to join.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author TheArmagan, thororen
// @original-authors TheArmagan (707309693449535599), thororen (848339671629299742)
// @platform desktop
// @tags voice, privacy
// @permissions gateway, discord
// @ts-check

/*
 * IgnoreCalls for Pandacord, a port of IgnoreCalls
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/ignoreCalls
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

/** @type {Set<string>} */
const ignored = new Set(phoenix.storage.get("ignored") ?? []);
/** Who each DM is with, as a call names only its channel. @type {Map<string, string>} */
const partners = new Map();

function load() {
  phoenix.stores
    .sql(
      "SELECT json_extract(CAST(v AS TEXT), '$.id') AS channel, json_extract(CAST(v AS TEXT), '$.recipient_ids[0]') AS user FROM channels WHERE k LIKE '00000000000000000000:%' AND json_extract(CAST(v AS TEXT), '$.type') = 1",
    )
    .then((rows) => {
      for (const { channel, user } of rows) partners.set(String(channel), String(user));
    })
    .catch((error) => phoenix.log.warn(String(error)));
}
load();
phoenix.onAccountSwitch(load);

const { channelCreate, callCreate, callUpdate } = phoenix.gateway;
if (channelCreate) {
  phoenix.on(channelCreate, (payload) => {
    const channel = /** @type {{ id: string, type: number, recipients?: { id: string }[], recipient_ids?: string[] }} */ (payload);
    const user = channel.recipient_ids?.[0] ?? channel.recipients?.[0]?.id;
    if (channel.type === 1 && user) partners.set(channel.id, user);
  });
}

/** Takes you off the list of people the call rings. @param {unknown} payload */
function quiet(payload) {
  const call = /** @type {{ channel_id: string, ringing?: string[] }} */ (payload);
  const caller = partners.get(call.channel_id);
  if (!me || !caller || !ignored.has(caller) || !call.ringing?.includes(me)) return;
  return { ...call, ringing: call.ringing.filter((user) => user !== me) };
}
if (callCreate) phoenix.hook(callCreate, { before: quiet });
if (callUpdate) phoenix.hook(callUpdate, { before: quiet });

/** @param {string} user @param {boolean} ignore */
function set(user, ignore) {
  if (ignore) ignored.add(user);
  else ignored.delete(user);
  phoenix.storage.set("ignored", [...ignored]);
  phoenix.ui.toast(ignore ? "Their calls no longer ring" : "Their calls ring again");
}
phoenix.ui.addMenuAction?.({
  target: "user",
  label: "Ignore Calls",
  visible: ({ id }) => id !== me && !ignored.has(id),
  onPress: ({ id }) => set(id, true),
});
phoenix.ui.addMenuAction?.({
  target: "user",
  label: "Stop Ignoring Calls",
  visible: ({ id }) => ignored.has(id),
  onPress: ({ id }) => set(id, false),
});
