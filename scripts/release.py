"""Builds external.json from plugins/*.js and *.wasm, one entry per plugin.

Each plugin's `// @description`, `// @version`, `// @author` and `// @platform` header lines
feed its entry, and `// @tags a, b` its tags. A .wasm plugin carries the same details inside, in a section
named `sunbird:manifest`, except its tags, which are in `WASM_TAGS`. `// @original-authors A (id), B` credits who wrote
the plugin a port follows, with their Discord user ids where known. The index lists a SHA-256 for every file, which
Pandacord checks before it installs the plugin. Attach external.json and the plugin files to a
GitHub release, then Pandacord reads them from the latest release.

`// @permissions` names are separated by spaces. Pandacord does not start a plugin with a name it
does not know, commas included, so a line like that stops the script.

    python scripts/release.py
"""

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CREDIT = re.compile(r"^(.+?)(?: \((\d{17,20})\))?$")
HEADER = re.compile(r"^//\s*@([\w-]+)\s*(.*)$")
PERMISSIONS = {
    "gateway", "rewrite", "gateway-send", "discord", "discord-read", "discord-write", "http",
    "messages", "hooks", "native",
}

WASM_TAGS = {
    "always-expand-roles": "interface, roles",
    "always-super": "reactions",
    "bigger-stream-preview": "voice, media",
    "blur-nsfw": "media, privacy",
    "collapse-channels": "appearance, shortcuts",
    "ctrl-enter-send": "chat",
    "double-click-voice-channel": "voice",
    "emoji-spam": "reactions, fun",
    "favorite-anything": "gifs, media",
    "fix-embeds": "links, media",
    "game-activity-toggle": "games, privacy",
    "gif-names": "gifs, chat",
    "gif-paste": "gifs, chat",
    "gif-shuffle": "gifs, fun",
    "hide-composer-buttons": "interface",
    "message-tags": "chat, commands",
    "more-quick-reactions": "reactions",
    "no-accidental-calls": "voice, interface",
    "no-animations": "appearance",
    "no-f1": "shortcuts",
    "no-profile-themes": "appearance",
    "no-telemetry": "privacy",
    "notification-volume": "notifications",
    "questify": "notifications",
    "quick-delete": "chat",
    "quick-mention": "chat",
    "read-all": "servers, notifications",
    "send-and-forget": "chat",
    "session-notifier": "notifications, privacy",
    "spoiler-mode": "media, privacy",
    "stream-codec-selector": "voice, media",
    "taptap": "chat, shortcuts",
    "valid-user": "chat",
    "voice-indicator": "voice, friends",
}


def number(data, at):
    """The LEB128 number at `at`, and where it ends."""
    value = shift = 0
    while True:
        byte = data[at]
        value |= (byte & 0x7F) << shift
        at, shift = at + 1, shift + 7
        if byte < 0x80:
            return value, at


def manifest(data):
    """The `sunbird:manifest` section of a wasm file, or of a module inside it."""
    at = 8
    while at < len(data):
        kind = data[at]
        size, at = number(data, at + 1)
        body, at = data[at:at + size], at + size
        if kind == 0:
            length, start = number(body, 0)
            if body[start:start + length] == b"sunbird:manifest":
                return json.loads(body[start + length:])
        elif body[:4] == b"\0asm" and (found := manifest(body)):
            return found
    return None


index = []
for path in sorted((ROOT / "plugins").iterdir()):
    if path.suffix not in (".js", ".wasm"):
        continue
    header = {}
    if path.suffix == ".js":
        for line in path.read_text(encoding="utf8").splitlines():
            found = HEADER.match(line)
            if found:
                header.setdefault(found[1], found[2].strip())
        unknown = [name for name in header.get("permissions", "").split() if name not in PERMISSIONS]
        if unknown:
            raise SystemExit(f"{path.name}: unknown @permissions {' '.join(unknown)} (separate names with spaces)")
    else:
        header = manifest(path.read_bytes())
        if header is None or path.stem not in WASM_TAGS:
            raise SystemExit(f"{path.name}: needs a sunbird:manifest section and an entry in WASM_TAGS")
        if path.with_suffix(".js").exists():
            raise SystemExit(f"{path.name}: there is a .js plugin of the same name")
        header["tags"] = WASM_TAGS[path.stem]
    entry = {"name": path.stem, "description": header.get("description", "")}
    for key in ("version", "author", "platform", "warning"):
        if header.get(key):
            entry[key] = header[key]
    if header.get("original-authors"):
        found = [CREDIT.match(part.strip()) for part in header["original-authors"].split(",")]
        entry["original_authors"] = [{"name": m[1], **({"id": m[2]} if m[2] else {})} for m in found if m]
    if header.get("tags"):
        entry["tags"] = [tag.strip() for tag in header["tags"].split(",") if tag.strip()]
    entry["format"] = path.suffix[1:]
    entry["sha256"] = hashlib.sha256(path.read_bytes()).hexdigest()
    index.append(entry)

(ROOT / "external.json").write_text(json.dumps(index, indent=2) + "\n", encoding="utf8", newline="\n")
print(f"{len(index)} plugin(s) listed in external.json")
