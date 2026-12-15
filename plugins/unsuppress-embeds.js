// @description Brings back the embeds someone removed from a message, where you are allowed to.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author rad, HypedDomi
// @original-authors rad (610945092504780823), HypedDomi (354191516979429376)
// @platform desktop
// @tags chat
// @permissions messages, discord
// @ts-check

/*
 * UnsuppressEmbeds for Pandacord, a port of UnsuppressEmbeds
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/unsuppressEmbeds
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

/** Discord's flag for a message without its embeds. */
const SUPPRESSED = 1 << 2;

phoenix.ui.addMessageAction({
  label: "Bring Back Embeds",
  visible: ({ message }) => Boolean((message?.flags ?? 0) & SUPPRESSED),
  async onPress({ message }) {
    if (!message) return;
    const answer = await phoenix.discord
      .patch(`/channels/${message.channel_id}/messages/${message.id}`, { flags: (message.flags ?? 0) & ~SUPPRESSED })
      .catch(() => null);
    if (answer?.ok) return;
    phoenix.ui.toast(
      answer?.status === 403 ? "You need the Manage Messages permission for that" : "Could not bring back the embeds",
    );
  },
});
