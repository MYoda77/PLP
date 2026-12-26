"""Downloads the packages that learners can import in the page, and writes them to pyodide/packages/ as JSON.

Run it only to update a version:  python3 tools/pack.py
Each JSON file is a list of {"path", "text"}, like pyodide/stdlib.json. All the packages are pure Python.
"""
import json
import subprocess
import sys
import tarfile
import tempfile
import zipfile
from pathlib import Path

GROUPS = {
    "shared": ["click==8.5.1", "packaging==26.4"],
    "flask": ["flask==3.1.3", "werkzeug==3.1.9", "jinja2==3.1.6", "blinker==1.9.0", "itsdangerous==2.2.0", "markupsafe==3.0.4"],
    "pytest": ["pytest==9.2.0", "pluggy==1.7.0", "iniconfig==2.3.1", "pygments==2.21.1"],
    "style": ["pyflakes==4.1.0", "pycodestyle==2.15.0", "black==26.12.0", "mypy_extensions==1.2.0", "pathspec==1.1.1",
              "platformdirs==4.16.0", "pytokens==0.4.1"],
}
SOURCE_ONLY = {"markupsafe"}    # its wheels hold compiled code, but the source has a pure Python fallback
PYGMENTS = {"__init__", "cmdline", "console", "filter", "formatter", "formatters/__init__", "formatters/_mapping",
            "formatters/terminal", "lexer", "lexers/__init__", "lexers/_mapping", "lexers/diff", "lexers/python",
            "filters/__init__", "modeline", "plugin", "regexopt", "style", "styles/__init__", "styles/_mapping",
            "styles/default", "token", "unistring", "util"}    # pytest imports these; the other 5 MB stay out


def wanted(path):
    if ".dist-info/" in path:
        return path.endswith("/METADATA") or "licen" in path.lower() or "AUTHORS" in path
    if path.startswith("pygments/"):
        return path.removeprefix("pygments/").removesuffix(".py") in PYGMENTS
    return path.endswith((".py", "Grammar.txt")) and "/tests/" not in path


def files(archive):
    if archive.suffix == ".whl":
        with zipfile.ZipFile(archive) as z:
            return {n: z.read(n).decode() for n in z.namelist() if wanted(n)}
    found = {}
    with tarfile.open(archive) as t:
        for m in t.getmembers():
            path = m.name.partition("/")[2]
            if path.startswith("src/") and path.endswith(".py"):
                found[path.removeprefix("src/")] = t.extractfile(m).read().decode()
            elif path == "LICENSE.txt":
                found[archive.name.removesuffix(".tar.gz") + ".dist-info/LICENSE.txt"] = t.extractfile(m).read().decode()
    return found


def main():
    out = Path(__file__).parent.parent / "pyodide" / "packages"
    out.mkdir(exist_ok=True)
    for group, packages in GROUPS.items():
        everything = {}
        for package in packages:
            with tempfile.TemporaryDirectory() as folder:
                kind = "--no-binary" if package.partition("==")[0] in SOURCE_ONLY else "--only-binary"
                extra = [] if kind == "--no-binary" else ["--platform", "any", "--python-version", "3.14", "--implementation", "py", "--abi", "none"]
                subprocess.run([sys.executable, "-m", "pip", "download", "-q", "--no-deps", kind, ":all:", *extra, package, "-d", folder], check=True)
                everything |= files(next(Path(folder).iterdir()))
        listing = [{"path": path, "text": text} for path, text in sorted(everything.items())]
        (out / f"{group}.json").write_text(json.dumps(listing, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(group, len(listing), "files")


main()
