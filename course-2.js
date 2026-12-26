// Second half of the Beginner level: seven lessons and the final test. Same shape as course.js.
// Extra fields used here: `files` puts text files in the folder before a program runs,
// `samples` shows code that does not run in the page, `pass` is the pass mark of a longer quiz.
// Checks can also use read("name") for a file the program wrote, and run(..., files={"name": "text"}).
COURSE.push(
{
  id: "strings", title: "More with strings", short: "Slice, clean and rebuild text", badge: "Wordsmith",
  text: [
    "A string is a row of characters, and you can pick out parts of it just as you do with a list. `word[0]` is the first character and `word[-1]` the last. A slice takes a range: `word[0:3]` gives characters 0, 1 and 2. Leave a side empty to go all the way: `word[3:]`.",
    "Strings cannot be changed in place. Methods such as `strip()` (removes spaces at the ends), `lower()`, `upper()`, `title()` and `replace(old, new)` give you a new string, so store the result.",
    "`split()` cuts a string into a list, at spaces or at whatever you name: `\"a,b\".split(\",\")`. `join()` does the reverse: `\"-\".join([\"a\", \"b\"])` gives `a-b`. To test for a piece of text, use `in`, `startswith()` or `endswith()`."
  ],
  example: `messy = "  grace hopper  "

clean = messy.strip()
name = clean.title()
parts = name.split()

first = parts[0]
last = parts[1]
initials = first[0] + last[0]

print(name)
print(initials)
print("-".join(parts).lower())
print(last[:3], last[3:], last[::-1])`,
  note: "Step through it and watch each new string appear, while `messy` stays exactly as it was. The last line shows a trick: `[::-1]` reverses.",
  exercises: [
    { id: "strings-1", title: "Email slicer",
      task: "Ask for an email address. Print the user name on the first line and the domain on the second. For `ada@lovelace.org`, print `ada` and then `lovelace.org`. Ignore any spaces typed at the ends.",
      starter: `email = input("Email: ")

# split it at the @ sign, then print both parts
`,
      solution: `email = input("Email: ").strip()

user, domain = email.split("@")
print(user)
print(domain)`,
      hint: "`email.split(\"@\")` gives a list with two items. `strip()` removes the spaces, and has to come before you split.",
      checks: [
        ["Works for ada@lovelace.org", `lines = run("ada@lovelace.org").printed.split("\\n")
assert lines[0] == "ada", f"The first line should be ada. It is {lines[0]!r}."
assert len(lines) > 1 and lines[1] == "lovelace.org", "The second line should be lovelace.org."`],
        ["Ignores spaces at the ends", `lines = run("  sam@mail.example  ").printed.split("\\n")
assert lines[:2] == ["sam", "mail.example"], f"I typed spaces around the address. Your lines were {lines[:2]}."`]
      ] },
    { id: "strings-2", title: "Palindromes",
      task: "Write `is_palindrome(text)`. It returns `True` when the text reads the same backwards. Ignore capitals and spaces, so `Never odd or even` counts.",
      starter: `def is_palindrome(text):
    return text == text[::-1]

print(is_palindrome("level"))
print(is_palindrome("Never odd or even"))
`,
      solution: `def is_palindrome(text):
    text = text.lower().replace(" ", "")
    return text == text[::-1]

print(is_palindrome("level"))
print(is_palindrome("Never odd or even"))`,
      hint: "Clean the text before you compare. `replace(\" \", \"\")` removes every space.",
      checks: [
        ["level is one, python is not", `r = run()
assert r.call("is_palindrome", "level").value is True, "level should give True."
assert r.call("is_palindrome", "python").value is False, "python should give False."`],
        ["Capitals are ignored", `assert run().call("is_palindrome", "Anna").value is True, "Anna should give True."`],
        ["Spaces are ignored", `assert run().call("is_palindrome", "Never odd or even").value is True, "Never odd or even should give True."`]
      ] }
  ],
  quiz: [
    { q: "What does this print?", code: `s = "python"
print(s[1:4])`, a: ["pyt", "yth", "ytho"], c: 1, why: "It starts at position 1 and stops before position 4." },
    { q: "What is `name` at the end?", code: `name = "ada"
name.upper()`, a: ["ada", "ADA", "Ada"], c: 0, why: "`upper()` gives back a new string, and this code never stores it." },
    { q: "What does `\"a b c\".split()` give?", a: ["The string abc", "A list of three strings", "An error"], c: 1, why: "With nothing in the brackets, `split()` cuts at spaces." }
  ]
},
{
  id: "files", title: "Working with files", short: "Save things and read them back", badge: "Archivist",
  text: [
    "Variables vanish when a program ends. A file stays. You open one with `open(name, mode)`: `\"r\"` reads, `\"w\"` writes from scratch and erases what was there, and `\"a\"` adds to the end.",
    "Always open files with `with`. It closes the file for you when the block ends, even if something goes wrong halfway. An unclosed file may lose its last lines.",
    "`write()` does not start a new line by itself, so add `\\n`. When you read, looping over the file gives you one line at a time, each still carrying its `\\n`. `strip()` removes it. In this page every run starts in an empty folder, apart from files an exercise gives you."
  ],
  example: String.raw`with open("shopping.txt", "w") as file:
    file.write("milk\n")
    file.write("eggs\n")

with open("shopping.txt", "a") as file:
    file.write("bread\n")

items = []
with open("shopping.txt") as file:
    for line in file:
        items.append(line.strip())

print(items)
print(len(items), "things to buy")`,
  note: "Run it, then change the `\"a\"` to `\"w\"` and run it again. Two items disappear.",
  exercises: [
    { id: "files-1", title: "Write a diary",
      task: "Ask for three lines, one after another, and save them in `diary.txt`, each on its own line.",
      starter: `with open("diary.txt", "w") as file:
    line = input("Dear diary: ")
    file.write(line)
`,
      solution: String.raw`with open("diary.txt", "w") as file:
    for number in range(3):
        line = input("Dear diary: ")
        file.write(line + "\n")`,
      hint: "Put the `input()` and the `write()` in a loop that runs three times, inside the `with`. Add `\"\\n\"` to each line.",
      checks: [
        ["Creates diary.txt", `run("one", "two", "three")
read("diary.txt")`],
        ["Holds the three lines", `run("sun", "rain", "snow")
got = read("diary.txt").split()
assert got == ["sun", "rain", "snow"], f"I typed sun, rain, snow. The file holds {read('diary.txt')!r}."`]
      ] },
    { id: "files-2", title: "Add up the scores",
      files: { "scores.txt": "Ada 12\nSam 7\nNoor 15\n" },
      task: "The file `scores.txt` holds a name and a score on each line. Add up the scores and print the total. Write it so that it works for any number of lines.",
      starter: `total = 0

with open("scores.txt") as file:
    for line in file:
        print(line)

print("Total:", total)
`,
      solution: `total = 0

with open("scores.txt") as file:
    for line in file:
        name, score = line.split()
        total = total + int(score)

print("Total:", total)`,
      hint: "`line.split()` gives a list with the name and the score. The score is still text, so use `int()`.",
      checks: [
        ["The total is 34", `r = run()
assert "34" in r.printed, "12, 7 and 15 make 34, and I did not see 34."`],
        ["Works with a different file", `r = run(files={"scores.txt": "Kim 100\\nLee 23\\n"})
assert "123" in r.printed, "I put other scores in the file, 100 and 23, and did not see 123."`]
      ] }
  ],
  quiz: [
    { q: "A file has 100 lines. You open it with `\"w\"` and write one line. How many lines does it have now?", a: ["1", "100", "101"], c: 0, why: "`\"w\"` empties the file first. Use `\"a\"` to add." },
    { q: "Why use `with open(...)`?", a: ["It is faster", "It closes the file for you", "It creates a backup"], c: 1, why: "The file is closed when the block ends, even after an error." },
    { q: "What happens if you open a missing file with `\"r\"`?", a: ["Python creates it", "You get an empty string", "You get a FileNotFoundError"], c: 2, why: "Reading needs the file to exist. `\"w\"` and `\"a\"` create it." }
  ]
},
{
  id: "solving", title: "Solving problems", short: "Turn a puzzle into small steps", badge: "Puzzle solver",
  text: [
    "Knowing the language is half of programming. The other half is getting from a problem to a plan. When you are stuck, stop typing and work through one small example by hand. How did you find the answer? Those steps are your program.",
    "Write the steps as comments first, then fill in the code under each. Solve the easy case, run it, and add the next case. A program that does half the job correctly beats one that does nothing yet.",
    "Then try to break it. What about an empty list, a zero, a negative number? `assert` writes such a test into your code: `assert double(4) == 8` does nothing when it is true, and stops with an `AssertionError` when it is not."
  ],
  example: `# Problem: find the second largest number.
# By hand: keep the best two seen so far, and go through the list once.

def second_largest(numbers):
    best = None
    second = None
    for n in numbers:
        if best is None or n > best:
            second = best     # the old best moves down
            best = n
        elif second is None or n > second:
            second = n
    return second

print(second_largest([4, 9, 2, 7]))

assert second_largest([1, 2]) == 1
assert second_largest([5, 5]) == 5
print("All tests passed")`,
  note: "Step through it and watch `best` and `second` trade places. Then change one of the tests so that it is wrong, and run it.",
  exercises: [
    { id: "solving-1", title: "FizzBuzz",
      task: "A classic interview question. Print the numbers from 1 to 30, one per line. For multiples of 3, print `Fizz` in place of the number. For multiples of 5, print `Buzz`. For multiples of both, print `FizzBuzz`.",
      starter: `# 1. go through the numbers 1 to 30
# 2. decide what to print for each one

for n in range(1, 31):
    if n % 3 == 0:
        print("Fizz")
    else:
        print(n)
`,
      solution: `for n in range(1, 31):
    if n % 3 == 0 and n % 5 == 0:
        print("FizzBuzz")
    elif n % 3 == 0:
        print("Fizz")
    elif n % 5 == 0:
        print("Buzz")
    else:
        print(n)`,
      hint: "Only the first true branch runs. If you test for 3 first, 15 never reaches the test for both. Which case has to come first?",
      checks: [
        ["Prints 30 lines", `lines = run().printed.split()
assert len(lines) == 30, f"I expected 30 lines and counted {len(lines)}."`],
        ["Fizz and Buzz are in the right places", `lines = run().printed.split()
for n in (3, 5, 9, 10, 7):
    want = "Fizz" if n % 3 == 0 else "Buzz" if n % 5 == 0 else str(n)
    assert len(lines) >= n and lines[n - 1] == want, f"Line {n} should be {want}."`],
        ["15 and 30 are FizzBuzz", `lines = run().printed.split()
assert len(lines) == 30 and lines[14] == lines[29] == "FizzBuzz", "Lines 15 and 30 should be FizzBuzz."`]
      ] },
    { id: "solving-2", title: "Find the bug",
      task: "This function should return the smallest number in a list, but one of its tests fails. Run it, find out why, and fix the function. Leave the tests as they are.",
      starter: `def smallest(numbers):
    result = 0
    for n in numbers:
        if n < result:
            result = n
    return result


assert smallest([-3, 4, -8]) == -8
assert smallest([7, 5, 9]) == 5
print("All tests passed")
`,
      solution: `def smallest(numbers):
    result = numbers[0]
    for n in numbers:
        if n < result:
            result = n
    return result


assert smallest([-3, 4, -8]) == -8
assert smallest([7, 5, 9]) == 5
print("All tests passed")`,
      hint: "Step through it with the second list. What is `result` before the loop starts, and can any number in the list be smaller than that?",
      checks: [
        ["Both tests pass", `assert "All tests passed" in run().printed, "I did not see All tests passed."`],
        ["Works for other lists", `r = run()
for nums in ([3], [10, 20, 30], [6, 2, 2, 8], [0, -1]):
    got = r.call("smallest", nums).value
    assert got == min(nums), f"smallest({nums}) gave {got!r}. It should be {min(nums)}."`]
      ] }
  ],
  quiz: [
    { q: "You are stuck on a problem. What is a good first move?", a: ["Type until something works", "Work through a small example by hand", "Start again in another language"], c: 1, why: "The steps you take by hand are usually the steps of the program." },
    { q: "What does `assert 2 + 2 == 5` do?", a: ["Prints False", "Nothing", "Stops with an AssertionError"], c: 2, why: "An `assert` is silent when true and stops the program when false." },
    { q: "Which list is most likely to reveal a bug in a function that finds an average?", a: ["[1, 2, 3]", "[]", "[4, 5, 6]"], c: 1, why: "Edge cases find bugs. An empty list means dividing by zero." }
  ]
},
{
  id: "comprehensions", title: "Comprehensions and lambda", short: "Say more with one line", badge: "One-liner",
  text: [
    "You have often written this pattern: start an empty list, loop, append. A list comprehension does it in one line. `[n * 2 for n in numbers]` reads as: give me `n * 2`, for each `n` in `numbers`.",
    "Add an `if` at the end to keep only some items: `[n for n in numbers if n > 10]`. Dictionaries work too: `{word: len(word) for word in words}`. If a comprehension grows hard to read, go back to a loop.",
    "A `lambda` is a tiny function without a name: `lambda n: n * 2`. It is handy when another function wants one. `sorted()`, `max()` and `min()` take a `key`, a function that says what to compare. `sorted(words, key=lambda w: w[-1])` sorts by last letter."
  ],
  example: `people = [("Ada", 36), ("Sam", 9), ("Noor", 21)]

adults = [name for name, age in people if age >= 18]
print(adults)

ages = {name: age for name, age in people}
print(ages["Sam"])

by_age = sorted(people, key=lambda person: person[1])
print(by_age)

oldest = max(people, key=lambda person: person[1])
print("Oldest:", oldest[0])`,
  note: "Try changing the key to `len(person[0])` in the `sorted` line, which sorts by the length of the name.",
  exercises: [
    { id: "comprehensions-1", title: "Shrink the loop",
      task: "This loop collects the squares of the even numbers. Replace it with a single list comprehension, and keep the name `squares`.",
      starter: `numbers = [1, 2, 3, 4, 5, 6]

squares = []
for n in numbers:
    if n % 2 == 0:
        squares.append(n * n)

print(squares)
`,
      solution: `numbers = [1, 2, 3, 4, 5, 6]

squares = [n * n for n in numbers if n % 2 == 0]

print(squares)`,
      hint: "The order is: what you want, then `for`, then `if`. All inside square brackets.",
      checks: [
        ["squares is [4, 16, 36]", `got = run().vars.get("squares")
assert got == [4, 16, 36], f"squares is {got!r}."`],
        ["Uses a list comprehension and no loop", `import ast
nodes = list(ast.walk(ast.parse(source)))
assert any(isinstance(n, ast.ListComp) for n in nodes), "I could not find a list comprehension."
assert not any(isinstance(n, ast.For) for n in nodes), "The old for loop is still there."`]
      ] },
    { id: "comprehensions-2", title: "Cheapest first",
      task: "Write `cheapest(products, limit)`. `products` is a list of pairs such as `(\"tea\", 3)`. Return the names of the products that cost `limit` or less, cheapest first.",
      starter: `products = [("cake", 5), ("tea", 3), ("lobster", 40), ("water", 1)]

def cheapest(products, limit):
    pass  # replace this line

print(cheapest(products, 10))
`,
      solution: `products = [("cake", 5), ("tea", 3), ("lobster", 40), ("water", 1)]

def cheapest(products, limit):
    in_order = sorted(products, key=lambda product: product[1])
    return [name for name, price in in_order if price <= limit]

print(cheapest(products, 10))`,
      hint: "Two steps. First sort the pairs by price, with a `key` that picks out item 1. Then use a comprehension to keep the names of those within the limit.",
      checks: [
        ["Gives water, tea, cake for a limit of 10", `r = run()
got = r.call("cheapest", [("cake", 5), ("tea", 3), ("lobster", 40), ("water", 1)], 10).value
assert got is not None, "Your function gave back None. It needs a return."
assert got == ["water", "tea", "cake"], f"I got {got!r}."`],
        ["Something at exactly the limit counts", `got = run().call("cheapest", [("b", 2), ("a", 9)], 9).value
assert got == ["b", "a"], f"With prices 2 and 9 and a limit of 9, I got {got!r}."`],
        ["Nothing affordable gives an empty list", `got = run().call("cheapest", [("car", 900)], 5).value
assert got == [], f"I expected an empty list and got {got!r}."`]
      ] }
  ],
  quiz: [
    { q: "What does this print?", code: `print([n + 1 for n in range(3)])`, a: ["[0, 1, 2]", "[1, 2, 3]", "[1, 2, 3, 4]"], c: 1, why: "`range(3)` is 0, 1, 2, and each gets 1 added." },
    { q: "What does this print?", code: `print(max(["fig", "banana", "kiwi"], key=len))`, a: ["kiwi", "banana", "6"], c: 1, why: "`key=len` compares lengths, but `max` still gives back the item." },
    { q: "Which is the same as `lambda x: x + 1`?", a: ["def f(x): return x + 1", "x = x + 1", "print(x + 1)"], c: 0, why: "A lambda returns the value of its one expression." }
  ]
},
{
  id: "library", title: "The standard library", short: "Use what comes in the box", badge: "Batteries included",
  text: [
    "Python arrives with around 200 modules ready to import. Before you write something general, check whether it exists. `import math` gives you `math.sqrt()` and `math.pi`. `from random import choice` brings in a single name.",
    "Some to know early: `random` for chance, `datetime` for dates, `math` and `statistics` for numbers, `json` for saving lists and dictionaries as text, `csv` for spreadsheet files, `pathlib` for files and folders, and `collections` for `Counter`, which counts things.",
    "To find out what a module offers, read its page at docs.python.org. You do not need to memorise any of it. Even professionals look things up all day."
  ],
  example: `import json
import math
import statistics
from collections import Counter
from datetime import date

print(math.sqrt(81), round(math.pi, 2))
print(statistics.mean([4, 8, 9]))

letters = Counter("mississippi")
print(letters.most_common(2))

landing = date(1969, 7, 20)
print(landing.strftime("%A %d %B %Y"))
print((date(1969, 7, 24) - landing).days, "days later they were home")

text = json.dumps({"name": "Ada", "scores": [9, 7]})
print(text)
print(json.loads(text)["scores"])`,
  note: "Seven tools in one go. Change the date to your birthday to find out which day of the week it was.",
  exercises: [
    { id: "library-1", title: "Days between",
      task: "Write `days_between(first, second)`. Both are text such as `2026-01-31`. Return how many days lie between them, as a positive number whichever comes first.",
      starter: `from datetime import date

def days_between(first, second):
    a = date.fromisoformat(first)
    # do the same for second, then subtract

print(days_between("2026-01-01", "2026-01-31"))
`,
      solution: `from datetime import date

def days_between(first, second):
    a = date.fromisoformat(first)
    b = date.fromisoformat(second)
    return abs((b - a).days)

print(days_between("2026-01-01", "2026-01-31"))`,
      hint: "Subtracting two dates gives a time difference, and its `.days` is a number. `abs()` turns a negative number into a positive one.",
      checks: [
        ["1 to 31 January is 30 days", `got = run().call("days_between", "2026-01-01", "2026-01-31").value
assert got is not None, "Your function gave back None. It needs a return."
assert got == 30, f"I got {got!r}."`],
        ["The order does not matter", `got = run().call("days_between", "2026-03-10", "2026-03-01").value
assert got == 9, f"With the later date first, I got {got!r}. It should be 9."`],
        ["Leap years are handled", `got = run().call("days_between", "2024-02-28", "2024-03-01").value
assert got == 2, f"2024 has a 29 February, so this should be 2. I got {got!r}."`]
      ] },
    { id: "library-2", title: "Most common word",
      task: "Write `top_word(text)` that returns the word used most often, in lower case. Ignore capitals. Let `Counter` do the counting.",
      starter: `from collections import Counter

def top_word(text):
    pass  # replace this line

print(top_word("The cat saw the dog and the dog ran"))
`,
      solution: `from collections import Counter

def top_word(text):
    counts = Counter(text.lower().split())
    return counts.most_common(1)[0][0]

print(top_word("The cat saw the dog and the dog ran"))`,
      hint: "`Counter(a_list)` counts the items. `most_common(1)` gives a list with one pair, such as `[(\"the\", 3)]`. You want the first item of the first pair.",
      checks: [
        ["Finds the in the example", `got = run().call("top_word", "The cat saw the dog and the dog ran").value
assert got == "the", f"I got {got!r}. It should be the text the."`],
        ["Capitals do not split the count", `got = run().call("top_word", "a a Go go GO").value
assert got == "go", f"In a a Go go GO, go wins 3 to 2. I got {got!r}."`]
      ] }
  ],
  quiz: [
    { q: "Which module would you use to save a dictionary as text?", a: ["math", "json", "random"], c: 1, why: "`json.dumps()` makes text and `json.loads()` turns it back." },
    { q: "After `from math import sqrt`, how do you call it?", a: ["sqrt(9)", "math.sqrt(9)", "import.sqrt(9)"], c: 0, why: "`from` brings in the name itself, so there is no `math.` in front." },
    { q: "What is `Counter(\"hello\")[\"l\"]`?", a: ["1", "2", "3"], c: 1, why: "There are two of the letter l." }
  ]
},
{
  id: "style", title: "Tidy code", short: "Write for the next reader, usually you", badge: "Neat hands",
  text: [
    "Code is read far more often than it is written. PEP 8 is Python's style guide, and following it makes your code look familiar to everyone.",
    "The rules that matter most: four spaces for each level; `lower_case_names` for variables and functions, `CAPITALS` for values that never change; spaces around `=` and other operators; two blank lines before a function; and lines under 80 characters.",
    "Names do more than comments. `days_left` needs no explanation and `d` always will. Keep comments for the why, since the code already says the what. Tools such as Black can do the formatting for you once you work on your own computer."
  ],
  example: `# Hard to read
def F(L,t):
    x=0
    for i in L:
        if i>t: x+=1
    return x

print(F([12, 45, 8, 30], 20))


# The same thing, easy to read
PASS_MARK = 20


def count_passes(scores, pass_mark):
    passes = 0
    for score in scores:
        if score > pass_mark:
            passes += 1
    return passes


print(count_passes([12, 45, 8, 30], PASS_MARK))`,
  note: "Both halves do the same work. Which one would you rather find a bug in? `passes += 1` is short for `passes = passes + 1`.",
  exercises: [
    { id: "style-1", title: "Tidy this up",
      task: "This program works but is unpleasant to read. Rename `CalcTotal` to `total_price`, give the one-letter names proper lower-case ones, indent by four spaces, and put spaces around `=`, `*` and `+`. It must still print the same thing.",
      starter: `def CalcTotal(P,Q):
  T=0
  for i in range(len(P)):
    T=T+P[i]*Q[i]
  return T

print(CalcTotal([3,5],[2,4]))
`,
      solution: `def total_price(prices, quantities):
    total = 0
    for i in range(len(prices)):
        total = total + prices[i] * quantities[i]
    return total


print(total_price([3, 5], [2, 4]))`,
      hint: "Do one thing at a time and press Run after each, so that you notice at once if something breaks. `i` is a fine name for a position in a loop, so it may stay.",
      checks: [
        ["Still works, as total_price", `r = run()
assert "26" in r.printed, "It should still print 26."
got = r.call("total_price", [10, 1], [3, 5]).value
assert got == 35, f"total_price([10, 1], [3, 5]) gave {got!r}. It should be 35."`],
        ["Names are lower case and say something", `import ast
names = {n.arg for n in ast.walk(ast.parse(source)) if isinstance(n, ast.arg)} | {n.id for n in ast.walk(ast.parse(source)) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)}
bad = sorted(n for n in names if n != n.lower() or (len(n) < 2 and n not in "ijk"))
assert not bad, "These names could be better: " + ", ".join(bad) + "."`],
        ["Indented by fours", `for i, l in enumerate(source.splitlines(), 1):
    assert not l.strip() or (len(l) - len(l.lstrip())) % 4 == 0, f"Line {i} is not indented by a multiple of four spaces."`],
        ["Spaces around operators", `import io, tokenize
depth = 0
for t in tokenize.generate_tokens(io.StringIO(source).readline):
    if t.string in "([{" and t.string: depth += 1
    elif t.string in ")]}" and t.string: depth -= 1
    elif t.type == tokenize.OP and (t.string in ("+", "*", "+=") or t.string == "=" and depth == 0):
        a, b = t.start[1], t.end[1]
        assert t.line[a - 1] == " " and t.line[b:b + 1] == " ", f"Line {t.start[0]} needs a space on each side of {t.string}"`]
      ] }
  ],
  quiz: [
    { q: "Which name fits PEP 8 for a variable?", a: ["UserName", "user_name", "USERname"], c: 1, why: "Variables and functions are lower case, with underscores between words." },
    { q: "Which comment is worth keeping?", a: ["# add 1 to x", "# x is a variable", "# the API counts from 1, not 0"], c: 2, why: "It explains why the code is as it is. The others repeat what you can see." },
    { q: "What is `MAX_TRIES = 3` telling a reader?", a: ["The value is not meant to change", "It is a function", "It is an error"], c: 0, why: "Capitals mark a constant. Python does not enforce it. It is a promise between people." }
  ]
},
{
  id: "packages", title: "Packages and environments", short: "Get set up on your own computer", badge: "Ready for launch",
  text: [
    "Beyond the standard library there are hundreds of thousands of packages that other people have written, on a site called PyPI. A tool named `pip` installs them. This lesson is for your own computer, so there is nothing to run here. Get Python from python.org if you have not yet.",
    "Two projects may need different versions of the same package. A virtual environment solves that: it is a folder with its own Python and its own packages, one for each project. The tool that makes them, `venv`, comes with Python.",
    "Two packages you will meet soon are NumPy, for fast work on lots of numbers, and Pandas, for tables. With both you act on a whole column at once, with no loop."
  ],
  samples: [
    { title: "Make and use an environment", text: "Type these in a terminal, inside your project's folder. Where there are two versions, use the one for your system. Once the environment is active, your prompt starts with (.venv).",
      code: `python3 -m venv .venv          (on Windows: py -m venv .venv)

source .venv/bin/activate      (Mac and Linux)
.venv\\Scripts\\activate         (Windows)

pip install numpy pandas
pip freeze > requirements.txt
deactivate` },
    { title: "First look at NumPy", python: true, text: "An array is like a list, except that arithmetic applies to every item.",
      code: `import numpy as np

prices = np.array([3, 5, 8])
print(prices * 2)
print(prices.mean())`, out: `[ 6 10 16]
5.333333333333333` },
    { title: "First look at Pandas", python: true, text: "A DataFrame is a table. Here it totals the sales of each item, a job that took you a loop and a dictionary before.",
      code: `import pandas as pd

sales = pd.DataFrame({
    "item": ["tea", "cake", "tea"],
    "amount": [3, 5, 4],
})
print(sales.groupby("item")["amount"].sum())`, out: `item
cake    5
tea     7
Name: amount, dtype: int64` }
  ],
  exercises: [],
  quiz: [
    { q: "Why give each project its own virtual environment?", a: ["It makes Python faster", "So that their packages cannot clash", "Python requires it"], c: 1, why: "Each project keeps the versions it needs." },
    { q: "Which command creates an environment in a folder called .venv?", a: ["pip install .venv", "python3 -m venv .venv", "activate .venv"], c: 1, why: "`-m venv` runs the venv module, and `.venv` is the folder it makes." },
    { q: "What is `requirements.txt` for?", a: ["It lists the packages a project needs", "It holds your passwords", "It is the program itself"], c: 0, why: "Someone else can then run `pip install -r requirements.txt` to get the same set." },
    { q: "With a NumPy array `a`, what does `a * 2` do?", a: ["Repeats the array twice", "Doubles every item", "Raises an error"], c: 1, why: "A plain list would be repeated. An array does the arithmetic on each item." }
  ]
},
{
  id: "final-test", test: true, title: "Final test", short: "Fourteen questions on the whole level", badge: "Beginner level passed", pass: 11,
  text: [
    "This covers everything on the path. You need 11 out of 14 to pass, and you can take it as often as you like.",
    "Try to answer from your head, without running the code. If a question trips you up, that lesson is worth another visit."
  ],
  exercises: [],
  quiz: [
    { q: "What does this print?", code: `print(7 // 2, 7 % 2)`, a: ["3 1", "3.5 1", "4 0"], c: 0, why: "`//` divides and rounds down. `%` is the remainder." },
    { q: "Why does this fail?", code: `age = input("Age: ")
print(age + 1)`, a: ["age is a string", "print needs quotes", "age is a reserved word"], c: 0, why: "`input()` returns text. Convert it with `int()`." },
    { q: "What does this print?", code: `x = 7
if x > 10:
    print("big")
elif x > 5:
    print("medium")
else:
    print("small")`, a: ["big", "medium", "small"], c: 1, why: "7 is not above 10, but it is above 5." },
    { q: "What does this print?", code: `total = 0
for n in range(1, 4):
    total += n
print(total)`, a: ["3", "6", "10"], c: 1, why: "It adds 1, 2 and 3." },
    { q: "What does this print?", code: `a = [1, 2]
b = a
b.append(3)
print(a)`, a: ["[1, 2]", "[1, 2, 3]", "[3]"], c: 1, why: "`b = a` does not copy the list. Both names point to the same one. Use `a.copy()` for a copy." },
    { q: "How do you add the key `\"kiwi\"` with the value 2 to a dictionary `d`?", a: ["d.append(\"kiwi\", 2)", "d[\"kiwi\"] = 2", "d + {\"kiwi\"}"], c: 1, why: "Assigning to a key adds it, or replaces its value." },
    { q: "What does this print?", code: `def add(a, b=5):
    return a + b

print(add(2))`, a: ["2", "7", "An error"], c: 1, why: "`b` falls back to its default, 5." },
    { q: "What does this print?", code: `try:
    print(10 / 0)
except ZeroDivisionError:
    print("oops")
print("done")`, a: ["oops, then done", "Only oops", "An error message"], c: 0, why: "The error is caught, and the program carries on." },
    { q: "What does this print?", code: `word = "notebook"
print(word[:4].upper())`, a: ["NOTE", "NOTEB", "BOOK"], c: 0, why: "The slice takes characters 0 to 3." },
    { q: "Which mode adds to the end of a file and keeps what is there?", a: ["\"r\"", "\"w\"", "\"a\""], c: 2, why: "`\"a\"` appends. `\"w\"` would erase the file first." },
    { q: "What does this print?", code: `print([len(w) for w in ["hi", "there"] if len(w) > 2])`, a: ["[2, 5]", "[5]", "['there']"], c: 1, why: "Only `there` is longer than 2, and the list holds lengths, not words." },
    { q: "What does `sorted(people, key=lambda p: p[1])` sort by?", a: ["The first item of each pair", "The second item of each pair", "The length of each pair"], c: 1, why: "Positions start at 0, so `p[1]` is the second." },
    { q: "You want to know which day of the week a date falls on. Where do you look first?", a: ["The datetime module", "PyPI", "You write it yourself"], c: 0, why: "It is in the standard library already." },
    { q: "A function works for `[3, 1, 2]`. What should you test next?", a: ["[2, 1, 3]", "An empty list", "The same list again"], c: 1, why: "Edge cases are where the bugs are." }
  ]
}
);
