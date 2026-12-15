// @description Makes, lists and cancels friend invite links with /friend-invites.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author afn, Dziurwa
// @original-authors afn (420043923822608384), Dziurwa (1001086404203389018)
// @platform desktop
// @tags friends, commands
// @permissions discord
// @ts-check

/*
 * FriendInvites for Pandacord, a port of FriendInvites
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/friendInvites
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

/** @typedef {{ code: string, expires_at: string | null, uses?: number, max_uses?: number }} Invite */

/** @param {Invite} invite */
function line({ code, expires_at: ends, uses, max_uses: most }) {
  const until = ends ? `ends <t:${Math.round(Date.parse(ends) / 1000)}:R>` : "never ends";
  return `https://discord.gg/${code} (${until}, used ${uses ?? 0} of ${most || "unlimited"} times)`;
}

/** @param {Phoenix.FetchResponse} answer */
function check(answer) {
  if (!answer.ok) throw new Error(`Discord answered ${answer.status}`);
  return answer;
}

phoenix.commands.register({
  name: "friend-invites",
  description: "Links that let people add you as a friend",
  subcommands: [
    { name: "create", description: "Make a new link" },
    { name: "list", description: "Show the links that still work" },
    { name: "revoke", description: "Cancel all of your links" },
  ],
  async execute(_, context) {
    try {
      const [what] = context.subcommand ?? [];
      if (what === "create") {
        context.reply(line(check(await phoenix.discord.post("/users/@me/invites", {})).json()));
      } else if (what === "list") {
        /** @type {Invite[]} */
        const invites = check(await phoenix.discord.get("/users/@me/invites")).json();
        context.reply(invites.map(line).join("\n") || "You have no friend invites.");
      } else if (what === "revoke") {
        check(await phoenix.discord.delete("/users/@me/invites"));
        context.reply("All of your friend invites are canceled.");
      }
    } catch (error) {
      phoenix.log.warn(String(error));
      context.reply("Discord did not accept that. Try again later.");
    }
  },
});
