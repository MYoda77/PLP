// All course content lives here. To add a lesson, copy a block and change the ids.
// `checks` are small pieces of Python. They can use:
//   run("typed line", ...)      runs the learner's program; gives .out (what it printed) and .vars
//   run(main=False)             same, but skips the `if __name__ == "__main__":` part
//   r.call("name", args, inputs=[...])   calls one of their functions; gives .value and .out
//   r.web()                     a new visitor to their Flask app; has .get("/"), .post("/", data={...}) and so on
//   tests("extra code")         runs their pytest tests; gives .passed, .failed and .out. The extra code goes at the end,
//                               so it can replace a function by a broken one
//   lint()                      what the style tools complain about, as [line, message] pairs
// Text in `backticks` is shown as code.
const COURSE = [
{
  id: "variables", title: "Variables and types", short: "Store values and give them names", badge: "First words",
  text: [
    "A variable is a name for a value. You create one with `=`: the name goes on the left, the value on the right. After that, Python swaps the name for the value wherever you use it.",
    "Every value has a type. Text is a string (`str`) and sits in quotes. Whole numbers are `int`, decimals are `float`, and `True` or `False` is a `bool`. The type decides what you can do: `2 + 3` is `5`, but `\"2\" + \"3\"` is `\"23\"`.",
    "`print()` shows a value on the screen. `input()` waits for someone to type a line, and always hands it back as a string, so wrap it in `int()` when you need a number. An f-string such as `f\"Hi {name}\"` drops a value into text."
  ],
  example: `name = "Ada"
year_born = 1990
year_now = 2026

age = year_now - year_born
print(f"{name} turns {age} this year")

year_now = 2030
print("In 2030:", year_now - year_born)
print("But age is still", age)`,
  note: "Step through it and watch `age`. It keeps the value it was given, even after `year_now` changes.",
  exercises: [
    { id: "variables-1", title: "Shopping total",
      task: "A shop sells apples at 3 each. Make a variable `total` that multiplies `price` by `quantity`, then print it.",
      starter: `price = 3
quantity = 4

# make total here, then print it
`,
      solution: `price = 3
quantity = 4

total = price * quantity
print(total)`,
      hint: "Multiplication in Python is `*`. You need two lines: one that creates `total`, and one that prints it.",
      checks: [
        ["There is a variable called total", `r = run()
assert "total" in r.vars, "I could not find a variable called total."`],
        ["total is price times quantity", `v = run().vars
assert "total" in v, "I could not find a variable called total."
assert v["total"] == v["price"] * v["quantity"], f"total is {v['total']!r}, but price times quantity is {v['price'] * v['quantity']}."`],
        ["The total is printed", `r = run()
assert str(r.vars.get("total")) in r.out, "Your program did not print the total."`]
      ] },
    { id: "variables-2", title: "Next birthday",
      task: "Ask for a name, then for an age. Print a sentence with the name and the age they will be next year. For `Sam` and `30`, it should mention `Sam` and `31`.",
      starter: `name = input("Your name: ")
age = input("Your age: ")

print(name, age + 1)
`,
      solution: `name = input("Your name: ")
age = int(input("Your age: "))

print(f"{name}, next year you will be {age + 1}")`,
      hint: "Run the starter code first and read the error. `input()` gave you the text `\"30\"`, not the number `30`. Which function turns text into a whole number?",
      checks: [
        ["Works for Sam, aged 30", `o = run("Sam", "30").out
assert "Sam" in o, "The name Sam should appear in what you print."
assert "31" in o, f"I expected to see 31. You printed: {o.strip()!r}"`],
        ["Works for Noor, aged 9", `o = run("Noor", "9").out
assert "Noor" in o and "10" in o, f"I expected Noor and 10. You printed: {o.strip()!r}"`]
      ] }
  ],
  quiz: [
    { q: "What does this print?", code: `print("4" + "2")`, a: ["6", "42", "An error"], c: 1, why: "Both values are strings, so `+` joins them end to end." },
    { q: "What type does `input()` give you when someone types 7?", a: ["int", "float", "str"], c: 2, why: "`input()` always returns a string. Use `int()` to convert it." },
    { q: "What is `x` at the end?", code: `x = 5
y = x
x = 8`, a: ["5", "8", "13"], c: 1, why: "The last line gives `x` a new value. `y` still holds 5." }
  ]
},
{
  id: "decisions", title: "Making decisions", short: "Choose a path with if, elif and else", badge: "Fork in the road",
  text: [
    "An `if` statement runs its block only when a condition is true. Think of a bouncer at a door: if you are on the list, you go in; otherwise, you do something else.",
    "Conditions compare values: `==` equal, `!=` different, `<`, `>`, `<=` and `>=`. One `=` stores a value and two `==` compare. Join conditions with `and`, `or` and `not`.",
    "The indentation is not decoration. The lines pushed in by four spaces are the ones that belong to the `if`. Python checks `if`, then each `elif` in order, and runs only the first one that is true. `else` catches everything left over."
  ],
  example: `temperature = 14
raining = True

if temperature > 25:
    print("T-shirt")
elif temperature > 10:
    print("Jumper")
    if raining:
        print("and an umbrella")
else:
    print("Big coat")

print("Out you go")`,
  note: "Step through it to see which lines Python skips. Then set `temperature` to 30 and step again.",
  exercises: [
    { id: "decisions-1", title: "Ticket price",
      task: "Ask for an age. Print `Free` for anyone under 5, `Child` from 5 up to and including 17, and `Adult` from 18.",
      starter: `age = int(input("Age: "))

if age < 5:
    print("Free")
# add the other two cases
`,
      solution: `age = int(input("Age: "))

if age < 5:
    print("Free")
elif age < 18:
    print("Child")
else:
    print("Adult")`,
      hint: "By the time Python reaches your `elif`, it already knows the age is 5 or more. You only need to test the upper limit.",
      checks: [
        ["Age 3 is Free, and nothing else", `o = run("3").out
assert "Free" in o, "Age 3 should print Free."
assert "Child" not in o and "Adult" not in o, "Age 3 should print only Free. Did you use a second if in place of elif?"`],
        ["Ages 5 and 17 are Child", `for a in ("5", "17"):
    o = run(a).out
    assert "Child" in o and "Adult" not in o and "Free" not in o, f"Age {a} should print only Child."`],
        ["Age 18 is Adult", `o = run("18").out
assert "Adult" in o and "Child" not in o, "Age 18 should print only Adult. Check the edge of your comparison."`]
      ] },
    { id: "decisions-2", title: "Fix the login",
      task: "This login lets the wrong people in. Someone should see `Welcome` only when both the user name is `admin` and the PIN is `1234`. Everyone else should see `Denied`.",
      starter: `user = input("User: ")
pin = input("PIN: ")

if user == "admin" or pin == "1234":
    print("Welcome")
else:
    print("Denied")
`,
      solution: `user = input("User: ")
pin = input("PIN: ")

if user == "admin" and pin == "1234":
    print("Welcome")
else:
    print("Denied")`,
      hint: "Say the condition out loud. With `or`, one correct answer is enough.",
      checks: [
        ["The right name and PIN get in", `assert "Welcome" in run("admin", "1234").out, "admin with 1234 should print Welcome."`],
        ["The right name with a wrong PIN is refused", `o = run("admin", "0000").out
assert "Denied" in o and "Welcome" not in o, "admin with 0000 should be Denied."`],
        ["A wrong name with the right PIN is refused", `o = run("guest", "1234").out
assert "Denied" in o and "Welcome" not in o, "guest with 1234 should be Denied."`]
      ] }
  ],
  quiz: [
    { q: "What does this print?", code: `n = 10
if n > 5:
    print("A")
elif n > 8:
    print("B")`, a: ["A", "B", "A and B"], c: 0, why: "Only the first true branch runs. 10 is also above 8, but Python never checks." },
    { q: "Which line checks whether `x` equals 3?", a: ["if x = 3:", "if x == 3:", "if x is equal 3:"], c: 1, why: "A single `=` stores a value. Two compare." },
    { q: "When is `a and b` true?", a: ["When both are true", "When at least one is true", "When neither is true"], c: 0, why: "`and` needs both sides. `or` needs only one." }
  ]
},
{
  id: "loops", title: "Loops", short: "Repeat work with for and while", badge: "Round and round",
  text: [
    "A loop repeats a block of code. Use `for` when you know what you are going through, such as each item in a list or each number in a range. Use `while` when you want to keep going until something changes.",
    "`range(5)` gives 0, 1, 2, 3, 4: it starts at 0 and stops before 5. `range(1, 6)` gives 1 to 5.",
    "A common pattern is the running total. Start a variable at 0 before the loop, and add to it on each pass. A `while` loop needs something inside it that will end it one day, or it runs forever. `break` leaves a loop early."
  ],
  example: `total = 0

for number in range(1, 5):
    total = total + number
    print("added", number, "total is", total)

countdown = 3
while countdown > 0:
    print(countdown)
    countdown = countdown - 1

print("Lift off")`,
  note: "Step through it and watch `total` grow. This is the easiest way to understand any loop that puzzles you.",
  exercises: [
    { id: "loops-1", title: "Times table",
      task: "Ask for a number and print its times table from 1 to 10, one result per line. For 7, the lines should contain 7, 14, 21 and so on up to 70.",
      starter: `n = int(input("Which table? "))

for i in range(10):
    print(i)
`,
      solution: `n = int(input("Which table? "))

for i in range(1, 11):
    print(n, "x", i, "=", n * i)`,
      hint: "`range(10)` starts at 0 and stops at 9. What two numbers would give you 1 to 10?",
      checks: [
        ["Prints ten lines", `lines = [l for l in run("7").printed.splitlines() if l.strip()]
assert len(lines) == 10, f"I expected 10 lines and counted {len(lines)}."`],
        ["The 7 times table is right", `lines = [l for l in run("7").printed.splitlines() if l.strip()]
assert len(lines) == 10, f"I expected 10 lines and counted {len(lines)}."
for i, l in enumerate(lines, 1):
    assert l.split()[-1] == str(7 * i), f"Line {i} should end with {7 * i}. It says: {l!r}"`],
        ["Works for the 12 times table too", `lines = [l for l in run("12").printed.splitlines() if l.strip()]
assert lines and lines[-1].split()[-1] == "120", "The last line for 12 should end with 120."`]
      ] },
    { id: "loops-2", title: "Add until zero",
      task: "Keep asking for numbers and adding them up. When someone types `0`, stop and print the total. Typing 5, 10, 2, 0 should print 17.",
      starter: `total = 0
number = int(input("Number (0 to stop): "))

# keep going while number is not 0

print("Total:", total)
`,
      solution: `total = 0
number = int(input("Number (0 to stop): "))

while number != 0:
    total = total + number
    number = int(input("Number (0 to stop): "))

print("Total:", total)`,
      hint: "Inside the loop you need two things: add `number` to `total`, then ask for the next number. If you forget to ask again, the loop never ends.",
      checks: [
        ["5, 10, 2, 0 gives 17", `o = run("5", "10", "2", "0").printed
assert "17" in o, f"I expected 17. You printed: {o.strip()!r}"`],
        ["Typing 0 straight away gives 0", `o = run("0").printed
assert "0" in o, f"I expected 0. You printed: {o.strip()!r}"`],
        ["Negative numbers count too", `o = run("8", "-3", "0").printed
assert "5" in o, f"8 and -3 should give 5. You printed: {o.strip()!r}"`]
      ] }
  ],
  quiz: [
    { q: "How many times does this print?", code: `for i in range(2, 6):
    print(i)`, a: ["4", "5", "6"], c: 0, why: "It prints 2, 3, 4 and 5. `range` stops before the second number." },
    { q: "What happens here?", code: `n = 3
while n > 0:
    print(n)`, a: ["Prints 3, 2, 1", "Prints 3 once", "Never stops"], c: 2, why: "Nothing inside the loop changes `n`, so the condition stays true." },
    { q: "What does `break` do?", a: ["Skips to the next pass", "Leaves the loop", "Ends the whole program"], c: 1, why: "The program carries on with the first line after the loop." }
  ]
},
{
  id: "collections", title: "Lists and dictionaries", short: "Keep many values together", badge: "Collector",
  text: [
    "A list keeps values in order, like a shopping list: `[\"milk\", \"eggs\"]`. Each item has a position that starts at 0, so `items[0]` is the first and `items[-1]` is the last. Add with `append()`, take away with `remove()`, and count with `len()`.",
    "A dictionary links a key to a value, like a phone book: `{\"Ada\": \"555-0101\"}`. You look things up by key, not by position. `book[\"Ada\"]` gives the number, and `book[\"Sam\"] = \"555-0102\"` adds one.",
    "Two relatives to recognise: a tuple `(3, 4)` is a list that cannot change, and a set `{1, 2, 3}` holds each value only once. Loop over a dictionary's pairs with `for key, value in book.items():`."
  ],
  example: `basket = ["milk", "eggs"]
basket.append("bread")
basket[0] = "oat milk"

prices = {"oat milk": 2, "eggs": 3, "bread": 1}

total = 0
for item in basket:
    total = total + prices[item]

prices["jam"] = 4
print("You owe", total)`,
  note: "Step through it to see the list as numbered boxes and the dictionary as pairs, changing as the code runs.",
  exercises: [
    { id: "collections-1", title: "Longest word",
      task: "Go through `words` and find the longest one. Store it in `longest` and print it. Do it with a loop, so that it works for any list.",
      starter: `words = ["sun", "elephant", "tea", "window"]
longest = ""

for word in words:
    pass  # replace this line

print(longest)
`,
      solution: `words = ["sun", "elephant", "tea", "window"]
longest = ""

for word in words:
    if len(word) > len(longest):
        longest = word

print(longest)`,
      hint: "Keep the best word so far in `longest`. On each pass, compare `len(word)` with `len(longest)` and swap if the new one wins.",
      checks: [
        ["Finds the longest word in the list", `v = run().vars
assert "longest" in v and "words" in v, "Keep the variables words and longest."
assert v["longest"] == max(v["words"], key=len), f"longest is {v['longest']!r}, but the longest word is {max(v['words'], key=len)!r}."`],
        ["Works when the list changes", `r = run(swap=('["sun", "elephant", "tea", "window"]', '["a", "bb", "hippopotamus", "ccc"]'))
assert r.vars.get("longest") == "hippopotamus", "I put a different list in, and longest was wrong. Is the answer typed in by hand?"`],
        ["Prints it", `r = run()
assert r.vars.get("longest") and r.vars["longest"] in r.out, "Print the value of longest."`]
      ] },
    { id: "collections-2", title: "Count the votes",
      task: "Build a dictionary called `counts` that says how many votes each fruit got. For the list given, it should be `{\"apple\": 3, \"pear\": 1, \"plum\": 2}`.",
      starter: `votes = ["apple", "plum", "apple", "pear", "plum", "apple"]
counts = {}

for fruit in votes:
    pass  # replace this line

print(counts)
`,
      solution: `votes = ["apple", "plum", "apple", "pear", "plum", "apple"]
counts = {}

for fruit in votes:
    if fruit in counts:
        counts[fruit] = counts[fruit] + 1
    else:
        counts[fruit] = 1

print(counts)`,
      hint: "The first time you meet a fruit, it is not in the dictionary yet, so set it to 1. After that, add 1. `if fruit in counts:` tells you which case you are in.",
      checks: [
        ["Every fruit is counted correctly", `c = run().vars.get("counts")
assert isinstance(c, dict), "counts should be a dictionary."
assert c == {"apple": 3, "pear": 1, "plum": 2}, f"counts is {c}."`],
        ["Works when the votes change", `r = run(swap=('["apple", "plum", "apple", "pear", "plum", "apple"]', '["kiwi", "kiwi", "fig"]'))
assert r.vars.get("counts") == {"kiwi": 2, "fig": 1}, f"With votes for kiwi, kiwi and fig, counts was {r.vars.get('counts')}."`]
      ] }
  ],
  quiz: [
    { q: "What is `x[1]`?", code: `x = ["a", "b", "c"]`, a: ["a", "b", "c"], c: 1, why: "Positions start at 0, so 1 is the second item." },
    { q: "Which would you use to find a phone number by name?", a: ["A list", "A dictionary", "A set"], c: 1, why: "A dictionary looks values up by key." },
    { q: "What happens if you ask a dictionary for a key it does not have, with `d[\"zoo\"]`?", a: ["You get None", "You get 0", "You get a KeyError"], c: 2, why: "Use `d.get(\"zoo\")` when you would rather have `None`." }
  ]
},
{
  id: "functions", title: "Functions", short: "Name a job and reuse it", badge: "Toolmaker",
  text: [
    "A function is a named piece of work. You define it once with `def` and call it as often as you like. The values you pass in are its parameters, and `return` sends an answer back.",
    "`return` and `print` are different. `print` shows something to a person. `return` hands a value to the rest of your program, so you can store it, add to it or pass it on. A function without a `return` gives back `None`.",
    "Variables made inside a function live only inside it. That is a feature: you can use the name `total` in ten functions and they never collide. Python also comes with modules full of ready-made functions, which you load with `import`, as in `import random`."
  ],
  example: `def add_tip(bill, percent=10):
    tip = bill * percent / 100
    return bill + tip

lunch = add_tip(20)
dinner = add_tip(50, 20)

print("Lunch:", lunch)
print("Dinner:", dinner)`,
  note: "Step through it to see the function get its own set of variables when it is called, and lose them when it returns.",
  exercises: [
    { id: "functions-1", title: "Is it even?",
      task: "Write a function `is_even(number)` that returns `True` for even numbers and `False` for odd ones.",
      starter: `def is_even(number):
    pass  # replace this line

print(is_even(4))
print(is_even(7))
`,
      solution: `def is_even(number):
    return number % 2 == 0

print(is_even(4))
print(is_even(7))`,
      hint: "`number % 2` is the remainder after dividing by 2. For even numbers it is 0. A comparison is already `True` or `False`, so you can return it directly.",
      checks: [
        ["Even numbers give True", `r = run()
for n in (0, 2, 10, 144):
    got = r.call("is_even", n).value
    assert got is not None, "Your function gave back None. Did you use print in place of return?"
    assert got is True, f"is_even({n}) gave {got!r}. It should be True."`],
        ["Odd numbers give False", `r = run()
for n in (1, 7, -3):
    got = r.call("is_even", n).value
    assert got is False, f"is_even({n}) gave {got!r}. It should be False."`]
      ] },
    { id: "functions-2", title: "Average",
      task: "Write `average(numbers)` that returns the average of a list. For an empty list, return `0`.",
      starter: `def average(numbers):
    total = 0
    # add up the numbers, then return the average

print(average([4, 8, 6]))
`,
      solution: `def average(numbers):
    if len(numbers) == 0:
        return 0
    total = 0
    for number in numbers:
        total = total + number
    return total / len(numbers)

print(average([4, 8, 6]))`,
      hint: "Deal with the empty list first, with its own `return`. Otherwise you divide by zero. The final `return` must sit outside the loop.",
      checks: [
        ["Average of 4, 8 and 6 is 6", `got = run().call("average", [4, 8, 6]).value
assert got is not None, "Your function gave back None. It needs a return."
assert got == 6, f"I got {got!r}."`],
        ["Average of 1 and 2 is 1.5", `got = run().call("average", [1, 2]).value
assert got == 1.5, f"I got {got!r}. Use / rather than //."`],
        ["An empty list gives 0", `got = run().call("average", []).value
assert got == 0 and got is not None, f"average([]) gave {got!r}."`]
      ] }
  ],
  quiz: [
    { q: "What does this print?", code: `def double(n):
    n * 2

print(double(4))`, a: ["8", "None", "An error"], c: 1, why: "The function works out 8 but never returns it." },
    { q: "When does the code inside a function run?", a: ["When Python reads the def", "When the function is called", "When the program ends"], c: 1, why: "`def` only stores the function. Calling it runs it." },
    { q: "What is `percent` here if you call `add_tip(20)`?", code: `def add_tip(bill, percent=10):`, a: ["0", "10", "An error"], c: 1, why: "10 is the default, used when you leave the argument out." }
  ]
},
{
  id: "errors", title: "Handling errors", short: "Stay standing when things go wrong", badge: "Safety net",
  text: [
    "When Python cannot do what you ask, it raises an exception and stops. The last line of the message names the problem: `ValueError`, `ZeroDivisionError`, `KeyError`. Read it first. It usually tells you what went wrong, and the line number tells you where.",
    "Some failures are normal. People type `ten` when you wanted `10`. Put the risky line in a `try` block, and say what to do about it in `except`. If the line works, Python skips the `except`.",
    "Name the error you expect, such as `except ValueError:`. A bare `except:` hides everything, including your own mistakes."
  ],
  example: `def to_number(text):
    try:
        value = int(text)
        return value
    except ValueError:
        print("Not a number:", text)
        return 0

total = 0
for text in ["12", "ten", "8"]:
    total = total + to_number(text)

print("Total:", total)`,
  note: "Step through it and watch Python jump from the `int(text)` line straight to `except` when it meets \"ten\".",
  exercises: [
    { id: "errors-1", title: "Safe division",
      task: "Write `safe_divide(a, b)` that returns `a / b`. When `b` is 0, return the text `cannot divide by zero`. Use `try` and `except`.",
      starter: `def safe_divide(a, b):
    return a / b

print(safe_divide(10, 4))
print(safe_divide(10, 0))
`,
      solution: `def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return "cannot divide by zero"

print(safe_divide(10, 4))
print(safe_divide(10, 0))`,
      hint: "Run the starter and read the last line of the error. That is the name to put after `except`.",
      checks: [
        ["10 divided by 4 is 2.5", `got = run().call("safe_divide", 10, 4).value
assert got == 2.5, f"safe_divide(10, 4) gave {got!r}."`],
        ["Dividing by zero returns the message", `got = run().call("safe_divide", 1, 0).value
assert got == "cannot divide by zero", f"safe_divide(1, 0) gave {got!r}. Return the exact text."`],
        ["Uses try and except", `import ast
assert any(isinstance(n, ast.Try) for n in ast.walk(ast.parse(source))), "This one is practice for try and except, so please use them."`]
      ] },
    { id: "errors-2", title: "Ask until it is a number",
      task: "Keep asking until someone types a whole number. Each time they get it wrong, print `Try again`. Then print the number doubled.",
      starter: `while True:
    number = int(input("A whole number: "))
    break

print(number * 2)
`,
      solution: `while True:
    try:
        number = int(input("A whole number: "))
        break
    except ValueError:
        print("Try again")

print(number * 2)`,
      hint: "Put both the `int(input(...))` line and the `break` inside `try`. If `int()` fails, Python jumps to `except` and never reaches the `break`.",
      checks: [
        ["A good answer first time", `o = run("21").printed
assert "42" in o, f"21 should print 42. You printed: {o.strip()!r}"
assert "Try again" not in o, "21 is fine, so Try again should not appear."`],
        ["Two bad answers, then a good one", `o = run("ten", "", "5").printed
assert o.count("Try again") == 2, f"I expected Try again twice and saw it {o.count('Try again')} times."
assert "10" in o, "After two bad answers I typed 5, so you should print 10."`]
      ] }
  ],
  quiz: [
    { q: "Which error does `int(\"cat\")` raise?", a: ["TypeError", "ValueError", "NameError"], c: 1, why: "A string is an acceptable type for `int()`, but this value makes no sense as a number." },
    { q: "When does the `except` block run?", a: ["Always", "Only when the matching error happens", "Only at the end"], c: 1, why: "If `try` goes well, Python skips it." },
    { q: "You see `NameError: name 'totl' is not defined`. What is the likely cause?", a: ["A misspelt variable", "A missing file", "Dividing by zero"], c: 0, why: "Python does not know the name, often because of a typo." }
  ]
},
{
  id: "calculator", project: true, title: "Calculator", short: "Project: put functions to work", badge: "Calculator built",
  text: [
    "Your first project. You will build a calculator that adds, subtracts, multiplies and divides, and that does not fall over when someone divides by zero.",
    "Real programs are built in small steps that each work. Do one step, press Check, and move on when it passes."
  ],
  steps: [
    "In `calculate`, return `a + b` when `op` is `\"+\"`.",
    "Add `-`, `*` and `/` with `elif`.",
    "Dividing by zero should return the text `Cannot divide by zero`.",
    "Any other sign should return `Unknown operation`.",
    "Press Run and use your calculator. The last block asks for the numbers."
  ],
  exercises: [
    { id: "calculator-1", title: "Build the calculator", points: 40,
      task: "Finish the function. The part under `if __name__ == \"__main__\":` runs when you press Run, and is skipped when your code is being checked.",
      starter: `def calculate(a, op, b):
    pass  # start here


if __name__ == "__main__":
    first = float(input("First number: "))
    sign = input("+ - * or /: ")
    second = float(input("Second number: "))
    print(calculate(first, sign, second))
`,
      solution: `def calculate(a, op, b):
    if op == "+":
        return a + b
    elif op == "-":
        return a - b
    elif op == "*":
        return a * b
    elif op == "/":
        if b == 0:
            return "Cannot divide by zero"
        return a / b
    else:
        return "Unknown operation"


if __name__ == "__main__":
    first = float(input("First number: "))
    sign = input("+ - * or /: ")
    second = float(input("Second number: "))
    print(calculate(first, sign, second))`,
      hint: "It is one long `if` / `elif` / `else` on `op`. Inside the `/` branch, check `b == 0` before you divide.",
      checks: [
        ["Adds", `got = run(main=False).call("calculate", 2, "+", 3).value
assert got is not None, "calculate gave back None. Use return."
assert got == 5, f"2 + 3 gave {got!r}."`],
        ["Subtracts, multiplies and divides", `r = run(main=False)
for a, op, b, want in ((9, "-", 4, 5), (6, "*", 7, 42), (9, "/", 2, 4.5)):
    got = r.call("calculate", a, op, b).value
    assert got == want, f"{a} {op} {b} gave {got!r}. It should be {want}."`],
        ["Survives dividing by zero", `got = run(main=False).call("calculate", 5, "/", 0).value
assert got == "Cannot divide by zero", f"5 / 0 gave {got!r}."`],
        ["Refuses unknown signs", `got = run(main=False).call("calculate", 5, "?", 1).value
assert got == "Unknown operation", f"5 ? 1 gave {got!r}."`]
      ] }
  ],
  extra: "Keep going: let people carry on calculating until they type `quit`, or add `**` for powers."
},
{
  id: "guessing", project: true, title: "Number guessing game", short: "Project: a complete game", badge: "Game maker",
  text: [
    "The computer picks a secret number from 1 to 20, and the player tries to find it. After each guess, the game says whether to go higher or lower.",
    "This uses everything from the level: variables, decisions, a loop, a function, and `import random` for the secret."
  ],
  steps: [
    "In `play`, start a counter called `guesses` at 0.",
    "Loop: ask for a guess, turn it into a number, and add 1 to `guesses`.",
    "Print `Higher` when the secret is bigger than the guess, and `Lower` when it is smaller.",
    "When the guess is right, print `Got it` and return `guesses`.",
    "If someone types something that is not a number, print `Numbers only` and do not count it."
  ],
  exercises: [
    { id: "guessing-1", title: "Build the game", points: 40,
      task: "Write `play(secret)`. It runs one game and returns how many guesses it took. Then press Run and play it.",
      starter: `import random


def play(secret):
    pass  # start here


if __name__ == "__main__":
    print("I am thinking of a number from 1 to 20.")
    score = play(random.randint(1, 20))
    print("Guesses:", score)
`,
      solution: `import random


def play(secret):
    guesses = 0
    while True:
        try:
            guess = int(input("Your guess: "))
        except ValueError:
            print("Numbers only")
            continue
        guesses = guesses + 1
        if guess < secret:
            print("Higher")
        elif guess > secret:
            print("Lower")
        else:
            print("Got it")
            return guesses


if __name__ == "__main__":
    print("I am thinking of a number from 1 to 20.")
    score = play(random.randint(1, 20))
    print("Guesses:", score)`,
      hint: "Use `while True:` and leave with `return guesses` when the guess is right. For step 5, put the `int(input(...))` line in `try`, and use `continue` in `except` to go straight to the next pass.",
      checks: [
        ["A correct first guess wins", `r = run(main=False).call("play", 7, inputs=["7"])
assert "Got it" in r.out, "When the secret is 7 and I guess 7, print Got it."`],
        ["Says Higher and Lower", `r = run(main=False).call("play", 7, inputs=["3", "12", "7"])
p = r.out
assert "Higher" in p and "Lower" in p, "For a secret of 7, I guessed 3 and then 12. I expected Higher and then Lower."
assert p.index("Higher") < p.index("Lower"), "Higher and Lower are the wrong way round."`],
        ["Returns the number of guesses", `r = run(main=False).call("play", 7, inputs=["3", "12", "7"])
assert r.value == 3, f"That took 3 guesses, but play returned {r.value!r}."`],
        ["Ignores answers that are not numbers", `r = run(main=False).call("play", 7, inputs=["cat", "7"])
assert "Numbers only" in r.out, "I typed cat and expected Numbers only."
assert r.value == 1, f"cat should not count as a guess. play returned {r.value!r}."`]
      ] }
  ],
  extra: "Keep going: limit the player to 5 guesses, or let them choose how big the range is."
}
];

// The rest of the plan, from the original documents. Shown on the roadmap.
const ROADMAP = [
  { level: "Advanced", topics: ["Pandas and Matplotlib", "scikit-learn", "REST APIs", "Async programming", "Profiling", "TensorFlow and PyTorch"] },
  { level: "Expert", topics: ["Deep learning", "Language and vision models", "Data engineering", "FastAPI microservices", "Python internals", "Design patterns"] }
];
