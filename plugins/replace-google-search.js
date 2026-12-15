// @description Looks up the text of a message on the search engine you pick.
// @version 0.1.0
// @author Moxxie, Ethan
// @original-authors Moxxie (712653921692155965), Ethan (721717126523781240)
// @platform desktop
// @tags chat, search
// @permissions messages, http
// @ts-check

/*
 * ReplaceGoogleSearch for Pandacord, a port of ReplaceGoogleSearch
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/replaceGoogleSearch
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

/** @type {Record<string, string>} */
const ENGINES = {
  DuckDuckGo: "https://duckduckgo.com/?q=",
  Google: "https://www.google.com/search?q=",
  Bing: "https://www.bing.com/search?q=",
  Brave: "https://search.brave.com/search?q=",
  Startpage: "https://www.startpage.com/do/search?query=",
  Wikipedia: "https://en.wikipedia.org/w/index.php?search=",
  YouTube: "https://www.youtube.com/results?search_query=",
  GitHub: "https://github.com/search?q=",
};

phoenix.ui.addMessageAction({
  label: "Search Text",
  visible: ({ message }) => Boolean(message?.content?.trim()),
  children: Object.entries(ENGINES).map(([label, address]) => ({
    label,
    onPress({ message }) {
      const text = (message?.content ?? "").trim().slice(0, 300);
      phoenix.ui.openUrl?.(address + encodeURIComponent(text));
    },
  })),
});
