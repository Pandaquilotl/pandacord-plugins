// @description Shows who made a server invite, when it runs out and how big the server is.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author i am me, thororen
// @original-authors i am me (984392761929256980), thororen (848339671629299742)
// @platform desktop
// @tags chat, servers
// @permissions messages, discord
// @ts-check

/*
 * BetterInvites for Pandacord, a port of BetterInvites
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/betterInvites
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Written in December 2026 for Pandacord's plugin API. It follows the original's description, but
 * none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

const INVITE = /(?:discord\.gg|discord(?:app)?\.com\/invite)\/([\w-]+)/i;

/** @typedef {{
 *   guild?: { name: string, description?: string | null, features?: string[] },
 *   inviter?: Phoenix.User, expires_at?: string | null,
 *   approximate_member_count?: number, approximate_presence_count?: number,
 * }} Invite */

phoenix.ui.addMessageAction({
  label: "About This Invite",
  visible: ({ message }) => INVITE.test(message?.content ?? ""),
  async onPress({ message }) {
    const code = INVITE.exec(message?.content ?? "")?.[1];
    if (!code) return;
    const answer = await phoenix.discord.get(`/invites/${code}?with_counts=true&with_expiration=true`).catch(() => null);
    if (!answer?.ok) {
      return phoenix.ui.toast(answer?.status === 404 ? "This invite does not work anymore" : "Could not load the invite");
    }
    /** @type {Invite} */
    const invite = answer.json();
    const { inviter, guild } = invite;
    const features = guild?.features ?? [];
    const marks = ["VERIFIED", "PARTNERED", "DISCOVERABLE"].filter((name) => features.includes(name));
    const lines = [
      guild?.description,
      invite.approximate_member_count !== undefined &&
        `Members: ${invite.approximate_member_count}, ${invite.approximate_presence_count ?? 0} online`,
      `Invited by: ${inviter ? `${inviter.global_name ?? inviter.username} (@${inviter.username}, ${inviter.id})` : "unknown"}`,
      `Runs out: ${invite.expires_at ? new Date(invite.expires_at).toString() : "never"}`,
      marks.length > 0 && `Server is: ${marks.join(", ").toLowerCase()}`,
    ];
    phoenix.ui.showSheet({ title: guild?.name ?? "Invite", text: lines.filter(Boolean).join("\n") });
  },
});
