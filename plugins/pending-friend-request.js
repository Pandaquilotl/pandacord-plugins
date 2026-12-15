// @description Cancels a friend request you sent from the menu of the person.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author omaw
// @original-authors omaw (1155026301791514655)
// @platform desktop
// @tags friends
// @permissions gateway, discord
// @ts-check

/*
 * PendingFriendRequest for Pandacord, a port of PendingFriendRequest
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/pendingFriendRequest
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

/** Discord's number for a request you sent. */
const SENT = 4;
/** @type {Set<string>} */
const sent = new Set();

function load() {
  phoenix.stores
    .sql(
      "SELECT json_extract(CAST(v AS TEXT), '$.id') AS id FROM relationships WHERE json_extract(CAST(v AS TEXT), '$.type') = 4",
    )
    .then((rows) => {
      sent.clear();
      for (const { id } of rows) sent.add(String(id));
    })
    .catch((error) => phoenix.log.warn(String(error)));
}
load();
phoenix.onAccountSwitch(load);

/** @param {unknown} payload */
function changed(payload) {
  const { id, type } = /** @type {{ id?: string, type?: number }} */ (payload);
  if (!id) return;
  if (type === SENT) sent.add(id);
  else sent.delete(id);
}
const { relationshipAdd: added, relationshipUpdate: updated, relationshipRemove: removed } = phoenix.gateway;
if (added) phoenix.on(added, changed);
if (updated) phoenix.on(updated, changed);
if (removed) {
  phoenix.on(removed, (payload) => {
    sent.delete(String(/** @type {{ id?: string }} */ (payload).id));
  });
}

phoenix.ui.addMenuAction?.({
  target: "user",
  label: "Cancel Friend Request",
  danger: true,
  visible: ({ id }) => sent.has(id),
  async onPress({ id }) {
    // Only ever a request: this same call would end a friendship.
    if (!sent.has(id)) return;
    const answer = await phoenix.discord.delete(`/users/@me/relationships/${id}`).catch(() => null);
    if (answer?.ok) sent.delete(id);
    phoenix.ui.toast(answer?.ok ? "Friend request canceled" : "Could not cancel the request");
  },
});
