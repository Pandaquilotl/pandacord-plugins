// @description Shares the song you are listening to on Spotify with /track.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author katlyn
// @original-authors katlyn (250322741406859265)
// @platform desktop
// @tags music, commands
// @permissions gateway-send
// @ts-check

/*
 * SpotifyShareCommands for Pandacord, a port of SpotifyShareCommands
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/spotifyShareCommands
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

/** @typedef {{ type?: number, name?: string, sync_id?: string, details?: string, state?: string }} Activity */
/** @type {Activity | null} */
let playing = null;

// What you listen to is part of the status Discord sends, so it is read from there.
phoenix.gateway.onSend(3, (presence) => {
  /** @type {Activity[]} */
  const activities = Array.isArray(presence.activities) ? presence.activities : [];
  playing = activities.find(({ type, sync_id: song }) => type === 2 && song) ?? null;
});

phoenix.commands.register({
  name: "track",
  description: "Sends a link to the song you are listening to on Spotify",
  execute(_, context) {
    if (playing) return `https://open.spotify.com/track/${playing.sync_id}`;
    context.reply("Discord does not show a Spotify song for you right now. It may take until the next song.");
  },
});
