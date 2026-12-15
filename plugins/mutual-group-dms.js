// @description Adds Mutual Groups to the message menu, which lists the group chats you share with the person who wrote it.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author amia
// @original-authors amia (142007603549962240)
// @platform desktop
// @tags friends, tools
// @permissions discord
// @ts-check

/*
 * MutualGroupDMs for Pandacord, a port of MutualGroupDMs
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/mutualGroupDMs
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

/** @typedef {{ type: number, name?: string | null, recipients?: Phoenix.User[] }} Group */

const FRESH = 5 * 60_000;
/** @type {{ at: number, groups: Promise<Group[] | null> } | null} */
let held = null;

/** @returns {Promise<Group[] | null>} */
async function load() {
  const answer = await phoenix.discord.get("/users/@me/channels").catch(() => null);
  if (!answer?.ok) return null;
  /** @type {Group[]} */
  const channels = answer.json();
  return channels.filter(({ type }) => type === 3);
}

/** @param {Phoenix.User} user */
const nameOf = (user) => user.global_name ?? user.username;

// Desktop opens this from the menu of a message, for the person who wrote it.
phoenix.ui.addProfileTab({
  title: "Mutual Groups",
  async render({ userId }) {
    if (!held || Date.now() - held.at > FRESH) held = { at: Date.now(), groups: load() };
    const groups = await held.groups;
    if (!groups) {
      held = null;
      return [{ type: "text", text: "Could not load your group chats." }];
    }
    const shared = groups.filter(({ recipients }) => recipients?.some(({ id }) => id === userId));
    if (!shared.length) return [{ type: "text", text: "You share no group chats." }];
    return shared.map(({ name, recipients = [] }) => ({
      type: "text",
      title: name || recipients.map(nameOf).join(", "),
      // Discord leaves you out of the list.
      text: `${recipients.length + 1} members`,
    }));
  },
});
