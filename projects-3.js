// The other projects of the Intermediate level.
project({
  level: 3, id: "chatbot", title: "Cafe chatbot", short: "Answer guests with rules and patterns", badge: "Small talker", needs: ["regex"],
  text: ["Long before today's AI, chatbots ran on patterns, and many helpdesks still do. Yours works for a cafe. It knows the opening hours, the menu and how to book a table. When it does not understand something, it says so. That honesty matters more than cleverness."],
  steps: ["`reply(text)` returns an answer. Capitals do not matter.", "A question with `open` or `hours` in it gets an answer with `8:00 to 18:00`.", "`How much is a latte?`, or anything else with a drink from `MENU` in it, gets the price, such as `A latte is 4.20 euro.` Only whole words count: `steak` is not a `tea`.", "A booking needs a number of people and a time, as in `a table for 4 at 12:30`. Answer `Booked: 4 people at 12:30.` and add `(4, \"12:30\")` to `bookings`. When the time is not between 8:00 and 17:59, answer `Sorry, we are closed at 19:00.` and book nothing.", "Anything else gets an answer that starts with `Sorry, I did not get that`."],
  extra: "Keep going: let it remember the last question, so that `and a mocha?` works. Then compare it with Ask Claude, and think about which one you would trust with bookings.",
  ex: {
    task: "Write `reply`. Test it by chatting: press Run and type.",
    starter: R`import re

MENU = {"latte": 4.2, "mocha": 4.5, "tea": 2.8}
bookings = []


def reply(text):
    pass


if __name__ == "__main__":
    print("Hello! Ask me something, or type bye.")
    while (text := input("> ")) != "bye":
        print(reply(text))
    print("See you soon!")
`,
    solution: R`import re

MENU = {"latte": 4.2, "mocha": 4.5, "tea": 2.8}
bookings = []

BOOKING = re.compile(r"\btable for (\d+)\b.*?\bat (\d{1,2}):(\d{2})\b")
DRINK = re.compile(rf"\b({'|'.join(MENU)})s?\b")


def reply(text):
    text = text.lower()
    if match := BOOKING.search(text):
        people, hour, minute = map(int, match.groups())
        time = f"{hour}:{minute:02}"
        if not 8 <= hour < 18 or minute > 59:
            return f"Sorry, we are closed at {time}."
        bookings.append((people, time))
        return f"Booked: {people} people at {time}."
    if match := DRINK.search(text):
        drink = match[1]
        return f"A {drink} is {MENU[drink]:.2f} euro."
    if re.search(r"\b(open|hours)\b", text):
        return "We are open from 8:00 to 18:00."
    return "Sorry, I did not get that. Ask me about the hours, the menu or a table."


if __name__ == "__main__":
    print("Hello! Ask me something, or type bye.")
    while (text := input("> ")) != "bye":
        print(reply(text))
    print("See you soon!")`,
    hint: "`\\b` is the edge of a word, so `\\btea\\b` is not found in `steak`. For the booking, catch three numbers: `table for (\\d+).*?at (\\d{1,2}):(\\d{2})`. Look for a booking first, because it is the most precise pattern.",
    checks: [
      ["Knows the hours and the prices", R`r = run(main=False)
for q, want in (("When are you OPEN?", "8:00 to 18:00"), ("your hours please", "8:00 to 18:00"), ("How much is a Latte?", "A latte is 4.20 euro."), ("price of tea", "A tea is 2.80 euro.")):
    got = r.call("reply", q).value
    assert want in str(got), f"To {q!r} it said {got!r}."`],
      ["Takes bookings", R`r = run(main=False)
got = r.call("reply", "Hi, a table for 4 at 12:30 please").value
assert got == "Booked: 4 people at 12:30.", f"It said {got!r}."
r.call("reply", "Table for 12 tomorrow at 9:05")
assert r.vars["bookings"] == [(4, "12:30"), (12, "9:05")], f"bookings is {r.vars['bookings']}."`],
      ["Does not book when closed", R`r = run(main=False)
for t in ("19:00", "7:59", "18:00"):
    got = r.call("reply", f"a table for 2 at {t}").value
    assert got == f"Sorry, we are closed at {t}.", f"For {t} it said {got!r}."
assert r.vars["bookings"] == [], f"bookings is {r.vars['bookings']}."`],
      ["Admits it when it does not understand", R`r = run(main=False)
for q in ("Do you have steak?", "asdf", "", "a table please"):
    got = str(r.call("reply", q).value)
    assert got.startswith("Sorry, I did not get that"), f"To {q!r} it said {got!r}."`]
    ] }
});

project({
  level: 3, id: "charts", title: "Chart maker", short: "Turn numbers into pictures", badge: "Illustrator", needs: ["binary"],
  text: ["Charts look like magic until you draw one yourself. An SVG file is a picture written as text: a `<rect>` is a rectangle with a place and a size. So a bar chart is a loop and some arithmetic. The page shows any `.svg` file that your program writes.", "On your own computer you would normally use Matplotlib. After this project, you will know what it does for you."],
  steps: ["`bars(data, width, height)` returns SVG text for a dictionary of labels and numbers that are zero or more.", "Every value gets one `<rect>`, in the order of the dictionary. All are equally wide, and side by side: with n values, bar number i starts at `x = i * width / n`.", "The largest value is as high as the picture, and the others in proportion. Bars stand on the bottom, so `y = height - bar_height`. In SVG, y counts from the top.", "Every bar holds a `<title>` with text such as `Mon: 12`. Labels can contain signs such as `<`, so use `escape`.", "When all values are 0, or there are none, nothing may crash."],
  extra: "Keep going: add labels with `<text>`, then a line chart with `<polyline>`. Always start bars at zero. A chart that does not is a classic way to mislead people.",
  ex: {
    task: "Finish `bars`. Write whole attributes, such as `x=\"10.0\"`. A gap between the bars is easy: make each one a bit narrower than its share.",
    starter: R`from html import escape
from pathlib import Path


def bars(data, width=400, height=200):
    shapes = []
    # one <rect> for each value
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}">{"".join(shapes)}</svg>'


if __name__ == "__main__":
    steps = {"Mon": 4200, "Tue": 8100, "Wed": 3000, "Thu": 10400, "Fri": 7600}
    Path("steps.svg").write_text(bars(steps))
    print("Look at steps.svg below")
`,
    solution: R`from html import escape
from pathlib import Path


def bars(data, width=400, height=200):
    shapes = []
    top = max(data.values(), default=0) or 1
    share = width / max(1, len(data))
    for i, (label, value) in enumerate(data.items()):
        tall = value / top * height
        shapes.append(
            f'<rect x="{i * share}" y="{height - tall}" width="{share * 0.9}" height="{tall}" fill="#1f5fa8">'
            f"<title>{escape(str(label))}: {value}</title></rect>"
        )
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}">{"".join(shapes)}</svg>'


if __name__ == "__main__":
    steps = {"Mon": 4200, "Tue": 8100, "Wed": 3000, "Thu": 10400, "Fri": 7600}
    Path("steps.svg").write_text(bars(steps))
    print("Look at steps.svg below")`,
    hint: "The height of a bar is `value / largest * height`. For the largest value, `max(data.values(), default=0) or 1` avoids both an empty `max` and a division by zero.",
    checks: [
      ["One bar for each value", R`import xml.etree.ElementTree as ET
s = run(main=False).call("bars", {"a": 1, "b": 2, "c": 4}, 300, 100).value
rects = [e for e in ET.fromstring(s).iter() if e.tag.endswith("rect")]
assert len(rects) == 3, f"There are {len(rects)} rects for 3 values."
xs = [float(e.get("x")) for e in rects]
assert all(abs(a - b) < .01 for a, b in zip(xs, (0, 100, 200))), f"The bars start at x = {xs}. For a width of 300, it should be 0, 100 and 200."
assert all(0 < float(e.get("width")) <= 100.01 for e in rects), "Each bar should be at most 100 wide, or they overlap."`],
      ["The heights are right, and the bars stand on the bottom", R`import xml.etree.ElementTree as ET
s = run(main=False).call("bars", {"a": 1, "b": 2, "c": 4}, 300, 100).value
hs = [(float(e.get("y")), float(e.get("height"))) for e in ET.fromstring(s).iter() if e.tag.endswith("rect")]
assert all(abs(h - w) < .01 for (_, h), w in zip(hs, (25, 50, 100))), f"For 1, 2 and 4 the heights are {[h for _, h in hs]}. They should be 25, 50 and 100."
assert all(abs(y + h - 100) < .01 for y, h in hs), "y plus the height should be the height of the picture, so that a bar stands on the bottom."`],
      ["Titles, also with odd labels", R`import xml.etree.ElementTree as ET
s = run(main=False).call("bars", {"<5 & up": 3}, 300, 100).value
try: root = ET.fromstring(s)
except ET.ParseError: raise AssertionError("With the label <5 & up, the result is not valid SVG. Use escape(label).")
t = ["".join(e.itertext()) for e in root.iter() if e.tag.endswith("title")]
assert t == ["<5 & up: 3"], f"The titles are {t}."`],
      ["Survives zeros and nothing", R`import xml.etree.ElementTree as ET
r = run(main=False)
for d in ({}, {"a": 0, "b": 0}):
    n = sum(e.tag.endswith("rect") for e in ET.fromstring(r.call("bars", d).value).iter())
    assert n == len(d), f"For {d} there are {n} bars."`]
    ] }
});

project({
  level: 3, id: "predictor", title: "Your first prediction", short: "Machine learning without a library", badge: "Fortune teller", needs: ["strategy"],
  text: ["Machine learning sounds mysterious, but one of its methods fits in a sentence: to guess something about a new case, look at the most similar cases you know. It is called k nearest neighbours, where k is how many you look at. Here it guesses which kind of penguin you measured.", "The important part is honesty. Never test a model on the examples it has learned from. Keep some apart, and count how often it is right on those. The library scikit-learn does all this in a few lines, and you will know what those lines mean."],
  steps: ["`distance(a, b)` is the straight line between two points of equal length: the root of the sum of the squared differences.", "`predict(examples, point, k)` looks at the `k` nearest examples and returns the label that is most common among them. When labels are equally common, the one that has the nearest example wins.", "`split(examples, share)` returns two lists, for training and for testing. The training part is the first `share` of the list, such as 0.75, rounded down.", "`accuracy(train, test, k)` returns the share of test examples that `predict` gets right, from 0 to 1."],
  extra: "Keep going: flippers are measured in millimetres and vary by 50, but bills vary by only 15. So flippers count for more. Scale both to run from 0 to 1, and see whether the guesses get better.",
  ex: {
    files: { "penguins.csv": "bill,flipper,kind\n39,181,Adelie\n49,212,Gentoo\n50,195,Chinstrap\n38,186,Adelie\n47,215,Gentoo\n46,193,Chinstrap\n41,190,Adelie\n50,218,Gentoo\n51,197,Chinstrap\n37,184,Adelie\n48,222,Gentoo\n52,201,Chinstrap\n40,193,Adelie\n46,210,Gentoo\n47,196,Chinstrap\n36,187,Adelie\n" },
    task: "Finish the four functions. An example is a pair: the numbers, and the label.",
    starter: R`import csv
from collections import Counter


def load(filename):
    with open(filename) as file:
        return [((float(r["bill"]), float(r["flipper"])), r["kind"]) for r in csv.DictReader(file)]


def distance(a, b):
    pass


def predict(examples, point, k=3):
    pass


def split(examples, share):
    pass


def accuracy(train, test, k=3):
    pass


if __name__ == "__main__":
    penguins = load("penguins.csv")
    train, test = split(penguins, 0.75)
    print(len(train), "to learn from,", len(test), "to test")
    print("A bill of 45 and a flipper of 209:", predict(train, (45, 209)))
    print("Right on the test:", accuracy(train, test))
`,
    solution: R`import csv
from collections import Counter


def load(filename):
    with open(filename) as file:
        return [((float(r["bill"]), float(r["flipper"])), r["kind"]) for r in csv.DictReader(file)]


def distance(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


def predict(examples, point, k=3):
    nearest = sorted(examples, key=lambda example: distance(example[0], point))[:k]
    votes = Counter(label for _, label in nearest)
    return votes.most_common(1)[0][0]


def split(examples, share):
    cut = int(len(examples) * share)
    return examples[:cut], examples[cut:]


def accuracy(train, test, k=3):
    right = sum(predict(train, point, k) == label for point, label in test)
    return right / len(test)


if __name__ == "__main__":
    penguins = load("penguins.csv")
    train, test = split(penguins, 0.75)
    print(len(train), "to learn from,", len(test), "to test")
    print("A bill of 45 and a flipper of 209:", predict(train, (45, 209)))
    print("Right on the test:", accuracy(train, test))`,
    hint: "Sort the examples by their distance to the point and take the first k. `Counter(labels).most_common(1)[0][0]` is the winner. Counter keeps the order in which labels came in, so with the nearest first, a draw is settled the right way.",
    checks: [
      ["Measures distance", R`r = run(main=False)
for a, b, want in (((0, 0), (3, 4), 5), ((1, 2, 3), (1, 2, 3), 0), ((0, 0, 0), (2, 3, 6), 7)):
    got = r.call("distance", a, b).value
    assert got is not None and abs(got - want) < 1e-9, f"distance({a}, {b}) gave {got!r}. It should be {want}."`],
      ["Asks the nearest", R`r = run(main=False); e = [((0,), "a"), ((1,), "b"), ((2,), "b"), ((9,), "c"), ((9,), "c"), ((9,), "c")]
for p, k, want in (((0,), 1, "a"), ((0,), 3, "b"), ((8,), 3, "c"), ((0.1,), 2, "a"), ((0.9,), 2, "b")):
    got = r.call("predict", e, p, k).value
    assert got == want, f"With a at 0, b at 1 and 2, and c three times at 9, predict({p[0]}, k={k}) gave {got!r}. It should be {want!r}."`],
      ["Splits without losing any", R`r = run(main=False)
for n, s in ((16, .75), (5, .5), (3, 1)):
    got = r.call("split", list(range(n)), s).value
    want = (list(range(int(n * s))), list(range(int(n * s), n)))
    assert got and tuple(got) == want, f"split of {n} examples at {s} gave {got!r}."`],
      ["Counts how often it is right", R`r = run(main=False); e = [((0,), "a"), ((10,), "b")]
got = r.call("accuracy", e, [((1,), "a"), ((9,), "b"), ((2,), "b"), ((8,), "b")], 1).value
assert got == .75, f"With 3 of 4 right, I got {got!r}."`]
    ] }
});

project({
  level: 3, id: "filmapi", title: "Film database API", short: "REST on top of a real database", badge: "Archivist", needs: ["rest", "sql"],
  text: ["Your task API forgot everything when it stopped. This one keeps its films in SQLite. It can also search and hand out results in pages, because no client wants a million films at once."],
  steps: ["`GET /films` returns `{\"total\": ..., \"films\": [...]}`, in the order of the ids. Each film has `id`, `title` and `year`.", "`?q=ali` keeps only films with that text in the title, whatever the capitals. `total` counts all that match.", "`?limit=2&offset=4` skips four and returns two. Without them it is 10 and 0. If one is not a whole number of zero or more, or the limit is above 50, answer 400.", "`POST /films` needs a `title` with text in it, and a `year` that is a whole number. It answers 201 with the film, or 400.", "`PUT /films/<id>` replaces the title and year, with the same rules. `DELETE /films/<id>` answers 204. Both answer 404 for an unknown id."],
  extra: "Keep going: let `?sort=year` choose the order. Careful: a column name cannot be a `?`, so only accept names from a fixed list.",
  ex: {
    task: "The database part is ready. Write the views.",
    starter: R`import sqlite3

from flask import Flask, abort, request

app = Flask(__name__)


def query(sql, *values):
    conn = sqlite3.connect("films.db")
    conn.row_factory = sqlite3.Row
    with conn:
        return conn.execute(sql, values)


query("CREATE TABLE IF NOT EXISTS films (id INTEGER PRIMARY KEY, title TEXT, year INTEGER)")


@app.get("/films")
def list_films():
    return {"total": 0, "films": []}


if __name__ == "__main__":
    visitor = app.test_client()
    for title, year in [("Alien", 1979), ("Up", 2009), ("Aliens", 1986)]:
        visitor.post("/films", json={"title": title, "year": year})
    print(visitor.get("/films?q=ali&limit=1").json)
    app.run()
`,
    solution: R`import sqlite3

from flask import Flask, abort, request

app = Flask(__name__)


def query(sql, *values):
    conn = sqlite3.connect("films.db")
    conn.row_factory = sqlite3.Row
    with conn:
        return conn.execute(sql, values)


query("CREATE TABLE IF NOT EXISTS films (id INTEGER PRIMARY KEY, title TEXT, year INTEGER)")


def whole(name, default, top):
    """Read a whole number from the address, or stop with 400."""
    text = request.args.get(name, str(default))
    if not text.isdecimal() or int(text) > top:
        abort(400)
    return int(text)


def film_from_request():
    """Return (title, year) from the JSON, or stop with 400."""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        abort(400)
    title, year = data.get("title"), data.get("year")
    if not isinstance(title, str) or not title.strip() or type(year) is not int:
        abort(400)
    return title.strip(), year


@app.get("/films")
def list_films():
    limit, offset = whole("limit", 10, 50), whole("offset", 0, 10**9)
    q = request.args.get("q", "").lower()
    where = "FROM films WHERE instr(lower(title), ?) > 0 OR ? = ''"
    total = query("SELECT COUNT(*) " + where, q, q).fetchone()[0]
    rows = query("SELECT * " + where + " ORDER BY id LIMIT ? OFFSET ?", q, q, limit, offset)
    return {"total": total, "films": [dict(row) for row in rows]}


@app.post("/films")
def add_film():
    title, year = film_from_request()
    new = query("INSERT INTO films (title, year) VALUES (?, ?)", title, year).lastrowid
    return {"id": new, "title": title, "year": year}, 201


@app.put("/films/<int:film_id>")
def replace_film(film_id):
    title, year = film_from_request()
    if not query("UPDATE films SET title = ?, year = ? WHERE id = ?", title, year, film_id).rowcount:
        abort(404)
    return {"id": film_id, "title": title, "year": year}


@app.delete("/films/<int:film_id>")
def delete_film(film_id):
    if not query("DELETE FROM films WHERE id = ?", film_id).rowcount:
        abort(404)
    return "", 204


if __name__ == "__main__":
    visitor = app.test_client()
    for title, year in [("Alien", 1979), ("Up", 2009), ("Aliens", 1986)]:
        visitor.post("/films", json={"title": title, "year": year})
    print(visitor.get("/films?q=ali&limit=1").json)
    app.run()`,
    hint: "In SQL, `LIMIT ? OFFSET ?` does the paging. For the search, `WHERE title LIKE ?` with the value `f\"%{q}%\"` works and ignores capitals. The `rowcount` of an `UPDATE` or `DELETE` is 0 when the id does not exist. `\"12\".isdecimal()` tells whether a text is a whole number.",
    checks: [
      ["Stores films, and refuses nonsense", R`v = run(main=False).web()
p = v.post("/films", json={"title": "Alien", "year": 1979})
assert p.status_code == 201 and p.json == {"id": 1, "title": "Alien", "year": 1979}, f"It answered {p.status} with {p.json}."
for d in ({}, {"title": "x"}, {"title": " ", "year": 1}, {"title": "x", "year": "1979"}, []):
    assert v.post("/films", json=d).status_code == 400, f"{d} should be a 400."
assert v.get("/films").json == {"total": 1, "films": [p.json]}, f"The list is {v.get('/films').json}."`],
      ["Searches", R`v = run(main=False).web()
for t in ("Alien", "Up", "ALIENS"): v.post("/films", json={"title": t, "year": 2000})
got = v.get("/films?q=ali").json
assert got["total"] == 2 and [f["title"] for f in got["films"]] == ["Alien", "ALIENS"], f"?q=ali gave {got}."
assert v.get("/films?q=zzz").json == {"total": 0, "films": []}, "A search without results should give an empty list."`],
      ["Hands out pages", R`v = run(main=False).web()
for i in range(12): v.post("/films", json={"title": f"Film {i}", "year": 2000})
got = v.get("/films").json
assert got["total"] == 12 and len(got["films"]) == 10, f"Without a limit there should be 10 films and a total of 12. I got {len(got['films'])} and {got['total']}."
got = v.get("/films?limit=2&offset=4").json
assert [f["id"] for f in got["films"]] == [5, 6] and got["total"] == 12, f"?limit=2&offset=4 gave {got}."
for q in ("limit=x", "limit=-1", "offset=1.5", "limit=51"):
    assert v.get("/films?" + q).status_code == 400, f"?{q} should be a 400."`],
      ["Replaces and deletes", R`v = run(main=False).web()
for t in ("A", "B"): v.post("/films", json={"title": t, "year": 2000})
p = v.put("/films/2", json={"title": "C", "year": 1999})
assert p.status_code == 200 and v.get("/films").json["films"] == [{"id": 1, "title": "A", "year": 2000}, {"id": 2, "title": "C", "year": 1999}], f"After the PUT, the list is {v.get('/films').json}."
assert v.put("/films/2", json={"title": ""}).status_code == 400, "PUT should follow the same rules as POST."
assert v.delete("/films/1").status_code == 204, "DELETE should answer 204."
assert v.delete("/films/1").status_code == 404 and v.put("/films/1", json={"title": "x", "year": 1}).status_code == 404, "An id that is gone should give 404."`],
      ["Remembers after a restart", R`run(main=False).web().post("/films", json={"title": "Stay", "year": 2000})
got = run(main=False).web().get("/films").json
assert got["total"] == 1, "After a restart, the film is gone."`]
    ] }
});

project({
  level: 3, id: "webshop", title: "Web shop backend", short: "Products, a cart and a checkout", badge: "Merchant", needs: ["logins", "joins"],
  text: ["Behind every shop is the same story: people fill a cart, stock runs low, and the money must be right. The cart lives in the session, so every visitor has their own. The stock lives in the database, because everyone shares it."],
  steps: ["`GET /products` returns a list with `id`, `name`, `price` in cents, and `stock`.", "`POST /cart` with `{\"id\": 1, \"count\": 2}` adds to the cart, on top of what is in it. An unknown product is a 404, and a count that is not a whole number of at least 1 is a 400.", "`GET /cart` returns `{\"items\": [{\"id\": 1, \"name\": \"mug\", \"count\": 2}], \"total\": 1800}`, in the order of the ids.", "`POST /checkout` lowers the stock, empties the cart, and answers 201 with `{\"paid\": ...}`. An empty cart is a 400.", "If there is too little of anything, answer 409 and change nothing: not the stock of the other products, and not the cart."],
  extra: "Keep going: store each order in a table of its own, with the price of that moment. Real shops leave card payments to a specialist, and so should you.",
  ex: {
    files: { "shop.sql": "CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER, stock INTEGER CHECK (stock >= 0));\nINSERT INTO products VALUES (1, 'mug', 900, 5), (2, 'tea', 450, 20), (3, 'pot', 2500, 1);\n" },
    task: "Write the views. Prices are in cents, because decimals and money do not go together.",
    starter: R`import sqlite3
from pathlib import Path

from flask import Flask, abort, request, session

app = Flask(__name__)
app.secret_key = "only for practice"


def connect():
    conn = sqlite3.connect("shop.db")
    conn.row_factory = sqlite3.Row
    return conn


if not Path("shop.db").exists():
    connect().executescript(Path("shop.sql").read_text())


@app.get("/products")
def products():
    return []


if __name__ == "__main__":
    visitor = app.test_client()
    print(visitor.get("/products").json)
    print(visitor.post("/cart", json={"id": 1, "count": 2}).status)
    print(visitor.get("/cart").json)
    print(visitor.post("/checkout").json)
    app.run()
`,
    solution: R`import sqlite3
from pathlib import Path

from flask import Flask, abort, request, session

app = Flask(__name__)
app.secret_key = "only for practice"


def connect():
    conn = sqlite3.connect("shop.db")
    conn.row_factory = sqlite3.Row
    return conn


if not Path("shop.db").exists():
    connect().executescript(Path("shop.sql").read_text())


@app.get("/products")
def products():
    return [dict(row) for row in connect().execute("SELECT * FROM products ORDER BY id")]


def cart_rows(conn):
    """Return (product, count) for everything in the cart, in the order of the ids."""
    cart = session.get("cart", {})
    rows = conn.execute("SELECT * FROM products ORDER BY id")
    return [(row, cart[str(row["id"])]) for row in rows if str(row["id"]) in cart]


@app.post("/cart")
def add_to_cart():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or type(data.get("count")) is not int or data["count"] < 1:
        abort(400)
    if type(data.get("id")) is not int:
        abort(404)
    if not connect().execute("SELECT 1 FROM products WHERE id = ?", (data["id"],)).fetchone():
        abort(404)
    cart = session.get("cart", {})
    key = str(data["id"])    # a session is stored as JSON, where keys are always text
    session["cart"] = {**cart, key: cart.get(key, 0) + data["count"]}
    return show_cart()


@app.get("/cart")
def show_cart():
    rows = cart_rows(connect())
    return {
        "items": [{"id": p["id"], "name": p["name"], "count": n} for p, n in rows],
        "total": sum(p["price"] * n for p, n in rows),
    }


@app.post("/checkout")
def checkout():
    conn = connect()
    rows = cart_rows(conn)
    if not rows:
        return {"error": "the cart is empty"}, 400
    try:
        with conn:
            for product, count in rows:
                conn.execute("UPDATE products SET stock = stock - ? WHERE id = ?", (count, product["id"]))
    except sqlite3.IntegrityError:
        return {"error": "there is not enough of something"}, 409
    session.pop("cart")
    return {"paid": sum(p["price"] * n for p, n in rows)}, 201


if __name__ == "__main__":
    visitor = app.test_client()
    print(visitor.get("/products").json)
    print(visitor.post("/cart", json={"id": 1, "count": 2}).status)
    print(visitor.get("/cart").json)
    print(visitor.post("/checkout").json)
    app.run()`,
    hint: "The session is stored as JSON, so the keys of a dictionary in it turn into text. Use `str(id)` everywhere. If you change a dictionary inside the session, assign it again: `session[\"cart\"] = cart`. For the checkout, do all updates in one `with conn:`. The `CHECK` in the table then refuses a negative stock and undoes everything.",
    checks: [
      ["Lists the products", R`got = run(main=False).web().get("/products").json
assert len(got) == 3 and got[0] == {"id": 1, "name": "mug", "price": 900, "stock": 5}, f"I got {got}."`],
      ["Fills the cart, one for each visitor", R`r = run(main=False); v, w = r.web(), r.web()
for i, n in ((2, 1), (1, 2), (2, 3)): v.post("/cart", json={"id": i, "count": n})
got = v.get("/cart").json
assert got == {"items": [{"id": 1, "name": "mug", "count": 2}, {"id": 2, "name": "tea", "count": 4}], "total": 3600}, f"After adding 1 tea, 2 mugs and 3 teas, the cart is {got}."
assert w.get("/cart").json == {"items": [], "total": 0}, "Another visitor sees the same cart."`],
      ["Refuses nonsense", R`v = run(main=False).web()
assert v.post("/cart", json={"id": 9, "count": 1}).status_code == 404, "An unknown product should be a 404."
for n in (0, -2, "3", None, 1.5):
    assert v.post("/cart", json={"id": 1, "count": n}).status_code == 400, f"A count of {n!r} should be a 400."
assert v.get("/cart").json["items"] == [], "Something refused is in the cart."
assert v.post("/checkout").status_code == 400, "Checking out an empty cart should be a 400."`],
      ["Checks out", R`v = run(main=False).web()
v.post("/cart", json={"id": 1, "count": 5}); v.post("/cart", json={"id": 2, "count": 1})
p = v.post("/checkout")
assert p.status_code == 201 and p.json == {"paid": 4950}, f"It answered {p.status} with {p.json}."
assert [x["stock"] for x in v.get("/products").json] == [0, 19, 1], f"The stock is {[x['stock'] for x in v.get('/products').json]}."
assert v.get("/cart").json["items"] == [], "The cart should be empty after paying."`],
      ["All or nothing when stock is short", R`v = run(main=False).web()
v.post("/cart", json={"id": 1, "count": 2}); v.post("/cart", json={"id": 3, "count": 2})
p = v.post("/checkout")
assert p.status_code == 409, f"Two pots, with one in stock, answered {p.status}."
assert [x["stock"] for x in v.get("/products").json] == [5, 20, 1], f"The stock changed anyway: {[x['stock'] for x in v.get('/products').json]}."
assert len(v.get("/cart").json["items"]) == 2, "The cart should stay as it was."`]
    ] }
});

const NEWS_PAGE = R`<html><head><title>Town News</title></head><body>
<nav><a href="/">Home</a> <a href="/about">About</a></nav>
<article><h2><a href="/news/owls">Owls return &amp; stay</a></h2><time datetime="2026-03-02">2 March</time></article>
<article class="top"><h2><a href="/news/bridge">Bridge <em>closed</em></a></h2><time datetime="2026-03-01">yesterday</time></article>
<article><h2><a href="https://other.example/bake">Bakery wins prize</a></h2><time datetime="2026-03-03">today</time></article>
<footer><h2>Contact</h2><a href="mailto:news@town.example">Write to us</a></footer>
</body></html>
`;
project({
  level: 3, id: "scraper", title: "News scraper", short: "Get data out of web pages", badge: "Web spider", needs: ["regex", "sql"],
  text: ["Not every site has an API. A scraper reads the page itself and picks out the parts it needs. HTML is a tree of tags, and `HTMLParser` from the standard library calls your methods as it walks through: a tag opens, text comes, a tag closes.", "Be a good guest. Read the terms of a site and its `robots.txt`, ask slowly, and prefer an API if there is one."],
  steps: ["`scrape(html, base)` returns a list of dictionaries with `title`, `url` and `day`, one for each `<article>`, in the order of the page.", "The title is all the text inside its `<h2>`, also when part of it is in another tag. The day is the `datetime` of the `<time>` tag.", "The url is complete. `urljoin(base, link)` turns `/news/owls` into one.", "Headings and links outside an article do not count.", "`save(conn, stories)` stores them in the table `stories`, and returns how many were new. The `url` is unique, so running it twice adds nothing."],
  extra: "Keep going: on your own computer, `pip install requests beautifulsoup4`. Beautiful Soup makes picking parts much shorter. Try it on quotes.toscrape.com, a site made for practising.",
  ex: {
    files: { "news.html": NEWS_PAGE },
    task: "Finish the parser and `save`. Look inside `news.html` first.",
    starter: R`import sqlite3
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin


class NewsParser(HTMLParser):
    def __init__(self, base):
        super().__init__()
        self.base = base
        self.stories = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)    # such as {"href": "/news/owls"}

    def handle_data(self, data):
        pass

    def handle_endtag(self, tag):
        pass


def scrape(html, base):
    parser = NewsParser(base)
    parser.feed(html)
    return parser.stories


def save(conn, stories):
    conn.execute("CREATE TABLE IF NOT EXISTS stories (url TEXT PRIMARY KEY, title TEXT, day TEXT)")


if __name__ == "__main__":
    stories = scrape(Path("news.html").read_text(), "https://town.example/")
    for story in stories:
        print(story)
    conn = sqlite3.connect("news.db")
    print(save(conn, stories), "new")
    print(save(conn, stories), "new")
`,
    solution: R`import sqlite3
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin


class NewsParser(HTMLParser):
    def __init__(self, base):
        super().__init__()
        self.base = base
        self.stories = []
        self.story = None    # the article we are in, if any
        self.in_heading = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)    # such as {"href": "/news/owls"}
        if tag == "article":
            self.story = {"title": "", "url": "", "day": ""}
        elif self.story is None:
            return
        elif tag == "h2":
            self.in_heading = True
        elif tag == "a" and self.in_heading:
            self.story["url"] = urljoin(self.base, attrs.get("href", ""))
        elif tag == "time":
            self.story["day"] = attrs.get("datetime", "")

    def handle_data(self, data):
        if self.in_heading:
            self.story["title"] += data

    def handle_endtag(self, tag):
        if tag == "h2":
            self.in_heading = False
        elif tag == "article" and self.story:
            self.story["title"] = self.story["title"].strip()
            self.stories.append(self.story)
            self.story = None


def scrape(html, base):
    parser = NewsParser(base)
    parser.feed(html)
    return parser.stories


def save(conn, stories):
    conn.execute("CREATE TABLE IF NOT EXISTS stories (url TEXT PRIMARY KEY, title TEXT, day TEXT)")
    with conn:
        return sum(
            conn.execute(
                "INSERT OR IGNORE INTO stories (url, title, day) VALUES (:url, :title, :day)", story
            ).rowcount
            for story in stories
        )


if __name__ == "__main__":
    stories = scrape(Path("news.html").read_text(), "https://town.example/")
    for story in stories:
        print(story)
    conn = sqlite3.connect("news.db")
    print(save(conn, stories), "new")
    print(save(conn, stories), "new")`,
    hint: "Keep notes on `self` about where you are: `self.story` is the current article or `None`, and `self.in_heading` is true between `<h2>` and `</h2>`. Text can come in several pieces, so add to the title with `+=`. `INSERT OR IGNORE` skips a url that exists, and its `rowcount` is then 0.",
    checks: [
      ["Finds the stories on the page", R`got = run(main=False).call("scrape", read("news.html"), "https://town.example/").value
want = [("Owls return & stay", "https://town.example/news/owls", "2026-03-02"), ("Bridge closed", "https://town.example/news/bridge", "2026-03-01"), ("Bakery wins prize", "https://other.example/bake", "2026-03-03")]
got = [(s.get("title"), s.get("url"), s.get("day")) for s in got]
assert got == want, f"I got {got}."`],
      ["Works on another page", R`html = "<h2><a href='/x'>No</a></h2><article><time datetime='2026-01-01'>x</time><h2><a href='b.html'>Yes</a></h2><p>More <a href='/c'>here</a></p></article>"
got = run(main=False).call("scrape", html, "https://a.example/n/").value
assert got == [{"title": "Yes", "url": "https://a.example/n/b.html", "day": "2026-01-01"}], f"I got {got}."
assert run(main=False).call("scrape", "<p>Nothing</p>", "https://a.example/").value == [], "A page without articles should give an empty list."`],
      ["Saves each story once", R`import sqlite3
r = run(main=False); c = sqlite3.connect(":memory:")
a, b = [{"title": t, "url": "u" + t, "day": "d"} for t in "ab"]
got = [r.call("save", c, x).value for x in ([a], [a, b], [])]
assert got == [1, 1, 0], f"Saving one story, then that one and a new one, then none gave {got}. It should be [1, 1, 0]."
assert c.execute("SELECT url, title, day FROM stories ORDER BY url").fetchall() == [("ua", "a", "d"), ("ub", "b", "d")], "The table does not hold both stories."`]
    ] }
});

project({
  level: 3, id: "resumes", title: "CV matcher", short: "Find skills, and explain every score", badge: "Fair judge", needs: ["regex"],
  text: ["Companies use programs to sort job applications. You will build one, and see how much depends on small decisions. Is someone who writes `JS` worse than someone who writes `JavaScript`? A careless program says yes.", "So yours follows three rules. It treats different names for a skill as the same. It explains every score. And it never rejects anyone: a person decides."],
  steps: ["`skills(text)` returns a sorted list of the skills in the text, by their main name. `ALIASES` lists the other names. Capitals do not matter.", "Match whole names only: `java` is not in `javascript`, and `c++` and `c#` are names too.", "`score(text, must, nice)` returns a dictionary with `points`, `found` and `missing`. A must-have skill gives 2 points, a nice one gives 1. `found` holds all wanted skills in the text, and `missing` the must-haves that are not in it, both sorted.", "`rank(people, must, nice)` takes a dictionary of names and texts, and returns a list of `(name, score)`, most points first. A draw is settled by the alphabet. Nobody is left out."],
  extra: "Think further: what would happen if the program learned from the people a company hired in the past? Search for the hiring tool that Amazon gave up, which Reuters reported on in 2018.",
  ex: {
    task: "Finish the three functions.",
    starter: R`import re

ALIASES = {
    "python": ["python3"],
    "javascript": ["js", "ecmascript"],
    "java": [],
    "sql": ["sqlite", "postgresql"],
    "c++": ["cpp"],
    "c#": ["csharp"],
    "git": ["github"],
}


def skills(text):
    pass


def score(text, must, nice):
    pass


def rank(people, must, nice):
    pass


if __name__ == "__main__":
    people = {
        "Noor": "Five years of Python3 and PostgreSQL. I like tea.",
        "Sam": "JavaScript developer. My code is on GitHub.",
        "Ada": "I write C++, some SQL, and Python.",
    }
    for name, result in rank(people, must=["python", "sql"], nice=["git"]):
        print(name, result)
`,
    solution: R`import re

ALIASES = {
    "python": ["python3"],
    "javascript": ["js", "ecmascript"],
    "java": [],
    "sql": ["sqlite", "postgresql"],
    "c++": ["cpp"],
    "c#": ["csharp"],
    "git": ["github"],
}


def mentions(text, name):
    """Is this name in the text as a whole word? Names can end in + or #, so \b will not do."""
    return re.search(rf"(?<![\w+#]){re.escape(name)}(?![\w+#])", text, re.IGNORECASE)


def skills(text):
    return sorted(
        skill for skill, others in ALIASES.items() if any(mentions(text, n) for n in [skill, *others])
    )


def score(text, must, nice):
    have = set(skills(text))
    return {
        "points": 2 * len(have & set(must)) + len(have & set(nice)),
        "found": sorted(have & {*must, *nice}),
        "missing": sorted(set(must) - have),
    }


def rank(people, must, nice):
    results = [(name, score(text, must, nice)) for name, text in people.items()]
    return sorted(results, key=lambda pair: (-pair[1]["points"], pair[0]))


if __name__ == "__main__":
    people = {
        "Noor": "Five years of Python3 and PostgreSQL. I like tea.",
        "Sam": "JavaScript developer. My code is on GitHub.",
        "Ada": "I write C++, some SQL, and Python.",
    }
    for name, result in rank(people, must=["python", "sql"], nice=["git"]):
        print(name, result)`,
    hint: "`re.escape(\"c++\")` makes the plus signs harmless. `\\b` does not work after a `+`, so say what may not come before and after: `(?<![\\w+#])` and `(?![\\w+#])`. Sets make the rest short: `have & wanted` is what both hold.",
    checks: [
      ["Finds skills under any name", R`r = run(main=False)
for t, want in (("PYTHON3 and js", ["javascript", "python"]), ("Sqlite, github.", ["git", "sql"]), ("nothing here", []), ("SQL, sqlite, PostgreSQL", ["sql"])):
    got = r.call("skills", t).value
    assert got == want, f"In {t!r} it found {got!r}."`],
      ["Whole names only", R`r = run(main=False)
for t, want in (("JavaScript", ["javascript"]), ("Java.", ["java"]), ("C++ and C#", ["c#", "c++"]), ("I dig digital, C and mysqlite", []), ("(c++)", ["c++"])):
    got = r.call("skills", t).value
    assert got == want, f"In {t!r} it found {got!r}. It should be {want}."`],
      ["Explains the score", R`got = run(main=False).call("score", "Python, git, java", ["python", "sql"], ["git", "c++"]).value
assert got == {"points": 3, "found": ["git", "python"], "missing": ["sql"]}, f"I got {got!r}."`],
      ["Ranks everyone", R`got = run(main=False).call("rank", {"Zed": "git", "Bo": "python", "Al": "nothing", "Cy": "python git", "Di": "git"}, ["python"], ["git"]).value
names = [n for n, _ in got]
assert names == ["Cy", "Bo", "Di", "Zed", "Al"], f"The order is {names}."`]
    ] }
});

project({
  level: 3, id: "dashboard", title: "Live dashboard", short: "A page that always shows the latest", badge: "Control room", needs: ["forms", "joins"],
  text: ["A dashboard answers one question at a glance: how are we doing? The numbers live in a database, and the page asks for them again at every visit. New measurements come in through a small API, just like from a real sensor."],
  steps: ["`POST /readings` with `{\"room\": \"Kitchen\", \"temp\": 21.5}` stores a measurement and answers 201. Without a room, or with a temperature that is not a number, answer 400.", "`GET /api/rooms` returns a list, in the order of the alphabet, with `room`, `latest`, `average` rounded to one decimal, and `count`. The latest is the one that came in last.", "`GET /` shows the template with those rooms, and `warm`, the list of the rooms whose latest temperature is above 25.", "`/?room=Kitchen` shows only that room. An unknown room shows an empty page, not an error."],
  extra: "Keep going: draw each room's last ten values as an SVG line, with what you learned in Chart maker. On your own computer, a `<meta http-equiv=\"refresh\" content=\"10\">` in the template reloads the page every ten seconds.",
  ex: {
    files: { "templates/rooms.html": R`<h1>Rooms</h1>
{% if warm %}<p style="color:#b00">Too warm: {{ warm | join(", ") }}</p>{% endif %}
<table cellpadding="8">
<tr><th>Room</th><th>Now</th><th>Average</th><th>Readings</th></tr>
{% for r in rooms %}
<tr><td><a href="/?room={{ r.room | urlencode }}">{{ r.room }}</a></td><td>{{ r.latest }}</td><td>{{ r.average }}</td><td>{{ r.count }}</td></tr>
{% else %}<tr><td colspan="4">No readings</td></tr>
{% endfor %}
</table>
<p><a href="/">All rooms</a></p>
` },
    task: "Write the views. Let SQL do the counting, and use one function for the numbers that both the page and the API need.",
    starter: R`import sqlite3

from flask import Flask, render_template, request

app = Flask(__name__)


def query(sql, *values):
    conn = sqlite3.connect("rooms.db")
    conn.row_factory = sqlite3.Row
    with conn:
        return conn.execute(sql, values)


query("CREATE TABLE IF NOT EXISTS readings (id INTEGER PRIMARY KEY, room TEXT, temp REAL)")


@app.get("/")
def home():
    return render_template("rooms.html", rooms=[], warm=[])


if __name__ == "__main__":
    sensor = app.test_client()
    for room, temp in [("Kitchen", 21.5), ("Attic", 24), ("Kitchen", 22.5), ("Attic", 27)]:
        sensor.post("/readings", json={"room": room, "temp": temp})
    app.run()
`,
    solution: R`import sqlite3

from flask import Flask, render_template, request

app = Flask(__name__)


def query(sql, *values):
    conn = sqlite3.connect("rooms.db")
    conn.row_factory = sqlite3.Row
    with conn:
        return conn.execute(sql, values)


query("CREATE TABLE IF NOT EXISTS readings (id INTEGER PRIMARY KEY, room TEXT, temp REAL)")


def summary():
    rows = query("""
        SELECT totals.room, readings.temp AS latest, average, count
        FROM (
            SELECT room, MAX(id) AS last, ROUND(AVG(temp), 1) AS average, COUNT(*) AS count
            FROM readings GROUP BY room
        ) AS totals
        JOIN readings ON readings.id = totals.last
        ORDER BY totals.room
    """)
    return [dict(row) for row in rows]


@app.post("/readings")
def add_reading():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {"error": "send JSON"}, 400
    room, temp = data.get("room"), data.get("temp")
    if not isinstance(room, str) or not room.strip() or type(temp) not in (int, float):
        return {"error": "room and temp are needed"}, 400
    query("INSERT INTO readings (room, temp) VALUES (?, ?)", room.strip(), temp)
    return {"room": room.strip(), "temp": temp}, 201


@app.get("/api/rooms")
def api_rooms():
    return summary()


@app.get("/")
def home():
    wanted = request.args.get("room")
    rooms = [r for r in summary() if wanted in (None, r["room"])]
    warm = [r["room"] for r in rooms if r["latest"] > 25]
    return render_template("rooms.html", rooms=rooms, warm=warm)


if __name__ == "__main__":
    sensor = app.test_client()
    for room, temp in [("Kitchen", 21.5), ("Attic", 24), ("Kitchen", 22.5), ("Attic", 27)]:
        sensor.post("/readings", json={"room": room, "temp": temp})
    app.run()`,
    hint: "`GROUP BY room` with `AVG` and `COUNT` gives most of it. The latest is the reading with the highest id in its room. Either join the table with `MAX(id)`, or ask for it separately with `ORDER BY id DESC LIMIT 1`. In Python, `type(True)` is `bool`, so `type(temp) in (int, float)` refuses `true`.",
    checks: [
      ["Takes readings, and refuses nonsense", R`v = run(main=False).web()
assert v.post("/readings", json={"room": "A", "temp": 20}).status_code == 201, "A good reading should give 201."
for d in ({}, {"room": "A"}, {"temp": 3}, {"room": "", "temp": 3}, {"room": "A", "temp": "warm"}, [1]):
    assert v.post("/readings", json=d).status_code == 400, f"{d} should be a 400."
assert v.get("/api/rooms").json == [{"room": "A", "latest": 20, "average": 20, "count": 1}], f"The API gives {v.get('/api/rooms').json}."`],
      ["Sums up each room", R`v = run(main=False).web()
for r, t in (("B", 20), ("A", 30), ("B", 21), ("B", 20), ("A", 10)): v.post("/readings", json={"room": r, "temp": t})
got = v.get("/api/rooms").json
assert got == [{"room": "A", "latest": 10, "average": 20, "count": 2}, {"room": "B", "latest": 20, "average": 20.3, "count": 3}], f"I got {got}."`],
      ["The page shows it, and warns", R`v = run(main=False).web()
for r, t in (("Attic", 26), ("Hall", 30), ("Hall", 25)): v.post("/readings", json={"room": r, "temp": t})
h = v.get("/").text
assert "Attic" in h and "Hall" in h, "Both rooms should be on the page."
assert "Too warm: Attic<" in h, "Only Attic is above 25 now. The page should say Too warm: Attic."
v.post("/readings", json={"room": "Attic", "temp": 19})
assert "Too warm" not in v.get("/").text, "After a cooler reading, the page still warns."`],
      ["Shows one room", R`v = run(main=False).web()
for r in ("Attic", "Hall"): v.post("/readings", json={"room": r, "temp": 20})
h = v.get("/?room=Hall").text
assert "Hall" in h and "Attic" not in h, "/?room=Hall should show only Hall."
p = v.get("/?room=Nowhere")
assert p.status_code == 200 and "No readings" in p.text, f"An unknown room answered {p.status}."`]
    ] }
});
