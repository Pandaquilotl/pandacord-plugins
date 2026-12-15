// @description Replaces Discord's fonts with ones installed on your computer.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author vMohammad
// @original-authors vMohammad (840854894881538079)
// @platform desktop
// @tags appearance
// @ts-check

/*
 * FontLoader for Pandacord, a port of FontLoader
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/fontLoader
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

const settings = phoenix.settings.define({
  main: { type: "text", title: "Font for text", description: "Its name, like Segoe UI. Leave it empty for Discord's.", default: "", onChange: () => apply() },
  mono: { type: "text", title: "Font for code", description: "Its name, like Consolas. Leave it empty for Discord's.", default: "", onChange: () => apply() },
  list: { type: "button", title: "Show the fonts I have", onPress: () => show() },
});

const fonts = phoenix.fonts;

/** The installed name of the font someone typed, or "" without one. @param {string} typed */
function known(typed) {
  const name = typed.trim();
  if (!name) return "";
  const found = fonts?.list().find((font) => font.toLowerCase() === name.toLowerCase());
  if (!found) phoenix.ui.toast(`You have no font named ${name}`);
  return found ?? "";
}

function apply() {
  if (!fonts?.supported()) return;
  const main = known(settings.main);
  const mono = known(settings.mono);
  if (main || mono) fonts.set({ main, mono });
  else fonts.clear();
}

function show() {
  phoenix.ui.showSheet({ title: "Installed fonts", text: fonts?.list().join("\n") || "This Discord version does not let fonts be changed." });
}
apply();
