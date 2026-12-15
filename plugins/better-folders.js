// @description Shows the servers of open folders in a column of their own.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Juby210, AutumnVN, Nuckyz
// @original-authors Juby210 (324622488644616195), AutumnVN (393694671383166998), Nuckyz (235834946571337729)
// @platform desktop
// @tags servers, appearance
// @ts-check

/*
 * BetterFolders for Pandacord, a port of BetterFolders
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/betterFolders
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
  column: { type: "switch", title: "Show open folders in their own column", default: true, onChange: () => place() },
  single: { type: "switch", title: "Keep only one folder open at a time", default: false },
  leave: { type: "switch", title: "Close folders when I go to my DMs", default: false },
});

/** @type {Phoenix.Remover | undefined} */
let column;

function place() {
  column?.();
  column = settings.column ? phoenix.ui.showFolderSidebar?.() : undefined;
}
place();

/** @type {Set<string>} */
let before = new Set();
/** @type {string | null | undefined} */
let last;
phoenix.ui.onServerFolders?.(({ open, guildId }) => {
  const fresh = open.filter((folder) => !before.has(folder));
  const left = guildId === null && last !== null && last !== undefined;
  before = new Set(open);
  last = guildId;
  const close = left && settings.leave ? open : settings.single && fresh.length ? open.filter((folder) => folder !== fresh[0]) : [];
  for (const folder of close) phoenix.ui.setServerFolder?.(folder, false);
});
