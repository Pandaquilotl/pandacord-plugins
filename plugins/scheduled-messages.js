// @description Adds /schedule to send a message later. Discord has to be open at that time.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.2
// @author mmeta, prism
// @original-authors mmeta (297075664530440192), prism (390884143749136386)
// @platform desktop
// @tags chat, commands, time
// @permissions discord
// @ts-check

/*
 * ScheduledMessages for Pandacord, a port of ScheduledMessages
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/scheduledMessages
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Written in December 2026 for Pandacord's plugin API. It does what the original's description
 * says, but none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

/** @typedef {{ id: number, channel: string, text: string, at: number, user?: string | null }} Entry */

/** Past this the moment is gone, and sending would only confuse. */
const LATE = 5 * 60_000;

/** @returns {Entry[]} */
const load = () => phoenix.storage.get("queue") ?? [];
/** @param {Entry[]} queue */
const save = (queue) => phoenix.storage.set("queue", queue);

/** The moment `text` means, like 10m, 2h30m, 1d or 18:30. @param {string} text */
function when(text) {
  const clock = /^(\d{1,2}):(\d{2})$/.exec(text);
  if (clock) {
    const [hours, minutes] = [Number(clock[1]), Number(clock[2])];
    if (hours > 23 || minutes > 59) return null;
    const at = new Date();
    at.setHours(hours, minutes, 0, 0);
    if (at.getTime() <= Date.now()) at.setDate(at.getDate() + 1);
    return at.getTime();
  }
  const span = /^(?:(\d{1,3})d)?(?:(\d{1,4})h)?(?:(\d{1,6})m)?$/i.exec(text);
  if (!span) return null;
  const minutes = Number(span[1] ?? 0) * 1440 + Number(span[2] ?? 0) * 60 + Number(span[3] ?? 0);
  return minutes > 0 ? Date.now() + minutes * 60_000 : null;
}

/** @param {number} at */
const shown = (at) => `<t:${Math.round(at / 1000)}:f>`;

phoenix.commands.register({
  name: "schedule",
  description: "Sends a message later",
  options: [
    { name: "time", description: "Like 10m, 2h30m, 1d or 18:30", required: true },
    { name: "message", description: "What to send", required: true, maxLength: 2000 },
  ],
  execute(_args, ctx) {
    const at = when(String(ctx.options?.time ?? "").replace(/\s/g, ""));
    const text = String(ctx.options?.message ?? "").trim();
    if (!at) {
      ctx.reply("Write the time like 10m, 2h30m, 1d or 18:30.");
      return;
    }
    if (!text || !ctx.channelId) {
      ctx.reply("Open a channel and give a message to send.");
      return;
    }
    const queue = load();
    const id = queue.reduce((most, entry) => Math.max(most, entry.id), 0) + 1;
    save([...queue, { id, channel: ctx.channelId, text, at, user: ctx.currentUserId }]);
    ctx.reply(`Message ${id} goes out ${shown(at)}. Use /scheduled to see or cancel it.`);
  },
});

phoenix.commands.register({
  name: "scheduled",
  description: "Lists your scheduled messages, or cancels one",
  options: [{ name: "cancel", type: "integer", description: "The number of the message to cancel" }],
  execute(_args, ctx) {
    const queue = load();
    const cancel = ctx.options?.cancel;
    if (cancel !== undefined) {
      const left = queue.filter((entry) => entry.id !== Number(cancel));
      save(left);
      ctx.reply(left.length < queue.length ? `Message ${cancel} is cancelled.` : `There is no message ${cancel}.`);
      return;
    }
    const lines = queue.map(({ id, channel, text, at }) => `${id}. ${shown(at)} in <#${channel}>: ${text.slice(0, 80)}`);
    ctx.reply(lines.join("\n").slice(0, 1900) || "Nothing is scheduled.");
  },
});

/** What requests fail with until Discord has made one of its own, so nothing was sent. */
const EARLY = /no session|not up yet/;

/** Whether it is done with, sent or not. @param {Entry} entry */
async function deliver({ channel, text, at, user }) {
  const body = text.slice(0, 100);
  const me = await phoenix.discord.me().catch(() => null);
  const other = user && me?.id !== user;
  if (Date.now() - at > LATE) {
    const why = other ? "another account was open" : "Discord was closed";
    phoenix.ui.notify({ title: `Not sent: ${why} at the scheduled time`, body, durationMs: 0 });
    return true;
  }
  if (other) return false;
  let ok = false;
  try {
    ok = (await phoenix.discord.post(`/channels/${channel}/messages`, { content: text })).ok;
  } catch (error) {
    if (EARLY.test(String(error))) return false;
  }
  if (!ok) phoenix.ui.notify({ title: "A scheduled message could not be sent", body, durationMs: 0 });
  return true;
}

let running = true;
phoenix.onUnload(() => {
  running = false;
});

(async () => {
  while (running) {
    for (const entry of load().filter(({ at }) => at <= Date.now())) {
      // Taken off first, so a restart halfway never sends it twice.
      save(load().filter(({ id }) => id !== entry.id));
      if (!(await deliver(entry))) save([...load(), entry]);
    }
    await phoenix.sleep(5000);
  }
})();
