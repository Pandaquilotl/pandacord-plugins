// @description Tells you when a friend, server or group chat removes you while Discord is open.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.2
// @author nick
// @original-authors nick (347884694408265729)
// @platform desktop
// @tags notifications, friends
// @permissions gateway, discord
// @ts-check

/*
 * RelationshipNotifier for Pandacord, a port of RelationshipNotifier
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/relationshipNotifier
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors
 *
 * Written in December 2026 for Pandacord's plugin API. It does what the original's description
 * says, but none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

const settings = phoenix.settings.define({
  friends: { type: "switch", title: "Friends", default: true },
  servers: { type: "switch", title: "Servers", default: true },
  groups: { type: "switch", title: "Group chats", default: true },
});

/** Names to show once someone is gone, by id. @type {Map<string, string>} */
const names = new Map();
/** Discord's number for someone you blocked. */
const BLOCKED = 2;
/** What you removed or left yourself, which needs no notice. */
const mine = new Set();

/** Cache keys pad ids with zeros. @param {unknown} key */
const id = (key) => String(key).replace(/^.*:/, "").replace(/^0+/, "");

/** @param {string} query */
async function learn(query) {
  for (const row of await phoenix.stores.sql(query)) {
    if (row.name) names.set(id(row.k), String(row.name));
  }
}
const friendNames = () =>
  learn(
    `SELECT u.k AS k, coalesce(json_extract(CAST(u.v AS TEXT), '$.global_name'), json_extract(CAST(u.v AS TEXT), '$.username')) AS name
     FROM users u JOIN relationships r ON r.k = u.k WHERE json_extract(CAST(r.v AS TEXT), '$.type') = 1`,
  );

async function start() {
  await friendNames();
  await learn("SELECT k, json_extract(CAST(v AS TEXT), '$.properties.name') AS name FROM guilds");
  await learn(
    "SELECT k, coalesce(json_extract(CAST(v AS TEXT), '$.name'), 'a group chat') AS name FROM channels WHERE json_extract(CAST(v AS TEXT), '$.type') = 3",
  );
}
start().catch((error) => phoenix.log.warn(String(error)));

for (const [pathPrefix, pattern] of /** @type {[string, RegExp][]} */ ([
  ["/users/@me/relationships/", /relationships\/(\d+)/],
  ["/users/@me/guilds/", /guilds\/(\d+)/],
  ["/guilds/", /guilds\/(\d+)$/],
  ["/channels/", /channels\/(\d+)(?:\?|$)/],
])) {
  for (const method of pathPrefix.includes("relationships") ? ["DELETE", "PUT"] : ["DELETE"]) {
    phoenix.discord.onRequest({ method, pathPrefix }, ({ path, json }) => {
      const gone = pattern.exec(path)?.[1];
      // Blocking a friend ends the friendship. The other PUTs ask for one or accept one.
      if (method === "PUT" && /** @type {{ type?: number } | null} */ (json())?.type !== BLOCKED) return;
      if (gone) mine.add(gone);
    });
  }
}

/** @param {boolean} on @param {string} gone @param {(name: string) => string} title */
function tell(on, gone, title) {
  const name = names.get(gone);
  names.delete(gone);
  if (mine.delete(gone) || !on) return;
  phoenix.ui.notify({ title: title(name ?? ""), accent: 0xfff23f43, durationMs: 0 });
}

/** The events' types are not in the API's list. @param {string} event @param {(payload: any) => void} run */
function listen(event, run) {
  const sig = phoenix.gateway[event];
  if (sig) phoenix.on(sig, run);
  else phoenix.log.warn(`This Discord has no ${event} event`);
}

listen("relationshipAdd", ({ type, user }) => {
  if (type !== 1 || !user) return;
  names.set(user.id, user.global_name ?? user.username);
  mine.delete(user.id);
});
listen("relationshipRemove", (gone) => {
  // Type 1 is a friend. The others are requests and blocks.
  if (gone.type === 1) tell(settings.friends, gone.id, (name) => `${name || "Someone"} removed you as a friend`);
  else mine.delete(gone.id);
});
listen("guildCreate", (guild) => {
  const name = guild.name ?? guild.properties?.name;
  if (name) names.set(guild.id, name);
});
listen("guildDelete", (guild) => {
  // An outage looks the same but says so.
  if (!guild.unavailable) tell(settings.servers, guild.id, (name) => `You are no longer in ${name || "a server"}`);
});
listen("channelCreate", (channel) => {
  if (channel.type === 3) names.set(channel.id, channel.name || "a group chat");
});
listen("channelDelete", (channel) => {
  if (channel.type === 3) tell(settings.groups, channel.id, (name) => `You were removed from ${name || "a group chat"}`);
});
