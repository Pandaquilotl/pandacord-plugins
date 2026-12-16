// @description Adds /friendcode to create, list and revoke friend invite links, so people can add you without your username.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.3
// @author HypedDomi
// @original-authors HypedDomi (354191516979429376)
// @platform desktop
// @tags friends, commands
// @permissions discord
// @ts-check

/*
 * FriendCodes for Pandacord, a port of FriendCodes
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/friendCodes
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Changed in December 2026: rewritten for Pandacord's plugin API. It does what the original's
 * description says, but none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

/** @param {string} code */
const link = (code) => `https://discord.gg/${code}`;

phoenix.commands.register({
  name: "friendcode",
  description: "Create, list or revoke friend invite links",
  options: [
    {
      name: "action",
      description: "What to do",
      required: true,
      choices: ["create", "list", "revoke"].map((name) => ({ name, value: name })),
    },
    { name: "code", description: "The invite to revoke" },
  ],
  async execute(args, ctx) {
    const [action, code] = args.trim().split(/\s+/);
    try {
      if (action === "create") {
        const response = await phoenix.discord.post("/users/@me/invites", {});
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        /** @type {{ code: string }} */
        const made = response.json();
        ctx.reply(`Your friend invite: ${link(made.code)}`);
      } else if (action === "list") {
        const response = await phoenix.discord.get("/users/@me/invites");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        /** @type {{ code: string, uses?: number }[]} */
        const invites = response.json();
        ctx.reply(
          invites.length === 0
            ? "You have no friend invites"
            : invites.map((invite) => `${link(invite.code)} (used ${invite.uses ?? 0} times)`).join("\n"),
        );
      } else if (action === "revoke" && code) {
        const response = await phoenix.discord.delete(`/users/@me/invites/${encodeURIComponent(code.replace(/^.*\//, ""))}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        ctx.reply("Revoked that friend invite");
      } else {
        ctx.reply("Use /friendcode create, /friendcode list or /friendcode revoke <code>");
      }
    } catch (error) {
      ctx.reply(`Friend invites failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  },
});
