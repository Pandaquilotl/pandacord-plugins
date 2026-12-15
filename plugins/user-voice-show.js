// @description Marks people who are in a voice channel, in the member list and your DMs.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Nuckyz, LordElias
// @original-authors Nuckyz (235834946571337729), LordElias (319460781567639554)
// @platform desktop
// @tags voice, friends
// @permissions gateway
// @ts-check

/*
 * UserVoiceShow for Pandacord, a port of UserVoiceShow
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/userVoiceShow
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

const ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9zm11-.800v7.600a4.500 4.500 0 0 0 0-7.600zm0-4.200v2.100a7 7 0 0 1 0 11.800V20a9 9 0 0 0 0-16z"/></svg>';

const marks = phoenix.ui.addMemberDecoration?.({
  render: ({ userId }) => (places.has(userId) ? { text: "in voice", icons: [{ svg: ICON, color: 0xff23a55a }] } : null),
});

/** @param {string} user @param {string | null} before @param {string | null} after */
function moved(user, before, after) {
  if (!before !== !after) marks?.update?.(user);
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
