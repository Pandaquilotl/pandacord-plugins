// @description Adds GitHub Repos to the message menu, which lists the public repositories of the person who wrote it.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author talhakf, Panniku, Benjii
// @original-authors talhakf (1140716160560676976), Panniku (703634705152606318), Benjii (463702169443368970)
// @platform desktop
// @tags developer, tools
// @permissions discord, http
// @ts-check

/*
 * GitHubRepos for Pandacord, a port of GitHubRepos
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/githubRepos
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Written in December 2026 for Pandacord's plugin API. It does what the original's description
 * says, but none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

/** @type {Map<string, Phoenix.ProfileBlock[]>} */
const pages = new Map();

/** @param {string} text @returns {Phoenix.ProfileBlock[]} */
const say = (text) => [{ type: "text", text }];

/** @param {string} name @returns {Promise<Phoenix.ProfileBlock[]>} */
async function repos(name) {
  const held = pages.get(name);
  if (held) return held;
  const answer = await phoenix
    .fetch(`https://api.github.com/users/${encodeURIComponent(name)}/repos?sort=pushed&per_page=30`, {
      headers: { "User-Agent": "phoenix-plugin", Accept: "application/vnd.github+json" },
    })
    .catch(() => null);
  if (!answer?.ok) return say("GitHub did not answer. Try again later.");
  /** @type {{ name: string, description: string | null, html_url: string, stargazers_count: number, language: string | null, fork: boolean }[]} */
  const list = answer.json();
  /** @type {Phoenix.ProfileBlock[]} */
  const blocks = list
    .filter((repo) => !repo.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 10)
    .map((repo) => ({
      type: "entry",
      title: repo.name,
      subtitle: [repo.language, `${repo.stargazers_count} stars`].filter(Boolean).join(", "),
      text: repo.description ?? "",
      actions: [{ label: "Open", onPress: () => phoenix.ui.openUrl?.(repo.html_url) }],
    }));
  const page = blocks.length ? blocks : say(`${name} has no public repositories.`);
  pages.set(name, page);
  return page;
}

/** The GitHub name `user` shows on their profile, or null without one. @param {string} user */
async function linked(user) {
  const answer = await phoenix.discord.get(`/users/${user}/profile?with_mutual_guilds=false`);
  if (!answer.ok) throw new Error(`Discord answered ${answer.status}`);
  /** @type {{ connected_accounts?: { type: string, name: string }[] }} */
  const profile = answer.json();
  return profile.connected_accounts?.find(({ type }) => type === "github")?.name ?? null;
}

// Desktop opens this from the menu of a message, for the person who wrote it.
phoenix.ui.addProfileTab({
  title: "GitHub Repos",
  async render({ userId }) {
    if (!userId) return say("Could not tell whose profile this is.");
    try {
      const name = await linked(userId);
      return name ? await repos(name) : say("They have not linked a GitHub account.");
    } catch (error) {
      phoenix.log.warn(String(error));
      return say("Could not load this profile.");
    }
  },
});
