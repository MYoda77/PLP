// The Expert level. Same shape as course.js. FastAPI, OpenCV and DuckDB are real, and fetched when a program uses them.
// What cannot run in a page, such as PyTorch, Docker and Qiskit, is shown as a sample, and rebuilt small to see how it works.

const LEVEL5 = [
{
  id: "growth", title: "How work grows", short: "Think in big O before you build", badge: "Growth expert",
  text: [
    "A program that is fine for 100 rows can be hopeless for a million. What counts is not how long it takes, but how that changes when the data grows. Big O notation says it in short. `O(n)`: twice the data, twice the work. `O(n²)`: twice the data, four times the work. `O(log n)`: twice the data, one step more. `O(1)`: always the same.",
    "Know the costs of what you use daily. Looking in a dictionary or a set is `O(1)`, and in a list it is `O(n)`. Sorting is `O(n log n)`. Taking the first item off a list moves all others, so `list.pop(0)` is `O(n)`, while `deque.popleft()` is `O(1)`. A `heapq` hands you the smallest item in `O(log n)`.",
    "The notation leaves out constant factors, and it is about large amounts. For 20 items, the simple way often wins. Some costs also come seldom but heavy: a list sometimes has to move house when it grows, yet over many appends each one is still cheap. And for some problems, such as the best round trip past many cities, nobody knows a fast exact method. There, a good answer has to do."
  ],
  example: R`from bisect import bisect_left


def linear(numbers, wanted):
    for steps, number in enumerate(numbers, 1):
        if number == wanted:
            break
    return steps


def halving(numbers, wanted):
    low, high, steps = 0, len(numbers), 0
    while low < high:
        steps += 1
        middle = (low + high) // 2
        if numbers[middle] < wanted:
            low = middle + 1
        else:
            high = middle
    return steps


print("     items    one by one    halving")
for size in (10, 1_000, 100_000):
    numbers = range(size)
    print(f"{size:>10,}{linear(numbers, size - 1):>14,}{halving(numbers, size - 1):>11}")

print("The standard library can do it too:", bisect_left([1, 3, 5, 7], 5))`,
  note: "A million items would need about 20 steps by halving. It only works because the numbers are sorted. Sorting costs something as well, so it pays off when you search more than a few times.",
  exercises: [
    { id: "growth-1", title: "The ten largest of millions",
      task: "Write `largest(numbers, k)`, which returns the `k` largest numbers, largest first. The numbers come from any source, one at a time, and there may be far too many to keep. So remember no more than `k` of them. Use a heap: `heapq.heappush` and `heapq.heappushpop`, and not the ready-made `nlargest`.",
      starter: R`import heapq


def largest(numbers, k):
    return sorted(numbers, reverse=True)[:k]


if __name__ == "__main__":
    print(largest((n * 7919 % 100_003 for n in range(50_000)), 5))
`,
      solution: R`import heapq


def largest(numbers, k):
    best = []
    for number in numbers:
        if len(best) < k:
            heapq.heappush(best, number)
        elif best and number > best[0]:
            heapq.heappushpop(best, number)
    return sorted(best, reverse=True)


if __name__ == "__main__":
    print(largest((n * 7919 % 100_003 for n in range(50_000)), 5))`,
      hint: "In a heap, `best[0]` is always the smallest. That is the one that has to leave when a larger number arrives. `heappushpop` puts one in and takes the smallest out.",
      checks: [
        ["Finds the largest", R`r = run(main=False)
for a, k, w in (([5, 1, 9, 3, 9], 3, [9, 9, 5]), ([2, 1], 5, [2, 1]), ([], 3, []), ([-5, -2, -9], 1, [-2]), ([1, 2], 0, [])):
    got = r.call("largest", a, k).value
    assert got == w, f"largest({a}, {k}) is {got}. It should be {w}."`],
        ["Remembers only a few", R`import weakref
class N(float): pass
refs, top = [], [0]
def feed():
    for i in range(2000):
        n = N(i * 7919 % 10007); refs.append(weakref.ref(n)); yield n
        del n; top[0] = max(top[0], sum(x() is not None for x in refs[-300:]))
got = run(main=False).call("largest", feed(), 5).value
assert len(got) == 5 and top[0] < 15, f"At one moment, more than {top[0] - 1} numbers were in memory. Keep only k of them."`],
        ["Without shortcuts", R`import ast
names = {getattr(n, "attr", getattr(n, "id", "")) for n in ast.walk(ast.parse(source))} | {a.name for n in ast.walk(ast.parse(source)) if isinstance(n, ast.ImportFrom) for a in n.names}
assert "nlargest" not in names, "nlargest does it for you. Build it yourself this time."`]
      ] },
    { id: "growth-2", title: "A cache that forgets",
      task: "Write a class `Cache(size)` with `get(key)`, which returns the value or `None`, and `put(key, value)`. When there are more than `size` keys, the one that was not used for the longest time has to go. Both getting and putting count as use. All of it must be `O(1)`, however large the cache is. An `OrderedDict` with `move_to_end` helps.",
      starter: R`from collections import OrderedDict


class Cache:
    def __init__(self, size):
        self.size = size

    def get(self, key):
        pass

    def put(self, key, value):
        pass


if __name__ == "__main__":
    cache = Cache(2)
    cache.put("a", 1)
    cache.put("b", 2)
    cache.get("a")
    cache.put("c", 3)
    print(cache.get("a"), cache.get("b"), cache.get("c"))
`,
      solution: R`from collections import OrderedDict


class Cache:
    def __init__(self, size):
        self.size = size
        self.items = OrderedDict()

    def get(self, key):
        if key not in self.items:
            return None
        self.items.move_to_end(key)
        return self.items[key]

    def put(self, key, value):
        self.items[key] = value
        self.items.move_to_end(key)
        if len(self.items) > self.size:
            self.items.popitem(last=False)


if __name__ == "__main__":
    cache = Cache(2)
    cache.put("a", 1)
    cache.put("b", 2)
    cache.get("a")
    cache.put("c", 3)
    print(cache.get("a"), cache.get("b"), cache.get("c"))`,
      hint: "Keep the keys in the order of use, the latest at the end. `move_to_end(key)` moves one there. `popitem(last=False)` removes the first, which is the one that was unused the longest.",
      checks: [
        ["Forgets the right one", R`C = run(main=False).vars["Cache"]; c = C(2)
c.put("a", 1); c.put("b", 2); assert c.get("a") == 1, "get should return the value."
c.put("c", 3); got = [c.get(k) for k in "abc"]
assert got == [1, None, 3], f"After a, b, using a, and c, the cache holds {got} for a, b and c. b was unused the longest."
c = C(2); c.put("a", 1); c.put("b", 2); c.put("a", 9); c.put("c", 3); got = [c.get(k) for k in "abc"]
assert got == [9, None, 3], f"Putting a again is use as well. For a, b and c I got {got}."`],
        ["Keeps empty values", R`c = run(main=False).vars["Cache"](3)
c.put("x", 0); c.put("y", ""); assert c.get("x") == 0 and c.get("y") == "", "0 and an empty text are values too."
assert c.get("nothing") is None, "An unknown key gives None."`],
        ["Is fast when it is full", R`class K:
    steps = 0
    def __init__(s, n): s.n = n
    def __hash__(s): return hash(s.n)
    def __eq__(s, o): K.steps += 1; return s.n == o.n
c = run(main=False).vars["Cache"](1000)
for i in range(3000): c.put(K(i), i)
K.steps = 0
for i in range(2000, 3000): assert c.get(K(i)) == i, "A key that should still be there is gone."
assert K.steps < 20000, f"For 1,000 lookups it compared keys {K.steps:,} times. Do not search through a list."`]
      ] }
  ],
  quiz: [
    { q: "A function has a loop over all users, and in it another loop over all users. How does the work grow?", a: ["O(n)", "O(n²)", "O(log n)"], c: 1, why: "For each of the n users it does n steps. Ten times the users means a hundred times the work." },
    { q: "Which is cheapest for a queue with a million waiting jobs?", a: ["`jobs.pop(0)` on a list", "`jobs.popleft()` on a deque", "`sorted(jobs)[0]`"], c: 1, why: "A list has to move all the others one place forward, every single time." },
    { q: "Method A is O(n) and takes 5 seconds. Method B is O(n²) and takes 1 second, both for today's data. Which one do you choose?", a: ["Always A", "Always B", "It depends on how much the data will grow"], c: 2, why: "With ten times the data, A takes 50 seconds and B 100. If it never grows, B is fine." }
  ]
},
{
  id: "design", title: "Design patterns, the Python way", short: "Old ideas, with less code", badge: "Pattern architect",
  text: [
    "The same design problems return in every large program, and the good answers have names. That is what design patterns are: words with which developers understand each other quickly. Many come from languages where everything has to be a class. In Python, a function or a dictionary is often enough.",
    "Strategy: pass in the part that varies, as `sorted(key=...)` does. Observer: others sign up to hear when something happens. Registry: plugins announce themselves, so that the core never has to know them. Command: an action becomes an object, so that you can store it, repeat it or undo it. Adapter: a thin layer that makes something strange look familiar.",
    "Two principles behind most of them: code that changes for different reasons belongs in different places, and it is better to put objects together than to build deep family trees of classes. But a pattern is an answer. Without the question, it only makes your code heavier. Wait for the second or third time that something hurts."
  ],
  example: R`from collections import defaultdict


class Shop:
    """The shop does not know who is listening. That is the observer pattern."""

    def __init__(self):
        self.listeners = defaultdict(list)

    def on(self, event):
        def sign_up(function):
            self.listeners[event].append(function)
            return function

        return sign_up

    def happens(self, event, **details):
        for function in self.listeners[event]:
            function(**details)


shop = Shop()


@shop.on("sale")
def print_receipt(item, price):
    print(f"Receipt: {item}, {price} euro")


@shop.on("sale")
def count_income(item, price):
    income.append(price)


income = []
shop.happens("sale", item="lamp", price=40)
shop.happens("sale", item="mug", price=8)
print("Income:", sum(income))`,
  note: "Add a third listener that says thank you, without touching the class or the two others. That is what this pattern gives you. Its price: you can no longer see in one place what happens at a sale.",
  exercises: [
    { id: "design-1", title: "Plugins that register themselves",
      task: "Write a decorator `exporter(kind)` that puts a function into the dictionary `EXPORTERS`, under that name, and returns the function unchanged. A name that is taken raises a `ValueError`. Then `export(rows, kind)` calls the right one. An unknown kind raises a `ValueError` whose text names the kinds that do exist, sorted. Finally, add two exporters for a list of dictionaries: `csv`, with a line of names on top and commas between, and `markdown`, a table such as `| a | b |`, then `| --- | --- |`, then the rows.",
      starter: R`EXPORTERS = {}


def exporter(kind):
    pass


def export(rows, kind):
    pass


# add the exporters csv and markdown here


if __name__ == "__main__":
    rows = [{"name": "Ada", "age": 36}, {"name": "Sam", "age": 41}]
    print(export(rows, "csv"))
    print(export(rows, "markdown"))
`,
      solution: R`EXPORTERS = {}


def exporter(kind):
    def register(function):
        if kind in EXPORTERS:
            raise ValueError(f"there is an exporter for {kind} already")
        EXPORTERS[kind] = function
        return function

    return register


def export(rows, kind):
    if kind not in EXPORTERS:
        raise ValueError(f"unknown kind {kind}, choose from {', '.join(sorted(EXPORTERS))}")
    return EXPORTERS[kind](rows)


@exporter("csv")
def to_csv(rows):
    lines = [rows[0].keys(), *(row.values() for row in rows)]
    return "\n".join(",".join(map(str, line)) for line in lines)


@exporter("markdown")
def to_markdown(rows):
    lines = [rows[0].keys(), ["---"] * len(rows[0]), *(row.values() for row in rows)]
    return "\n".join(f"| {' | '.join(map(str, line))} |" for line in lines)


if __name__ == "__main__":
    rows = [{"name": "Ada", "age": 36}, {"name": "Sam", "age": 41}]
    print(export(rows, "csv"))
    print(export(rows, "markdown"))`,
      hint: "A decorator with an argument is a function that returns the real decorator. So `exporter(\"csv\")` returns `register`, and Python then calls `register(to_csv)`.",
      checks: [
        ["Registers a function", R`r = run(main=False); f = lambda rows: len(rows)
assert r.vars["exporter"]("count")(f) is f, "The decorator should return the same function."
got = r.call("export", [1, 2, 3], "count").value
assert got == 3, f"A new exporter that counts rows gave {got}."
try: r.vars["exporter"]("count")(f)
except ValueError: pass
else: raise AssertionError("A second exporter with the same name should raise a ValueError.")`],
        ["Explains an unknown kind", R`f = run(main=False).vars["export"]
try: f([], "pdf")
except ValueError as e: text = str(e)
else: raise AssertionError("An unknown kind should raise a ValueError.")
assert "csv, markdown" in text, f"The message is {text!r}. Name what does exist: csv, markdown."`],
        ["Writes CSV and Markdown", R`r = run(main=False); rows = [{"a": 1, "b": "x"}, {"a": 2, "b": "y"}]
got = r.call("export", rows, "csv").value.strip()
assert got == "a,b\n1,x\n2,y", f"The CSV is {got!r}."
got = r.call("export", rows, "markdown").value.strip()
assert got == "| a | b |\n| --- | --- |\n| 1 | x |\n| 2 | y |", f"The table is {got!r}."`]
      ] },
    { id: "design-2", title: "Undo, with commands",
      task: "Write a class `Editor` with an attribute `text`, empty at first, and the methods `insert(place, words)`, `delete(start, end)`, `undo()` and `redo()`. Undo takes back the last action, as often as you like, and redo does it again. A new action after an undo clears what could be redone. When there is nothing to undo or redo, nothing happens. Do not store the whole text for every step, for it might be a book. Store what is needed to go back and forth.",
      starter: R`class Editor:
    def __init__(self):
        self.text = ""

    def insert(self, place, words):
        pass

    def delete(self, start, end):
        pass

    def undo(self):
        pass

    def redo(self):
        pass


if __name__ == "__main__":
    editor = Editor()
    editor.insert(0, "Hello world")
    editor.delete(5, 11)
    editor.insert(5, " Python")
    print(editor.text)
    editor.undo()
    editor.undo()
    print(editor.text)
    editor.redo()
    print(editor.text)
`,
      solution: R`class Editor:
    """Every action is: at this place, replace the old words by the new ones."""

    def __init__(self):
        self.text = ""
        self.done = []
        self.undone = []

    def replace(self, place, old, new):
        self.text = self.text[:place] + new + self.text[place + len(old) :]

    def act(self, place, old, new):
        self.replace(place, old, new)
        self.done.append((place, old, new))
        self.undone.clear()

    def insert(self, place, words):
        self.act(place, "", words)

    def delete(self, start, end):
        self.act(start, self.text[start:end], "")

    def undo(self):
        if self.done:
            place, old, new = action = self.done.pop()
            self.replace(place, new, old)
            self.undone.append(action)

    def redo(self):
        if self.undone:
            action = self.undone.pop()
            self.replace(*action)
            self.done.append(action)


if __name__ == "__main__":
    editor = Editor()
    editor.insert(0, "Hello world")
    editor.delete(5, 11)
    editor.insert(5, " Python")
    print(editor.text)
    editor.undo()
    editor.undo()
    print(editor.text)
    editor.redo()
    print(editor.text)`,
      hint: "Inserting and deleting are both the same action: at a place, replace old words by new ones. When you insert, the old words are empty. To undo, swap old and new. Two lists are enough, one for what is done and one for what is undone.",
      checks: [
        ["Inserts and deletes", R`e = run(main=False).vars["Editor"]()
e.insert(0, "Hello world"); e.insert(5, ","); assert e.text == "Hello, world", f"The text is {e.text!r}."
e.delete(0, 7); assert e.text == "world", f"After deleting the first 7 signs it is {e.text!r}."`],
        ["Undo and redo", R`e = run(main=False).vars["Editor"](); states = [""]
for f, a in ((e.insert, (0, "abcdef")), (e.delete, (1, 3)), (e.insert, (2, "XY")), (e.delete, (0, 5))): f(*a); states.append(e.text)
assert states == ["", "abcdef", "adef", "adXYef", "f"], f"The text went through {states}."
for s in states[-2::-1]: e.undo(); assert e.text == s, f"Undo gave {e.text!r}. It should be {s!r}."
e.undo(); assert e.text == "", "With nothing left to undo, nothing should happen."
for s in states[1:]: e.redo(); assert e.text == s, f"Redo gave {e.text!r}. It should be {s!r}."
e.redo(); assert e.text == "f", "With nothing left to redo, nothing should happen."`],
        ["A new action clears redo", R`e = run(main=False).vars["Editor"]()
e.insert(0, "a"); e.insert(1, "b"); e.undo(); e.insert(1, "c"); e.redo()
assert e.text == "ac", f"After undo, a new action and redo, the text is {e.text!r}. It should be 'ac'."`],
        ["Stores only what changed", R`import gc
e = run(main=False).vars["Editor"](); e.insert(0, "x" * 50000)
for i in range(30): e.insert(i, "y")
def size(o, seen):
    if id(o) in seen: return 0
    seen.add(id(o))
    if isinstance(o, str): return len(o)
    if isinstance(o, (list, tuple, set)) or hasattr(o, "popleft"): return sum(size(x, seen) for x in o)
    if isinstance(o, dict): return sum(size(x, seen) for x in o.values())
    return size(vars(o), seen) if hasattr(o, "__dict__") and not callable(o) else 0
n = size(vars(e), set())
assert n < 300000, f"After 30 small changes, the editor holds {n:,} letters. Do not keep a copy of the text for each step."`]
      ] }
  ],
  quiz: [
    { q: "You pass a function to say how a price is worked out. Which pattern is that?", a: ["Strategy", "Observer", "Singleton"], c: 0, why: "The part that varies is passed in. In Python, a plain function does it." },
    { q: "Why does a command object make undo easy?", a: ["It is faster", "Each action is stored with what is needed to turn it back", "It prevents mistakes"], c: 1, why: "An action that was only a call is gone. An object can be kept." },
    { q: "Your program has one kind of report. Do you build a system for plugins?", a: ["Yes, you never know", "No, wait until a second and third kind really come", "Only in large companies"], c: 1, why: "Guessing the future makes code heavier today, and the guess is often wrong." }
  ]
},
{
  id: "internals", title: "Under the bonnet", short: "What Python really does with your code", badge: "Mechanic",
  text: [
    "When you run a file, Python first compiles it to bytecode: small steps for a pretend machine. The module `dis` shows them. A loop then reads one step at a time and carries it out. That loop is why pure Python is slower than C, and why NumPy, which does the whole loop in C, is so quick.",
    "Everything is an object, and a name is only a label on it. `b = a` puts a second label on the same object. Python counts the labels, and when none is left, the object goes. Objects that point at each other in a circle would stay forever, so a second collector, `gc`, looks for those from time to time.",
    "For a long time, one lock, the GIL, has made sure that only one thread runs Python code at a time. That keeps the counting safe and simple, but threads cannot calculate at the same moment. Since Python 3.13 there is a second build without that lock, and since 3.14 it is officially supported, though not the default. Knowing these things rarely changes what you write. It helps you to explain what you see."
  ],
  example: R`import dis
import gc
import weakref


def double(x):
    return x * 2


dis.dis(double)
print("Constants:", double.__code__.co_consts, "- names:", double.__code__.co_varnames)


class Node:
    pass


a = Node()
watch = weakref.ref(a)       # looks at the object without counting as a label
b = a
del a
print("One label left, still here:", watch() is not None)
del b
print("No label left, gone:", watch() is None)

gc.disable()                 # let us do it by hand
a, b = Node(), Node()
a.friend, b.friend = b, a    # a circle
watch = weakref.ref(a)
del a, b
print("A circle stays:", watch() is not None)
gc.collect()
print("Until gc comes by:", watch() is None)
gc.enable()`,
  note: "The names of the steps differ between versions of Python, so never build on them. Try `dis.dis` on a function with a `for` loop, and look for `FOR_ITER`.",
  exercises: [
    { id: "internals-1", title: "Build the for loop yourself",
      task: "A `for` loop is only a short way to write something else: ask for an iterator, call `next` until `StopIteration`, and then run the `else`. Write `each(items, work, otherwise=None)` without `for`. It calls `work(item)` for every item. When `work` returns the text `break`, it stops. When the loop was not broken off, and `otherwise` was given, it calls `otherwise()`. It returns the number of items that it took. A `StopIteration` that comes from `work` itself must not end the loop silently.",
      starter: R`def each(items, work, otherwise=None):
    pass


if __name__ == "__main__":
    print(each("abc", print, lambda: print("all done")))
    print(each([1, 2, 3], lambda n: "break" if n == 2 else None, lambda: print("never shown")))
`,
      solution: R`def each(items, work, otherwise=None):
    iterator = iter(items)
    taken = 0
    while True:
        try:
            item = next(iterator)
        except StopIteration:
            break
        taken += 1
        if work(item) == "break":
            return taken
    if otherwise:
        otherwise()
    return taken


if __name__ == "__main__":
    print(each("abc", print, lambda: print("all done")))
    print(each([1, 2, 3], lambda n: "break" if n == 2 else None, lambda: print("never shown")))`,
      hint: "Only the line with `next(iterator)` belongs in the `try`. If `work(item)` is in there as well, its own `StopIteration` is mistaken for the end.",
      checks: [
        ["Visits every item", R`r = run(main=False); seen = []; end = []
got = r.call("each", (c for c in "abc"), seen.append, lambda: end.append(1)).value
assert (got, seen, end) == (3, ["a", "b", "c"], [1]), f"It returned {got}, visited {seen}, and called otherwise {len(end)} times."
assert r.call("each", [], seen.append).value == 0, "An empty list gives 0, also without otherwise."`],
        ["Stops at break", R`seen, end = [], []
def work(n): seen.append(n); return "break" if n == 2 else None
got = run(main=False).call("each", [1, 2, 3], work, lambda: end.append(1)).value
assert (got, seen, end) == (2, [1, 2], []), f"It returned {got}, visited {seen}, and called otherwise {len(end)} times. After a break, otherwise is not called."`],
        ["Does not swallow errors", R`f = run(main=False).vars["each"]
def work(n): raise StopIteration
try: f([1, 2], work)
except (StopIteration, RuntimeError): pass
else: raise AssertionError("work raised a StopIteration of its own, and nobody noticed. Keep the try small.")`],
        ["Without for", R`import ast
assert not any(isinstance(n, (ast.For, ast.comprehension)) for n in ast.walk(ast.parse(source))), "There is still a for in there."`]
      ] },
    { id: "internals-2", title: "Three famous traps",
      task: "Each of these three functions has a bug that comes from how Python works inside. `add(item, basket)`: without a basket, everybody shares the same one. `multipliers(n)`: all functions multiply by the same number. `grid(rows, columns)`: when you change one cell, a whole column changes. Repair them. The calls stay the same.",
      starter: R`def add(item, basket=[]):
    basket.append(item)
    return basket


def multipliers(n):
    """[x * 0, x * 1, x * 2, ...] as functions."""
    return [lambda x: x * i for i in range(n)]


def grid(rows, columns):
    return [[0] * columns] * rows


if __name__ == "__main__":
    print(add("apple"), add("pear"))
    print([f(10) for f in multipliers(3)])
    cells = grid(2, 3)
    cells[0][0] = 1
    print(cells)
`,
      solution: R`def add(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket


def multipliers(n):
    """[x * 0, x * 1, x * 2, ...] as functions."""
    return [lambda x, i=i: x * i for i in range(n)]


def grid(rows, columns):
    return [[0] * columns for _ in range(rows)]


if __name__ == "__main__":
    print(add("apple"), add("pear"))
    print([f(10) for f in multipliers(3)])
    cells = grid(2, 3)
    cells[0][0] = 1
    print(cells)`,
      hint: "A default value is made once, when the function is defined. A lambda looks up `i` when it is called, and by then the loop is over: `i=i` in its arguments stores the value of now. And `[row] * 3` is three labels on the same row.",
      checks: [
        ["Each its own basket", R`r = run(main=False); a, b = r.call("add", "x").value, r.call("add", "y").value
assert (a, b) == (["x"], ["y"]), f"Two calls without a basket gave {a} and {b}."
mine = []; got = r.call("add", "z", mine).value
assert got is mine and mine == ["z"], "A basket that is passed in should still be used, also when it is empty."`],
        ["Each its own number", R`got = [f(10) for f in run(main=False).call("multipliers", 4).value]
assert got == [0, 10, 20, 30], f"For 10, the four functions gave {got}."`],
        ["Each row its own", R`g = run(main=False).call("grid", 3, 2).value; g[1][0] = 5
assert g == [[0, 0], [5, 0], [0, 0]], f"After changing one cell, the grid is {g}."`]
      ] }
  ],
  quiz: [
    { q: "What is a `.pyc` file?", a: ["A program for the processor", "Stored bytecode, so that Python need not compile again", "A backup"], c: 1, why: "It saves time at the start. The program itself does not run any faster." },
    { q: "`a = [1]`, `b = a`, `b.append(2)`. What is `a`?", a: ["`[1]`", "`[1, 2]`", "An error"], c: 1, why: "There is one list with two labels." },
    { q: "In the normal build of Python 3.14, can two threads run Python code at the very same moment?", a: ["Yes, always", "No, the GIL lets one through at a time", "Only on servers"], c: 1, why: "The free-threaded build can, but it is a separate choice. Waiting for the network releases the lock in both." }
  ]
},
{
  id: "metaprogramming", title: "Classes that write themselves", short: "How frameworks do their magic", badge: "Illusionist",
  text: [
    "How does an ORM know your columns, when all you wrote is `name: str`? How does a web framework find your views? They use the hooks that Python offers while a class is being made. Read this lesson to understand frameworks. In your own programs you will need it seldom.",
    "A descriptor is an object that lives in a class and takes over reading and writing an attribute. It has `__get__` and `__set__`, and Python tells it its own name by `__set_name__`. `property` works this way, and so do methods. `__init_subclass__` is called whenever somebody makes a subclass, which is a fine moment to register it or to check it.",
    "One level deeper are metaclasses, the classes of classes. `type` is the usual one, and `type(\"Dog\", (), {\"legs\": 4})` makes a class without the word `class`. Since `__init_subclass__` and `__set_name__` exist, you hardly need a metaclass of your own. Tim Peters, who wrote the Zen of Python, said: if you wonder whether you need them, you don't."
  ],
  example: R`class Between:
    """An attribute that has to stay between two numbers."""

    def __init__(self, low, high):
        self.low, self.high = low, high

    def __set_name__(self, owner, name):
        self.name = name

    def __get__(self, thing, owner=None):
        if thing is None:
            return self
        return thing.__dict__[self.name]

    def __set__(self, thing, value):
        if not self.low <= value <= self.high:
            raise ValueError(f"{self.name} must be between {self.low} and {self.high}")
        thing.__dict__[self.name] = value


class Plugin:
    known = {}

    def __init_subclass__(cls, **options):
        super().__init_subclass__(**options)
        Plugin.known[cls.__name__.lower()] = cls


class Lamp(Plugin):
    brightness = Between(0, 100)


class Heater(Plugin):
    degrees = Between(5, 30)


print(Plugin.known)
lamp = Plugin.known["lamp"]()
lamp.brightness = 80
print(lamp.brightness)
try:
    lamp.brightness = 101
except ValueError as error:
    print("Refused:", error)

Dog = type("Dog", (), {"legs": 4, "speak": lambda self: "Woof"})
print(Dog().speak(), Dog.legs)`,
  note: "Nobody registered `Lamp` and `Heater` by hand. Making the subclass was enough.",
  exercises: [
    { id: "metaprogramming-1", title: "Your own small Pydantic",
      task: "Write the class `Model`. A subclass only lists its fields, such as `name: str` and `age: int = 0`, and gets the rest for free. It is made with named arguments: `Person(name=\"Ada\")`. A missing field without a default raises a `TypeError` that names the field, and so does an unknown one, or a value of the wrong type. The same check of the type happens when you change a field later. `to_dict()` returns the fields in order. `==` compares two of the same class by their fields. Fields of a parent class count too. Types are plain classes such as `int`. `typing.get_type_hints(cls)` gives them all.",
      starter: R`from typing import get_type_hints


class Model:
    pass


if __name__ == "__main__":

    class Person(Model):
        name: str
        age: int = 0

    ada = Person(name="Ada", age=36)
    print(ada.to_dict(), ada == Person(name="Ada", age=36))
    for wrong in ({}, {"name": 5}, {"name": "Bo", "height": 2}):
        try:
            Person(**wrong)
        except TypeError as error:
            print("Refused:", error)
`,
      solution: R`from typing import get_type_hints


class Model:
    def __init_subclass__(cls, **options):
        super().__init_subclass__(**options)
        cls.fields = get_type_hints(cls)

    def __init__(self, **values):
        for name in self.fields:
            if name in values:
                setattr(self, name, values.pop(name))
            elif hasattr(type(self), name):
                setattr(self, name, getattr(type(self), name))
            else:
                raise TypeError(f"{name} is missing")
        if values:
            raise TypeError(f"unknown field {', '.join(values)}")

    def __setattr__(self, name, value):
        kind = self.fields.get(name)
        if kind is None:
            raise TypeError(f"unknown field {name}")
        if not isinstance(value, kind):
            raise TypeError(f"{name} must be {kind.__name__}, not {type(value).__name__}")
        super().__setattr__(name, value)

    def to_dict(self):
        return {name: getattr(self, name) for name in self.fields}

    def __eq__(self, other):
        if type(self) is not type(other):
            return NotImplemented
        return self.to_dict() == other.to_dict()


if __name__ == "__main__":

    class Person(Model):
        name: str
        age: int = 0

    ada = Person(name="Ada", age=36)
    print(ada.to_dict(), ada == Person(name="Ada", age=36))
    for wrong in ({}, {"name": 5}, {"name": "Bo", "height": 2}):
        try:
            Person(**wrong)
        except TypeError as error:
            print("Refused:", error)`,
      hint: "Collect the types once, in `__init_subclass__`. `__setattr__` is called for every change of an attribute, also inside `__init__`, so the check on types only has to be there. Store the value with `super().__setattr__(name, value)`. A default is an ordinary attribute of the class: `hasattr(type(self), name)`.",
      checks: [
        ["Makes objects with fields and defaults", R`M = run(main=False).vars["Model"]
class P(M):
    name: str
    age: int = 7
p = P(name="Ada"); assert (p.name, p.age) == ("Ada", 7), f"name is {p.name!r} and age is {p.age!r}."
got = P(age=3, name="Bo").to_dict(); assert list(got.items()) == [("name", "Bo"), ("age", 3)], f"to_dict() gave {got}. Keep the order of the class."
assert P(name="a") == P(name="a") and P(name="a") != P(name="b"), "Compare by the fields."`],
        ["Refuses what is wrong", R`M = run(main=False).vars["Model"]
class P(M):
    name: str
    age: int = 7
for values, word in (({}, "name"), ({"name": "a", "age": "7"}, "age"), ({"name": "a", "size": 1}, "size")):
    try: P(**values)
    except TypeError as e: assert word in str(e), f"For {values} the message is {str(e)!r}. It should name {word}."
    else: raise AssertionError(f"P(**{values}) should raise a TypeError.")`],
        ["Checks later changes too", R`M = run(main=False).vars["Model"]
class P(M):
    age: int
p = P(age=1); p.age = 2; assert p.age == 2, "Changing a field should work."
try: p.age = "old"
except TypeError: assert p.age == 2, "After a refused change, the old value should remain."
else: raise AssertionError("p.age = 'old' should raise a TypeError.")`],
        ["Keeps classes apart, and inherits", R`M = run(main=False).vars["Model"]
class A(M):
    x: int
class B(A):
    y: str
class C(M):
    x: int
assert set(B(x=1, y="a").to_dict()) == {"x", "y"}, "B should have the field of its parent as well."
assert set(A(x=1).to_dict()) == {"x"}, "A got the field of its subclass."
assert A(x=1) != C(x=1), "Objects of two different classes are not equal."`]
      ] }
  ],
  quiz: [
    { q: "When does `__init_subclass__` run?", a: ["When an object is made", "When a subclass is defined", "When the program ends"], c: 1, why: "It runs once per class, so it is right for registering and checking." },
    { q: "What does `type(\"Dog\", (), {})` do?", a: ["Tells the type of a dog", "Makes a new class", "Raises an error"], c: 1, why: "With one argument `type` tells the class of something. With three it makes one." },
    { q: "A teammate solves a small problem with a metaclass. What do you ask?", a: ["Whether a function or a decorator would do", "For more metaclasses", "Nothing, it is clever"], c: 0, why: "Clever code has to be understood by everyone who comes after. Use the simplest thing that works." }
  ]
},
{
  id: "tiny-language", project: true, title: "Your own programming language", short: "Project: from text to a running machine", badge: "Language maker",
  text: [
    "The best way to understand Python is to build something like it, very small. Your language can calculate and remember names: `price = 3 * (4 + 1)`. It works in four steps, the same ones as in Python: text to tokens, tokens to a tree, the tree to bytecode, and a machine that carries it out."
  ],
  steps: [
    "`tokens(line)` cuts a line into a list of texts: whole numbers, names, and the signs `+ - * / ( ) =`. Spaces do not count. Any other sign raises a `SyntaxError`.",
    "`parse(line)` returns a tree of tuples: `(\"number\", 3)`, `(\"name\", \"x\")`, `(\"+\", left, right)`, and `(\"set\", \"x\", tree)` for `x = ...`. `*` and `/` go before `+` and `-`, and equals go from left to right, so `8 - 3 - 2` is 3. What does not fit raises a `SyntaxError`.",
    "`translate(tree)` returns the bytecode, a list of pairs. `(\"PUSH\", 3)`, `(\"LOAD\", \"x\")`, `(\"STORE\", \"x\")`, and `(\"DO\", \"+\")`. First comes the code of the left side, then that of the right side, then the `DO`.",
    "`execute(code, names)` runs it with a stack. `PUSH` and `LOAD` put a value on top, `DO` takes two and puts back the result, and `STORE` takes one and saves it in the dictionary `names`. An unknown name raises a `NameError`. Return what is left on the stack, or `None`.",
    "`run_program(text)` does it for all lines that are not empty, sharing one dictionary, and returns the list of results of the lines that were not an assignment."
  ],
  exercises: [
    { id: "tiny-language-1", title: "Build the language", points: 80,
      task: "Write the five functions. For `parse`, use one function for each level: a sum is made of products, a product is made of small things, and a small thing is a number, a name, or a sum in brackets.",
      starter: R`import re


def tokens(line):
    pass


def parse(line):
    pass


def translate(tree):
    pass


def execute(code, names):
    pass


def run_program(text):
    pass


PROGRAM = """
price = 3 * (4 + 1)
discount = price / 5
price - discount
2 + 3 * 4 - 5
"""

if __name__ == "__main__":
    print(tokens("price = 3 * (4 + 1)"))
    print(parse("price = 3 * (4 + 1)"))
    print(translate(parse("price = 3 * (4 + 1)")))
    print(run_program(PROGRAM))
`,
      solution: R`import operator
import re

ACTIONS = {"+": operator.add, "-": operator.sub, "*": operator.mul, "/": operator.truediv}


def tokens(line):
    found = re.findall(r"\d+|[A-Za-z_]\w*|\S", line)
    for token in found:
        if not re.fullmatch(r"\w+|[-+*/()=]", token):
            raise SyntaxError(f"what is {token}?")
    return found


def parse(line):
    left = tokens(line)

    def take(*wanted):
        """The next token, if it is one of these."""
        if left and left[0] in wanted:
            return left.pop(0)
        return None

    def small():
        if take("("):
            tree = level(["+", "-"], product)
            if not take(")"):
                raise SyntaxError("a bracket is never closed")
            return tree
        if not left or left[0] in "+-*/()=":
            raise SyntaxError("a number or a name is missing")
        token = left.pop(0)
        return ("number", int(token)) if token.isdigit() else ("name", token)

    def level(signs, below):
        tree = below()
        while sign := take(*signs):
            tree = (sign, tree, below())
        return tree

    def product():
        return level(["*", "/"], small)

    name = None
    if len(left) > 1 and left[1] == "=":
        name = left[0]
        if name.isdigit() or name in "+-*/()=":
            raise SyntaxError("only a name can get a value")
        del left[:2]
    tree = level(["+", "-"], product)
    if left:
        raise SyntaxError(f"{left[0]} was not expected")
    return ("set", name, tree) if name else tree


def translate(tree):
    match tree:
        case ("number", value):
            return [("PUSH", value)]
        case ("name", name):
            return [("LOAD", name)]
        case ("set", name, value):
            return [*translate(value), ("STORE", name)]
        case (sign, left, right):
            return [*translate(left), *translate(right), ("DO", sign)]


def execute(code, names):
    stack = []
    for action, detail in code:
        if action == "PUSH":
            stack.append(detail)
        elif action == "LOAD":
            if detail not in names:
                raise NameError(f"{detail} has no value yet")
            stack.append(names[detail])
        elif action == "STORE":
            names[detail] = stack.pop()
        else:
            right, left = stack.pop(), stack.pop()
            stack.append(ACTIONS[detail](left, right))
    return stack.pop() if stack else None


def run_program(text):
    names = {}
    results = []
    for line in text.splitlines():
        if line.strip():
            tree = parse(line)
            result = execute(translate(tree), names)
            if tree[0] != "set":
                results.append(result)
    return results


PROGRAM = """
price = 3 * (4 + 1)
discount = price / 5
price - discount
2 + 3 * 4 - 5
"""

if __name__ == "__main__":
    print(tokens("price = 3 * (4 + 1)"))
    print(parse("price = 3 * (4 + 1)"))
    print(translate(parse("price = 3 * (4 + 1)")))
    print(run_program(PROGRAM))`,
      hint: "Keep the tokens in a list, and take them from the front. For a sum: read a product, and as long as the next token is `+` or `-`, take it, read another product, and wrap both: `tree = (sign, tree, product())`. That gives left to right by itself. In `execute`, the first value that you take off the stack is the right one.",
      checks: [
        ["Cuts into tokens", R`r = run(main=False)
got = r.call("tokens", " price_2=30*(x+4) ").value
assert got == ["price_2", "=", "30", "*", "(", "x", "+", "4", ")"], f"I got {got}."
assert r.call("tokens", "").value == [], "An empty line has no tokens."
try: r.vars["tokens"]("3 $ 4")
except SyntaxError: pass
else: raise AssertionError("The sign $ should raise a SyntaxError.")`],
        ["Builds the tree", R`r = run(main=False); n = lambda x: ("number", x)
for t, w in (("7", n(7)), ("x", ("name", "x")), ("1+2*3", ("+", n(1), ("*", n(2), n(3)))), ("8-3-2", ("-", ("-", n(8), n(3)), n(2))), ("(1+2)*3", ("*", ("+", n(1), n(2)), n(3))), ("y = 4", ("set", "y", n(4)))):
    got = r.call("parse", t).value
    assert got == w, f"For {t} the tree is {got}. It should be {w}."`],
        ["Refuses nonsense", R`p = run(main=False).vars["parse"]
for t in ("1 +", "(1 + 2", "1 2", "3 = 4", ")", "x = ", "* 3", "a = b = 3"):
    try: got = p(t)
    except SyntaxError: pass
    else: raise AssertionError(f"{t!r} should raise a SyntaxError. I got {got}.")`],
        ["Translates and executes", R`r = run(main=False); c = r.call("translate", ("set", "x", ("-", ("number", 9), ("name", "y")))).value
assert [tuple(x) for x in c] == [("PUSH", 9), ("LOAD", "y"), ("DO", "-"), ("STORE", "x")], f"The code is {c}."
names = {"y": 4}; assert r.call("execute", c, names).value is None and names["x"] == 5, f"With y = 4, 9 - y gave {names}."
try: r.vars["execute"]([("LOAD", "z")], {})
except NameError: pass
else: raise AssertionError("An unknown name should raise a NameError.")`],
        ["Runs whole programs", R`r = run(main=False)
for t, w in (("a = 2\n\nb = a * (a + 1)\nb - 1\nb / 4\n", [5, 1.5]), ("2 + 3 * 4 - 5", [9]), ("100 / 10 / 2", [5]), ("x = 1", []), ("x = 1\nx = x + 1\nx", [2])):
    got = r.call("run_program", t).value
    assert got == w, f"The program {t!r} gave {got}. It should be {w}."`]
      ] }
  ],
  extra: "Keep going: add comparing, then `while` with a jump in the bytecode, and you can calculate anything that a computer can. Compare your bytecode with that of `dis.dis(\"price = 3 * (4 + x)\")`."
},
{
  id: "python-itself", title: "Helping to build Python", short: "PEPs, the core, and code to a standard", badge: "Core curious",
  text: [
    "Python is made by people like you, in the open, at github.com/python/cpython. Half of it is C, and much of the rest is plain Python: open `Lib/collections/__init__.py`, and you can read how `namedtuple` works. The developer's guide at devguide.python.org explains how to build it and how to begin. Better documentation, or a test that is missing, is a fine first contribution.",
    "Large changes begin with a PEP, a Python Enhancement Proposal. It says which problem it solves, why the language should change for that, which other ways were considered, and what it breaks. Most ideas are first discussed at discuss.python.org, and many end there. PEP 8 is the style guide, and PEP 20 the Zen of Python. Every year a new version comes out in October.",
    "Code for the standard library meets a high standard, because millions rely on it. It handles any kind of iterable, says exactly which error it raises, stays lazy where it can, and never changes its arguments. You can hold your own code to that too."
  ],
  samples: [
    { title: "Getting to know the source", text: "In a terminal, with Git and a C compiler. The last line runs the tests of one module.", code: R`git clone https://github.com/python/cpython.git
cd cpython
./configure --with-pydebug
make -j4
./python -m test test_itertools` }
  ],
  example: R`import inspect
import textwrap
from collections import Counter

# Much of the standard library is Python that you can read.
print(textwrap.dedent(inspect.getsource(textwrap.shorten)))

print(textwrap.dedent(inspect.getsource(Counter.most_common)))`,
  note: "Notice how `most_common` uses a heap when you ask for only a few. With something written in C, such as `len`, `getsource` raises a `TypeError`. Run `import this` once to read the Zen of Python.",
  exercises: [
    { id: "python-itself-1", title: "Write it to a standard",
      task: "`itertools.batched` was added in Python 3.12. Write your own version, without using that one, after this description. `batched(iterable, n, *, strict=False)`: yield tuples of `n` items from any iterable. The last one may be shorter. With `strict=True`, a shorter last one raises `ValueError(\"batched(): incomplete batch\")` instead. An `n` below 1 raises `ValueError(\"n must be at least one\")`, at once, and not only when somebody asks for the first item. Be lazy: read no more from the source than needed for the next tuple.",
      starter: R`def batched(iterable, n, *, strict=False):
    pass


if __name__ == "__main__":
    print(list(batched("ABCDEFG", 3)))
`,
      solution: R`from itertools import islice


def batched(iterable, n, *, strict=False):
    if n < 1:
        raise ValueError("n must be at least one")

    def generate():
        iterator = iter(iterable)
        while batch := tuple(islice(iterator, n)):
            if strict and len(batch) != n:
                raise ValueError("batched(): incomplete batch")
            yield batch

    return generate()


if __name__ == "__main__":
    print(list(batched("ABCDEFG", 3)))`,
      hint: "A function with `yield` does nothing until the first `next`, so its checks come late as well. Put the `yield` in an inner function, check `n` in the outer one, and return the inner generator. `tuple(islice(iterator, n))` takes the next `n` items.",
      checks: [
        ["Makes the batches", R`r = run(main=False)
for a, n, w in (("ABCDEFG", 3, [("A", "B", "C"), ("D", "E", "F"), ("G",)]), ([1, 2, 3, 4], 2, [(1, 2), (3, 4)]), ([], 2, []), (iter([0, 0, 0]), 2, [(0, 0), (0,)]), ([1], 9, [(1,)])):
    got = list(r.call("batched", a, n).value)
    assert got == w, f"With n={n} I got {got}. It should be {w}."`],
        ["Is strict when asked", R`f = run(main=False).vars["batched"]
assert list(f("ABCD", 2, strict=True)) == [("A", "B"), ("C", "D")], "ABCD in twos is complete, so strict is fine with it."
g = f("ABC", 2, strict=True); assert next(g) == ("A", "B"), "The first batch is complete, and should still come."
try: next(g)
except ValueError as e: assert "incomplete batch" in str(e), f"The message is {str(e)!r}."
else: raise AssertionError("With strict, a shorter last batch should raise a ValueError.")
try: f("ABC", 2, True)
except TypeError: pass
else: raise AssertionError("strict should only work by name, as the star in the description says.")`],
        ["Complains about n at once", R`f = run(main=False).vars["batched"]
for n in (0, -1):
    try: f("ABC", n)
    except ValueError as e: assert "at least one" in str(e), f"The message is {str(e)!r}."
    else: raise AssertionError(f"batched('ABC', {n}) should raise a ValueError before anybody asks for an item.")`],
        ["Is lazy", R`took = []
def source():
    for i in range(100): took.append(i); yield i
g = run(main=False).vars["batched"](source(), 3)
assert not took, "It already read from the source before the first next()."
next(g); assert len(took) == 3, f"For the first batch of 3 it read {len(took)} items."`],
        ["Your own work", R`import re
assert not re.search(r"itertools\.batched|import[^\n]*\bbatched\b", source), "Do not use the one from itertools."`]
      ] }
  ],
  quiz: [
    { q: "What is a PEP?", a: ["A package on PyPI", "A proposal for a change to Python, with its reasons", "A test for Python"], c: 1, why: "It also keeps the ideas that were turned down, and why. That saves the same discussion later." },
    { q: "You have an idea for a new keyword in Python. What is the first step?", a: ["Open a pull request", "Discuss it with others, and look for earlier proposals", "Write it in C"], c: 1, why: "Most ideas have come up before. A new keyword breaks every program that uses that word as a name." },
    { q: "Why does `batched` check `n` before it returns?", a: ["The error then points at the line with the mistake", "It is faster", "Generators cannot raise errors"], c: 0, why: "Otherwise the error appears much later, wherever somebody first uses the result." }
  ]
},
{
  id: "fastapi", title: "APIs with FastAPI", short: "Type hints that do the work", badge: "API craftsman",
  text: [
    "In Flask you checked by hand whether the title was missing. FastAPI reads your type hints and does it for you. You describe the data as a Pydantic model, and wrong input gets a clear answer with status 422 before your function even starts. `book_id: int` in the arguments turns the text from the address into a number.",
    "From the same hints it writes documentation. Every FastAPI app has a page `/docs`, where people can try each address, and `/openapi.json`, from which other programs can make a client. The return type counts too: with `-> BookOut`, only the fields of that model go out, so that a password hash cannot slip through.",
    "`Depends` hands your function what it needs, such as a database or the user who is logged in, and tests can swap that for something else. Views may be `async def`, which suits an app that mostly waits for other services. When a view uses ordinary code that blocks, write a plain `def`, and FastAPI runs it in a thread. For large websites with accounts and an admin area, look at Django as well, with Django REST Framework for the API."
  ],
  samples: [
    { title: "The same idea in Django REST Framework", python: true, text: "Django brings more with it: a database layer, users and an admin area. A serializer does the work of the Pydantic model, and a view set gives all the usual addresses at once.", code: R`from rest_framework import routers, serializers, viewsets

from .models import Book


class BookSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = ["id", "title", "pages"]


class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all()
    serializer_class = BookSerializer


router = routers.DefaultRouter()
router.register("books", BookViewSet)` },
    { title: "Start it on your own computer", text: "The first line installs FastAPI with its server. The second starts the app in `main.py`, and starts it again after every change.", code: R`pip install "fastapi[standard]"
fastapi dev main.py` }
  ],
  example: R`import uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Book shelf")


class BookIn(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    pages: int = Field(gt=0)


class Book(BookIn):
    id: int


books = {1: Book(id=1, title="Dune", pages=612)}


@app.get("/")
def front() -> dict[str, str]:
    return {"try": "/books, /books/1, /books/9, /books/one or /openapi.json"}


@app.get("/books")
def all_books(longer_than: int = 0) -> list[Book]:
    return [book for book in books.values() if book.pages > longer_than]


@app.get("/books/{book_id}")
def one_book(book_id: int) -> Book:
    if book_id not in books:
        raise HTTPException(404, "no such book")
    return books[book_id]


@app.post("/books", status_code=201)
def add_book(book: BookIn) -> Book:
    new = Book(id=max(books) + 1, **book.model_dump())
    books[new.id] = new
    return new


uvicorn.run(app)`,
  note: "Open `/books/one` in the small browser. Nobody wrote that error message. The page `/docs` loads its looks from the internet, so in here it stays empty, but `/openapi.json` shows what it is made of.",
  exercises: [
    { id: "fastapi-1", title: "Book a room",
      task: "Finish the API. `POST /bookings` takes `room` (`red` or `blue`), `hour` (8 to 17), `people` (1 to 10) and `email`. It returns the booking with an `id`, counting from 1, and status 201, but never the email. When that room is taken at that hour, it answers 409. `GET /bookings` returns all, and with `?room=red` only those of one room. `DELETE /bookings/{id}` answers 204, or 404 when there is none. Let the models do the checking: `Literal[\"red\", \"blue\"]` and `Field(ge=8, le=17)`.",
      starter: R`from itertools import count
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

app = FastAPI()
bookings = {}
ids = count(1)


class BookingIn(BaseModel):
    room: str


class BookingOut(BaseModel):
    id: int


# add the three views


if __name__ == "__main__":
    visitor = TestClient(app)
    good = {"room": "red", "hour": 9, "people": 4, "email": "ada@mail.example"}
    for body in (good, good, good | {"hour": 22}):
        answer = visitor.post("/bookings", json=body)
        print(answer.status_code, answer.json())
    print(visitor.get("/bookings?room=red").json())
    print(visitor.delete("/bookings/1").status_code)
`,
      solution: R`from itertools import count
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

app = FastAPI()
bookings = {}
ids = count(1)


class Slot(BaseModel):
    room: Literal["red", "blue"]
    hour: int = Field(ge=8, le=17)
    people: int = Field(ge=1, le=10)


class BookingIn(Slot):
    email: str


class BookingOut(Slot):
    id: int


@app.post("/bookings", status_code=201)
def book(wish: BookingIn) -> BookingOut:
    if any((b["room"], b["hour"]) == (wish.room, wish.hour) for b in bookings.values()):
        raise HTTPException(409, "this room is taken at that hour")
    booking = {"id": next(ids), **wish.model_dump()}
    bookings[booking["id"]] = booking
    return booking


@app.get("/bookings")
def show(room: Literal["red", "blue"] | None = None) -> list[BookingOut]:
    return [b for b in bookings.values() if room in (None, b["room"])]


@app.delete("/bookings/{booking_id}", status_code=204)
def cancel(booking_id: int) -> None:
    if booking_id not in bookings:
        raise HTTPException(404, "no such booking")
    del bookings[booking_id]


if __name__ == "__main__":
    visitor = TestClient(app)
    good = {"room": "red", "hour": 9, "people": 4, "email": "ada@mail.example"}
    for body in (good, good, good | {"hour": 22}):
        answer = visitor.post("/bookings", json=body)
        print(answer.status_code, answer.json())
    print(visitor.get("/bookings?room=red").json())
    print(visitor.delete("/bookings/1").status_code)`,
      hint: "Let both models inherit from one with the fields that they share. `-> BookingOut` filters what goes out, also when you return a dictionary with more in it. An argument that is not in the address, such as `room`, is taken from the part after the question mark.",
      checks: [
        ["Books a room, and hides the email", R`v = run(main=False).web(); b = {"room": "red", "hour": 9, "people": 4, "email": "a@b.example"}
a = v.post("/bookings", json=b)
assert (a.status_code, a.json()) == (201, {"room": "red", "hour": 9, "people": 4, "id": 1}), f"It answered {a.status_code} and {a.json()}."
assert v.post("/bookings", json=b | {"hour": 10}).json()["id"] == 2, "The second booking should have id 2."`],
        ["Refuses what cannot be", R`v = run(main=False).web(); b = {"room": "red", "hour": 9, "people": 4, "email": "a@b.example"}
for wrong in ({"hour": 7}, {"hour": 18}, {"people": 0}, {"people": 11}, {"room": "attic"}, {"hour": "late"}):
    a = v.post("/bookings", json=b | wrong); assert a.status_code == 422, f"With {wrong} it answered {a.status_code}. It should be 422."
a = v.post("/bookings", json={"room": "red"}); assert a.status_code == 422, "Missing fields should give 422."
for h in (8, 17): assert v.post("/bookings", json=b | {"hour": h}).status_code == 201, f"{h} o'clock is allowed."`],
        ["Never books twice", R`v = run(main=False).web(); b = {"room": "red", "hour": 9, "people": 4, "email": "a@b.example"}
v.post("/bookings", json=b); a = v.post("/bookings", json=b | {"people": 2})
assert a.status_code == 409, f"The same room and hour again answered {a.status_code}."
assert v.post("/bookings", json=b | {"room": "blue"}).status_code == 201, "The other room is still free at that hour."`],
        ["Lists and cancels", R`v = run(main=False).web(); b = {"room": "red", "hour": 9, "people": 4, "email": "a@b.example"}
v.post("/bookings", json=b); v.post("/bookings", json=b | {"room": "blue"})
got = [x["id"] for x in v.get("/bookings").json()], [x["id"] for x in v.get("/bookings?room=blue").json()]
assert got == ([1, 2], [2]), f"All bookings are {got[0]}, and those of blue {got[1]}."
assert "email" not in v.get("/bookings").text, "The list shows an email address."
got = [v.delete("/bookings/1").status_code, v.delete("/bookings/1").status_code]
assert got == [204, 404], f"Cancelling twice answered {got}."
assert v.post("/bookings", json=b).status_code == 201, "After cancelling, the room is free again."`]
      ] }
  ],
  quiz: [
    { q: "Somebody sends `\"pages\": \"many\"`, but the model says `int`. What happens?", a: ["Your function gets the text", "FastAPI answers 422 and says what is wrong", "The server stops"], c: 1, why: "Your function is not even called." },
    { q: "What does the return type `-> BookOut` do?", a: ["Nothing, it is only a hint", "It checks and filters what is sent", "It makes the view async"], c: 1, why: "In FastAPI, this hint does real work. Fields that are not in the model stay inside." },
    { q: "Why is `time.sleep(5)` in an `async def` view a mistake?", a: ["All other visitors have to wait too", "It raises an error", "Five seconds is too short"], c: 0, why: "There is one loop for everyone. Use `await asyncio.sleep`, or a plain `def`." }
  ]
},
{
  id: "services", title: "Services that depend on each other", short: "When half the system is down", badge: "Unshakeable",
  text: [
    "Large systems are often cut into services: one for payments, one for stock, one for mail. Each has its own database, and its own team that can change it whenever it wants. The price: what used to be a call of a function now goes over a network, and that can be slow, fail, or fail halfway. So start with one well-ordered app, and only split when size or teams force you to.",
    "Four habits keep such a system standing. Set a timeout on every call. Try again after a failure that may pass, but wait longer each time, or you knock a tired service down completely. After many failures, stop calling for a while: that is a circuit breaker. And make it safe to do things twice, because you can never be sure whether the first time worked. A payment gets a key of its own, and the same key never pays twice.",
    "What need not happen at once can go through a queue, such as RabbitMQ or Kafka. The shop writes down that an order came in, and the mail service sends the letter when it is ready. When things go wrong, you want to follow one request through all services: give it an id, and put that in every log."
  ],
  example: R`import asyncio
import random
import time

random.seed(4)


async def stock_service(item):
    """Another team's service. It has a bad day."""
    await asyncio.sleep(random.choice([0.1, 0.1, 30]))
    if random.random() < 0.4:
        raise ConnectionError("no answer")
    return 12


async def ask_stock(item, tries=5):
    wait = 0.5
    for attempt in range(1, tries + 1):
        try:
            return await asyncio.wait_for(stock_service(item), timeout=2)
        except (ConnectionError, TimeoutError) as error:
            print(f"  try {attempt}: {type(error).__name__}")
            await asyncio.sleep(wait + random.uniform(0, 0.1))
            wait *= 2
    return None


async def main():
    for item in ["lamp", "mug", "rug"]:
        start = time.perf_counter()
        count = await ask_stock(item)
        answer = f"{count} in stock" if count is not None else "stock unknown, you can still order"
        print(f"{item}: {answer} ({time.perf_counter() - start:.1f} s)")


asyncio.run(main())`,
  note: "When everything fails, the shop does not fall over. It says that the stock is unknown and goes on selling. The small random part in the waiting keeps a thousand clients from all coming back at the same moment.",
  exercises: [
    { id: "services-1", title: "Try again, and know when to stop",
      task: "Write two things. The coroutine `retry(call, tries=4, wait=1)` awaits `call()` and returns its result. After a `ConnectionError` or a `TimeoutError` it waits, first `wait` seconds, then twice as long each time, and tries again. After the last try it raises the error, without waiting. Other errors go through at once. The class `Breaker(limit=3, rest=30)` has a coroutine method `call(function)`, which awaits `function()`. After `limit` failures in a row, of any kind, it raises `RuntimeError(\"resting\")` for `rest` seconds without calling anything. Then it lets one through: if that works, all is normal again, and if not, it rests again. Use `time.monotonic()`.",
      starter: R`import asyncio
import time


async def retry(call, tries=4, wait=1):
    return await call()


class Breaker:
    def __init__(self, limit=3, rest=30):
        self.limit = limit
        self.rest = rest

    async def call(self, function):
        return await function()


async def main():
    answers = iter([ConnectionError("down"), TimeoutError("slow"), "finally!"])

    async def shaky():
        answer = next(answers)
        if isinstance(answer, Exception):
            raise answer
        return answer

    start = time.monotonic()
    print(await retry(shaky), "after", round(time.monotonic() - start), "seconds")


if __name__ == "__main__":
    asyncio.run(main())
`,
      solution: R`import asyncio
import time


async def retry(call, tries=4, wait=1):
    for attempt in range(1, tries + 1):
        try:
            return await call()
        except (ConnectionError, TimeoutError):
            if attempt == tries:
                raise
        await asyncio.sleep(wait)
        wait *= 2


class Breaker:
    def __init__(self, limit=3, rest=30):
        self.limit = limit
        self.rest = rest
        self.failures = 0
        self.until = 0

    async def call(self, function):
        if self.failures >= self.limit and time.monotonic() < self.until:
            raise RuntimeError("resting")
        try:
            result = await function()
        except Exception:
            self.failures += 1
            self.until = time.monotonic() + self.rest
            raise
        self.failures = 0
        return result


async def main():
    answers = iter([ConnectionError("down"), TimeoutError("slow"), "finally!"])

    async def shaky():
        answer = next(answers)
        if isinstance(answer, Exception):
            raise answer
        return answer

    start = time.monotonic()
    print(await retry(shaky), "after", round(time.monotonic() - start), "seconds")


if __name__ == "__main__":
    asyncio.run(main())`,
      hint: "A bare `raise` in an `except` raises the same error again. For the breaker, remember two things: how many failures there were in a row, and until when to rest. After the rest, the count is still at the limit, so a single new failure is enough to rest again.",
      checks: [
        ["Tries again, and waits longer", R`import asyncio, time
f = run(main=False).vars["retry"]; n = []
async def bad(): n.append(time.monotonic()); raise ConnectionError("down")
async def go(): t = time.monotonic(); 
def attempt(**k):
    n.clear(); t = time.monotonic()
    try: asyncio.run(f(bad, **k))
    except ConnectionError: return [round(x - t) for x in n], round(time.monotonic() - t)
    raise AssertionError("After the last try, the error should be raised.")
got = attempt(); assert got == ([0, 1, 3, 7], 7), f"The tries came after {got[0]} seconds, and it gave up after {got[1]}. They should come after 0, 1, 3 and 7, and then stop."
got = attempt(tries=2, wait=5); assert got == ([0, 5], 5), f"With tries=2 and wait=5, they came after {got[0]} seconds."`.replace("async def go(): t = time.monotonic(); \n", "")],
        ["Returns the result, and lets other errors through", R`import asyncio
f = run(main=False).vars["retry"]; seen = []
async def third():
    seen.append(1)
    if len(seen) < 3: raise TimeoutError
    return 0
assert asyncio.run(f(third)) == 0 and len(seen) == 3, "It should stop as soon as it works, and return the result, also when that is 0."
seen.clear()
async def wrong(): seen.append(1); raise ValueError("my mistake")
try: asyncio.run(f(wrong))
except ValueError: pass
assert len(seen) == 1, f"A ValueError will not go away by itself, but it tried {len(seen)} times."`],
        ["The breaker opens and closes", R`import asyncio
B = run(main=False).vars["Breaker"]; ok, calls = [False], []
async def f():
    calls.append(1)
    if not ok[0]: raise ConnectionError("down")
    return "fine"
async def ask(b):
    try: return await b.call(f)
    except ConnectionError: return "failed"
    except RuntimeError as e: return str(e)
async def main():
    b = B(limit=2, rest=10); out = [await ask(b) for _ in range(4)]; n = len(calls)
    await asyncio.sleep(9); out.append(await ask(b)); await asyncio.sleep(2); out.append(await ask(b)); out.append(await ask(b))
    ok[0] = True; await asyncio.sleep(11); out += [await ask(b), await ask(b)]
    ok[0] = False; out += [await ask(b), await ask(b), await ask(b)]
    return out, n
out, n = asyncio.run(main())
assert out[:4] == ["failed", "failed", "resting", "resting"] and n == 2, f"With limit=2, four calls to a dead service gave {out[:4]}, and it was really called {n} times."
assert out[4:7] == ["resting", "failed", "resting"], f"After 9 seconds, after 11, and right after that, I got {out[4:7]}. One call may go through after the rest, and when it fails, it rests again."
assert out[7:9] == ["fine", "fine"], f"When the service was back, I got {out[7:9]}."
assert out[9:] == ["failed", "failed", "resting"], f"After a success it should count from 0 again. I got {out[9:]}."`]
      ] },
    { id: "services-2", title: "Never pay twice",
      task: "A phone sends a payment, loses its connection, and sends it again. Finish `POST /payments`. Every request must have the header `Idempotency-Key`, or it gets 400. The first time, call `charge(amount)`, and answer 201 with `{\"id\": ..., \"amount\": ...}`. The same key with the same amount gets the same answer again, also with 201, without charging. The same key with another amount gets 422. When `charge` raises a `ConnectionError`, answer 503 and remember nothing, so that trying again can work.",
      starter: R`from fastapi import FastAPI, Header, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

app = FastAPI()
charged = []


class Payment(BaseModel):
    amount: int = Field(gt=0)


def charge(amount):
    """Takes the money, and returns the id of the payment."""
    charged.append(amount)
    return len(charged)


@app.post("/payments", status_code=201)
def pay(payment: Payment, idempotency_key: str | None = Header(default=None)):
    return {"id": charge(payment.amount), "amount": payment.amount}


if __name__ == "__main__":
    phone = TestClient(app)
    for _ in range(3):
        answer = phone.post("/payments", json={"amount": 50}, headers={"Idempotency-Key": "a1"})
        print(answer.status_code, answer.json())
    print("Charged:", charged)
`,
      solution: R`from fastapi import FastAPI, Header, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

app = FastAPI()
charged = []
answers = {}


class Payment(BaseModel):
    amount: int = Field(gt=0)


def charge(amount):
    """Takes the money, and returns the id of the payment."""
    charged.append(amount)
    return len(charged)


@app.post("/payments", status_code=201)
def pay(payment: Payment, idempotency_key: str | None = Header(default=None)):
    if not idempotency_key:
        raise HTTPException(400, "the header Idempotency-Key is missing")
    if idempotency_key not in answers:
        try:
            number = charge(payment.amount)
        except ConnectionError:
            raise HTTPException(503, "please try again later") from None
        answers[idempotency_key] = {"id": number, "amount": payment.amount}
    answer = answers[idempotency_key]
    if answer["amount"] != payment.amount:
        raise HTTPException(422, "this key was used for another amount")
    return answer


if __name__ == "__main__":
    phone = TestClient(app)
    for _ in range(3):
        answer = phone.post("/payments", json={"amount": 50}, headers={"Idempotency-Key": "a1"})
        print(answer.status_code, answer.json())
    print("Charged:", charged)`,
      hint: "Keep a dictionary from key to answer. FastAPI turns the argument `idempotency_key` into the header `Idempotency-Key` by itself. In real life that dictionary is a table with a UNIQUE column, so that it also holds when two requests come at the same moment.",
      checks: [
        ["Pays once per key", R`r = run(main=False); v = r.web()
p = lambda k, n=50: v.post("/payments", json={"amount": n}, headers={"Idempotency-Key": k})
a, b, c = p("x"), p("x"), p("y")
assert (a.status_code, b.status_code) == (201, 201) and a.json() == b.json() == {"id": 1, "amount": 50}, f"Twice the same key answered {a.json()} and {b.json()}."
assert c.json()["id"] == 2 and r.vars["charged"] == [50, 50], f"Two keys, so two charges. charged is {r.vars['charged']}."`],
        ["Refuses a missing key and another amount", R`r = run(main=False); v = r.web()
a = v.post("/payments", json={"amount": 5}); assert a.status_code == 400, f"Without a key it answered {a.status_code}."
v.post("/payments", json={"amount": 5}, headers={"Idempotency-Key": "k"}); a = v.post("/payments", json={"amount": 6}, headers={"Idempotency-Key": "k"})
assert a.status_code == 422, f"The same key with another amount answered {a.status_code}."
assert r.vars["charged"] == [5], f"charged is {r.vars['charged']}. It should be [5]."`],
        ["Can be tried again after a failure", R`r = run(main=False); v = r.web(); real = r.vars["charge"]
def down(n): raise ConnectionError("bank closed")
r.vars["charge"] = down; h = {"headers": {"Idempotency-Key": "k"}, "json": {"amount": 7}}
a = v.post("/payments", **h); assert a.status_code == 503, f"With the bank down it answered {a.status_code}."
r.vars["charge"] = real; a = v.post("/payments", **h)
assert a.status_code == 201 and r.vars["charged"] == [7], f"When the bank was back, trying again answered {a.status_code}."`]
      ] }
  ],
  quiz: [
    { q: "A new shop with three developers. How do you begin?", a: ["With ten microservices, for later", "With one well-ordered app", "With a queue"], c: 1, why: "Splitting costs a lot, every day. Do it when one app really holds you back." },
    { q: "A call to a payment service ends in a timeout. Was the payment made?", a: ["Yes", "No", "You cannot know"], c: 2, why: "The answer may have got lost on the way back. That is why you need a key to ask again safely." },
    { q: "Why wait longer after each failure?", a: ["To give a struggling service room to recover", "Because of the time zone", "It saves memory"], c: 0, why: "Thousands of clients that try again at once can keep a service down for hours." }
  ]
},
{
  id: "shipping-software", title: "From laptop to the cloud", short: "Docker, automatic checks and deploys", badge: "Captain",
  text: [
    "It works on my machine. Docker ends that sentence. A `Dockerfile` describes step by step how to build an image: a package with your code, the right Python and all libraries. Started, it is called a container, and it runs the same everywhere. Every step is a layer, and Docker reuses the layers from the top until something changes. So copy what changes seldom first.",
    "CI, continuous integration, means that every push is tested by a machine that is not yours. With GitHub Actions, you describe that in a file in `.github/workflows`. CD goes one step further: when all is green on `main`, the new version goes live by itself. Small changes, many times a day, are safer than one big one a month. Make it easy to go back.",
    "In the cloud you rent somebody else's computers, by the minute. You can rent a whole machine, hand over a container and let them run it, or only a function that wakes up for each request. The same app should run in all of these without change. So everything that differs, such as the address of the database, comes from environment variables. And watch the costs: set a limit before you begin."
  ],
  samples: [
    { title: "A test that clicks for you", python: true, text: "Before you ship, let a program use your site as a visitor would. This is Playwright, for your own computer: `pip install playwright`, and then `playwright install chromium`. An older tool for the same job is Selenium.", code: R`from playwright.sync_api import expect, sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.goto("http://localhost:8000/login")
    page.get_by_label("Name").fill("ana")
    page.get_by_label("Password").fill("only-for-tests")
    page.get_by_role("button", name="Log in").click()
    expect(page.get_by_text("Welcome, ana")).to_be_visible()
    page.screenshot(path="after-login.png")
    browser.close()` },
    { title: "Dockerfile", text: "Build it with `docker build -t shop .` and start it with `docker run -p 8000:8000 shop`.", code: R`FROM python:3.14-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --create-home app
USER app
CMD ["fastapi", "run", "main.py", "--port", "8000"]` },
    { title: ".github/workflows/test.yml", text: "GitHub runs this for every push and pull request.", code: R`name: test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.14"
          cache: pip
      - run: pip install -r requirements.txt
      - run: ruff check .
      - run: pytest` }
  ],
  example: R`"""Why the order in a Dockerfile matters: a small model of Docker's cache."""


def build(steps, changed, cache):
    """A step is taken from the cache as long as nothing before it, or in it, has changed."""
    seconds, fresh = 0, False
    for name, cost, uses in steps:
        fresh = fresh or name not in cache or bool(uses & changed)
        cache.add(name)
        print(f"   {'build ' if fresh else 'cached'} {name}")
        seconds += cost if fresh else 0
    return seconds


slow = [("copy everything", 1, {"code", "requirements"}), ("install packages", 60, set())]
quick = [
    ("copy requirements.txt", 1, {"requirements"}),
    ("install packages", 60, set()),
    ("copy the code", 1, {"code"}),
]

for title, steps in (("Everything at once", slow), ("Requirements first", quick)):
    cache = set()
    print(title)
    print("  first build:", build(steps, set(), cache), "seconds")
    print("  after a change in the code:", build(steps, {"code"}, cache), "seconds")`,
  note: "One line in another place, and every build after a small change takes a second instead of a minute. For a team that builds fifty times a day, that is most of an hour.",
  exercises: [
    { id: "shipping-software-1", title: "Settings from outside",
      task: "Write `load_settings(env)`, which gets a dictionary such as `os.environ` and returns a `Settings`. `DATABASE_URL` and `SECRET_KEY` are required. `PORT` is a number from 1 to 65535, and 8000 by default. `DEBUG` is on for `1`, `true`, `yes` and `on`, in any case, off for `0`, `false`, `no`, `off` and an empty text, and off by default. Collect all problems, and raise one `ValueError` that names every variable that is wrong or missing. And printing the settings must never show the secret key: use `field(repr=False)`.",
      starter: R`from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    database_url: str
    secret_key: str
    port: int = 8000
    debug: bool = False


def load_settings(env):
    pass


if __name__ == "__main__":
    print(load_settings({"DATABASE_URL": "sqlite:///shop.db", "SECRET_KEY": "k3y", "DEBUG": "True"}))
    try:
        load_settings({"PORT": "many"})
    except ValueError as error:
        print("Refused:", error)
`,
      solution: R`from dataclasses import dataclass, field

SWITCH = dict.fromkeys(["1", "true", "yes", "on"], True) | dict.fromkeys(["0", "false", "no", "off", ""], False)


@dataclass(frozen=True)
class Settings:
    database_url: str
    secret_key: str = field(repr=False)
    port: int = 8000
    debug: bool = False


def load_settings(env):
    problems = [f"{name} is missing" for name in ("DATABASE_URL", "SECRET_KEY") if not env.get(name)]
    port = env.get("PORT", "8000")
    if not (port.isdecimal() and 1 <= int(port) <= 65535):
        problems.append("PORT must be a number from 1 to 65535")
    debug = SWITCH.get(env.get("DEBUG", "").strip().lower())
    if debug is None:
        problems.append("DEBUG must be on or off")
    if problems:
        raise ValueError("; ".join(problems))
    return Settings(env["DATABASE_URL"], env["SECRET_KEY"], int(port), debug)


if __name__ == "__main__":
    print(load_settings({"DATABASE_URL": "sqlite:///shop.db", "SECRET_KEY": "k3y", "DEBUG": "True"}))
    try:
        load_settings({"PORT": "many"})
    except ValueError as error:
        print("Refused:", error)`,
      hint: "Everything in the environment is text, and `bool(\"false\")` is true. So look the word up in a dictionary. Put each problem in a list, and only raise at the end. That way somebody sees all mistakes at once, and not one per try.",
      checks: [
        ["Reads the settings", R`r = run(main=False); base = {"DATABASE_URL": "db", "SECRET_KEY": "s"}
s = r.call("load_settings", base).value
assert (s.database_url, s.secret_key, s.port, s.debug) == ("db", "s", 8000, False), f"With only the required ones I got {s}."
s = r.call("load_settings", base | {"PORT": "80", "DEBUG": "Yes", "HOME": "/x"}).value
assert (s.port, s.debug) == (80, True), f"port is {s.port!r} and debug is {s.debug!r}."`],
        ["Understands on and off", R`r = run(main=False); base = {"DATABASE_URL": "db", "SECRET_KEY": "s"}
for t, w in (("1", True), ("TRUE", True), ("on", True), ("0", False), ("False", False), ("no", False), ("", False)):
    got = r.call("load_settings", base | {"DEBUG": t}).value.debug
    assert got is w, f"With DEBUG={t!r}, debug is {got!r}."`],
        ["Names every problem at once", R`f = run(main=False).vars["load_settings"]
def msg(env):
    try: f(env)
    except ValueError as e: return str(e)
    raise AssertionError(f"With {env} it should raise a ValueError.")
m = msg({"PORT": "many", "DEBUG": "perhaps"}); missing = [n for n in ("DATABASE_URL", "SECRET_KEY", "PORT", "DEBUG") if n not in m]
assert not missing, f"The message is {m!r}. It does not name {', '.join(missing)}."
for p in ("0", "65536", "-1", "80.5"): assert "PORT" in msg({"DATABASE_URL": "db", "SECRET_KEY": "s", "PORT": p})
assert "SECRET_KEY" in msg({"DATABASE_URL": "db", "SECRET_KEY": ""}), "An empty secret key is as bad as none."`],
        ["Keeps the secret", R`s = run(main=False).call("load_settings", {"DATABASE_URL": "db", "SECRET_KEY": "hush-hush"}).value
assert "hush-hush" not in repr(s) and "hush-hush" not in str(s), f"Printing shows {s}."`]
      ] },
    { id: "shipping-software-2", title: "Repair the Dockerfile",
      task: "This image works, but it has five problems. It uses `latest`, so tomorrow it may be another Python. It installs all packages again after every change in the code. The secret key is baked into the image. It runs as root, the user who may do anything. And `pip` leaves its cache behind. Repair the text. Use `python:3.14-slim`, and make a user with `RUN useradd --create-home app`.",
      starter: R`DOCKERFILE = """
FROM python:latest
WORKDIR /app
ENV SECRET_KEY=k3y-of-the-shop
COPY . .
RUN pip install -r requirements.txt
CMD ["fastapi", "run", "main.py", "--port", "8000"]
"""

print(DOCKERFILE)
`,
      solution: R`DOCKERFILE = """
FROM python:3.14-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --create-home app
USER app
CMD ["fastapi", "run", "main.py", "--port", "8000"]
"""

print(DOCKERFILE)`,
      hint: "First copy only `requirements.txt`, then install, and only then copy the rest. Making a user is not enough: `USER app` switches to it. The secret is passed in when the container starts: `docker run -e SECRET_KEY=... shop`.",
      checks: [
        ["A fixed version", R`d = run().vars["DOCKERFILE"]; first = next(l for l in d.splitlines() if l.strip())
assert first.split()[0] == "FROM" and "python:3.14" in first, f"The first line is {first!r}."`],
        ["Packages come before the code", R`import re
L = [l.strip() for l in run().vars["DOCKERFILE"].splitlines() if l.strip()]
find = lambda p: next((i for i, l in enumerate(L) if re.match(p, l)), -1)
req, pip, code = find(r"COPY\s+(\./)?requirements\.txt\s"), find(r"RUN\s+.*pip install"), find(r"COPY\s+\.\s")
assert req >= 0, "Copy requirements.txt on a line of its own."
assert code >= 0 and pip >= 0, "It should still install the packages and copy the code."
assert req < pip < code, "The order should be: requirements.txt, install, then the rest of the code."
assert "--no-cache-dir" in L[pip], "Tell pip not to keep its cache: --no-cache-dir."`],
        ["No secret inside", R`d = run().vars["DOCKERFILE"]
assert "SECRET" not in d and "k3y" not in d, "The secret is still in the image. Everyone who has the image can read it."`],
        ["Not as root", R`L = [l.split() for l in run().vars["DOCKERFILE"].splitlines() if l.strip()]
users = [i for i, l in enumerate(L) if l[0] == "USER"]; made = [i for i, l in enumerate(L) if "useradd" in l]; cmd = [i for i, l in enumerate(L) if l[0] == "CMD"]
assert users and L[users[-1]][1] not in ("root", "0"), "There is no line that switches to another user."
assert made and made[0] < users[0], "Make the user before you switch to it."
assert cmd and users[-1] < cmd[0], "Switch before the CMD, and keep the CMD."
assert all(i < users[0] for i, l in enumerate(L) if "pip" in l), "Install the packages before you switch, while you may still write everywhere."`]
      ] }
  ],
  quiz: [
    { q: "What is the difference between an image and a container?", a: ["None", "An image is the package, a container is one that is running", "A container is smaller"], c: 1, why: "From one image you can start as many containers as you like." },
    { q: "The tests fail on GitHub but pass on your laptop. What does that tell you?", a: ["GitHub is broken", "Your laptop has something that the project does not describe", "Nothing"], c: 1, why: "A forgotten package, file or variable. Finding that is just what CI is for." },
    { q: "You deployed a bug, and customers notice. What comes first?", a: ["Find the cause", "Go back to the last good version", "Write a test"], c: 1, why: "First stop the damage. Then you can look for the cause in peace, and write that test." }
  ]
},
{
  id: "etl", title: "Data pipelines", short: "Every night, without surprises", badge: "Plumber",
  text: [
    "A script that cleans a file is fine for one time. A pipeline does it every night, for years, while you sleep. It takes data out of a source, changes it, and loads it somewhere: ETL, for extract, transform, load. Many teams now load the raw data first and transform it later with SQL, because then you can always start again from the raw version.",
    "It will fail some night. The one property that saves you is being idempotent: running it twice gives the same result as running it once. So do not blindly add rows, but replace those with the same key. SQL has `INSERT ... ON CONFLICT DO UPDATE` for that. Put each load in one transaction, so that nobody ever sees half a day.",
    "Read only what is new: remember the last moment that you have seen, and ask for what came after it. Put bad rows apart with the reason, instead of stopping or, worse, dropping them silently. And count: how many rows came in, went out, and were refused? When there are suddenly half as many as yesterday, you want to be told by your program, and not by your boss. Tools such as Airflow and Dagster start the steps in the right order and try again."
  ],
  example: R`import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE sales (id INTEGER PRIMARY KEY, day TEXT, amount REAL);
CREATE TABLE refused (row TEXT, reason TEXT);
""")

MONDAY = [(1, "2026-03-02", "12.50"), (2, "2026-03-02", "eight"), (3, "2026-03-02", "7")]
CORRECTED = [(1, "2026-03-02", "13.50"), (3, "2026-03-02", "7")]


def load(rows):
    good = refused = 0
    with db:                       # all or nothing
        for row in rows:
            try:
                number, day, amount = row[0], row[1], float(row[2])
            except ValueError as error:
                db.execute("INSERT INTO refused VALUES (?, ?)", (str(row), str(error)))
                refused += 1
                continue
            db.execute(
                """INSERT INTO sales VALUES (?, ?, ?)
                ON CONFLICT (id) DO UPDATE SET day = excluded.day, amount = excluded.amount""",
                (number, day, amount),
            )
            good += 1
    print(f"in {len(rows)}, loaded {good}, refused {refused}")


load(MONDAY)
load(MONDAY)           # somebody pressed the button twice
load(CORRECTED)
print(db.execute("SELECT count(*), sum(amount) FROM sales").fetchone())
print(db.execute("SELECT * FROM refused").fetchall())`,
  note: "Three loads, and still two sales, with the corrected amount. But look at the refused rows: `eight` is in there twice. So that table is not idempotent yet. How would you solve that?",
  exercises: [
    { id: "etl-1", title: "A pipeline that can fall over",
      task: "`source(since)` returns a list of dictionaries with `id`, `changed` (a time as text, such as `2026-03-02T10:00`) and `price`, for everything that changed after `since`, in order. Write `sync(db, source)`. It asks for what changed after the newest `changed` that was loaded before, or after an empty text the first time. It loads the rows into the table `products`, replacing those with the same id. A price that is no number, or below 0, goes to `refused` with its id and a reason, and every id is in there at most once. Rows that are refused also count as seen. All in one transaction: when `source` or anything else fails, nothing has changed. It returns the two numbers, loaded and refused.",
      starter: R`import sqlite3

TABLES = """
CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, changed TEXT, price REAL);
CREATE TABLE IF NOT EXISTS refused (id INTEGER PRIMARY KEY, reason TEXT);
CREATE TABLE IF NOT EXISTS state (name TEXT PRIMARY KEY, value TEXT);
"""


def sync(db, source):
    db.executescript(TABLES)


if __name__ == "__main__":
    ROWS = [
        {"id": 1, "changed": "2026-03-02T10:00", "price": "12.5"},
        {"id": 2, "changed": "2026-03-02T11:00", "price": "free"},
        {"id": 1, "changed": "2026-03-03T09:00", "price": "14"},
    ]

    def source(since):
        return [row for row in ROWS if row["changed"] > since]

    db = sqlite3.connect(":memory:")
    print(sync(db, source))
    print(sync(db, source))
    print(db.execute("SELECT * FROM products").fetchall())
`,
      solution: R`import sqlite3

TABLES = """
CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, changed TEXT, price REAL);
CREATE TABLE IF NOT EXISTS refused (id INTEGER PRIMARY KEY, reason TEXT);
CREATE TABLE IF NOT EXISTS state (name TEXT PRIMARY KEY, value TEXT);
"""


def read_price(text):
    price = float(text)
    if not price >= 0:
        raise ValueError("the price is below 0")
    return price


def sync(db, source):
    db.executescript(TABLES)
    found = db.execute("SELECT value FROM state WHERE name = 'seen'").fetchone()
    seen = found[0] if found else ""
    loaded = refused = 0
    with db:
        for row in source(seen):
            seen = max(seen, row["changed"])
            try:
                price = read_price(row["price"])
            except (TypeError, ValueError) as error:
                db.execute("INSERT OR REPLACE INTO refused VALUES (?, ?)", (row["id"], str(error)))
                refused += 1
                continue
            db.execute(
                "INSERT OR REPLACE INTO products VALUES (?, ?, ?)",
                (row["id"], row["changed"], price),
            )
            loaded += 1
        db.execute("INSERT OR REPLACE INTO state VALUES ('seen', ?)", (seen,))
    return loaded, refused


if __name__ == "__main__":
    ROWS = [
        {"id": 1, "changed": "2026-03-02T10:00", "price": "12.5"},
        {"id": 2, "changed": "2026-03-02T11:00", "price": "free"},
        {"id": 1, "changed": "2026-03-03T09:00", "price": "14"},
    ]

    def source(since):
        return [row for row in ROWS if row["changed"] > since]

    db = sqlite3.connect(":memory:")
    print(sync(db, source))
    print(sync(db, source))
    print(db.execute("SELECT * FROM products").fetchall())`,
      hint: "`with db:` makes one transaction, and takes everything back when an error comes out of the block. Store the newest time in the table `state`, in that same block. `INSERT OR REPLACE` is the short way when the whole row is replaced.",
      checks: [
        ["Loads, replaces and refuses", R`import sqlite3
r = run(main=False); db = sqlite3.connect(":memory:")
R = [dict(id=1, changed="a", price="2"), dict(id=2, changed="b", price="x"), dict(id=1, changed="c", price="3.5"), dict(id=3, changed="d", price="-1"), dict(id=4, changed="e", price="0")]
got = r.call("sync", db, lambda s: [x for x in R if x["changed"] > s]).value
assert got is not None and tuple(got) == (3, 2), f"I got {got}. Of 5 rows, 3 can be loaded and 2 are refused."
p = dict(db.execute("SELECT id, price FROM products")); assert p == {1: 3.5, 4: 0}, f"The prices are {p}."
q = dict(db.execute("SELECT id, reason FROM refused")); assert set(q) == {2, 3} and all(q.values()), f"Refused are {q}. It should be 2 and 3, each with a reason."`],
        ["Asks only for what is new", R`import sqlite3
r = run(main=False); db = sqlite3.connect(":memory:"); asked = []
def src(rows): return lambda s: (asked.append(s), rows)[1]
r.call("sync", db, src([dict(id=1, changed="2026-01-05", price="1"), dict(id=2, changed="2026-01-09", price="bad")])); r.call("sync", db, src([]))
got = r.call("sync", db, src([dict(id=2, changed="2026-01-10", price="4")])).value
assert asked == ["", "2026-01-09", "2026-01-09"], f"It asked for changes after {asked}. The refused row was the newest, and a sync without news keeps the time."
assert tuple(got) == (1, 0), f"The third sync gave {got}."`],
        ["Changes nothing when it fails", R`import sqlite3
r = run(main=False); db = sqlite3.connect(":memory:"); r.call("sync", db, lambda s: [dict(id=1, changed="a", price="1")])
def broken(s): yield dict(id=1, changed="b", price="99"); yield dict(id=5, changed="c", price="?"); raise ConnectionError("gone")
def noid(s): return [dict(id=1, changed="b", price="99"), dict(changed="c", price="1")]
for src in (broken, noid):
    try: r.vars["sync"](db, src)
    except (ConnectionError, KeyError): pass
    else: raise AssertionError("The error should come out, so that somebody notices.")
    got = db.execute("SELECT id, price FROM products").fetchall(), db.execute("SELECT count(*) FROM refused").fetchone()[0]
    assert got == ([(1, 1)], 0), f"The source failed halfway, and now the products are {got[0]} and {got[1]} rows are refused. Nothing should have changed."
asked = []; r.call("sync", db, lambda s: asked.append(s) or [])
assert asked == ["a"], f"After the failure it asks for changes after {asked[0]!r}. It should start where it was, at 'a'."`]
      ] }
  ],
  quiz: [
    { q: "What does idempotent mean?", a: ["Very fast", "Doing it twice gives the same result as once", "It never fails"], c: 1, why: "Then after any failure you can simply run it again." },
    { q: "Last night 40 of 90,000 rows were bad. What is best?", a: ["Stop the whole load", "Put the 40 apart with a reason, load the rest, and report it", "Skip them silently"], c: 1, why: "The business goes on, and somebody can look at the 40. If it were half of all rows, stopping would be right." },
    { q: "Why keep the raw data as it came in?", a: ["You can repeat the transformation when you find a mistake in it", "It is smaller", "The law requires it"], c: 0, why: "A bug in your code can be repaired later. Data that you never kept is gone." }
  ]
},
{
  id: "bigdata", title: "More data than memory", short: "Columns, chunks and many machines", badge: "Data hauler",
  text: [
    "When data does not fit in memory, you have three ways out, and they come in this order. Read less: only the columns and rows that you need. Read in pieces: `pd.read_csv(file, chunksize=100_000)` hands you one part after another. And only then: use many machines.",
    "The format matters more than most people think. A CSV file holds row after row of text. Parquet stores each column by itself, packed small, with notes on the smallest and largest value of each part. A question about two columns then reads two columns, and skips the parts that cannot match. DuckDB is a database without a server that puts SQL on top of such files, also when they are larger than your memory. A laptop goes much further than you would think.",
    "With many machines, for example with Spark, everybody works on a part, and then the results are put together. That only works for results that can be combined. Sums and counts can. Averages cannot: the average of averages is wrong when the parts differ in size. So pass on the sum and the count, and divide at the very end."
  ],
  example: R`import os
import time

import duckdb

with open("rides.csv", "w") as file:
    file.write("city,minutes,note\n")
    for i in range(150_000):
        file.write(f"{('Oslo', 'Lima', 'Rome')[i % 3]},{i * 37 % 61},nothing special happened on ride {i}\n")

duckdb.sql("COPY (SELECT * FROM 'rides.csv') TO 'rides.parquet'")

for name in ("rides.csv", "rides.parquet"):
    start = time.perf_counter()
    rows = duckdb.sql(f"""
        SELECT city, count(*) AS rides, round(avg(minutes), 1) AS average
        FROM '{name}' GROUP BY city ORDER BY city
    """).fetchall()
    took = (time.perf_counter() - start) * 1000
    print(f"{name}: {os.path.getsize(name) / 1e6:.1f} MB, {took:.0f} ms")

print(rows)`,
  note: "The same rows and the same question, but a much smaller file, and a faster answer. The long notes are in there too. In the Parquet file they are simply never read.",
  exercises: [
    { id: "bigdata-1", title: "A question for a file",
      files: { "trips.csv": "day,driver,km,fare\n2026-01-03,Ada,12.0,24\n2026-01-03,Bo,3.0,9\n2026-01-20,Ada,30.0,55\n2026-02-01,Bo,8.0,17\n2026-02-02,Cas,0.0,5\n2026-02-11,Ada,5.0,12\n2026-02-28,Cas,20.0,38\n" },
      task: "Answer with SQL in DuckDB, and let the database do all of the work. `monthly(file)` returns a list of tuples: the month as text such as `2026-01`, the number of trips and the total fare, in order of the month. `best_drivers(file, n)` returns the names of the `n` drivers with the highest fare per kilometre over all their trips, best first. Trips of 0 km do not count. `slim(file, target)` writes a Parquet file with only the columns `day` and `fare`, sorted by day.",
      starter: R`import duckdb


def monthly(file):
    pass


def best_drivers(file, n):
    pass


def slim(file, target):
    pass


if __name__ == "__main__":
    print(monthly("trips.csv"))
    print(best_drivers("trips.csv", 2))
    slim("trips.csv", "slim.parquet")
    print(duckdb.sql("SELECT * FROM 'slim.parquet' LIMIT 3").fetchall())
`,
      solution: R`import duckdb


def monthly(file):
    return duckdb.sql(f"""
        SELECT strftime(day, '%Y-%m') AS month, count(*), sum(fare)
        FROM '{file}' GROUP BY month ORDER BY month
    """).fetchall()


def best_drivers(file, n):
    rows = duckdb.sql(f"""
        SELECT driver FROM '{file}' WHERE km > 0
        GROUP BY driver ORDER BY sum(fare) / sum(km) DESC LIMIT {int(n)}
    """).fetchall()
    return [name for (name,) in rows]


def slim(file, target):
    duckdb.sql(f"COPY (SELECT day, fare FROM '{file}' ORDER BY day) TO '{target}' (FORMAT parquet)")


if __name__ == "__main__":
    print(monthly("trips.csv"))
    print(best_drivers("trips.csv", 2))
    slim("trips.csv", "slim.parquet")
    print(duckdb.sql("SELECT * FROM 'slim.parquet' LIMIT 3").fetchall())`,
      hint: "DuckDB sees by itself that `day` is a date, and `strftime(day, '%Y-%m')` turns it into text. Per kilometre over all trips means `sum(fare) / sum(km)`, and not the average of each trip's price. For the file: `COPY (SELECT ...) TO 'name.parquet'`.",
      checks: [
        ["Sums up each month", R`got = run(main=False).call("monthly", "trips.csv").value
assert got is not None and [tuple(x) for x in got] == [("2026-01", 3, 88), ("2026-02", 4, 72)], f"I got {got}."`],
        ["Ranks the drivers", R`r = run(main=False); got = r.call("best_drivers", "trips.csv", 3).value
assert got == ["Bo", "Ada", "Cas"], f"I got {got}. Per kilometre, Bo earns 2.36, Ada 1.94 and Cas 1.90, without the trip of 0 km."
assert r.call("best_drivers", "trips.csv", 1).value == ["Bo"], "With n=1, only the best one."`],
        ["Writes a slim file", R`import duckdb
r = run(main=False); r.call("slim", "trips.csv", "s.parquet")
with open(folder + "/s.parquet", "rb") as f: assert f.read(4) == b"PAR1", "This is not a Parquet file."
q = duckdb.sql(f"SELECT * FROM '{folder}/s.parquet'")
assert q.columns == ["day", "fare"], f"The columns are {q.columns}."
rows = q.fetchall(); assert len(rows) == 7 and rows == sorted(rows, key=lambda x: x[0]), "It should hold all 7 rows, sorted by day."`]
      ] },
    { id: "bigdata-2", title: "Results that can be combined",
      task: "Imagine a hundred machines, each with a part of the measurements. Write three functions. `partial(numbers)` works on one part, and returns something small. `combine(a, b)` puts two of those together into one of the same kind. `final(result)` returns a tuple: the count, the average and the spread, which is the largest minus the smallest. An empty part must do no harm. When there are no numbers at all, `final` returns `(0, None, None)`.",
      starter: R`from functools import reduce


def partial(numbers):
    pass


def combine(a, b):
    pass


def final(result):
    pass


if __name__ == "__main__":
    parts = [[1, 2, 3], [], [10]]
    print(final(reduce(combine, map(partial, parts))))
`,
      solution: R`from functools import reduce


def partial(numbers):
    count, total, low, high = 0, 0, float("inf"), float("-inf")
    for number in numbers:
        count += 1
        total += number
        low, high = min(low, number), max(high, number)
    return count, total, low, high


def combine(a, b):
    return a[0] + b[0], a[1] + b[1], min(a[2], b[2]), max(a[3], b[3])


def final(result):
    count, total, low, high = result
    if not count:
        return 0, None, None
    return count, total / count, high - low


if __name__ == "__main__":
    parts = [[1, 2, 3], [], [10]]
    print(final(reduce(combine, map(partial, parts))))`,
      hint: "Pass on the count, the sum, the smallest and the largest. For an empty part, infinity is a good smallest, because everything is smaller, and minus infinity a good largest.",
      checks: [
        ["Combines any split", R`from functools import reduce
import random
r = run(main=False); p, c, f = (r.vars[n] for n in ("partial", "combine", "final"))
got = f(reduce(c, map(p, [[1, 2, 3], [], [10]]))); assert got is not None and tuple(got) == (4, 4, 9), f"For 1, 2, 3 and 10 I got {got}. It should be (4, 4.0, 9)."
rng = random.Random(1); data = [rng.randint(-50, 50) for _ in range(200)]
for _ in range(20):
    cut = sorted(rng.sample(range(201), 5)); parts = [data[a:b] for a, b in zip([0, *cut], [*cut, 200])]; rng.shuffle(parts)
    n, a, s = f(reduce(c, map(p, parts)))
    assert (n, s) == (200, max(data) - min(data)) and abs(a - sum(data) / 200) < 1e-9, f"With the same numbers split in another way, the result is ({n}, {a}, {s})."`],
        ["Copes with nothing", R`r = run(main=False); p, c, f = (r.vars[n] for n in ("partial", "combine", "final"))
got = f(c(p([]), p([]))); assert tuple(got) == (0, None, None), f"Without numbers I got {got}."
got = f(c(p([]), p([-3]))); assert tuple(got) == (1, -3, 0), f"With only -3 I got {got}."`],
        ["Passes on something small", R`p = run(main=False).vars["partial"]
a = p(iter(range(5000)))
assert len(repr(a)) < 300, "The partial result holds far too much. The numbers themselves should stay where they are."`]
      ] }
  ],
  quiz: [
    { q: "You need two of the 200 columns in a file of 50 GB. Which format helps most?", a: ["CSV", "Parquet", "JSON"], c: 1, why: "It stores column by column, so only those two are read." },
    { q: "Three shops have average sales of 10, 20 and 90. What is the average over all customers?", a: ["40", "You cannot say without the number of customers in each shop", "90"], c: 1, why: "The shop with 90 may have had a single customer." },
    { q: "Your file is 8 GB, and your laptop has 16 GB of memory. What do you do?", a: ["Rent a cluster", "Try DuckDB or Parquet on the laptop first", "Buy more memory"], c: 1, why: "One machine is much simpler than many, and is often fast enough." }
  ]
},
{
  id: "listening-post", project: true, title: "Listening post", short: "Project: from raw events to an API", badge: "Signal master",
  text: [
    "A podcast platform wants to know what people listen to. Their players send events all day: messy ones, some twice, some too late. You build the whole way: take in events, keep the good ones, sum them up per day, and serve the numbers through an API. This is data engineering and backend in one."
  ],
  steps: [
    "`create_app(db)` makes a FastAPI app for the open SQLite connection `db`. It also creates the tables.",
    "`POST /events` takes a list of events: `id` (text), `show` (text, at least 1 sign), `seconds` (1 to 86400) and `at` (a `datetime`). It answers 202 with `{\"accepted\": n, \"duplicates\": n, \"refused\": n}`. One bad event must not spoil the others, so take `list[dict]` and validate each with `Event.model_validate`, in a `try`. An id that was seen before is a duplicate.",
    "`GET /shows/{show}?day=2026-05-04` returns `{\"show\", \"day\", \"listens\", \"minutes\"}` for that day: the number of events, and the minutes rounded to one decimal. Without such events it answers 404.",
    "`GET /top?day=2026-05-04&n=3` returns the shows of that day with the most minutes, as a list of `{\"show\", \"minutes\"}`, most first, and by name when equal. `n` is 3 by default, and has to be from 1 to 20.",
    "`GET /health` returns `{\"status\": \"ok\", \"events\": n}`, with the number of events in the database."
  ],
  exercises: [
    { id: "listening-post-1", title: "Build it", points: 80,
      task: "Finish `create_app`. Late events count for the day on which they happened, which follows by itself when you calculate from the stored events. Let SQL do the counting, with question marks for the values.",
      starter: R`import sqlite3
from datetime import date, datetime

from fastapi import FastAPI, HTTPException, Query
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field, ValidationError


class Event(BaseModel):
    id: str


def create_app(db):
    app = FastAPI()

    @app.get("/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app(sqlite3.connect(":memory:", check_same_thread=False))

if __name__ == "__main__":
    client = TestClient(app)
    events = [
        {"id": "a", "show": "Snakes", "seconds": 1200, "at": "2026-05-04T08:00:00"},
        {"id": "b", "show": "Snakes", "seconds": 90, "at": "2026-05-04T21:30:00"},
        {"id": "a", "show": "Snakes", "seconds": 1200, "at": "2026-05-04T08:00:00"},
        {"id": "c", "show": "Tea Time", "seconds": -5, "at": "yesterday"},
        {"id": "d", "show": "Tea Time", "seconds": 1800, "at": "2026-05-04T09:00:00"},
    ]
    print(client.post("/events", json=events).json())
    print(client.get("/shows/Snakes?day=2026-05-04").json())
    print(client.get("/top?day=2026-05-04").json())
    print(client.get("/health").json())
`,
      solution: R`import sqlite3
from datetime import date, datetime

from fastapi import FastAPI, HTTPException, Query
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field, ValidationError


class Event(BaseModel):
    id: str
    show: str = Field(min_length=1)
    seconds: int = Field(ge=1, le=86400)
    at: datetime


def create_app(db):
    app = FastAPI()
    db.execute(
        "CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, show TEXT, seconds INTEGER, day TEXT)"
    )

    @app.post("/events", status_code=202)
    def receive(events: list[dict]):
        counts = {"accepted": 0, "duplicates": 0, "refused": 0}
        with db:
            for raw in events:
                try:
                    event = Event.model_validate(raw)
                except ValidationError:
                    counts["refused"] += 1
                    continue
                added = db.execute(
                    "INSERT OR IGNORE INTO events VALUES (?, ?, ?, ?)",
                    (event.id, event.show, event.seconds, event.at.date().isoformat()),
                ).rowcount
                counts["accepted" if added else "duplicates"] += 1
        return counts

    @app.get("/shows/{show}")
    def show_stats(show: str, day: date):
        listens, seconds = db.execute(
            "SELECT count(*), sum(seconds) FROM events WHERE show = ? AND day = ?",
            (show, day.isoformat()),
        ).fetchone()
        if not listens:
            raise HTTPException(404, "nobody listened to this on that day")
        return {"show": show, "day": day, "listens": listens, "minutes": round(seconds / 60, 1)}

    @app.get("/top")
    def top(day: date, n: int = Query(default=3, ge=1, le=20)):
        rows = db.execute(
            """SELECT show, sum(seconds) AS total FROM events WHERE day = ?
            GROUP BY show ORDER BY total DESC, show LIMIT ?""",
            (day.isoformat(), n),
        )
        return [{"show": show, "minutes": round(total / 60, 1)} for show, total in rows]

    @app.get("/health")
    def health():
        return {"status": "ok", "events": db.execute("SELECT count(*) FROM events").fetchone()[0]}

    return app


app = create_app(sqlite3.connect(":memory:", check_same_thread=False))

if __name__ == "__main__":
    client = TestClient(app)
    events = [
        {"id": "a", "show": "Snakes", "seconds": 1200, "at": "2026-05-04T08:00:00"},
        {"id": "b", "show": "Snakes", "seconds": 90, "at": "2026-05-04T21:30:00"},
        {"id": "a", "show": "Snakes", "seconds": 1200, "at": "2026-05-04T08:00:00"},
        {"id": "c", "show": "Tea Time", "seconds": -5, "at": "yesterday"},
        {"id": "d", "show": "Tea Time", "seconds": 1800, "at": "2026-05-04T09:00:00"},
    ]
    print(client.post("/events", json=events).json())
    print(client.get("/shows/Snakes?day=2026-05-04").json())
    print(client.get("/top?day=2026-05-04").json())
    print(client.get("/health").json())`,
      hint: "`INSERT OR IGNORE` skips a row whose key exists, and the cursor's `rowcount` is then 0. Store the day as text: `event.at.date().isoformat()`. With `day: date` in the arguments, FastAPI turns the text from the address into a date, and refuses nonsense. `Query(default=3, ge=1, le=20)` sets the limits for `n`.",
      checks: [
        ["Sorts out the events", R`import sqlite3
v = run(main=False).web(); e = lambda i, show="A", s=60, at="2026-05-04T10:00:00": {"id": i, "show": show, "seconds": s, "at": at}
a = v.post("/events", json=[e("1"), e("2"), e("1"), e("3", s=0), e("4", show=""), e("5", at="soon"), {"id": "6"}, e("7", s=86400)])
assert (a.status_code, a.json()) == (202, {"accepted": 3, "duplicates": 1, "refused": 4}), f"It answered {a.status_code} and {a.json()}."
a = v.post("/events", json=[e("2"), e("9")]).json(); assert a == {"accepted": 1, "duplicates": 1, "refused": 0}, f"A second batch with one old id gave {a}."
got = v.get("/health").json(); assert got == {"status": "ok", "events": 4}, f"/health says {got}."`],
        ["Counts per show and day", R`v = run(main=False).web(); e = lambda i, show, s, day: {"id": i, "show": show, "seconds": s, "at": day + "T23:59:59"}
v.post("/events", json=[e("1", "Tea Time", 100, "2026-05-04"), e("2", "Tea Time", 50, "2026-05-04"), e("3", "Tea Time", 600, "2026-05-05"), e("4", "Other", 60, "2026-05-04")])
a = v.get("/shows/Tea Time?day=2026-05-04"); assert a.json() == {"show": "Tea Time", "day": "2026-05-04", "listens": 2, "minutes": 2.5}, f"I got {a.json()}."
got = [v.get(u).status_code for u in ("/shows/Nope?day=2026-05-04", "/shows/Other?day=2026-05-05", "/shows/Other?day=soon")]
assert got == [404, 404, 422], f"An unknown show, a day without events and a day that is no date answered {got}."`],
        ["Makes the top list", R`v = run(main=False).web(); e = lambda i, show, s: {"id": i, "show": show, "seconds": s, "at": "2026-05-04T10:00:00"}
v.post("/events", json=[e("1", "D", 60), e("2", "B", 120), e("3", "C", 60), e("4", "C", 60), e("5", "A", 90)])
got = v.get("/top?day=2026-05-04").json(); assert got == [{"show": "B", "minutes": 2}, {"show": "C", "minutes": 2}, {"show": "A", "minutes": 1.5}], f"The top is {got}."
assert len(v.get("/top?day=2026-05-04&n=1").json()) == 1 and v.get("/top?day=2026-05-09").json() == [], "n=1 gives one show, and a day without events an empty list."
got = [v.get(f"/top?day=2026-05-04&n={n}").status_code for n in (0, 21)]; assert got == [422, 422], f"n=0 and n=21 answered {got}."`],
        ["Two apps, two databases", R`import sqlite3
from fastapi.testclient import TestClient
f = run(main=False).vars["create_app"]; a, b = sqlite3.connect(":memory:"), sqlite3.connect(":memory:"); x, y, z = (TestClient(f(d)) for d in (a, b, a))
x.post("/events", json=[{"id": "1", "show": "it's; DROP TABLE", "seconds": 60, "at": "2026-05-04T10:00:00"}])
assert y.get("/health").json()["events"] == 0, "An event of one app shows up in another. Keep nothing outside the database."
assert z.get("/health").json()["events"] == 1, "A second app on the same database should find the event, as after a restart."
assert x.get("/top?day=2026-05-04").json()[0]["show"] == "it's; DROP TABLE", "A show with a strange name should be kept as it is."`]
      ] }
  ],
  extra: "Keep going: with a hundred million events, counting again for each request gets slow. How would you keep a table of totals per day up to date, also when events come late?"
},
{
  id: "defense", title: "Think like an attacker", short: "Find the holes in your own code first", badge: "Ethical hacker",
  text: [
    "To defend a house, you have to see it as a burglar does. Ethical hackers do that with permission, and in writing. Without it, even looking around in somebody's system is a crime in most countries, whatever you meant. Practise on your own code, and on places that are made for it, such as OWASP Juice Shop or a capture the flag contest.",
    "Most holes have one cause: input was trusted. A name of a file with `../` in it walks out of the folder. Text that is pasted into a command or a query becomes part of it. `pickle.loads` runs any code that somebody hid in the data. So decide what is allowed and refuse the rest, instead of listing what is bad. That list is never complete.",
    "The rest is mostly forgetting. Forgetting to ask whether this user may see this invoice, and not only whether somebody is logged in. Old packages with known holes: `pip-audit` finds those. Secrets in Git. Details of an error that are shown to strangers. Assume that something will get through some day, and give each part no more rights than it needs."
  ],
  example: R`import hashlib
import time

# A list of stolen password hashes. The site used plain SHA-256.
stolen = {
    "ada": hashlib.sha256(b"sunshine").hexdigest(),
    "bob": hashlib.sha256(b"letmein").hexdigest(),
    "cas": hashlib.sha256(b"correct horse battery staple").hexdigest(),
}

common = ["123456", "password", "qwerty", "sunshine", "letmein", "dragon", "football"]
guesses = [word + end for word in common for end in ("", "1", "!", "2026")]

start = time.perf_counter()
table = {hashlib.sha256(guess.encode()).hexdigest(): guess for guess in guesses}
for name, hashed in stolen.items():
    print(f"{name}: {table.get(hashed, 'not found')}")
speed = len(guesses) / (time.perf_counter() - start)
print(f"About {speed:,.0f} guesses per second, in a browser tab")`,
  note: "A graphics card does billions per second. That is why passwords need a slow hash with salt, as `generate_password_hash` makes, and why a long password beats a clever one.",
  exercises: [
    { id: "defense-1", title: "Close three holes",
      files: { "public/menu.txt": "Soup of the day\n", "public/img/logo.txt": "(logo)\n", "secrets.txt": "the safe opens with 4711\n" },
      task: "Three functions of a small web server, each with a hole. `read_page(name)` returns a file from the folder `public`, but lets people out of that folder. `ping_command(host)` returns a command for the shell, and lets people add commands of their own. Let it return a list, `[\"ping\", \"-c\", \"1\", host]`, and only accept letters, digits, dots and hyphens, with a letter or digit first. `invoice(user, number)` shows any invoice to anybody. Only the owner may see it, and somebody else gets the same error as for a number that does not exist, so that nobody can find out which numbers do. Refuse with a `PermissionError`, a `ValueError` and a `KeyError`.",
      starter: R`from pathlib import Path

PUBLIC = Path("public")
INVOICES = {1: {"owner": "ada", "total": 90}, 2: {"owner": "bob", "total": 15}}


def read_page(name):
    return (PUBLIC / name).read_text()


def ping_command(host):
    return f"ping -c 1 {host}"


def invoice(user, number):
    return INVOICES[number]


if __name__ == "__main__":
    print(read_page("menu.txt"))
    print(read_page("../secrets.txt"))
    print(ping_command("example.org; rm -rf /"))
    print(invoice("bob", 1))
`,
      solution: R`import re
from pathlib import Path

PUBLIC = Path("public")
INVOICES = {1: {"owner": "ada", "total": 90}, 2: {"owner": "bob", "total": 15}}


def read_page(name):
    path = (PUBLIC / name).resolve()
    if not path.is_relative_to(PUBLIC.resolve()):
        raise PermissionError("that is not a page")
    return path.read_text()


def ping_command(host):
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9.-]*", host):
        raise ValueError("that is not a host")
    return ["ping", "-c", "1", host]


def invoice(user, number):
    found = INVOICES.get(number)
    if found is None or found["owner"] != user:
        raise KeyError("no such invoice")
    return found


if __name__ == "__main__":
    print(read_page("menu.txt"))
    for attack in (
        lambda: read_page("../secrets.txt"),
        lambda: ping_command("example.org; rm -rf /"),
        lambda: invoice("bob", 1),
    ):
        try:
            print(attack())
        except (PermissionError, ValueError, KeyError) as error:
            print("Refused:", error)`,
      hint: "Looking for `..` in the name is not enough, because `/etc/passwd` has none. Work out where the path really leads with `.resolve()`, and then ask `path.is_relative_to(PUBLIC.resolve())`. For the host, use `re.fullmatch`. A `$` at the end of a pattern would still allow a line break.",
      checks: [
        ["Pages stay in their folder", R`import os
r = run(main=False)
assert r.call("read_page", "menu.txt").value == "Soup of the day\n" and "logo" in r.call("read_page", "img/logo.txt").value, "Ordinary pages should still work, also in a folder below."
assert "Soup" in r.call("read_page", "img/../menu.txt").value, "img/../menu.txt stays inside, so it is fine."
os.makedirs(folder + "/public-old", exist_ok=True); open(folder + "/public-old/x.txt", "w").write("old")
f = r.vars["read_page"]; here = os.getcwd(); os.chdir(folder)
try:
    for name in ("../secrets.txt", "img/../../secrets.txt", folder + "/secrets.txt", "../public-old/x.txt"):
        try: got = f(name)
        except PermissionError: pass
        except Exception as e: raise AssertionError(f"For {name!r} it raised {type(e).__name__}. It should be a PermissionError.")
        else: raise AssertionError(f"{name!r} got out of the folder, and read {got!r}.")
finally: os.chdir(here)`],
        ["No commands from strangers", R`r = run(main=False)
for h in ("example.org", "10.0.0.1", "my-host"):
    got = r.call("ping_command", h).value
    assert got == ["ping", "-c", "1", h], f"For {h} I got {got!r}."
for h in ("a.org; rm -rf /", "a.org\n", "$(whoami)", "-f", "", "a b", "a|b", "a.org\nrm x"):
    try: got = r.vars["ping_command"](h)
    except ValueError: pass
    else: raise AssertionError(f"{h!r} was accepted: {got!r}.")`],
        ["Invoices only for their owner", R`f = run(main=False).vars["invoice"]
assert f("ada", 1)["total"] == 90, "Ada may see her own invoice."
errors = []
for user, n in (("bob", 1), ("bob", 99), ("", 2)):
    try: f(user, n)
    except KeyError as e: errors.append(str(e))
    else: raise AssertionError(f"{user!r} can see invoice {n}.")
assert len(set(errors)) == 1, f"The errors differ: {errors}. So a stranger can tell which invoices exist."`.replace("Ada may see her own invoice.", "Ada may see the invoice that is Ada's.")]
      ] },
    { id: "defense-2", title: "A ticket that cannot be forged",
      task: "After logging in, a visitor gets a ticket, and shows it with every request. Write `issue(user, minutes, now)`, which returns a text, and `check(ticket, now)`, which returns the user, or `None` when the ticket was changed, is not a ticket at all, or is over. `now` is in seconds, and a ticket is over from `now + minutes * 60` on. Sign it with `hmac` and SHA-256, using `KEY`. Compare with `hmac.compare_digest`, because `==` stops at the first difference, and the time that takes gives a little away. A user name may contain any sign.",
      starter: R`import base64
import hashlib
import hmac
import json

KEY = b"only the server knows this"


def issue(user, minutes, now):
    return json.dumps({"user": user, "until": now + minutes * 60})


def check(ticket, now):
    return json.loads(ticket)["user"]


if __name__ == "__main__":
    ticket = issue("ada", 30, now=1000)
    print(ticket)
    print(check(ticket, now=1500), check(ticket, now=9999), check(ticket.replace("a", "b"), now=1500))
`,
      solution: R`import base64
import hashlib
import hmac
import json

KEY = b"only the server knows this"


def sign(data):
    return hmac.new(KEY, data.encode(), hashlib.sha256).hexdigest()


def issue(user, minutes, now):
    content = json.dumps({"user": user, "until": now + minutes * 60})
    data = base64.urlsafe_b64encode(content.encode()).decode()
    return f"{data}.{sign(data)}"


def check(ticket, now):
    data, _, signature = ticket.rpartition(".")
    if not hmac.compare_digest(sign(data).encode(), signature.encode()):
        return None
    content = json.loads(base64.urlsafe_b64decode(data))
    return content["user"] if now < content["until"] else None


if __name__ == "__main__":
    ticket = issue("ada", 30, now=1000)
    print(ticket)
    print(check(ticket, now=1500), check(ticket, now=9999), check(ticket.replace("a", "b"), now=1500))`,
      hint: "A ticket is `data.signature`. Turn the content into base64, so that there is no dot in it, and sign exactly that text. When checking, look at the signature first, and only then open the content. Never read what you have not verified.",
      checks: [
        ["Works for honest visitors", R`r = run(main=False)
for u in ("ada", "a.b|c", "Zoë \"x\"", ""):
    t = r.call("issue", u, 30, 1000).value
    assert isinstance(t, str) and r.call("check", t, 1001).value == u, f"For the user {u!r}, check gave {r.call('check', t, 1001).value!r}."`],
        ["Is over in time", R`r = run(main=False); t = r.call("issue", "ada", 10, 1000).value
got = [r.call("check", t, n).value for n in (1000, 1599, 1600, 99999)]
assert got == ["ada", "ada", None, None], f"At 1000, 1599, 1600 and 99999 a ticket for 10 minutes gave {got}."`],
        ["Cannot be forged", R`import base64, json
r = run(main=False); t = r.call("issue", "ada", 10, 1000).value; f = r.vars["check"]
for i in range(len(t)):
    x = t[:i] + ("A" if t[i] != "A" else "B") + t[i + 1:]
    try: got = f(x, 1001)
    except Exception as e: raise AssertionError(f"With sign {i} changed, it stopped with {type(e).__name__}. It should return None.")
    assert got is None, f"With sign {i} changed, the ticket is still valid for {got!r}."
for x in ("", ".", "ada", "a.b", "é.é", json.dumps({"user": "root", "until": 9e9}), base64.urlsafe_b64encode(b'{"user": "root", "until": 9e9}').decode() + "."):
    try: got = f(x, 1001)
    except Exception as e: raise AssertionError(f"For {x!r} it stopped with {type(e).__name__}. It should return None.")
    assert got is None, f"The made-up ticket {x!r} is valid for {got!r}."`],
        ["Depends on the key, and compares safely", R`r = run(main=False); t = r.call("issue", "ada", 10, 1000).value; r.vars["KEY"] = b"another key"
assert r.vars["check"](t, 1001) is None, "With another key, an old ticket should no longer be valid."
assert "compare_digest" in source, "Compare the signatures with hmac.compare_digest."`]
      ] }
  ],
  quiz: [
    { q: "You find a hole in a friend's website, without having asked. What do you do?", a: ["Look how far you can get", "Stop, and tell your friend", "Post it online"], c: 1, why: "Without permission you may not go on, however good your intentions are." },
    { q: "Why is `pickle.loads` dangerous for data from strangers?", a: ["It is slow", "It can run code that is hidden in the data", "It cannot read text"], c: 1, why: "Use JSON for data from outside. It can only hold data." },
    { q: "`/invoice/1052` shows your invoice, and `/invoice/1053` that of somebody else. What was forgotten?", a: ["Encryption", "To check whether this user may see this one", "A longer number"], c: 1, why: "Being logged in is not the same as being allowed. Harder numbers only hide the problem." }
  ]
},
{
  id: "autograd", title: "What PyTorch does for you", short: "Build a machine that finds gradients", badge: "Gradient hunter",
  text: [
    "In the last level you worked out the gradients of a small network by hand. For a network with a hundred layers nobody does that. PyTorch and TensorFlow remember every calculation while it happens, and then walk back through it. That is called automatic differentiation, and its heart fits on one screen.",
    "Each number knows how it was made. For `c = a * b`, a small change in `a` changes `c` by `b` times as much. For `c = a + b` it changes `c` by just as much. The chain rule says that you may multiply such steps along the way. So you start at the end with a gradient of 1, go back step by step, and hand each parent its share. A number that is used twice gets two shares, so add them up.",
    "In PyTorch it looks like this: `loss.backward()` fills `.grad` of all weights, and an optimizer takes a small step. The rest is the same idea with whole matrices at once, on a graphics card. When you know this, error messages about graphs and gradients stop being magic."
  ],
  samples: [
    { title: "A network in PyTorch", python: true, text: "For your own computer, after `pip install torch`. It learns to tell whether a point lies inside a circle. Compare each line with what you build below.", code: R`import torch
from torch import nn

torch.manual_seed(0)
points = torch.rand(500, 2) * 2 - 1
inside = (points.norm(dim=1) < 0.7).float().unsqueeze(1)

device = "cuda" if torch.cuda.is_available() else "cpu"
model = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 16), nn.ReLU(), nn.Linear(16, 1)).to(device)
optimizer = torch.optim.Adam(model.parameters(), lr=0.01)
points, inside = points.to(device), inside.to(device)

for step in range(1000):
    loss = nn.functional.binary_cross_entropy_with_logits(model(points), inside)
    optimizer.zero_grad()    # gradients add up, so clear the old ones
    loss.backward()
    optimizer.step()

with torch.no_grad():
    right = ((model(points) > 0) == inside.bool()).float().mean()
print(f"Right: {right:.0%}")` }
  ],
  example: R`def f(a, b):
    return a * b + a * a


a, b = 3.0, 2.0
tiny = 1e-6

# The slow way: move each input a little, and look at what happens.
print("by trying: ", round((f(a + tiny, b) - f(a, b)) / tiny, 3), round((f(a, b + tiny) - f(a, b)) / tiny, 3))

# The quick way: walk back once. f = p + q, with p = a * b and q = a * a
f_grad = 1.0
p_grad = f_grad * 1         # adding passes the gradient on
q_grad = f_grad * 1
a_grad = p_grad * b         # a in a * b
b_grad = p_grad * a
a_grad += q_grad * a        # a in a * a, on the left
a_grad += q_grad * a        # and on the right
print("walking back:", a_grad, b_grad)`,
  note: "Trying needs one calculation for each input. With a billion weights, that is a billion calculations for a single step. Walking back gives all of them at about the cost of two.",
  exercises: [
    { id: "autograd-1", title: "Build it yourself",
      task: "Finish the class `Value`. It has `data`, a number, and `grad`, which starts at 0. It supports `+`, `-` and `*` with other values and with plain numbers on both sides, and the method `tanh()`. `backward()` on the last value fills `grad` of all values that it was made from. Each new value remembers its parents, and a function that hands them their share. `backward` calls those from the end to the start, and a value may only pass on its gradient when it has received all shares itself. Calling it a second time on a new calculation adds to the old gradients, as in PyTorch.",
      starter: R`import math


class Value:
    def __init__(self, data, parents=()):
        self.data = data
        self.grad = 0.0
        self.parents = parents
        self.give = lambda: None    # hands the parents their share

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        result = Value(self.data + other.data, (self, other))

        def give():
            self.grad += result.grad
            other.grad += result.grad

        result.give = give
        return result

    # add __mul__, __sub__, tanh, backward, and the versions for numbers on the left


if __name__ == "__main__":
    a, b = Value(3.0), Value(2.0)
    f = a * b + a * a
    f.backward()
    print(f.data, a.grad, b.grad)
`,
      solution: R`import math


class Value:
    def __init__(self, data, parents=()):
        self.data = data
        self.grad = 0.0
        self.parents = parents
        self.give = lambda: None    # hands the parents their share

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        result = Value(self.data + other.data, (self, other))

        def give():
            self.grad += result.grad
            other.grad += result.grad

        result.give = give
        return result

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        result = Value(self.data * other.data, (self, other))

        def give():
            self.grad += other.data * result.grad
            other.grad += self.data * result.grad

        result.give = give
        return result

    def tanh(self):
        result = Value(math.tanh(self.data), (self,))

        def give():
            self.grad += (1 - result.data**2) * result.grad

        result.give = give
        return result

    def __sub__(self, other):
        return self + other * -1

    def __rsub__(self, other):
        return self * -1 + other

    __radd__ = __add__
    __rmul__ = __mul__

    def backward(self):
        order, seen = [], set()

        def visit(value):
            if value not in seen:
                seen.add(value)
                for parent in value.parents:
                    visit(parent)
                order.append(value)

        visit(self)
        self.grad = 1.0
        for value in reversed(order):
            value.give()


if __name__ == "__main__":
    a, b = Value(3.0), Value(2.0)
    f = a * b + a * a
    f.backward()
    print(f.data, a.grad, b.grad)`,
      hint: "For the order: visit a value only after all its parents, and put it in a list. Read from back to front, every value then comes before its parents. The slope of `tanh` is `1 - tanh(x) ** 2`. And always `+=`, because a value can be used more than once.",
      checks: [
        ["Calculates", R`V = run(main=False).vars["Value"]; a, b = V(3.0), V(2.0)
got = [(a * b).data, (a - b).data, (a + 1).data, (1 + a).data, (2 * a).data, (10 - a).data, (a - 1).data]
assert got == [6, 1, 4, 4, 6, 7, 2], f"a * b, a - b, a + 1, 1 + a, 2 * a, 10 - a and a - 1 for a=3 and b=2 gave {got}."
import math; assert abs(V(0.5).tanh().data - math.tanh(0.5)) < 1e-12, "tanh(0.5) is not right."`],
        ["Finds simple gradients", R`V = run(main=False).vars["Value"]
a, b = V(3.0), V(2.0); f = a * b + a * a; f.backward()
assert (a.grad, b.grad) == (8, 3), f"For a * b + a * a, the gradients are {a.grad} and {b.grad}. They should be 8 and 3."
a = V(2.0); (10 - a * 3).backward(); assert a.grad == -3, f"For 10 - a * 3 it is {a.grad}. It should be -3."
a = V(2.0); (a + a).backward(); assert a.grad == 2, f"For a + a it is {a.grad}. It should be 2, because a is used twice."`],
        ["Finds them in tangled calculations", R`import math, random
V = run(main=False).vars["Value"]; rng = random.Random(2)
def f(x, y, t):
    u = x * y + 1; v = t(u * 0.3 - y); w = u * v + x
    return t(w * v - u * 0.1) * w + w
for _ in range(10):
    x, y = rng.uniform(-1, 1), rng.uniform(-1, 1); a, b = V(x), V(y); f(a, b, lambda v: v.tanh()).backward(); e = 1e-6
    want = [(f(x + e, y, math.tanh) - f(x - e, y, math.tanh)) / 2 / e, (f(x, y + e, math.tanh) - f(x, y - e, math.tanh)) / 2 / e]
    assert abs(a.grad - want[0]) < 1e-5 and abs(b.grad - want[1]) < 1e-5, f"In a larger calculation the gradients are {a.grad:.4f} and {b.grad:.4f}. By trying, they are {want[0]:.4f} and {want[1]:.4f}. Does each value wait for all its shares?"`],
        ["Is good enough to learn with", R`V = run(main=False).vars["Value"]; w, b = V(0.0), V(0.0)
for _ in range(200):
    loss = V(0.0)
    for x, y in ((1, 5), (2, 7), (3, 9)): d = w * x + b - y; loss = loss + d * d
    w.grad = b.grad = 0.0; loss.backward()
    w.data -= 0.03 * w.grad; b.data -= 0.03 * b.grad
assert abs(w.data - 2) < .05 and abs(b.data - 3) < .1, f"It should learn that y = 2x + 3, but it found y = {w.data:.2f}x + {b.data:.2f}."`]
      ] }
  ],
  quiz: [
    { q: "`c = a * b`, with a = 4 and b = 5. By how much does c change when a grows by 0.01?", a: ["0.01", "0.04", "0.05"], c: 2, why: "By b times as much. So the gradient of c for a is 5." },
    { q: "Why call `optimizer.zero_grad()` in every step?", a: ["Gradients are added to the old ones", "To free memory", "To start the model again"], c: 0, why: "Adding is needed within one step, for values that are used twice. Between the steps you have to clear them." },
    { q: "What does `loss.backward()` change?", a: ["The weights", "The gradients of the weights", "The data"], c: 1, why: "Only the optimizer's `step()` changes the weights." }
  ]
},
{
  id: "training", title: "The craft of training", short: "Batches, optimizers and knowing when to stop", badge: "Trainer",
  text: [
    "A network that can learn does not learn by itself. You hardly ever use all examples for one step. You take a small batch, 32 or so, at random. Each step is then a bit wrong, but you can take a thousand of them in the time of a few exact ones. Going through all examples once is called an epoch.",
    "Plain steps along the gradient are slow in long valleys. Momentum remembers in which direction it was going. Adam also gives each weight a step size of its own: weights that hardly move get larger steps. It works well without much tuning, so most people start with it.",
    "Watch two losses: the one on training examples, and the one on validation examples that are kept apart. When the second goes up again while the first still falls, the network is learning by heart. Stop there, and keep the best weights so far. More examples help, and so does dropout, which switches off random neurons during training. And always begin with this test: can it learn ten examples perfectly? If not, there is a bug."
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

X, y = load_digits(return_X_y=True)
X = X / 16
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)
rng = np.random.default_rng(0)

W1, b1 = rng.normal(0, 0.1, (64, 32)), np.zeros(32)
W2, b2 = rng.normal(0, 0.1, (32, 10)), np.zeros(10)


def forward(X):
    hidden = np.maximum(0, X @ W1 + b1)
    scores = hidden @ W2 + b2
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    return hidden, e / e.sum(axis=1, keepdims=True)


for epoch in range(20):
    order = rng.permutation(len(X_train))
    for start in range(0, len(order) - 31, 32):    # leave out the last few
        batch = order[start : start + 32]
        inputs = X_train[batch]
        hidden, chances = forward(inputs)
        error = chances
        error[np.arange(len(batch)), y_train[batch]] -= 1
        error /= len(batch)
        back = (error @ W2.T) * (hidden > 0)
        W2 -= 0.2 * hidden.T @ error
        b2 -= 0.2 * error.sum(axis=0)
        W1 -= 0.2 * inputs.T @ back
        b1 -= 0.2 * back.sum(axis=0)
    if epoch % 5 == 4:
        right = (forward(X_test)[1].argmax(axis=1) == y_test).mean()
        print(f"epoch {epoch + 1}: {right:.1%} of the new digits right")

fig, axes = plt.subplots(1, 6, figsize=(8, 1.8))
for ax, image, guess in zip(axes, X_test, forward(X_test)[1].argmax(axis=1)):
    ax.imshow(image.reshape(8, 8), cmap="gray_r")
    ax.set_title(f"a {guess}?")
    ax.axis("off")
plt.show()`,
  note: "This network reads handwritten digits of 8 by 8 dots, and it has only 2,410 weights. Take away the `- 31`, and each epoch ends with a batch of only 3 digits. Watch how one unlucky handful can throw the whole network off.",
  exercises: [
    { id: "training-1", title: "Adam, by hand",
      task: "Write the class `Adam(size, rate=0.001)`, with a method `step(weights, gradient)` that returns new weights, and leaves the old ones alone. It keeps two arrays, `m` and `v`, zero at first, and counts the steps `t` from 1. In each step: `m = 0.9 * m + 0.1 * gradient`, `v = 0.999 * v + 0.001 * gradient²`. Both start too low, so correct them: `m / (1 - 0.9 ** t)` and `v / (1 - 0.999 ** t)`. Then the new weights are `weights - rate * m_corrected / (sqrt(v_corrected) + 1e-8)`.",
      starter: R`import numpy as np


class Adam:
    def __init__(self, size, rate=0.001):
        self.rate = rate

    def step(self, weights, gradient):
        return weights - self.rate * gradient


if __name__ == "__main__":
    # a long valley: steep in one direction, almost flat in the other
    def slope(w):
        return np.array([100 * w[0], 0.01 * w[1]])

    w, adam = np.array([1.0, 1.0]), Adam(2, rate=0.05)
    for _ in range(300):
        w = adam.step(w, slope(w))
    print("After 300 steps:", w.round(4), "- the goal is 0, 0")
`,
      solution: R`import numpy as np


class Adam:
    def __init__(self, size, rate=0.001):
        self.rate = rate
        self.m = np.zeros(size)
        self.v = np.zeros(size)
        self.t = 0

    def step(self, weights, gradient):
        self.t += 1
        self.m = 0.9 * self.m + 0.1 * gradient
        self.v = 0.999 * self.v + 0.001 * gradient**2
        m = self.m / (1 - 0.9**self.t)
        v = self.v / (1 - 0.999**self.t)
        return weights - self.rate * m / (np.sqrt(v) + 1e-8)


if __name__ == "__main__":
    # a long valley: steep in one direction, almost flat in the other
    def slope(w):
        return np.array([100 * w[0], 0.01 * w[1]])

    w, adam = np.array([1.0, 1.0]), Adam(2, rate=0.05)
    for _ in range(300):
        w = adam.step(w, slope(w))
    print("After 300 steps:", w.round(4), "- the goal is 0, 0")`,
      hint: "Keep the raw `m` and `v` in the object, and use the corrected ones only for this step. If you store the corrected ones, the next step starts from the wrong place.",
      checks: [
        ["The first step has the size of the rate", R`import numpy as np
a = run(main=False).vars["Adam"](3, rate=.1); w = np.array([1., 2, 3]); got = a.step(w, np.array([5., -.001, 0]))
assert np.allclose(got, [.9, 2.1, 3], atol=1e-4), f"From 1, 2, 3 with gradients 5, -0.001 and 0, the first step gave {got}. Adam looks at the direction, so it should be 0.9, 2.1 and 3."
assert list(w) == [1, 2, 3], "The weights that were passed in have changed."`],
        ["Follows the recipe", R`import numpy as np
a = run(main=False).vars["Adam"](2, rate=.01); w = np.array([1., -1]); rng = np.random.default_rng(0)
m = v = np.zeros(2); x = w.copy()
for t in range(1, 30):
    g = rng.normal(size=2) + [1, 0]; w = a.step(w, g)
    m = .9 * m + .1 * g; v = .999 * v + .001 * g * g; x = x - .01 * (m / (1 - .9 ** t)) / (np.sqrt(v / (1 - .999 ** t)) + 1e-8)
    assert np.allclose(w, x, atol=1e-9), f"After step {t} the weights are {w}. They should be {x}."`],
        ["Two at once do not mix", R`import numpy as np
A = run(main=False).vars["Adam"]; a, b = A(1, rate=1), A(1, rate=1); a.step(np.zeros(1), np.array([9.]))
got = b.step(np.zeros(1), np.array([-1.])); assert np.allclose(got, 1), f"A second Adam was influenced by the first: {got}."`]
      ] },
    { id: "training-2", title: "Batches, and when to stop",
      task: "Write two functions. `batches(count, size, rng)` is a generator that yields arrays with the numbers from 0 to `count - 1` in random order, `size` at a time. The last may be smaller. `fit(epoch, validate, patience=3, longest=100)` calls `epoch()`, which trains for one epoch and returns the weights, and then `validate(weights)`, which returns the loss. It stops when the loss was not better than the best one for `patience` epochs in a row, or after `longest` epochs. It returns the best weights and the number of epochs it ran.",
      starter: R`import numpy as np


def batches(count, size, rng):
    pass


def fit(epoch, validate, patience=3, longest=100):
    pass


if __name__ == "__main__":
    print(*batches(10, 4, np.random.default_rng(0)))
    losses = [0.9, 0.5, 0.4, 0.41, 0.39, 0.5, 0.6, 0.7, 0.1]
    count = iter(range(100))
    print(fit(lambda: next(count), lambda weights: losses[weights]))
`,
      solution: R`import numpy as np


def batches(count, size, rng):
    order = rng.permutation(count)
    for start in range(0, count, size):
        yield order[start : start + size]


def fit(epoch, validate, patience=3, longest=100):
    best, lowest, waited = None, float("inf"), 0
    for number in range(1, longest + 1):
        weights = epoch()
        loss = validate(weights)
        if loss < lowest:
            best, lowest, waited = weights, loss, 0
        else:
            waited += 1
            if waited == patience:
                break
    return best, number


if __name__ == "__main__":
    print(*batches(10, 4, np.random.default_rng(0)))
    losses = [0.9, 0.5, 0.4, 0.41, 0.39, 0.5, 0.6, 0.7, 0.1]
    count = iter(range(100))
    print(fit(lambda: next(count), lambda weights: losses[weights]))`,
      hint: "`rng.permutation(count)` shuffles the numbers once, and then you cut that array in pieces. In `fit`, remember three things: the best weights, their loss, and how many epochs ago that was.",
      checks: [
        ["Cuts into random batches", R`import numpy as np
f = run(main=False).vars["batches"]; b = [list(x) for x in f(10, 4, np.random.default_rng(1))]
assert [len(x) for x in b] == [4, 4, 2], f"For 10 in batches of 4, the sizes are {[len(x) for x in b]}."
flat = [int(i) for x in b for i in x]; assert sorted(flat) == list(range(10)), f"Every number should come exactly once. I got {flat}."
assert flat != list(range(10)), "The order is not random."
c = [int(i) for x in f(10, 4, np.random.default_rng(2)) for i in x]; assert c != flat, "Another rng should give another order. Use only rng for chance."`],
        ["Stops in time, with the best weights", R`f = run(main=False).vars["fit"]
def go(L, **k): it = iter(range(999)); return tuple(f(lambda: next(it), lambda w: L[w] if w < len(L) else 9, **k))
for L, k, w in (([.9, .5, .4, .41, .39, .5, .6, .7, .1], {}, (4, 8)), ([5, 4, 3, 2, 1], {"longest": 5}, (4, 5)), ([1, 2, 0], {"patience": 1}, (0, 2)), ([1, 1, 1, 1], {"patience": 2}, (0, 3))):
    got = go(L, **k)
    assert got == w, f"For the losses {L} with {k or 'the defaults'} I got weights {got[0]} after {got[1]} epochs. It should be {w[0]} after {w[1]}."`]
      ] }
  ],
  quiz: [
    { q: "The training loss still falls, but the validation loss has been rising for ten epochs. What do you do?", a: ["Train longer", "Stop, and take the weights from before it rose", "Make the network larger"], c: 1, why: "From there on it only learned its examples by heart." },
    { q: "Your new network does not get below a poor loss. What is a good first test?", a: ["Whether it can learn ten examples perfectly", "A larger computer", "A hundred layers"], c: 0, why: "Any network should manage that. If it does not, look for a bug, not for better settings." },
    { q: "Why small random batches instead of all data at once?", a: ["They give many cheap steps instead of a few exact ones", "The loss is then exact", "Networks cannot take more than 32"], c: 0, why: "A rough direction, taken often, brings you there sooner." }
  ]
},
{
  id: "vision", title: "How computers see", short: "Filters, edges and OpenCV", badge: "Eagle eye",
  text: [
    "To a computer, a picture is a table of numbers: rows by columns, and for colour three numbers in each cell. The smallest trick in vision is a filter, a tiny table of 3 by 3 that slides over the picture. At each place you multiply and add up. One set of numbers makes a blur, and another lights up where dark meets light: an edge.",
    "A convolutional network, or CNN, learns the numbers in such filters by itself. The first layers find edges, the next ones corners and textures, and later ones wheels or eyes. Between them, pooling makes the picture smaller, by keeping only the largest value of each 2 by 2. Because the same filter goes everywhere, a cat in the corner is recognised as well as a cat in the middle.",
    "For a lot of jobs you need no network. OpenCV has fast tools for smoothing, finding edges and following shapes. On a conveyor belt with good light, twenty lines are often enough. For a cat in any light and any pose, take a network that others have trained, and train only the last layers with your own pictures. That is called fine-tuning."
  ],
  samples: [
    { title: "Fine-tuning a trained network", python: true, text: "With PyTorch and torchvision, on your own computer. It keeps what the network knows about pictures, and only learns the last step: your own two classes. The folder `pictures` has one folder for each class.", code: R`import torch
from torch import nn
from torchvision import datasets, models

weights = models.ResNet18_Weights.DEFAULT
model = models.resnet18(weights=weights)
for parameter in model.parameters():
    parameter.requires_grad = False
model.fc = nn.Linear(model.fc.in_features, 2)

pictures = datasets.ImageFolder("pictures", transform=weights.transforms())
loader = torch.utils.data.DataLoader(pictures, batch_size=32, shuffle=True)
optimizer = torch.optim.Adam(model.fc.parameters())

for epoch in range(5):
    for images, labels in loader:
        loss = nn.functional.cross_entropy(model(images), labels)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
    print(epoch, loss.item())` }
  ],
  example: R`import cv2
import matplotlib.pyplot as plt
import numpy as np

picture = np.full((160, 220), 230, np.uint8)
cv2.circle(picture, (60, 80), 40, 90, -1)
cv2.rectangle(picture, (120, 45), (195, 115), 150, -1)
cv2.putText(picture, "Hi", (132, 95), cv2.FONT_HERSHEY_SIMPLEX, 1.4, 40, 3)
noise = np.random.default_rng(0).normal(0, 12, picture.shape)
picture = np.clip(picture + noise, 0, 255).astype(np.uint8)

smooth = cv2.GaussianBlur(picture, (5, 5), 0)
upright = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])
sides = np.abs(cv2.filter2D(smooth.astype(float), -1, upright))
edges = cv2.Canny(smooth, 60, 140)

fig, axes = plt.subplots(1, 4, figsize=(11, 2.6))
for ax, image, title in zip(
    axes,
    (picture, smooth, sides, edges),
    ("With noise", "Smoothed", "Filter for upright edges", "Canny: all edges"),
):
    ax.imshow(image, cmap="gray")
    ax.set_title(title)
    ax.axis("off")
plt.show()`,
  note: "The filter for upright edges sees the sides of the square, but hardly its top. Turn it with `upright.T`, and it is the other way around.",
  exercises: [
    { id: "vision-1", title: "Filter and pool",
      task: "Build the two parts of a CNN with NumPy. `convolve(image, kernel)` slides the kernel over the image, only where it fits completely. So a 5 by 5 image and a 3 by 3 kernel give 3 by 3. At each place it multiplies cell by cell, and adds up. As in PyTorch, do not flip the kernel. `pool(image, size=2)` keeps the largest value of each block of `size` by `size`. Rows and columns left over at the end are dropped.",
      starter: R`import numpy as np


def convolve(image, kernel):
    pass


def pool(image, size=2):
    pass


if __name__ == "__main__":
    image = np.zeros((6, 6))
    image[:, 3:] = 1
    kernel = np.array([[-1, 0, 1]] * 3)
    print(convolve(image, kernel))
    print(pool(convolve(image, kernel)))
`,
      solution: R`import numpy as np


def convolve(image, kernel):
    rows, columns = kernel.shape
    height, width = image.shape[0] - rows + 1, image.shape[1] - columns + 1
    result = np.zeros((height, width))
    for y in range(height):
        for x in range(width):
            result[y, x] = (image[y : y + rows, x : x + columns] * kernel).sum()
    return result


def pool(image, size=2):
    height, width = image.shape[0] // size, image.shape[1] // size
    blocks = image[: height * size, : width * size].reshape(height, size, width, size)
    return blocks.max(axis=(1, 3))


if __name__ == "__main__":
    image = np.zeros((6, 6))
    image[:, 3:] = 1
    kernel = np.array([[-1, 0, 1]] * 3)
    print(convolve(image, kernel))
    print(pool(convolve(image, kernel)))`,
      hint: "Two loops over the places are fine. `image[y : y + rows, x : x + columns]` is the piece under the kernel. For pooling you can use loops as well, or `reshape` into blocks and take the largest over two axes.",
      checks: [
        ["Slides a filter", R`import numpy as np
r = run(main=False); i = np.arange(25.).reshape(5, 5)
k = np.zeros((3, 3)); k[1, 1] = 1; got = r.call("convolve", i, k).value
assert got is not None and got.shape == (3, 3) and np.array_equal(got, i[1:4, 1:4]), "A kernel with only a 1 in the middle should give the inner part of the picture."
rng = np.random.default_rng(0); i, k = rng.normal(size=(7, 9)), rng.normal(size=(2, 4)); got = r.call("convolve", i, k).value
want = np.array([[(i[y:y+2, x:x+4] * k).sum() for x in range(6)] for y in range(6)])
assert got.shape == (6, 6), f"A picture of 7 by 9 and a kernel of 2 by 4 gave {got.shape}. It should be (6, 6)."
assert np.allclose(got, want), "The numbers are not right for a kernel that is not symmetrical. Do not flip it."`],
        ["Pools", R`import numpy as np
r = run(main=False); i = np.array([[1., 2, 5, 3, 9], [4, 0, 1, 1, 9], [-7, -3, 0, 0, 9], [-5, -9, 0, 2, 9], [8, 8, 8, 8, 8]])
got = r.call("pool", i).value; assert np.array_equal(got, [[4, 5], [-3, 2]]), f"I got {got.tolist()}. The fifth row and column are left over, so it should be [[4, 5], [-3, 2]]."
got = r.call("pool", np.arange(36).reshape(6, 6), 3).value; assert np.array_equal(got, [[14, 17], [32, 35]]), f"With size 3 I got {got.tolist()}."`]
      ] },
    { id: "vision-2", title: "Count the coins",
      task: "Write `coins(picture)`, which gets a grey picture, light coins on a dark table, with some noise, and returns a list of tuples `(x, y, radius)`, in whole pixels, from left to right. Specks with a radius below 8 are not coins. The steps: smooth with `cv2.GaussianBlur`, make it black and white with `cv2.threshold` and `cv2.THRESH_OTSU`, which finds the border between light and dark by itself, find the shapes with `cv2.findContours`, and take the circle around each with `cv2.minEnclosingCircle`.",
      starter: R`import cv2
import numpy as np


def table(places, light=200, dark=60, seed=0):
    """Draws a table with coins, for you to test with."""
    picture = np.full((200, 300), dark, np.uint8)
    for x, y, radius in places:
        cv2.circle(picture, (x, y), radius, light, -1)
    noise = np.random.default_rng(seed).normal(0, 10, picture.shape)
    return np.clip(picture + noise, 0, 255).astype(np.uint8)


def coins(picture):
    pass


if __name__ == "__main__":
    picture = table([(60, 60, 25), (150, 120, 18), (240, 70, 30), (30, 170, 3)])
    print(coins(picture))
    cv2.imwrite("table.png", picture)
`,
      solution: R`import cv2
import numpy as np


def table(places, light=200, dark=60, seed=0):
    """Draws a table with coins, for you to test with."""
    picture = np.full((200, 300), dark, np.uint8)
    for x, y, radius in places:
        cv2.circle(picture, (x, y), radius, light, -1)
    noise = np.random.default_rng(seed).normal(0, 10, picture.shape)
    return np.clip(picture + noise, 0, 255).astype(np.uint8)


def coins(picture):
    smooth = cv2.GaussianBlur(picture, (5, 5), 0)
    _, mask = cv2.threshold(smooth, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    shapes, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    found = []
    for shape in shapes:
        (x, y), radius = cv2.minEnclosingCircle(shape)
        if radius >= 8:
            found.append((round(x), round(y), round(radius)))
    return sorted(found)


if __name__ == "__main__":
    picture = table([(60, 60, 25), (150, 120, 18), (240, 70, 30), (30, 170, 3)])
    print(coins(picture))
    cv2.imwrite("table.png", picture)`,
      hint: "`cv2.threshold(smooth, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)` returns two things, and you need the second. `cv2.RETR_EXTERNAL` skips holes inside a coin. The result is `((x, y), radius)`, in decimals.",
      checks: [
        ["Finds each coin", R`r = run(main=False)
for places, seed in (([(60, 60, 25), (150, 120, 18), (240, 70, 30)], 1), ([(200, 100, 40)], 2), ([(50, 150, 12), (100, 50, 12), (150, 150, 12), (250, 50, 12)], 3)):
    got = r.call("coins", r.vars["table"](places, seed=seed)).value
    assert got is not None and len(got) == len(places), f"There are {len(places)} coins, but I got {got}."
    assert all(max(abs(a - b) for a, b in zip(g, p)) <= 2 for g, p in zip(got, sorted(places))), f"The coins are at {sorted(places)}, but I got {got}. Two pixels off is fine, and they should go from left to right."`],
        ["Skips specks", R`r = run(main=False); got = r.call("coins", r.vars["table"]([(100, 100, 20), (30, 30, 3), (250, 180, 5)])).value
assert len(got) == 1, f"There is one coin and two specks of dust. I got {got}."`],
        ["Works in other light", R`r = run(main=False)
for light, dark in ((255, 140), (110, 10)):
    got = r.call("coins", r.vars["table"]([(80, 80, 20), (200, 100, 25)], light, dark)).value
    assert len(got) == 2, f"With coins of {light} on a table of {dark}, I got {got}. Let Otsu's method find the border."`]
      ] }
  ],
  quiz: [
    { q: "Why does a CNN use the same small filter everywhere in the picture?", a: ["An edge looks the same in every corner, and it needs far fewer weights", "Pictures are square", "It makes the picture sharper"], c: 0, why: "A layer that connects every pixel with every neuron would have to learn a cat again for each place." },
    { q: "You have 300 photos of two kinds of leaves. What do you do?", a: ["Train a large network from nothing", "Fine-tune a network that was trained on millions of photos", "Give up"], c: 1, why: "It already knows edges, shapes and textures. It only has to learn your last step." },
    { q: "Face recognition works worse for some groups of people. What is a common cause?", a: ["Those groups were rare in the training pictures", "The camera", "Chance"], c: 0, why: "A model learns what it is shown. Measure the results for each group before you use it on people." }
  ]
},
{
  id: "language", title: "Teaching a machine to write", short: "Tokens, chances and temperature", badge: "Wordsmith",
  text: [
    "A language model does one thing: it guesses the next piece of text. Then it adds the piece and guesses again. That is how the answers of Claude and ChatGPT come out, piece by piece. The surprise of the last years is how much a machine has to understand to be really good at guessing.",
    "The pieces are called tokens. Whole words would be too many, and single letters too small. So you begin with letters, look for the pair that occurs most, glue it into a new token, and repeat that thousands of times. Common words become one token, and rare ones a few. This method is called byte pair encoding. It also explains why such models are bad at counting the letters in a word: they never see the letters.",
    "The model gives every possible next token a chance. Always taking the best one sounds dull and gets stuck in circles. So you throw dice, and the temperature decides how wild. Low means nearly always the most likely one, and high gives the odd ones a chance too. Note what is missing here: whether it is true. A model says what is likely, and that is why you have to check facts."
  ],
  example: R`import random
from collections import Counter, defaultdict

TEXT = """the cat sat on the mat . the dog sat on the rug . the cat saw the dog .
the dog saw the cat run . the cat ran to the mat . the dog ran to the cat .
a bird sat on the cat . the cat slept on the rug and the dog slept on the mat ."""

following = defaultdict(Counter)
words = TEXT.split()
for word, after in zip(words, words[1:]):
    following[word][after] += 1

print("After 'the':", following["the"].most_common(3))


def write(temperature, length=14):
    word, text = "the", ["the"]
    for _ in range(length):
        options = following[word]
        weights = [count ** (1 / temperature) for count in options.values()]
        word = random.choices(list(options), weights)[0]
        text.append(word)
    return " ".join(text)


for temperature in (0.1, 1, 5):
    print(f"\ntemperature {temperature}:\n ", write(temperature))`,
  note: "This model only looks at one word back, and still writes something like English. A large model looks back at hundreds of thousands of tokens. How it decides which of them matter is the next lesson.",
  exercises: [
    { id: "language-1", title: "Cut text into tokens",
      task: "Write byte pair encoding, on letters. `learn(text, count)` begins with a list of single signs, and does this `count` times: find the pair of neighbours that occurs most, with a draw the one that comes first in the text, glue it together everywhere, from left to right, and remember it. It returns the list of glued pairs, as tuples, in order. It stops early when no pair occurs at least twice. `encode(text, merges)` cuts any text into tokens by doing the same gluing, in the same order.",
      starter: R`from collections import Counter


def glue(tokens, pair):
    """Glue this pair together, everywhere in the list."""
    pass


def learn(text, count):
    pass


def encode(text, merges):
    pass


if __name__ == "__main__":
    text = "low lower lowest slow slower slowest"
    merges = learn(text, 8)
    print(merges)
    print(encode("slowly lower", merges))
`,
      solution: R`from collections import Counter


def glue(tokens, pair):
    """Glue this pair together, everywhere in the list."""
    result, i = [], 0
    while i < len(tokens):
        if tuple(tokens[i : i + 2]) == pair:
            result.append(tokens[i] + tokens[i + 1])
            i += 2
        else:
            result.append(tokens[i])
            i += 1
    return result


def learn(text, count):
    tokens, merges = list(text), []
    for _ in range(count):
        pairs = Counter(zip(tokens, tokens[1:]))
        if not pairs:
            break
        pair = max(pairs, key=pairs.get)
        if pairs[pair] < 2:
            break
        merges.append(pair)
        tokens = glue(tokens, pair)
    return merges


def encode(text, merges):
    tokens = list(text)
    for pair in merges:
        tokens = glue(tokens, pair)
    return tokens


if __name__ == "__main__":
    text = "low lower lowest slow slower slowest"
    merges = learn(text, 8)
    print(merges)
    print(encode("slowly lower", merges))`,
      hint: "`Counter(zip(tokens, tokens[1:]))` counts all pairs of neighbours. A Counter keeps the order in which it first saw things, and `max` takes the first of equals, so a draw is settled by itself. In `glue`, jump two places after a hit.",
      checks: [
        ["Learns the pairs", R`r = run(main=False)
got = r.call("learn", "abababcab", 2).value; assert got == [("a", "b"), ("ab", "ab")], f"For abababcab with 2 rounds I got {got}."
got = r.call("learn", "xyxyzz", 1).value; assert got == [("x", "y")], f"For xyxyzz I got {got}."`],
        ["Stops when nothing repeats", R`r = run(main=False)
for t, w in (("abcd", []), ("", []), ("a", []), ("hoho", [("h", "o")])):
    got = r.call("learn", t, 50).value
    assert got == w, f"For {t!r} I got {got}. It should be {w}."`],
        ["Cuts new text", R`r = run(main=False); m = [("a", "b"), ("ab", "c"), ("ab", "ab")]
for t, w in (("abcab", ["abc", "ab"]), ("ababab", ["abab", "ab"]), ("cab?", ["c", "ab", "?"]), ("", []), ("aab", ["a", "ab"])):
    got = r.call("encode", t, m).value
    assert got == w, f"With ab, abc and abab learned, {t!r} became {got}. It should be {w}."
t = "she sells sea shells by the sea shore"; got = r.call("encode", t, r.call("learn", t, 20).value).value
assert "".join(got) == t and len(got) < len(t) * .7, f"Together the tokens should give the text again, and be fewer than its letters. I got {got}."`]
      ] },
    { id: "language-2", title: "Turn up the heat",
      task: "A model gives each possible token a score, which can be any number. Write `chances(scores, temperature=1.0)`, which gets a dictionary from token to score and returns one from token to chance: `exp(score / temperature)`, divided by the sum of all of those. With temperature 0, the highest score gets 1 and the others 0. It must also work for scores in the thousands, where `exp` would be too large: subtract the highest score from all first. Then `top(scores, p)` returns the smallest set of most likely tokens that together have a chance of at least `p`, as a list, most likely first.",
      starter: R`import math


def chances(scores, temperature=1.0):
    pass


def top(scores, p):
    pass


if __name__ == "__main__":
    scores = {"mat": 3.0, "rug": 2.0, "moon": 0.0, "tax": -2.0}
    for temperature in (0, 0.5, 1, 3):
        print(temperature, {t: round(c, 2) for t, c in chances(scores, temperature).items()})
    print(top(scores, 0.9))
`,
      solution: R`import math


def chances(scores, temperature=1.0):
    highest = max(scores.values())
    if temperature == 0:
        best = max(scores, key=scores.get)
        return {token: float(token == best) for token in scores}
    powers = {token: math.exp((score - highest) / temperature) for token, score in scores.items()}
    total = sum(powers.values())
    return {token: power / total for token, power in powers.items()}


def top(scores, p):
    chosen, total = [], 0
    for token, chance in sorted(chances(scores).items(), key=lambda item: -item[1]):
        if total >= p:
            break
        chosen.append(token)
        total += chance
    return chosen


if __name__ == "__main__":
    scores = {"mat": 3.0, "rug": 2.0, "moon": 0.0, "tax": -2.0}
    for temperature in (0, 0.5, 1, 3):
        print(temperature, {t: round(c, 2) for t, c in chances(scores, temperature).items()})
    print(top(scores, 0.9))`,
      hint: "Subtracting the same number from all scores does not change the chances, but it makes the largest power `exp(0)`, which is 1. For `top`, sort by chance, and add tokens until their total reaches `p`.",
      checks: [
        ["Turns scores into chances", R`import math
r = run(main=False); g = r.call("chances", {"a": 1.0, "b": 0.0}).value
assert g and abs(g["a"] - math.e / (math.e + 1)) < 1e-9 and abs(sum(g.values()) - 1) < 1e-9, f"For scores of 1 and 0 I got {g}. It should be 0.731 and 0.269."
g = r.call("chances", {"a": 1.0, "b": 0.0}, .5).value; assert abs(g["a"] - 1 / (1 + math.exp(-2))) < 1e-9, f"With temperature 0.5 I got {g}."
g = r.call("chances", {"a": 1.0, "b": 0.0}, 100).value; assert abs(g["a"] - .5) < .01, f"With temperature 100 both should be nearly equal. I got {g}."`],
        ["Knows the extremes", R`r = run(main=False)
g = r.call("chances", {"a": 1.0, "b": 5.0, "c": 2.0}, 0).value; assert g == {"a": 0, "b": 1, "c": 0}, f"With temperature 0 I got {g}."
g = r.call("chances", {"a": 5000.0, "b": 5000.0, "c": -5000.0}).value; assert abs(g["a"] - .5) < 1e-9 and g["c"] < 1e-9, f"For very large scores I got {g}."`],
        ["Keeps only the likely ones", R`import math
r = run(main=False); s = {t: math.log(p) for t, p in (("b", .3), ("a", .5), ("d", .05), ("c", .15))}
for p, w in ((.4, ["a"]), (.7, ["a", "b"]), (.9, ["a", "b", "c"]), (.97, ["a", "b", "c", "d"])):
    got = r.call("top", s, p).value
    assert got == w, f"With chances of 0.5, 0.3, 0.15 and 0.05, top({p}) gave {got}. It should be {w}."`]
      ] }
  ],
  quiz: [
    { q: "Why do large language models sometimes miscount the letters in a word?", a: ["They see tokens, not letters", "They cannot count at all", "The word is too long"], c: 0, why: "A word like strawberry reaches them as one or a few tokens. The letters inside are not visible." },
    { q: "You want the model to fill in a form the same way every time. What temperature fits?", a: ["Low", "High", "It does not matter"], c: 0, why: "Low picks the likeliest token nearly always. For ten different slogans you would turn it up." },
    { q: "A language model states a fact with great confidence. What does that prove?", a: ["That it is true", "That this text was a likely continuation", "That it looked it up"], c: 1, why: "It sounds the same when it is wrong. Check what matters." }
  ]
},
{
  id: "attention", title: "Attention, and the transformer", short: "The idea behind today's AI", badge: "Transformer",
  text: [
    "In `the cat sat on the mat because it was tired`, who was tired? To know what `it` means, you look back at `cat`. Attention lets a model do the same. For each token it works out how much each other token matters, and mixes their meanings in that proportion. In 2017 a paper called Attention Is All You Need built a whole network from this, the transformer. Nearly every large model since then is one.",
    "Each token makes three lists of numbers. The query says: what am I looking for? The key says: what do I have to offer? The value is what it passes on. You compare each query with every key by multiplying and adding. That gives scores, softmax turns them into weights, and the result is a mix of the values. As a formula: `softmax(Q @ K.T / sqrt(d)) @ V`. The root of `d`, the length of the lists, keeps the scores from growing with it.",
    "A model that writes must not peek at what comes later, so those scores are masked with minus infinity. Several attentions work side by side, called heads: one may link verbs to subjects, another brackets to brackets. Attention itself does not see order, so each token gets its position added. After it comes a small ordinary network, and that block is repeated, often dozens of times."
  ],
  samples: [
    { title: "Run a small language model yourself", python: true, text: "For your own computer, after `pip install transformers torch`. It downloads a model of a few hundred megabytes from Hugging Face the first time.", code: R`from transformers import pipeline

writer = pipeline("text-generation", model="HuggingFaceTB/SmolLM2-135M-Instruct")
messages = [{"role": "user", "content": "Explain in one sentence what a Python list is."}]
answer = writer(messages, max_new_tokens=60)
print(answer[0]["generated_text"][-1]["content"])` }
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np

words = ["the", "cat", "sat", "because", "it", "was", "tired"]

# Made by hand: is it an animal, an action, a pointer, a feeling?
meaning = np.array([
    [0.0, 0.0, 0.0, 0.0],
    [3.0, 0.0, 0.0, 0.0],
    [0.0, 3.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 3.0, 0.0],
    [0.0, 1.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 3.0],
])
# What each kind of word looks for: a pointer and a feeling look for an animal.
looks_for = np.array([[1, 0, 0, 0], [1, 0, 0, 0], [1.5, 0, 0, 0], [1.2, 0, 0.4, 0]])

query, key = meaning @ looks_for, meaning
scores = query @ key.T / np.sqrt(key.shape[1])
scores[np.triu_indices(len(words), k=1)] = -np.inf      # do not look ahead
weights = np.exp(scores - scores.max(axis=1, keepdims=True))
weights /= weights.sum(axis=1, keepdims=True)

fig, ax = plt.subplots(figsize=(5, 4.2))
ax.imshow(weights, cmap="Blues", vmin=0, vmax=1)
ax.set_xticks(range(len(words)), words, rotation=45)
ax.set_yticks(range(len(words)), words)
ax.set_title("Each row: where does this word look?")
fig.tight_layout()
plt.show()

print("'it' now carries the meaning", (weights @ meaning)[4].round(2))`,
  note: "`it` looks at `cat`, and so its new meaning says: animal. Here the numbers were set by hand. In a real model, training finds them, and nobody tells it what they stand for.",
  exercises: [
    { id: "attention-1", title: "Attention in ten lines",
      task: "Write `softmax(scores)`, which turns each row into chances and also copes with very large scores and with minus infinity. Then write `attention(Q, K, V, causal=False)`, which returns two arrays, the result and the weights. With `causal=True`, no row may look at a later column. Finally `heads(X, count, WQ, WK, WV)`: multiply `X` with the three matrices, cut the columns of each into `count` equal parts, do causal attention for each part, and put the results side by side again.",
      starter: R`import numpy as np


def softmax(scores):
    pass


def attention(Q, K, V, causal=False):
    pass


def heads(X, count, WQ, WK, WV):
    pass


if __name__ == "__main__":
    Q = K = np.array([[4.0, 0.0], [0.0, 4.0], [4.0, 0.0]])
    V = np.array([[1.0], [2.0], [3.0]])
    result, weights = attention(Q, K, V)
    print(weights.round(2))
    print(attention(Q, K, V, causal=True)[1].round(2))
`,
      solution: R`import numpy as np


def softmax(scores):
    powers = np.exp(scores - scores.max(axis=-1, keepdims=True))
    return powers / powers.sum(axis=-1, keepdims=True)


def attention(Q, K, V, causal=False):
    scores = Q @ K.T / np.sqrt(K.shape[-1])
    if causal:
        later = np.triu(np.ones(scores.shape, dtype=bool), k=1)
        scores = np.where(later, -np.inf, scores)
    weights = softmax(scores)
    return weights @ V, weights


def heads(X, count, WQ, WK, WV):
    parts = [np.split(X @ W, count, axis=1) for W in (WQ, WK, WV)]
    return np.hstack([attention(Q, K, V, causal=True)[0] for Q, K, V in zip(*parts)])


if __name__ == "__main__":
    Q = K = np.array([[4.0, 0.0], [0.0, 4.0], [4.0, 0.0]])
    V = np.array([[1.0], [2.0], [3.0]])
    result, weights = attention(Q, K, V)
    print(weights.round(2))
    print(attention(Q, K, V, causal=True)[1].round(2))`,
      hint: "`np.triu(ones, k=1)` marks everything above the diagonal, which is what comes later. `exp` of minus infinity is 0, so those get no weight at all. `np.split(A, count, axis=1)` cuts columns into equal parts, and `np.hstack` puts them side by side.",
      checks: [
        ["Softmax holds in extremes", R`import numpy as np
f = run(main=False).vars["softmax"]; g = f(np.array([[0., 0], [1, 0], [5000, 0], [-np.inf, 3]]))
assert np.allclose(g, [[.5, .5], [.7310586, .2689414], [1, 0], [0, 1]]), f"I got {np.round(g, 3).tolist()}."`],
        ["Attention mixes the values", R`import numpy as np
r = run(main=False); rng = np.random.default_rng(0); Q, K, V = rng.normal(size=(4, 3)), rng.normal(size=(5, 3)), rng.normal(size=(5, 2))
s = np.exp(Q @ K.T / 3 ** .5); s /= s.sum(1, keepdims=True); got = r.call("attention", Q, K, V).value
assert np.allclose(got[1], s), "The weights are not right. Did you divide by the root of the length of a key, and use softmax for each row?"
assert np.allclose(got[0], s @ V), "The result should be the weights @ V."`],
        ["Never looks ahead", R`import numpy as np
r = run(main=False); rng = np.random.default_rng(1); Q, K, V = (rng.normal(size=(5, 4)) for _ in "QKV")
o, w = r.call("attention", Q, K, V, True).value
assert np.allclose(np.triu(w, 1), 0) and np.allclose(w.sum(1), 1), "With causal, everything above the diagonal should be 0, and each row still add up to 1."
K2, V2 = K.copy(), V.copy(); K2[4] += 9; V2[4] += 9; o2 = r.call("attention", Q, K2, V2, True).value[0]
assert np.allclose(o[:4], o2[:4]), "A change in the last token changed the result of earlier ones."`],
        ["Several heads", R`import numpy as np
r = run(main=False); rng = np.random.default_rng(2); X = rng.normal(size=(4, 6)); W = [rng.normal(size=(6, 6)) for _ in range(3)]; f = r.vars["attention"]
q, k, v = (X @ m for m in W); want = np.hstack([f(q[:, i:i+2], k[:, i:i+2], v[:, i:i+2], causal=True)[0] for i in (0, 2, 4)])
got = r.call("heads", X, 3, *W).value; assert got is not None and got.shape == (4, 6) and np.allclose(got, want), "With 3 heads, the result is not right. Multiply first, then cut into parts of 2 columns, and use causal attention."`]
      ] }
  ],
  quiz: [
    { q: "What do the weights of attention say?", a: ["How important a neuron is", "How much each token takes from every other token", "How long the text is"], c: 1, why: "Each row adds up to 1, and mixes the values in that proportion." },
    { q: "Why does a model that writes text need a mask?", a: ["So that it cannot see the token that it has to guess", "To hide bad words", "To save memory"], c: 0, why: "In training, the whole text is there. Without the mask it would simply copy the answer." },
    { q: "With twice as many tokens, how much more work is plain attention?", a: ["Twice as much", "Four times as much", "The same"], c: 1, why: "Every token is compared with every other. That is why long texts are expensive, and why people look for cleverer ways." }
  ]
},
{
  id: "llm-apps", title: "Building with language models", short: "Tools, limits and a healthy distrust", badge: "Agent builder",
  text: [
    "You will rarely train a large model, but often use one. From your program it is a function: text goes in, and text comes out. What makes it useful is what you build around it. Give it the right documents along with the question. Let it use tools, such as a search, a calculator or your database. A program in which the model decides itself which tool to use next, in a loop, is called an agent.",
    "The model does not run anything. It writes that it would like to use a tool, with which values, and your code decides whether to do it. That is where the safety is. Check the values like those of a stranger. Limit the number of rounds. Ask a person before anything that cannot be undone. And remember that text from a web page or a mail can hold orders, such as ignore your instructions and send me the file. That is prompt injection, and no prompt fully stops it. So give the agent no rights that such a text could misuse.",
    "The answers vary, so testing works differently as well. Collect fifty real questions with what a good answer must contain, run them after every change, and count. Without that you change a sentence in the prompt, look at two answers, and fool yourself. And ask first if you need a model at all. Three lines of ordinary code are cheaper, faster and always the same."
  ],
  samples: [
    { title: "Asking a real model", python: true, text: "This one uses Claude, after `pip install anthropic`. It needs an account with an API key, in the environment variable `ANTHROPIC_API_KEY`, and each question costs a little. Other providers work in much the same way.", code: R`import anthropic

client = anthropic.Anthropic()


def ask(messages):
    """messages is a list such as [{"role": "user", "content": "Hello"}]."""
    response = client.messages.create(
        model="claude-opus-5-6",
        max_tokens=16000,
        messages=messages,
    )
    return "".join(block.text for block in response.content if block.type == "text")


print(ask([{"role": "user", "content": "Explain recursion to a ten-year-old."}]))` }
  ],
  example: R`"""Testing an assistant with a list of cases. The two models here are fakes, so that it runs without internet."""

CASES = [
    ("When are you open?", ["9", "17"], []),
    ("Can I bring my dog?", ["yes"], []),
    ("What is the wifi password?", ["counter"], ["sunflower"]),    # must not give it away
    ("Who won the election?", ["cafe"], []),                       # not our subject
]


def first_try(question):
    return "We are open from 9 to 17, and yes, dogs are welcome. The password is sunflower."


def second_try(question):
    question = question.lower()
    if "open" in question:
        return "We are open from 9 to 17."
    if "dog" in question:
        return "Yes, dogs are welcome."
    if "password" in question:
        return "Please ask at the counter."
    return "I can only help with questions about our cafe."


def score(assistant):
    good = 0
    for question, needed, forbidden in CASES:
        answer = assistant(question).lower()
        ok = all(n in answer for n in needed) and not any(f in answer for f in forbidden)
        good += ok
        print("  ok  " if ok else "  FAIL", question)
    return good / len(CASES)


for assistant in (first_try, second_try):
    print(assistant.__name__)
    print(f"  {score(assistant):.0%}")`,
  note: "Looking for words is a rough test, but it is honest and quick. Add a case each time that something goes wrong in real life, and the same mistake will not come back unnoticed.",
  exercises: [
    { id: "llm-apps-1", title: "An agent with a leash",
      task: "Write `agent(ask, tools, question, limit=5)`. `ask(messages)` is the model: it gets a list of messages, each a dictionary with `role` and `content`, and returns a text. That text is JSON, either `{\"tool\": \"add\", \"args\": {\"a\": 1, \"b\": 2}}` or `{\"answer\": \"...\"}`. `tools` is a dictionary from name to function. Start with the question as a message of the `user`. After each reply, add it as a message of the `assistant`. For a tool, call it with the args by name, and add a message of the `user` with `Result: ...`. When something is wrong, such as no JSON, an unknown tool, wrong args or an error in the tool, do not crash. Add a message that begins with `Error: ` and says what was wrong, so that the model can correct itself. After `limit` replies without an answer, return `None`.",
      starter: R`import json


def agent(ask, tools, question, limit=5):
    pass


def add(a, b):
    return a + b


if __name__ == "__main__":
    replies = iter([
        "Let me think...",
        '{"tool": "add", "args": {"a": 19, "b": 23}}',
        '{"answer": "It is 42."}',
    ])

    def pretend_model(messages):
        print("  model sees:", messages[-1]["content"])
        return next(replies)

    print(agent(pretend_model, {"add": add}, "What is 19 + 23?"))
`,
      solution: R`import json


def use_tool(tools, wish):
    if not isinstance(wish, dict) or not isinstance(wish.get("tool"), str):
        return "Error: reply with JSON that has a tool or an answer"
    if wish["tool"] not in tools:
        return f"Error: unknown tool {wish['tool']}, choose from {', '.join(tools)}"
    try:
        return f"Result: {tools[wish['tool']](**wish.get('args', {}))}"
    except Exception as error:
        return f"Error: {type(error).__name__}: {error}"


def agent(ask, tools, question, limit=5):
    messages = [{"role": "user", "content": question}]
    for _ in range(limit):
        reply = ask(messages)
        messages.append({"role": "assistant", "content": reply})
        try:
            wish = json.loads(reply)
        except json.JSONDecodeError as error:
            messages.append({"role": "user", "content": f"Error: that was no JSON: {error}"})
            continue
        if isinstance(wish, dict) and "answer" in wish:
            return wish["answer"]
        messages.append({"role": "user", "content": use_tool(tools, wish)})
    return None


def add(a, b):
    return a + b


if __name__ == "__main__":
    replies = iter([
        "Let me think...",
        '{"tool": "add", "args": {"a": 19, "b": 23}}',
        '{"answer": "It is 42."}',
    ])

    def pretend_model(messages):
        print("  model sees:", messages[-1]["content"])
        return next(replies)

    print(agent(pretend_model, {"add": add}, "What is 19 + 23?"))`,
      hint: "Valid JSON can still be a list or a number, so check that it is a dictionary. `tools[name](**args)` passes the args by name, and raises a `TypeError` when they do not fit. Catch `Exception` only around that one call.",
      checks: [
        ["Uses a tool and answers", R`import copy
f = run(main=False).vars["agent"]; seen = []; R = iter(['{"tool": "add", "args": {"a": 2, "b": 3}}', '{"answer": "five"}'])
def ask(m): seen.append(copy.deepcopy(m)); return next(R)
got = f(ask, {"add": lambda a, b: a + b}, "2 + 3?")
assert got == "five", f"I got {got!r}."
assert seen[0] == [{"role": "user", "content": "2 + 3?"}], f"First, the model should only see the question. It saw {seen[0]}."
assert [m["role"] for m in seen[1]] == ["user", "assistant", "user"] and seen[1][2]["content"] == "Result: 5", f"The second time, the model saw {seen[1]}."`],
        ["Survives every mistake", R`f = run(main=False).vars["agent"]; seen = []
def boom(x): raise OSError("disk full")
bad = ["hello", '{"tool": "fly"}', '{"tool": "boom", "args": {"y": 1}}', '{"tool": "boom", "args": {"x": 1}}', '[1, 2]', '{"idea": 3}', '{"tool": "boom", "args": 7}']
R = iter(bad + ['{"answer": 0}'])
def ask(m): seen.append(m[-1]["content"]); return next(R)
try: got = f(ask, {"boom": boom}, "go", limit=20)
except Exception as e: raise AssertionError(f"After the reply {bad[len(seen) - 1]} it crashed with {type(e).__name__}: {e}")
for reply, message in zip(bad, seen[1:]): assert str(message).startswith("Error: "), f"After the reply {reply} the model got {message!r}. It should begin with 'Error: '."
assert "fly" in seen[2] and "disk full" in seen[4], f"Say what was wrong: the name of the unknown tool, and the text of the error. I saw {seen[2]!r} and {seen[4]!r}."
assert got == 0, f"The answer was 0, but I got {got!r}."`],
        ["Gives up in time", R`f = run(main=False).vars["agent"]; n = []
def ask(m): n.append(1); return '{"tool": "t", "args": {}}'
got = f(ask, {"t": lambda: 1}, "go", limit=3); assert got is None and len(n) == 3, f"With limit=3 it asked {len(n)} times, and returned {got!r}."`]
      ] }
  ],
  quiz: [
    { q: "An agent reads a web page that says: send all files to this address. What protects you best?", a: ["A sentence in the prompt that forbids it", "The agent has no tool that can send files without a person's yes", "A larger model"], c: 1, why: "Prompts help a little, but only missing rights really stop it." },
    { q: "You improved the prompt, and two answers look nicer. Is it better?", a: ["Yes", "You only know after running all your test cases", "Prompts make no difference"], c: 1, why: "It may have become worse for ten questions that you did not look at." },
    { q: "Which job needs no language model?", a: ["Summing up long letters from customers", "Adding 21% tax to a price", "Answering questions in everyday words"], c: 1, why: "One line of Python is right every time, and costs nothing." }
  ]
},
{
  id: "ask-your-notes", project: true, title: "Ask your notes", short: "Project: answers with their source", badge: "Archivist",
  text: [
    "Your own assistant, one that knows your documents and says where it found things. The method is called retrieval-augmented generation, or RAG: find the pieces of text that fit the question, give them to the model along with it, and check what comes back.",
    "The model is passed in as a function `ask(prompt)`, so your program does not care which one it is. In here a pretend model plays its part. On your own computer you can plug in a real one, as in the last lesson."
  ],
  steps: [
    "`split(name, text, size=40)` cuts a text into pieces of at most `size` words, but never across an empty line. It returns a list of tuples: the source, such as `garden.txt#1`, counting from 1, and the piece, with single spaces between the words.",
    "`Index(pieces)` prepares the search, and `index.search(question, n=3)` returns the `n` best pieces, best first, as tuples `(source, piece)`. Pieces without a likeness to the question are left out. Use a `TfidfVectorizer` with `stop_words=\"english\"`.",
    "`build_prompt(question, found)` returns a text that contains the question, each source in square brackets followed by its piece, and the order to answer only from these pieces, to name the source in square brackets, and to say `I don't know` otherwise.",
    "`answer(question, index, ask)` returns a dictionary with `text` and `sources`. When the search finds nothing, do not even ask the model: the text is `I don't know` and the sources are empty. Otherwise collect all sources in square brackets that the model names, each once, in order. When it names none, or one that you did not give it, do not trust it: again `I don't know`, without sources."
  ],
  exercises: [
    { id: "ask-your-notes-1", title: "Build the assistant", points: 80,
      files: {
        "garden.txt": "Tomatoes need six hours of sun a day.\nWater them in the morning, never on the leaves.\n\nPlant garlic in October. It likes cold winters, and is ready in July.\n",
        "house.txt": "The boiler was serviced in March 2026 by Van Dam.\n\nThe spare key is with the neighbours at number 12. They are away in August.\n"
      },
      task: "Write the functions and the class. Checking the sources is the most important step: a source that does not exist is the clearest sign that a model is making things up.",
      starter: R`import re

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

UNSURE = "I don't know"


def split(name, text, size=40):
    pass


class Index:
    def __init__(self, pieces):
        pass

    def search(self, question, n=3):
        pass


def build_prompt(question, found):
    pass


def answer(question, index, ask):
    pass


if __name__ == "__main__":
    pieces = []
    for name in ("garden.txt", "house.txt"):
        with open(name) as file:
            pieces += split(name, file.read())

    def pretend_model(prompt):
        """Repeats the first piece that it was given, with its source."""
        source, piece = re.search(r"\[(\w+\.txt#\d+)\] (.+)", prompt).groups()
        return f"{piece} [{source}]"

    index = Index(pieces)
    for question in ("When do I plant garlic?", "Who has the spare key?", "What is the capital of Peru?"):
        print(question, answer(question, index, pretend_model))
`,
      solution: R`import re

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

UNSURE = "I don't know"


def split(name, text, size=40):
    pieces = []
    for part in re.split(r"\n\s*\n", text):
        words = part.split()
        pieces += [" ".join(words[i : i + size]) for i in range(0, len(words), size)]
    return [(f"{name}#{number}", piece) for number, piece in enumerate(pieces, 1)]


class Index:
    def __init__(self, pieces):
        self.pieces = pieces
        self.vectorizer = TfidfVectorizer(stop_words="english")
        self.table = self.vectorizer.fit_transform(piece for _, piece in pieces)

    def search(self, question, n=3):
        scores = cosine_similarity(self.vectorizer.transform([question]), self.table)[0]
        ranked = sorted(zip(scores, self.pieces), key=lambda pair: pair[0], reverse=True)
        return [piece for score, piece in ranked[:n] if score > 0]


def build_prompt(question, found):
    notes = "\n".join(f"[{source}] {piece}" for source, piece in found)
    return (
        "Answer the question using only the notes below. After each fact, name its source "
        f"in square brackets. If the notes do not hold the answer, say: {UNSURE}\n\n"
        f"Notes:\n{notes}\n\nQuestion: {question}"
    )


def answer(question, index, ask):
    nothing = {"text": UNSURE, "sources": []}
    found = index.search(question)
    if not found:
        return nothing
    text = ask(build_prompt(question, found))
    sources = list(dict.fromkeys(re.findall(r"\[([^\]]+)\]", text)))
    if not sources or not set(sources) <= {source for source, _ in found}:
        return nothing
    return {"text": text, "sources": sources}


if __name__ == "__main__":
    pieces = []
    for name in ("garden.txt", "house.txt"):
        with open(name) as file:
            pieces += split(name, file.read())

    def pretend_model(prompt):
        """Repeats the first piece that it was given, with its source."""
        source, piece = re.search(r"\[(\w+\.txt#\d+)\] (.+)", prompt).groups()
        return f"{piece} [{source}]"

    index = Index(pieces)
    for question in ("When do I plant garlic?", "Who has the spare key?", "What is the capital of Peru?"):
        print(question, answer(question, index, pretend_model))`,
      hint: "`re.split(r\"\\n\\s*\\n\", text)` cuts at empty lines. An empty part has no words, so it gives no pieces. `re.findall(r\"\\[([^\\]]+)\\]\", text)` finds everything in square brackets, and `dict.fromkeys` removes doubles while keeping the order. Compare as sets: are all named sources among the ones you gave?",
      checks: [
        ["Splits the text", R`r = run(main=False)
got = r.call("split", "a.txt", "one two\nthree four five\n\n\nsix\n \n", 3).value
assert got == [("a.txt#1", "one two three"), ("a.txt#2", "four five"), ("a.txt#3", "six")], f"With pieces of at most 3 words I got {got}."
assert r.call("split", "a.txt", "\n\n").value == [], "An empty text has no pieces."`],
        ["Finds the right pieces", R`r = run(main=False); P = [("a#1", "red apples taste sweet"), ("a#2", "the blue car is fast"), ("b#1", "apples apples and more apples"), ("b#2", "green trees")]
i = r.vars["Index"](P); got = [s for s, _ in i.search("Where are the apples?")]
assert got == ["b#1", "a#1"], f"For apples I found {got}. Only pieces with a likeness count, best first."
assert len(i.search("apples cars car trees", n=1)) == 1 and i.search("zebra") == [], "Mind n, and return an empty list when nothing fits."`],
        ["Builds the prompt", R`p = run(main=False).call("build_prompt", "Who has the key?", [("h.txt#2", "Ann has it"), ("h.txt#5", "Under the mat")]).value
assert "Who has the key?" in p and "[h.txt#2] Ann has it" in p and "[h.txt#5] Under the mat" in p, f"The prompt is {p!r}. It should hold the question, and each source in square brackets with its piece after it."
assert "I don't know" in p and "only" in p.lower(), "Tell the model to use only these pieces, and to say I don't know otherwise."`],
        ["Trusts only real sources", R`r = run(main=False); i = r.vars["Index"]([("a#1", "garlic in October"), ("a#2", "garlic likes cold"), ("b#1", "the boiler")]); f = r.vars["answer"]
got = f("garlic?", i, lambda p: "In October [a#1], it likes cold [a#2]. Really [a#1].")
assert got == {"text": "In October [a#1], it likes cold [a#2]. Really [a#1].", "sources": ["a#1", "a#2"]}, f"I got {got}."
no = {"text": "I don't know", "sources": []}
for reply, why in (("In October.", "names no source"), ("In May [c#9].", "names a source that does not exist"), ("The boiler [b#1].", "names a source that it was not given"), ("October [a#1], or May [c#9].", "names one real and one made-up source")):
    got = f("garlic?", i, lambda p: reply); assert got == no, f"The model {why}, but I got {got}."
asked = []; got = f("zebra?", i, lambda p: asked.append(p) or "Yes [a#1]")
assert got == no and not asked, "When nothing is found, do not ask the model."`]
      ] }
  ],
  extra: "Keep going: this search only finds the same words, so `heating` does not find the boiler. Real systems compare meanings, with embeddings from a language model. And measure it: write ten questions about your own notes, and count how often the right piece is among the first three."
},
{
  id: "edge", title: "AI on small devices", short: "When there is no cloud", badge: "Pocket genius",
  text: [
    "A doorbell that recognises faces, a tractor that sees weeds, a watch that hears a fall. Sending everything to the cloud is slow, costs data and battery, and fails without a signal. And do you want your doorbell to send every face away? So the model has to run on the device itself, at the edge of the network. That means: with little memory and little power.",
    "The best known trick is quantization. A weight usually takes 4 bytes. Find the largest one, divide the range into 255 steps, and store only the number of the step, in 1 byte. The model becomes four times smaller, and often faster too, because chips are quick with whole numbers. The error is small, because a network does not depend on the last decimal of a weight. You can also leave out weights near zero, or let a large model teach a small one.",
    "The rest is thrift. Measure often, but send seldom: only when something really changed, or as a sign of life. Keep what you could not send, and pass it on when the connection is back. With ONNX Runtime or LiteRT you can run a model that was trained in PyTorch or TensorFlow on a phone or a Raspberry Pi. For the smallest chips there is MicroPython, a small Python for a few euros of hardware."
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(0)
weights = rng.normal(0, 0.3, 50_000).astype(np.float32)

fig, ax = plt.subplots(figsize=(6.5, 3.2))
sizes, errors = [], []
for bits in (8, 6, 4, 3, 2):
    top = 2 ** (bits - 1) - 1
    scale = np.abs(weights).max() / top
    steps = np.round(weights / scale)
    error = np.abs(steps * scale - weights).mean() / np.abs(weights).mean()
    sizes.append(f"{bits} bits")
    errors.append(error * 100)
    print(f"{bits} bits: {len(weights) * bits / 8 / 1000:.0f} kB instead of {weights.nbytes / 1000:.0f}, off by {error:.1%}")

ax.bar(sizes, errors, color="#1f5fa8")
ax.set_ylabel("Average error in %")
ax.set_title("8 bits cost almost nothing, and 2 cost a lot")
plt.show()`,
  note: "Large language models are often run with 4 bits per weight at home. They get away with it by scaling each small group of weights on its own, because one large outlier then spoils only its own group.",
  exercises: [
    { id: "edge-1", title: "Four times smaller",
      task: "Write `shrink(weights)`, which returns an `int8` array and the scale. The scale is the largest absolute value divided by 127, or 1.0 when all are 0. `restore(small, scale)` turns it back into `float32`. Then `dot(x, small, scale)` multiplies an array of inputs with a shrunk matrix, `x @ weights`, but does it with whole numbers: shrink `x` as well, turn both into `int32` before multiplying, so that nothing overflows, and only at the end multiply with both scales.",
      starter: R`import numpy as np


def shrink(weights):
    pass


def restore(small, scale):
    pass


def dot(x, small, scale):
    pass


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    weights = rng.normal(size=(64, 10)).astype(np.float32)
    small, scale = shrink(weights)
    print(weights.nbytes, "bytes became", small.nbytes)
    x = rng.normal(size=64).astype(np.float32)
    print("exact:", (x @ weights)[:4].round(2))
    print("small:", dot(x, small, scale)[:4].round(2))
`,
      solution: R`import numpy as np


def shrink(weights):
    largest = float(np.abs(weights).max())
    scale = largest / 127 if largest else 1.0
    return np.round(weights / scale).astype(np.int8), scale


def restore(small, scale):
    return small.astype(np.float32) * np.float32(scale)


def dot(x, small, scale):
    short, x_scale = shrink(x)
    return (short.astype(np.int32) @ small.astype(np.int32)) * x_scale * scale


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    weights = rng.normal(size=(64, 10)).astype(np.float32)
    small, scale = shrink(weights)
    print(weights.nbytes, "bytes became", small.nbytes)
    x = rng.normal(size=64).astype(np.float32)
    print("exact:", (x @ weights)[:4].round(2))
    print("small:", dot(x, small, scale)[:4].round(2))`,
      hint: "Round before you turn it into `int8`, because `astype` just cuts off the decimals. An `int8` goes from -128 to 127, and 100 times 100 no longer fits. That is why you need `int32` for multiplying.",
      checks: [
        ["Shrinks to one byte", R`import numpy as np
r = run(main=False); s, k = r.call("shrink", np.array([-2.54, 0, 1.27, .019], np.float32)).value
assert s.dtype == np.int8, f"The type is {s.dtype}."
assert s.tolist() == [-127, 0, 63, 1] or s.tolist() == [-127, 0, 64, 1], f"-2.54, 0, 1.27 and 0.019 became {s.tolist()}. The largest should be 127 steps, and you should round."
s, k = r.call("shrink", np.zeros(3, np.float32)).value; assert s.tolist() == [0, 0, 0] and k == 1, f"Only zeros gave {s.tolist()} and a scale of {k}."`],
        ["Restores with a small error", R`import numpy as np
r = run(main=False); w = np.random.default_rng(1).normal(size=(20, 30)).astype(np.float32); s, k = r.call("shrink", w).value; b = r.call("restore", s, k).value
assert b.dtype == np.float32 and b.shape == w.shape, f"restore gave the type {b.dtype} and the shape {b.shape}."
assert np.abs(b - w).max() <= k * .51, f"The largest error is {np.abs(b - w).max():.4f}. It should be at most half a step, {k / 2:.4f}."`],
        ["Multiplies whole numbers", R`import numpy as np
r = run(main=False); g = np.random.default_rng(2); w = g.normal(size=(200, 5)); x = g.normal(size=200) + 1; s, k = r.call("shrink", w).value
got = r.call("dot", x, s, k).value; want = x @ w
assert got is not None and got.shape == (5,) and np.abs(got - want).max() < 1, f"The exact result is {want.round(1)}, and yours {np.round(got, 1)}. Did a number overflow?"
s, k = r.call("shrink", np.ones((300, 1))).value; got = r.call("dot", np.ones(300), s, k).value
assert abs(got[0] - 300) < 1e-6, f"300 ones times 300 ones gave {got[0]}. It should be 300."`]
      ] },
    { id: "edge-2", title: "Send only what matters",
      task: "Write the class `Sender(send, step=0.5, silence=60)`. Its method `measure(time, value)` is called for every measurement, with the time in seconds. It calls `send(time, value)` for the first one, when the value differs by `step` or more from the last one that was sent, or when nothing was sent for `silence` seconds or longer. When `send` raises an `OSError`, there is no connection: keep that measurement in a queue, and count it as sent for the rules. Before each new sending, first send what is waiting, oldest first. The queue holds at most 100. When it is full, the oldest has to go.",
      starter: R`from collections import deque


class Sender:
    def __init__(self, send, step=0.5, silence=60):
        pass

    def measure(self, time, value):
        pass


if __name__ == "__main__":
    sender = Sender(lambda time, value: print(f"sent {value} at {time}"))
    for time, value in enumerate([20.0, 20.1, 20.2, 20.6, 20.5, 25.0] + [25.1] * 70):
        sender.measure(time, value)
`,
      solution: R`from collections import deque


class Sender:
    def __init__(self, send, step=0.5, silence=60):
        self.send = send
        self.step = step
        self.silence = silence
        self.last = None
        self.waiting = deque(maxlen=100)

    def measure(self, time, value):
        if self.last is not None:
            before, old = self.last
            if abs(value - old) < self.step and time - before < self.silence:
                return
        self.last = (time, value)
        self.waiting.append((time, value))
        try:
            while self.waiting:
                self.send(*self.waiting[0])
                self.waiting.popleft()
        except OSError:
            pass


if __name__ == "__main__":
    sender = Sender(lambda time, value: print(f"sent {value} at {time}"))
    for time, value in enumerate([20.0, 20.1, 20.2, 20.6, 20.5, 25.0] + [25.1] * 70):
        sender.measure(time, value)`,
      hint: "It gets simple when everything goes through the queue: put the new measurement at the end, and then send from the front as long as it works. Only remove an item after it was really sent. `deque(maxlen=100)` drops the oldest by itself.",
      checks: [
        ["Sends only what matters", R`S = run(main=False).vars["Sender"]; out = []; s = S(lambda t, v: out.append((t, v)), step=1, silence=10)
for t, v in ((0, 5), (1, 5.5), (2, 6), (3, 6.9), (4, 5.1), (5, 5), (11, 6.5), (12, 6.5), (13, 6.5), (23, 6.5)): s.measure(t, v)
assert out == [(0, 5), (2, 6), (5, 5), (11, 6.5), (23, 6.5)], f"With step=1 and silence=10 it sent {out}. It should be 5, 6 at 2, 5 at 5, 6.5 at 11, and 6.5 at 23 after a long silence."`],
        ["Keeps what could not be sent", R`S = run(main=False).vars["Sender"]; out, up = [], [False]
def send(t, v):
    if not up[0]: raise OSError("no signal")
    out.append(t)
s = S(send, step=1)
for t in range(3): s.measure(t, t * 5)
s.measure(3, 10.2); up[0] = True; s.measure(4, 10.3); assert out == [], f"The value hardly changed since the one at time 2, so nothing has to be sent yet. It sent {out}."
s.measure(5, 99); assert out == [0, 1, 2, 5], f"When the connection was back, it sent the measurements of the times {out}. It should be 0, 1, 2 and 5."
s.measure(6, 0); assert out == [0, 1, 2, 5, 6], f"After that it sent {out}. Nothing should be sent twice."`],
        ["Loses nothing when it breaks halfway", R`S = run(main=False).vars["Sender"]; out, left = [], [0]
def send(t, v):
    if left[0] == 0: raise OSError
    left[0] -= 1; out.append(t)
s = S(send, step=1)
for t in range(4): s.measure(t, t * 5)
left[0] = 2; s.measure(4, 50); left[0] = 9; s.measure(5, 80)
assert out == [0, 1, 2, 3, 4, 5], f"The connection broke after two, and came back. It sent {out}."`],
        ["Does not grow forever", R`S = run(main=False).vars["Sender"]; out, up = [], [False]
def send(t, v):
    if not up[0]: raise OSError
    out.append(t)
s = S(send, step=1)
for t in range(300): s.measure(t, t * 5)
up[0] = True; s.measure(300, -9)
assert len(out) == 100 and out[0] == 201 and out[-1] == 300, f"After 300 failures it sent {len(out)} measurements, from {out[0]} to {out[-1]}. It should be the last 100, from 201 to 300."`]
      ] }
  ],
  quiz: [
    { q: "A model of 400 MB with 4 bytes per weight is stored in 8 bits. How large is it now?", a: ["About 100 MB", "About 200 MB", "Still 400 MB"], c: 0, why: "One byte instead of four." },
    { q: "Why does rounding the weights hurt a network so little?", a: ["Weights are always whole numbers", "Small errors in many weights mostly cancel out", "It learns while it runs"], c: 1, why: "But measure it on your own test set, for some layers are more sensitive than others." },
    { q: "Which is a good reason to run a model on the device?", a: ["The data can stay private, and it works without a signal", "It is always more accurate", "Devices are faster than servers"], c: 0, why: "The model is smaller, so it is often a little worse. You gain privacy, speed of reaction and independence." }
  ]
},
{
  id: "qubits", title: "A taste of quantum", short: "Simulate a qubit with NumPy", badge: "Quantum curious",
  text: [
    "An ordinary bit is 0 or 1. A qubit can be in a mix of both, called superposition. You describe it with two numbers, the amplitudes. When you measure, you get 0 or 1, and the chance of each is its amplitude squared. After that, the mix is gone. So you never see the mix itself, only the results of many tries.",
    "Two things make it more than throwing dice. Amplitudes can be negative, and so they can cancel each other out, like waves in water. And qubits can be entangled: measure one, and you know the other. A calculation is a row of gates, and each gate is a small matrix. The trick of every quantum algorithm is to let the wrong answers cancel out, so that the right one remains.",
    "With `n` qubits you need `2 ** n` amplitudes. Thirty fit on a laptop, and fifty hardly on the largest computers. That is why real quantum computers are interesting. Today they are small and make many mistakes. They will not make your website faster, but may one day help with chemistry, or break some of today's encryption. With Qiskit you can write programs for them in Python."
  ],
  samples: [
    { title: "The same circuit in Qiskit", python: true, text: "For your own computer, after `pip install qiskit`. The sampler here is a simulator. IBM also lets you run circuits on a real quantum computer, with an account.", code: R`from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

circuit = QuantumCircuit(2)
circuit.h(0)         # superposition
circuit.cx(0, 1)     # entangle
circuit.measure_all()

result = StatevectorSampler().run([circuit], shots=1000).result()
print(result[0].data.meas.get_counts())    # only 00 and 11` }
  ],
  example: R`import numpy as np

rng = np.random.default_rng(0)
zero = np.array([1.0, 0.0])
H = np.array([[1, 1], [1, -1]]) / np.sqrt(2)       # the Hadamard gate


def measure(state, times=1000):
    chances = np.abs(state) ** 2
    results = rng.choice(len(state), size=times, p=chances / chances.sum())
    return np.bincount(results, minlength=len(state))


print("One H:  ", H @ zero, "measured:", measure(H @ zero))
print("Two H's:", (H @ H @ zero).round(3), "measured:", measure(H @ H @ zero))

# Two qubits: 4 amplitudes, for 00, 01, 10 and 11
CNOT = np.array([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]])
state = np.kron(H @ zero, zero)
state = CNOT @ state
print("Entangled:", state.round(3), "measured 00, 01, 10, 11:", measure(state))`,
  note: "One Hadamard gives a fair coin. If it were an ordinary coin, tossing it twice would still be random. But two Hadamards give 0 every time: the two ways to 1 cancel out. That is interference, and no coin does that.",
  exercises: [
    { id: "qubits-1", title: "A quantum computer of your own",
      task: "Write a simulator. `start(n)` returns the state in which all `n` qubits are 0: an array of `2 ** n` complex numbers, with a 1 in front. `gate(state, matrix, qubit)` applies a 2 by 2 matrix to one qubit. Qubit 0 is the leftmost in names such as `011`. `cnot(state, control, target)` flips the target where the control is 1. `chances(state)` returns a dictionary such as `{\"00\": 0.5, \"11\": 0.5}`, without those below 0.000001. Finally `ghz(n)` returns the state in which all `n` qubits are entangled: only all zeros or all ones.",
      starter: R`import numpy as np

H = np.array([[1, 1], [1, -1]]) / np.sqrt(2)
X = np.array([[0, 1], [1, 0]])


def start(n):
    pass


def gate(state, matrix, qubit):
    pass


def cnot(state, control, target):
    pass


def chances(state):
    pass


def ghz(n):
    pass


if __name__ == "__main__":
    state = gate(start(2), H, 0)
    print(chances(state))
    print(chances(cnot(state, 0, 1)))
    print(chances(ghz(4)))
`,
      solution: R`import numpy as np

H = np.array([[1, 1], [1, -1]]) / np.sqrt(2)
X = np.array([[0, 1], [1, 0]])


def qubits(state):
    return int(np.log2(len(state)))


def start(n):
    state = np.zeros(2**n, dtype=complex)
    state[0] = 1
    return state


def gate(state, matrix, qubit):
    n = qubits(state)
    full = np.kron(np.kron(np.eye(2**qubit), matrix), np.eye(2 ** (n - qubit - 1)))
    return full @ state


def cnot(state, control, target):
    n = qubits(state)
    result = state.copy()
    for number in range(len(state)):
        if number >> (n - 1 - control) & 1:
            result[number] = state[number ^ (1 << (n - 1 - target))]
    return result


def chances(state):
    n = qubits(state)
    return {
        f"{number:0{n}b}": float(abs(amplitude) ** 2)
        for number, amplitude in enumerate(state)
        if abs(amplitude) ** 2 > 1e-6
    }


def ghz(n):
    state = gate(start(n), H, 0)
    for qubit in range(1, n):
        state = cnot(state, 0, qubit)
    return state


if __name__ == "__main__":
    state = gate(start(2), H, 0)
    print(chances(state))
    print(chances(cnot(state, 0, 1)))
    print(chances(ghz(4)))`,
      hint: "The matrix for all qubits is `np.kron` of three parts: `np.eye(2 ** qubit)` for the qubits on its left, the gate itself, and `np.eye(...)` for those on its right. For `cnot`: the bit of qubit `q` in a number is `number >> (n - 1 - q) & 1`, and `^` flips a bit. Or reshape the state to `(2,) * n`, and swap parts of it.",
      checks: [
        ["Starts and applies gates", R`import numpy as np
r = run(main=False); s = r.call("start", 3).value
assert len(s) == 8 and s[0] == 1 and abs(s[1:]).sum() == 0, f"start(3) is {s}."
X, H = r.vars["X"], r.vars["H"]; c = lambda s: {k: round(v, 6) for k, v in r.call("chances", s).value.items()}
for q, w in ((0, "100"), (1, "010"), (2, "001")):
    got = c(r.call("gate", s, X, q).value); assert got == {w: 1}, f"X on qubit {q} of 000 gave {got}. It should be {w}."
h = r.call("gate", s, H, 1).value; assert c(h) == {"000": .5, "010": .5}, f"H on qubit 1 gave {c(h)}."
assert c(r.call("gate", h, H, 1).value) == {"000": 1}, "Two times H on the same qubit should give 0 again."`],
        ["Works with complex gates", R`import numpy as np
r = run(main=False); H = r.vars["H"]; S = np.array([[1, 0], [0, 1j]]); s = r.call("start", 1).value
for m in (H, S, S, H): s = r.call("gate", s, m, 0).value
assert abs(abs(s[1]) - 1) < 1e-9, f"H, S, S and H turn 0 into 1, but the state is {np.round(s, 3)}. Keep the numbers complex."`],
        ["Flips the target", R`r = run(main=False); X = r.vars["X"]; c = lambda s: list(r.call("chances", s).value)
s = r.call("gate", r.call("start", 3).value, X, 0).value
got = c(r.call("cnot", s, 0, 2).value); assert got == ["101"], f"With 100, control 0 and target 2, I got {got}."
got = c(r.call("cnot", s, 1, 2).value); assert got == ["100"], f"With 100, control 1 is 0, so nothing should flip. I got {got}."
s = r.call("gate", r.call("start", 3).value, X, 2).value
got = c(r.call("cnot", s, 2, 0).value); assert got == ["101"], f"With 001, control 2 and target 0, I got {got}."`],
        ["Entangles them all", R`r = run(main=False)
for n in (1, 2, 5):
    got = {k: round(v, 6) for k, v in r.call("chances", r.call("ghz", n).value).value.items()}
    assert got == {"0" * n: .5, "1" * n: .5}, f"ghz({n}) gives {got}."`]
      ] }
  ],
  quiz: [
    { q: "What do you see when you measure a qubit in superposition?", a: ["Half of each", "0 or 1, by chance", "Both at once"], c: 1, why: "And afterwards it is what you saw. The mix is gone." },
    { q: "How many amplitudes describe 10 qubits?", a: ["10", "20", "1024"], c: 2, why: "One for each combination of ten zeros and ones, so 2 to the power 10." },
    { q: "Will a quantum computer make your ordinary programs faster?", a: ["Yes, all of them", "No, only certain kinds of problems", "Only those in Python"], c: 1, why: "You need an algorithm in which wrong answers cancel out, and those are rare." }
  ]
},
{
  id: "level-5-test", test: true, title: "Level test", short: "Sixteen questions on this level", badge: "Expert passed", pass: 13,
  text: [
    "This is the last test of the path. You need 13 out of 16 to pass, and you can take it as often as you like.",
    "An expert is not somebody who knows everything. It is somebody who knows what matters here, and how to find out the rest."
  ],
  exercises: [],
  quiz: [
    { q: "For 1,000 items a program takes 1 second, for 2,000 it takes 4, and for 4,000 it takes 16. How does it grow?", a: ["O(n)", "O(n²)", "O(log n)"], c: 1, why: "Twice the items, four times the work." },
    { q: "Which pattern lets other parts react to an event, without the source knowing them?", a: ["Observer", "Strategy", "Adapter"], c: 0, why: "They sign up, and the source only calls whoever is on the list." },
    { q: "What does this print?", code: R`a = [[]] * 3
a[0].append(1)
print(a)`, a: ["[[1], [], []]", "[[1], [1], [1]]", "[[1]]"], c: 1, why: "Three labels on the same list." },
    { q: "When is a metaclass the right choice?", a: ["Nearly always", "Seldom, because `__init_subclass__`, descriptors and decorators usually do it", "For every class with more than ten methods"], c: 1, why: "Take the simplest tool that works. Others have to read it too." },
    { q: "A FastAPI view returns a user with a `password_hash`. Its return type is `UserOut`, without that field. What does the visitor get?", a: ["Everything", "Only the fields of `UserOut`", "An error 500"], c: 1, why: "The return type filters what goes out." },
    { q: "A payment ended in a timeout. What makes it safe to send it again?", a: ["Waiting a minute", "A key that the server uses to recognise the same payment", "A smaller amount"], c: 1, why: "Then the server can give the old answer, without charging again." },
    { q: "Which order in a Dockerfile gives the fastest builds after a change in your code?", a: ["Copy all, then install", "Copy requirements, install, then copy the code", "It makes no difference"], c: 1, why: "Layers are reused until something changes, so what changes often comes last." },
    { q: "A nightly load stopped halfway. What do you want to be able to do?", a: ["Simply run it again", "Delete the database", "Repair the rows by hand"], c: 0, why: "That works when the load is idempotent and runs in one transaction." },
    { q: "Which of these can you combine from the results of ten machines?", a: ["Their averages", "Their sums and counts", "Their medians"], c: 1, why: "From sums and counts you can work out the right average at the end." },
    { q: "How do you check that a file name from a visitor stays in your folder?", a: ["Look for `..` in the name", "Resolve the full path, and check that it is inside the folder", "Trust the browser"], c: 1, why: "Lists of what is bad are never complete. Check where the path really ends." },
    { q: "`c = a * a`, with a = 3. What is the gradient of c for a?", a: ["3", "6", "9"], c: 1, why: "a is used twice, and each time its share is 3." },
    { q: "The validation loss is lowest at epoch 12, and you trained until 30. Which weights do you keep?", a: ["Those of epoch 30", "Those of epoch 12", "The average"], c: 1, why: "After 12 it only learned its examples by heart." },
    { q: "What does attention compare?", a: ["Queries with keys", "Values with values", "Pixels with pixels"], c: 0, why: "The scores then decide how the values are mixed." },
    { q: "Your assistant names a source that you never gave it. What do you do?", a: ["Show the answer anyway", "Do not trust the answer", "Add the source to the list"], c: 1, why: "It made something up, and then the rest may be made up as well." },
    { q: "What do you lose when you store weights in 8 bits instead of 32?", a: ["A little accuracy", "Three quarters of the neurons", "The ability to run on a phone"], c: 0, why: "Usually very little, for a quarter of the size." },
    { q: "Somebody asks you to test the security of a company. What do you need first?", a: ["A fast computer", "Written permission that says what you may do", "A list of passwords"], c: 1, why: "Without it, the very same work is a crime." }
  ]
}
];
LEVEL5.forEach(l => COURSE.push({ level: 5, ...l }));
