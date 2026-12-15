// @description Shows people's usernames next to their nicknames in chat.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author rini, TheKodeToad, rae
// @original-authors rini, TheKodeToad (706152404072267788), rae (1398136199503282277)
// @platform desktop
// @tags chat, profiles
// @permissions gateway
// @ts-check

/*
 * ShowMeYourName for Pandacord, a port of ShowMeYourName
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/showMeYourName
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

/** Cache keys hold ids padded to 20 digits. @param {string} id */
const pad = (id) => id.padStart(20, "0");

/** Usernames by user id, "" while one loads. @type {Map<string, string>} */
const names = new Map();

const shown = phoenix.ui.addMessageHeaderDecoration?.({
  render({ userId }) {
    const name = names.get(userId);
    if (name === undefined) load(userId);
    return name ? { text: `@${name}`, color: 0xff949ba4 } : null;
  },
});

/** @param {string} user @param {string} name */
function set(user, name) {
  if (names.get(user) === name) return;
  names.set(user, name);
  shown?.update?.(user);
}

/** @param {string} user */
async function load(user) {
  names.set(user, "");
  const [row] = await phoenix.stores.sql("SELECT json_extract(CAST(v AS TEXT), '$.username') AS name FROM users WHERE k = ?", pad(user));
  if (row?.name) set(user, String(row.name));
}

phoenix.on(phoenix.gateway.messageCreate, ({ author, webhook_id: hook }) => {
  if (!hook) set(author.id, author.username);
});
