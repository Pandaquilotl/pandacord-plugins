// @description Shows the votes of a poll before you vote.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author lethied
// @original-authors lethied (892246841016590386)
// @platform desktop
// @tags chat
// @permissions gateway
// @ts-check

/*
 * BetterPollDetails for Pandacord, a port of BetterPollDetails
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/betterPollDetails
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

phoenix.on(phoenix.gateway.messageCreate, remember);

const details = phoenix.ui.addMessageAccessory({
  async render({ messageId }) {
    const poll = (await find(messageId))?.poll;
    if (!poll) return null;
    const votes = new Map((poll.results?.answer_counts ?? []).map(({ id, count }) => [String(id), count]));
    const total = [...votes.values()].reduce((sum, count) => sum + count, 0);
    if (!total) return "No votes yet";
    return poll.answers
      .map(({ answer_id: id, poll_media: { text } }) => {
        const count = votes.get(String(id)) ?? 0;
        return `${text ?? `Answer ${id}`}: ${count} (${Math.round((count / total) * 100)}%)`;
      })
      .join("\n");
  },
});

/** @param {unknown} payload @param {number} by */
async function vote(payload, by) {
  const { message_id: id, answer_id: answer } = /** @type {{ message_id: string, answer_id: number }} */ (payload);
  const message = await find(id);
  if (!message?.poll) return;
  const counts = [...(message.poll.results?.answer_counts ?? [])];
  const at = counts.findIndex((entry) => String(entry.id) === String(answer));
  const count = Math.max((counts[at]?.count ?? 0) + by, 0);
  if (at < 0) counts.push(/** @type {Phoenix.PollAnswerCount} */ ({ id: /** @type {any} */ (String(answer)), count, me_voted: false }));
  else counts[at] = { ...counts[at], count };
  const results = /** @type {Phoenix.PollResults} */ ({ ...message.poll.results, answer_counts: counts });
  remember({ ...message, poll: { ...message.poll, results } });
  details.update?.(id);
}
const { messagePollVoteAdd: added, messagePollVoteRemove: removed } = phoenix.gateway;
if (added) phoenix.on(added, (payload) => vote(payload, 1));
if (removed) phoenix.on(removed, (payload) => vote(payload, -1));
