// @description Lists a server's channels that you cannot open, with their topics. Their messages stay hidden.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author BigDuck, Average React Enjoyer, D3SOX, V, Nuckyz, Nickyux, rini
// @original-authors BigDuck (1024588272623681609), Average React Enjoyer (1004904120056029256), D3SOX (201052085641281538), V (343383572805058560), Nuckyz (235834946571337729), Nickyux (427146305651998721), rini
// @platform desktop
// @tags servers
// @permissions gateway, discord
// @ts-check

/*
 * ShowHiddenChannels for Pandacord, a port of ShowHiddenChannels
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/showHiddenChannels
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

/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user?.id ?? null;
});

const VIEW = 1n << 10n;
const ADMIN = 1n << 3n;
/** @type {Record<number, string>} */
const KINDS = { 2: "voice ", 5: "news ", 13: "stage ", 15: "forum ", 16: "media " };

/** Ids hold the time they were made. @param {string} id */
const sent = (id) => new Date(Number(BigInt(id) >> 22n) + 1_420_070_400_000).toDateString();

/** @param {string} server @param {string} user */
async function hidden(server, user) {
  const [guildRow] = await phoenix.stores.sql("SELECT CAST(v AS TEXT) AS v FROM guilds WHERE k = ?", pad(server));
  const [memberRow] = await phoenix.stores.sql("SELECT CAST(v AS TEXT) AS v FROM members WHERE k = ?", `${pad(server)}:${pad(user)}`);
  if (!guildRow || !memberRow) return null;
  const guild = JSON.parse(String(guildRow.v));
  /** @type {string[]} */
  const mine = JSON.parse(String(memberRow.v)).roles ?? [];
  const base = guild.roles
    .filter((/** @type {Phoenix.Role} */ { id }) => id === server || mine.includes(id))
    .reduce((/** @type {bigint} */ all, /** @type {Phoenix.Role} */ role) => all | BigInt(role.permissions), 0n);
  if (String(guild.properties.owner_id) === user || base & ADMIN) return [];

  const rows = await phoenix.stores.sql(
    "SELECT CAST(c.v AS TEXT) AS v, CAST(t.v AS TEXT) AS topic FROM channels c LEFT JOIN channel_topics t ON t.k = c.k WHERE c.k LIKE ?",
    `${pad(server)}:%`,
  );
  return rows
    .map(({ v, topic }) => ({ .../** @type {Phoenix.Channel & { position?: number }} */ (JSON.parse(String(v))), topic: topic ? String(topic) : "" }))
    .filter(({ type, permission_overwrites: rules = [] }) => {
      // Categories, and threads, which follow their channel.
      if (type === 4 || type === 10 || type === 11 || type === 12) return false;
      const steps = [
        rules.filter(({ id }) => id === server),
        rules.filter(({ id }) => id !== server && mine.includes(id)),
        rules.filter(({ id }) => id === user),
      ];
      let held = base;
      for (const step of steps) {
        held &= ~step.reduce((all, { deny }) => all | BigInt(deny), 0n);
        held |= step.reduce((all, { allow }) => all | BigInt(allow), 0n);
      }
      return !(held & VIEW);
    })
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
}

phoenix.ui.addMenuAction?.({
  target: "guild",
  label: "Hidden Channels",
  async onPress({ guildId, currentUserId }) {
    const user = currentUserId ?? me;
    if (!guildId || !user) return;
    const channels = await hidden(guildId, user);
    if (!channels) return phoenix.ui.toast("Discord has not loaded this server yet");
    if (!channels.length) return phoenix.ui.toast("You can see every channel here");
    const lines = channels.map(({ type, name, topic, last_message_id: last }) => {
      const about = [topic.replace(/\s+/g, " ").slice(0, 200), last && `last message ${sent(last)}`].filter(Boolean).join(" | ");
      return `${KINDS[type] ?? ""}#${name}${about ? `\n    ${about}` : ""}`;
    });
    phoenix.ui.showSheet({ title: `${channels.length} hidden channels`, text: lines.join("\n") });
  },
});
