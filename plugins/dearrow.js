// @description Shows honest titles under YouTube links, as voted for by DeArrow users.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author V
// @original-authors V (343383572805058560)
// @platform desktop
// @tags chat, media
// @permissions gateway, http
// @ts-check

/*
 * Dearrow for Pandacord, a port of Dearrow
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/dearrow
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

/** Recent messages by id, as the cache may hold a new one only a moment later. @type {Map<string, Phoenix.GatewayMessage>} */
const recent = new Map();

/** @param {Phoenix.GatewayMessage} message */
function remember(message) {
  recent.set(message.id, message);
  if (recent.size > 300) recent.delete([...recent.keys()][0]);
}

/** @param {string} id @returns {Promise<Phoenix.GatewayMessage | null>} */
async function find(id) {
  const held = recent.get(id);
  if (held) return held;
  const rows = await phoenix.stores.sql(
    "SELECT CAST(v AS TEXT) AS v FROM messages WHERE k LIKE ? LIMIT 1",
    `%:${pad(id)}`,
  );
  return rows.length ? JSON.parse(String(rows[0].v)) : null;
}

const VIDEO = /(?:youtube\.com\/(?:watch\?(?:\S*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/;

/** Better titles by video, null for one without. @type {Map<string, Promise<string | null | undefined>>} */
const titles = new Map();

/** The better title, null without one, or undefined to ask again later. @param {string} video */
async function load(video) {
  const answer = await phoenix
    .fetch(`https://sponsor.ajay.app/api/branding?videoID=${video}`, { headers: { "User-Agent": "phoenix-plugin" } })
    .catch(() => null);
  // It answers 404 for a video nobody has renamed.
  if (answer?.status === 404) return null;
  if (!answer?.ok) return undefined;
  /** @type {{ titles?: { title: string, original: boolean, votes: number, locked: boolean }[] }} */
  const branding = answer.json();
  const best = branding.titles?.[0];
  if (!best || best.original || !(best.locked || best.votes >= 0)) return null;
  // A lone > keeps DeArrow from changing a word's capitals.
  return best.title.replace(/(^|\s)>(\S)/g, "$1$2");
}

/** A line is drawn once and kept, so one that could not load is drawn again later. @param {string} id */
function retry(id) {
  phoenix.sleep(60_000).then(() => lines.update?.(id));
}

phoenix.on(phoenix.gateway.messageCreate, remember);
phoenix.on(phoenix.gateway.messageUpdate, (message) => {
  if (typeof message.content !== "string") return;
  remember({ ...recent.get(message.id), ...message });
  lines.update?.(message.id);
});

const lines = phoenix.ui.addMessageAccessory({
  async render({ messageId }) {
    const message = await find(messageId);
    const text = [message?.content, ...(message?.embeds ?? []).map((embed) => embed.url)].join("\n");
    const video = VIDEO.exec(text)?.[1];
    if (!video) return null;
    let title = titles.get(video);
    if (!title) {
      title = load(video);
      titles.set(video, title);
    }
    const found = await title;
    if (found === undefined) {
      if (titles.get(video) === title) titles.delete(video);
      retry(messageId);
    }
    return found ? `DeArrow: ${found}` : null;
  },
});
