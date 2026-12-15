// @description Explains tone tags such as /srs and /j under the messages that use them.
// @version 0.1.1
// @author justjxke
// @original-authors justjxke (852558183087472640)
// @platform desktop
// @tags chat, accessibility
// @permissions gateway
// @ts-check

/*
 * ToneIndicators for Pandacord, a port of ToneIndicators
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/toneIndicators
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Written in December 2026 for Pandacord's plugin API. It does what the original's description
 * says, but the only part taken from the original is its list of tags.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

const MEANINGS = new Map(
  Object.entries({
    j: "joking", hj: "half joking", s: "sarcastic", sarc: "sarcastic", gen: "genuine", g: "genuine",
    genq: "genuine question", gq: "genuine question", srs: "serious", nsrs: "not serious",
    pos: "positive", pc: "positive", neu: "neutral", neg: "negative", nc: "negative",
    p: "platonic", r: "romantic", a: "alterous", c: "copypasta", l: "lyrics", ly: "lyrics",
    lh: "light-hearted", nm: "not mad", lu: "a little upset", nbh: "nobody here", nay: "not at you",
    ay: "at you", nsb: "not subtweeting", x: "sexual intent", sx: "sexual intent", nx: "non-sexual intent",
    nsx: "non-sexual intent", rh: "rhetorical question", rt: "rhetorical question", t: "teasing",
    ij: "inside joke", m: "metaphorically", li: "literally", hyp: "hyperbole", ex: "exaggeration",
    f: "fake", q: "quote", th: "threat", cb: "clickbait", ref: "reference", nf: "not forced",
    nbr: "not being rude", ot: "off-topic", nj: "not joking", naj: "not a joke",
  }),
);

/** @param {string} content */
function explain(content) {
  const lines = new Set();
  for (const [, tag] of content.matchAll(/(?<=\s)\/([a-z]{1,4})(?=$|[\s.,!?)])/gi)) {
    const meaning = MEANINGS.get(tag.toLowerCase());
    if (meaning) lines.add(`/${tag.toLowerCase()}: ${meaning}`);
  }
  return [...lines].join(", ");
}

const line = phoenix.ui.addMessageAccessory({
  render: async ({ messageId }) => explain(await contentOf(messageId)) || null,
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
