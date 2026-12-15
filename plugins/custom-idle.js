// @description Keeps you shown as online when Discord would mark you as idle for being away.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author newwares
// @original-authors newwares (421405303951851520)
// @platform desktop
// @tags privacy, status
// @permissions gateway-send
// @ts-check

/*
 * CustomIdle for Pandacord, a port of CustomIdle
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/customIdle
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

// Discord says when you went away only if it noticed by itself, so an idle status you picked stays.
phoenix.gateway.onSend(3, (presence) => {
  if (presence.status !== "idle" || !(presence.afk || presence.since)) return;
  return { ...presence, status: "online", since: null, afk: false };
});
