// @description Replaces words in the messages you send with ones you choose.
// @version 0.1.1
// @author AutumnVN, TheKodeToad
// @original-authors AutumnVN (393694671383166998), TheKodeToad (706152404072267788)
// @platform desktop
// @tags chat, text
// @permissions messages
// @ts-check

/*
 * TextReplace for Pandacord, a port of TextReplace
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/textReplace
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
  rules: {
    type: "text",
    multiline: true,
    title: "Rules",
    description: "One per line, like brb => be right back. For a regular expression, write /colou?r/gi => hue.",
    default: "",
    onChange: report,
  },
});

/** @typedef {{ find: string | RegExp, put: string }} Rule */

/** @param {string} text */
function parse(text) {
  /** @type {Rule[]} */
  const rules = [];
  let broken = 0;
  for (const line of text.split("\n")) {
    const at = line.indexOf("=>");
    if (at < 0) continue;
    const find = line.slice(0, at).trim();
    const put = line.slice(at + 2).trim().replace(/\\n/g, "\n");
    if (!find) continue;
    const regex = /^\/(.+)\/([a-z]*)$/.exec(find);
    if (!regex) {
      rules.push({ find, put });
      continue;
    }
    try {
      rules.push({ find: new RegExp(regex[1], regex[2]), put });
    } catch {
      broken++;
    }
  }
  return { rules, broken };
}

/** @param {string} text */
function report(text) {
  const { broken } = parse(text);
  if (broken) phoenix.ui.toast(`${broken} rule(s) are not valid regular expressions`);
}

phoenix.messages.onSend((text) => {
  let out = text;
  for (const { find, put } of parse(settings.rules).rules) {
    out = typeof find === "string" ? out.split(find).join(put) : out.replace(find, put);
  }
  if (out !== text && out.trim()) return out;
});
