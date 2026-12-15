// @description Turns links to Discord messages from the PTB, Canary and discordapp.com sites into plain discord.com links when you send them
// @version 0.1.0
// @author ported from NormalizeMessageLinks (Vencord/Equicord contributors) for Pandacord
// @platform desktop
// @tags chat, links
// @permissions messages
// @ts-check

/*
 * NormalizeMessageLinks for Pandacord, a port of NormalizeMessageLinks
 * https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/normalize-message-links
 *
 * Original: Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors, with changes by Equicord
 *
 * Changed in December 2026: rewritten for Pandacord's plugin API. It does what the original's
 * description says, but none of the original's code is used.
 *
 * This program is free software: you can redistribute it and/or modify it under the terms of the
 * GNU General Public License as published by the Free Software Foundation, either version 3 of
 * the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY;
 * see the LICENSE file.
 */

const LINK = /https?:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/channels\//gi;

phoenix.messages.onSend((text) => {
  const out = text.replace(LINK, "https://discord.com/channels/");
  return out === text ? undefined : out;
});
