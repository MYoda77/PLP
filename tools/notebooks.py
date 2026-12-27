"""Turns notebooks/src/*.py into two notebooks each: one with tasks, and one with the solution.

In the source, "# %%" begins a cell. "# %% [markdown]" begins a text, and "# %% check: Title" a check
that is folded in Colab. Lines between "#<" and "#>" are the solution. Lines after "#+ " are only for the learner.
"# %% finish: exercise-id" is the last cell. It sets _score, from 0 to 1000, and the code for the app follows by itself.
"# @howto" stands for the lines that explain how a notebook works.
A source that begins with "# gpu" asks Colab for a graphics card.
"""

import json
import re
from pathlib import Path

HOWTO = """# - Run a cell with **Shift + Enter**. Go from top to bottom, and leave none out.
# - Colab may warn that Google did not write this notebook. That is right: choose **Run anyway**.
# - Write code where it says `# your code`, and run the check below it.
# - Want to keep your work? Choose **File, Save a copy in Drive**."""

CODE = """
_sum = 7
for _letter in f"ID:{_score}":
    _sum = (_sum * 31 + ord(_letter)) % 46656
print(f"Well done! Your score is {_score / 10}%.")
print(f"Type this code in the lesson:  {_score}-{_sum:04x}")"""

HERE = Path(__file__).parent.parent / "notebooks"


def cells(source, solved):
    source = source.replace("# @howto", HOWTO)
    for number, part in enumerate(re.split(r"^# %%", source, flags=re.M)[1:]):
        head, _, body = part.partition("\n")
        head, body = head.strip(), body.strip("\n")
        cell = {"id": f"cell-{number}", "metadata": {}}
        if head == "[markdown]":
            text = re.sub(r"^# ?", "", body, flags=re.M)
            yield {**cell, "cell_type": "markdown", "source": text.splitlines(keepends=True)}
            continue
        if solved:
            body = re.sub(r"^ *#\+ .*\n", "", body + "\n", flags=re.M)
            body = re.sub(r"^ *#[<>]\n", "", body, flags=re.M)
        else:
            body = re.sub(r"^ *#<\n.*?^ *#>\n", "", body + "\n", flags=re.M | re.S)
            body = re.sub(r"^( *)#\+ ", r"\1", body, flags=re.M)
        if head.startswith("finish:"):
            body = "#@title Get your code for the app\n" + body.strip("\n") + CODE.replace("ID", head[7:].strip())
            cell["metadata"] = {"cellView": "form"}
        if head.startswith("check:"):
            body = f"#@title {head[6:].strip()}\n{body}"
            cell["metadata"] = {"cellView": "form"}
        yield {**cell, "cell_type": "code", "execution_count": None, "outputs": [], "source": body.strip("\n").splitlines(keepends=True)}


for path in sorted((HERE / "src").glob("*.py")):
    for solved, name in ((False, f"{path.stem}.ipynb"), (True, f"solutions/{path.stem}.ipynb")):
        book = {
            "nbformat": 4,
            "nbformat_minor": 5,
            "metadata": {
                **({"accelerator": "GPU"} if path.read_text().startswith("# gpu") else {}),
                "colab": {"provenance": []},
                "kernelspec": {"display_name": "Python 3", "name": "python3"},
                "language_info": {"name": "python"},
            },
            "cells": list(cells(path.read_text(), solved)),
        }
        target = HERE / name
        target.parent.mkdir(exist_ok=True)
        target.write_text(json.dumps(book, indent=1, ensure_ascii=False) + "\n")
        print(target.relative_to(HERE.parent))
