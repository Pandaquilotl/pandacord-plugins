// @description Adds Translate to the message menu and shows the result under the message. The text goes to Google Translate.
// @version 0.1.1
// @author V, AshtonMemer, koish1
// @original-authors V (343383572805058560), AshtonMemer (373657230530052099), koish1 (291089948709486593)
// @platform desktop
// @tags chat, translation
// @permissions http
// @ts-check

/*
 * Translate for Pandacord, a port of Translate
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/translate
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
  language: {
    type: "text",
    title: "Translate to",
    description: "A language code, such as en, es, fr, de or ja",
    default: "en",
  },
});

/** @type {Map<string, string>} */
const shown = new Map();
const line = phoenix.ui.addMessageAccessory({ render: ({ messageId }) => shown.get(messageId) });

/** @param {string} id @param {string | null} text */
function show(id, text) {
  if (text === null) shown.delete(id);
  else shown.set(id, text);
  line.update?.(id);
}

/** @param {string} text */
async function translate(text) {
  const target = encodeURIComponent(settings.language.trim() || "en");
  const answer = await phoenix.fetch(
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(text)}`,
  );
  if (!answer.ok) throw new Error(`Google Translate answered ${answer.status}`);
  /** @type {[[string | null][] | null, unknown, string]} */
  const [parts, , from] = answer.json();
  return { text: (parts ?? []).map((part) => part[0] ?? "").join(""), from };
}

phoenix.ui.addMessageAction({
  label: "Translate",
  visible: ({ message }) => !!message?.content,
  async onPress({ messageId, message }) {
    if (!message?.content) return;
    if (shown.has(messageId)) {
      show(messageId, null);
      return;
    }
    show(messageId, "Translating...");
    try {
      const { text, from } = await translate([...message.content].slice(0, 2000).join(""));
      show(messageId, `${text}\n(translated from ${from})`);
    } catch (error) {
      show(messageId, null);
      phoenix.log.warn(String(error));
      phoenix.ui.toast("Could not translate this message");
    }
  },
});
