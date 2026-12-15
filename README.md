# Pandacord plugins

Plugins for Pandacord, a launcher and runtime for Discord Phoenix.
They are ports of Vencord and Equicord plugins, so they are licensed GPL-3.0-or-later (see `LICENSE`).

Add this repository in Pandacord: Settings, Plugin Catalog, **+ Repository**, then enter `xBandaku/pandacord-plugins`.

`external.json` is the index. Each release attaches it and the plugin files; `scripts/release.py` builds the index
(with SHA-256 checksums) from `plugins/`.

| Plugin | Port of |
| --- | --- |
| silent-typing | Vencord SilentTyping |
