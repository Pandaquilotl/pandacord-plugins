// @description Shows how many servers you are in and how many friends are online, under the Home button.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author rini
// @original-authors rini
// @platform desktop
// @tags servers, friends
// @permissions gateway
// @ts-check

/*
 * ServerListIndicators for Pandacord, a port of ServerListIndicators
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/serverListIndicators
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

/** @type {Set<string>} */
const friends = new Set();
/** Everyone seen online, as friends of your other accounts count after a switch. @type {Set<string>} */
const online = new Set();
let servers = 0;
const here = () => [...friends].filter((id) => online.has(id)).length;

const button = phoenix.ui.addServerListButton?.({
  label: "...",
  onPress() {
    phoenix.ui.toast(`${servers} servers, ${here()} of ${friends.size} friends online`);
  },
});
const draw = () => button?.update({ label: `${here()} on / ${servers}` });

async function load() {
  const [{ count }] = await phoenix.stores.sql("SELECT count(*) AS count FROM guilds");
  servers = Number(count);
  const rows = await phoenix.stores.sql(
    "SELECT json_extract(CAST(v AS TEXT), '$.id') AS id FROM relationships WHERE json_extract(CAST(v AS TEXT), '$.type') = 1",
  );
  friends.clear();
  for (const { id } of rows) friends.add(String(id));
  draw();
}
const refresh = () => load().catch((error) => phoenix.log.warn(String(error)));
refresh();

/** @typedef {{ user_id?: string, user?: { id: string }, status?: string }} Presence */
/** @param {Presence} presence */
function take({ user, user_id: id = user?.id, status }) {
  if (!id) return;
  const size = online.size;
  if (!status || status === "offline" || status === "invisible") online.delete(id);
  else online.add(id);
  if (online.size !== size && friends.has(id)) draw();
}

const { presenceUpdate, ready, readySupplemental, guildCreate, guildDelete, relationshipAdd, relationshipRemove } = phoenix.gateway;
if (ready) {
  phoenix.on(ready, (payload) => {
    // Only friends who are online are listed after this, so it starts over for this account's.
    const { relationships = [] } = /** @type {{ relationships?: { id: string }[] }} */ (/** @type {unknown} */ (payload));
    for (const { id } of relationships) online.delete(id);
  });
}
/** @param {unknown} payload @param {boolean} added */
function changed(payload, added) {
  const { id, type } = /** @type {{ id: string, type: number }} */ (payload);
  if (type !== 1) return;
  if (added) friends.add(id);
  else friends.delete(id);
  draw();
}
if (relationshipAdd) phoenix.on(relationshipAdd, (payload) => changed(payload, true));
if (relationshipRemove) phoenix.on(relationshipRemove, (payload) => changed(payload, false));
phoenix.onAccountSwitch(refresh);
if (presenceUpdate) phoenix.on(presenceUpdate, (payload) => take(/** @type {Presence} */ (payload)));
if (readySupplemental) {
  phoenix.on(readySupplemental, async (payload) => {
    await refresh();
    /** @type {{ merged_presences?: { friends?: Presence[] } }} */ (payload).merged_presences?.friends?.forEach(take);
  });
}
if (guildCreate) phoenix.on(guildCreate, refresh);
if (guildDelete) phoenix.on(guildDelete, refresh);
