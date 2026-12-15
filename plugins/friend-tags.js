// @description Puts tags of your own next to people, and lists who has one with /tagged.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Samwich
// @original-authors Samwich (976176454511509554)
// @platform desktop
// @tags friends, commands
// @permissions messages
// @ts-check

/*
 * FriendTags for Pandacord, a port of FriendTags
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/friendTags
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

/** Tags by user id. @type {Record<string, string[]>} */
const tags = phoenix.storage.get("tags") ?? {};

const marks = phoenix.ui.addMemberDecoration?.({
  render: ({ userId }) => (tags[userId]?.length ? { text: tags[userId].join(" "), color: 0xff5865f2 } : null),
});

/** @param {string} user @param {string[]} list */
function set(user, list) {
  if (list.length) tags[user] = list;
  else delete tags[user];
  phoenix.storage.set("tags", tags);
  marks?.update?.(user);
  page.update?.(user);
}

// Desktop opens this from the menu of a message, for the person who wrote it.
const page = phoenix.ui.addProfileTab({
  title: "Tags",
  render({ userId }) {
    if (!userId) return [{ type: "text", text: "Could not tell whose profile this is." }];
    const own = tags[userId] ?? [];
    /** @type {Phoenix.ProfileBlock[]} */
    const blocks = [
      { type: "text", text: own.length ? "Press a tag to remove it." : "No tags yet. Only you can see them." },
      {
        type: "input",
        placeholder: "A new tag",
        sendButton: true,
        onSubmit(text) {
          const tag = text.trim().slice(0, 20);
          if (tag && !own.includes(tag)) set(userId, [...own, tag]);
        },
      },
    ];
    if (own.length) {
      const buttons = own.map((tag) => ({ label: tag, onPress: () => set(userId, own.filter((other) => other !== tag)) }));
      blocks.push({ type: "buttons", buttons });
    }
    return blocks;
  },
});

phoenix.commands.register({
  name: "tagged",
  description: "Lists the people with one of your tags",
  options: [{ name: "tag", description: "The tag to look for, or none for all of them" }],
  execute(_, context) {
    const wanted = String(context.options?.tag ?? "").trim().toLowerCase();
    const found = Object.entries(tags).filter(([, own]) => !wanted || own.some((tag) => tag.toLowerCase() === wanted));
    context.reply(found.map(([id, own]) => `<@${id}>: ${own.join(", ")}`).join("\n").slice(0, 1900) || "Nobody has that tag.");
  },
});
