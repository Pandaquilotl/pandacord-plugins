// @description Lists everyone who reacted to a message.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author V, Kanna, newwares, paige, BioTomateDE
// @original-authors V (343383572805058560), Kanna (317728561106518019), newwares (421405303951851520), paige (1375697625864601650), BioTomateDE (1383525574508679228)
// @platform desktop
// @tags chat, emojis
// @permissions messages, discord
// @ts-check

/*
 * WhoReacted for Pandacord, a port of WhoReacted
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/whoReacted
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

phoenix.ui.addMessageAction({
  label: "Who Reacted",
  visible: ({ message }) => Boolean(message?.reactions?.length),
  async onPress({ message }) {
    if (!message) return;
    const parts = [];
    for (const { emoji, count } of (message.reactions ?? []).slice(0, 20)) {
      const key = encodeURIComponent(emoji.id ? `${emoji.name}:${emoji.id}` : String(emoji.name));
      const answer = await phoenix.discord
        .get(`/channels/${message.channel_id}/messages/${message.id}/reactions/${key}?limit=100`)
        .catch(() => null);
      /** @type {Phoenix.User[]} */
      const people = answer?.ok ? answer.json() : [];
      const names = people.map((user) => user.global_name ?? user.username);
      if (names.length < count) names.push(names.length ? `and ${count - names.length} more` : "(could not load)");
      parts.push(`${emoji.id ? `:${emoji.name}:` : emoji.name} (${count})\n${names.join(", ")}`);
      await phoenix.sleep(300);
    }
    phoenix.ui.showSheet({ title: "Reactions", text: parts.join("\n\n") });
  },
});
