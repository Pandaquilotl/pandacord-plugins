// @description Tells you when a friend writes in a server you share.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author smuki
// @original-authors smuki (691517398523576331)
// @platform desktop
// @tags notifications, friends
// @permissions gateway
// @ts-check

/*
 * PingNotifications for Pandacord, a port of PingNotifications
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/pingNotifications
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

const settings = phoenix.settings.define({
  wait: { type: "number", title: "Wait this many minutes before telling me about the same friend again", default: 5 },
});

/** @type {Set<string>} */
const friends = new Set();
/** @type {Map<string, number>} */
const told = new Map();

function load() {
  phoenix.stores
    .sql("SELECT json_extract(CAST(v AS TEXT), '$.id') AS id FROM relationships WHERE json_extract(CAST(v AS TEXT), '$.type') = 1")
    .then((rows) => {
      friends.clear();
      for (const { id } of rows) friends.add(String(id));
    })
    .catch((error) => phoenix.log.warn(String(error)));
}
load();
phoenix.onAccountSwitch(load);

const { relationshipAdd, relationshipRemove } = phoenix.gateway;
if (relationshipAdd) {
  phoenix.on(relationshipAdd, (payload) => {
    const { id, type } = /** @type {{ id: string, type: number }} */ (payload);
    if (type === 1) friends.add(id);
  });
}
if (relationshipRemove) phoenix.on(relationshipRemove, (payload) => void friends.delete(/** @type {{ id: string }} */ (payload).id));

phoenix.on(phoenix.gateway.messageCreate, ({ id, author, content, channel_id: channel, guild_id: server }) => {
  if (!server || !friends.has(author.id) || Date.now() - (told.get(author.id) ?? 0) < settings.wait * 60_000) return;
  told.set(author.id, Date.now());
  phoenix.ui.notify({
    title: `${author.global_name ?? author.username} wrote in a server`,
    body: content.slice(0, 200) || "(no text)",
    onPress: () => phoenix.ui.openUrl?.(`discord://-/channels/${server}/${channel}/${id}`),
  });
});
