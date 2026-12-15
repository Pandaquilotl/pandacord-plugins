// @description Copies a category with all of its channels and permissions.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author lethied
// @original-authors lethied (892246841016590386)
// @platform desktop
// @tags servers
// @permissions gateway, discord
// @ts-check

/*
 * DuplicateCategory for Pandacord, a port of DuplicateCategory
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/duplicateCategory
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

/** Discord's number for a category. */
const CATEGORY = 4;
/** Kinds of channels that can be made: text, voice, announcement, stage, forum, media. */
const KINDS = [0, 2, 5, 13, 15, 16];
/** @type {Map<string, string>} */
const servers = new Map();

phoenix.stores
  .sql("SELECT k FROM channels WHERE json_extract(CAST(v AS TEXT), '$.type') = 4")
  .then((rows) => {
    for (const { k } of rows) {
      const [server, channel] = String(k).split(":").map((id) => id.replace(/^0+/, ""));
      servers.set(channel, server);
    }
  })
  .catch((error) => phoenix.log.warn(String(error)));

const created = phoenix.gateway.channelCreate;
if (created) {
  phoenix.on(created, (payload) => {
    const { id, type, guild_id: server } = /** @type {{ id: string, type: number, guild_id?: string }} */ (payload);
    if (type === CATEGORY && server) servers.set(id, server);
  });
}

/** @param {string} server @param {object} channel @returns {Promise<Phoenix.Channel>} */
async function make(server, channel) {
  const answer = await phoenix.discord.post(`/guilds/${server}/channels`, channel);
  if (!answer.ok) throw new Error(`Discord answered ${answer.status}`);
  return answer.json();
}

/** @param {string} server @param {string} id */
async function copy(server, id) {
  const answer = await phoenix.discord.get(`/guilds/${server}/channels`);
  if (!answer.ok) throw new Error(`Discord answered ${answer.status}`);
  /** @type {(Phoenix.Channel & { position: number })[]} */
  const channels = answer.json();
  const category = channels.find((channel) => channel.id === id);
  if (!category) throw new Error("the category is gone");
  const inside = channels
    .filter((channel) => channel.parent_id === id && KINDS.includes(channel.type))
    .sort((a, b) => a.position - b.position);
  const go = await phoenix.ui.choose({
    title: "Duplicate category",
    message: `This makes a new category named "${category.name}" with ${inside.length} channels in the server.`,
    options: ["Duplicate", "Cancel"],
  });
  if (go !== 0) return;
  const { name, permission_overwrites } = category;
  const parent = await make(server, { name, type: CATEGORY, permission_overwrites });
  for (const channel of inside) {
    await phoenix.sleep(1000);
    const { type, topic, nsfw, rate_limit_per_user, bitrate, user_limit } = channel;
    const sound = type === 2 || type === 13;
    await make(server, {
      name: channel.name,
      type,
      nsfw,
      rate_limit_per_user,
      parent_id: parent.id,
      permission_overwrites: channel.permission_overwrites,
      ...(sound ? { bitrate, user_limit } : { topic }),
    });
  }
  phoenix.ui.toast(`Copied ${category.name}`);
}

phoenix.ui.addMenuAction?.({
  target: "channel",
  label: "Duplicate Category",
  visible: ({ id }) => servers.has(id),
  onPress({ id }) {
    const server = servers.get(id);
    if (!server) return;
    copy(server, id).catch((error) => {
      phoenix.log.warn(String(error));
      phoenix.ui.toast("Could not copy all of it. You need the Manage Channels permission.");
    });
  },
});
