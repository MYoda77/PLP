// The Intermediate level. Same shape as course.js. Flask, pytest and the style tools are real:
// python.js fetches them the first time that a program or a check needs them.
const R = String.raw;    // Python code with backslashes in it, such as \d and \n

const LEVEL3 = [
{
  id: "abstract", title: "Abstract classes", short: "One promise, many ways to keep it", badge: "Contract lawyer",
  text: [
    "Imagine a program that can send a message by email, by text or on a screen. The code that sends should not care which one it has. It only needs a promise: this thing has a `send` method. That idea is called polymorphism, or many forms behind one name.",
    "An abstract class writes the promise down. You base it on `ABC` and put `@abstractmethod` above each method that every child must have. Python then refuses to create an object of a class that has not kept the promise. You find the gap on day one, and not when a customer presses Send.",
    "Many small classes only hold data. For those, `@dataclass` writes `__init__`, `__repr__` and `==` for you, from a list of names and types. The types are notes for readers and tools. Python does not enforce them."
  ],
  example: R`from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass
class Order:
    item: str
    price: float


class Discount(ABC):
    @abstractmethod
    def apply(self, order):
        """Return the new price."""


class Percent(Discount):
    def __init__(self, percent):
        self.percent = percent

    def apply(self, order):
        return order.price * (100 - self.percent) / 100


class MinusFive(Discount):
    def apply(self, order):
        return max(0, order.price - 5)


order = Order("lamp", 40)
print(order)
for discount in [Percent(25), MinusFive()]:
    print(type(discount).__name__, discount.apply(order))

try:
    Discount()
except TypeError as error:
    print("Refused:", error)`,
  note: "The loop never asks which kind of discount it has. Add a third class, put it in the list, and the loop stays as it is.",
  exercises: [
    { id: "abstract-1", title: "Three ways to send",
      task: "Make `Channel` an abstract class with the abstract method `send(message)`. Then write `Email(address)` and `Sms(number)`, whose `send` returns text such as `email to ada@example.com: Hi` and `sms to 555: Hi`. An SMS holds at most 20 characters of the message, so cut the rest. Finally, `broadcast(channels, message)` returns a list with the result of every channel.",
      starter: R`from abc import ABC, abstractmethod


class Channel:
    def send(self, message):
        pass


# add Email and Sms


def broadcast(channels, message):
    pass


if __name__ == "__main__":
    everyone = [Email("ada@example.com"), Sms("555")]
    for line in broadcast(everyone, "The meeting starts at ten o'clock"):
        print(line)
`,
      solution: R`from abc import ABC, abstractmethod


class Channel(ABC):
    @abstractmethod
    def send(self, message):
        """Deliver the message and return a line for the log."""


class Email(Channel):
    def __init__(self, address):
        self.address = address

    def send(self, message):
        return f"email to {self.address}: {message}"


class Sms(Channel):
    def __init__(self, number):
        self.number = number

    def send(self, message):
        return f"sms to {self.number}: {message[:20]}"


def broadcast(channels, message):
    return [channel.send(message) for channel in channels]


if __name__ == "__main__":
    everyone = [Email("ada@example.com"), Sms("555")]
    for line in broadcast(everyone, "The meeting starts at ten o'clock"):
        print(line)`,
      hint: "Write `class Channel(ABC):` and put `@abstractmethod` on the line above `def send`. The others are `class Email(Channel):`. `message[:20]` gives the first 20 characters.",
      checks: [
        ["Channel is abstract", R`C = run(main=False).vars.get("Channel")
try: C()
except TypeError: pass
else: raise AssertionError("Channel() should be refused with a TypeError. Base it on ABC, and mark send with @abstractmethod.")`],
        ["Email and Sms keep the promise", R`r = run(main=False)
e = r.call("Email", "a@b.c").value; s = r.call("Sms", "12").value
assert isinstance(e, r.vars["Channel"]) and isinstance(s, r.vars["Channel"]), "Both should be based on Channel."
assert e.send("Hi") == "email to a@b.c: Hi", f"Email gave {e.send('Hi')!r}."
assert s.send("x" * 30) == "sms to 12: " + "x" * 20, f"For a message of 30 letters, Sms gave {s.send('x' * 30)!r}."`],
        ["broadcast works with any channel", R`r = run(main=False)
class Pigeon(r.vars["Channel"]):
    def send(self, message): return "pigeon: " + message
got = r.call("broadcast", [Pigeon(), r.call("Sms", "1").value], "Coo").value
assert got == ["pigeon: Coo", "sms to 1: Coo"], f"With a new kind of channel I got {got!r}."`]
      ] },
    { id: "abstract-2", title: "A tidy data class",
      task: "Turn `Product` into a data class with `name`, `price` and `stock`, where `stock` is 0 unless you say otherwise. Give it a method `worth()` that returns price times stock. Then `cheapest(products)` returns the product with the lowest price, or `None` for an empty list.",
      starter: R`from dataclasses import dataclass


class Product:
    pass


def cheapest(products):
    pass


if __name__ == "__main__":
    lamp = Product("lamp", 40, stock=3)
    pen = Product("pen", 2)
    print(lamp, "is worth", lamp.worth())
    print("The cheapest is", cheapest([lamp, pen]))
    print(pen == Product("pen", 2))
`,
      solution: R`from dataclasses import dataclass


@dataclass
class Product:
    name: str
    price: float
    stock: int = 0

    def worth(self):
        return self.price * self.stock


def cheapest(products):
    return min(products, key=lambda product: product.price, default=None)


if __name__ == "__main__":
    lamp = Product("lamp", 40, stock=3)
    pen = Product("pen", 2)
    print(lamp, "is worth", lamp.worth())
    print("The cheapest is", cheapest([lamp, pen]))
    print(pen == Product("pen", 2))`,
      hint: "Put `@dataclass` above the class, and in the class write lines such as `name: str` and `stock: int = 0`. `min` takes a `key`, and a `default` for when the list is empty.",
      checks: [
        ["Product is a data class", R`import dataclasses
P = run(main=False).vars["Product"]
assert dataclasses.is_dataclass(P), "Put @dataclass above the class."
p = run(main=False).call("Product", "pen", 2).value
assert (p.name, p.price, p.stock) == ("pen", 2, 0), f"I got {p!r}."
assert P("a", 1) == P("a", 1), "Two products with the same values should be equal."`],
        ["worth() multiplies", R`got = run(main=False).call("Product", "lamp", 40, 3).value.worth()
assert got == 120, f"3 lamps at 40 gave {got!r}."`],
        ["cheapest finds the product", R`r = run(main=False); P = r.vars["Product"]
a, b = P("a", 5), P("b", 3)
got = r.call("cheapest", [a, b]).value
assert got == b, f"I got {got!r}."
assert r.call("cheapest", []).value is None, "An empty list should give None."`]
      ] }
  ],
  quiz: [
    { q: "What happens here?", code: R`class Animal(ABC):
    @abstractmethod
    def speak(self): ...

class Fish(Animal):
    pass

Fish()`, a: ["A silent fish", "A TypeError", "speak returns None"], c: 1, why: "`Fish` has not kept the promise to have `speak`, so Python refuses to create one." },
    { q: "Why is `for shape in shapes: shape.area()` better than checking the type of each shape?", a: ["It runs in parallel", "A new kind of shape needs no change here", "It uses less memory"], c: 1, why: "Each class knows its own way. The loop only relies on the promise." },
    { q: "What does `@dataclass` give you?", a: ["`__init__`, a readable `repr` and `==`", "A database table", "Types that Python enforces"], c: 0, why: "It writes the boring methods from the list of fields. The types are not checked when the program runs." }
  ]
},
{
  id: "regex", title: "Regular expressions", short: "Describe a pattern, and find it", badge: "Pattern hunter",
  text: [
    "With `in` you can look for an exact word. A regular expression describes a shape instead: two digits, a colon, two digits. It is a small language of its own, and nearly every programming language and editor speaks it.",
    "The letters you need most: `\\d` is a digit, `\\w` a letter, digit or underscore, `\\s` a space. `[aeiou]` is one of these, `[^,]` is anything but a comma, and a dot is any character. Then say how many: `+` one or more, `*` any number, `?` perhaps one, `{4}` exactly four. `^` and `$` mean the start and the end. A backslash turns a special sign into a normal one, so `\\.` is a real dot.",
    "`re.search` finds the first match or gives `None`, `re.findall` returns all of them, `re.sub` replaces, and `re.fullmatch` checks that the whole text fits. Round brackets catch a part, and `(?P<year>\\d{4})` gives that part a name. Always write patterns as raw strings, `r\"...\"`, so that Python leaves the backslashes alone."
  ],
  example: R`import re

text = "Order 66 shipped 2026-03-14, order 7 waits since 2026-02-28."

print(re.findall(r"\d+", text))
print(re.findall(r"[Oo]rder (\d+)", text))

match = re.search(r"(?P<year>\d{4})-(?P<month>\d{2})-(?P<day>\d{2})", text)
print(match.group(), "is in month", match["month"])

print(re.sub(r"\d{4}-\d{2}-\d{2}", "[date]", text))
print(bool(re.fullmatch(r"\d{2}:\d{2}", "9:30")))`,
  note: "The first pattern finds every number, also inside the dates. The second one is stricter, and its brackets keep only the number. Change `{2}:` in the last line to `{1,2}:`, and `9:30` fits.",
  exercises: [
    { id: "regex-1", title: "Read a server log",
      task: "Lines in this log look like `2026-03-14 09:26 ERROR disk is full`. Write `parse(line)`. It returns a dictionary with `day`, `time`, `level` and `message`, or `None` when the line has another shape. The level is always in capitals.",
      starter: R`import re

LINE = re.compile(r"")    # your pattern


def parse(line):
    pass


if __name__ == "__main__":
    print(parse("2026-03-14 09:26 ERROR disk is full"))
    print(parse("--- restarted ---"))
`,
      solution: R`import re

LINE = re.compile(
    r"(?P<day>\d{4}-\d{2}-\d{2}) (?P<time>\d{2}:\d{2}) (?P<level>[A-Z]+) (?P<message>.+)"
)


def parse(line):
    match = LINE.fullmatch(line)
    return match.groupdict() if match else None


if __name__ == "__main__":
    print(parse("2026-03-14 09:26 ERROR disk is full"))
    print(parse("--- restarted ---"))`,
      hint: "Build it piece by piece, and test each step in the example above: first the day `(?P<day>\\d{4}-\\d{2}-\\d{2})`, then a space, then the time. `[A-Z]+` is a word in capitals, and `.+` is the rest. With names in the pattern, `match.groupdict()` is the dictionary you need.",
      checks: [
        ["Splits a line", R`got = run(main=False).call("parse", "2026-03-14 09:26 ERROR disk is full").value
want = {"day": "2026-03-14", "time": "09:26", "level": "ERROR", "message": "disk is full"}
assert got == want, f"I got {got!r}."`],
        ["Refuses other lines", R`r = run(main=False)
for line in ("--- restarted ---", "", "2026-03-14 ERROR no time", "2026-03-14 09:26 error small letters", "x 2026-03-14 09:26 INFO not at the start"):
    got = r.call("parse", line).value
    assert got is None, f"{line!r} should give None. I got {got!r}."`]
      ] },
    { id: "regex-2", title: "Hide what is private",
      task: "Before a text goes to a colleague, private data has to go. Write `clean(text)`. Replace every email address with `[email]`, and every card number with `[card]` plus its last four digits, such as `[card 4242]`. A card number has 16 digits, in groups of four, with a space, a dash or nothing between the groups.",
      starter: R`import re


def clean(text):
    return text


if __name__ == "__main__":
    print(clean("Write to ada.l@mail.example.com, card 4242 4242 4242 4242."))
`,
      solution: R`import re


def clean(text):
    text = re.sub(r"[\w.+-]+@[\w-]+(\.[\w-]+)+", "[email]", text)
    return re.sub(r"\b(?:\d{4}[ -]?){3}(\d{4})\b", r"[card \1]", text)


if __name__ == "__main__":
    print(clean("Write to ada.l@mail.example.com, card 4242 4242 4242 4242."))`,
      hint: "`[ -]?` is perhaps a space or a dash. `(?:\\d{4}[ -]?){3}` is three groups, and `(?:` means that you do not want to catch them. In the replacement, `\\1` stands for the first group that you did catch.",
      checks: [
        ["Hides email addresses", R`r = run(main=False)
for t, want in (("Mail a.b+c@x-y.co.uk now", "Mail [email] now"), ("two: a@b.de, c@d.org!", "two: [email], [email]!"), ("me@example.com.", "[email].")):
    got = r.call("clean", t).value
    assert got == want, f"{t!r} became {got!r}."`],
        ["Hides card numbers", R`r = run(main=False)
for t in ("1111 2222 3333 4444", "1111-2222-3333-4444", "1111222233334444"):
    got = r.call("clean", f"card {t}, thanks").value
    assert got == "card [card 4444], thanks", f"{t!r} became {got!r}."`],
        ["Leaves the rest alone", R`t = "Call 555 1234 at 10:30, order 12345678. An @ is just a sign."
got = run(main=False).call("clean", t).value
assert got == t, f"There is nothing private in it, but I got {got!r}."`]
      ] }
  ],
  quiz: [
    { q: "What does `re.findall(r\"\\d+\", \"a1b22\")` return?", a: ["['1', '2', '2']", "['1', '22']", "[1, 22]"], c: 1, why: "`+` takes as many digits as it can. The results are always strings." },
    { q: "Which pattern matches a real dot?", a: ["`.`", "`\\.`", "`[^.]`"], c: 1, why: "A bare dot is any character. The backslash makes it an ordinary dot." },
    { q: "`re.search(pattern, text)` finds nothing. What do you get?", a: ["An empty string", "None", "An error"], c: 1, why: "So check it before you call `.group()`, or you get an AttributeError about `None`." }
  ]
},
{
  id: "binary", title: "Bytes and big files", short: "What is really inside a file", badge: "Byte reader",
  text: [
    "Every file is a row of bytes, numbers from 0 to 255. Text files are the friendly kind: Python turns bytes into letters for you, using an encoding, nearly always UTF-8. For pictures, music and zip files there are no letters, so open them with `\"rb\"` to read and `\"wb\"` to write. You then get a `bytes` object.",
    "Most binary formats begin with a signature. A PNG picture always starts with the same eight bytes, whatever its file name claims. After that come fields at fixed places. The module `struct` turns bytes into numbers and back: `struct.unpack(\">I\", four_bytes)` reads one whole number of four bytes, with the big end first.",
    "Big files need care too. `read()` loads everything into memory at once. A loop over the file, or over `csv.reader(file)`, takes one line at a time, so a file of 10 GB is no problem."
  ],
  example: R`import struct

word = "café"
data = word.encode("utf-8")
print(data, len(word), "letters,", len(data), "bytes")
print(list(data))
print(data.decode("utf-8"))

with open("score.bin", "wb") as file:
    file.write(struct.pack(">HI", 7, 123456))    # a small and a large number

with open("score.bin", "rb") as file:
    raw = file.read()

level, points = struct.unpack(">HI", raw)
print(len(raw), "bytes:", level, points)`,
  note: "`é` takes two bytes in UTF-8, so the word has more bytes than letters. In the pattern `>HI`, `H` is a number in two bytes and `I` one in four.",
  exercises: [
    { id: "binary-1", title: "What is this file?",
      task: "Write `kind(data)`. It looks at the first bytes and returns `png`, `jpeg`, `pdf`, `zip` or `unknown`. Then `png_size(data)` returns the width and height of a PNG as a tuple. The width is in bytes 16 to 19 and the height in bytes 20 to 23, each as `>I`. For anything that is not a PNG, raise a `ValueError`.",
      starter: R`import struct

SIGNATURES = {
    b"\x89PNG\r\n\x1a\n": "png",
    b"\xff\xd8\xff": "jpeg",
    b"%PDF": "pdf",
    b"PK\x03\x04": "zip",
}


def kind(data):
    pass


def png_size(data):
    pass


if __name__ == "__main__":
    start = b"\x89PNG\r\n\x1a\n" + b"\x00\x00\x00\rIHDR" + struct.pack(">II", 640, 480)
    print(kind(start), png_size(start))
    print(kind(b"Dear diary"))
`,
      solution: R`import struct

SIGNATURES = {
    b"\x89PNG\r\n\x1a\n": "png",
    b"\xff\xd8\xff": "jpeg",
    b"%PDF": "pdf",
    b"PK\x03\x04": "zip",
}


def kind(data):
    for signature, name in SIGNATURES.items():
        if data.startswith(signature):
            return name
    return "unknown"


def png_size(data):
    if kind(data) != "png":
        raise ValueError("this is not a PNG picture")
    return struct.unpack(">II", data[16:24])


if __name__ == "__main__":
    start = b"\x89PNG\r\n\x1a\n" + b"\x00\x00\x00\rIHDR" + struct.pack(">II", 640, 480)
    print(kind(start), png_size(start))
    print(kind(b"Dear diary"))`,
      hint: "Bytes have `startswith`, just like strings, and you can slice them: `data[16:24]` is eight bytes. `struct.unpack(\">II\", ...)` reads two numbers from those, and already returns a tuple.",
      checks: [
        ["Recognises each kind", R`r = run(main=False)
for d, want in ((b"\x89PNG\r\n\x1a\nxx", "png"), (b"\xff\xd8\xff\xe0", "jpeg"), (b"%PDF-1.7", "pdf"), (b"PK\x03\x04..", "zip"), (b"hello", "unknown"), (b"", "unknown"), (b"my %PDF", "unknown")):
    got = r.call("kind", d).value
    assert got == want, f"For {d!r} I got {got!r}. It should be {want}."`],
        ["Reads the size", R`import struct
d = b"\x89PNG\r\n\x1a\n" + b"\x00\x00\x00\rIHDR" + struct.pack(">II", 1920, 300) + b"more"
got = run(main=False).call("png_size", d).value
assert tuple(got or ()) == (1920, 300), f"For a picture of 1920 by 300 I got {got!r}."`],
        ["Refuses other files", R`f = run(main=False).vars["png_size"]
try: f(b"%PDF-1.7 and a lot of other bytes")
except ValueError: pass
else: raise AssertionError("png_size of a PDF should raise a ValueError.")`]
      ] },
    { id: "binary-2", title: "One row at a time",
      files: { "sales.csv": "city,item,amount\nOslo,tea,30\nLima,tea,12.5\nOslo,cake,20\nLima,cake,\nKyoto,tea,99\n" },
      task: "Write `totals(filename)`. It returns a dictionary with the total amount per city. Imagine that the file has a hundred million rows, so never hold them all: no `read()`, no `readlines()` and no `list()`. Some rows have no amount. Skip those.",
      starter: R`import csv


def totals(filename):
    pass


if __name__ == "__main__":
    print(totals("sales.csv"))
`,
      solution: R`import csv


def totals(filename):
    result = {}
    with open(filename, newline="", encoding="utf-8") as file:
        for row in csv.DictReader(file):
            if row["amount"]:
                city = row["city"]
                result[city] = result.get(city, 0) + float(row["amount"])
    return result


if __name__ == "__main__":
    print(totals("sales.csv"))`,
      hint: "`for row in csv.DictReader(file):` hands you one dictionary per row and forgets the last one. An empty amount is an empty string, which counts as false.",
      checks: [
        ["Adds up each city", R`got = run(main=False).call("totals", "sales.csv").value
assert got == {"Oslo": 50, "Lima": 12.5, "Kyoto": 99}, f"I got {got!r}."`],
        ["Works for another file", R`import os
open(os.path.join(folder, "b.csv"), "w").write("city,item,amount\nRome,x,\nParis,y,1\nParis,z,2\n")
got = run(main=False).call("totals", "b.csv").value
assert got in ({"Paris": 3}, {"Paris": 3, "Rome": 0}), f"I got {got!r}."`],
        ["Takes one row at a time", R`import ast
for n in ast.walk(ast.parse(source)):
    if isinstance(n, ast.Call):
        name = getattr(n.func, "attr", getattr(n.func, "id", ""))
        assert name not in ("read", "readlines", "list", "read_text"), f"{name}() loads everything at once. Loop over the reader instead."`]
      ] }
  ],
  quiz: [
    { q: "Which mode reads a photo?", a: ["\"r\"", "\"rb\"", "\"w\""], c: 1, why: "The `b` means bytes. Without it, Python tries to read the photo as text and fails." },
    { q: "What is `len(\"é\".encode(\"utf-8\"))`?", a: ["1", "2", "4"], c: 1, why: "In UTF-8, plain English letters take one byte. Others take two to four." },
    { q: "A file is called `cat.png`, but its first bytes are `%PDF`. What is it?", a: ["A picture", "A PDF", "Broken"], c: 1, why: "A name is only a label. The contents decide." }
  ]
},
{
  id: "sql", title: "Databases and SQL", short: "Ask questions of your data", badge: "Librarian",
  text: [
    "JSON files are fine until you have thousands of records, or two programs that write at once. A database is built for that. The data lives in tables, with columns of a fixed kind and one row per thing. You talk to it in SQL, a language older than Python and still everywhere.",
    "Four sentences do most of the work. `INSERT INTO books VALUES (...)` adds a row. `SELECT title FROM books WHERE year > 2000 ORDER BY title` asks. `UPDATE books SET year = 1999 WHERE id = 3` changes, and `DELETE FROM books WHERE id = 3` removes. Without the `WHERE`, the last two hit every row. Many people have learned that the hard way.",
    "Python comes with SQLite, a whole database in one file. Never build SQL by putting values into the text yourself. Write a `?` and pass the values separately. Otherwise someone can type SQL into your form and take over the database. That attack is called SQL injection, and it is still one of the most common."
  ],
  example: R`import sqlite3

conn = sqlite3.connect("library.db")
conn.execute("""
    CREATE TABLE books (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        year INTEGER
    )
""")

shelf = [("Emma", 1815), ("Dracula", 1897), ("Beloved", 1987)]
conn.executemany("INSERT INTO books (title, year) VALUES (?, ?)", shelf)
conn.commit()

for row in conn.execute("SELECT id, title FROM books WHERE year < ? ORDER BY year", (1900,)):
    print(row)

count = conn.execute("SELECT COUNT(*) FROM books").fetchone()[0]
print(count, "books in total")
conn.close()`,
  note: "Each row comes back as a tuple. The database gave every book an `id` by itself, because of `INTEGER PRIMARY KEY`. The comma in `(1900,)` makes it a tuple with one value.",
  exercises: [
    { id: "sql-1", title: "A film list",
      task: "Finish the three functions. `add(conn, title, year, stars)` stores a film and returns its new id, which is `cursor.lastrowid`. `best(conn, stars)` returns the titles of all films with at least that many stars, in order of the alphabet. `rate(conn, film_id, stars)` changes the stars of one film.",
      starter: R`import sqlite3


def setup(conn):
    conn.execute("""CREATE TABLE films (
        id INTEGER PRIMARY KEY, title TEXT NOT NULL, year INTEGER, stars INTEGER)""")


def add(conn, title, year, stars):
    pass


def best(conn, stars):
    pass


def rate(conn, film_id, stars):
    pass


if __name__ == "__main__":
    conn = sqlite3.connect(":memory:")    # a database that lives only while this runs
    setup(conn)
    alien = add(conn, "Alien", 1979, 4)
    add(conn, "Up", 2009, 5)
    add(conn, "Cats", 2019, 1)
    print(best(conn, 4))
    rate(conn, alien, 2)
    print(best(conn, 4))
`,
      solution: R`import sqlite3


def setup(conn):
    conn.execute("""CREATE TABLE films (
        id INTEGER PRIMARY KEY, title TEXT NOT NULL, year INTEGER, stars INTEGER)""")


def add(conn, title, year, stars):
    cursor = conn.execute(
        "INSERT INTO films (title, year, stars) VALUES (?, ?, ?)", (title, year, stars)
    )
    conn.commit()
    return cursor.lastrowid


def best(conn, stars):
    rows = conn.execute("SELECT title FROM films WHERE stars >= ? ORDER BY title", (stars,))
    return [title for (title,) in rows]


def rate(conn, film_id, stars):
    conn.execute("UPDATE films SET stars = ? WHERE id = ?", (stars, film_id))
    conn.commit()


if __name__ == "__main__":
    conn = sqlite3.connect(":memory:")    # a database that lives only while this runs
    setup(conn)
    alien = add(conn, "Alien", 1979, 4)
    add(conn, "Up", 2009, 5)
    add(conn, "Cats", 2019, 1)
    print(best(conn, 4))
    rate(conn, alien, 2)
    print(best(conn, 4))`,
      hint: "`cursor = conn.execute(\"INSERT ...\", (title, year, stars))`, then `return cursor.lastrowid`. A `SELECT` with one column still gives tuples, so use `[row[0] for row in rows]`.",
      checks: [
        ["Adds films and returns the id", R`import sqlite3
r = run(main=False); c = sqlite3.connect(":memory:"); r.call("setup", c)
ids = [r.call("add", c, "O'Hara", 2000, 3).value, r.call("add", c, "Up", 2009, 5).value]
rows = c.execute("SELECT title, year, stars FROM films").fetchall()
assert rows == [("O'Hara", 2000, 3), ("Up", 2009, 5)], f"The table holds {rows}."
assert ids == [1, 2], f"The ids should be 1 and 2. I got {ids}."`],
        ["Finds the best, sorted", R`import sqlite3
r = run(main=False); c = sqlite3.connect(":memory:"); r.call("setup", c)
c.executemany("INSERT INTO films (title, stars) VALUES (?, ?)", [("Z", 5), ("A", 4), ("M", 3)])
got = r.call("best", c, 4).value
assert got == ["A", "Z"], f"With A at 4 stars, M at 3 and Z at 5, best(4) gave {got!r}."`],
        ["Rates only that film", R`import sqlite3
r = run(main=False); c = sqlite3.connect(":memory:"); r.call("setup", c)
c.executemany("INSERT INTO films (title, stars) VALUES (?, ?)", [("Z", 5), ("A", 4)])
r.call("rate", c, 2, 1)
got = c.execute("SELECT title, stars FROM films").fetchall()
assert got == [("Z", 5), ("A", 1)], f"After rate(2, 1) the table holds {got}."`]
      ] },
    { id: "sql-2", title: "Close the hole",
      task: "This login works, but press Run: someone gets in as `admin` without the password. Their trick is in the text they type. Fix `login` so that it treats whatever people type as plain values.",
      starter: R`import sqlite3


def login(conn, name, code):
    """Return the name of the user, or None when the name or the code is wrong."""
    sql = f"SELECT name FROM users WHERE name = '{name}' AND code = '{code}'"
    row = conn.execute(sql).fetchone()
    return row[0] if row else None


if __name__ == "__main__":
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE users (name TEXT, code TEXT)")
    conn.execute("INSERT INTO users VALUES ('admin', 'x7k2')")
    print("With the code:", login(conn, "admin", "x7k2"))
    print("With a guess:", login(conn, "admin", "1234"))
    print("With a trick:", login(conn, "admin' --", ""))
`,
      solution: R`import sqlite3


def login(conn, name, code):
    """Return the name of the user, or None when the name or the code is wrong."""
    sql = "SELECT name FROM users WHERE name = ? AND code = ?"
    row = conn.execute(sql, (name, code)).fetchone()
    return row[0] if row else None


if __name__ == "__main__":
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE users (name TEXT, code TEXT)")
    conn.execute("INSERT INTO users VALUES ('admin', 'x7k2')")
    print("With the code:", login(conn, "admin", "x7k2"))
    print("With a guess:", login(conn, "admin", "1234"))
    print("With a trick:", login(conn, "admin' --", ""))`,
      hint: "In SQL, `--` starts a comment, so the trick cuts off the part that checks the code. Take the `f` and the quotes away, write `name = ? AND code = ?`, and pass `(name, code)` as the second argument of `execute`.",
      checks: [
        ["The right code still works", R`import sqlite3
c = sqlite3.connect(":memory:"); c.execute("CREATE TABLE users (name TEXT, code TEXT)"); c.execute("INSERT INTO users VALUES ('O''Neil', 'a')")
got = run(main=False).call("login", c, "O'Neil", "a").value
assert got == "O'Neil", f"O'Neil with the right code got {got!r}. An apostrophe is normal in a name."`],
        ["The tricks do not", R`import sqlite3
r = run(main=False)
c = sqlite3.connect(":memory:"); c.execute("CREATE TABLE users (name TEXT, code TEXT)"); c.execute("INSERT INTO users VALUES ('admin', 'a')")
for name, code in (("admin' --", ""), ("admin", "' OR '1'='1"), ("admin", "b"), ("x' OR 1=1 --", "")):
    got = r.call("login", c, name, code).value
    assert got is None, f"login({name!r}, {code!r}) let someone in as {got}."`]
      ] }
  ],
  quiz: [
    { q: "What does `DELETE FROM users` do?", a: ["Asks which user", "Deletes every user", "Deletes the first user"], c: 1, why: "Without a `WHERE`, it means all rows. Try the same `WHERE` with a `SELECT` first." },
    { q: "Why write `?` instead of an f-string?", a: ["It is shorter", "Typed text can never become SQL", "SQLite cannot read f-strings"], c: 1, why: "The database gets the command and the values separately, so a value stays a value." },
    { q: "You insert a row and close the program, but the row is gone. What did you forget?", a: ["`conn.commit()`", "`ORDER BY`", "`SELECT`"], c: 0, why: "Changes wait in a transaction until you commit. `with conn:` does it for you." }
  ]
},
{
  id: "joins", title: "Tables that belong together", short: "Joins, groups and transactions", badge: "Matchmaker",
  text: [
    "Say each fact once. If an author has three books, do not write the author's name in three rows. Give authors a table of their own, and store only the author's `id` with each book. That column is called a foreign key. Now a name changes in one place.",
    "`JOIN` puts the tables back together when you ask: `SELECT title, name FROM books JOIN authors ON authors.id = books.author_id`. A plain `JOIN` drops authors without books. `LEFT JOIN` keeps every row of the first table. With `GROUP BY` you get one result row per group, and `COUNT`, `SUM` and `AVG` work on each group.",
    "Some changes only make sense together. Money that leaves one account must arrive in another. A transaction is all or nothing. In Python, `with conn:` starts one, commits at the end, and undoes everything if an error happens inside."
  ],
  example: R`import sqlite3

conn = sqlite3.connect(":memory:")
conn.executescript("""
    CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT);
    CREATE TABLE books (title TEXT, author_id INTEGER REFERENCES authors(id));
    INSERT INTO authors VALUES (1, 'Austen'), (2, 'Stoker'), (3, 'Nobody');
    INSERT INTO books VALUES ('Emma', 1), ('Dracula', 2), ('Persuasion', 1);
""")

print("Together:")
for title, name in conn.execute("""
    SELECT title, name FROM books
    JOIN authors ON authors.id = books.author_id
    ORDER BY title"""):
    print(f"  {title} by {name}")

print("Counted:")
for name, count in conn.execute("""
    SELECT name, COUNT(title) FROM authors
    LEFT JOIN books ON books.author_id = authors.id
    GROUP BY authors.id"""):
    print(f"  {name}: {count}")`,
  note: "Change `LEFT JOIN` to `JOIN` in the second question, and Nobody disappears.",
  exercises: [
    { id: "joins-1", title: "What customers spend",
      task: "Write `spending(conn)`. It returns a list of tuples `(name, total)` for every customer, highest total first. People with the same total come in order of the alphabet. A customer without orders has a total of 0. Let the database do the work, in one `SELECT`.",
      starter: R`import sqlite3


def spending(conn):
    pass


if __name__ == "__main__":
    conn = sqlite3.connect(":memory:")
    conn.executescript("""
        CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
        CREATE TABLE orders (customer_id INTEGER, amount REAL);
        INSERT INTO customers VALUES (1, 'Ada'), (2, 'Sam'), (3, 'Noor');
        INSERT INTO orders VALUES (1, 20), (3, 45), (1, 15);
    """)
    for name, total in spending(conn):
        print(name, total)
`,
      solution: R`import sqlite3


def spending(conn):
    return conn.execute("""
        SELECT name, COALESCE(SUM(amount), 0) AS total
        FROM customers
        LEFT JOIN orders ON orders.customer_id = customers.id
        GROUP BY customers.id
        ORDER BY total DESC, name
    """).fetchall()


if __name__ == "__main__":
    conn = sqlite3.connect(":memory:")
    conn.executescript("""
        CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
        CREATE TABLE orders (customer_id INTEGER, amount REAL);
        INSERT INTO customers VALUES (1, 'Ada'), (2, 'Sam'), (3, 'Noor');
        INSERT INTO orders VALUES (1, 20), (3, 45), (1, 15);
    """)
    for name, total in spending(conn):
        print(name, total)`,
      hint: "Start from `customers LEFT JOIN orders`, so that nobody is lost. The sum of nothing is `NULL`, which Python shows as `None`. `COALESCE(SUM(amount), 0)` turns that into 0. Then `ORDER BY total DESC, name`.",
      checks: [
        ["Adds up, highest first", R`import sqlite3
c = sqlite3.connect(":memory:")
c.executescript("CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE orders (customer_id INTEGER, amount REAL); INSERT INTO customers VALUES (1,'A'),(2,'B'); INSERT INTO orders VALUES (1,5),(2,4),(2,4);")
got = [tuple(x) for x in run(main=False).call("spending", c).value or []]
assert got == [("B", 8), ("A", 5)], f"I got {got}."`],
        ["Keeps people without orders, and sorts names", R`import sqlite3
c = sqlite3.connect(":memory:")
c.executescript("CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE orders (customer_id INTEGER, amount REAL); INSERT INTO customers VALUES (1,'Zoe'),(2,'Bo'),(3,'Al'); INSERT INTO orders VALUES (1,5);")
got = [tuple(x) for x in run(main=False).call("spending", c).value or []]
assert got == [("Zoe", 5), ("Al", 0), ("Bo", 0)], f"I got {got}."`],
        ["Two people can share a name", R`import sqlite3
c = sqlite3.connect(":memory:")
c.executescript("CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE orders (customer_id INTEGER, amount REAL); INSERT INTO customers VALUES (1,'Ada'),(2,'Ada'); INSERT INTO orders VALUES (1,5),(2,7);")
got = [tuple(x) for x in run(main=False).call("spending", c).value or []]
assert got == [("Ada", 7), ("Ada", 5)], f"Two different customers called Ada gave {got}. Group by the id, not by the name."`]
      ] },
    { id: "joins-2", title: "All or nothing",
      task: "Write `transfer(conn, sender, receiver, amount)`. It moves money between two accounts. The table refuses a balance below zero with an `sqlite3.IntegrityError`. If anything goes wrong, neither account may change, and the error should reach the caller. A receiver that does not exist should raise a `ValueError`.",
      starter: R`import sqlite3


def transfer(conn, sender, receiver, amount):
    conn.execute("UPDATE accounts SET balance = balance + ? WHERE name = ?", (amount, receiver))
    conn.execute("UPDATE accounts SET balance = balance - ? WHERE name = ?", (amount, sender))
    conn.commit()


if __name__ == "__main__":
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE accounts (name TEXT PRIMARY KEY, balance INTEGER CHECK (balance >= 0))")
    conn.execute("INSERT INTO accounts VALUES ('ada', 100), ('sam', 0)")
    conn.commit()
    transfer(conn, "ada", "sam", 30)
    try:
        transfer(conn, "ada", "sam", 500)
    except sqlite3.IntegrityError:
        print("Not enough money")
    print(conn.execute("SELECT * FROM accounts").fetchall())
`,
      solution: R`import sqlite3


def transfer(conn, sender, receiver, amount):
    with conn:
        changed = conn.execute(
            "UPDATE accounts SET balance = balance + ? WHERE name = ?", (amount, receiver)
        )
        if changed.rowcount == 0:
            raise ValueError(f"there is no account called {receiver}")
        conn.execute("UPDATE accounts SET balance = balance - ? WHERE name = ?", (amount, sender))


if __name__ == "__main__":
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE accounts (name TEXT PRIMARY KEY, balance INTEGER CHECK (balance >= 0))")
    conn.execute("INSERT INTO accounts VALUES ('ada', 100), ('sam', 0)")
    conn.commit()
    transfer(conn, "ada", "sam", 30)
    try:
        transfer(conn, "ada", "sam", 500)
    except sqlite3.IntegrityError:
        print("Not enough money")
    print(conn.execute("SELECT * FROM accounts").fetchall())`,
      hint: "Put both updates inside `with conn:` and drop the `commit()`. The result of `execute` has a `rowcount`: how many rows changed. If that is 0 for the receiver, raise the `ValueError` inside the `with`, and everything is undone.",
      checks: [
        ["Moves the money", R`import sqlite3
c = sqlite3.connect(":memory:"); c.execute("CREATE TABLE accounts (name TEXT PRIMARY KEY, balance INTEGER CHECK (balance >= 0))"); c.execute("INSERT INTO accounts VALUES ('a', 50), ('b', 1)"); c.commit()
run(main=False).call("transfer", c, "a", "b", 50); c.rollback()
got = c.execute("SELECT * FROM accounts").fetchall()
assert got == [("a", 0), ("b", 51)], f"After moving 50 from a (50) to b (1), the table holds {got}. Was it committed?"`],
        ["Undoes both when there is too little", R`import sqlite3
c = sqlite3.connect(":memory:"); c.execute("CREATE TABLE accounts (name TEXT PRIMARY KEY, balance INTEGER CHECK (balance >= 0))"); c.execute("INSERT INTO accounts VALUES ('a', 50), ('b', 1)"); c.commit()
try: run(main=False).vars["transfer"](c, "a", "b", 51)
except sqlite3.IntegrityError: pass
else: raise AssertionError("The IntegrityError should reach the caller.")
got = c.execute("SELECT * FROM accounts").fetchall()
assert got == [("a", 50), ("b", 1)], f"Money appeared from nowhere: {got}."`],
        ["Refuses an unknown receiver", R`import sqlite3
c = sqlite3.connect(":memory:"); c.execute("CREATE TABLE accounts (name TEXT PRIMARY KEY, balance INTEGER CHECK (balance >= 0))"); c.execute("INSERT INTO accounts VALUES ('a', 50)"); c.commit()
try: run(main=False).vars["transfer"](c, "a", "ghost", 10)
except ValueError: pass
else: raise AssertionError("Sending to ghost should raise a ValueError.")
got = c.execute("SELECT * FROM accounts").fetchall()
assert got == [("a", 50)], f"The money left, but arrived nowhere: {got}."`]
      ] }
  ],
  quiz: [
    { q: "Which join also shows customers without orders?", a: ["`customers JOIN orders`", "`customers LEFT JOIN orders`", "Both"], c: 1, why: "`LEFT JOIN` keeps every row of the table on the left, and fills the gaps with `NULL`." },
    { q: "Why store an author's id with a book, and not the name?", a: ["Numbers look tidier", "A name then lives in one place only", "SQL cannot compare names"], c: 1, why: "Copies drift apart. With one place to change, they cannot." },
    { q: "An error happens inside `with conn:`. What does the database look like?", a: ["Half of the changes are in", "As it was before the block", "It is locked for good"], c: 1, why: "The transaction is rolled back, so it is all or nothing." }
  ]
},
{
  id: "orm", title: "Objects and tables", short: "What an ORM does for you", badge: "Interpreter",
  text: [
    "Your program thinks in objects, and the database in rows. Someone has to translate. If you do it all over the program, every new column means a hunt. So keep the SQL in one place: a class with methods such as `add`, `get` and `all`, which takes objects and gives objects back.",
    "An ORM, short for object-relational mapper, is a library that writes this translation for you. You describe a class, and it makes the tables and the SQL. SQLAlchemy is the best known one for Python, and Django has its own.",
    "An ORM saves a lot of typing, but it does not save you from knowing SQL. When a page is slow, you need to see which questions your code asks. A classic mistake is one query for a list, and then one more for every item in it. To understand what an ORM does, you will now build a tiny one."
  ],
  samples: [
    { title: "The same thing with SQLAlchemy", python: true, text: "This does not run in the page. On your own computer, install it with `pip install sqlalchemy`.", code: R`from sqlalchemy import create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Note(Base):
    __tablename__ = "notes"
    id: Mapped[int] = mapped_column(primary_key=True)
    text: Mapped[str]


engine = create_engine("sqlite:///notes.db")
Base.metadata.create_all(engine)

with Session(engine) as session:
    session.add(Note(text="Buy milk"))
    session.commit()
    for note in session.scalars(select(Note)):
        print(note.id, note.text)` }
  ],
  example: R`import sqlite3
from dataclasses import dataclass, fields


@dataclass
class Note:
    text: str
    done: bool = False


print([field.name for field in fields(Note)])

conn = sqlite3.connect(":memory:")
conn.row_factory = sqlite3.Row    # rows that also know their column names
conn.execute("CREATE TABLE notes (text TEXT, done INTEGER)")
conn.execute("INSERT INTO notes VALUES (?, ?)", ("Buy milk", False))

row = conn.execute("SELECT * FROM notes").fetchone()
print(row["text"], dict(row))

note = Note(**row)
print(note)`,
  note: "`fields` looks inside a data class, and `Note(**row)` passes each column as a named argument. Those two tricks are the heart of every ORM.",
  exercises: [
    { id: "orm-1", title: "A store for tasks",
      task: "Finish `TaskStore`. `add(task)` saves a new task and sets its `id`. `get(task_id)` returns a `Task`, or `None`. `save(task)` writes the changes to an existing one. `todo()` returns the tasks that are not done, in the order of their ids. `done` should be a real `True` or `False`.",
      starter: R`import sqlite3
from dataclasses import dataclass


@dataclass
class Task:
    title: str
    done: bool = False
    id: int | None = None


class TaskStore:
    def __init__(self, filename):
        self.conn = sqlite3.connect(filename)
        self.conn.row_factory = sqlite3.Row
        self.conn.execute(
            "CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY, title TEXT, done INTEGER)"
        )

    def add(self, task):
        pass

    def get(self, task_id):
        pass

    def save(self, task):
        pass

    def todo(self):
        pass


if __name__ == "__main__":
    store = TaskStore(":memory:")
    milk = Task("Buy milk")
    store.add(milk)
    store.add(Task("Call Sam"))
    print(milk)
    milk.done = True
    store.save(milk)
    print(store.get(1))
    print(store.todo())
`,
      solution: R`import sqlite3
from dataclasses import dataclass


@dataclass
class Task:
    title: str
    done: bool = False
    id: int | None = None


class TaskStore:
    def __init__(self, filename):
        self.conn = sqlite3.connect(filename)
        self.conn.row_factory = sqlite3.Row
        self.conn.execute(
            "CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY, title TEXT, done INTEGER)"
        )

    def _task(self, row):
        return Task(row["title"], bool(row["done"]), row["id"])

    def add(self, task):
        with self.conn:
            cursor = self.conn.execute(
                "INSERT INTO tasks (title, done) VALUES (?, ?)", (task.title, task.done)
            )
        task.id = cursor.lastrowid

    def get(self, task_id):
        row = self.conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
        return self._task(row) if row else None

    def save(self, task):
        with self.conn:
            self.conn.execute(
                "UPDATE tasks SET title = ?, done = ? WHERE id = ?", (task.title, task.done, task.id)
            )

    def todo(self):
        rows = self.conn.execute("SELECT * FROM tasks WHERE done = 0 ORDER BY id")
        return [self._task(row) for row in rows]


if __name__ == "__main__":
    store = TaskStore(":memory:")
    milk = Task("Buy milk")
    store.add(milk)
    store.add(Task("Call Sam"))
    print(milk)
    milk.done = True
    store.save(milk)
    print(store.get(1))
    print(store.todo())`,
      hint: "Write one helper that turns a row into a `Task`, and use it in `get` and `todo`. SQLite stores `True` as 1, so wrap it in `bool()` on the way back. After an insert, `cursor.lastrowid` is the new id.",
      checks: [
        ["Adds and gets", R`r = run(main=False); T = r.vars["Task"]; s = r.call("TaskStore", ":memory:").value
t = T("a"); s.add(t); u = T("b", True); s.add(u)
assert (t.id, u.id) == (1, 2), f"After add, the ids are {t.id} and {u.id}. They should be 1 and 2."
got = s.get(2)
assert got == T("b", True, 2) and got.done is True, f"get(2) gave {got!r}."
assert s.get(99) is None, "An unknown id should give None."`],
        ["Saves changes to one task only", R`r = run(main=False); T = r.vars["Task"]; s = r.call("TaskStore", ":memory:").value
a, b = T("a"), T("b"); s.add(a); s.add(b)
b.title, b.done = "B", True; s.save(b)
assert (s.get(1), s.get(2)) == (T("a", False, 1), T("B", True, 2)), f"I got {s.get(1)!r} and {s.get(2)!r}."`],
        ["Lists what is left to do", R`r = run(main=False); T = r.vars["Task"]; s = r.call("TaskStore", ":memory:").value
for t in (T("a"), T("b", True), T("c")): s.add(t)
got = s.todo()
assert got == [T("a", False, 1), T("c", False, 3)], f"I got {got!r}."`],
        ["Remembers after a restart", R`import os
r = run(main=False); f = os.path.join(folder, "t.db")
r.call("TaskStore", f).value.add(r.vars["Task"]("stay"))
got = r.call("TaskStore", f).value.get(1)
assert got and got.title == "stay", "A second store on the same file did not find the task. Was it committed?"`]
      ] }
  ],
  quiz: [
    { q: "What does an ORM translate between?", a: ["Python and JavaScript", "Objects and rows", "SQL and JSON"], c: 1, why: "You work with objects, and it writes the SQL." },
    { q: "A page shows 50 posts and runs 51 queries. What happened?", a: ["That is normal", "One query for the list, and one more per post", "The database is broken"], c: 1, why: "It is known as the N+1 problem. A `JOIN` answers it with a single query." },
    { q: "Why keep all SQL for tasks in one class?", a: ["It runs faster", "A new column changes one place", "SQLite demands it"], c: 1, why: "The rest of the program only knows `add`, `get` and `save`." }
  ]
},
{
  id: "inventory", project: true, title: "Stock keeper", short: "Project: a database for a small shop", badge: "Shopkeeper",
  text: [
    "A shop needs to know what is on the shelf, what was sold, and what to order. Two tables do it: products, and the sales that point to them. This is a small version of the systems that run real shops."
  ],
  steps: [
    "`add_product(name, price, stock)` stores a product. A name that exists already raises a `ValueError`.",
    "`sell(name, count)` lowers the stock and records the sale with the price of that moment, together or not at all. An unknown product, a count below 1, or too little stock raises a `ValueError`.",
    "`stock(name)` returns how many there are.",
    "`low(limit)` returns the names of products with fewer than `limit` left, the lowest stock first.",
    "`report()` returns a list of `(name, sold, income)` for every product that was sold, highest income first."
  ],
  exercises: [
    { id: "inventory-1", title: "Build the stock keeper", points: 60,
      task: "The tables are ready. Finish the methods, and let SQL do the counting.",
      starter: R`import sqlite3


class Shop:
    def __init__(self, filename):
        self.conn = sqlite3.connect(filename)
        self.conn.executescript("""
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY,
                name TEXT UNIQUE NOT NULL,
                price REAL NOT NULL,
                stock INTEGER NOT NULL CHECK (stock >= 0)
            );
            CREATE TABLE IF NOT EXISTS sales (
                product_id INTEGER REFERENCES products(id),
                count INTEGER NOT NULL,
                price REAL NOT NULL
            );
        """)

    def add_product(self, name, price, stock):
        pass

    def stock(self, name):
        pass

    def sell(self, name, count):
        pass

    def low(self, limit):
        pass

    def report(self):
        pass


if __name__ == "__main__":
    shop = Shop("shop.db")
    shop.add_product("tea", 4.5, 20)
    shop.add_product("mug", 9, 3)
    shop.sell("tea", 5)
    shop.sell("mug", 2)
    print("Tea left:", shop.stock("tea"))
    print("Order soon:", shop.low(5))
    print("Sales:", shop.report())
`,
      solution: R`import sqlite3


class Shop:
    def __init__(self, filename):
        self.conn = sqlite3.connect(filename)
        self.conn.executescript("""
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY,
                name TEXT UNIQUE NOT NULL,
                price REAL NOT NULL,
                stock INTEGER NOT NULL CHECK (stock >= 0)
            );
            CREATE TABLE IF NOT EXISTS sales (
                product_id INTEGER REFERENCES products(id),
                count INTEGER NOT NULL,
                price REAL NOT NULL
            );
        """)

    def _find(self, name):
        row = self.conn.execute(
            "SELECT id, price, stock FROM products WHERE name = ?", (name,)
        ).fetchone()
        if row is None:
            raise ValueError(f"there is no product called {name}")
        return row

    def add_product(self, name, price, stock):
        try:
            with self.conn:
                self.conn.execute(
                    "INSERT INTO products (name, price, stock) VALUES (?, ?, ?)", (name, price, stock)
                )
        except sqlite3.IntegrityError:
            raise ValueError(f"cannot add {name}: it exists, or a value is missing") from None

    def stock(self, name):
        return self._find(name)[2]

    def sell(self, name, count):
        product_id, price, stock = self._find(name)
        if count < 1 or count > stock:
            raise ValueError(f"cannot sell {count} of {name}, there are {stock}")
        with self.conn:
            self.conn.execute("UPDATE products SET stock = stock - ? WHERE id = ?", (count, product_id))
            self.conn.execute("INSERT INTO sales VALUES (?, ?, ?)", (product_id, count, price))

    def low(self, limit):
        rows = self.conn.execute(
            "SELECT name FROM products WHERE stock < ? ORDER BY stock, name", (limit,)
        )
        return [name for (name,) in rows]

    def report(self):
        return self.conn.execute("""
            SELECT name, SUM(sales.count), SUM(sales.count * sales.price) AS income
            FROM sales JOIN products ON products.id = sales.product_id
            GROUP BY products.id
            ORDER BY income DESC
        """).fetchall()


if __name__ == "__main__":
    shop = Shop("shop.db")
    shop.add_product("tea", 4.5, 20)
    shop.add_product("mug", 9, 3)
    shop.sell("tea", 5)
    shop.sell("mug", 2)
    print("Tea left:", shop.stock("tea"))
    print("Order soon:", shop.low(5))
    print("Sales:", shop.report())`,
      hint: "Write a helper that finds a product by name, or raises the `ValueError`. `UNIQUE` makes the database refuse a second product with the same name. Catch that `sqlite3.IntegrityError` and raise a `ValueError` instead. In `sell`, both changes go inside one `with self.conn:`.",
      checks: [
        ["Keeps products and stock", R`s = run(main=False).call("Shop", ":memory:").value
s.add_product("tea", 4, 20)
assert s.stock("tea") == 20, f"stock gave {s.stock('tea')!r}."
try: s.add_product("tea", 5, 1)
except ValueError: pass
else: raise AssertionError("A second product called tea should raise a ValueError.")`],
        ["Sells, and records it", R`s = run(main=False).call("Shop", ":memory:").value
s.add_product("tea", 4, 20); s.add_product("mug", 9, 5); s.add_product("hat", 1, 1)
s.sell("tea", 5); s.sell("tea", 1); s.sell("mug", 3)
assert (s.stock("tea"), s.stock("mug")) == (14, 2), f"The stock is {s.stock('tea')} and {s.stock('mug')}. It should be 14 and 2."
got = [tuple(x) for x in s.report()]
assert got == [("mug", 3, 27), ("tea", 6, 24)], f"The report is {got}."`],
        ["Refuses impossible sales, and changes nothing", R`s = run(main=False).call("Shop", ":memory:").value
s.add_product("tea", 4, 2)
for name, n in (("tea", 3), ("tea", 0), ("tea", -1), ("ghost", 1)):
    try: s.sell(name, n)
    except ValueError: pass
    else: raise AssertionError(f"sell({name!r}, {n}) should raise a ValueError.")
assert s.stock("tea") == 2 and s.report() == [], f"After refused sales, the stock is {s.stock('tea')} and the report {s.report()}."`],
        ["Warns when stock is low", R`s = run(main=False).call("Shop", ":memory:").value
for n, k in (("a", 5), ("b", 1), ("c", 4)): s.add_product(n, 1, k)
got = s.low(5)
assert got == ["b", "c"], f"With a at 5, b at 1 and c at 4, low(5) gave {got!r}."`],
        ["Old sales keep their old price, also after a restart", R`import os
r = run(main=False); f = os.path.join(folder, "s.db"); s = r.call("Shop", f).value
s.add_product("tea", 4, 9); s.sell("tea", 1)
with s.conn: s.conn.execute("UPDATE products SET price = 100")
got = [tuple(x) for x in r.call("Shop", f).value.report()]
assert got == [("tea", 1, 4)], f"Tea was sold at 4 and costs 100 now. The report says {got}."`]
      ] }
  ],
  extra: "Keep going: add `restock(name, count)`, and a date to each sale. Then ask for the income per month."
},
{
  id: "flask", title: "Your first web app", short: "Answer a browser with Flask", badge: "Webmaster",
  text: [
    "When you open a page, your browser sends a request, such as `GET /about`, and a server sends a response: a status number and some text. A web app is a program that turns requests into responses. Flask is a small library for exactly that.",
    "You make an app with `Flask(__name__)`, and write a function for each address. The line `@app.route(\"/about\")` above a function ties them together. Whatever the function returns goes to the browser, usually as HTML. A part in angle brackets is a variable: `/hello/<name>` passes `name` to your function, and `<int:number>` takes whole numbers only.",
    "On your own computer, `app.run(debug=True)` starts a server that you visit at `localhost:5000`. Here, the same line opens a small browser under your code. It is real Flask in both cases. What follows the `?` in an address, such as `/search?q=tea`, is in `request.args`."
  ],
  example: R`from flask import Flask, request

app = Flask(__name__)


@app.route("/")
def home():
    return """
        <h1>Hello!</h1>
        <p>This page comes from Python.</p>
        <p><a href="/hello/Ada">Greet Ada</a> or <a href="/add?a=2&b=40">add two numbers</a></p>
    """


@app.route("/hello/<name>")
def hello(name):
    print("Someone greets", name)
    return f"<h1>Hello, {name}!</h1><a href='/'>Back</a>"


@app.route("/add")
def add():
    a = int(request.args.get("a", 0))
    b = int(request.args.get("b", 0))
    return f"{a} + {b} = {a + b}"


if __name__ == "__main__":
    app.run(debug=True)`,
  note: "Press Run, then click the links or type an address, such as `/hello/you`. Try `/add?a=2&b=x` too: under the page you see what went wrong and in which line.",
  exercises: [
    { id: "flask-1", title: "A site with three pages",
      task: "Write three views. `/` shows a heading `Welcome` and a link to `/about`. `/about` contains the word `Python`. `/square/<number>` takes a whole number and answers with text such as `7 squared is 49`.",
      starter: R`from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "Nothing here yet"


if __name__ == "__main__":
    app.run(debug=True)
`,
      solution: R`from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return '<h1>Welcome</h1><p><a href="/about">About this site</a></p>'


@app.route("/about")
def about():
    return "<h1>About</h1><p>Made with Python and Flask.</p>"


@app.route("/square/<int:number>")
def square(number):
    return f"{number} squared is {number * number}"


if __name__ == "__main__":
    app.run(debug=True)`,
      hint: "Each page is a function with its own `@app.route(...)` above it, and each function needs its own name. With `<int:number>` you get a real number, and Flask answers 404 to anything else.",
      checks: [
        ["The home page welcomes, and links to /about", R`p = run(main=False).web().get("/")
assert p.status_code == 200 and "Welcome" in p.text, f"/ answered {p.status} with {p.text[:80]!r}."
import re
assert re.search(r"""<a\s[^>]*href=["']?/about""", p.text), "I could not find a link to /about."`],
        ["/about mentions Python", R`p = run(main=False).web().get("/about")
assert p.status_code == 200, f"/about answered {p.status}."
assert "Python" in p.text, "The word Python is not on the page."`],
        ["/square works for whole numbers", R`v = run(main=False).web()
for n in (7, 12):
    p = v.get(f"/square/{n}")
    assert f"{n} squared is {n * n}" in p.text, f"/square/{n} answered {p.text[:80]!r}."
assert v.get("/square/cat").status_code == 404, "/square/cat should be a 404. Use <int:number> in the route."`]
      ] },
    { id: "flask-2", title: "Search the shelf",
      task: "Write the view `/search`. It reads `q` from the address, as in `/search?q=an`, and lists every book whose title contains it, whatever the capitals, each in its own `<li>`. When nothing fits, or `q` is missing or empty, the page says `No books found`.",
      starter: R`from flask import Flask, request

app = Flask(__name__)
BOOKS = ["Emma", "Dracula", "Jane Eyre", "Animal Farm"]


@app.route("/")
def home():
    return '<form action="/search"><input name="q" placeholder="Title"> <button>Search</button></form>'


# add the view for /search


if __name__ == "__main__":
    app.run(debug=True)
`,
      solution: R`from flask import Flask, request

app = Flask(__name__)
BOOKS = ["Emma", "Dracula", "Jane Eyre", "Animal Farm"]


@app.route("/")
def home():
    return '<form action="/search"><input name="q" placeholder="Title"> <button>Search</button></form>'


@app.route("/search")
def search():
    q = request.args.get("q", "").lower()
    found = [book for book in BOOKS if q and q in book.lower()]
    if not found:
        return "No books found"
    return "<ul>" + "".join(f"<li>{book}</li>" for book in found) + "</ul>"


if __name__ == "__main__":
    app.run(debug=True)`,
      hint: "`request.args.get(\"q\", \"\")` gives an empty string when `q` is missing. Every text contains the empty string, so check for that first.",
      checks: [
        ["Finds books", R`v = run(main=False).web()
p = v.get("/search?q=AN")
assert p.status_code == 200, f"/search answered {p.status}."
assert p.text.count("<li>") == 2 and "Jane Eyre" in p.text and "Animal Farm" in p.text, f"/search?q=AN answered {p.text!r}."`],
        ["Says so when there are none", R`v = run(main=False).web()
for path in ("/search?q=zebra", "/search?q=", "/search"):
    p = v.get(path)
    assert "No books found" in p.text, f"{path} answered {p.text[:90]!r}."`]
      ] }
  ],
  quiz: [
    { q: "What does `@app.route(\"/shop\")` do?", a: ["Opens /shop in the browser", "Ties the function below to that address", "Creates a file called shop"], c: 1, why: "When a request for `/shop` arrives, Flask calls the function and sends back what it returns." },
    { q: "Where is `tea` in `/search?q=tea`?", a: ["`request.args[\"q\"]`", "`request.form[\"q\"]`", "In the parameter `q` of the function"], c: 0, why: "Everything after the `?` is in `request.args`. `request.form` holds what a form posts." },
    { q: "A visitor opens an address that has no route. What do they get?", a: ["The home page", "404 Not Found", "500 Internal Server Error"], c: 1, why: "404 means that there is nothing at this address. 500 means that your code crashed." }
  ]
},
{
  id: "forms", title: "Templates and forms", short: "Proper pages, and people who type", badge: "Page maker",
  text: [
    "HTML inside Python strings gets messy fast. A template is an HTML file in the folder `templates`, with gaps for Python to fill. `render_template(\"home.html\", notes=notes)` fills them in. In the template, `{{ note }}` shows a value, and `{% for note in notes %} ... {% endfor %}` repeats a part.",
    "Templates also protect you. If someone types `<script>` into a form and you put it straight into the page, the browsers of all your visitors run it. This attack is called cross-site scripting. `{{ }}` escapes the text, so that it shows up as harmless letters.",
    "A form with `method=\"post\"` sends its fields in `request.form`. A view must allow that with `methods=[\"GET\", \"POST\"]`. After you store something, answer with `redirect(...)` to a normal page. Otherwise a reload sends the form a second time, and there are two orders."
  ],
  files: { "templates/list.html": R`<h1>Shopping list</h1>
<ul>
{% for item in items %}
  <li>{{ loop.index }}. {{ item }}</li>
{% else %}
  <li>Nothing yet</li>
{% endfor %}
</ul>
<form method="post">
  <input name="item" placeholder="What do you need?">
  <button>Add</button>
</form>
` },
  example: R`from flask import Flask, redirect, render_template, request

app = Flask(__name__)
items = ["milk"]


@app.route("/", methods=["GET", "POST"])
def shopping():
    if request.method == "POST":
        item = request.form["item"].strip()
        if item:
            items.append(item)
        return redirect("/")
    return render_template("list.html", items=items)


if __name__ == "__main__":
    app.run(debug=True)`,
  note: "The template `templates/list.html` is a heading, a loop over `items` and a form. Add something, and watch the line under the page: first a 302, which is the redirect, then a normal 200. Then add `<b>bold</b>` and see how the template keeps it harmless.",
  exercises: [
    { id: "forms-1", title: "A guest book",
      files: { "templates/book.html": R`<h1>Guest book</h1>
{% if error %}<p class="error">{{ error }}</p>{% endif %}
<form method="post" action="/sign">
  <input name="name" placeholder="Your name">
  <input name="text" placeholder="Your message">
  <button>Sign</button>
</form>
{% for entry in entries %}
<p><b>{{ entry.name }}</b>: {{ entry.text }}</p>
{% endfor %}
` },
      task: "The template is ready. It needs `entries`, a list of dictionaries with `name` and `text`, and perhaps an `error`. Write the home page, with the newest entry first. Then write `/sign`, which only takes POST. It stores the entry and redirects to `/`. When the name or the text is empty, show the page again with the error `Please fill in both fields` and the status 400.",
      starter: R`from flask import Flask, redirect, render_template, request

app = Flask(__name__)
entries = []


@app.route("/")
def home():
    return render_template("book.html", entries=[])


@app.route("/sign")
def sign():
    pass


if __name__ == "__main__":
    app.run(debug=True)
`,
      solution: R`from flask import Flask, redirect, render_template, request

app = Flask(__name__)
entries = []


@app.route("/")
def home():
    return render_template("book.html", entries=entries)


@app.route("/sign", methods=["POST"])
def sign():
    name = request.form.get("name", "").strip()
    text = request.form.get("text", "").strip()
    if not name or not text:
        page = render_template("book.html", entries=entries, error="Please fill in both fields")
        return page, 400
    entries.insert(0, {"name": name, "text": text})
    return redirect("/")


if __name__ == "__main__":
    app.run(debug=True)`,
      hint: "Use `@app.route(\"/sign\", methods=[\"POST\"])`. `entries.insert(0, ...)` puts the newest first. To send a status with a page, return both: `return page, 400`.",
      checks: [
        ["Signing stores and redirects", R`v = run(main=False).web()
p = v.post("/sign", data={"name": "Ada", "text": "Lovely"})
assert p.status_code in (302, 303) and p.headers["Location"] in ("/", "http://localhost/"), f"After signing, the answer should be a redirect to /. I got {p.status}."
q = v.get("/").text
assert "Ada" in q and "Lovely" in q, "The entry does not show up on the home page."`],
        ["Newest first", R`v = run(main=False).web()
for n in ("First", "Second"): v.post("/sign", data={"name": n, "text": "x"})
q = v.get("/").text
assert -1 < q.find("Second") < q.find("First"), "The newest entry should be on top."`],
        ["Refuses empty fields", R`v = run(main=False).web()
for d in ({"name": "", "text": "x"}, {"name": "Bo", "text": "  "}, {}):
    p = v.post("/sign", data=d)
    assert p.status_code == 400 and "Please fill in both fields" in p.text, f"For {d} I got {p.status}."
assert "Bo" not in v.get("/").text, "A refused entry was stored."`],
        ["Only takes POST", R`p = run(main=False).web().get("/sign")
assert p.status_code == 405, f"Opening /sign in the address bar should give 405 Method Not Allowed. I got {p.status}."`]
      ] },
    { id: "forms-2", title: "Disarm the page",
      task: "This page greets people by name and builds its HTML with an f-string. Visit `/?name=<h1>Ha</h1>` to see the problem: visitors can put their own HTML in your page. Fix it with `render_template_string`, which works like a template file, but takes the text of the template. Without a name, it says `Hello, stranger!`",
      starter: R`from flask import Flask, render_template_string, request

app = Flask(__name__)


@app.route("/")
def hello():
    name = request.args.get("name")
    return f"<p>Hello, {name}!</p>"


if __name__ == "__main__":
    app.run(debug=True)
`,
      solution: R`from flask import Flask, render_template_string, request

app = Flask(__name__)
PAGE = "<p>Hello, {{ name }}!</p>"


@app.route("/")
def hello():
    name = request.args.get("name") or "stranger"
    return render_template_string(PAGE, name=name)


if __name__ == "__main__":
    app.run(debug=True)`,
      hint: "The template is a normal string, without the `f`: `\"<p>Hello, {{ name }}!</p>\"`. Never put the name in with an f-string first, because then it becomes part of the template.",
      checks: [
        ["Greets by name", R`v = run(main=False).web()
assert "Hello, Ada!" in v.get("/?name=Ada").text, f"/?name=Ada answered {v.get('/?name=Ada').text!r}."
assert "Hello, stranger!" in v.get("/").text, f"/ answered {v.get('/').text!r}."`],
        ["HTML in the name stays text", R`p = run(main=False).web().get("/", query_string={"name": "<script>x</script>"}).text
assert "<script>" not in p, "The script tag got into the page."
assert "&lt;script&gt;" in p, f"The name should show up as plain text. I got {p!r}."`],
        ["The name is not a template either", R`p = run(main=False).web().get("/", query_string={"name": "{{ 7 * 7 }}"}).text
assert "49" not in p, "The name {{ 7 * 7 }} was worked out as 49. Someone could read your secrets that way. Pass the name as a value."`]
      ] }
  ],
  quiz: [
    { q: "What does `{{ name }}` do with `<b>Al</b>`?", a: ["Shows Al in bold", "Shows the text `<b>Al</b>` as it was typed", "Removes the name"], c: 1, why: "The signs are escaped, so the browser shows them and does not obey them." },
    { q: "Why redirect after a successful POST?", a: ["A reload does not send the form again", "It hides the address", "Flask demands it"], c: 0, why: "After the redirect, the browser sits on a normal page that it can safely reload." },
    { q: "Where are the fields of a posted form?", a: ["`request.args`", "`request.form`", "`request.json`"], c: 1, why: "`args` holds what follows the `?` in the address, and `json` is for programs that send JSON." }
  ]
},
{
  id: "rest", title: "Build your own API", short: "Pages for programs, not for people", badge: "Backend builder",
  text: [
    "You have used APIs of others. Now you are on the other side. An API view returns data, not HTML. In Flask, return a dictionary or a list, and it is sent as JSON. The data that a program sends to you is in `request.get_json()`.",
    "Most web APIs follow the same habits, called REST. The address names a thing, and the method says what to do with it. `GET /tasks` lists, `POST /tasks` creates, `GET /tasks/3` shows one, `PATCH /tasks/3` changes it, and `DELETE /tasks/3` removes it.",
    "Status numbers carry meaning. 200 is fine, 201 created, 204 done and nothing to say, 400 you sent nonsense, 404 no such thing. Never trust what comes in. Check it, and say clearly what is wrong. To try an API without a browser, use `app.test_client()`. It is also how you test one."
  ],
  example: R`from flask import Flask, request

app = Flask(__name__)
pets = {1: {"id": 1, "name": "Tom", "kind": "cat"}}


@app.get("/pets")
def list_pets():
    return list(pets.values())


@app.post("/pets")
def add_pet():
    data = request.get_json(silent=True) or {}
    if not data.get("name"):
        return {"error": "name is missing"}, 400
    pet = {"id": max(pets, default=0) + 1, "name": data["name"], "kind": data.get("kind", "cat")}
    pets[pet["id"]] = pet
    return pet, 201


if __name__ == "__main__":
    visitor = app.test_client()
    for answer in [
        visitor.get("/pets"),
        visitor.post("/pets", json={"name": "Rex", "kind": "dog"}),
        visitor.post("/pets", json={"kind": "fish"}),
        visitor.get("/pets"),
    ]:
        print(answer.request.method, answer.status, answer.json)`,
  note: "`@app.get` and `@app.post` are short for a route with that method. Two functions share the address `/pets`, one for each method.",
  exercises: [
    { id: "rest-1", title: "An API for tasks",
      task: "Finish the API. `POST /tasks` takes `{\"title\": \"...\"}`, and answers 201 with the new task: `{\"id\": 1, \"title\": \"...\", \"done\": false}`. Without a title that is a text with something in it, answer 400. `GET /tasks/<id>` shows one, `PATCH /tasks/<id>` with `{\"done\": true}` changes `done` and shows the task, and `DELETE /tasks/<id>` answers 204. For an unknown id, all three answer 404.",
      starter: R`from flask import Flask, abort, request

app = Flask(__name__)
tasks = {}


@app.get("/tasks")
def list_tasks():
    return list(tasks.values())


# add the other four views


if __name__ == "__main__":
    visitor = app.test_client()
    for answer in [
        visitor.post("/tasks", json={"title": "Buy milk"}),
        visitor.post("/tasks", json={}),
        visitor.patch("/tasks/1", json={"done": True}),
        visitor.get("/tasks/1"),
        visitor.get("/tasks/99"),
        visitor.delete("/tasks/1"),
    ]:
        print(answer.request.method, answer.request.path, answer.status, answer.json)
`,
      solution: R`from itertools import count

from flask import Flask, abort, request

app = Flask(__name__)
tasks = {}
ids = count(1)


def find(task_id):
    if task_id not in tasks:
        abort(404)
    return tasks[task_id]


@app.get("/tasks")
def list_tasks():
    return list(tasks.values())


@app.post("/tasks")
def add_task():
    data = request.get_json(silent=True)
    title = data.get("title") if isinstance(data, dict) else None
    if not isinstance(title, str) or not title.strip():
        return {"error": "title is missing"}, 400
    task = {"id": next(ids), "title": title.strip(), "done": False}
    tasks[task["id"]] = task
    return task, 201


@app.get("/tasks/<int:task_id>")
def show_task(task_id):
    return find(task_id)


@app.patch("/tasks/<int:task_id>")
def change_task(task_id):
    task = find(task_id)
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("done"), bool):
        return {"error": "done must be true or false"}, 400
    task["done"] = data["done"]
    return task


@app.delete("/tasks/<int:task_id>")
def delete_task(task_id):
    find(task_id)
    del tasks[task_id]
    return "", 204


if __name__ == "__main__":
    visitor = app.test_client()
    for answer in [
        visitor.post("/tasks", json={"title": "Buy milk"}),
        visitor.post("/tasks", json={}),
        visitor.patch("/tasks/1", json={"done": True}),
        visitor.get("/tasks/1"),
        visitor.get("/tasks/99"),
        visitor.delete("/tasks/1"),
    ]:
        print(answer.request.method, answer.request.path, answer.status, answer.json)`,
      hint: "Write a helper `find(task_id)` that returns the task or calls `abort(404)`. `request.get_json(silent=True)` gives `None` when the JSON is broken, instead of an error page. For a 204, return `\"\", 204`.",
      checks: [
        ["Creates tasks", R`v = run(main=False).web()
p = v.post("/tasks", json={"title": "Buy milk"})
assert p.status_code == 201, f"Creating a task answered {p.status}. It should be 201."
assert p.json == {"id": 1, "title": "Buy milk", "done": False}, f"It answered {p.json}."
assert v.get("/tasks").json == [p.json], f"The list is {v.get('/tasks').json}."`],
        ["Refuses nonsense with 400", R`v = run(main=False).web()
for d in ({}, {"title": ""}, {"title": 5}, {"name": "x"}, ["title"]):
    p = v.post("/tasks", json=d)
    assert p.status_code == 400, f"For {d} it answered {p.status}."
p = v.post("/tasks", data="not json", content_type="application/json")
assert p.status_code == 400, f"For broken JSON it answered {p.status}."
assert v.get("/tasks").json == [], "A refused task was stored."`],
        ["Shows and changes one", R`v = run(main=False).web()
v.post("/tasks", json={"title": "a"}); v.post("/tasks", json={"title": "b"})
p = v.patch("/tasks/2", json={"done": True})
assert p.status_code == 200 and p.json == {"id": 2, "title": "b", "done": True}, f"PATCH answered {p.status} with {p.json}."
assert v.get("/tasks/2").json["done"] is True and v.get("/tasks/1").json["done"] is False, "The change should last, and only touch that task."`],
        ["Deletes, and knows what is not there", R`v = run(main=False).web()
v.post("/tasks", json={"title": "a"}); v.post("/tasks", json={"title": "b"})
p = v.delete("/tasks/1")
assert p.status_code == 204, f"DELETE answered {p.status}. It should be 204."
for name, p in (("GET", v.get("/tasks/1")), ("PATCH", v.patch("/tasks/1", json={"done": True})), ("DELETE", v.delete("/tasks/1"))):
    assert p.status_code == 404, f"{name} on a task that is gone answered {p.status}."
assert v.post("/tasks", json={"title": "c"}).json["id"] not in (1, 2), "The new task got the id of another one."`]
      ] }
  ],
  quiz: [
    { q: "Which request should create an order?", a: ["`GET /orders/new`", "`POST /orders`", "`DELETE /orders`"], c: 1, why: "A GET must never change anything. Browsers and search engines send GETs whenever they like." },
    { q: "Someone sends an age of `\"banana\"`. Which status fits?", a: ["200", "400", "500"], c: 1, why: "The request is at fault, so it is a 400. A 500 would say that your code broke." },
    { q: "What does Flask do when a view returns a dictionary?", a: ["Prints it", "Sends it as JSON", "Raises an error"], c: 1, why: "It also sets the content type, so the other side knows that it is JSON." }
  ]
},
{
  id: "logins", title: "Passwords and logins", short: "Keep people's accounts safe", badge: "Guardian",
  text: [
    "Never store a password. Databases get stolen, and people use one password everywhere. Store a hash instead: the result of a function that only works in one direction. When someone logs in, hash what they type and compare.",
    "`generate_password_hash` from Werkzeug, which comes with Flask, is made for this. It is slow on purpose, so that guessing millions of passwords takes ages. It also mixes in random salt, so two people with the same password get different hashes. `check_password_hash(stored, typed)` compares. Do not invent your own way, and do not use `md5` or `sha256` alone.",
    "HTTP forgets you after every request. A session solves this. Flask puts a small signed note in a cookie, and the browser sends it back each time. `session[\"user\"] = name` logs someone in, and `session.clear()` logs them out. The signature needs `app.secret_key`. Anyone who knows that key can pretend to be anyone, so it never goes into Git."
  ],
  example: R`from werkzeug.security import check_password_hash, generate_password_hash

first = generate_password_hash("sunshine")
second = generate_password_hash("sunshine")

print(first[:60] + "...")
print("Same password, same hash?", first == second)
print("Right password:", check_password_hash(first, "sunshine"))
print("Wrong password:", check_password_hash(first, "Sunshine"))`,
  note: "The hash also names its method and its salt. That is how `check_password_hash` knows how to repeat the work. On your own computer you will see another method, `scrypt`, which this page does not have. This one runs far fewer rounds than a real site should.",
  exercises: [
    { id: "logins-1", title: "Members only",
      task: "Finish the three views. `POST /register` takes `name` and `password`, stores the hash, and redirects to `/`. If the name is taken, or the password has fewer than 8 characters, answer 400. `POST /login` redirects to `/secret` when both are right. Otherwise it answers 401, with the same text whether the name or the password was wrong. `/secret` greets a member by name and sends anyone else to `/`.",
      starter: R`from flask import Flask, redirect, request, session
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = "only for practice"
users = {}    # name: hash

FORM = """
<form method="post" action="/{0}"><b>{0}</b>
<input name="name" placeholder="Name"> <input name="password" type="password" placeholder="Password">
<button>Go</button></form>
"""


@app.get("/")
def home():
    return FORM.format("register") + FORM.format("login")


@app.post("/register")
def register():
    pass


@app.post("/login")
def login():
    pass


@app.get("/secret")
def secret():
    pass


@app.post("/logout")
def logout():
    session.clear()
    return redirect("/")


if __name__ == "__main__":
    app.run(debug=True)
`,
      solution: R`from flask import Flask, redirect, request, session
from markupsafe import escape
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = "only for practice"
users = {}    # name: hash

FORM = """
<form method="post" action="/{0}"><b>{0}</b>
<input name="name" placeholder="Name"> <input name="password" type="password" placeholder="Password">
<button>Go</button></form>
"""


@app.get("/")
def home():
    return FORM.format("register") + FORM.format("login")


@app.post("/register")
def register():
    name = request.form.get("name", "").strip()
    password = request.form.get("password", "")
    if not name or name in users:
        return "Please choose another name", 400
    if len(password) < 8:
        return "The password needs at least 8 characters", 400
    users[name] = generate_password_hash(password)
    return redirect("/")


@app.post("/login")
def login():
    name = request.form.get("name", "").strip()
    password = request.form.get("password", "")
    if name not in users or not check_password_hash(users[name], password):
        return "The name or the password is wrong", 401
    session["user"] = name
    return redirect("/secret")


@app.get("/secret")
def secret():
    if "user" not in session:
        return redirect("/")
    return f"<h1>Welcome, {escape(session['user'])}</h1>" + (
        '<form method="post" action="/logout"><button>Log out</button></form>'
    )


@app.post("/logout")
def logout():
    session.clear()
    return redirect("/")


if __name__ == "__main__":
    app.run(debug=True)`,
      hint: "Register: check, then `users[name] = generate_password_hash(password)`. Login: `if name not in users or not check_password_hash(users[name], password)`, return a text and 401. Then `session[\"user\"] = name`. When you show the name, protect the page with `escape` from `markupsafe`.",
      checks: [
        ["Registers, and stores only a hash", R`r = run(main=False); v = r.web()
p = v.post("/register", data={"name": "ada", "password": "sunshine1"})
assert p.status_code in (302, 303), f"Registering answered {p.status}. It should redirect."
h = r.vars["users"].get("ada")
assert h and "sunshine1" not in str(h), f"users holds {h!r}. Store the hash, never the password."
from werkzeug.security import check_password_hash
assert check_password_hash(h, "sunshine1"), "The stored hash does not fit the password."`],
        ["Refuses short passwords and taken names", R`v = run(main=False).web()
assert v.post("/register", data={"name": "a", "password": "short12"}).status_code == 400, "7 characters should be refused with 400."
assert v.post("/register", data={"name": "a", "password": "12345678"}).status_code in (302, 303), "8 characters should be fine."
assert v.post("/register", data={"name": "a", "password": "another-one"}).status_code == 400, "The name a is taken, so this should be refused."
assert v.post("/login", data={"name": "a", "password": "another-one"}).status_code == 401, "The second registration changed the password of the first."`],
        ["Logs in with the right password only", R`v = run(main=False).web()
v.post("/register", data={"name": "ada", "password": "sunshine1"})
bad, ghost = v.post("/login", data={"name": "ada", "password": "wrong-one"}), v.post("/login", data={"name": "ghost", "password": "wrong-one"})
assert bad.status_code == ghost.status_code == 401, f"A wrong password answered {bad.status}, an unknown name {ghost.status}. Both should be 401."
assert bad.text == ghost.text, "The two texts differ, so a stranger can find out who has an account."
p = v.post("/login", data={"name": "ada", "password": "sunshine1"})
assert p.status_code in (302, 303) and p.headers["Location"].endswith("/secret"), f"The right password answered {p.status}."
q = v.get("/secret")
assert q.status_code == 200 and "ada" in q.text, f"After login, /secret answered {q.status}."`],
        ["Keeps strangers out", R`r = run(main=False); v = r.web()
v.post("/register", data={"name": "ada", "password": "sunshine1"}); v.post("/login", data={"name": "ada", "password": "sunshine1"})
p = r.web().get("/secret")
assert p.status_code in (302, 303), f"A visitor who is not logged in got {p.status} from /secret."
v.post("/logout")
assert v.get("/secret").status_code in (302, 303), "After logging out, /secret still opens."`]
      ] }
  ],
  quiz: [
    { q: "Why should a password hash be slow?", a: ["It makes guessing expensive", "Fast code is unsafe", "So that users can read the page"], c: 0, why: "A login needs one hash. An attacker needs billions of them." },
    { q: "What is salt for?", a: ["To make the hash shorter", "So that equal passwords get different hashes", "To encrypt the cookie"], c: 1, why: "Without it, one table of ready-made hashes would crack every common password at once." },
    { q: "Which belongs in Git?", a: ["The secret key", "The code that reads the secret key from the environment", "The user database"], c: 1, why: "`os.environ[\"SECRET_KEY\"]` can be public. The key itself cannot." }
  ]
},
{
  id: "blog", project: true, title: "Blog with accounts", short: "Project: a real web app, start to finish", badge: "Publisher",
  text: [
    "Everything from the last lessons meets here: a database, templates, forms, passwords and sessions. Visitors can read. Members can write posts and comments, and only the author can delete a post.",
    "The templates and the database are ready. You write the views, which is where the decisions are."
  ],
  steps: [
    "`GET /` shows all posts, newest first. `GET /post/<id>` shows one post with its comments, or 404.",
    "`POST /register` and `POST /login` work as in the last lesson: a redirect to `/` when it works, 400 for a name that is taken or a password under 8 characters, and 401 for a wrong login. Registering also logs you in.",
    "`POST /write` with `title` and `body` stores a post and redirects to it. An empty title is a 400.",
    "`POST /post/<id>/comment` with `body` adds a comment and redirects back to the post.",
    "`POST /post/<id>/delete` removes the post and its comments. Anyone but the author gets 403.",
    "Whoever is not logged in gets 401 when they try to write, comment or delete."
  ],
  exercises: [
    { id: "blog-1", title: "Build the blog", points: 80,
      files: {
        "schema.sql": R`CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, hash TEXT NOT NULL);
CREATE TABLE posts (id INTEGER PRIMARY KEY, author TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL);
CREATE TABLE comments (id INTEGER PRIMARY KEY, post_id INTEGER NOT NULL, author TEXT NOT NULL, body TEXT NOT NULL);
`,
        "templates/home.html": R`<h1><a href="/">My blog</a></h1>
{% if session.user %}
<form method="post" action="/logout">Hello, {{ session.user }}. <button>Log out</button></form>
<form method="post" action="/write"><p><input name="title" placeholder="Title"></p>
<p><textarea name="body" placeholder="Your story"></textarea></p><button>Publish</button></form>
{% else %}
{% for action in ["login", "register"] %}
<form method="post" action="/{{ action }}"><p><input name="name" placeholder="Name">
<input name="password" type="password" placeholder="Password"> <button>{{ action }}</button></p></form>
{% endfor %}
{% endif %}
{% for post in posts %}
<h2><a href="/post/{{ post.id }}">{{ post.title }}</a></h2><p>by {{ post.author }}</p>
{% else %}<p>No posts yet.</p>{% endfor %}
`,
        "templates/post.html": R`<p><a href="/">All posts</a></p>
<h1>{{ post.title }}</h1><p>by {{ post.author }}</p><p>{{ post.body }}</p>
{% if session.user == post.author %}<form method="post" action="/post/{{ post.id }}/delete"><button>Delete</button></form>{% endif %}
<h2>Comments</h2>
{% for comment in comments %}<p><b>{{ comment.author }}</b>: {{ comment.body }}</p>{% endfor %}
{% if session.user %}<form method="post" action="/post/{{ post.id }}/comment"><input name="body"> <button>Comment</button></form>{% endif %}
`
      },
      task: "Finish the views. `query` runs one SQL statement and returns its cursor. The templates expect `posts`, or `post` and `comments`.",
      starter: R`import sqlite3
from pathlib import Path

from flask import Flask, abort, redirect, render_template, request, session
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = "only for practice"


def query(sql, *values):
    conn = sqlite3.connect("blog.db")
    conn.row_factory = sqlite3.Row
    with conn:
        return conn.execute(sql, values)


if not Path("blog.db").exists():
    sqlite3.connect("blog.db").executescript(Path("schema.sql").read_text())


def member():
    """Return the name of the visitor, or stop with 401."""
    if "user" not in session:
        abort(401)
    return session["user"]


@app.get("/")
def home():
    return render_template("home.html", posts=[])


# register, login, write, show a post, comment, delete


@app.post("/logout")
def logout():
    session.clear()
    return redirect("/")


if __name__ == "__main__":
    app.run(debug=True)
`,
      solution: R`import sqlite3
from pathlib import Path

from flask import Flask, abort, redirect, render_template, request, session
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = "only for practice"


def query(sql, *values):
    conn = sqlite3.connect("blog.db")
    conn.row_factory = sqlite3.Row
    with conn:
        return conn.execute(sql, values)


if not Path("blog.db").exists():
    sqlite3.connect("blog.db").executescript(Path("schema.sql").read_text())


def member():
    """Return the name of the visitor, or stop with 401."""
    if "user" not in session:
        abort(401)
    return session["user"]


def field(name):
    return request.form.get(name, "").strip()


def find_post(post_id):
    post = query("SELECT * FROM posts WHERE id = ?", post_id).fetchone()
    if post is None:
        abort(404)
    return post


@app.get("/")
def home():
    return render_template("home.html", posts=query("SELECT * FROM posts ORDER BY id DESC").fetchall())


@app.post("/register")
def register():
    name, password = field("name"), request.form.get("password", "")
    if not name or len(password) < 8:
        return "Give a name, and a password of at least 8 characters", 400
    try:
        query("INSERT INTO users (name, hash) VALUES (?, ?)", name, generate_password_hash(password))
    except sqlite3.IntegrityError:
        return "That name is taken", 400
    session["user"] = name
    return redirect("/")


@app.post("/login")
def login():
    user = query("SELECT * FROM users WHERE name = ?", field("name")).fetchone()
    if user is None or not check_password_hash(user["hash"], request.form.get("password", "")):
        return "The name or the password is wrong", 401
    session["user"] = user["name"]
    return redirect("/")


@app.post("/write")
def write():
    author = member()
    if not field("title"):
        return "A post needs a title", 400
    post_id = query(
        "INSERT INTO posts (author, title, body) VALUES (?, ?, ?)", author, field("title"), field("body")
    ).lastrowid
    return redirect(f"/post/{post_id}")


@app.get("/post/<int:post_id>")
def show(post_id):
    comments = query("SELECT * FROM comments WHERE post_id = ? ORDER BY id", post_id).fetchall()
    return render_template("post.html", post=find_post(post_id), comments=comments)


@app.post("/post/<int:post_id>/comment")
def comment(post_id):
    author = member()
    find_post(post_id)
    if field("body"):
        query("INSERT INTO comments (post_id, author, body) VALUES (?, ?, ?)", post_id, author, field("body"))
    return redirect(f"/post/{post_id}")


@app.post("/post/<int:post_id>/delete")
def delete(post_id):
    if find_post(post_id)["author"] != member():
        abort(403)
    query("DELETE FROM comments WHERE post_id = ?", post_id)
    query("DELETE FROM posts WHERE id = ?", post_id)
    return redirect("/")


@app.post("/logout")
def logout():
    session.clear()
    return redirect("/")


if __name__ == "__main__":
    app.run(debug=True)`,
      hint: "Go one step at a time, and try each one in the small browser. A helper `find_post(post_id)` that returns the post or calls `abort(404)` is useful in four views. After an `INSERT`, the cursor has `lastrowid`. Call `member()` first in every view that needs a login.",
      checks: [
        ["Accounts work", R`r = run(main=False); v = r.web()
p = v.post("/register", data={"name": "ada", "password": "sunshine1"})
assert p.status_code in (302, 303), f"Registering answered {p.status}."
assert "Hello, ada" in v.get("/").text, "After registering, you should be logged in."
w = r.web()
assert w.post("/register", data={"name": "ada", "password": "sunshine2"}).status_code == 400, "A taken name should give 400."
assert w.post("/register", data={"name": "bo", "password": "short"}).status_code == 400, "A short password should give 400."
assert w.post("/login", data={"name": "ada", "password": "nope-nope"}).status_code == 401, "A wrong password should give 401."
assert w.post("/login", data={"name": "nobody", "password": "nope-nope"}).status_code == 401, "An unknown name should give 401."
assert w.post("/login", data={"name": "ada", "password": "sunshine1"}).status_code in (302, 303), "The right password should work."
import sqlite3, os
assert "sunshine1" not in str(sqlite3.connect(os.path.join(folder, "blog.db")).execute("SELECT * FROM users").fetchall()), "The database holds the password itself."`],
        ["Members write, newest first", R`v = run(main=False).web(); v.post("/register", data={"name": "ada", "password": "sunshine1"})
p = v.post("/write", data={"title": "One", "body": "First story"})
assert p.status_code in (302, 303) and p.headers["Location"].endswith("/post/1"), f"Writing answered {p.status}. It should redirect to /post/1."
v.post("/write", data={"title": "Two <b>", "body": "x"})
assert v.post("/write", data={"title": " ", "body": "x"}).status_code == 400, "An empty title should give 400."
h = v.get("/").text
assert -1 < h.find("Two") < h.find("One"), "The home page should list Two before One."
q = v.get("/post/1").text
assert "First story" in q and "ada" in q, "The page of the post should show its text and author."
assert v.get("/post/99").status_code == 404, "A post that does not exist should give 404."`],
        ["Comments", R`r = run(main=False); v = r.web(); v.post("/register", data={"name": "ada", "password": "sunshine1"}); v.post("/write", data={"title": "One", "body": "x"})
w = r.web(); w.post("/register", data={"name": "bob", "password": "sunshine1"})
p = w.post("/post/1/comment", data={"body": "Nice <script>"})
assert p.status_code in (302, 303), f"Commenting answered {p.status}."
q = v.get("/post/1").text
assert "bob" in q and "Nice &lt;script&gt;" in q, "The comment should show up, with its author, as plain text."
assert w.post("/post/99/comment", data={"body": "x"}).status_code == 404, "A comment on a post that does not exist should give 404."`],
        ["Strangers can only read", R`r = run(main=False); v = r.web(); v.post("/register", data={"name": "ada", "password": "sunshine1"}); v.post("/write", data={"title": "One", "body": "x"})
s = r.web()
assert s.get("/post/1").status_code == 200, "Anyone should be able to read."
for path in ("/write", "/post/1/comment", "/post/1/delete"):
    p = s.post(path, data={"title": "t", "body": "b"})
    assert p.status_code == 401, f"POST {path} without a login answered {p.status}."`],
        ["Only the author deletes", R`r = run(main=False); v = r.web(); v.post("/register", data={"name": "ada", "password": "sunshine1"}); v.post("/write", data={"title": "One", "body": "x"}); v.post("/post/1/comment", data={"body": "old"})
w = r.web(); w.post("/register", data={"name": "bob", "password": "sunshine1"})
assert w.post("/post/1/delete").status_code == 403, "Bob could delete the post of ada. That should be a 403."
assert v.post("/post/1/delete").status_code in (302, 303), "The author should be able to delete."
assert v.get("/post/1").status_code == 404, "The post is still there."
import sqlite3, os
assert sqlite3.connect(os.path.join(folder, "blog.db")).execute("SELECT COUNT(*) FROM comments").fetchone()[0] == 0, "The comments of the post are still in the database."`]
      ] }
  ],
  extra: "Keep going: add an edit page, or dates. Before you put a site like this online, read about CSRF tokens. They stop other sites from sending forms in the name of your visitors. Flask-WTF adds them for you."
},
{
  id: "pytest", title: "Testing with pytest", short: "Less typing, better failures", badge: "Test pilot",
  text: [
    "`unittest` works, but most Python teams use pytest. A test is a plain function whose name starts with `test_`, and a check is a plain `assert`. When one fails, pytest shows both sides, so you see at once what went wrong. On your own computer, `pip install pytest`, name the file `test_something.py`, and type `pytest`. Here, Run does the same for any program that imports pytest.",
    "`@pytest.mark.parametrize` runs one test with many values, and each counts on its own. `with pytest.raises(ValueError):` says that an error is expected. `pytest.approx(0.3)` compares decimals that are almost equal.",
    "A fixture prepares something that tests need, such as a filled shopping cart. Write a function with `@pytest.fixture`, and any test that has its name as a parameter gets a fresh copy. The built-in fixture `tmp_path` is an empty folder for each test."
  ],
  example: R`import pytest


def split_bill(total, people):
    if people < 1:
        raise ValueError("someone has to pay")
    return round(total / people, 2)


@pytest.mark.parametrize("total, people, each", [(30, 3, 10), (10, 4, 2.5), (0, 2, 0)])
def test_split(total, people, each):
    assert split_bill(total, people) == each


def test_nobody_pays():
    with pytest.raises(ValueError):
        split_bill(10, 0)


def test_thirds():
    assert split_bill(10, 3) * 3 == 10`,
  note: "Four dots are passed tests, and the F is a failure. Read what pytest says about it: three times 3.33 is not 10. Is the test wrong, or is a cent missing? Good tests make you ask that.",
  exercises: [
    { id: "pytest-1", title: "Catch the broken ones",
      task: "`shipping(weight)` is correct. Write tests for it. They should all pass, but they must also notice when somebody breaks it. The check puts in five broken versions, and your tests have to fail for each. Mind the edges.",
      starter: R`import pytest


def shipping(weight):
    """5 up to and including 2 kg, 9 up to and including 10 kg, 20 above that."""
    if weight <= 0:
        raise ValueError("the weight must be above zero")
    if weight <= 2:
        return 5
    if weight <= 10:
        return 9
    return 20


def test_light():
    assert shipping(1) == 5
`,
      solution: R`import pytest


def shipping(weight):
    """5 up to and including 2 kg, 9 up to and including 10 kg, 20 above that."""
    if weight <= 0:
        raise ValueError("the weight must be above zero")
    if weight <= 2:
        return 5
    if weight <= 10:
        return 9
    return 20


@pytest.mark.parametrize(
    "weight, price", [(0.1, 5), (1, 5), (2, 5), (2.1, 9), (10, 9), (10.1, 20), (500, 20)]
)
def test_prices(weight, price):
    assert shipping(weight) == price


@pytest.mark.parametrize("weight", [0, -1])
def test_refuses(weight):
    with pytest.raises(ValueError):
        shipping(weight)`,
      hint: "Test on each side of every limit: 2 and just above 2, 10 and just above 10, 0 and below 0. `parametrize` lets you list all those pairs in one test.",
      checks: [
        ["Your tests pass", R`t = tests()
assert t.passed, "I could not find any tests. Their names must start with test_."
assert not t.failed, "The function is correct, but some tests fail:\n" + t.out[-400:]`],
        ["They notice a wrong limit", R`def bad(two="<= 2", ten="<= 10"): return f"def shipping(w):\n    if w <= 0: raise ValueError('x')\n    if w {two}: return 5\n    if w {ten}: return 9\n    return 20"
assert tests(bad(two="< 2")).failed, "In the broken version, exactly 2 kg costs 9. No test noticed."
assert tests(bad(ten="< 10")).failed, "In the broken version, exactly 10 kg costs 20. No test noticed."`],
        ["They notice a wrong price", R`code = "def shipping(w):\n    if w <= 0: raise ValueError('x')\n    if w <= 2: return 5\n    return 9"
assert tests(code).failed, "In the broken version, heavy parcels cost 9 as well. No test noticed."`],
        ["They notice a missing error", R`code = "def shipping(w):\n    if w {}: raise ValueError('x')\n    if w <= 2: return 5\n    if w <= 10: return 9\n    return 20"
assert tests(code.format("< -999")).failed, "In the broken version, a weight of -1 is accepted. No test noticed."
assert tests(code.format("< 0")).failed, "In the broken version, a weight of 0 is accepted. No test noticed."`]
      ] },
    { id: "pytest-2", title: "A fixture for the cart",
      task: "Write a fixture `cart` that returns a `Cart` with 2 lamps at 40 and 1 pen at 2. Then write three tests that use it: `test_total` checks the total, `test_remove` removes the lamp and checks what is left, and `test_remove_unknown` expects a `KeyError`.",
      starter: R`import pytest


class Cart:
    def __init__(self):
        self.items = {}

    def add(self, name, price, count=1):
        self.items[name] = (price, count)

    def remove(self, name):
        del self.items[name]

    def total(self):
        return sum(price * count for price, count in self.items.values())


# your fixture and three tests
`,
      solution: R`import pytest


class Cart:
    def __init__(self):
        self.items = {}

    def add(self, name, price, count=1):
        self.items[name] = (price, count)

    def remove(self, name):
        del self.items[name]

    def total(self):
        return sum(price * count for price, count in self.items.values())


@pytest.fixture
def cart():
    cart = Cart()
    cart.add("lamp", 40, count=2)
    cart.add("pen", 2)
    return cart


def test_total(cart):
    assert cart.total() == 82


def test_remove(cart):
    cart.remove("lamp")
    assert cart.total() == 2


def test_remove_unknown(cart):
    with pytest.raises(KeyError):
        cart.remove("sofa")`,
      hint: "Put `@pytest.fixture` above `def cart():` and return the filled cart. A test asks for it by name: `def test_total(cart):`. Two lamps at 40 and one pen at 2 make 82.",
      checks: [
        ["Three tests pass", R`t = tests()
assert not t.failed, "Something fails:\n" + t.out[-400:]
assert t.passed >= 3, f"I found {t.passed} passing tests. There should be three."
for n in ("test_total", "test_remove", "test_remove_unknown"): assert f"def {n}(cart)" in source, f"I could not find def {n}(cart)."`],
        ["The cart comes from a fixture", R`import re
assert re.search(r"@pytest\.fixture\b.*\n\s*def cart\(\)", source), "Put @pytest.fixture above def cart()."
extra = "def test_extra(cart):\n    assert cart.items == {'lamp': (40, 2), 'pen': (2, 1)}"
assert not tests(extra).failed, "The cart should hold 2 lamps at 40 and 1 pen at 2."`],
        ["They notice a broken cart", R`t = tests("Cart.total = lambda self: sum(p for p, c in self.items.values())")
assert t.failed, "In the broken version, the total ignores the count. No test noticed."
t = tests("Cart.remove = lambda self, name: None")
assert t.failed >= 2, "In the broken version, remove does nothing. Both remove tests should notice."
t = tests("Cart.remove = lambda self, name: self.items.pop(name, None)")
assert t.failed, "In the broken version, removing an unknown thing is silently ignored. test_remove_unknown should notice."`]
      ] }
  ],
  quiz: [
    { q: "How does pytest know that a function is a test?", a: ["Its name starts with `test_`", "It is in a class", "It has a docstring"], c: 0, why: "Files are found the same way: `test_*.py`." },
    { q: "Two tests use the fixture `cart`, and the first one empties it. What does the second get?", a: ["The empty cart", "A fresh, full cart", "An error"], c: 1, why: "A fixture runs again for every test, so tests cannot disturb each other." },
    { q: "Why does `0.1 + 0.2 == 0.3` fail in a test?", a: ["A bug in pytest", "Decimals are stored with tiny errors", "It needs parentheses"], c: 1, why: "Use `pytest.approx(0.3)` when you compare decimals." }
  ]
},
{
  id: "tdd", title: "Test first", short: "Red, green, refactor", badge: "Red green",
  text: [
    "Test-driven development turns the order around. First you write a small test for something that does not work yet, and see it fail: red. Then you write just enough code to make it pass: green. Then you clean up, while the tests keep watch: refactor. Then the next small test.",
    "It feels slow at first. But you think about how the function will be used before you write it. You never write code that nobody needs. And at the end, you have tests that you know can fail, because you have seen them do it.",
    "It shines when you fix a bug. Write a test that shows the bug, watch it fail, and fix the code. It is less useful while you are still finding out what you want. Then try things first, and throw the draft away."
  ],
  samples: [
    { title: "One round", python: true, text: "Red: this fails, because `slug` does not exist. Green: the shortest thing that works. Then the next test, for example for double spaces, forces you to do a little better.", code: R`def test_spaces_become_dashes():
    assert slug("Hello World") == "hello-world"


def slug(title):
    return title.lower().replace(" ", "-")


def test_double_spaces():
    assert slug("Hello   World") == "hello-world"    # red again!` }
  ],
  exercises: [
    { id: "tdd-1", title: "Make them green",
      task: "The tests are written, and all of them are red. Write `roman(number)`, one test at a time, from the top. Press Run after each step. Pytest runs all tests, but `-x` on your own computer would stop at the first failure.",
      starter: R`import pytest


def roman(number):
    return ""


@pytest.mark.parametrize("number, text", [(1, "I"), (3, "III")])
def test_ones(number, text):
    assert roman(number) == text


@pytest.mark.parametrize("number, text", [(5, "V"), (7, "VII"), (10, "X"), (26, "XXVI")])
def test_bigger_signs(number, text):
    assert roman(number) == text


@pytest.mark.parametrize("number, text", [(4, "IV"), (9, "IX"), (14, "XIV"), (40, "XL")])
def test_one_before(number, text):
    assert roman(number) == text


def test_a_year():
    assert roman(1994) == "MCMXCIV"


def test_no_zero():
    with pytest.raises(ValueError):
        roman(0)
`,
      solution: R`import pytest

SIGNS = [
    (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
    (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I"),
]


def roman(number):
    if number < 1:
        raise ValueError("the Romans had no zero")
    text = ""
    for value, sign in SIGNS:
        while number >= value:
            text += sign
            number -= value
    return text


@pytest.mark.parametrize("number, text", [(1, "I"), (3, "III")])
def test_ones(number, text):
    assert roman(number) == text


@pytest.mark.parametrize("number, text", [(5, "V"), (7, "VII"), (10, "X"), (26, "XXVI")])
def test_bigger_signs(number, text):
    assert roman(number) == text


@pytest.mark.parametrize("number, text", [(4, "IV"), (9, "IX"), (14, "XIV"), (40, "XL")])
def test_one_before(number, text):
    assert roman(number) == text


def test_a_year():
    assert roman(1994) == "MCMXCIV"


def test_no_zero():
    with pytest.raises(ValueError):
        roman(0)`,
      hint: "Keep a list of values and signs, from large to small. While the number is at least that value, add the sign and subtract. Treat 4 (`IV`), 9 (`IX`), 40 (`XL`) and so on as signs of their own, and the hard case disappears.",
      checks: [
        ["All tests are green", R`t = tests()
assert not t.failed, f"{t.failed} still red. Press Run to see them."
assert t.passed >= 12, "Please keep all the tests that were there."`],
        ["It works for numbers that no test mentions", R`r = run(main=False)
for n, want in ((2026, "MMXXVI"), (444, "CDXLIV"), (3999, "MMMCMXCIX"), (88, "LXXXVIII")):
    got = r.call("roman", n).value
    assert got == want, f"roman({n}) gave {got!r}. It should be {want}."`]
      ] },
    { id: "tdd-2", title: "The bug report",
      task: "A user writes: \"The average of my marks is wrong when I have an even number of them.\" They mean the median, the value in the middle. For an even number of values, it should be the average of the two in the middle. First write a test that shows the bug, and see it fail. Then fix `median`. An empty list should raise a `ValueError`, and needs a test too.",
      starter: R`import pytest


def median(values):
    values = sorted(values)
    return values[len(values) // 2]


def test_odd():
    assert median([5, 1, 3]) == 3
`,
      solution: R`import pytest


def median(values):
    if not values:
        raise ValueError("the median of nothing does not exist")
    values = sorted(values)
    middle = len(values) // 2
    if len(values) % 2:
        return values[middle]
    return (values[middle - 1] + values[middle]) / 2


def test_odd():
    assert median([5, 1, 3]) == 3


def test_even():
    assert median([4, 1, 3, 2]) == 2.5


def test_empty():
    with pytest.raises(ValueError):
        median([])`,
      hint: "The sorted values 1, 2, 3, 4 have the median 2.5. With `middle = len(values) // 2`, the two in the middle are at `middle - 1` and `middle`.",
      checks: [
        ["Your tests pass", R`t = tests()
assert t.passed >= 3, f"I found {t.passed} passing tests. You need at least three."
assert not t.failed, "Something fails:\n" + t.out[-400:]`],
        ["A test shows the old bug", R`old = "def median(values):\n    if not values: raise ValueError('x')\n    values = sorted(values)\n    return values[len(values) // 2]"
assert tests(old).failed, "I put the old bug back, and no test noticed."`],
        ["A test covers the empty list", R`code = "def median(values):\n    if not values: return 0\n    v = sorted(values); m = len(v) // 2\n    return v[m] if len(v) % 2 else (v[m - 1] + v[m]) / 2"
assert tests(code).failed, "In a version where an empty list gives 0, no test noticed."`],
        ["median is right", R`r = run(main=False)
for v, want in (([1, 2], 1.5), ([7], 7), ([9, 1, 5, 3], 4), ([2, 2, 8], 2)):
    got = r.call("median", v).value
    assert got == want, f"median({v}) gave {got!r}. It should be {want}."
l = [3, 1, 2]; r.call("median", l)
assert l == [3, 1, 2], "The function changed the list it was given."`]
      ] }
  ],
  quiz: [
    { q: "Why see the test fail first?", a: ["To warm up", "A test that cannot fail proves nothing", "Pytest needs it"], c: 1, why: "If it is green before you wrote the code, it does not test what you think." },
    { q: "What do you do in the green step?", a: ["The simplest thing that passes", "The complete design", "Write three more tests"], c: 0, why: "Making it nice comes right after, with the tests to catch you." },
    { q: "You find a bug. What comes first?", a: ["Fix it quickly", "A test that fails because of it", "A comment that warns others"], c: 1, why: "Then you know when it is fixed, and that it stays fixed." }
  ]
},
{
  id: "linting", title: "Style, linters and Black", short: "Code that reads the same everywhere", badge: "Lint free",
  text: [
    "Code is read far more often than it is written. PEP 8 is the style guide that nearly all Python code follows: four spaces, `small_letters` for variables and functions, `CapitalWords` for classes, spaces around `=`, and lines that are not too long.",
    "Nobody checks that by hand. A linter reads your code without running it, and complains about style and about likely mistakes, such as an import that is never used or a name that does not exist. `flake8` and `pylint` are the classic ones, and `ruff` is a newer and very fast one. The button Check style runs the two tools inside flake8.",
    "A formatter goes further and rewrites the layout for you. Black is popular because it has almost no settings, so there is nothing to argue about. Try the button Format. Neither tool can pick good names or split a long function. That is still up to you."
  ],
  samples: [
    { title: "On your own computer", text: "Install both, look at the complaints, and let Black do its work. Many editors can do this every time you save.", code: `pip install flake8 black
flake8 game.py
black game.py` }
  ],
  exercises: [
    { id: "linting-1", title: "Silence the linter",
      task: "Press Check style and read the complaints. Then fix them all. Format takes care of the layout, but not of everything: some complaints are about real mistakes. The program should still print the same.",
      starter: R`import os
import random
def average( numbers ):
    result=sum(numbers)/len(numbers)
    unused = "remove me"
    return result
marks=[7,9,8]
if average(marks)>7 : print("Well done")
if marks == None:
    print(f"No marks")
`,
      solution: R`def average(numbers):
    return sum(numbers) / len(numbers)


marks = [7, 9, 8]
if average(marks) > 7:
    print("Well done")
if marks is None:
    print("No marks")`,
      hint: "Start with Format, then press Check style again. What remains: two imports and a variable that nobody uses, a comparison with `None` that should be `is None`, and an f-string without any gap.",
      checks: [
        ["No complaints left", R`found = lint()
assert not found, f"There are {len(found)} left. The first is on line {found[0][0]}: {found[0][1]}."`],
        ["The program still works", R`r = run()
assert r.printed.strip() == "Well done", f"It printed {r.printed!r}."
assert r.call("average", [1, 2]).value == 1.5, "average no longer gives the right result."`]
      ] },
    { id: "linting-2", title: "What no tool can fix",
      task: "The linter is happy with this program, and yet nobody understands it. It works out the price of a parking ticket. Give the function and its two parameters good names: `parking_fee(hours, is_member)`. Replace the bare numbers with constants in capitals at the top, add a docstring, and get rid of the `== True`.",
      starter: R`def f(x, y):
    a = 0
    if x > 1:
        a = (x - 1) * 3
    if y == True:  # noqa
        a = a * 0.8
    if a > 25:
        a = 25
    return a


print(f(4, True))
print(f(20, False))
`,
      solution: R`FREE_HOURS = 1
PRICE_PER_HOUR = 3
MEMBER_SHARE = 0.8
DAY_LIMIT = 25


def parking_fee(hours, is_member):
    """Return the price of a ticket. Members pay less, and there is a limit per day."""
    fee = max(0, hours - FREE_HOURS) * PRICE_PER_HOUR
    if is_member:
        fee *= MEMBER_SHARE
    return min(fee, DAY_LIMIT)


print(parking_fee(4, True))
print(parking_fee(20, False))`,
      hint: "There are four numbers with a meaning: the free first hour, the price of 3 per hour, the 0.8 for members, and the limit of 25. A name such as `DAY_LIMIT` says what 25 never could. `if is_member:` reads like a sentence.",
      checks: [
        ["It still works out the same price", R`r = run()
for h, m, want in ((4, True, 7.2), (20, False, 25), (1, False, 0), (0.5, True, 0), (9, False, 24), (30, True, 25)):
    got = r.call("parking_fee", h, m).value
    assert abs(got - want) < 1e-9, f"parking_fee({h}, {m}) gave {got}. It should be {want}."`],
        ["The numbers have names", R`import ast
f = next(n for n in ast.walk(ast.parse(source)) if isinstance(n, ast.FunctionDef) and n.name == "parking_fee")
left = [n.value for n in ast.walk(f) if isinstance(n, ast.Constant) and n.value in (1, 3, 0.8, 25) and n.value is not True]
assert not left, f"There is still a bare {left[0]} in the function."
names = [t.id for n in ast.parse(source).body if isinstance(n, ast.Assign) for t in n.targets if isinstance(t, ast.Name)]
assert sum(n.isupper() for n in names) >= 3, "Put the constants at the top, with names in capitals."`],
        ["It explains itself", R`import ast
f = next(n for n in ast.walk(ast.parse(source)) if isinstance(n, ast.FunctionDef) and n.name == "parking_fee")
assert [a.arg for a in f.args.args] == ["hours", "is_member"], f"The parameters are {[a.arg for a in f.args.args]}."
assert ast.get_docstring(f), "Add a docstring: a string right below the def line."
assert "== True" not in source, "There is still an == True."`],
        ["The style tools agree", R`found = lint()
assert not found, f"Line {found[0][0]}: {found[0][1]}."` ]
      ] }
  ],
  quiz: [
    { q: "What can a linter find without running your code?", a: ["A wrong price", "A name that was never defined", "A slow database"], c: 1, why: "It reads the text of the program. Whether the result makes sense is for tests to find out." },
    { q: "Which name follows PEP 8 for a function?", a: ["`GetUser`", "`get_user`", "`getUser`"], c: 1, why: "Functions and variables use small letters with underscores. `GetUser` would be a class." },
    { q: "Why do teams like Black?", a: ["It makes code faster", "Nobody has to discuss layout any more", "It finds bugs"], c: 1, why: "Everyone's code looks the same, so a change shows only what really changed." }
  ]
},
{
  id: "cleanup", project: true, title: "Code cleanup", short: "Project: rescue an old script", badge: "Restorer",
  text: [
    "You will meet scripts like this one. It works, it was written in a hurry, and somebody wants a new feature. First make it readable, then add what is needed. The checks make sure that you break nothing on the way.",
    "It reads a list of working hours and prints what everyone earned. Work in small steps, and press Check often."
  ],
  steps: [
    "Run it, and look at what it prints. That must stay the same.",
    "Write `parse(line)`, which returns `(name, hours, wage)`, or `None` for a line that is empty or starts with `#`.",
    "Write `pay(hours, wage)`. Hours above 40 count one and a half times.",
    "Write `report(text)`, which returns the finished lines as a list. It uses the other two.",
    "The new feature: the last line says `Total: ` and the sum of everyone, with two decimals.",
    "Leave no complaints from Check style, and no function longer than 15 lines."
  ],
  exercises: [
    { id: "cleanup-1", title: "Clean it up", points: 50,
      files: { "hours.txt": "# name;hours;wage\nAda;38;20\nSam;45;16\n\n# new people\nNoor;12.5;18\n" },
      task: "Turn this into something you would be happy to find.",
      starter: R`import os,sys
f=open("hours.txt")
T=f.read()
L=T.split("\n")
for i in range(0,len(L)):
  l=L[i]
  if l!="":
    if l[0]!="#":
      p=l.split(";")
      n=p[0];h=float(p[1]);w=float(p[2])
      if h>40:
        x=40*w+(h-40)*w*1.5
        print(n+": "+"%.2f"%x)
      else:
        x=h*w
        print(n+": "+"%.2f"%x)
`,
      solution: R`from pathlib import Path

FULL_WEEK = 40
OVERTIME = 1.5


def parse(line):
    """Return (name, hours, wage), or None when the line holds no data."""
    if not line.strip() or line.startswith("#"):
        return None
    name, hours, wage = line.split(";")
    return name, float(hours), float(wage)


def pay(hours, wage):
    """Return what someone earned. Hours above a full week count extra."""
    extra = max(0, hours - FULL_WEEK)
    return (hours - extra + extra * OVERTIME) * wage


def report(text):
    """Return one line for each person, and a line with the total."""
    lines = []
    total = 0
    for person in filter(None, map(parse, text.splitlines())):
        name, hours, wage = person
        earned = pay(hours, wage)
        total += earned
        lines.append(f"{name}: {earned:.2f}")
    return lines + [f"Total: {total:.2f}"]


if __name__ == "__main__":
    for line in report(Path("hours.txt").read_text()):
        print(line)`,
      hint: "Do not rewrite everything at once. Take the calculation out first, as `pay(hours, wage)`, and call it from the old loop. Then `parse`. At the end, the loop is short enough to become `report`. `Path(\"hours.txt\").read_text()` reads a file and closes it.",
      checks: [
        ["Prints the same as before, plus a total", R`got = run().printed.split("\n")
want = ["Ada: 760.00", "Sam: 760.00", "Noor: 225.00", "Total: 1745.00"]
assert [x for x in got if x] == want, f"It printed {got}."`],
        ["parse reads one line", R`r = run(main=False)
got = r.call("parse", "Bo;40;10.5").value
assert got == ("Bo", 40, 10.5), f"I got {got!r}."
for line in ("", "# Bo;1;2"):
    assert r.call("parse", line).value is None, f"{line!r} should give None."`],
        ["pay counts overtime", R`r = run(main=False)
for h, w, want in ((40, 10, 400), (42, 10, 430), (0, 10, 0), (1.5, 20, 30)):
    got = r.call("pay", h, w).value
    assert abs(got - want) < 1e-9, f"pay({h}, {w}) gave {got}. It should be {want}."`],
        ["report works on any text", R`r = run(main=False)
got = r.call("report", "Bo;2;10\n#x\nCy;50;10\n").value
assert got == ["Bo: 20.00", "Cy: 550.00", "Total: 570.00"], f"I got {got!r}."
assert r.call("report", "").value == ["Total: 0.00"], "For an empty text there should be only a total of 0.00."`],
        ["It is tidy", R`import ast
found = lint()
assert not found, f"The style tools still have {len(found)} complaints. Line {found[0][0]}: {found[0][1]}."
for n in ast.walk(ast.parse(source)):
    if isinstance(n, ast.FunctionDef):
        assert n.end_lineno - n.lineno < 15, f"{n.name} is {n.end_lineno - n.lineno + 1} lines long."`]
      ] }
  ],
  extra: "Keep going: take one of your own first projects, and do the same with it. You will be surprised by how much you have learned."
},
{
  id: "branches", title: "Branches and conflicts", short: "When two changes meet", badge: "Peacemaker",
  text: [
    "On a team, `main` should always work. So every change gets its own branch, with a name that says what it is for: `fix-login`, `add-search`. Keep branches small and short. A branch that lives for a day merges easily, and one that lives for two months hurts.",
    "When both sides changed different things, Git combines them by itself. When both changed the same lines, it cannot know who is right. That is a conflict, and nothing to be afraid of. Git stops and marks the place in the file. Between `<<<<<<< HEAD` and `=======` is your side, and from there to `>>>>>>>` is the other one.",
    "You decide what the file should say: one side, the other, or a mix. Remove the marks, `git add` the file, and `git commit`. If you would rather think first, `git merge --abort` puts everything back."
  ],
  samples: [
    { title: "What a conflict looks like", text: "This is the file after a merge that stopped. The best answer here is probably both: `Tomato soup, 6 euro`.", code: `<<<<<<< HEAD
Soup, 6 euro
=======
Tomato soup, 5 euro
>>>>>>> better-names` }
  ],
  exercises: [
    { id: "branches-1", title: "Solve a conflict",
      git: { files: { "menu.txt": "Soup, 5 euro\n", "README.md": "Our cafe\n" }, commits: ["Add the menu"], story: ["git switch -c better-names", "echo \"Tomato soup, 5 euro\" > menu.txt", "git commit -am \"Say which soup\"", "git switch main", "echo \"Soup, 6 euro\" > menu.txt", "git commit -am \"Raise the price\""] },
      task: "On `main` someone raised the price. On the branch `better-names`, someone else gave the soup a better name. Merge the branch into `main`. Look at the conflict with `cat menu.txt`, and write the line that keeps both changes: `echo \"Tomato soup, 6 euro\" > menu.txt`. Then finish the merge.",
      tasks: [
        ["Start the merge", g => !!g.merging || g.has("menu.txt") && g.past(g.tip()).some(c => g.commits[c].parents.length > 1)],
        ["The menu says Tomato soup, 6 euro", g => g.work["menu.txt"].trim() === "Tomato soup, 6 euro"],
        ["Commit the merge", g => !g.merging && g.head === "main" && g.commits[g.tip()].parents.length > 1 && g.tree()["menu.txt"].trim() === "Tomato soup, 6 euro"],
        ["Delete the branch better-names", g => !g.branches["better-names"]]
      ],
      solution: `git merge better-names
cat menu.txt
echo "Tomato soup, 6 euro" > menu.txt
git add menu.txt
git commit -m "Merge better-names"
git branch -d better-names`,
      hint: "After the edit, `git add menu.txt` tells Git that you solved it. `git commit -m \"...\"` then finishes the merge. `git status` always tells you where you are. A branch that is merged can go: `git branch -d better-names`." },
    { id: "branches-2", title: "The urgent fix",
      git: { files: { "app.py": "print(\"helo\")\n" }, commits: ["First version"], story: ["git switch -c dark-mode", "echo \"dark = True\" > theme.py", "git add theme.py", "git commit -m \"Start dark mode\""] },
      task: "You are on `dark-mode`, half done, when a message comes in: the page says `helo`. That cannot wait. Go to `main` and make a branch `fix-typo` there. Correct the line with `echo 'print(\"hello\")' > app.py`, commit, and merge it into `main`. Then go back to `dark-mode` and merge `main` into it, so that your branch has the fix too.",
      tasks: [
        ["Create fix-typo from main, without the dark mode", g => !!g.branches["fix-typo"] && !g.has("theme.py", "fix-typo")],
        ["Fix the typo there", g => (g.tree(g.tip("fix-typo"))["app.py"] || "").includes("hello")],
        ["main has the fix, but not the dark mode", g => g.tree(g.tip("main"))["app.py"].includes("hello") && !g.has("theme.py", "main")],
        ["dark-mode has both, and you are on it", g => g.head === "dark-mode" && g.has("theme.py") && g.tree()["app.py"].includes("hello")]
      ],
      solution: `git switch main
git switch -c fix-typo
echo 'print("hello")' > app.py
git commit -am "Fix the greeting"
git switch main
git merge fix-typo
git switch dark-mode
git merge main`,
      hint: "A new branch starts where you are, so go to `main` first. To merge, stand on the branch that should receive the work. That is `main` for the fix, and then `dark-mode` for the update." }
  ],
  quiz: [
    { q: "When does Git ask you to solve a conflict?", a: ["Whenever two people edit the same file", "When both sides changed the same lines", "When a branch is old"], c: 1, why: "Changes in different places of one file are combined without a question." },
    { q: "In a conflict, what is between `<<<<<<< HEAD` and `=======`?", a: ["The branch you are on", "The branch you are merging", "The oldest version"], c: 0, why: "`HEAD` is where you are. The other side comes after the `=======`." },
    { q: "Why merge `main` into your own branch now and then?", a: ["To delete old commits", "Small conflicts early are better than a big one at the end", "Git demands it"], c: 1, why: "The longer two branches drift apart, the harder it gets to bring them together." }
  ]
},
{
  id: "pull-requests", title: "Pull requests", short: "Change code together, politely", badge: "Good colleague",
  text: [
    "On a team, you rarely merge into `main` yourself. You push your branch, and open a pull request on GitHub: a page that says, here is my change, please look. Others read it, ask questions and suggest things. Automatic checks run your tests. When all is well, it is merged there.",
    "Make it easy to say yes. Keep it small, because nobody reads 2,000 lines with care. Explain why, not only what. Say how you tested it. If you add a commit and push again, the pull request updates by itself.",
    "As a reviewer, start with the big questions. Does it solve the problem? What happens at the edges? Can someone break in? Leave the spaces to the linter. Ask instead of ordering, and say what you like too. You are reviewing the code, not the person."
  ],
  exercises: [
    { id: "pull-requests-1", title: "From branch to main",
      git: { files: { "app.py": "print(\"hello\")\n" }, commits: ["First version"], remote: [], review: { who: "Kim", wants: "test_search.py", ask: "Nice! Could you add a test in test_search.py before we merge?" } },
      task: "Add a search to the project, through a pull request. Make a branch `add-search`, create `search.py`, commit and push it. Open the pull request with `gh pr create --title \"Add search\"`. Your colleague Kim reviews it: read the answer with `gh pr view`. Do what Kim asks, push again, and merge with `gh pr merge`. Finally, get the result into your own `main`.",
      tasks: [
        ["Push the branch add-search with search.py", g => (g.commits[g.remote["add-search"]]?.files || {})["search.py"] !== undefined],
        ["Open a pull request", g => !!g.pr],
        ["Do what Kim asks, and push it", g => (g.commits[g.remote["add-search"]]?.files || {})["test_search.py"] !== undefined],
        ["Merge the pull request", g => g.pr?.state === "MERGED"],
        ["Your own main has it too", g => g.has("search.py", "main") && g.has("test_search.py", "main")]
      ],
      solution: `git switch -c add-search
echo "def search(): pass" > search.py
git add search.py
git commit -m "Add search"
git push -u origin add-search
gh pr create --title "Add search"
gh pr view
echo "def test_search(): pass" > test_search.py
git add test_search.py
git commit -m "Test the search"
git push
gh pr merge
git switch main
git pull`,
      hint: "GitHub only knows what you pushed. The first time it is `git push -u origin add-search`, and later just `git push`. After the merge on GitHub, your own `main` is behind, so go there and `git pull`. `gh` is a real tool from GitHub. On the website, buttons do the same." },
    { id: "pull-requests-2", title: "You are the reviewer",
      task: "A colleague asks for your review. The function should return the names of the users who logged in during the last `days` days, sorted, each once. The code runs, and the example looks fine. Still, there are three problems: one at the edge, one that changes something it should not, and one that a newcomer would notice. Find them and fix them.",
      starter: R`def active_users(logins, days=30):
    """logins is a list of (name, days_ago). Return the names seen in the last days, sorted."""
    names = []
    logins.sort()
    for name, days_ago in logins:
        if days_ago < 30:
            names.append(name)
    return names


print(active_users([("sam", 3), ("ada", 12), ("kim", 45)]))
`,
      solution: R`def active_users(logins, days=30):
    """logins is a list of (name, days_ago). Return the names seen in the last days, sorted."""
    return sorted({name for name, days_ago in logins if days_ago <= days})


print(active_users([("sam", 3), ("ada", 12), ("kim", 45)]))`,
      hint: "Try it with your own examples. What if Sam logged in twice? What if you ask for 7 days? Exactly `days` days ago still counts. And print the list you passed in, before and after the call.",
      checks: [
        ["Each name once, sorted", R`got = run().call("active_users", [("sam", 3), ("ada", 1), ("sam", 5)]).value
assert got == ["ada", "sam"], f"Sam logged in twice. I got {got!r}."`],
        ["The number of days counts", R`r = run()
got = r.call("active_users", [("a", 7), ("b", 8), ("c", 0)], 7).value
assert got == ["a", "c"], f"With days=7 and logins 7, 8 and 0 days ago, I got {got!r}."
got = r.call("active_users", [("a", 30), ("b", 31)]).value
assert got == ["a"], f"With 30 days, I got {got!r}."`],
        ["Leaves the caller's list alone", R`l = [("sam", 3), ("ada", 1)]
run().call("active_users", l)
assert l == [("sam", 3), ("ada", 1)], f"The list that was passed in became {l}."`]
      ] }
  ],
  quiz: [
    { q: "Which pull request gets the best review?", a: ["One with 60 lines and a clear reason", "One with 3,000 lines, to save time", "One called `updates`"], c: 0, why: "People can only read so much with care. Small and explained wins." },
    { q: "You got a comment on your pull request. How do you add the fix to it?", a: ["Open a new pull request", "Commit on the same branch and push", "Send the file by email"], c: 1, why: "The pull request follows the branch, so the new commit shows up there." },
    { q: "Which review comment is most useful?", a: ["This is wrong", "If `items` is empty, this divides by zero. Shall we return 0?", "I like other names better"], c: 1, why: "It names a case, explains what happens, and offers a way out." }
  ]
},
{
  id: "dependencies", title: "Managing packages", short: "The same setup on every computer", badge: "Quartermaster",
  text: [
    "It works on my computer. That sentence usually means that two computers have different versions of a package. You already know virtual environments: one folder of packages per project. The second half is a list of what belongs in it.",
    "That list is `requirements.txt`. `pip freeze > requirements.txt` writes down what you have, with exact versions, and `pip install -r requirements.txt` repeats it elsewhere. `flask==3.1.2` means exactly that one, `flask>=3.0` means this or newer, and `flask~=3.1.0` allows 3.1.5 but not 3.2. Versions have three parts: a bigger first number may break your code, the second brings new things, and the third only fixes.",
    "There are tools that combine both steps. `virtualenv` is an older and faster relative of `venv`. `pipenv` makes the environment and keeps two files, one with what you asked for and one with everything that was installed. `poetry` and `uv` do the same in their own way. Learn `venv` and `pip` first. The others make sense after that."
  ],
  samples: [
    { title: "One project, three ways", text: "Each block sets up the same project. Pick one of them per project, and do not mix.", code: `# venv and pip, which come with Python
python3 -m venv .venv
source .venv/bin/activate        # on Windows: .venv\\Scripts\\activate
pip install flask
pip freeze > requirements.txt

# virtualenv instead of venv
pip install virtualenv
virtualenv .venv

# pipenv does both, and writes Pipfile and Pipfile.lock
pip install pipenv
pipenv install flask
pipenv run python app.py` }
  ],
  exercises: [
    { id: "dependencies-1", title: "Which version fits?",
      task: "Write a small part of pip. `fits(version, rule)` tells whether a version such as `1.10.0` follows a rule such as `>=1.9`. The signs are `==`, `>=` and `<`. Several rules can stand in a row, with commas, as in `>=1.9,<2.0`, and then all must hold. Treat `2.0` and `2.0.0` as equal. Then `newest(versions, rule)` returns the highest version that fits, or `None`.",
      starter: R`def numbers(version):
    """Turn "1.10.0" into something that you can compare."""
    pass


def fits(version, rule):
    pass


def newest(versions, rule):
    pass


if __name__ == "__main__":
    print("1.10" > "1.9", "is why text will not do")
    print(fits("1.10.0", ">=1.9"))
    print(newest(["1.8.2", "1.9.0", "1.10.1", "2.0.0"], ">=1.9,<2.0"))
`,
      solution: R`def numbers(version):
    """Turn "1.10.0" into something that you can compare."""
    parts = [int(part) for part in version.strip().split(".")]
    return parts + [0] * (3 - len(parts))


def fits(version, rule):
    mine = numbers(version)
    for part in rule.split(","):
        part = part.strip()
        if part.startswith("=="):
            ok = mine == numbers(part[2:])
        elif part.startswith(">="):
            ok = mine >= numbers(part[2:])
        elif part.startswith("<"):
            ok = mine < numbers(part[1:])
        else:
            raise ValueError(f"unknown rule {part}")
        if not ok:
            return False
    return True


def newest(versions, rule):
    return max((v for v in versions if fits(v, rule)), key=numbers, default=None)


if __name__ == "__main__":
    print("1.10" > "1.9", "is why text will not do")
    print(fits("1.10.0", ">=1.9"))
    print(newest(["1.8.2", "1.9.0", "1.10.1", "2.0.0"], ">=1.9,<2.0"))`,
      hint: "Python compares lists item by item, so `[1, 10, 0] > [1, 9, 0]` is true. Fill short versions with zeros up to three numbers. `max` can take a `key` and a `default`.",
      checks: [
        ["One rule", R`r = run(main=False)
for v, rule, want in (("1.10.0", ">=1.9", True), ("1.9.0", ">=1.10", False), ("2.0.0", "==2.0", True), ("2.0.1", "==2.0", False), ("1.9.9", "<2.0", True), ("2.0", "<2.0.0", False), ("3", ">=3.0.0", True)):
    got = r.call("fits", v, rule).value
    assert got is want, f"fits({v!r}, {rule!r}) gave {got!r}. It should be {want}."`],
        ["Several rules", R`r = run(main=False)
for v, want in (("1.9.0", True), ("1.8.9", False), ("2.0.0", False)):
    got = r.call("fits", v, ">=1.9, <2.0").value
    assert got is want, f"fits({v!r}, '>=1.9, <2.0') gave {got!r}. It should be {want}."`],
        ["Finds the newest", R`r = run(main=False)
got = r.call("newest", ["1.2.0", "1.10.0", "1.9.3", "2.1.0"], "<2.0").value
assert got == "1.10.0", f"I got {got!r}."
assert r.call("newest", ["1.0.0"], ">=2.0").value is None, "When nothing fits, return None."`]
      ] }
  ],
  quiz: [
    { q: "A colleague clones your project. What do they run to get the packages?", a: ["`pip freeze`", "`pip install -r requirements.txt`", "`python3 -m venv .venv` only"], c: 1, why: "After making an environment, this installs exactly what the list says." },
    { q: "A package goes from 2.4.1 to 3.0.0. What does that tell you?", a: ["Only bugs were fixed", "Something may work differently, so read the notes", "It is the third package"], c: 1, why: "A new first number is a warning that old code may break." },
    { q: "Should the folder `.venv` go into Git?", a: ["Yes, so that everyone has it", "No, only the list of packages", "Only on Windows"], c: 1, why: "It is large, and made for one computer. The list is enough to build it again." }
  ]
},
{
  id: "strategy", title: "Solving hard problems", short: "What to do when you are stuck", badge: "Strategist",
  text: [
    "Some problems do not give in at first sight. Good programmers do not see the answer faster. They have a routine. First, say the problem in your own words, and write down three examples, one of them nasty. Then solve one example by hand, slowly, and watch what you do. That is often the algorithm.",
    "Next, write the simplest thing that works, even if it is slow. It gives you something to compare with. Then look for the waste. Do you search the same list again and again? A set or a dictionary finds things at once. Does sorting first make it easy? Can you solve a smaller version, and build on it?",
    "How slow is slow? Count the steps as the data grows. One loop over 1,000 items is 1,000 steps. A loop inside a loop is a million, and for 10,000 items, a hundred million. People write this as O(n) and O(n²). And when you are stuck for real, explain the problem aloud to someone, or to a rubber duck. It works surprisingly often."
  ],
  example: R`import time


def slow(numbers):
    """Which numbers appear more than once? Looks through the rest of the list for each one."""
    return {n for i, n in enumerate(numbers) if n in numbers[i + 1:]}


def fast(numbers):
    """The same, but remembers what it has seen."""
    seen, twice = set(), set()
    for n in numbers:
        if n in seen:
            twice.add(n)
        seen.add(n)
    return twice


for size in [500, 1000, 2000]:
    numbers = list(range(size)) + [7]
    for solve in [slow, fast]:
        start = time.perf_counter()
        solve(numbers)
        ms = (time.perf_counter() - start) * 1000
        print(f"{size} numbers, {solve.__name__}: {ms:.1f} ms")`,
  note: "Twice as many numbers take the slow one about four times as long. The fast one hardly notices.",
  exercises: [
    { id: "strategy-1", title: "The pair",
      task: "Write `pair(prices, total)`. It returns two prices from the list that add up to `total`, as a tuple in the order of the list, or `None`. The same item cannot be used twice. If there are several pairs, return the one that is complete first when you read from the left. A loop in a loop works, but the check has a list of 5,000 prices and little patience.",
      starter: R`def pair(prices, total):
    pass


print(pair([3, 9, 4, 7], 11))
print(pair([5, 1], 10))
`,
      solution: R`def pair(prices, total):
    seen = set()
    for price in prices:
        if total - price in seen:
            return total - price, price
        seen.add(price)
    return None


print(pair([3, 9, 4, 7], 11))
print(pair([5, 1], 10))`,
      hint: "Do it by hand. At 7 with a total of 11, you know exactly what you need: a 4. So the question is only whether you have seen a 4 before. A set answers that at once.",
      checks: [
        ["Finds the pair", R`r = run()
for p, t, want in (([3, 9, 4, 7], 11, (4, 7)), ([5, 5], 10, (5, 5)), ([1, 2, 3, 4], 5, (2, 3))):
    got = r.call("pair", p, t).value
    assert got == want, f"pair({p}, {t}) gave {got!r}. It should be {want}."`],
        ["Knows when there is none", R`r = run()
for p, t in (([5, 1], 10), ([], 3), ([4], 4)):
    got = r.call("pair", p, t).value
    assert got is None, f"pair({p}, {t}) gave {got!r}. It should be None."`],
        ["Is fast enough", R`import time
r = run(); p = list(range(0, 10000, 2)); start = time.perf_counter()
r.call("pair", p, 20001)
took = time.perf_counter() - start
assert took < 0.25, f"With 5,000 prices it took {took:.1f} seconds. Look for a way with only one loop."`]
      ] },
    { id: "strategy-2", title: "Free time",
      task: "Write `free(meetings, start, end)`. `meetings` is a list of `(from, to)` in hours, in any order, and they can overlap. Return the gaps between `start` and `end` as a list of tuples, in order. For example, `free([(13, 14), (9, 11), (10, 12)], 8, 17)` gives `[(8, 9), (12, 13), (14, 17)]`. All meetings are between start and end.",
      starter: R`def free(meetings, start, end):
    pass


print(free([(13, 14), (9, 11), (10, 12)], 8, 17))
`,
      solution: R`def free(meetings, start, end):
    gaps = []
    busy_until = start
    for begins, ends in sorted(meetings):
        if begins > busy_until:
            gaps.append((busy_until, begins))
        busy_until = max(busy_until, ends)
    if busy_until < end:
        gaps.append((busy_until, end))
    return gaps


print(free([(13, 14), (9, 11), (10, 12)], 8, 17))`,
      hint: "Sort first. Then walk through the day and remember one thing: until when you are busy. A meeting that starts later than that leaves a gap. The nasty example is a short meeting inside a long one, so use `max`.",
      checks: [
        ["Finds the gaps", R`got = run().call("free", [(13, 14), (9, 11), (10, 12)], 8, 17).value
assert got == [(8, 9), (12, 13), (14, 17)], f"I got {got!r}."`],
        ["A short meeting inside a long one", R`got = run().call("free", [(9, 15), (10, 11)], 8, 17).value
assert got == [(8, 9), (15, 17)], f"With meetings 9 to 15 and 10 to 11, I got {got!r}."`],
        ["Full days and empty days", R`r = run()
for m, want in (([], [(8, 17)]), ([(8, 17)], []), ([(8, 12), (12, 17)], [])):
    got = r.call("free", m, 8, 17).value
    assert got == want, f"For {m} I got {got!r}. It should be {want}."`],
        ["Leaves your calendar alone", R`m = [(13, 14), (9, 10)]; run().call("free", m, 8, 17)
assert m == [(13, 14), (9, 10)], "The list of meetings was changed. Use sorted(...) instead of .sort()."`]
      ] }
  ],
  quiz: [
    { q: "What should you do before writing code for a hard problem?", a: ["Pick the fastest algorithm", "Solve a few examples by hand", "Search for a library"], c: 1, why: "It shows whether you understood the problem, and often shows the way too." },
    { q: "A loop inside a loop takes 1 second for 1,000 items. About how long for 10,000?", a: ["10 seconds", "100 seconds", "2 seconds"], c: 1, why: "Ten times as many items, each compared with ten times as many: a hundred times the work." },
    { q: "Which is fastest to ask whether something is in there?", a: ["A list", "A set", "They are equal"], c: 1, why: "A list looks at one item after another. A set goes straight to the right place." }
  ]
},
{
  id: "level-3-test", test: true, title: "Level test", short: "Sixteen questions on this level", badge: "Intermediate passed", pass: 13,
  text: [
    "This covers the Intermediate level. You need 13 out of 16 to pass, and you can take it as often as you like.",
    "Many questions ask what you would do, not only what Python does. There is always one best answer."
  ],
  exercises: [],
  quiz: [
    { q: "What does this print?", code: R`class Shape(ABC):
    @abstractmethod
    def area(self): ...

class Dot(Shape):
    def area(self):
        return 0

print(Dot().area())`, a: ["0", "A TypeError", "None"], c: 0, why: "`Dot` keeps the promise, so it can be created." },
    { q: "What does this print?", code: R`print(re.sub(r"\d+", "#", "a12b3"))`, a: ["a##b#", "a#b#", "a12b3"], c: 1, why: "`\\d+` takes a whole group of digits at once, and replaces it with one sign." },
    { q: "Which pattern fits a whole text of exactly four digits?", a: ["`re.search(r\"\\d{4}\", text)`", "`re.fullmatch(r\"\\d{4}\", text)`", "`re.findall(r\"\\d\", text)`"], c: 1, why: "`search` is also happy with four digits inside a longer text." },
    { q: "How do you open a photo to copy its bytes?", a: ["`open(name)`", "`open(name, \"rb\")`", "`open(name, \"bytes\")`"], c: 1, why: "`r` for reading and `b` for bytes." },
    { q: "Someone types `'; DROP TABLE users; --` into your form. When is that harmless?", a: ["When you use `?` and pass the value separately", "When you use an f-string", "When the form has a maximum length"], c: 0, why: "Then the database never reads it as SQL." },
    { q: "Which query counts orders per customer?", a: ["`SELECT customer, COUNT(*) FROM orders GROUP BY customer`", "`SELECT COUNT(customer) FROM orders`", "`SELECT customer FROM orders ORDER BY customer`"], c: 0, why: "`GROUP BY` makes one row for each customer, and `COUNT(*)` counts inside each group." },
    { q: "Taking money from one account works, but adding it to the other fails. What saves you?", a: ["An index", "A transaction", "A foreign key"], c: 1, why: "It undoes the first step when the second one fails." },
    { q: "In Flask, which answer fits when an id does not exist?", a: ["200 with an empty page", "404", "500"], c: 1, why: "It tells people and programs that there is nothing here." },
    { q: "A template shows a comment with `{{ comment }}`. Someone wrote `<script>`. What happens?", a: ["The script runs", "The page shows `<script>` as text", "Flask answers 400"], c: 1, why: "Templates escape values, so they are shown and not obeyed." },
    { q: "How should you store passwords?", a: ["Encrypted, with the key beside them", "As salted hashes from a slow function", "As `md5` hashes"], c: 1, why: "Then even a stolen database does not reveal them easily." },
    { q: "What does this test check?", code: R`def test_x():
    with pytest.raises(ValueError):
        parse("")`, a: ["That `parse(\"\")` returns ValueError", "That `parse(\"\")` raises a ValueError", "That `parse` never fails"], c: 1, why: "If no such error comes, the test fails." },
    { q: "What is the right order in test-driven development?", a: ["Code, test, clean up", "Test that fails, code, clean up", "Clean up, code, test"], c: 1, why: "Red, green, refactor." },
    { q: "What will Black not do for you?", a: ["Split long lines", "Choose better names", "Fix spaces"], c: 1, why: "Layout is for tools. Meaning is for you." },
    { q: "After a conflict you have edited the file. What comes next?", a: ["`git add`, then `git commit`", "`git push`", "`git merge --abort`"], c: 0, why: "`add` marks the conflict as solved, and the commit finishes the merge." },
    { q: "What does `flask~=3.1.0` allow?", a: ["Only 3.1.0", "3.1.5, but not 3.2", "Anything from 3.1.0 up"], c: 1, why: "Fixes are welcome, bigger steps are not." },
    { q: "Your program checks `if x in big_list` in a loop, and is slow. What helps most?", a: ["Shorter names", "Turning the list into a set first", "Running it twice"], c: 1, why: "A set finds a value at once, however large it is." }
  ]
}
];
LEVEL3.forEach(l => COURSE.push({ level: 3, ...l }));
