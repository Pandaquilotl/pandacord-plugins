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
| base-decoder | Equicord BaseDecoder |
| block-keywords | Equicord BlockKeywords |
| call-timer | Vencord CallTimer |
| clear-urls | Vencord ClearURLs |
| content-warning | Equicord ContentWarning |
| copy-user-mention | Equicord CopyUserMention |
| copy-user-urls | Vencord CopyUserURLs |
| custom-commands | Vencord CustomCommands |
| declutter | Equicord Declutter |
| disable-call-idle | Vencord DisableCallIdle |
| friendship-ranks | Equicord FriendshipRanks |
| github-repos | Equicord GitHubRepos |
| hide-messages | Equicord HideMessages |
| ingtoninator | Equicord Ingtoninator |
| message-click-actions | Vencord MessageClickActions |
| message-colors | Equicord MessageColors |
| message-latency | Vencord MessageLatency |
| message-link-embeds | Vencord MessageLinkEmbeds |
| message-notifier | Equicord MessageNotifier |
| mutual-group-dms | Vencord MutualGroupDMs |
| no-pending-count | Vencord NoPendingCount |
| no-reply-mention | Vencord NoReplyMention |
| polish-wording | Equicord PolishWording |
| preview-message | Vencord PreviewMessage |
| relationship-notifier | Vencord RelationshipNotifier |
| repeat-messages | Equicord RepeatMessages |
| scheduled-messages | Equicord ScheduledMessages |
| send-timestamps | Vencord SendTimestamps |
| silence-users | Equicord SilenceUsers |
| silent-message-toggle | Vencord SilentMessageToggle |
| silent-typing | Vencord SilentTyping |
| text-replace | Vencord TextReplace |
| tone-indicators | Equicord ToneIndicators |
| translate | Vencord Translate |
| unit-converter | Equicord UnitConverter |
| view-raw | Vencord ViewRaw |

Plugins marked experimental in the catalog change what Discord sends or receives, and were only tested against
a mock of the plugin API.

Plugins that patch Discord's webpack modules or draw their own interface cannot be ported, since Phoenix has no
JavaScript to patch. `external.json` is built by `scripts/release.py` from the plugin headers.
