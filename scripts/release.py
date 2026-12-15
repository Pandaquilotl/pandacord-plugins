"""Builds external.json from plugins/*.js and *.wasm, one entry per plugin.

Each plugin's `// @description`, `// @version`, `// @author` and `// @platform` header lines
feed its entry, and `// @tags a, b` its tags. The index lists a SHA-256 for every file, which
Pandacord checks before it installs the plugin. Attach external.json and the plugin files to a
GitHub release, then Pandacord reads them from the latest release.

    python scripts/release.py
"""

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HEADER = re.compile(r"^//\s*@([\w-]+)\s*(.*)$")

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
    entry = {"name": path.stem, "description": header.get("description", "")}
    for key in ("version", "author", "platform", "warning"):
        if header.get(key):
            entry[key] = header[key]
    if header.get("tags"):
        entry["tags"] = [tag.strip() for tag in header["tags"].split(",") if tag.strip()]
    entry["format"] = path.suffix[1:]
    entry["sha256"] = hashlib.sha256(path.read_bytes()).hexdigest()
    index.append(entry)

(ROOT / "external.json").write_text(json.dumps(index, indent=2) + "\n", encoding="utf8", newline="\n")
print(f"{len(index)} plugin(s) listed in external.json")
