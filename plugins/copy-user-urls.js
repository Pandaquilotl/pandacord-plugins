// @description Adds Copy User URL to people's menus.
// @version 0.1.1
// @author castdrian
// @original-authors castdrian (224617799434108928)
// @platform desktop
// @tags friends, tools
// @ts-check

/*
 * CopyUserURLs for Pandacord, a port of CopyUserURLs
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/copyUserURLs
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

phoenix.ui.addMenuAction?.({
  target: "user",
  label: "Copy User URL",
  onPress({ id }) {
    phoenix.ui.copy(`https://discord.com/users/${id}`);
    phoenix.ui.toast("Copied");
  },
});
