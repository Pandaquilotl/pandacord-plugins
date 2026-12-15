// @description Marks messages that took a long time to send.
// @version 0.1.1
// @author arHSM
// @original-authors arHSM (841509053422632990)
// @platform desktop
// @tags chat, tools
// @permissions gateway
// @ts-check

/*
 * MessageLatency for Pandacord, a port of MessageLatency
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/messageLatency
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

const settings = phoenix.settings.define({
  seconds: { type: "number", title: "Mark messages slower than, in seconds", default: 2 },
});

/** Ids and nonces hold the time they were made. @param {string} id */
const time = (id) => Number(BigInt(id) >> 22n) + 1_420_070_400_000;

/** @type {Map<string, string>} */
const slow = new Map();
const line = phoenix.ui.addMessageAccessory({
  placement: "header",
  render({ messageId }) {
    const text = slow.get(messageId);
    return text ? { text, color: 0xfff0b232 } : null;
  },
});

phoenix.on(phoenix.gateway.messageCreate, (message) => {
  const nonce = String(message.nonce ?? "");
  if (message.author.bot || !/^\d{17,20}$/.test(nonce)) return;
  const seconds = (time(message.id) - time(nonce)) / 1000;
  // Some clients make up nonces that hold no time at all.
  if (seconds < settings.seconds || seconds > 86_400) return;
  slow.set(message.id, `sent ${seconds < 60 ? `${seconds.toFixed(1)}s` : `${Math.round(seconds / 60)}m`} late`);
  if (slow.size > 500) slow.delete([...slow.keys()][0]);
  line.update?.(message.id);
});
