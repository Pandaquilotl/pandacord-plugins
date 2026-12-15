// @description Adds a button under Home that marks every server as read.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author kemo
// @original-authors kemo (715746190813298788)
// @platform desktop
// @tags servers, notifications
// @permissions gateway, discord
// @ts-check

/*
 * ReadAllNotificationsButton for Pandacord, a port of ReadAllNotificationsButton
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/readAllNotificationsButton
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

/** Discord takes at most this many channels at a time. */
const BATCH = 100;
let busy = false;

async function readAll() {
  // Both tables write ids with the same number of digits, so they compare as text.
  const rows = await phoenix.stores.sql(
    `SELECT channel, last FROM (
       SELECT json_extract(CAST(c.v AS TEXT), '$.id') AS channel,
              json_extract(CAST(c.v AS TEXT), '$.last_message_id') AS last,
              json_extract(CAST(r.v AS TEXT), '$.ack_message_id') AS seen
       FROM channels c JOIN read_states r ON r.k = substr(c.k, 22)
       WHERE c.k NOT LIKE '00000000000000000000:%' AND json_extract(CAST(c.v AS TEXT), '$.type') IN (0, 2, 5, 10, 11, 12, 13)
     ) WHERE last IS NOT NULL AND (seen IS NULL OR substr('00000000000000000000' || last, -20) > substr('00000000000000000000' || seen, -20))`,
  );
  for (let at = 0; at < rows.length; at += BATCH) {
    if (at) await phoenix.sleep(1000);
    const answer = await phoenix.discord.post("/read-states/ack-bulk", {
      read_states: rows
        .slice(at, at + BATCH)
        .map(({ channel, last }) => ({ channel_id: String(channel), message_id: String(last), read_state_type: 0 })),
    });
    if (!answer.ok) throw new Error(`Discord answered ${answer.status}`);
  }
  return rows.length;
}

phoenix.ui.addServerListButton?.({
  label: "Read All",
  async onPress() {
    if (busy) return;
    busy = true;
    try {
      const count = await readAll();
      phoenix.ui.toast(count ? `Marked ${count} channels as read` : "Everything is read already");
    } catch (error) {
      phoenix.log.warn(String(error));
      phoenix.ui.toast("Could not mark everything as read");
    } finally {
      busy = false;
    }
  },
});
