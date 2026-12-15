// @description Lists the DMs in which you have not answered yet, with /ghosted.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Vei, sadan, justjxke, i am me
// @original-authors Vei (239414094799699968), sadan (521819891141967883), justjxke (852558183087472640), i am me (984392761929256980)
// @platform desktop
// @tags friends, commands
// @permissions gateway, discord
// @ts-check

/*
 * Ghosted for Pandacord, a port of Ghosted
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/ghosted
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

const settings = phoenix.settings.define({
  days: { type: "number", title: "Look back this many days", default: 30 },
});

/** Ids hold the time they were made. @param {string} id */
const sent = (id) => Number(BigInt(id) >> 22n) + 1_420_070_400_000;

phoenix.commands.register({
  name: "ghosted",
  description: "Lists the DMs in which you have not answered yet",
  async execute(_, context) {
    const me = context.currentUserId;
    if (!me) return;
    const rows = await phoenix.stores.sql(
      "SELECT json_extract(CAST(v AS TEXT), '$.id') AS id, json_extract(CAST(v AS TEXT), '$.last_message_id') AS last FROM channels WHERE k LIKE ? AND json_extract(CAST(v AS TEXT), '$.type') = 1",
      `${pad("")}:%`,
    );
    const since = Date.now() - settings.days * 86_400_000;
    const chats = rows
      .map(({ id, last }) => ({ id: String(id), last: last ? String(last) : "" }))
      .filter(({ last }) => last && sent(last) > since)
      .sort((a, b) => sent(b.last) - sent(a.last))
      .slice(0, 30);
    const waiting = [];
    for (const { id, last } of chats) {
      const [row] = await phoenix.stores.sql("SELECT CAST(v AS TEXT) AS v FROM messages WHERE k = ?", `${pad(id)}:${pad(last)}`);
      /** @type {Phoenix.Message | undefined} */
      let message = row && JSON.parse(String(row.v));
      if (!message) {
        const answer = await phoenix.discord.get(`/channels/${id}/messages?limit=1`).catch(() => null);
        /** @type {Phoenix.Message[]} */
        const newest = answer?.ok ? answer.json() : [];
        message = newest[0];
        await phoenix.sleep(300);
      }
      if (message && message.author.id !== me && !message.author.bot) {
        waiting.push(`<@${message.author.id}> <t:${Math.floor(sent(message.id) / 1000)}:R> in <#${id}>`);
      }
    }
    context.reply(waiting.length ? `Waiting for your answer:\n${waiting.join("\n")}` : "You have answered everyone.");
  },
});
