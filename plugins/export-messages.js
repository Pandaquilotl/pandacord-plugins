// @description Copies the newest messages of a channel as plain text.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author veygax, dat_insanity
// @original-authors veygax (1119938236245094521), dat_insanity
// @platform desktop
// @tags chat
// @permissions discord
// @ts-check

/*
 * ExportMessages for Pandacord, a port of ExportMessages
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/exportMessages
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

let busy = false;

/** @param {string} channel @param {number} most */
async function load(channel, most) {
  /** Newest first. @type {Phoenix.Message[]} */
  const found = [];
  while (found.length < most) {
    const before = found.length ? `&before=${found[found.length - 1].id}` : "";
    const answer = await phoenix.discord.get(`/channels/${channel}/messages?limit=100${before}`);
    if (!answer.ok) throw new Error(`Discord answered ${answer.status}`);
    /** @type {Phoenix.Message[]} */
    const page = answer.json();
    found.push(...page);
    if (page.length < 100) break;
    await phoenix.sleep(700);
  }
  return found.slice(0, most).reverse();
}

/** @param {Phoenix.Message} message */
function line({ timestamp, author, content, attachments, embeds }) {
  const files = (attachments ?? []).map(({ url }) => url);
  const extra = embeds?.length ? [`(${embeds.length} embeds)`] : [];
  return `[${timestamp.slice(0, 19).replace("T", " ")}] ${author.username}: ${[content, ...files, ...extra].filter(Boolean).join(" ")}`;
}

/** @param {string | undefined} channel @param {number} most */
async function copy(channel, most) {
  if (!channel || busy) return;
  busy = true;
  try {
    if (most > 100) phoenix.ui.toast("Loading the messages...");
    const messages = await load(channel, most);
    phoenix.ui.copy(messages.map(line).join("\n"));
    phoenix.ui.toast(`Copied ${messages.length} messages`);
  } catch (error) {
    phoenix.log.warn(String(error));
    phoenix.ui.toast("Could not read this channel");
  } finally {
    busy = false;
  }
}

phoenix.ui.addMenuAction?.({
  target: "channel",
  label: "Copy Messages",
  children: [100, 500, 1000].map((most) => ({
    label: `Newest ${most}`,
    onPress: ({ channelId }) => void copy(channelId, most),
  })),
});
