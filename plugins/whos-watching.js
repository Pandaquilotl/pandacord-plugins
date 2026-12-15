// @description Lists who is watching your stream, above your name at the bottom left.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author fres, thororen
// @original-authors fres (843448897737064448), thororen (848339671629299742)
// @platform desktop
// @tags voice, streaming
// @permissions gateway, discord
// @ts-check

/*
 * WhosWatching for Pandacord, a port of WhosWatching
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/whosWatching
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
  me = user;
  shown = null;
  panel.update(null);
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

const panel = phoenix.ui.addUserPanel({ title: "Watching" });
panel.update(null);
/** The stream shown, by its key. @type {string | null} */
let shown = null;

/** @param {unknown} payload */
async function draw(payload) {
  const { stream_key: key, viewer_ids: viewers } = /** @type {{ stream_key?: string, viewer_ids?: string[] }} */ (payload);
  // A key ends with the id of who streams.
  if (!key || !viewers || !me || key.split(":").at(-1) !== me) return;
  shown = key;
  const ids = viewers.filter((id) => id !== me);
  const names = await namesOf(ids.slice(0, 20));
  if (shown !== key) return;
  const people = ids.slice(0, 20).map((id) => names.get(id) ?? "someone");
  panel.update({
    title: ids.length === 1 ? "1 person is watching" : `${ids.length} people are watching`,
    // The panel cuts long lines, so names go three to a line.
    subtitle: people.map((name, at) => name + (at === people.length - 1 ? "" : at % 3 === 2 ? ",\n" : ", ")).join(""),
  });
}

const { streamCreate, streamUpdate, streamDelete } = phoenix.gateway;
if (streamCreate) phoenix.on(streamCreate, draw);
if (streamUpdate) phoenix.on(streamUpdate, draw);
if (streamDelete) {
  phoenix.on(streamDelete, (payload) => {
    if (/** @type {{ stream_key?: string }} */ (payload).stream_key !== shown) return;
    shown = null;
    panel.update(null);
  });
}
