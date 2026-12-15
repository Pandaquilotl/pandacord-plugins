// @description Drops new messages from people you blocked, so not even the "blocked message" line shows.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author rushii, Samu, jamesbt365
// @original-authors rushii (295190422244950017), Samu (702973430449832038), jamesbt365 (158567567487795200)
// @platform desktop
// @tags chat, privacy
// @permissions gateway
// @ts-check

/*
 * NoBlockedMessages for Pandacord, a port of NoBlockedMessages
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/noBlockedMessages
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

/** Discord's number for someone you blocked. */
const BLOCKED = 2;
/** @type {Set<string>} */
const blocked = new Set();

function load() {
  phoenix.stores
    .sql("SELECT json_extract(CAST(v AS TEXT), '$.id') AS id FROM relationships WHERE json_extract(CAST(v AS TEXT), '$.type') = 2")
    .then((rows) => {
      blocked.clear();
      for (const { id } of rows) blocked.add(String(id));
    })
    .catch((error) => phoenix.log.warn(String(error)));
}
load();
phoenix.onAccountSwitch(load);

const { relationshipAdd, relationshipRemove } = phoenix.gateway;
if (relationshipAdd) {
  phoenix.on(relationshipAdd, (payload) => {
    const { id, type } = /** @type {{ id: string, type: number }} */ (payload);
    if (type === BLOCKED) blocked.add(id);
  });
}
if (relationshipRemove) phoenix.on(relationshipRemove, (payload) => void blocked.delete(/** @type {{ id: string }} */ (payload).id));

phoenix.hook(phoenix.gateway.messageCreate, {
  before(message) {
    if (blocked.has(message.author.id)) return false;
  },
});
