// @description Translates new messages by itself in the channels you turn it on for. Uses Google Translate.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.1
// @author creations
// @original-authors creations (209830981060788225)
// @platform desktop
// @tags chat, text
// @permissions gateway, http, discord
// @ts-check

/*
 * MessageTranslate for Pandacord, a port of MessageTranslate
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/messageTranslate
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

/** @type {string | null} */
let me = null;
phoenix.discord.me().then((user) => {
  me = user?.id ?? null;
});
// Every account stays connected, and a switch only changes which one is yours.
phoenix.onAccountSwitch((user) => {
  me = user;
});

const settings = phoenix.settings.define({
  language: { type: "text", title: "Translate to", description: "A language code, like en, de or es", default: "en" },
});

/** @type {Set<string>} */
const on = new Set(phoenix.storage.get("channels") ?? []);
/** @type {Map<string, string>} */
const translations = new Map();
const ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12.900 15.100 10.300 12.500A17 17 0 0 0 14 6h3V4h-7V2H8v2H1v2h11.200A15 15 0 0 1 9 11.400 15 15 0 0 1 6.700 8h-2a18 18 0 0 0 3 4.600L2.600 17.600 4 19l5-5 3.100 3.100zM18.500 10h-2L12 22h2l1.100-3h4.800l1.100 3h2zm-2.600 7 1.600-4.300 1.600 4.300z"/></svg>';

phoenix.ui.addComposerButton({
  icon: ICON,
  label: "Translate this channel by itself",
  onPress({ channelId }) {
    if (!channelId) return;
    if (!on.delete(channelId)) on.add(channelId);
    phoenix.storage.set("channels", [...on]);
    phoenix.ui.toast(on.has(channelId) ? "New messages here get translated" : "Messages here stay as they are");
  },
});

const lines = phoenix.ui.addMessageAccessory({
  render: ({ messageId }) => translations.get(messageId),
});

phoenix.on(phoenix.gateway.messageCreate, async (message) => {
  // A message of only emojis, mentions or links has nothing to translate.
  const words = message.content.replace(/<[^>\s]+>|https?:\/\/\S+/g, "");
  if (!on.has(message.channel_id) || message.author.id === me || message.author.bot || !/\p{L}{2}/u.test(words)) return;
  const target = settings.language.trim() || "en";
  const answer = await phoenix
    .fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&dt=t&tl=${encodeURIComponent(target)}&q=${encodeURIComponent(message.content)}`,
    )
    .catch(() => null);
  if (!answer?.ok) return;
  /** @type {[[string, string][] | null, unknown, string]} */
  const [parts, , source] = answer.json();
  const text = (parts ?? []).map(([part]) => part ?? "").join("");
  if (!text || source === target || text.trim() === message.content.trim()) return;
  translations.set(message.id, `${text} (from ${source})`);
  if (translations.size > 500) translations.delete([...translations.keys()][0]);
  lines.update?.(message.id);
});
