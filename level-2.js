// The Advanced beginner level. Same shape as course.js, plus one more kind of exercise:
// `git` sets up the practice terminal (see git.js), and `tasks` are [label, test] pairs that look at its state.
const PRACTICE_WEB = `"""A stand-in for the requests library. It answers from a small table, so it works without internet."""
import json as _json


class HTTPError(Exception):
    pass


class ConnectionError(Exception):
    pass


class Response:
    def __init__(self, status_code, text):
        self.status_code = status_code
        self.text = text

    def json(self):
        return _json.loads(self.text)

    def raise_for_status(self):
        if self.status_code >= 400:
            raise HTTPError(f"status {self.status_code}")


WEATHER = {
    "paris": {"city": "Paris", "now": {"temp": 14, "sky": "rain"}, "next": [12, 15, 19]},
    "cairo": {"city": "Cairo", "now": {"temp": 31, "sky": "clear"}, "next": [33, 32, 30]},
    "oslo": {"city": "Oslo", "now": {"temp": -4, "sky": "snow"}, "next": [-6, -2, 1]},
}


def get(url, params=None):
    params = params or {}
    if url == "https://weather.example/today":
        found = WEATHER.get(str(params.get("city", "")).lower())
        if found:
            return Response(200, _json.dumps(found))
        return Response(404, '{"error": "no such city"}')
    if url.startswith("https://weather.example"):
        return Response(404, '{"error": "no such page"}')
    raise ConnectionError(f"could not reach {url}")
`;

const LEVEL2 = [
{
  id: "nested", title: "Nested data", short: "Lists and dictionaries inside each other", badge: "Deep thinker",
  text: [
    "Real data has layers. A contact has a name and several phone numbers. An order has a customer and a list of items. You model that by putting lists and dictionaries inside each other.",
    "Read a long expression from left to right, one step at a time. In `orders[0][\"items\"][1]`, `orders[0]` is a dictionary, its `[\"items\"]` is a list, and `[1]` is the second item in it. When you get lost, print each step and its `type()`.",
    "Two helpers make this easier. `d.get(key, default)` avoids a `KeyError` when something may be missing. `d.setdefault(key, [])` gives you the list for a key and creates it first if need be, which is how you group things. One trap: `b = a` does not copy. Both names lead to the same data. `copy.deepcopy(a)` copies every layer."
  ],
  example: `orders = [
    {"who": "Ada", "items": ["tea", "cake"]},
    {"who": "Sam", "items": ["coffee"]},
    {"who": "Ada", "items": ["tea"]},
]

print(orders[0]["items"][1])

by_person = {}
for order in orders:
    basket = by_person.setdefault(order["who"], [])
    basket.extend(order["items"])

print(by_person)
print(by_person.get("Noor", "no orders"))`,
  note: "Step through the loop. `basket` is not a copy: when it grows, `by_person` grows with it.",
  exercises: [
    { id: "nested-1", title: "Class averages",
      task: "Write `averages(students)`. It takes a dictionary of names and lists of marks, and returns a new dictionary with each average. Leave out anyone who has no marks yet.",
      starter: `def averages(students):
    result = {}
    # one entry per student
    return result

print(averages({"Ada": [9, 7], "Sam": [], "Noor": [6, 8, 10]}))
`,
      solution: `def averages(students):
    result = {}
    for name, marks in students.items():
        if marks:
            result[name] = sum(marks) / len(marks)
    return result

print(averages({"Ada": [9, 7], "Sam": [], "Noor": [6, 8, 10]}))`,
      hint: "`for name, marks in students.items():` gives you both layers. An empty list counts as false, so `if marks:` skips it.",
      checks: [
        ["Works out each average", `got = run().call("averages", {"Ada": [9, 7], "Noor": [6, 8, 10]}).value
assert got == {"Ada": 8, "Noor": 8}, f"I got {got!r}."`],
        ["Leaves out empty lists", `got = run().call("averages", {"Sam": [], "Kim": [5]}).value
assert got == {"Kim": 5}, f"Sam has no marks. I got {got!r}."`]
      ] },
    { id: "nested-2", title: "Group by city",
      task: "Write `by_city(people)`. It takes a list such as `[{\"name\": \"Ada\", \"city\": \"London\"}]` and returns a dictionary from each city to the list of names there. When someone has no `city`, put them under `unknown`.",
      starter: `def by_city(people):
    pass  # replace this line

print(by_city([
    {"name": "Ada", "city": "London"},
    {"name": "Alan", "city": "London"},
    {"name": "Sam"},
]))
`,
      solution: `def by_city(people):
    cities = {}
    for person in people:
        city = person.get("city", "unknown")
        cities.setdefault(city, []).append(person["name"])
    return cities

print(by_city([
    {"name": "Ada", "city": "London"},
    {"name": "Alan", "city": "London"},
    {"name": "Sam"},
]))`,
      hint: "Get the city with `person.get(\"city\", \"unknown\")`. Then `setdefault` gives you the list for that city, new or old, ready for `append`.",
      checks: [
        ["Groups people", `got = run().call("by_city", [{"name": "A", "city": "X"}, {"name": "B", "city": "Y"}, {"name": "C", "city": "X"}]).value
assert got == {"X": ["A", "C"], "Y": ["B"]}, f"I got {got!r}."`],
        ["Copes with a missing city", `got = run().call("by_city", [{"name": "A"}]).value
assert got == {"unknown": ["A"]}, f"For someone without a city I got {got!r}."`]
      ] }
  ],
  quiz: [
    { q: "What is `d[\"a\"][1]`?", code: `d = {"a": [10, 20], "b": [30]}`, a: ["10", "20", "30"], c: 1, why: "`d[\"a\"]` is the list `[10, 20]`, and position 1 is 20." },
    { q: "What does this print?", code: `a = {"tags": ["x"]}
b = a.copy()
b["tags"].append("y")
print(a["tags"])`, a: ["['x']", "['x', 'y']", "['y']"], c: 1, why: "`copy()` copies only the outer layer. The inner list is still shared. `copy.deepcopy` would separate them." },
    { q: "What does `d.get(\"zoo\", 0)` give when there is no key `zoo`?", a: ["0", "None", "A KeyError"], c: 0, why: "The second argument is what you get when the key is missing." }
  ]
},
{
  id: "classes", title: "Classes and objects", short: "Keep data and its functions together", badge: "Architect",
  text: [
    "You have used objects all along. A list holds items and comes with methods such as `append`. A class lets you design your own kind. It is a blueprint, and each object made from it is a separate thing with its own data.",
    "`__init__` runs when you create an object, and sets its starting values. Those live on `self`, which means this particular object. Every method takes `self` as its first parameter, and Python fills it in: you write `account.deposit(50)`, not `account.deposit(account, 50)`.",
    "`__str__` returns the text that `print` shows for your object. When is a class worth it? When several functions keep passing the same bundle of data around."
  ],
  example: `class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

    def __str__(self):
        return f"{self.owner} has {self.balance}"


ada = Account("Ada", 100)
sam = Account("Sam")

ada.deposit(50)
sam.deposit(5)

print(ada)
print(sam)`,
  note: "Step through it. Inside `deposit`, `self` is Ada's account on the first call and Sam's on the second.",
  exercises: [
    { id: "classes-1", title: "A step counter",
      task: "Write a class `StepCounter`. A new counter starts with `steps` at 0. `walk(number)` adds steps, `reset()` goes back to 0, and `goal_met(goal)` returns `True` once the steps reach the goal.",
      starter: `class StepCounter:
    def __init__(self):
        pass

    # add the methods walk, reset and goal_met


watch = StepCounter()
watch.walk(4000)
watch.walk(6500)
print(watch.steps)
print(watch.goal_met(10000))
`,
      solution: `class StepCounter:
    def __init__(self):
        self.steps = 0

    def walk(self, number):
        self.steps += number

    def reset(self):
        self.steps = 0

    def goal_met(self, goal):
        return self.steps >= goal


watch = StepCounter()
watch.walk(4000)
watch.walk(6500)
print(watch.steps)
print(watch.goal_met(10000))`,
      hint: "Start with `self.steps = 0` in `__init__`. Every method needs `self` first, as in `def walk(self, number):`.",
      checks: [
        ["Starts at 0 and adds up", `c = run().call("StepCounter").value
assert getattr(c, "steps", None) == 0, "A new counter should have steps at 0."
c.walk(10); c.walk(5)
assert c.steps == 15, f"After 10 and 5 steps, steps is {c.steps}."`],
        ["Resets", `c = run().call("StepCounter").value
c.walk(10); c.reset()
assert c.steps == 0, f"After reset, steps is {c.steps}."`],
        ["Knows when the goal is met", `c = run().call("StepCounter").value
c.walk(100)
assert c.goal_met(100) is True, "100 steps should meet a goal of 100."
assert c.goal_met(101) is False, "100 steps should not meet a goal of 101."`],
        ["Counters do not share steps", `r = run()
a, b = r.call("StepCounter").value, r.call("StepCounter").value
a.walk(7)
assert b.steps == 0, "I walked with one counter and the other one moved too. Is steps set on self?"`]
      ] },
    { id: "classes-2", title: "A playlist",
      task: "Write a class `Playlist` with a `name` and a list of `songs`, which starts empty. `add(title, seconds)` adds a song. `length()` returns the total seconds. Printing a playlist shows, for example, `Morning: 2 songs, 6 min 40 s`.",
      starter: `class Playlist:
    pass  # start here


mix = Playlist("Morning")
mix.add("Sunrise", 190)
mix.add("Coffee", 210)
print(mix)
`,
      solution: `class Playlist:
    def __init__(self, name):
        self.name = name
        self.songs = []

    def add(self, title, seconds):
        self.songs.append((title, seconds))

    def length(self):
        return sum(seconds for title, seconds in self.songs)

    def __str__(self):
        minutes, seconds = divmod(self.length(), 60)
        return f"{self.name}: {len(self.songs)} songs, {minutes} min {seconds} s"


mix = Playlist("Morning")
mix.add("Sunrise", 190)
mix.add("Coffee", 210)
print(mix)`,
      hint: "Methods can call each other through `self`, so `__str__` can use `self.length()`. `length() // 60` gives minutes and `length() % 60` the seconds left.",
      checks: [
        ["Adds songs and totals their length", `p = run().call("Playlist", "Test").value
p.add("a", 100); p.add("b", 25)
assert len(p.songs) == 2, f"After adding 2 songs, songs has {len(p.songs)}."
assert p.length() == 125, f"100 and 25 seconds make 125. length() gave {p.length()!r}."`],
        ["Prints as asked", `p = run().call("Playlist", "Morning").value
p.add("a", 190); p.add("b", 210)
assert str(p) == "Morning: 2 songs, 6 min 40 s", f"I got: {p}"`],
        ["Playlists keep their own songs", `r = run()
a, b = r.call("Playlist", "A").value, r.call("Playlist", "B").value
a.add("x", 1)
assert len(b.songs) == 0, "A song added to one playlist appeared in another. Create the list inside __init__."`]
      ] }
  ],
  quiz: [
    { q: "What is `self` in a method?", a: ["The class", "The object the method was called on", "The program"], c: 1, why: "In `ada.deposit(50)`, `self` is `ada`." },
    { q: "When does `__init__` run?", a: ["When the class is defined", "When an object is created", "When the program ends"], c: 1, why: "`Account(\"Ada\")` creates an object and runs `__init__` on it." },
    { q: "Why does this fail?", code: `class Dog:
    def bark():
        print("Woof")

Dog().bark()`, a: ["bark needs self", "Dog needs __init__", "print is not allowed"], c: 0, why: "Python passes the object in, and `bark` has no parameter to receive it." }
  ]
},
{
  id: "inheritance", title: "Inheritance", short: "Build one class on top of another", badge: "Family tree",
  text: [
    "Sometimes a class is a special kind of another. A savings account is an account that also earns interest. Write `class Savings(Account):` and it gets everything `Account` has. You only write what is new or different.",
    "A method with the same name in the child replaces the parent's. To add to it and not lose it, call the parent's version with `super()`, as in `super().__init__(owner)`.",
    "Say it out loud before you use it. A savings account is an account: good. A car is an engine: no, a car has an engine, so store the engine in `self.engine`. That second way is called composition, and it is the right one more often than you would think."
  ],
  example: `class Animal:
    def __init__(self, name):
        self.name = name

    def sound(self):
        return "..."

    def speak(self):
        return f"{self.name} says {self.sound()}"


class Dog(Animal):
    def sound(self):
        return "Woof"


class Puppy(Dog):
    def sound(self):
        return super().sound().lower() + "!"


for pet in [Animal("Rock"), Dog("Rex"), Puppy("Bit")]:
    print(pet.speak())

print(isinstance(pet, Dog))`,
  note: "`speak` is written once, in `Animal`, but it calls whichever `sound` belongs to the object. Step through the last pet to see it hop between classes.",
  exercises: [
    { id: "inheritance-1", title: "Shapes",
      task: "`Shape` can describe itself, but does not know its area. Write `Rectangle(width, height)` and `Circle(radius)` that inherit from it and give their own `area()`. Then write `Square(side)`, based on `Rectangle`. Use `math.pi`.",
      starter: `import math


class Shape:
    def area(self):
        return 0

    def describe(self):
        return f"{type(self).__name__} with area {self.area():.1f}"


# write Rectangle, Circle and Square here


for shape in [Rectangle(2, 3), Circle(1), Square(4)]:
    print(shape.describe())
`,
      solution: `import math


class Shape:
    def area(self):
        return 0

    def describe(self):
        return f"{type(self).__name__} with area {self.area():.1f}"


class Rectangle(Shape):
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height


class Circle(Shape):
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return math.pi * self.radius ** 2


class Square(Rectangle):
    def __init__(self, side):
        super().__init__(side, side)


for shape in [Rectangle(2, 3), Circle(1), Square(4)]:
    print(shape.describe())`,
      hint: "A square is a rectangle whose sides are equal, so its `__init__` needs one line: `super().__init__(side, side)`. It needs no `area` of its own.",
      checks: [
        ["Rectangle and Circle know their area", `r = run()
assert r.call("Rectangle", 2, 5).value.area() == 10, "Rectangle(2, 5) should have an area of 10."
assert abs(r.call("Circle", 2).value.area() - 12.566) < 0.01, "Circle(2) should have an area of about 12.57."`],
        ["Both are Shapes, and describe themselves", `r = run()
for s in (r.call("Rectangle", 2, 5).value, r.call("Circle", 2).value):
    assert isinstance(s, r.vars["Shape"]), f"{type(s).__name__} should inherit from Shape."
assert r.call("Rectangle", 2, 5).value.describe() == "Rectangle with area 10.0", "describe should work without changes."`],
        ["Square reuses Rectangle", `r = run(); s = r.call("Square", 3).value
assert isinstance(s, r.vars["Rectangle"]), "Square should inherit from Rectangle."
assert s.area() == 9, f"Square(3) gave an area of {s.area()}."
assert "area" not in vars(r.vars["Square"]), "Square can use the area from Rectangle. It needs none of its own."`]
      ] }
  ],
  quiz: [
    { q: "What does this print?", code: `class A:
    def hi(self):
        return "A"

class B(A):
    pass

print(B().hi())`, a: ["A", "B", "An error"], c: 0, why: "`B` has no `hi`, so Python looks in its parent." },
    { q: "Which is a good use of inheritance?", a: ["class Car(Engine)", "class Manager(Employee)", "class House(Door)"], c: 1, why: "A manager is an employee. A car has an engine, and a house has a door." },
    { q: "What does `super().__init__(name)` do in a child class?", a: ["Creates a second object", "Runs the parent's __init__ on this object", "Deletes the parent"], c: 1, why: "Without it, whatever the parent sets up would be missing." }
  ]
},
{
  id: "tictactoe", project: true, title: "Tic-tac-toe with an opponent", short: "Project: teach the computer to play", badge: "Grandmaster",
  text: [
    "A classic with a twist: the computer plays back. You need no machine learning for that, just three rules in the right order. Win if you can. Block if you must. Otherwise, take the best free square.",
    "The board is a list of nine strings, `X`, `O` or a space, with positions 0 to 8 from the top left. `LINES` holds the eight ways to win."
  ],
  steps: [
    "`winner(board)` returns `X` or `O` when a line is full of one of them, and `None` otherwise.",
    "`free(board)` returns the positions that are still empty.",
    "`best_move(board, me)`: try each free square on a copy of the board. If it makes you win, take it.",
    "If not, look for a square where the other player would win, and take that.",
    "Otherwise take the centre (4) if it is free, then a corner, then anything."
  ],
  exercises: [
    { id: "tictactoe-1", title: "Build the game", points: 60,
      task: "Finish the three functions. Then press Run and try to beat it.",
      starter: `LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8),
         (0, 3, 6), (1, 4, 7), (2, 5, 8),
         (0, 4, 8), (2, 4, 6)]


def winner(board):
    pass


def free(board):
    pass


def best_move(board, me):
    pass


def show(board):
    for row in (0, 3, 6):
        cells = [c if c != " " else str(row + i + 1) for i, c in enumerate(board[row:row + 3])]
        print(" | ".join(cells))


if __name__ == "__main__":
    board = [" "] * 9
    turn = "X"
    while free(board) and not winner(board):
        if turn == "X":
            show(board)
            choice = input("Your square (1-9): ")
            if not choice.isdigit() or int(choice) - 1 not in free(board):
                print("Pick a free square")
                continue
            board[int(choice) - 1] = "X"
        else:
            board[best_move(board, "O")] = "O"
        turn = "O" if turn == "X" else "X"
    show(board)
    print("Winner:", winner(board) or "nobody")
`,
      solution: `LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8),
         (0, 3, 6), (1, 4, 7), (2, 5, 8),
         (0, 4, 8), (2, 4, 6)]


def winner(board):
    for a, b, c in LINES:
        if board[a] != " " and board[a] == board[b] == board[c]:
            return board[a]
    return None


def free(board):
    return [i for i, cell in enumerate(board) if cell == " "]


def best_move(board, me):
    other = "O" if me == "X" else "X"
    for player in (me, other):
        for square in free(board):
            trial = board.copy()
            trial[square] = player
            if winner(trial) == player:
                return square
    for square in (4, 0, 2, 6, 8, 1, 3, 5, 7):
        if square in free(board):
            return square


def show(board):
    for row in (0, 3, 6):
        cells = [c if c != " " else str(row + i + 1) for i, c in enumerate(board[row:row + 3])]
        print(" | ".join(cells))


if __name__ == "__main__":
    board = [" "] * 9
    turn = "X"
    while free(board) and not winner(board):
        if turn == "X":
            show(board)
            choice = input("Your square (1-9): ")
            if not choice.isdigit() or int(choice) - 1 not in free(board):
                print("Pick a free square")
                continue
            board[int(choice) - 1] = "X"
        else:
            board[best_move(board, "O")] = "O"
        turn = "O" if turn == "X" else "X"
    show(board)
    print("Winner:", winner(board) or "nobody")`,
      hint: "Steps 3 and 4 are the same search with a different letter, so one loop over `(me, other)` does both. Use `board.copy()`, or your trial moves will stay on the real board.",
      checks: [
        ["Spots a winner", `r = run(main=False)
for b, want in (("XXX OO   ", "X"), ("OX OX O  ", "O"), ("X O XO  X", "X"), ("         ", None), ("XOXXOOOXX", None)):
    got = r.call("winner", list(b)).value
    assert got == want, f"For the board {b!r} winner gave {got!r}. It should be {want!r}."`],
        ["Lists the free squares", `got = run(main=False).call("free", list("X O  X   ")).value
assert list(got or []) == [1, 3, 4, 6, 7, 8], f"I got {got!r}."`],
        ["Takes a win", `got = run(main=False).call("best_move", list("OO XX    "), "O").value
assert got == 2, f"O can win at 2, but best_move gave {got!r}."`],
        ["Blocks a loss", `got = run(main=False).call("best_move", list("XX  O    "), "O").value
assert got == 2, f"X is about to win at 2, but best_move gave {got!r}."`],
        ["Leaves the board alone, and starts in the centre", `b = [" "] * 9
got = run(main=False).call("best_move", b, "X").value
assert b == [" "] * 9, "best_move changed the board. Try moves on a copy."
assert got == 4, f"On an empty board it should take the centre. It gave {got!r}."`]
      ] }
  ],
  extra: "Keep going: a clever player can still trap this opponent with two threats at once. Can you find how, and teach it to see that coming?"
},
{
  id: "exceptions", title: "Errors of your own", short: "Refuse bad data early and clearly", badge: "Gatekeeper",
  text: [
    "So far you have caught errors. Now you raise them. When a function gets something it cannot work with, `raise ValueError(\"age cannot be negative\")` stops it there and says why. The alternative is a wrong answer that surfaces much later, far from its cause.",
    "`try` has two more parts. `else` runs when nothing went wrong, and `finally` runs whatever happens, which is handy for cleaning up. Keep the `try` block short, so that you know which line you are guarding.",
    "You can name your own errors: `class TooHot(Exception): pass`. Then whoever calls your function can catch exactly that. `except ValueError as error:` gives you the error itself, and `str(error)` is its message."
  ],
  example: `class OutOfStock(Exception):
    pass


stock = {"tea": 2, "cake": 0}


def take(item):
    if item not in stock:
        raise KeyError(item)
    if stock[item] == 0:
        raise OutOfStock(f"no {item} left")
    stock[item] -= 1


for item in ["tea", "cake", "soup"]:
    try:
        take(item)
    except OutOfStock as error:
        print("Sorry,", error)
    except KeyError:
        print("We do not sell", item)
    else:
        print("Enjoy your", item)
    finally:
        print("- next customer -")`,
  note: "Three customers, three routes. Step through it to see which lines each of them skips.",
  exercises: [
    { id: "exceptions-1", title: "A strict function",
      task: "Write `set_age(text)` that returns the age as a number. For text that is not a whole number, let the `ValueError` from `int()` through. For an age under 0 or over 130, raise a `ValueError` with a message that contains the age.",
      starter: `def set_age(text):
    return int(text)


for text in ["42", "-5", "200"]:
    try:
        print(set_age(text))
    except ValueError as error:
        print("Refused:", error)
`,
      solution: `def set_age(text):
    age = int(text)
    if age < 0 or age > 130:
        raise ValueError(f"{age} is not a possible age")
    return age


for text in ["42", "-5", "200"]:
    try:
        print(set_age(text))
    except ValueError as error:
        print("Refused:", error)`,
      hint: "You do not need `try` inside the function. Convert, check, and `raise` if the check fails.",
      checks: [
        ["Accepts possible ages", `r = run()
for t, want in (("42", 42), ("0", 0), ("130", 130)):
    got = r.call("set_age", t).value
    assert got == want, f"set_age({t!r}) gave {got!r}."`],
        ["Refuses impossible ones, with the age in the message", `f = run().vars["set_age"]
for t in ("-1", "131"):
    try: f(t)
    except ValueError as e: assert t in str(e), f"The message for {t} should mention it. It says: {e}"
    else: raise AssertionError(f"set_age({t!r}) should raise a ValueError.")`],
        ["Does not hide other mistakes", `f = run().vars["set_age"]
try: f("ten")
except ValueError: pass
else: raise AssertionError("set_age('ten') should raise a ValueError.")`]
      ] },
    { id: "exceptions-2", title: "A safe with a limit",
      task: "Define your own error `NotEnoughMoney`. Then finish `Wallet`: `spend(amount)` takes money out, raises `NotEnoughMoney` when there is too little, and in that case leaves the balance as it was. For an amount of 0 or less, raise a `ValueError`.",
      starter: `# define NotEnoughMoney here


class Wallet:
    def __init__(self, balance):
        self.balance = balance

    def spend(self, amount):
        self.balance -= amount


wallet = Wallet(20)
wallet.spend(15)
print(wallet.balance)
wallet.spend(15)
print(wallet.balance)
`,
      solution: `class NotEnoughMoney(Exception):
    pass


class Wallet:
    def __init__(self, balance):
        self.balance = balance

    def spend(self, amount):
        if amount <= 0:
            raise ValueError("the amount must be more than 0")
        if amount > self.balance:
            raise NotEnoughMoney(f"you have {self.balance}, not {amount}")
        self.balance -= amount


wallet = Wallet(20)
wallet.spend(15)
print(wallet.balance)
try:
    wallet.spend(15)
except NotEnoughMoney as error:
    print("Sorry:", error)
print(wallet.balance)`,
      hint: "Check first, change the balance last. Once your class raises the error, the last lines of the program need a `try` around the second `spend`, or the program stops there.",
      checks: [
        ["Your program runs to the end", `assert run().printed.strip().endswith("5"), "The last thing printed should be the balance, 5."`],
        ["Raises NotEnoughMoney and keeps the balance", `v = run().vars
assert "NotEnoughMoney" in v and issubclass(v["NotEnoughMoney"], Exception), "NotEnoughMoney should be a class based on Exception."
w = v["Wallet"](10)
try: w.spend(11)
except v["NotEnoughMoney"]: pass
except Exception as e: raise AssertionError(f"I expected NotEnoughMoney and got {type(e).__name__}.")
else: raise AssertionError("Spending 11 out of 10 should raise NotEnoughMoney.")
assert w.balance == 10, f"After a refused payment the balance went from 10 to {w.balance}."
w.spend(10)
assert w.balance == 0, "Spending exactly what is there should work."`],
        ["Refuses 0 and less", `w = run().vars["Wallet"](10)
for a in (0, -5):
    try: w.spend(a)
    except ValueError: pass
    else: raise AssertionError(f"spend({a}) should raise a ValueError.")`]
      ] }
  ],
  quiz: [
    { q: "What does this print?", code: `try:
    n = int("5")
except ValueError:
    print("bad")
else:
    print("good")
finally:
    print("done")`, a: ["good, then done", "bad, then done", "Only good"], c: 0, why: "Nothing failed, so `else` runs. `finally` always does." },
    { q: "Why raise an error for a negative age, and not just return `None`?", a: ["It is faster", "The problem shows up where it starts", "Python requires it"], c: 1, why: "A `None` travels on and fails somewhere else, where the cause is hard to see." },
    { q: "What is wrong with `except:` on its own?", a: ["It is a syntax error", "It hides mistakes you did not expect", "It only catches ValueError"], c: 1, why: "Even a misspelt variable name would be swallowed. Name the error you expect." }
  ]
},
{
  id: "formats", title: "JSON and CSV", short: "Files that other programs can read", badge: "Translator",
  text: [
    "Your own text format works until another program has to read it. Two formats are understood everywhere. CSV is a table: one row per line, commas in between. JSON holds nested data, and looks much like Python's lists and dictionaries.",
    "For JSON files, `json.dump(data, file, indent=2)` saves and `json.load(file)` reads. Numbers, strings, lists and dictionaries survive the trip. Dates do not, so store them as text such as `2026-01-31`. Dictionary keys always come back as strings.",
    "For CSV, `csv.DictReader(file)` gives each row as a dictionary, and `csv.DictWriter` writes them. Everything in a CSV is text, so convert numbers yourself. Open CSV files for writing with `newline=\"\"`, or Windows will add empty lines."
  ],
  example: `import csv
import json

books = [
    {"title": "Emma", "pages": 474, "tags": ["classic", "romance"]},
    {"title": "Dune", "pages": 612, "tags": ["desert"]},
]

with open("books.json", "w") as file:
    json.dump(books, file, indent=2)

with open("books.json") as file:
    loaded = json.load(file)
print(loaded[1]["tags"][0])

with open("books.csv", "w", newline="") as file:
    writer = csv.DictWriter(file, fieldnames=["title", "pages"], extrasaction="ignore")
    writer.writeheader()
    writer.writerows(books)

print(open("books.csv").read())`,
  note: "The tags do not fit in a flat table, so the CSV leaves them out. That is the trade between the two formats.",
  exercises: [
    { id: "formats-1", title: "From CSV to JSON",
      files: { "people.csv": "name,age,city\nAda,36,London\nSam,9,Leeds\nNoor,21,Hull\n" },
      task: "Read `people.csv` and save the same people in `people.json` as a list of dictionaries. Store each age as a number, not as text.",
      starter: `import csv
import json

with open("people.csv") as file:
    people = list(csv.DictReader(file))

print(people)
`,
      solution: `import csv
import json

with open("people.csv") as file:
    people = list(csv.DictReader(file))

for person in people:
    person["age"] = int(person["age"])

with open("people.json", "w") as file:
    json.dump(people, file, indent=2)`,
      hint: "Loop over `people` and replace each `person[\"age\"]` with its `int`. Then open the new file with `\"w\"` and use `json.dump`.",
      checks: [
        ["Creates a valid people.json", `import json
run()
try: json.loads(read("people.json"))
except json.JSONDecodeError: raise AssertionError("people.json exists, but it is not valid JSON.")`],
        ["Holds everyone, with ages as numbers", `import json
run(); got = json.loads(read("people.json"))
assert len(got) == 3, f"I expected 3 people and found {len(got)}."
assert got[0] == {"name": "Ada", "age": 36, "city": "London"}, f"The first person is {got[0]}."`],
        ["Works with another file", `import json
run(files={"people.csv": "name,age,city\\nKim,50,Rome\\n"}); got = json.loads(read("people.json"))
assert got == [{"name": "Kim", "age": 50, "city": "Rome"}], f"With only Kim in the file, I got {got}."`]
      ] },
    { id: "formats-2", title: "Remember my settings",
      task: "Write `load_settings(filename)` and `save_settings(filename, settings)`. Loading starts from `DEFAULTS` and puts the saved values on top, so a setting that is missing from the file still gets a value. If there is no file, or it is not valid JSON, you get the defaults.",
      starter: `import json

DEFAULTS = {"sound": True, "volume": 5, "name": "player"}


def save_settings(filename, settings):
    pass


def load_settings(filename):
    pass


save_settings("game.json", {"volume": 9})
print(load_settings("game.json"))
`,
      solution: `import json

DEFAULTS = {"sound": True, "volume": 5, "name": "player"}


def save_settings(filename, settings):
    with open(filename, "w") as file:
        json.dump(settings, file, indent=2)


def load_settings(filename):
    settings = DEFAULTS.copy()
    try:
        with open(filename) as file:
            settings.update(json.load(file))
    except (FileNotFoundError, json.JSONDecodeError):
        pass
    return settings


save_settings("game.json", {"volume": 9})
print(load_settings("game.json"))`,
      hint: "Start with `DEFAULTS.copy()`, then `update()` it with what you load. One `except` can catch two errors: `except (FileNotFoundError, json.JSONDecodeError):`.",
      checks: [
        ["Saved values come back, on top of the defaults", `r = run(); r.call("save_settings", "a.json", {"volume": 1, "name": "Ada"})
got = r.call("load_settings", "a.json").value
assert got == {"sound": True, "volume": 1, "name": "Ada"}, f"I got {got!r}."`],
        ["No file gives the defaults", `got = run().call("load_settings", "none.json").value
assert got == {"sound": True, "volume": 5, "name": "player"}, f"I got {got!r}."`],
        ["A broken file gives the defaults", `r = run(files={"bad.json": "{oops"}); got = r.call("load_settings", "bad.json").value
assert got == {"sound": True, "volume": 5, "name": "player"}, f"I got {got!r}."`],
        ["DEFAULTS never changes", `r = run(files={"x.json": '{"volume": 0}'}); r.call("load_settings", "x.json")
assert r.vars["DEFAULTS"]["volume"] == 5, "Loading changed DEFAULTS itself. Work on a copy."`]
      ] }
  ],
  quiz: [
    { q: "Which format suits a customer with several addresses, each with a street and a city?", a: ["CSV", "JSON", "Neither"], c: 1, why: "JSON can nest a list of addresses. A CSV row is flat." },
    { q: "You read a CSV and compute `row[\"price\"] * 2` for a price of 4. What do you get?", a: ["8", "44", "An error"], c: 1, why: "Everything from a CSV is text, so the string is repeated." },
    { q: "What is the difference between `json.dump` and `json.dumps`?", a: ["None", "dump writes to a file, dumps gives a string", "dumps is newer"], c: 1, why: "The s stands for string." }
  ]
},
{
  id: "expenses", project: true, title: "Expense tracker", short: "Project: see where the money goes", badge: "Treasurer",
  text: [
    "This one you may really use. It keeps your spending in a JSON file and can tell you what each category costs you.",
    "It is also your first project with a class at its centre. The class looks after the data. The menu below it only talks to the user, so you could later put a web page in front of the same class."
  ],
  steps: [
    "`add(amount, category, day)` stores an expense as a dictionary with those three keys. For an amount of 0 or less, raise a `ValueError`.",
    "`total(category=None)` returns the sum of everything, or of one category if you name it.",
    "`by_category()` returns a dictionary from category to total, the most expensive first.",
    "`by_month()` returns totals per month, with keys such as `2026-01`. The day is text such as `2026-01-31`.",
    "`save(filename)` writes the expenses to a file, and `load(filename)` reads them back. No file means no expenses."
  ],
  exercises: [
    { id: "expenses-1", title: "Build the tracker", points: 60,
      task: "Finish the class. The menu at the bottom works as soon as the class does.",
      starter: `import json
from datetime import date


class Tracker:
    def __init__(self):
        self.expenses = []

    def add(self, amount, category, day):
        pass

    def total(self, category=None):
        pass

    def by_category(self):
        pass

    def by_month(self):
        pass

    def save(self, filename):
        pass

    def load(self, filename):
        pass


if __name__ == "__main__":
    tracker = Tracker()
    tracker.load("expenses.json")
    while True:
        command = input("add, report or quit? ")
        if command == "add":
            try:
                amount = float(input("Amount: "))
                tracker.add(amount, input("Category: "), str(date.today()))
            except ValueError as error:
                print("Not saved:", error)
            tracker.save("expenses.json")
        elif command == "report":
            for category, amount in tracker.by_category().items():
                print(f"{category:<12}{amount:>8.2f}")
            print(f"{'total':<12}{tracker.total():>8.2f}")
        elif command == "quit":
            break
`,
      solution: `import json
from datetime import date


class Tracker:
    def __init__(self):
        self.expenses = []

    def add(self, amount, category, day):
        if amount <= 0:
            raise ValueError("the amount must be more than 0")
        self.expenses.append({"amount": amount, "category": category, "day": day})

    def total(self, category=None):
        return sum(e["amount"] for e in self.expenses
                   if category is None or e["category"] == category)

    def by_category(self):
        totals = {}
        for e in self.expenses:
            totals[e["category"]] = totals.get(e["category"], 0) + e["amount"]
        return dict(sorted(totals.items(), key=lambda pair: pair[1], reverse=True))

    def by_month(self):
        totals = {}
        for e in self.expenses:
            month = e["day"][:7]
            totals[month] = totals.get(month, 0) + e["amount"]
        return totals

    def save(self, filename):
        with open(filename, "w") as file:
            json.dump(self.expenses, file, indent=2)

    def load(self, filename):
        try:
            with open(filename) as file:
                self.expenses = json.load(file)
        except FileNotFoundError:
            self.expenses = []


if __name__ == "__main__":
    tracker = Tracker()
    tracker.load("expenses.json")
    while True:
        command = input("add, report or quit? ")
        if command == "add":
            try:
                amount = float(input("Amount: "))
                tracker.add(amount, input("Category: "), str(date.today()))
            except ValueError as error:
                print("Not saved:", error)
            tracker.save("expenses.json")
        elif command == "report":
            for category, amount in tracker.by_category().items():
                print(f"{category:<12}{amount:>8.2f}")
            print(f"{'total':<12}{tracker.total():>8.2f}")
        elif command == "quit":
            break`,
      hint: "The month is the first seven characters of the day: `day[:7]`. To sort a dictionary by value, sort its `items()` with a `key`, then turn the result back into one with `dict()`.",
      checks: [
        ["Adds and totals", `t = run(main=False).call("Tracker").value
t.add(10, "food", "2026-01-02"); t.add(5, "bus", "2026-01-03"); t.add(2.5, "food", "2026-02-01")
assert t.expenses and t.expenses[0] == {"amount": 10, "category": "food", "day": "2026-01-02"}, f"The first expense is stored as {t.expenses[:1]}."
assert t.total() == 17.5, f"total() gave {t.total()!r}. It should be 17.5."
assert t.total("food") == 12.5, f"total('food') gave {t.total('food')!r}. It should be 12.5."`],
        ["Refuses 0 and less", `t = run(main=False).call("Tracker").value
for a in (0, -3):
    try: t.add(a, "x", "2026-01-01")
    except ValueError: pass
    else: raise AssertionError(f"add({a}, ...) should raise a ValueError.")
assert t.expenses == [], "A refused expense was stored all the same."`],
        ["Groups by category, most expensive first", `t = run(main=False).call("Tracker").value
t.add(1, "bus", "2026-01-01"); t.add(9, "food", "2026-01-01"); t.add(2, "bus", "2026-01-01")
got = t.by_category()
assert got == {"food": 9, "bus": 3}, f"I got {got!r}."
assert list(got) == ["food", "bus"], "The most expensive category should come first."`],
        ["Groups by month", `t = run(main=False).call("Tracker").value
t.add(1, "a", "2026-01-31"); t.add(2, "a", "2026-02-01"); t.add(4, "b", "2026-01-05")
assert t.by_month() == {"2026-01": 5, "2026-02": 2}, f"I got {t.by_month()!r}."`],
        ["Saves and loads", `r = run(main=False); r.call("Tracker")
c = r.vars["Tracker"]
exec("""
import os
old = os.getcwd(); os.chdir(folder)
try:
    a = c(); a.add(3, 'x', '2026-01-01'); a.save('e.json')
    b = c(); b.load('e.json')
    n = c(); n.load('none.json')
finally: os.chdir(old)
""", (space := {"c": c, "folder": folder}))
assert space["b"].expenses == space["a"].expenses, f"After saving and loading, I got {space['b'].expenses!r}."
assert space["n"].expenses == [], "Loading a file that is not there should give no expenses."`]
      ] }
  ],
  extra: "Keep going: move this to your own computer and use it for a month. Then add a budget per category, with a warning when you pass it."
},
{
  id: "debugging", title: "Debugging", short: "Find the bug, do not guess at it", badge: "Detective",
  text: [
    "There are three kinds of trouble. A syntax error stops the program before it starts. An exception stops it halfway, and tells you where. A logic error does neither: the program runs happily and gives the wrong answer. Those are the hard ones.",
    "Work like a scientist. First, make it fail on purpose with the smallest input that shows the bug. Then say what each variable should be, and compare that with what it is. The first place where they differ is the bug. `print(f\"{total=}\")` prints a variable with its name, which is perfect for this. So is Step through.",
    "Read a traceback from the bottom. The last line says what went wrong. The lines above say where, with the newest call last. On your own computer, writing `breakpoint()` in a line pauses the program there, and every good editor has a debugger that does the same with a click."
  ],
  example: `def average_above(numbers, limit):
    total = 0
    count = 0
    for n in numbers:
        if n > limit:
            total += n
        count += 1
    return total / count


# above 10 there are 20 and 40, so this should be 30
result = average_above([5, 20, 40], 10)
print(f"{result=}")`,
  note: "It prints 20. Step through it and watch `count` when `n` is 5. Then fix it by moving one line.",
  exercises: [
    { id: "debugging-1", title: "Three bugs",
      task: "This shop total is wrong in three ways. It should add up price times quantity, take 10% off when the sum is 100 or more, and add 5 for delivery unless the discounted sum is 50 or more. Find the bugs one at a time.",
      starter: `def checkout(items):
    total = 0
    for price, quantity in items:
        total = price * quantity
    if total > 100:
        total = total - 10
    if total < 50:
        total = total + 5
    return total


print(checkout([(10, 2), (5, 1)]))    # should be 30
print(checkout([(50, 2)]))            # should be 90.0
print(checkout([(100, 2)]))           # should be 180.0
`,
      solution: `def checkout(items):
    total = 0
    for price, quantity in items:
        total += price * quantity
    if total >= 100:
        total = total * 0.9
    if total < 50:
        total = total + 5
    return total


print(checkout([(10, 2), (5, 1)]))    # should be 30
print(checkout([(50, 2)]))            # should be 90.0
print(checkout([(100, 2)]))           # should be 180.0`,
      hint: "Take the first example. After the loop, what should `total` be, and what is it? Next, check what happens at exactly 100. Last, is 10% the same as 10?",
      checks: [
        ["Adds up every item", `got = run().call("checkout", [(10, 2), (5, 1)]).value
assert got == 30, f"20 and 5, plus 5 for delivery, is 30. I got {got!r}."`],
        ["A discount at exactly 100", `got = run().call("checkout", [(50, 2)]).value
assert got == 90, f"100 with 10% off is 90. I got {got!r}."`],
        ["The discount is a percentage", `got = run().call("checkout", [(100, 2)]).value
assert got == 180, f"200 with 10% off is 180. I got {got!r}."`],
        ["Delivery is free from 50", `r = run()
assert r.call("checkout", [(50, 1)]).value == 50, "At exactly 50, delivery is free."
assert r.call("checkout", [(49, 1)]).value == 54, "At 49, delivery adds 5."`]
      ] },
    { id: "debugging-2", title: "The list that remembers",
      task: "Two shoppers, two baskets. Yet the second one starts with the first one's shopping. It is one of Python's most famous traps. Run it, find out why, and fix the function.",
      starter: `def add_item(item, basket=[]):
    basket.append(item)
    return basket


ada = add_item("milk")
sam = add_item("bread")

print("Ada:", ada)    # should be ['milk']
print("Sam:", sam)    # should be ['bread']
`,
      solution: `def add_item(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket


ada = add_item("milk")
sam = add_item("bread")

print("Ada:", ada)    # should be ['milk']
print("Sam:", sam)    # should be ['bread']`,
      hint: "The default value is made once, when Python reads the `def`, and every call shares it. Use `None` as the default, and make a new list inside the function.",
      checks: [
        ["Each call starts with a new basket", `r = run()
a, b = r.call("add_item", "x").value, r.call("add_item", "y").value
assert a == ["x"] and b == ["y"], f"Two separate calls gave {a} and {b}."`],
        ["You can still pass a basket in", `mine = ["a"]
got = run().call("add_item", "b", mine).value
assert got == ["a", "b"], f"Adding b to my basket with a gave {got!r}."
assert mine == ["a", "b"], "The basket I passed in should be the one that changes."`]
      ] }
  ],
  quiz: [
    { q: "The program runs without errors and prints a wrong total. What kind of bug is it?", a: ["A syntax error", "An exception", "A logic error"], c: 2, why: "Python did exactly what you wrote. What you wrote was not what you meant." },
    { q: "Where in a traceback do you look first?", a: ["The top line", "The last line", "The longest line"], c: 1, why: "It names the error. Then work upwards to find where it came from." },
    { q: "What does `print(f\"{x=}\")` show when x is 3?", a: ["3", "x=3", "An error"], c: 1, why: "The equals sign adds the name, which saves typing while you hunt." }
  ]
},
{
  id: "testing", title: "Testing with unittest", short: "Let the computer check your code", badge: "Quality inspector",
  text: [
    "You already know `assert`. When a project grows, you want many tests, and a list of which ones failed. `unittest` comes with Python. You write a class based on `unittest.TestCase`, and every method whose name starts with `test_` is one test.",
    "Inside, `self.assertEqual(a, b)` compares, `self.assertTrue(x)` checks, and `with self.assertRaises(ValueError):` makes sure that bad input is refused. `unittest.main()` finds the tests and runs them all.",
    "What should you test? One normal case, then the edges: empty, zero, one, exactly on the limit. When you find a bug, write a test that fails because of it, and only then fix it. That bug will never come back unnoticed."
  ],
  example: `import unittest


def initials(name):
    return "".join(word[0].upper() for word in name.split())


class TestInitials(unittest.TestCase):
    def test_two_names(self):
        self.assertEqual(initials("ada lovelace"), "AL")

    def test_extra_spaces(self):
        self.assertEqual(initials("  grace   hopper "), "GH")

    def test_empty(self):
        self.assertEqual(initials(""), "")


unittest.main()`,
  note: "Three dots mean three passed tests. Break `initials` on purpose, by removing `.upper()`, and read what a failure looks like.",
  exercises: [
    { id: "testing-1", title: "Test the ticket machine",
      files: { "tickets.py": `def price(age):
    """Under 5 is free, 5 to 17 costs 6, everyone else pays 10. A negative age is refused."""
    if age < 0:
        raise ValueError("age cannot be negative")
    if age < 5:
        return 0
    if age < 18:
        return 6
    return 10
` },
      task: "The function `price` in `tickets.py` is correct today. Write tests that would notice if someone broke it. To check them, I will run your tests against several broken versions, and each time at least one test has to fail.",
      starter: `import unittest

from tickets import price


class TestPrice(unittest.TestCase):
    def test_adult(self):
        self.assertEqual(price(30), 10)

    # add more tests: think of the edges


unittest.main()
`,
      solution: `import unittest

from tickets import price


class TestPrice(unittest.TestCase):
    def test_adult(self):
        self.assertEqual(price(30), 10)
        self.assertEqual(price(18), 10)

    def test_child(self):
        self.assertEqual(price(5), 6)
        self.assertEqual(price(17), 6)

    def test_small_child(self):
        self.assertEqual(price(0), 0)
        self.assertEqual(price(4), 0)

    def test_negative(self):
        with self.assertRaises(ValueError):
            price(-1)


unittest.main()`,
      hint: "Test both sides of every limit: 4 and 5, 17 and 18. And 0, since 0 is not negative. For the negative age, use `with self.assertRaises(ValueError):`.",
      checks: [
        ["Your tests pass on the correct version", `out = run().printed
assert "Ran 0 tests" not in out and "Ran " in out, "No tests ran. Do their names start with test_, and is unittest.main() at the end?"
assert "FAILED" not in out, "One of your tests fails, although the function is correct."`],
        ["They notice a wrong limit for small children", `good = read("tickets.py")
for bad in ("age < 6", "age < 4", "age <= 5"):
    assert "FAILED" in run(files={"tickets.py": good.replace("age < 5", bad)}).printed, f"I changed age < 5 into {bad}, and your tests all passed."`],
        ["They notice a wrong limit for adults", `good = read("tickets.py")
for bad in ("age < 17", "age < 19", "age <= 18"):
    assert "FAILED" in run(files={"tickets.py": good.replace("age < 18", bad)}).printed, f"I changed age < 18 into {bad}, and your tests all passed."`],
        ["They notice a missing or overeager refusal", `good = read("tickets.py")
assert "FAILED" in run(files={"tickets.py": good.replace("age < 0", "False")}).printed, "I removed the check for negative ages, and your tests all passed."
assert "FAILED" in run(files={"tickets.py": good.replace("age < 0", "age <= 0")}).printed, "I made it refuse age 0 as well, and your tests all passed."`]
      ] }
  ],
  quiz: [
    { q: "Which method would `unittest` run?", a: ["def check_total(self)", "def test_total(self)", "def total_test(self)"], c: 1, why: "The name has to start with `test`." },
    { q: "A limit is written as `age < 18`. Which two ages test it best?", a: ["10 and 30", "17 and 18", "18 and 19"], c: 1, why: "They sit on either side of the limit, where mistakes hide." },
    { q: "You found a bug. What do you do first?", a: ["Fix it quickly", "Write a test that fails because of it", "Rewrite the function"], c: 1, why: "Then you know when it is fixed, and that it stays fixed." }
  ]
},
{
  id: "apis", title: "Working with APIs", short: "Ask other computers for data", badge: "Diplomat",
  text: [
    "An API is a way for programs to talk to each other. Over the web, you send a request to an address and get back a status code and some text, usually JSON. Weather, maps, exchange rates, train times: most of it is one request away.",
    "On your own computer you would use the `requests` package: `pip install requests`. Code in this page cannot reach the internet, so a small module named `practice_web` stands in for it. It has the same `get`, `status_code` and `json()`, so what you write here carries over.",
    "The internet is not reliable, so check. Status 200 means fine, 404 means not found, 429 means you ask too often, and 500 means that their side broke. `raise_for_status()` turns a bad status into an error. Many APIs want a key. Never write a key into code that you share."
  ],
  files: { "practice_web.py": PRACTICE_WEB },
  example: `import practice_web as requests     # on your computer: import requests

URL = "https://weather.example/today"

answer = requests.get(URL, params={"city": "Paris"})
print(answer.status_code)
print(answer.text)

data = answer.json()
print(data["now"]["temp"], "degrees and", data["now"]["sky"])

missing = requests.get(URL, params={"city": "Atlantis"})
print(missing.status_code, missing.json())`,
  note: "Look at the text first, then at how the code digs into it. Try Cairo or Oslo. For any new API, print the raw answer before you write anything else.",
  exercises: [
    { id: "apis-1", title: "One line of weather",
      files: { "practice_web.py": PRACTICE_WEB },
      task: "Write `report(city)`. It returns text such as `Paris: 14 degrees, rain`. For a city that the service does not know, return `No weather for Atlantis`.",
      starter: `import practice_web as requests

URL = "https://weather.example/today"


def report(city):
    answer = requests.get(URL, params={"city": city})
    return answer.text


print(report("Paris"))
print(report("Atlantis"))
`,
      solution: `import practice_web as requests

URL = "https://weather.example/today"


def report(city):
    answer = requests.get(URL, params={"city": city})
    if answer.status_code != 200:
        return f"No weather for {city}"
    data = answer.json()
    return f"{data['city']}: {data['now']['temp']} degrees, {data['now']['sky']}"


print(report("Paris"))
print(report("Atlantis"))`,
      hint: "Check `answer.status_code` before you touch the data. The temperature is two layers deep: `data[\"now\"][\"temp\"]`.",
      checks: [
        ["Reports the weather", `r = run()
for c, want in (("Paris", "Paris: 14 degrees, rain"), ("Oslo", "Oslo: -4 degrees, snow")):
    got = r.call("report", c).value
    assert got == want, f"report({c!r}) gave {got!r}. It should be {want!r}."`],
        ["Handles an unknown city", `got = run().call("report", "Atlantis").value
assert got == "No weather for Atlantis", f"I got {got!r}."`]
      ] },
    { id: "apis-2", title: "When the line is dead",
      files: { "practice_web.py": PRACTICE_WEB },
      task: "Write `fetch(url, params)`. It returns the data from the answer. When the server cannot be reached (`requests.ConnectionError`), or the status is bad (`requests.HTTPError`, from `raise_for_status()`), it returns `None`.",
      starter: `import practice_web as requests


def fetch(url, params):
    return requests.get(url, params=params).json()


print(fetch("https://weather.example/today", {"city": "Cairo"}))
print(fetch("https://nowhere.example", {}))
`,
      solution: `import practice_web as requests


def fetch(url, params):
    try:
        answer = requests.get(url, params=params)
        answer.raise_for_status()
        return answer.json()
    except (requests.ConnectionError, requests.HTTPError):
        return None


print(fetch("https://weather.example/today", {"city": "Cairo"}))
print(fetch("https://nowhere.example", {}))`,
      hint: "Put three lines in the `try`: get, `raise_for_status()`, and return the JSON. One `except` with both errors in brackets handles the rest.",
      checks: [
        ["Returns the data when all is well", `got = run().call("fetch", "https://weather.example/today", {"city": "Cairo"}).value
assert isinstance(got, dict) and got.get("city") == "Cairo", f"I got {got!r}."`],
        ["Returns None when the server is unreachable", `got = run().call("fetch", "https://nowhere.example", {}).value
assert got is None, f"I got {got!r}."`],
        ["Returns None for a bad status", `got = run().call("fetch", "https://weather.example/today", {"city": "Atlantis"}).value
assert got is None, f"Atlantis gives a 404, and fetch returned {got!r}."`]
      ] }
  ],
  quiz: [
    { q: "What does status 404 mean?", a: ["All is well", "Not found", "The server crashed"], c: 1, why: "The server answered, but it has nothing at that address." },
    { q: "Where should an API key go?", a: ["In the code, so it is easy to find", "Outside the code, such as in an environment variable", "In the README"], c: 1, why: "Code gets shared. A key in a public repository is found by bots within minutes." },
    { q: "What does `answer.json()` give you?", a: ["A file", "Python lists and dictionaries", "Always a string"], c: 1, why: "It reads the JSON text and builds the Python data from it." }
  ]
},
{
  id: "automation", title: "Scripts and automation", short: "Hand the boring work to Python", badge: "Robot maker",
  text: [
    "A script is a small program that does a chore: rename 300 photos, tidy the downloads folder, merge ten reports. This is where Python pays you back quickest.",
    "`pathlib` treats files as objects. `Path(\"photos\") / \"cat.jpg\"` joins names, `.exists()` checks, and `.glob(\"*.txt\")` finds. A path knows its `.name` (`cat.jpg`), `.stem` (`cat`) and `.suffix` (`.jpg`). `.read_text()` and `.write_text()` save you an `open`. `.mkdir(exist_ok=True)` makes a folder, and `.rename(target)` moves a file.",
    "Scripts can do damage just as fast. First print what you are going to do, look at it, and only then do it for real. This is called a dry run. Never overwrite a file without checking that it is not there already."
  ],
  files: { "notes.txt": "buy milk\n", "cat.jpg": "(picture)", "todo.txt": "sleep\n", "dog.jpg": "(picture)" },
  example: `from pathlib import Path

here = Path(".")

for path in sorted(here.iterdir()):
    print(path.name, "|", path.stem, "|", path.suffix)

texts = here / "texts"
texts.mkdir(exist_ok=True)

for path in sorted(here.glob("*.txt")):
    target = texts / path.name
    print("moving", path, "to", target)
    path.rename(target)

print(sorted(p.name for p in texts.iterdir()))
print((texts / "notes.txt").read_text())`,
  note: "The folder starts with two text files and two pictures. To turn this into a dry run, put a `#` before `path.rename(target)`.",
  exercises: [
    { id: "automation-1", title: "Number the photos",
      files: { "IMG_22.jpg": "b", "IMG_07.jpg": "a", "IMG_31.jpg": "c", "notes.txt": "keep me" },
      task: "Rename every `.jpg` in the folder to `holiday-1.jpg`, `holiday-2.jpg` and so on, in the order of their old names. Leave other files alone.",
      starter: `from pathlib import Path

for number, path in enumerate(sorted(Path(".").glob("*.jpg")), 1):
    print(number, path.name)
`,
      solution: `from pathlib import Path

for number, path in enumerate(sorted(Path(".").glob("*.jpg")), 1):
    path.rename(f"holiday-{number}.jpg")`,
      hint: "The starter is already a dry run, in the right order. Replace the `print` with a `rename` to an f-string.",
      checks: [
        ["The photos have new names, in order", `run()
for name, text in (("holiday-1.jpg", "a"), ("holiday-2.jpg", "b"), ("holiday-3.jpg", "c")):
    assert read(name) == text, f"{name} is the wrong photo. Sort by the old name first."`],
        ["The old names are gone, and notes.txt is still there", `import os
run(); names = set(os.listdir(folder))
assert not any(n.startswith("IMG") for n in names), "Some files still have their old names."
assert read("notes.txt") == "keep me", "notes.txt should not change."`]
      ] },
    { id: "automation-2", title: "Clean up the log",
      files: { "server.log": "09:00 INFO started\n09:05 ERROR disk full\n09:06 INFO retry\n09:07 ERROR disk full\n09:30 WARNING slow\n10:00 ERROR no network\n" },
      task: "Logs are long, and you only care about the errors. Read `server.log` and write every line that contains `ERROR` to `errors.log`. Then print how many there were, as in `3 errors`.",
      starter: `from pathlib import Path

lines = Path("server.log").read_text().splitlines()
print(len(lines), "lines")
`,
      solution: String.raw`from pathlib import Path

lines = Path("server.log").read_text().splitlines()
errors = [line for line in lines if "ERROR" in line]
Path("errors.log").write_text("\n".join(errors) + "\n")
print(len(errors), "errors")`,
      hint: "A comprehension with `if \"ERROR\" in line` picks them out. `\"\\n\".join(errors)` puts them back together.",
      checks: [
        ["errors.log holds the right lines", `run()
got = read("errors.log").split("\\n")
assert [l for l in got if l] == ["09:05 ERROR disk full", "09:07 ERROR disk full", "10:00 ERROR no network"], f"errors.log holds {got}."`],
        ["Prints the number", `out = run().printed
assert "3 errors" in out, f"I expected 3 errors. You printed: {out.strip()!r}"`],
        ["Works for another log", `out = run(files={"server.log": "1 ERROR a\\n2 INFO b\\n"}).printed
assert "1 errors" in out or "1 error" in out, "With one error in the log, I did not see a count of 1."`]
      ] }
  ],
  quiz: [
    { q: "What is `Path(\"photos/cat.jpg\").stem`?", a: ["photos", "cat", ".jpg"], c: 1, why: "`.stem` is the name without its ending, and `.suffix` is the ending." },
    { q: "What is a dry run?", a: ["Running without input", "Printing what would happen, without doing it", "Running twice"], c: 1, why: "It costs a minute, and has saved many a folder." },
    { q: "Which finds every CSV file in a folder?", a: ["Path(\".\").glob(\"*.csv\")", "Path(\"*.csv\")", "open(\"*.csv\")"], c: 0, why: "The star stands for any name." }
  ]
},
{
  id: "organizer", project: true, title: "File organiser", short: "Project: tidy a messy folder", badge: "Tidy desk",
  text: [
    "Every downloads folder becomes a mess. Yours sorts files into folders by type, plans before it acts, and never overwrites anything.",
    "Splitting it into a `plan` and a `carry_out` is the trick. The plan is just data. You can print it, test it, or throw it away, and nothing has been touched yet."
  ],
  steps: [
    "`folder_for(name)` returns the folder for a file name, using `KINDS`. Endings in capitals count too. Anything unknown goes to `other`.",
    "`plan(directory)` returns a list of pairs, `(name, folder)`, for every file in the directory, sorted by name. Skip folders.",
    "`carry_out(directory, moves)` makes the folders and moves the files.",
    "If the target exists, add a number to the name: `cat.jpg` becomes `cat-1.jpg`, then `cat-2.jpg`."
  ],
  exercises: [
    { id: "organizer-1", title: "Build the organiser", points: 60,
      files: { "holiday.JPG": "photo", "cv.pdf": "me", "song.mp3": "la", "cat.png": "meow", "budget.xlsx": "numbers", "strange.xyz": "?" },
      task: "Finish the three functions. The folder already holds a small mess for you to tidy.",
      starter: `from pathlib import Path

KINDS = {
    "pictures": [".jpg", ".png", ".gif"],
    "documents": [".pdf", ".txt", ".docx", ".xlsx"],
    "music": [".mp3", ".wav"],
}


def folder_for(name):
    pass


def plan(directory):
    pass


def carry_out(directory, moves):
    pass


if __name__ == "__main__":
    moves = plan(".")
    for name, folder in moves:
        print(f"{name} -> {folder}/")
    if input("Go ahead? (yes/no) ") == "yes":
        carry_out(".", moves)
        for path in sorted(Path(".").rglob("*.*")):
            print(path)
`,
      solution: `from pathlib import Path

KINDS = {
    "pictures": [".jpg", ".png", ".gif"],
    "documents": [".pdf", ".txt", ".docx", ".xlsx"],
    "music": [".mp3", ".wav"],
}


def folder_for(name):
    suffix = Path(name).suffix.lower()
    for folder, suffixes in KINDS.items():
        if suffix in suffixes:
            return folder
    return "other"


def plan(directory):
    return [(path.name, folder_for(path.name))
            for path in sorted(Path(directory).iterdir()) if path.is_file()]


def carry_out(directory, moves):
    base = Path(directory)
    for name, folder in moves:
        source = base / name
        (base / folder).mkdir(exist_ok=True)
        target = base / folder / name
        number = 1
        while target.exists():
            target = base / folder / f"{source.stem}-{number}{source.suffix}"
            number += 1
        source.rename(target)


if __name__ == "__main__":
    moves = plan(".")
    for name, folder in moves:
        print(f"{name} -> {folder}/")
    if input("Go ahead? (yes/no) ") == "yes":
        carry_out(".", moves)
        for path in sorted(Path(".").rglob("*.*")):
            print(path)`,
      hint: "`Path(name).suffix.lower()` gives the ending. For step 4, use `while target.exists():` and build a new target from `source.stem`, a number and `source.suffix`.",
      checks: [
        ["Picks the right folder", `r = run(main=False)
for n, want in (("a.jpg", "pictures"), ("B.PNG", "pictures"), ("c.pdf", "documents"), ("d.wav", "music"), ("e.zip", "other"), ("noending", "other")):
    got = r.call("folder_for", n).value
    assert got == want, f"{n} should go to {want}. I got {got!r}."`],
        ["Plans without touching anything", `import os
before = sorted(os.listdir(folder)); got = run(main=False).call("plan", ".").value
assert isinstance(got, list), f"plan should return a list. It gave {got!r}."
assert ("cv.pdf", "documents") in [tuple(x) for x in got] and len(got) == 6, f"I expected 6 pairs, one of them ('cv.pdf', 'documents'). I got {got}."
assert sorted(os.listdir(folder)) == before, "plan moved something. It should only look."`],
        ["Skips folders", `import os
os.mkdir(os.path.join(folder, "old.pdf")); got = run(main=False).call("plan", ".").value
assert "old.pdf" not in [x[0] for x in got], "There was a folder named old.pdf, and the plan wants to move it. Check is_file()."`],
        ["Moves the files", `import os
r = run(main=False); r.call("carry_out", ".", [("cv.pdf", "documents"), ("cat.png", "pictures")])
assert read("documents/cv.pdf") == "me" and read("pictures/cat.png") == "meow"
assert not os.path.exists(os.path.join(folder, "cv.pdf")), "cv.pdf is still in its old place as well."`],
        ["Never overwrites", `import os
os.mkdir(os.path.join(folder, "pictures"))
r = run(main=False, files={"pictures/cat.png": "older", "pictures/cat-1.png": "old"}); r.call("carry_out", ".", [("cat.png", "pictures")])
assert read("pictures/cat.png") == "older" and read("pictures/cat-1.png") == "old", "A file that was there already has been overwritten."
assert read("pictures/cat-2.png") == "meow"`]
      ] }
  ],
  extra: "Keep going: write an `undo` that puts everything back. Save the moves to a JSON file when you make them, and it is a short function."
},
{
  id: "git", title: "Git", short: "A save button with a memory", badge: "Time traveller",
  text: [
    "Git remembers every version of your project. You can see what changed and when, try an idea without fear, and go back. Nearly every programming job uses it.",
    "A file goes through three places. You edit it in your folder. `git add` puts the change in the staging area, a waiting room for the next commit. `git commit -m \"message\"` stores it for good, as a snapshot with a name. When in doubt, type `git status`. It tells you where you are and what to do next.",
    "A branch is a separate line of commits. `git switch -c idea` starts one, `git switch main` goes back, and `git merge idea` brings the work over. The terminals below are a practice version that runs in this page. The commands are the real ones."
  ],
  exercises: [
    { id: "git-1", title: "Your first commits",
      git: { files: { "game.py": "print(\"Guess!\")\n" } },
      task: "There is a file `game.py` in this folder. Start a repository and commit the file. Then add a line to it, such as `echo \"score = 0\" >> game.py`, look at the change with `git diff`, and commit that too.",
      tasks: [
        ["Start a repository", g => g.repo],
        ["Commit game.py", g => g.has("game.py")],
        ["Change game.py and commit again", g => g.messages().length >= 2 && new Set(g.past(g.tip()).map(c => g.commits[c].files["game.py"])).size >= 2],
        ["Leave nothing uncommitted", g => g.clean]
      ],
      solution: `git init
git add game.py
git commit -m "Add the game"
echo "score = 0" >> game.py
git diff
git add game.py
git commit -m "Keep score"`,
      hint: "The order is `git init`, `git add game.py`, `git commit -m \"Add the game\"`. After a change, `add` and `commit` again. Up arrow brings back earlier commands." },
    { id: "git-2", title: "Try an idea on a branch",
      git: { files: { "game.py": "print(\"Guess!\")\n", "README.md": "My game\n" }, commits: ["Add the game", "Add a readme"] },
      task: "Make a branch called `sounds`. On it, create `sounds.py`, for example with `echo \"beep\" > sounds.py`, and commit it. Go back to `main`, and check with `ls` that the file is gone. Then merge the branch.",
      tasks: [
        ["Create the branch sounds", g => !!g.branches.sounds],
        ["Commit sounds.py on that branch", g => g.has("sounds.py", "sounds")],
        ["Go back to main", g => g.head === "main" && !!g.branches.sounds],
        ["Merge sounds into main", g => g.has("sounds.py", "main") && g.head === "main"]
      ],
      solution: `git switch -c sounds
echo "beep" > sounds.py
git add sounds.py
git commit -m "Add sounds"
git switch main
ls
git merge sounds`,
      hint: "`git switch -c sounds` creates the branch and moves to it. A new file needs `git add` before the commit. You merge from the branch that should receive the work, so go to `main` first." },
    { id: "git-3", title: "Undo",
      git: { files: { "game.py": "print(\"Guess!\")\n", "secret.txt": "my password\n" }, commits: null },
      task: "Everyone does this once. Start a repository and stage everything with `git add .`. Oh no, `secret.txt` is in there. Take it out of the staging area with `git restore --staged secret.txt`, and commit only `game.py`.",
      tasks: [
        ["Start a repository", g => g.repo],
        ["Commit game.py", g => g.has("game.py")],
        ["Keep secret.txt out of the history", g => !!g.tip() && !g.past(g.tip()).some(c => g.commits[c].files["secret.txt"] !== undefined)],
        ["Do not delete secret.txt itself", g => !!g.tip() && g.work["secret.txt"] !== undefined]
      ],
      solution: `git init
git add .
git status
git restore --staged secret.txt
git commit -m "Add the game"`,
      hint: "Look at `git status` after each step. If you did commit the secret, press Start over: in real life, removing something from the history is a lot of work. That is why you list such files in a file called `.gitignore`." }
  ],
  quiz: [
    { q: "What does `git add` do?", a: ["Saves a version", "Puts changes in the staging area", "Uploads your files"], c: 1, why: "It chooses what goes into the next commit. `git commit` then stores it." },
    { q: "Which is the best commit message?", a: ["changes", "Fix crash when the list is empty", "asdf"], c: 1, why: "In half a year, it will still tell you what the commit does." },
    { q: "You are on `main` and want the work from the branch `idea`. What do you type?", a: ["git merge main", "git merge idea", "git switch idea"], c: 1, why: "You name the branch you want to bring in." }
  ]
},
{
  id: "github", title: "GitHub and teamwork", short: "Share your work and combine it", badge: "Team player",
  text: [
    "Git runs on your computer. GitHub is a website that keeps a copy, called a remote. That gives you a backup, a place to show your work, and a way to build things with others.",
    "`git push` sends your commits up, and `git pull` brings other people's commits down. `git clone` followed by an address copies a whole project to your computer. The first time you push a branch, use `git push -u origin main`, so that Git remembers where it belongs.",
    "Teams rarely commit to `main` directly. You push a branch and open a pull request on GitHub: a page that shows your changes, where others can comment before the merge. It is worth doing even alone, because reading your own changes in one place catches mistakes. And it goes without saying: never push passwords or keys."
  ],
  exercises: [
    { id: "github-1", title: "Put a project online",
      git: { files: { "app.py": "print(\"hello\")\n" }, commits: ["First version"] },
      task: "You have made an empty repository on GitHub. Connect this project to it with `git remote add origin https://github.com/you/app.git`, and push `main`. Then push a second branch called `colours`, with a commit of its own.",
      tasks: [
        ["Connect the remote", g => !!g.remote],
        ["Push main", g => !!g.remote?.main],
        ["Push the branch colours, with a new commit", g => !!g.remote?.colours && g.past(g.remote.colours).length > 1 && g.remote.colours !== g.remote.main]
      ],
      solution: `git remote add origin https://github.com/you/app.git
git push -u origin main
git switch -c colours
echo "blue" > colours.txt
git add .
git commit -m "Add colours"
git push -u origin colours`,
      hint: "Each new branch needs `-u` on its first push: `git push -u origin colours`. For the commit, create any file with `echo`, then add and commit." },
    { id: "github-2", title: "Someone was faster",
      git: { files: { "app.py": "print(\"hello\")\n" }, commits: ["First version"], remote: ["Add a team page"] },
      task: "You work with a teammate. Make a change, commit it, and push. GitHub will refuse, because your teammate pushed something while you were working. Read the message, and sort it out.",
      tasks: [
        ["Commit a change of your own", g => g.past(g.tip()).some(c => g.commits[c].msg !== "First version" && g.commits[c].msg !== "Add a team page" && g.commits[c].parents.length < 2)],
        ["Bring in your teammate's commit", g => g.messages().includes("Add a team page")],
        ["Push both", g => g.remote.main === g.tip() && g.messages("main").includes("Add a team page") && g.messages().length >= 3]
      ],
      solution: `echo "bye" > bye.txt
git add .
git commit -m "Say bye"
git push
git pull
git log --oneline
git push`,
      hint: "The remote has a commit that you lack. `git pull` fetches it and merges it with yours. After that, `git push` works." }
  ],
  quiz: [
    { q: "What is the difference between Git and GitHub?", a: ["They are the same", "Git keeps the versions, GitHub hosts copies online", "GitHub is the newer Git"], c: 1, why: "You can use Git without GitHub, and other sites host Git projects too." },
    { q: "Your push is rejected because the remote has commits you do not have. What next?", a: ["Delete the repository", "git pull, then push again", "Push harder with force"], c: 1, why: "Forcing would throw away your teammate's work." },
    { q: "What is a pull request for?", a: ["Downloading a project", "Showing changes for review before they are merged", "Asking for access"], c: 1, why: "It gathers the changes and the discussion on one page." }
  ]
},
{
  id: "refactoring", title: "Reviewing and refactoring", short: "Make working code good code", badge: "Fine craft",
  text: [
    "Refactoring means changing how code is written without changing what it does. You do it when code works but is hard to follow: names that say little, the same lines copied three times, one function that does five jobs.",
    "Go in small steps, and run your tests after each one. That is the whole safety net. If you change the structure and the behaviour at once, and it breaks, you will not know which did it.",
    "Reviewing somebody's code is the same skill turned outwards. Does it work, edges included? Could I change it next year? Is anything here twice? Talk about the code, not the person. Ask, `What happens if this list is empty?` rather than say, `You forgot the empty list.` And say what is good."
  ],
  example: `# Before: three jobs in one, and the same sum written twice
def report(orders):
    t = 0
    for o in orders:
        t += o["price"] * o["n"]
    print("Total", t)
    if t > 0:
        b = orders[0]
        for o in orders:
            if o["price"] * o["n"] > b["price"] * b["n"]:
                b = o
        print("Biggest", b["item"])


# After: each function does one thing, and says so
def cost(order):
    return order["price"] * order["n"]


def print_report(orders):
    print("Total", sum(cost(order) for order in orders))
    if orders:
        print("Biggest", max(orders, key=cost)["item"])


ORDERS = [{"item": "tea", "price": 3, "n": 2}, {"item": "cake", "price": 5, "n": 3}]
report(ORDERS)
print_report(ORDERS)`,
  note: "Both print the same. Once the cost of an order has a name, the rest becomes short.",
  exercises: [
    { id: "refactoring-1", title: "Say it once",
      task: "Three functions, nearly the same. Write one function `area_text(name, width, length)` that does their job, and let `kitchen`, `bedroom` and `hall` each call it in a single line. What they return must stay exactly the same.",
      starter: `def kitchen(width, length):
    area = width * length
    if area >= 20:
        size = "large"
    else:
        size = "small"
    return f"Kitchen: {area} square metres ({size})"


def bedroom(width, length):
    area = width * length
    if area >= 20:
        size = "large"
    else:
        size = "small"
    return f"Bedroom: {area} square metres ({size})"


def hall(width, length):
    area = width * length
    if area >= 20:
        size = "large"
    else:
        size = "small"
    return f"Hall: {area} square metres ({size})"


print(kitchen(4, 5))
print(bedroom(3, 4))
print(hall(1, 6))
`,
      solution: `def area_text(name, width, length):
    area = width * length
    size = "large" if area >= 20 else "small"
    return f"{name}: {area} square metres ({size})"


def kitchen(width, length):
    return area_text("Kitchen", width, length)


def bedroom(width, length):
    return area_text("Bedroom", width, length)


def hall(width, length):
    return area_text("Hall", width, length)


print(kitchen(4, 5))
print(bedroom(3, 4))
print(hall(1, 6))`,
      hint: "Copy one of the functions, rename it, and turn the word that differs into a parameter. Then empty the other three.",
      checks: [
        ["Everything still gives the same text", `r = run()
for f, a, want in (("kitchen", (4, 5), "Kitchen: 20 square metres (large)"), ("bedroom", (3, 4), "Bedroom: 12 square metres (small)"), ("hall", (1, 6), "Hall: 6 square metres (small)")):
    got = r.call(f, *a).value
    assert got == want, f"{f}{a} gave {got!r}. It should be {want!r}."`],
        ["area_text works for any room", `got = run().call("area_text", "Attic", 5, 5).value
assert got == "Attic: 25 square metres (large)", f"I got {got!r}."`],
        ["The three functions are one line each", `import ast
for n in ast.walk(ast.parse(source)):
    if isinstance(n, ast.FunctionDef) and n.name in ("kitchen", "bedroom", "hall"):
        assert len(n.body) == 1, f"{n.name} still has {len(n.body)} statements."
        assert "area_text" in ast.unparse(n), f"{n.name} should call area_text."`]
      ] },
    { id: "refactoring-2", title: "Flatten the pyramid",
      task: "This function works, but the nesting makes it hard to read. Turn it around: deal with each problem first and return early, so that the good case is last and not indented. No `else`, and no `if` inside another `if`.",
      starter: `def ship(order):
    if order is not None:
        if order["paid"]:
            if order["items"]:
                return "shipped"
            else:
                return "nothing to ship"
        else:
            return "waiting for payment"
    else:
        return "no order"


print(ship({"paid": True, "items": ["tea"]}))
print(ship(None))
`,
      solution: `def ship(order):
    if order is None:
        return "no order"
    if not order["paid"]:
        return "waiting for payment"
    if not order["items"]:
        return "nothing to ship"
    return "shipped"


print(ship({"paid": True, "items": ["tea"]}))
print(ship(None))`,
      hint: "Start with the outermost check and flip it: `if order is None: return \"no order\"`. After that line, you know that there is an order, so the next check needs no indentation.",
      checks: [
        ["All four answers are the same as before", `r = run()
for o, want in ((None, "no order"), ({"paid": False, "items": ["a"]}, "waiting for payment"), ({"paid": True, "items": []}, "nothing to ship"), ({"paid": True, "items": ["a"]}, "shipped")):
    got = r.call("ship", o).value
    assert got == want, f"ship({o}) gave {got!r}. It should be {want!r}."`],
        ["No else, and no nesting", `import ast
for n in ast.walk(ast.parse(source)):
    if isinstance(n, ast.If):
        assert not n.orelse, "There is still an else or elif."
        assert not any(isinstance(x, ast.If) for b in n.body for x in ast.walk(b)), "There is still an if inside an if."`]
      ] }
  ],
  quiz: [
    { q: "What is refactoring?", a: ["Adding features", "Changing the structure but not the behaviour", "Fixing bugs"], c: 1, why: "If the behaviour changes, it is something else, and deserves its own commit." },
    { q: "Which review comment helps most?", a: ["This is bad", "What happens here if the file is empty?", "I would never do it like that"], c: 1, why: "It points at a real case, and leaves room for an answer." },
    { q: "What do you need before you refactor?", a: ["Tests that pass", "A new branch of Python", "Permission from Git"], c: 0, why: "They tell you at once when a step changed the behaviour." }
  ]
},
{
  id: "level-2-test", test: true, title: "Level test", short: "Fourteen questions on this level", badge: "Advanced beginner passed", pass: 11,
  text: [
    "This covers the Advanced beginner level. You need 11 out of 14 to pass, and you can take it as often as you like.",
    "Some questions show code that looks right and is not. Read slowly."
  ],
  exercises: [],
  quiz: [
    { q: "What does this print?", code: `team = [{"name": "Ada", "langs": ["en", "fr"]}]
print(len(team[0]["langs"]))`, a: ["1", "2", "An error"], c: 1, why: "`team[0]` is the dictionary, and its `langs` list has two items." },
    { q: "What does this print?", code: `class Cat:
    def __init__(self, name):
        self.name = name

a = Cat("Tom")
b = a
b.name = "Kit"
print(a.name)`, a: ["Tom", "Kit", "An error"], c: 1, why: "`a` and `b` are two names for the same object." },
    { q: "What is missing from this child class?", code: `class Admin(User):
    def __init__(self, name, level):
        self.level = level`, a: ["A call to super().__init__(name)", "A return", "Nothing"], c: 0, why: "Without it, whatever `User` sets up, such as the name, never happens." },
    { q: "Which says has a, not is a?", a: ["class Cat(Animal)", "self.engine = Engine()", "class Admin(User)"], c: 1, why: "Storing one object inside another is composition." },
    { q: "What does this print?", code: `def f():
    try:
        return "a"
    finally:
        print("b")

print(f())`, a: ["a, then b", "b, then a", "Only a"], c: 1, why: "`finally` runs before the function really returns." },
    { q: "How do you refuse a bad value in a function?", a: ["print(\"bad\")", "raise ValueError(\"bad\")", "return \"bad\""], c: 1, why: "The caller cannot miss an error, but can easily ignore a print or a strange return value." },
    { q: "A dictionary with the key 1 is saved as JSON and loaded again. What is the key now?", a: ["1", "\"1\"", "It is lost"], c: 1, why: "Keys in JSON are always strings." },
    { q: "What does this print?", code: `def add(x, items=[]):
    items.append(x)
    return items

add(1)
print(add(2))`, a: ["[2]", "[1, 2]", "[1]"], c: 1, why: "The default list is made once and shared by every call." },
    { q: "Every test passes. What does that prove?", a: ["There are no bugs", "The cases you tested work", "The code is fast"], c: 1, why: "Tests show what they check, and nothing more. That is why edges matter." },
    { q: "An API answers with status 500. Whose side has the problem?", a: ["Yours", "Theirs", "Nobody's"], c: 1, why: "Numbers in the 500s mean that the server failed. In the 400s, the request was at fault." },
    { q: "Which part of `Path(\"notes/todo.txt\")` is `.suffix`?", a: ["todo", ".txt", "notes"], c: 1, why: "The suffix is the ending, with its dot." },
    { q: "You changed a file, then ran `git commit -m \"Fix\"`, and Git says nothing was added. Why?", a: ["The message is too short", "You forgot git add", "You need to push first"], c: 1, why: "Only staged changes are committed." },
    { q: "Which command gets your teammate's new commits?", a: ["git push", "git pull", "git clone"], c: 1, why: "`clone` is for the first time only. `push` sends yours." },
    { q: "You are refactoring, and spot a bug. What is wise?", a: ["Fix it in the same step", "Finish or undo the refactoring, then fix it with a test", "Ignore it"], c: 1, why: "One kind of change at a time, so that you always know what caused what." }
  ]
}
];
LEVEL2.forEach(l => COURSE.push({ level: 2, ...l }));
