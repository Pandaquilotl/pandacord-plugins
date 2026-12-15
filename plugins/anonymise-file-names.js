// @description Replaces the names of files you upload with random or fixed ones.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author fawn
// @original-authors fawn (336678828233588736)
// @platform desktop
// @tags privacy, chat
// @permissions discord
// @ts-check

/*
 * AnonymiseFileNames for Pandacord, a port of AnonymiseFileNames
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/anonymiseFileNames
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

const settings = phoenix.settings.define({
  style: {
    type: "select",
    title: "New name",
    options: [
      { value: "random", label: "Random letters" },
      { value: "fixed", label: "Always the same name" },
      { value: "time", label: "The time of the upload" },
    ],
    default: "random",
  },
  length: { type: "number", title: "How many random letters", default: 7 },
  name: { type: "text", title: "The fixed name", default: "image" },
});

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
/** Discord's flag for a voice message, whose file name has to stay. */
const VOICE = 1 << 13;

/** @param {number} at */
function fresh(at) {
  if (settings.style === "fixed") return (settings.name.trim() || "image") + (at ? `-${at + 1}` : "");
  if (settings.style === "time") return String(Date.now() + at);
  const length = Math.min(Math.max(Math.round(settings.length) || 7, 1), 64);
  return Array.from({ length }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join("");
}

/** @param {string} old @param {number} at */
function rename(old, at) {
  const spoiler = old.startsWith("SPOILER_") ? "SPOILER_" : "";
  const ending = /(\.tar)?\.[a-z0-9]{1,12}$/i.exec(old)?.[0] ?? "";
  return spoiler + fresh(at) + ending;
}

phoenix.discord.onRequest({ method: "POST", pathPrefix: "/channels/", pathSuffix: "/messages" }, (request) => {
  /** @type {{ flags?: number, attachments?: { filename?: string }[] } | null} */
  const message = request.json();
  if (!message?.attachments?.length || (message.flags ?? 0) & VOICE) return;
  const attachments = message.attachments.map((file, at) =>
    file.filename ? { ...file, filename: rename(file.filename, at) } : file,
  );
  return { body: { ...message, attachments } };
});
