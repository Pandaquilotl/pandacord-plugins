// @description Shows a preview of the linked message under messages that link to one.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.2
// @author sunnie, V, RyanCaoDev
// @original-authors sunnie (406028027768733696), V (343383572805058560), RyanCaoDev (952235800110694471)
// @platform desktop
// @tags chat, links
// @permissions gateway, discord
// @ts-check

/*
 * MessageLinkEmbeds for Pandacord, a port of MessageLinkEmbeds
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/messageLinkEmbeds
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

const LINK = /https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/channels\/(?:\d+|@me)\/(\d+)\/(\d+)/;

/** @type {Map<string, Promise<string | null | undefined>>} */
const previews = new Map();
/** One request at a time, so a channel full of links does not send a burst. */
let last = Promise.resolve();

/** @param {{ author?: { username?: string, global_name?: string | null }, content?: string, attachments?: unknown[] }} message */
function draw(message) {
  const name = message.author?.global_name ?? message.author?.username ?? "Someone";
  let text = (message.content ?? "").trim();
  if (text.length > 300) text = `${text.slice(0, 300)}...`;
  const files = message.attachments?.length ?? 0;
  if (files) text += `${text ? "\n" : ""}(${files} ${files === 1 ? "file" : "files"})`;
  return `> **${name}**\n> ${(text || "(no text)").replace(/\n/g, "\n> ")}`;
}

/** The preview, null without one, or undefined to ask again later. @param {string} channel @param {string} id */
async function load(channel, id) {
  const rows = await phoenix.stores.sql(
    "SELECT CAST(v AS TEXT) AS v FROM messages WHERE k = ?",
    `${channel.padStart(20, "0")}:${id.padStart(20, "0")}`,
  );
  if (rows[0]) return draw(JSON.parse(String(rows[0].v)));
  const turn = last;
  /** @type {() => void} */
  let done = () => {};
  last = new Promise((resolve) => {
    done = () => resolve(undefined);
  });
  await turn;
  try {
    const answer = await phoenix.discord.get(`/channels/${channel}/messages?limit=1&around=${id}`);
    // A message you may not see or that is gone stays so.
    if (!answer.ok) return answer.status === 403 || answer.status === 404 ? null : undefined;
    /** @type {Phoenix.Message[]} */
    const found = answer.json();
    return found[0]?.id === id ? draw(found[0]) : null;
  } catch {
    return undefined;
  } finally {
    phoenix.sleep(500).then(done);
  }
}

/** @param {string} channel @param {string} id */
function preview(channel, id) {
  let found = previews.get(id);
  if (!found) {
    found = load(channel, id);
    previews.set(id, found);
    if (previews.size > 200) previews.delete([...previews.keys()][0]);
  }
  return found;
}

/** A line is drawn once and kept, so one that could not load is drawn again later. @param {string} id */
function retry(id) {
  phoenix.sleep(60_000).then(() => line.update?.(id));
}

const line = phoenix.ui.addMessageAccessory({
  async render({ messageId }) {
    const link = LINK.exec(await contentOf(messageId));
    if (!link) return null;
    const asked = preview(link[1], link[2]);
    const text = await asked;
    if (text === undefined) {
      if (previews.get(link[2]) === asked) previews.delete(link[2]);
      retry(messageId);
    }
    return text ? { text, markup: true } : null;
  },
});

/** Messages that arrived while the plugin runs. Discord's cache has the older ones. @type {Map<string, string>} */
const recent = new Map();

/** @param {string} id */
async function contentOf(id) {
  const held = recent.get(id);
  if (held !== undefined) return held;
  const rows = await phoenix.stores.sql(
    "SELECT json_extract(CAST(v AS TEXT), '$.content') AS content FROM messages WHERE k LIKE ? LIMIT 1",
    `%:${id.padStart(20, "0")}`,
  );
  return String(rows[0]?.content ?? "");
}

/** @param {Phoenix.GatewayMessage} message */
function remember(message) {
  if (typeof message.content !== "string") return;
  recent.delete(message.id);
  recent.set(message.id, message.content);
  if (recent.size > 500) recent.delete([...recent.keys()][0]);
}
phoenix.on(phoenix.gateway.messageCreate, remember);
phoenix.on(phoenix.gateway.messageUpdate, (message) => {
  remember(message);
  line.update?.(message.id);
});
