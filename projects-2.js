// The other projects of the Advanced beginner level.
project({
  level: 2, id: "weather", title: "Weather app", short: "Advice, not just numbers", badge: "Forecaster", needs: ["apis"],
  text: ["Plenty of apps show a temperature. Yours says what to wear. It asks the practice weather service, digs the numbers out of the answer, and turns them into advice."],
  steps: ["`get_weather(city)` returns the data for a city, or `None` when the status is not 200.", "`advice(weather)` returns `umbrella` when the sky is `rain`. Otherwise `warm coat` below 5 degrees, `t-shirt` from 25, and `jumper` in between.", "`trend(weather)` compares the last number in `next` with the temperature now, and returns `warmer`, `colder` or `the same`."],
  extra: "Keep going: open-meteo.com offers real forecasts without a key. On your own computer, read its documentation, change `get_weather`, and leave the rest as it is.",
  ex: {
    files: { "practice_web.py": PRACTICE_WEB },
    task: "Finish the three functions. The service knows Paris, Cairo and Oslo.",
    starter: `import practice_web as requests

URL = "https://weather.example/today"


def get_weather(city):
    pass


def advice(weather):
    pass


def trend(weather):
    pass


if __name__ == "__main__":
    city = input("City: ")
    weather = get_weather(city)
    if weather is None:
        print("I do not know that city")
    else:
        print(weather["now"]["temp"], "degrees,", weather["now"]["sky"])
        print("Wear or take:", advice(weather))
        print("The next days get", trend(weather))
`,
    solution: `import practice_web as requests

URL = "https://weather.example/today"


def get_weather(city):
    answer = requests.get(URL, params={"city": city})
    if answer.status_code != 200:
        return None
    return answer.json()


def advice(weather):
    if weather["now"]["sky"] == "rain":
        return "umbrella"
    if weather["now"]["temp"] < 5:
        return "warm coat"
    if weather["now"]["temp"] >= 25:
        return "t-shirt"
    return "jumper"


def trend(weather):
    change = weather["next"][-1] - weather["now"]["temp"]
    if change > 0:
        return "warmer"
    if change < 0:
        return "colder"
    return "the same"


if __name__ == "__main__":
    city = input("City: ")
    weather = get_weather(city)
    if weather is None:
        print("I do not know that city")
    else:
        print(weather["now"]["temp"], "degrees,", weather["now"]["sky"])
        print("Wear or take:", advice(weather))
        print("The next days get", trend(weather))`,
    hint: "The answer looks like this: `{\"city\": \"Paris\", \"now\": {\"temp\": 14, \"sky\": \"rain\"}, \"next\": [12, 15, 19]}`. The last number is `weather[\"next\"][-1]`.",
    checks: [
      ["Gets the data", `r = run(main=False)
got = r.call("get_weather", "Cairo").value
assert isinstance(got, dict) and got["now"]["temp"] == 31, f"For Cairo I got {got!r}."
assert r.call("get_weather", "Atlantis").value is None, "An unknown city should give None."`],
      ["Gives the right advice", `r = run(main=False)
for t, s, want in ((14, "rain", "umbrella"), (30, "rain", "umbrella"), (4, "clear", "warm coat"), (5, "clear", "jumper"), (24, "clear", "jumper"), (25, "clear", "t-shirt")):
    got = r.call("advice", {"now": {"temp": t, "sky": s}, "next": [0]}).value
    assert got == want, f"At {t} degrees with {s}, I got {got!r}. It should be {want}."`],
      ["Sees the trend", `r = run(main=False)
for n, want in (([1, 12], "warmer"), ([20, 9], "colder"), ([0, 10], "the same")):
    got = r.call("trend", {"now": {"temp": 10, "sky": "x"}, "next": n}).value
    assert got == want, f"From 10 now to {n[-1]} at the end, I got {got!r}. It should be {want}."`]
    ] }
});

project({
  level: 2, id: "calculator2", title: "Calculator with memory", short: "Your first project, rebuilt as a class", badge: "Engineer", needs: ["classes", "exceptions"],
  text: ["Remember your first calculator? This one keeps a running value, a memory and a history. All three belong together, so it is a class. A table of functions replaces the long `if`."],
  steps: ["A new calculator has `value` 0, `memory` 0 and an empty list `history`.", "`do(op, number)` changes `value`. It knows `+`, `-`, `*`, `/` and `**`. It returns the new value.", "Every step adds a line such as `0 + 5 = 5` to `history`.", "An unknown sign raises a `ValueError`. Dividing by zero raises a `ZeroDivisionError`. In both cases, nothing changes.", "`store()` copies the value to memory, `recall()` copies it back, and `undo()` goes back one step."],
  extra: "Keep going: add `sqrt`, which needs no second number. What does that do to your design?",
  ex: {
    task: "Finish the class. `OPERATIONS` maps each sign to a function.",
    starter: `OPERATIONS = {
    "+": lambda a, b: a + b,
    "-": lambda a, b: a - b,
}


class Calculator:
    def __init__(self):
        self.value = 0

    def do(self, op, number):
        pass

    # add store, recall and undo


if __name__ == "__main__":
    calc = Calculator()
    calc.do("+", 5)
    calc.do("**", 2)
    calc.store()
    calc.do("/", 10)
    print(calc.value)
    calc.undo()
    print(calc.value)
    print(calc.history)
`,
    solution: `OPERATIONS = {
    "+": lambda a, b: a + b,
    "-": lambda a, b: a - b,
    "*": lambda a, b: a * b,
    "/": lambda a, b: a / b,
    "**": lambda a, b: a ** b,
}


class Calculator:
    def __init__(self):
        self.value = 0
        self.memory = 0
        self.history = []
        self._before = []

    def do(self, op, number):
        if op not in OPERATIONS:
            raise ValueError(f"unknown operation {op}")
        result = OPERATIONS[op](self.value, number)
        self.history.append(f"{self.value} {op} {number} = {result}")
        self._before.append(self.value)
        self.value = result
        return result

    def store(self):
        self.memory = self.value

    def recall(self):
        self.value = self.memory

    def undo(self):
        if self._before:
            self.value = self._before.pop()
            self.history.pop()


if __name__ == "__main__":
    calc = Calculator()
    calc.do("+", 5)
    calc.do("**", 2)
    calc.store()
    calc.do("/", 10)
    print(calc.value)
    calc.undo()
    print(calc.value)
    print(calc.history)`,
    hint: "Work out the result first, and change `self` only afterwards. Then an error leaves everything as it was. For `undo`, keep a list of the earlier values.",
    checks: [
      ["Calculates, and keeps the running value", `c = run(main=False).call("Calculator").value
assert c.do("+", 5) == 5, "0 + 5 should return 5."
c.do("*", 6); c.do("-", 10); c.do("/", 4); c.do("**", 2)
assert c.value == 25, f"5, * 6, - 10, / 4, ** 2 should end at 25. I got {c.value}."`],
      ["Writes a history", `c = run(main=False).call("Calculator").value
c.do("+", 5); c.do("*", 2)
assert c.history == ["0 + 5 = 5", "5 * 2 = 10"], f"history is {c.history}."`],
      ["An error changes nothing", `c = run(main=False).call("Calculator").value
c.do("+", 5)
for op, n, err in (("?", 1, ValueError), ("/", 0, ZeroDivisionError)):
    try: c.do(op, n)
    except err: pass
    else: raise AssertionError(f"do({op!r}, {n}) should raise a {err.__name__}.")
assert c.value == 5 and len(c.history) == 1, f"After two refused steps, value is {c.value} and history is {c.history}."`],
      ["Stores, recalls and undoes", `c = run(main=False).call("Calculator").value
c.do("+", 7); c.store(); c.do("*", 3)
c.undo()
assert c.value == 7 and len(c.history) == 1, f"After undo, value is {c.value} and history is {c.history}."
c.do("-", 7); c.recall()
assert c.value == 7, f"recall should bring back 7. I got {c.value}."`]
    ] }
});

project({
  level: 2, id: "diary", title: "Personal diary", short: "Write, search and look back", badge: "Chronicler", needs: ["formats", "classes"],
  text: ["A diary with a memory. Entries live in a JSON file, with one or more for each day, and you can search them all."],
  steps: ["`write(day, text)` adds an entry to that day. A day can have several. Refuse empty text with a `ValueError`.", "`read(day)` returns the list of entries for a day, or an empty list.", "`search(word)` returns pairs `(day, text)` for every entry that contains the word, oldest day first. Ignore capitals.", "The diary saves itself after every `write`, and loads what is there when it is created."],
  extra: "Keep going: add `streak()`, which counts how many days in a row you have written. Then use your diary.",
  ex: {
    task: "Finish the class.",
    starter: `import json


class Diary:
    def __init__(self, filename):
        self.filename = filename
        self.days = {}    # such as {"2026-01-31": ["Rain all day."]}

    def write(self, day, text):
        pass

    def read(self, day):
        pass

    def search(self, word):
        pass


if __name__ == "__main__":
    diary = Diary("diary.json")
    diary.write("2026-01-31", "Rain all day.")
    diary.write("2026-02-01", "Sun! No more rain.")
    print(diary.search("rain"))
    print(Diary("diary.json").read("2026-01-31"))
`,
    solution: `import json


class Diary:
    def __init__(self, filename):
        self.filename = filename
        try:
            with open(filename) as file:
                self.days = json.load(file)
        except FileNotFoundError:
            self.days = {}

    def write(self, day, text):
        if not text.strip():
            raise ValueError("there is nothing to write")
        self.days.setdefault(day, []).append(text)
        with open(self.filename, "w") as file:
            json.dump(self.days, file, indent=2)

    def read(self, day):
        return self.days.get(day, [])

    def search(self, word):
        found = []
        for day in sorted(self.days):
            for text in self.days[day]:
                if word.lower() in text.lower():
                    found.append((day, text))
        return found


if __name__ == "__main__":
    diary = Diary("diary.json")
    diary.write("2026-01-31", "Rain all day.")
    diary.write("2026-02-01", "Sun! No more rain.")
    print(diary.search("rain"))
    print(Diary("diary.json").read("2026-01-31"))`,
    hint: "Days written as `2026-01-31` sort correctly as plain text, so `sorted(self.days)` puts the oldest first. `setdefault(day, [])` gives you the list for a day.",
    checks: [
      ["Writes and reads", `import os
d = run(main=False).call("Diary", os.path.join(folder, "a.json")).value
d.write("2026-01-01", "one"); d.write("2026-01-01", "two")
assert d.read("2026-01-01") == ["one", "two"], f"I got {d.read('2026-01-01')!r}."
assert d.read("1999-01-01") == [], "A day without entries should give an empty list."`],
      ["Searches, oldest first, ignoring capitals", `import os
d = run(main=False).call("Diary", os.path.join(folder, "a.json")).value
d.write("2026-03-01", "More RAIN"); d.write("2026-01-01", "rain again"); d.write("2026-02-01", "sun")
got = [tuple(x) for x in d.search("Rain") or []]
assert got == [("2026-01-01", "rain again"), ("2026-03-01", "More RAIN")], f"I got {got}."`],
      ["Remembers after a restart", `import os
r = run(main=False); f = os.path.join(folder, "a.json")
r.call("Diary", f).value.write("2026-01-01", "still here")
assert r.call("Diary", f).value.read("2026-01-01") == ["still here"], "A second diary with the same file did not find the entry."`],
      ["Refuses empty text", `import os
d = run(main=False).call("Diary", os.path.join(folder, "a.json")).value
try: d.write("2026-01-01", "   ")
except ValueError: pass
else: raise AssertionError("Writing only spaces should raise a ValueError.")`]
    ] }
});

project({
  level: 2, id: "aggregator", title: "News aggregator", short: "Many sources, one front page", badge: "Editor in chief", needs: ["nested", "formats"],
  text: ["News arrives from everywhere, and every source has its own format: one sends JSON, another CSV. An aggregator turns them all into one shape, removes duplicates and sorts the result.", "That is a pattern you will use for years. Convert at the border, and keep one shape inside."],
  steps: ["`from_json(text)` and `from_csv(text)` each return a list of dictionaries with exactly `title`, `day` and `source`.", "`merge(lists)` puts all of them in one list, newest first.", "Two articles with the same title are the same story, whatever the capitals. Keep the one that came first in the input."],
  extra: "Keep going: many news sites offer RSS feeds, which are XML. On your own computer, add a `from_rss` with `xml.etree.ElementTree`. Nothing else has to change.",
  ex: {
    files: { "morning.json": `[
  {"headline": "Owls return to town", "date": "2026-03-02", "author": "Kim"},
  {"headline": "Bridge closed", "date": "2026-03-01", "author": "Lee"}
]
`, "evening.csv": "title,published\nBRIDGE CLOSED,2026-03-01\nBakery wins prize,2026-03-03\n" },
    task: "Finish the three functions. Look inside both files first. They name things differently.",
    starter: `import csv
import io
import json
from pathlib import Path


def from_json(text):
    pass


def from_csv(text):
    rows = csv.DictReader(io.StringIO(text))    # reads CSV from text, not from a file
    pass


def merge(lists):
    pass


if __name__ == "__main__":
    morning = from_json(Path("morning.json").read_text())
    evening = from_csv(Path("evening.csv").read_text())
    for story in merge([morning, evening]):
        print(story["day"], story["title"], f"({story['source']})")
`,
    solution: `import csv
import io
import json
from pathlib import Path


def from_json(text):
    return [{"title": a["headline"], "day": a["date"], "source": "morning"} for a in json.loads(text)]


def from_csv(text):
    rows = csv.DictReader(io.StringIO(text))    # reads CSV from text, not from a file
    return [{"title": r["title"], "day": r["published"], "source": "evening"} for r in rows]


def merge(lists):
    seen = set()
    stories = []
    for articles in lists:
        for article in articles:
            key = article["title"].lower()
            if key not in seen:
                seen.add(key)
                stories.append(article)
    return sorted(stories, key=lambda s: s["day"], reverse=True)


if __name__ == "__main__":
    morning = from_json(Path("morning.json").read_text())
    evening = from_csv(Path("evening.csv").read_text())
    for story in merge([morning, evening]):
        print(story["day"], story["title"], f"({story['source']})")`,
    hint: "The `source` is `morning` for the JSON and `evening` for the CSV. A set of lower-case titles is a quick way to remember what you have seen.",
    checks: [
      ["Reads the JSON", `got = run(main=False).call("from_json", '[{"headline": "A", "date": "2026-01-01", "author": "x"}]').value
assert got == [{"title": "A", "day": "2026-01-01", "source": "morning"}], f"I got {got!r}."`],
      ["Reads the CSV", `got = run(main=False).call("from_csv", "title,published\\nB,2026-01-02\\n").value
assert got == [{"title": "B", "day": "2026-01-02", "source": "evening"}], f"I got {got!r}."`],
      ["Merges, newest first", `a = [{"title": "Old", "day": "2026-01-01", "source": "m"}]; b = [{"title": "New", "day": "2026-02-01", "source": "e"}]
got = run(main=False).call("merge", [a, b]).value
assert got == b + a, f"I got {got!r}."`],
      ["Drops duplicates", `a = [{"title": "Same", "day": "2026-01-01", "source": "m"}]; b = [{"title": "SAME", "day": "2026-01-01", "source": "e"}]
got = run(main=False).call("merge", [a, b]).value
assert got == a, f"Same and SAME are one story, and the first should stay. I got {got!r}."`]
    ] }
});

project({
  level: 2, id: "watermark", title: "Image watermark", short: "What a picture is made of", badge: "Photographer", needs: ["nested", "functions"],
  text: ["To a computer, a grey picture is a list of rows, and each row a list of numbers: 0 is black, 255 is white. Once you see that, editing images is just loops.", "A watermark mixes a second, small picture into the first. With a strength of 0.5, each pixel becomes half of the one and half of the other. Libraries such as Pillow do the same with real photos."],
  steps: ["`invert(picture)` returns the negative: every value becomes 255 minus itself.", "`stamp(picture, mark, top, left, strength)` returns a copy with the mark mixed in at that place.", "The new pixel is `old * (1 - strength) + mark * strength`, rounded.", "Parts of the mark that fall outside the picture are ignored.", "Neither function may change the picture it was given."],
  extra: "Keep going: on your own computer, `pip install pillow`, open one of your photos, and look up `Image.blend` and `ImageDraw.text`.",
  ex: {
    task: "Finish both functions. `show` draws a picture with characters, so you can see what you do.",
    starter: `def show(picture):
    shades = "@#*+-. "
    for row in picture:
        print("".join(shades[value * 6 // 255] * 2 for value in row))


def invert(picture):
    pass


def stamp(picture, mark, top, left, strength):
    pass


if __name__ == "__main__":
    sky = [[255 - row * 20 for column in range(12)] for row in range(8)]
    cross = [[0, 255, 0],
             [0, 0, 0],
             [0, 255, 0]]
    show(sky)
    print()
    show(stamp(sky, cross, 4, 8, 0.6))
`,
    solution: `def show(picture):
    shades = "@#*+-. "
    for row in picture:
        print("".join(shades[value * 6 // 255] * 2 for value in row))


def invert(picture):
    return [[255 - value for value in row] for row in picture]


def stamp(picture, mark, top, left, strength):
    result = [row.copy() for row in picture]
    for y, row in enumerate(mark):
        for x, value in enumerate(row):
            if 0 <= top + y < len(result) and 0 <= left + x < len(result[0]):
                old = result[top + y][left + x]
                result[top + y][left + x] = round(old * (1 - strength) + value * strength)
    return result


if __name__ == "__main__":
    sky = [[255 - row * 20 for column in range(12)] for row in range(8)]
    cross = [[0, 255, 0],
             [0, 0, 0],
             [0, 255, 0]]
    show(sky)
    print()
    show(stamp(sky, cross, 4, 8, 0.6))`,
    hint: "`picture.copy()` is not enough, because the rows would still be shared. Copy each row: `[row.copy() for row in picture]`.",
    checks: [
      ["Inverts", `got = run(main=False).call("invert", [[0, 255], [100, 5]]).value
assert got == [[255, 0], [155, 250]], f"I got {got!r}."`],
      ["Mixes the mark in at the right place", `got = run(main=False).call("stamp", [[100, 100, 100], [100, 100, 100]], [[200]], 1, 2, 0.5).value
assert got == [[100, 100, 100], [100, 100, 150]], f"I got {got!r}."`],
      ["Ignores what falls outside", `got = run(main=False).call("stamp", [[0, 0], [0, 0]], [[10, 10], [10, 10]], 1, 1, 1).value
assert got == [[0, 0], [0, 10]], f"I got {got!r}."
got = run(main=False).call("stamp", [[0, 0], [0, 0]], [[10, 10], [10, 10]], -1, -1, 1).value
assert got == [[10, 0], [0, 0]], f"With a mark that starts at -1, -1, I got {got!r}."`],
      ["Leaves the original alone", `p = [[1, 2], [3, 4]]; r = run(main=False)
r.call("stamp", p, [[9]], 0, 0, 1); r.call("invert", p)
assert p == [[1, 2], [3, 4]], f"The original became {p}."`]
    ] }
});

project({
  level: 2, id: "installer", title: "Project starter", short: "Set up new projects in one go", badge: "Foundation layer", needs: ["automation", "exceptions"],
  text: ["Every new project begins with the same chores: a folder, a few files, a virtual environment, packages. Write a script that does them for you, and you will use it for years.", "Installing needs a terminal, which this page does not have. So your script creates the files, and writes the install commands into a setup file, ready to run."],
  steps: ["`parse(text)` reads a requirements file. It returns a dictionary from package to version, such as `{\"flask\": \"3.0.2\", \"rich\": None}`.", "Ignore empty lines and everything after a `#`. Package names are lower case.", "`commands(packages)` returns three lines: create the environment, activate it, and install, as in `pip install flask==3.0.2 rich`. With no packages, leave the third line out.", "`create(name, packages)` makes a folder with `main.py`, `.gitignore` (which holds `.venv/`), `requirements.txt` and `setup.sh`.", "If the folder exists, raise a `FileExistsError`."],
  extra: "Keep going: on your own computer, run the commands from Python with `subprocess.run([...], check=True)`. Read its documentation first, and never build the command from text that someone else typed.",
  ex: {
    files: { "wanted.txt": "# for the web\nFlask==3.0.2\n\nrich   # nice output\n" },
    task: "Finish the three functions.",
    starter: `from pathlib import Path


def parse(text):
    pass


def commands(packages):
    return ["python3 -m venv .venv", "source .venv/bin/activate"]


def create(name, packages):
    pass


if __name__ == "__main__":
    packages = parse(Path("wanted.txt").read_text())
    print(packages)
    create("my-app", packages)
    for path in sorted(Path("my-app").iterdir()):
        print("---", path)
        print(path.read_text())
`,
    solution: String.raw`from pathlib import Path


def parse(text):
    packages = {}
    for line in text.splitlines():
        line = line.split("#")[0].strip()
        if not line:
            continue
        name, _, version = line.partition("==")
        packages[name.strip().lower()] = version.strip() or None
    return packages


def wanted(packages):
    return [f"{name}=={version}" if version else name for name, version in packages.items()]


def commands(packages):
    lines = ["python3 -m venv .venv", "source .venv/bin/activate"]
    if packages:
        lines.append("pip install " + " ".join(wanted(packages)))
    return lines


def create(name, packages):
    folder = Path(name)
    folder.mkdir()
    (folder / "main.py").write_text('print("It works")\n')
    (folder / ".gitignore").write_text(".venv/\n")
    (folder / "requirements.txt").write_text("\n".join(wanted(packages)) + "\n")
    (folder / "setup.sh").write_text("\n".join(commands(packages)) + "\n")


if __name__ == "__main__":
    packages = parse(Path("wanted.txt").read_text())
    print(packages)
    create("my-app", packages)
    for path in sorted(Path("my-app").iterdir()):
        print("---", path)
        print(path.read_text())`,
    hint: "`line.split(\"#\")[0]` drops a comment. `\"flask==3.0.2\".partition(\"==\")` gives three parts: before, the sign, and after. `Path.mkdir()` raises `FileExistsError` by itself.",
    checks: [
      ["Reads a requirements file", `got = run(main=False).call("parse", "# hi\\nFlask==3.0.2\\n\\nrich  # nice\\n").value
assert got == {"flask": "3.0.2", "rich": None}, f"I got {got!r}."`],
      ["Builds the commands", `r = run(main=False)
got = r.call("commands", {"flask": "3.0.2", "rich": None}).value
assert got and got[-1] == "pip install flask==3.0.2 rich", f"The last line is {got[-1] if got else got!r}."
assert len(r.call("commands", {}).value) == 2, "With no packages, there is nothing to install, so only two lines."`],
      ["Creates the project", `run(main=False).call("create", "shop", {"rich": None})
for f in ("main.py", ".gitignore", "requirements.txt", "setup.sh"): read("shop/" + f)
assert ".venv/" in read("shop/.gitignore"), ".gitignore should hold .venv/"
assert read("shop/requirements.txt").split() == ["rich"], f"requirements.txt holds {read('shop/requirements.txt')!r}."
assert "pip install rich" in read("shop/setup.sh"), "setup.sh should hold the commands."`],
      ["Does not touch a folder that exists", `import os
os.mkdir(os.path.join(folder, "old")); f = run(main=False).vars["create"]
here = os.getcwd(); os.chdir(folder)
try: f("old", {})
except FileExistsError: pass
else: raise AssertionError("Creating a project in an existing folder should raise a FileExistsError.")
finally: os.chdir(here)`]
    ] }
});
