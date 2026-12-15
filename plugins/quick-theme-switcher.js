// @description Switches between your installed themes with Alt+T or /theme.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author prism
// @original-authors prism (390884143749136386)
// @platform desktop
// @tags appearance, commands
// @ts-check

/*
 * QuickThemeSwitcher for Pandacord, a port of QuickThemeSwitcher
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/quickThemeSwitcher.discordDesktop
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

const themes = phoenix.themes;

/** @param {Phoenix.InstalledTheme | null} theme */
function use(theme) {
  if (theme) themes?.apply(theme.id);
  else themes?.clear();
  phoenix.ui.toast(theme ? `Theme: ${theme.name}` : "Theme turned off");
}

async function pick() {
  const list = themes?.list() ?? [];
  if (!list.length) return phoenix.ui.toast("You have no themes yet. Get some in the Themes tab.");
  const options = ["No theme", ...list.map((theme) => theme.name + (theme.active ? " (on)" : ""))];
  const at = await phoenix.ui.choose({ title: "Switch theme", options });
  if (at >= 0) use(at ? list[at - 1] : null);
}

phoenix.ui.addShortcut?.({ key: "t", alt: true, run: () => void pick() });

phoenix.commands.register({
  name: "theme",
  description: "Switches to another theme",
  options: [
    {
      name: "name",
      description: "Part of its name, or none to pick from a list",
      autocomplete: (typed) =>
        (themes?.list() ?? [])
          .filter(({ name }) => name.toLowerCase().includes(typed.toLowerCase()))
          .map(({ name }) => ({ name, value: name })),
    },
  ],
  async execute(_, context) {
    const name = String(context.options?.name ?? "").trim().toLowerCase();
    if (!name) return pick();
    const list = themes?.list() ?? [];
    const found = list.find((theme) => theme.name.toLowerCase() === name) ?? list.find((theme) => theme.name.toLowerCase().includes(name));
    if (found) use(found);
    else context.reply("You have no theme with that name.");
  },
});
