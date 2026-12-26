// The other Beginner projects. `shelf: true` lists them below the path; `needs` names the lessons they build on.
const project = p => COURSE.push({ project: true, shelf: true, ...p, exercises: [{ id: p.id + "-1", title: p.make || "Build it", points: 40, ...p.ex }] });

project({
  id: "rps", title: "Rock paper scissors", short: "Beat the computer, or at least try", badge: "Quick hands", needs: ["functions"],
  text: ["The playground classic. The heart of it is one function that decides who won. Once that is right, the game around it is easy."],
  steps: ["In `winner`, return `draw` when both picks are the same.", "Return `you` when your pick beats the computer's: rock beats scissors, scissors beats paper, paper beats rock.", "Otherwise return `computer`.", "Press Run and play."],
  extra: "Keep going: play best of five, and keep score.",
  ex: {
    task: "Finish `winner(you, computer)`. It returns `you`, `computer` or `draw`.",
    starter: `import random

BEATS = {"rock": "scissors", "scissors": "paper", "paper": "rock"}


def winner(you, computer):
    pass  # start here


if __name__ == "__main__":
    pick = input("rock, paper or scissors? ")
    computer = random.choice(["rock", "paper", "scissors"])
    print("Computer picked", computer)
    print("Winner:", winner(pick, computer))
`,
    solution: `import random

BEATS = {"rock": "scissors", "scissors": "paper", "paper": "rock"}


def winner(you, computer):
    if you == computer:
        return "draw"
    if BEATS[you] == computer:
        return "you"
    return "computer"


if __name__ == "__main__":
    pick = input("rock, paper or scissors? ")
    computer = random.choice(["rock", "paper", "scissors"])
    print("Computer picked", computer)
    print("Winner:", winner(pick, computer))`,
    hint: "`BEATS[you]` is the thing your pick beats. If that is what the computer has, you win. This saves you from writing out all nine combinations.",
    checks: [
      ["The same pick is a draw", `r = run(main=False)
for p in ("rock", "paper", "scissors"):
    got = r.call("winner", p, p).value
    assert got == "draw", f"{p} against {p} gave {got!r}."`],
      ["You win when you should", `r = run(main=False)
for a, b in (("rock", "scissors"), ("scissors", "paper"), ("paper", "rock")):
    got = r.call("winner", a, b).value
    assert got == "you", f"Your {a} against {b} gave {got!r}. It should be you."`],
      ["The computer wins when it should", `r = run(main=False)
for a, b in (("rock", "scissors"), ("scissors", "paper"), ("paper", "rock")):
    got = r.call("winner", b, a).value
    assert got == "computer", f"Your {b} against {a} gave {got!r}. It should be computer."`]
    ] }
});

project({
  id: "todo", title: "To-do list", short: "Add, finish and show tasks", badge: "List maker", needs: ["collections", "functions"],
  text: ["A to-do list is three small functions around one list. Write each on its own, and the menu at the bottom ties them together."],
  steps: ["`add` puts a task at the end of the list.", "`remove` takes a number, counting from 1 as people do, and removes that task. It returns `True`.", "If there is no such number, `remove` returns `False` and changes nothing.", "`show` returns the tasks as text, one per line, such as `1. buy milk`. For an empty list it returns `Nothing to do`."],
  extra: "Keep going: let people mark a task as done without removing it.",
  ex: {
    task: "Finish the three functions, then press Run and use your list.",
    starter: `def add(tasks, task):
    pass


def remove(tasks, number):
    pass


def show(tasks):
    pass


if __name__ == "__main__":
    tasks = []
    while True:
        print(show(tasks))
        command = input("add, remove or quit? ")
        if command == "add":
            add(tasks, input("Task: "))
        elif command == "remove":
            if not remove(tasks, int(input("Number: "))):
                print("No such task")
        elif command == "quit":
            break
`,
    solution: String.raw`def add(tasks, task):
    tasks.append(task)


def remove(tasks, number):
    if number < 1 or number > len(tasks):
        return False
    tasks.pop(number - 1)
    return True


def show(tasks):
    if not tasks:
        return "Nothing to do"
    lines = []
    for number, task in enumerate(tasks, 1):
        lines.append(f"{number}. {task}")
    return "\n".join(lines)


if __name__ == "__main__":
    tasks = []
    while True:
        print(show(tasks))
        command = input("add, remove or quit? ")
        if command == "add":
            add(tasks, input("Task: "))
        elif command == "remove":
            if not remove(tasks, int(input("Number: "))):
                print("No such task")
        elif command == "quit":
            break`,
    hint: "`tasks.pop(0)` removes the first item, so number 1 is position 0. `enumerate(tasks, 1)` gives you each task with its number, starting at 1.",
    checks: [
      ["add puts a task at the end", `t = ["a"]
run(main=False).call("add", t, "b")
assert t == ["a", "b"], f"After adding b to the list a, it held {t}."`],
      ["remove takes the right one", `t = ["a", "b", "c"]
got = run(main=False).call("remove", t, 2).value
assert t == ["a", "c"], f"Removing number 2 from a, b, c left {t}."
assert got is True, f"remove should return True. It gave {got!r}."`],
      ["remove refuses numbers that are not there", `for n in (0, 4, -1):
    t = ["a", "b", "c"]
    got = run(main=False).call("remove", t, n).value
    assert t == ["a", "b", "c"], f"There is no number {n}, but the list became {t}."
    assert got is False, f"remove should return False for number {n}. It gave {got!r}."`],
      ["show numbers the tasks", `r = run(main=False)
got = r.call("show", ["buy milk", "sleep"]).value
assert isinstance(got, str), f"show should return text. It gave {got!r}."
assert got.strip().splitlines() == ["1. buy milk", "2. sleep"], f"I got {got!r}."
assert r.call("show", []).value == "Nothing to do", "An empty list should give Nothing to do."`]
    ] }
});

project({
  id: "password", title: "Password generator", short: "Random, long and hard to guess", badge: "Locksmith", needs: ["loops", "library"],
  text: ["Good passwords are long and random, and people are bad at random. For anything to do with security, Python has the `secrets` module. The `random` module is fine for games, but its results can be predicted."],
  steps: ["Build a string of characters to choose from: letters, digits and a few symbols.", "Pick `length` characters with `secrets.choice` and join them up.", "Make sure there is at least one letter, one digit and one symbol. If not, try again.", "For a length under 8, return `Too short`."],
  extra: "Keep going: make a passphrase out of four random words from a list.",
  ex: {
    task: "Finish `make_password(length)`.",
    starter: `import secrets
import string

SYMBOLS = "!@#$%&*?"


def make_password(length):
    characters = string.ascii_letters + string.digits + SYMBOLS
    # pick length characters


if __name__ == "__main__":
    print(make_password(int(input("How long? "))))
`,
    solution: `import secrets
import string

SYMBOLS = "!@#$%&*?"


def make_password(length):
    if length < 8:
        return "Too short"
    characters = string.ascii_letters + string.digits + SYMBOLS
    while True:
        password = "".join(secrets.choice(characters) for _ in range(length))
        has_letter = any(c.isalpha() for c in password)
        has_digit = any(c.isdigit() for c in password)
        has_symbol = any(c in SYMBOLS for c in password)
        if has_letter and has_digit and has_symbol:
            return password


if __name__ == "__main__":
    print(make_password(int(input("How long? "))))`,
    hint: "Put the picking inside `while True:` and return only when all three kinds are there. `any(c.isdigit() for c in password)` is true when at least one character is a digit.",
    checks: [
      ["Has the length you ask for", `r = run(main=False)
for n in (8, 12, 30):
    got = r.call("make_password", n).value
    assert isinstance(got, str), f"make_password({n}) gave {got!r}. It should return text."
    assert len(got) == n, f"I asked for {n} characters and got {len(got)}."`],
      ["Always has a letter, a digit and a symbol", `r = run(main=False)
for _ in range(200):
    p = r.call("make_password", 8).value or ""
    assert any(c.isalpha() for c in p) and any(c.isdigit() for c in p) and any(not c.isalnum() for c in p), f"This one is missing a kind of character: {p}"`],
      ["Is different every time", `r = run(main=False)
assert len({r.call("make_password", 12).value for _ in range(20)}) == 20, "I got the same password twice."`],
      ["Refuses short ones", `got = run(main=False).call("make_password", 5).value
assert got == "Too short", f"A length of 5 gave {got!r}."`]
    ] }
});

project({
  id: "quizgame", title: "Quiz game", short: "Ask questions and keep score", badge: "Quiz master", needs: ["collections", "strings"],
  text: ["You have answered enough quizzes here. Now build one. The questions live in a list of dictionaries, so adding a question never means changing the code."],
  steps: ["Loop over `questions` and ask each `q` with `input()`.", "Compare the answer with `a`, ignoring capitals and spaces at the ends.", "Print `Correct` or `No, it is ...` with the right answer.", "Return the score."],
  extra: "Keep going: write ten questions on something you love, and shuffle them with `random.shuffle`.",
  ex: {
    task: "Finish `play(questions)`. It asks everything and returns how many were right.",
    starter: `QUESTIONS = [
    {"q": "Which planet is the largest? ", "a": "Jupiter"},
    {"q": "How many legs does a spider have? ", "a": "8"},
    {"q": "Which language are you learning? ", "a": "Python"},
]


def play(questions):
    score = 0
    # ask every question
    return score


if __name__ == "__main__":
    print("You got", play(QUESTIONS), "of", len(QUESTIONS))
`,
    solution: `QUESTIONS = [
    {"q": "Which planet is the largest? ", "a": "Jupiter"},
    {"q": "How many legs does a spider have? ", "a": "8"},
    {"q": "Which language are you learning? ", "a": "Python"},
]


def play(questions):
    score = 0
    for question in questions:
        answer = input(question["q"])
        if answer.strip().lower() == question["a"].lower():
            print("Correct")
            score += 1
        else:
            print("No, it is", question["a"])
    return score


if __name__ == "__main__":
    print("You got", play(QUESTIONS), "of", len(QUESTIONS))`,
    hint: "Each `question` in the loop is a dictionary, so `question[\"q\"]` is the text to ask. Lower-case both sides before you compare.",
    checks: [
      ["Counts correct answers", `qs = [{"q": "one? ", "a": "A"}, {"q": "two? ", "a": "B"}]
r = run(main=False)
assert r.call("play", qs, inputs=["A", "B"]).value == 2, "Two right answers should score 2."
assert r.call("play", qs, inputs=["A", "x"]).value == 1, "One right answer should score 1."`],
      ["Ignores capitals and spaces", `got = run(main=False).call("play", [{"q": "? ", "a": "Paris"}], inputs=["  paris "]).value
assert got == 1, "I typed paris with spaces around it, and it was marked wrong."`],
      ["Gives the right answer after a mistake", `out = run(main=False).call("play", [{"q": "? ", "a": "Paris"}], inputs=["Rome"]).out
assert "Paris" in out, "After a wrong answer, print the right one."
assert "Correct" not in out, "Rome was wrong, but I saw Correct."`]
    ] }
});

project({
  id: "adventure", title: "Text adventure", short: "A small world to walk around in", badge: "Storyteller", needs: ["collections", "loops"],
  text: ["The first computer adventures were all text. The trick is to keep the world in a dictionary: each room has a description and its exits. The code only has to walk around in it."],
  steps: ["Start in `hall`. Print the room's `text`.", "If the room has no `exits`, the story is over: return the name of the room.", "Otherwise ask which way to go. If the answer is one of the exits, move there.", "If not, print `You cannot go that way` and ask again."],
  extra: "Keep going: add rooms of your own. You should not have to touch the function at all. Then try a key that opens a locked door.",
  ex: {
    task: "Finish `play(rooms)`. It returns the name of the room where the story ends.",
    starter: `ROOMS = {
    "hall": {"text": "A dusty hall. Doors lead north and east.",
             "exits": {"north": "library", "east": "kitchen"}},
    "kitchen": {"text": "Something is still cooking. A door leads west.",
                "exits": {"west": "hall"}},
    "library": {"text": "Books to the ceiling. A trapdoor leads down.",
                "exits": {"south": "hall", "down": "vault"}},
    "vault": {"text": "Gold! You made it.", "exits": {}},
}


def play(rooms):
    room = "hall"
    # walk until there are no exits


if __name__ == "__main__":
    play(ROOMS)
`,
    solution: `ROOMS = {
    "hall": {"text": "A dusty hall. Doors lead north and east.",
             "exits": {"north": "library", "east": "kitchen"}},
    "kitchen": {"text": "Something is still cooking. A door leads west.",
                "exits": {"west": "hall"}},
    "library": {"text": "Books to the ceiling. A trapdoor leads down.",
                "exits": {"south": "hall", "down": "vault"}},
    "vault": {"text": "Gold! You made it.", "exits": {}},
}


def play(rooms):
    room = "hall"
    while True:
        print(rooms[room]["text"])
        exits = rooms[room]["exits"]
        if not exits:
            return room
        way = input("Which way? ").strip().lower()
        if way in exits:
            room = exits[way]
        else:
            print("You cannot go that way")


if __name__ == "__main__":
    play(ROOMS)`,
    hint: "`rooms[room][\"exits\"]` is itself a dictionary, from a direction to the name of the next room. So `room = exits[way]` moves you.",
    checks: [
      ["North, then down, reaches the vault", `r = run(main=False)
c = r.call("play", r.vars["ROOMS"], inputs=["north", "down"])
assert c.value == "vault", f"play returned {c.value!r}. It should be vault."`],
      ["Describes each room", `w = {"hall": {"text": "AAA", "exits": {"up": "attic"}}, "attic": {"text": "BBB", "exits": {}}}
out = run(main=False).call("play", w, inputs=["up"]).out
assert "AAA" in out and "BBB" in out, "Print the text of every room you enter, the last one too."`],
      ["Handles a wrong turn", `r = run(main=False)
c = r.call("play", r.vars["ROOMS"], inputs=["up", "north", "down"])
assert "cannot go that way" in c.out.lower(), "There is no way up from the hall. I expected: You cannot go that way."
assert c.value == "vault", "After a wrong turn, the game should carry on."`]
    ] }
});

project({
  id: "birthdays", title: "Birthday reminder", short: "Never miss one again", badge: "Good friend", needs: ["library"],
  text: ["Working out how many days are left until a birthday sounds easy, until the birthday has already been this year. Think that case through before you type."],
  steps: ["Make a date for the birthday in the current year.", "If it is already past, use next year.", "Subtract today to get the days left. On the day itself that is 0.", "In `next_up`, return the name with the fewest days left."],
  extra: "Keep going: load the birthdays from a file, and print everyone who is due in the next 30 days.",
  ex: {
    task: "Finish both functions. `today` is passed in, not looked up inside, so that you can test any day you like.",
    starter: `from datetime import date

BIRTHDAYS = {"Ada": (12, 10), "Sam": (3, 4), "Noor": (7, 21)}  # month, day


def days_until(month, day, today):
    pass


def next_up(birthdays, today):
    pass


if __name__ == "__main__":
    today = date.today()
    for name, (month, day) in BIRTHDAYS.items():
        print(name, "in", days_until(month, day, today), "days")
    print("Next up:", next_up(BIRTHDAYS, today))
`,
    solution: `from datetime import date

BIRTHDAYS = {"Ada": (12, 10), "Sam": (3, 4), "Noor": (7, 21)}  # month, day


def days_until(month, day, today):
    birthday = date(today.year, month, day)
    if birthday < today:
        birthday = date(today.year + 1, month, day)
    return (birthday - today).days


def next_up(birthdays, today):
    return min(birthdays, key=lambda name: days_until(*birthdays[name], today))


if __name__ == "__main__":
    today = date.today()
    for name, (month, day) in BIRTHDAYS.items():
        print(name, "in", days_until(month, day, today), "days")
    print("Next up:", next_up(BIRTHDAYS, today))`,
    hint: "For `next_up`, a loop that remembers the best name so far works well. A shorter way is `min` with a `key` that gives the days left for a name. (29 February needs special care. You may ignore it here.)",
    checks: [
      ["Later this year", `from datetime import date
got = run(main=False).call("days_until", 3, 4, date(2026, 3, 1)).value
assert got == 3, f"From 1 March to 4 March is 3 days. I got {got!r}."`],
      ["Already past, so next year", `from datetime import date
got = run(main=False).call("days_until", 1, 1, date(2026, 12, 31)).value
assert got == 1, f"From 31 December to 1 January is 1 day. I got {got!r}."`],
      ["Today is 0", `from datetime import date
got = run(main=False).call("days_until", 7, 21, date(2026, 7, 21)).value
assert got == 0, f"On the day itself it should be 0. I got {got!r}."`],
      ["Finds who is next", `from datetime import date
r = run(main=False)
b = {"Ada": (12, 10), "Sam": (3, 4), "Noor": (7, 21)}
for d, who in ((date(2026, 5, 1), "Noor"), (date(2026, 12, 11), "Sam")):
    got = r.call("next_up", b, d).value
    assert got == who, f"On {d}, next up is {who}. I got {got!r}."`]
    ] }
});

project({
  id: "currency", title: "Currency converter", short: "Money from anywhere to anywhere", badge: "Globetrotter", needs: ["collections", "errors"],
  text: ["With a rate for every pair of currencies, ten currencies would need ninety rates. There is a neater way: store what one US dollar is worth in each, and go through dollars every time.", "Your notes planned live rates. Code in this page cannot reach the internet, so the rates below are made-up round numbers. On your own computer, you could fetch real ones."],
  steps: ["Divide the amount by the rate of the currency you come from. That gives dollars.", "Multiply by the rate of the currency you go to.", "Round to 2 decimals.", "For a currency that is not in the table, return `Unknown currency`. Accept small letters too, such as `eur`."],
  extra: "Keep going: print a table of what 1, 10 and 100 of a currency are worth in all the others.",
  ex: {
    task: "Finish `convert(amount, source, target)`.",
    starter: `RATES = {"USD": 1, "EUR": 0.9, "GBP": 0.8, "JPY": 150}  # examples, for one dollar


def convert(amount, source, target):
    pass  # start here


if __name__ == "__main__":
    amount = float(input("Amount: "))
    source = input("From: ")
    target = input("To: ")
    print(convert(amount, source, target))
`,
    solution: `RATES = {"USD": 1, "EUR": 0.9, "GBP": 0.8, "JPY": 150}  # examples, for one dollar


def convert(amount, source, target):
    try:
        dollars = amount / RATES[source.upper()]
        return round(dollars * RATES[target.upper()], 2)
    except KeyError:
        return "Unknown currency"


if __name__ == "__main__":
    amount = float(input("Amount: "))
    source = input("From: ")
    target = input("To: ")
    print(convert(amount, source, target))`,
    hint: "`amount / RATES[source]` gives dollars. For unknown currencies, either check with `in` first, or catch the `KeyError`.",
    checks: [
      ["Dollars to euros", `r = run(main=False)
want = round(100 * r.vars["RATES"]["EUR"], 2)
got = r.call("convert", 100, "USD", "EUR").value
assert got == want, f"100 USD should be {want} EUR. I got {got!r}."`],
      ["Between two others", `r = run(main=False); R = r.vars["RATES"]
want = round(45 / R["EUR"] * R["JPY"], 2)
got = r.call("convert", 45, "EUR", "JPY").value
assert isinstance(got, (int, float)) and abs(got - want) < 0.02, f"45 EUR should be {want} JPY. I got {got!r}."`],
      ["Small letters work", `r = run(main=False)
assert r.call("convert", 10, "gbp", "gbp").value == 10, "10 gbp to gbp should be 10."`],
      ["Unknown currencies are refused", `r = run(main=False)
for a, b in (("USD", "XXX"), ("XXX", "USD")):
    got = r.call("convert", 1, a, b).value
    assert got == "Unknown currency", f"{a} to {b} gave {got!r}."`]
    ] }
});

project({
  id: "alarm", title: "Alarm clock", short: "Do sums with hours and minutes", badge: "Early bird", needs: ["strings", "functions"],
  text: ["The hard part of an alarm clock is not the ringing. It is working out how long to wait, across midnight if need be. Turn both times into minutes since midnight, and it becomes a subtraction.", "A program in this page cannot wait for hours or play a sound, so yours will say how long is left."],
  steps: ["`to_minutes(\"07:30\")` returns 450, which is 7 × 60 + 30.", "`minutes_left(now, alarm)` returns the minutes between the two.", "If the alarm time is earlier than now, it rings tomorrow. Add a day.", "`describe(450)` returns the text `7 h 30 min`."],
  extra: "Keep going: on your own computer, use `time.sleep(seconds)` to really wait, and print a line when it is time.",
  ex: {
    task: "Finish the three functions.",
    starter: `def to_minutes(clock):
    pass


def minutes_left(now, alarm):
    pass


def describe(minutes):
    pass


if __name__ == "__main__":
    now = input("Time now (HH:MM): ")
    alarm = input("Wake me at (HH:MM): ")
    print("Ringing in", describe(minutes_left(now, alarm)))
`,
    solution: `def to_minutes(clock):
    hours, minutes = clock.split(":")
    return int(hours) * 60 + int(minutes)


def minutes_left(now, alarm):
    return (to_minutes(alarm) - to_minutes(now)) % (24 * 60)


def describe(minutes):
    return f"{minutes // 60} h {minutes % 60} min"


if __name__ == "__main__":
    now = input("Time now (HH:MM): ")
    alarm = input("Wake me at (HH:MM): ")
    print("Ringing in", describe(minutes_left(now, alarm)))`,
    hint: "A day has 1440 minutes. If the subtraction gives a negative number, add 1440. For `describe`, `//` gives whole hours and `%` gives the minutes left over.",
    checks: [
      ["Turns a time into minutes", `r = run(main=False)
for t, want in (("00:00", 0), ("07:30", 450), ("23:59", 1439)):
    got = r.call("to_minutes", t).value
    assert got == want, f"{t} gave {got!r}. It should be {want}."`],
      ["Later the same day", `got = run(main=False).call("minutes_left", "06:00", "07:30").value
assert got == 90, f"From 06:00 to 07:30 is 90 minutes. I got {got!r}."`],
      ["Across midnight", `got = run(main=False).call("minutes_left", "23:00", "07:00").value
assert got == 480, f"From 23:00 to 07:00 is 480 minutes. I got {got!r}."`],
      ["Describes the wait", `r = run(main=False)
assert r.call("describe", 450).value == "7 h 30 min", f"450 minutes gave {r.call('describe', 450).value!r}."
assert r.call("describe", 5).value == "0 h 5 min", f"5 minutes gave {r.call('describe', 5).value!r}."`]
    ] }
});

const SALES = "date,item,quantity,price\n2026-03-01,tea,3,2.50\n2026-03-01,cake,1,4.00\n2026-03-02,tea,2,2.50\n2026-03-02,coffee,4,3.00\n2026-03-03,cake,2,4.00\n";
project({
  id: "sales", title: "Sales report", short: "Make sense of a CSV file", badge: "Number cruncher", needs: ["files", "library"],
  text: ["Every spreadsheet can be saved as CSV: plain text, one row per line, commas between the columns. The `csv` module reads it. `csv.DictReader` gives you each row as a dictionary, with the headings as keys."],
  steps: ["Open the file and loop over the rows.", "For each row, the income is quantity times price. Both arrive as text.", "Add it up per item in a dictionary, and return that from `income_by_item`.", "`best_seller` returns the item that brought in the most."],
  extra: "Keep going: find the best day, and write your results to a new CSV file with `csv.writer`.",
  ex: {
    files: { "sales.csv": SALES },
    task: "Finish the two functions. The file `sales.csv` is in the folder already.",
    starter: `import csv


def income_by_item(filename):
    totals = {}
    with open(filename) as file:
        for row in csv.DictReader(file):
            print(row)  # look at a row first, then replace this line
    return totals


def best_seller(totals):
    pass


if __name__ == "__main__":
    totals = income_by_item("sales.csv")
    for item, income in totals.items():
        print(f"{item}: {income:.2f}")
    print("Best seller:", best_seller(totals))
`,
    solution: `import csv


def income_by_item(filename):
    totals = {}
    with open(filename) as file:
        for row in csv.DictReader(file):
            income = int(row["quantity"]) * float(row["price"])
            totals[row["item"]] = totals.get(row["item"], 0) + income
    return totals


def best_seller(totals):
    return max(totals, key=totals.get)


if __name__ == "__main__":
    totals = income_by_item("sales.csv")
    for item, income in totals.items():
        print(f"{item}: {income:.2f}")
    print("Best seller:", best_seller(totals))`,
    hint: "`totals.get(item, 0)` gives the total so far, or 0 the first time. For the best seller, loop and remember the highest, or use `max` with a `key`.",
    checks: [
      ["Totals per item are right", `r = run(main=False)
got = r.call("income_by_item", "sales.csv").value
want = {"tea": 12.5, "cake": 12.0, "coffee": 12.0}
assert got == want, f"I expected {want} and got {got}."`],
      ["Works with another file", `r = run(main=False, files={"other.csv": "date,item,quantity,price\\n2026-01-01,pen,10,0.50\\n2026-01-02,ink,1,9.00\\n"})
got = r.call("income_by_item", "other.csv").value
assert got == {"pen": 5.0, "ink": 9.0}, f"For a file with pens and ink, I got {got}."`],
      ["Finds the best seller", `r = run(main=False)
got = r.call("best_seller", {"a": 3, "b": 20, "c": 7}).value
assert got == "b", f"With a at 3, b at 20 and c at 7, I got {got!r}."`]
    ] }
});

const PAGE = `<html><body>
<h1>Bird club</h1>
<p>Read the <a href="/news.html">news</a> or see <a href="/photos.html">photos</a>.</p>
<p>Our friends: <a class="ext" href="https://owls.example">Owls</a></p>
<p><a name="top">No link here</a> <a href="/news.html">News again</a></p>
</body></html>
`;
project({
  id: "crawler", title: "Link finder", short: "The first half of a web crawler", badge: "Spider", needs: ["files", "strings"],
  text: ["A web crawler does two things over and over: fetch a page, and find the links in it. Code here cannot reach the internet, so a saved page is waiting for you in `page.html`, and you will build the second half.", "HTML is messy, so do not cut it up by hand. The standard library has `HTMLParser`. You make your own version of it, a class, and it calls your `handle_starttag` for every tag it meets. Classes come in the next level. For now, fill in the one method."],
  steps: ["In `handle_starttag`, act only when `tag` is `a`.", "`attrs` is a list of pairs, such as `(\"href\", \"/news.html\")`. When the name is `href`, add the value to `self.links`.", "Skip a link that is in the list already.", "In `outside`, return only the links that start with `http`."],
  extra: "Keep going: on your own computer, fetch a real page with `urllib.request.urlopen(url).read().decode()` and pass it to `find_links`. Be polite: check that the site allows it, and do not hurry.",
  ex: {
    files: { "page.html": PAGE },
    task: "Finish the method and the function.",
    starter: `from html.parser import HTMLParser


class LinkFinder(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        print(tag, attrs)  # look first, then replace this line


def find_links(html):
    finder = LinkFinder()
    finder.feed(html)
    return finder.links


def outside(links):
    pass


if __name__ == "__main__":
    with open("page.html") as file:
        links = find_links(file.read())
    print(links)
    print("Leads outside:", outside(links))
`,
    solution: `from html.parser import HTMLParser


class LinkFinder(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            for name, value in attrs:
                if name == "href" and value not in self.links:
                    self.links.append(value)


def find_links(html):
    finder = LinkFinder()
    finder.feed(html)
    return finder.links


def outside(links):
    return [link for link in links if link.startswith("http")]


if __name__ == "__main__":
    with open("page.html") as file:
        links = find_links(file.read())
    print(links)
    print("Leads outside:", outside(links))`,
    hint: "Loop with `for name, value in attrs:`. `outside` is a one-line comprehension with `startswith`.",
    checks: [
      ["Finds the links", `got = run(main=False).call("find_links", '<p><a href="/a">A</a> <a id="x" href="/b">B</a></p>').value
assert got == ["/a", "/b"], f"I expected /a and /b, and got {got}."`],
      ["Ignores other tags", `got = run(main=False).call("find_links", '<link href="/style.css"><a name="top">T</a><a href="/c">C</a>').value
assert got == ["/c"], f"Only /c is a link in an a tag. I got {got}."`],
      ["Lists each link once", `got = run(main=False).call("find_links", '<a href="/a">1</a><a href="/a">2</a>').value
assert got == ["/a"], f"The same link twice gave {got}."`],
      ["Picks out the outside links", `got = run(main=False).call("outside", ["/a", "https://owls.example", "http://b.example"]).value
assert got == ["https://owls.example", "http://b.example"], f"I got {got!r}."`]
    ] }
});

project({
  id: "tasks", title: "Task manager", short: "The final project: a list that remembers", badge: "Beginner graduate", needs: ["files", "errors", "todo"],
  text: ["Your to-do list forgot everything when it closed. This one keeps its tasks in a file. It uses functions, lists, strings, files and error handling together, which makes it the final project of the level."],
  steps: ["Each line of the file is one task: `[ ] buy milk`, or `[x] buy milk` when it is done.", "`load(filename)` returns a list of dictionaries, such as `{\"text\": \"buy milk\", \"done\": False}`. If there is no file yet, return an empty list.", "`save(filename, tasks)` writes them back in the same form.", "`finish(tasks, number)` marks a task as done, counting from 1. For a wrong number, return `False`. Otherwise return `True`.", "Press Run and try it. Files here last for one run only. On your own computer, they stay."],
  extra: "Keep going: copy this to your own computer, save it as `tasks.py`, and use it for a week. You will soon know what it needs next.",
  ex: {
    title: "Build the task manager", points: 80,
    task: "Finish `load`, `save` and `finish`. The menu is written for you.",
    starter: `FILENAME = "tasks.txt"


def load(filename):
    pass


def save(filename, tasks):
    pass


def finish(tasks, number):
    pass


if __name__ == "__main__":
    while True:
        tasks = load(FILENAME)
        for number, task in enumerate(tasks, 1):
            print(number, "done" if task["done"] else "to do", task["text"])
        command = input("add, finish or quit? ")
        if command == "add":
            tasks.append({"text": input("Task: "), "done": False})
        elif command == "finish":
            if not finish(tasks, int(input("Number: "))):
                print("No such task")
        elif command == "quit":
            break
        save(FILENAME, tasks)
`,
    solution: String.raw`FILENAME = "tasks.txt"


def load(filename):
    tasks = []
    try:
        with open(filename) as file:
            for line in file:
                line = line.rstrip("\n")
                if line:
                    tasks.append({"text": line[4:], "done": line.startswith("[x]")})
    except FileNotFoundError:
        pass
    return tasks


def save(filename, tasks):
    with open(filename, "w") as file:
        for task in tasks:
            mark = "x" if task["done"] else " "
            file.write(f"[{mark}] {task['text']}\n")


def finish(tasks, number):
    if number < 1 or number > len(tasks):
        return False
    tasks[number - 1]["done"] = True
    return True


if __name__ == "__main__":
    while True:
        tasks = load(FILENAME)
        for number, task in enumerate(tasks, 1):
            print(number, "done" if task["done"] else "to do", task["text"])
        command = input("add, finish or quit? ")
        if command == "add":
            tasks.append({"text": input("Task: "), "done": False})
        elif command == "finish":
            if not finish(tasks, int(input("Number: "))):
                print("No such task")
        elif command == "quit":
            break
        save(FILENAME, tasks)`,
    hint: "The mark takes up the first four characters, `[x] `, so `line[4:]` is the text and `line.startswith(\"[x]\")` says whether it is done. For a missing file, catch `FileNotFoundError`.",
    checks: [
      ["No file yet gives an empty list", `got = run(main=False).call("load", "nothing.txt").value
assert got == [], f"With no file, load gave {got!r}. It should be an empty list."`],
      ["Reads the tasks", `r = run(main=False, files={"t.txt": "[ ] buy milk\\n[x] sleep\\n"})
got = r.call("load", "t.txt").value
want = [{"text": "buy milk", "done": False}, {"text": "sleep", "done": True}]
assert got == want, f"I expected {want} and got {got}."`],
      ["Saves in the same form", `run(main=False).call("save", "out.txt", [{"text": "a b", "done": True}, {"text": "c", "done": False}])
assert read("out.txt").strip() == "[x] a b\\n[ ] c", f"The file held {read('out.txt')!r}."`],
      ["Finishes the right one", `r = run(main=False)
t = [{"text": "a", "done": False}, {"text": "b", "done": False}]
assert r.call("finish", t, 2).value is True, "finish should return True for number 2 of 2."
assert [x["done"] for x in t] == [False, True], "Number 2 should be done, and number 1 should not."
for n in (0, 3):
    assert r.call("finish", t, n).value is False, f"There is no number {n}, so finish should return False."`],
      ["Remembers from one step to the next", `o = run("add", "buy milk", "finish", "1", "quit").printed
assert "1 done buy milk" in o, "I added buy milk, finished number 1, and expected to see it listed as done."`]
    ] }
});
