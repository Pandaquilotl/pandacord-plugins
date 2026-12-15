// @description Lists the accounts someone linked to their profile, with links to them.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author TheKodeToad
// @original-authors TheKodeToad (706152404072267788)
// @platform desktop
// @tags profiles
// @permissions messages, discord, http
// @ts-check

/*
 * ShowConnections for Pandacord, a port of ShowConnections
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/showConnections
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

/** @typedef {{ type: string, id: string, name: string, verified?: boolean }} Account */

/** Where each kind of account lives. @type {Record<string, (account: Account) => string>} */
const LINKS = {
  bluesky: ({ name }) => `https://bsky.app/profile/${encodeURIComponent(name)}`,
  domain: ({ name }) => `https://${name}`,
  ebay: ({ name }) => `https://www.ebay.com/usr/${encodeURIComponent(name)}`,
  github: ({ name }) => `https://github.com/${encodeURIComponent(name)}`,
  instagram: ({ name }) => `https://www.instagram.com/${encodeURIComponent(name)}`,
  reddit: ({ name }) => `https://www.reddit.com/user/${encodeURIComponent(name)}`,
  roblox: ({ id }) => `https://www.roblox.com/users/${encodeURIComponent(id)}/profile`,
  spotify: ({ id }) => `https://open.spotify.com/user/${encodeURIComponent(id)}`,
  steam: ({ id }) => `https://steamcommunity.com/profiles/${encodeURIComponent(id)}`,
  tiktok: ({ name }) => `https://www.tiktok.com/@${encodeURIComponent(name)}`,
  twitch: ({ name }) => `https://www.twitch.tv/${encodeURIComponent(name)}`,
  twitter: ({ name }) => `https://x.com/${encodeURIComponent(name)}`,
  youtube: ({ id }) => `https://www.youtube.com/channel/${encodeURIComponent(id)}`,
};

/** @param {string} text @returns {Phoenix.ProfileBlock[]} */
const say = (text) => [{ type: "text", text }];

// Desktop opens this from the menu of a message, for the person who wrote it.
phoenix.ui.addProfileTab({
  title: "Connections",
  async render({ userId }) {
    if (!userId) return say("Could not tell whose profile this is.");
    const answer = await phoenix.discord.get(`/users/${userId}/profile?with_mutual_guilds=false`).catch(() => null);
    if (!answer?.ok) return say("Could not load this profile.");
    /** @type {{ connected_accounts?: Account[] }} */
    const { connected_accounts: accounts = [] } = answer.json();
    if (!accounts.length) return say("They have not linked any accounts.");
    return accounts.map((account) => {
      const url = LINKS[account.type]?.(account);
      return {
        type: "entry",
        title: account.name,
        subtitle: account.type + (account.verified ? ", verified" : ""),
        text: "",
        actions: [
          ...(url ? [{ label: "Open", onPress: () => phoenix.ui.openUrl?.(url) }] : []),
          { label: "Copy", onPress: () => phoenix.ui.copy(account.name) },
        ],
      };
    });
  },
});
