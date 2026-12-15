// @description Hides the channel list with a button or Alt+B, for more room to read.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author Benjii
// @original-authors Benjii (463702169443368970)
// @platform desktop
// @tags appearance
// @ts-check

/*
 * CollapsibleUI for Pandacord, a port of CollapsibleUI
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/collapsibleUi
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

/** @type {Phoenix.Remover | null} */
let collapsed = null;

function toggle() {
  if (collapsed) {
    collapsed();
    collapsed = null;
  } else {
    collapsed = phoenix.ui.collapseChannels?.() ?? null;
    if (!collapsed) phoenix.ui.toast("This Discord version cannot hide the channel list");
  }
  button.update({ label: collapsed ? "Show channels" : "Hide channels" });
}

const button = phoenix.ui.addHeaderButton({ icon: "res://ic_mana_panel_open", label: "Hide channels", onPress: toggle });
phoenix.ui.addShortcut?.({ key: "b", alt: true, run: toggle });
