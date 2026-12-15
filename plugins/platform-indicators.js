// @description Shows whether people are on a computer, a phone or the web, next to their name.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author kemo, sunnie, Nuckyz, V
// @original-authors kemo (715746190813298788), sunnie (406028027768733696), Nuckyz (235834946571337729), V (343383572805058560)
// @platform desktop
// @tags profiles, status
// @permissions gateway
// @ts-check

/*
 * PlatformIndicators for Pandacord, a port of PlatformIndicators
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/platformIndicators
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

/** @param {string} path */
const icon = (path) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill-rule="evenodd" d="${path}"/></svg>`;
/** @type {Record<string, { svg: string, word: string }>} */
const DEVICES = {
  desktop: { svg: icon("M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-6v2h3v2H7v-2h3v-2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm0 2v10h16V5z"), word: "PC" },
  mobile: { svg: icon("M8 1h8a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2zm0 3v14h8V4zm3 15v2h2v-2z"), word: "phone" },
  web: { svg: icon("M3 4h18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 5v9h18V9z"), word: "web" },
};
/** @type {Record<string, number>} */
const COLORS = { online: 0xff23a55a, idle: 0xfff0b232, dnd: 0xfff23f43 };

/** @typedef {{ user_id?: string, user?: { id: string }, client_status?: Record<string, string> }} Presence */
/** @type {Map<string, Record<string, string>>} */
const devices = new Map();

/** @param {string} userId */
function draw(userId) {
  const held = Object.entries(devices.get(userId) ?? {}).filter(([device, status]) => device in DEVICES && status in COLORS);
  if (!held.length) return null;
  return {
    text: held.map(([device]) => DEVICES[device].word).join(", "),
    icons: held.map(([device, status]) => ({ svg: DEVICES[device].svg, color: COLORS[status] })),
  };
}

const list = phoenix.ui.addMemberDecoration?.({ render: ({ userId }) => draw(userId) });
const chat = phoenix.ui.addMessageHeaderDecoration?.({ render: ({ userId }) => draw(userId) });

/** @param {Presence | null | undefined} presence */
function take(presence) {
  const id = presence?.user?.id ?? presence?.user_id;
  if (!id) return;
  const before = JSON.stringify(devices.get(id) ?? {});
  devices.set(id, presence?.client_status ?? {});
  if (JSON.stringify(devices.get(id)) === before) return;
  list?.update?.(id);
  chat?.update?.(id);
}

const { presenceUpdate: changed, readySupplemental: started } = phoenix.gateway;
if (changed) phoenix.on(changed, (payload) => take(/** @type {Presence} */ (payload)));
if (started) {
  phoenix.on(started, (payload) => {
    const { merged_presences: all } = /** @type {{ merged_presences?: { friends?: Presence[], guilds?: Presence[][] } }} */ (payload);
    for (const presence of [...(all?.friends ?? []), ...(all?.guilds ?? []).flat()]) take(presence);
  });
}
