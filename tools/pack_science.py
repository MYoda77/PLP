"""Packs NumPy, pandas, Matplotlib, SciPy, scikit-learn, FastAPI, OpenCV and DuckDB for the page, as pyodide/packages/*.json.

These packages hold compiled code, so they must come from the Pyodide release that the page uses:
  https://github.com/pyodide/pyodide/releases  ->  pyodide-VERSION.tar.bz2
Run it only to update them:  python3 tools/pack_science.py path/to/pyodide-VERSION.tar.bz2 [group ...]
Every file is compared with the checksum in pyodide/pyodide-lock.json. Tests, sample data and fonts that nobody
needs here are left out. Each JSON file is {"zip": base64}, because the artifact host serves no zip files.
"""
import base64
import hashlib
import io
import json
import re
import subprocess
import sys
import tarfile
import tempfile
import zipfile
from pathlib import Path

HERE = Path(__file__).parent.parent / "pyodide"
GROUPS = {
    "numpy": ["numpy", "python-dateutil", "six"],    # Matplotlib needs dateutil too, also without pandas
    "pandas": ["pandas"],
    "charts": ["matplotlib", "contourpy", "cycler", "kiwisolver", "fonttools", "pillow", "pyparsing"],
    "learn": ["scipy", "scikit-learn", "joblib", "threadpoolctl"],
    "api": ["fastapi", "starlette", "pydantic", "pydantic-core", "annotated-types", "annotated-doc", "typing-inspection",
            "typing-extensions", "anyio", "sniffio", "idna", "httpx", "httpcore", "h11", "certifi"],
    "vision": ["opencv-python"],
    "duckdb": ["duckdb"],
    "soup": ["beautifulsoup4", "soupsieve", "typing-extensions"],
}
SEABORN = "seaborn==0.13.2"    # pure Python, so it comes from PyPI and goes with the charts
DROP = re.compile(
    r"/tests?/(?!__init__)|\.(pyi|pxd|pyx|h|hpp|c|cpp|a|tp|build|in|map|1)$|\.data/"
    r"|mpl-data/(sample_data|images|fonts/(afm|pdfcorefonts))|mpl-data/fonts/ttf/(?!DejaVuSans(-Bold)?\.ttf|LICENSE)"
    r"|matplotlib/backends/web_backend|sklearn/datasets/images|joblib/test/|numpy/(core|_core)/include"
    r"|^sklearn/_build_utils/|^pylab\.py|_test_.*\.so$|_test\w*\.cpython.*\.so$"
)


def pack(archives):
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for archive in archives:
            with zipfile.ZipFile(io.BytesIO(archive)) as source:
                for name in sorted(source.namelist()):
                    keep = "fontTools/misc/testTools" in name or not DROP.search(name)
                    if keep and not name.endswith("/") and not name.endswith(("/RECORD", "/WHEEL")):
                        z.writestr(zipfile.ZipInfo(name), source.read(name), zipfile.ZIP_DEFLATED, 9)
    return out.getvalue()


def main():
    groups = {name: GROUPS[name] for name in sys.argv[2:] or GROUPS}
    lock = json.loads((HERE / "pyodide-lock.json").read_text())["packages"]
    wanted = {lock[p]["file_name"]: (p, lock[p]["sha256"]) for ps in groups.values() for p in ps}
    found = {}
    with tarfile.open(sys.argv[1], "r|bz2") as release:
        for member in release:
            name = Path(member.name).name
            if name in wanted:
                data = release.extractfile(member).read()
                package, checksum = wanted[name]
                if hashlib.sha256(data).hexdigest() != checksum:
                    sys.exit(f"{name} does not match the checksum in pyodide-lock.json")
                found[package] = data
    if "charts" in groups:
        with tempfile.TemporaryDirectory() as folder:
            subprocess.run([sys.executable, "-m", "pip", "download", "-q", "--no-deps", SEABORN, "-d", folder], check=True)
            found["seaborn"] = next(Path(folder).iterdir()).read_bytes()
    for group, packages in groups.items():
        names = [*packages, "seaborn"] if group == "charts" else packages
        data = pack(found[p] for p in names)
        (HERE / "packages" / f"{group}.json").write_text(json.dumps({"zip": base64.b64encode(data).decode()}))
        print(group, round(len(data) / 1e6, 1), "MB")


main()
