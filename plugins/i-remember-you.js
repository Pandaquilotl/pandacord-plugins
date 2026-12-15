// @description Keeps a list of your friends and DMs on this computer, in case you lose them.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author zoodogood, Key, _.tt
// @original-authors zoodogood (921403577539387454), Key (1230319937155760131), _.tt (497966466617049089)
// @platform desktop
// @tags friends, commands
// @permissions gateway
// @ts-check

/*
 * IRememberYou for Pandacord, a port of IRememberYou
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/iRememberYou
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

/** @typedef {{ name: string, friend: boolean, seen: string }} Person */
/** @type {Record<string, Person>} */
const people = phoenix.storage.get("people") ?? {};

async function save() {
  // Friends first, then everyone a DM is open with. Type 1 is a friend, and a DM.
  const rows = await phoenix.stores.sql(
    `SELECT id, max(friend) AS friend FROM (
       SELECT json_extract(CAST(v AS TEXT), '$.id') AS id, 1 AS friend FROM relationships WHERE json_extract(CAST(v AS TEXT), '$.type') = 1
       UNION ALL
       SELECT json_extract(CAST(v AS TEXT), '$.recipient_ids[0]') AS id, 0 AS friend FROM channels
       WHERE k LIKE '00000000000000000000:%' AND json_extract(CAST(v AS TEXT), '$.type') = 1
     ) WHERE id IS NOT NULL GROUP BY id`,
  );
  const now = new Set(rows.filter(({ friend }) => Number(friend) === 1).map(({ id }) => String(id)));
  const names = await phoenix.stores.sql(
    "SELECT json_extract(CAST(v AS TEXT), '$.id') AS id, json_extract(CAST(v AS TEXT), '$.username') AS name FROM users WHERE NOT coalesce(json_extract(CAST(v AS TEXT), '$.bot'), 0)",
  );
  const known = new Map(names.map(({ id, name }) => [String(id), String(name)]));
  const today = new Date().toISOString().slice(0, 10);
  // An empty list means the cache is not filled yet, and nobody lost all of their friends.
  if (now.size) for (const person of Object.values(people)) person.friend = false;
  for (const { id } of rows) {
    const key = String(id);
    const name = known.get(key) ?? people[key]?.name;
    if (name) people[key] = { name, friend: now.has(key), seen: today };
  }
  phoenix.storage.set("people", people);
}
const refresh = () => save().catch((error) => phoenix.log.warn(String(error)));
refresh();

phoenix.commands.register({
  name: "remembered",
  description: "Shows the people this computer remembers for you",
  async execute() {
    await refresh();
    const all = Object.entries(people).sort((a, b) => a[1].name.localeCompare(b[1].name));
    const part = (/** @type {string} */ title, /** @type {boolean} */ friend) => {
      const lines = all.filter(([, person]) => person.friend === friend).map(([id, { name, seen }]) => `@${name} (${id}), last seen ${seen}`);
      return lines.length ? `${title}\n${lines.join("\n")}` : "";
    };
    const text = [part("Friends", true), part("Not friends, or not anymore", false)].filter(Boolean).join("\n\n");
    phoenix.ui.showSheet({ title: `${all.length} people`, text: text || "Nobody yet." });
  },
});
