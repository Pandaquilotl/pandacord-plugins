# Pandacord plugins

Plugins for Pandacord, a launcher and runtime for Discord Phoenix. They are ports of Vencord and Equicord
plugins, so they are licensed GPL-3.0-or-later (see `LICENSE`). Each one is a rewrite for Pandacord's plugin API
that follows what the original does, not a copy of its code.

Pandacord adds this repository for you. To add it by hand: Settings, Plugin Catalog, **+ Repository**, then
`xBandaku/pandacord-plugins`.

| Plugin | Port of |
| --- | --- |
| unindent | Vencord Unindent |
| write-upper-case | Equicord WriteUpperCase |
| signature | Equicord Signature |
| talk-in-reverse | Equicord TalkInReverse |
| sed-enhanced | Equicord SedEnhanced |
| more-commands | Equicord MoreCommands |
| google-that | Equicord GoogleThat |
| normalize-message-links | Equicord NormalizeMessageLinks |
| client-side-block | Equicord ClientSideBlock |
| keyword-notify | Equicord KeywordNotify |
| friend-codes | Equicord FriendCodes |
| message-logger | Equicord MessageLoggerEnhanced |

Three plugins carry a warning in the catalog (message-logger, friend-codes, sed-enhanced) because they call
Discord's API in ways that were only tested against a mock of the plugin API.

Plugins that patch Discord's webpack modules or draw their own interface cannot be ported, since Phoenix has no
JavaScript to patch. `external.json` is built by `scripts/release.py` from the plugin headers.
