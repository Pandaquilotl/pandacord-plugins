// @description Looks up an image from a message on Google Lens, TinEye, SauceNAO and others.
// @warning Experimental, not tested on live Discord yet.
// @version 0.1.0
// @author V, Nuckyz
// @original-authors V (343383572805058560), Nuckyz (235834946571337729)
// @platform desktop
// @tags chat, media, search
// @permissions messages, http
// @ts-check

/*
 * ReverseImageSearch for Pandacord, a port of ReverseImageSearch
 * https://github.com/Vendicated/Vencord/tree/main/src/plugins/reverseImageSearch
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
  "Google Lens": "https://lens.google.com/uploadbyurl?url=",
  Yandex: "https://yandex.com/images/search?rpt=imageview&url=",
  TinEye: "https://tineye.com/search?url=",
  SauceNAO: "https://saucenao.com/search.php?url=",
  Bing: "https://www.bing.com/images/search?view=detailv2&iss=sbi&q=imgurl:",
  ImgOps: "https://imgops.com/start?url=",
};

/** @param {Phoenix.MessageContext} context */
function images({ message }) {
  const files = (message?.attachments ?? []).filter(({ content_type: type }) => type?.startsWith("image/"));
  const embeds = (message?.embeds ?? []).map(({ image, thumbnail }) => image?.url ?? thumbnail?.url);
  return [...files.map(({ url }) => url), ...embeds].filter((url) => url !== undefined);
}

phoenix.ui.addMessageAction({
  label: "Search Image",
  visible: (context) => images(context).length > 0,
  children: Object.entries(ENGINES).map(([label, address]) => ({
    label,
    async onPress(context) {
      const found = images(context);
      const pick =
        found.length === 1
          ? 0
          : await phoenix.ui.choose({ title: "Search for which image?", options: found.map((_, at) => `Image ${at + 1}`) });
      if (pick >= 0) phoenix.ui.openUrl?.(address + encodeURIComponent(found[pick]));
    },
  })),
});
