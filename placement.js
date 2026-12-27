// The placement test. Each question belongs to a lesson, and through it to a level.
// The levels come one after another. PLACEMENT_PASS right answers open the next one.
// `prints: true` means that the right answer is what the code prints. The tests run it.
const PLACEMENT_PASS = 5;
const PLACEMENT = [
  // Beginner
  { lesson: "loops", prints: true, q: "What does this print?", code: R`total = 0
for n in range(1, 5):
    if n % 2 == 0:
        total += n
print(total)`, a: ["6", "4", "10"], c: 0, why: "`range(1, 5)` gives 1, 2, 3 and 4. Of those, 2 and 4 are even." },
  { lesson: "strings", prints: true, q: "What does this print?", code: R`word = "Python"
print(word[1:4])`, a: ["Pyt", "yth", "ytho"], c: 1, why: "Counting starts at 0, and the end does not count." },
  { lesson: "collections", prints: true, q: "What does this print?", code: R`ages = {"Ana": 31}
ages["Bo"] = 25
ages["Ana"] += 1
print(len(ages), ages["Ana"])`, a: ["3 32", "2 31", "2 32"], c: 2, why: "A key occurs only once in a dictionary, so the second line for Ana changes her age." },
  { lesson: "functions", prints: true, q: "What does this print?", code: R`def double(n):
    n * 2

print(double(4))`, a: ["8", "None", "4"], c: 1, why: "Without `return`, a function gives back `None`." },
  { lesson: "errors", prints: true, q: "What does this print?", code: R`try:
    number = int("4.5")
except ValueError:
    print("no")
else:
    print(number)`, a: ["no", "4", "4.5"], c: 0, why: "`int` only turns a text into a number when it holds a whole number." },
  { lesson: "comprehensions", prints: true, q: "What does this print?", code: R`print([n * n for n in range(4) if n != 1])`, a: ["[0, 1, 4, 9]", "[4, 9, 16]", "[0, 4, 9]"], c: 2, why: "It takes 0, 2 and 3, and squares them." },
  // Advanced beginner
  { lesson: "nested", prints: true, q: "What does this print?", code: R`a = [1, 2]
b = a
c = a.copy()
b.append(3)
print(a, c)`, a: ["[1, 2] [1, 2]", "[1, 2, 3] [1, 2]", "[1, 2, 3] [1, 2, 3]"], c: 1, why: "`a` and `b` are two names for the same list. Only `copy` makes a new one." },
  { lesson: "classes", prints: true, q: "What does this print?", code: R`class Box:
    items = []

    def add(self, item):
        self.items.append(item)

first, second = Box(), Box()
first.add("pen")
print(second.items)`, a: ["['pen']", "[]", "None"], c: 0, why: "The list belongs to the class, so all boxes share it. Make it in `__init__` to give each box its own." },
  { lesson: "inheritance", prints: true, q: "What does this print?", code: R`class Animal:
    def speak(self):
        return "sniff"

class Dog(Animal):
    def speak(self):
        return super().speak() + " woof"

print(Dog().speak())`, a: ["woof", "sniff", "sniff woof"], c: 2, why: "`super()` calls the version of the parent, and Dog adds to it." },
  { lesson: "exceptions", prints: true, q: "What does this print?", code: R`def work():
    try:
        return "done"
    finally:
        print("cleaning", end=" ")

print(work())`, a: ["done", "cleaning done", "done cleaning"], c: 1, why: "`finally` always runs, even on the way out of a function." },
  { lesson: "testing", q: "Everybody of 18 and older is an adult. Which test finds the mistake?", code: R`def is_adult(age):
    return age > 18`, a: ["`assert is_adult(40)`", "`assert not is_adult(10)`", "`assert is_adult(18)`"], c: 2, why: "Mistakes like to hide at the border, so that is where you test." },
  { lesson: "git", q: "You changed a file. How do you add the change to the history of your project?", a: ["`git add`, and then `git commit`", "`git commit`, and then `git add`", "`git push`"], c: 0, why: "First you choose what goes in, and then you record it. Pushing only sends what was recorded." },
  // Intermediate
  { lesson: "regex", prints: true, q: "What does this print?", code: R`import re

print(re.findall(r"\d+", "a12b3"))`, a: ["['1', '2', '3']", "['12', '3']", "['a', 'b']"], c: 1, why: "`\\d` is a digit, and `+` takes as many in a row as it can." },
  { lesson: "sql", q: "`name` comes from a visitor. Which one is safe?", a: ["`db.execute(f\"SELECT * FROM users WHERE name = '{name}'\")`", "`db.execute(\"SELECT * FROM users WHERE name = '\" + name + \"'\")`", "`db.execute(\"SELECT * FROM users WHERE name = ?\", (name,))`"], c: 2, why: "With a question mark, the database never reads the name as a command." },
  { lesson: "joins", q: "You want a list of all customers with their orders, also those who never ordered anything. What do you need?", a: ["`JOIN`", "`LEFT JOIN`", "`GROUP BY`"], c: 1, why: "An ordinary `JOIN` drops customers without an order. `LEFT JOIN` keeps them." },
  { lesson: "forms", q: "After a form was sent with POST, a Flask view returns a redirect. Why?", a: ["So that reloading the page does not send the form again", "Because POST cannot return a page", "To make the page faster"], c: 0, why: "After the redirect, the browser is on an ordinary page that is safe to reload." },
  { lesson: "logins", q: "How do you store the passwords of your users?", a: ["Encrypted, with a key that you keep secret", "As they are, in a database that is not public", "As a salted hash, made by a slow function"], c: 2, why: "A hash cannot be turned back. The salt and the slowness make guessing expensive." },
  { lesson: "pytest", q: "The first test puts an apple in the basket. What does the second test get?", code: R`@pytest.fixture
def basket():
    return []

def test_one(basket):
    basket.append("apple")

def test_two(basket):
    ...`, a: ["A new, empty basket", "The basket with the apple", "An error"], c: 0, why: "By default, a fixture runs again for each test, so tests cannot disturb each other." },
  // Advanced
  { lesson: "arrays", prints: true, q: "What does this print?", code: R`import numpy as np

a = np.array([1, 2, 3])
print((a[a > 1] * 10).sum())`, a: ["60", "50", "5"], c: 1, why: "`a > 1` keeps 2 and 3, and each is multiplied by 10." },
  { lesson: "cleaning", prints: true, q: "What does this print?", code: R`import pandas as pd

print(pd.Series([1, None, 3]).mean())`, a: ["2.0", "nan", "1.3333333333333333"], c: 0, why: "pandas leaves out missing values, so it divides 4 by 2." },
  { lesson: "grouping", prints: true, q: "What does this print?", code: R`import pandas as pd

sales = pd.DataFrame({"city": ["Oslo", "Lima", "Oslo"], "amount": [10, 5, 20]})
print(sales.groupby("city")["amount"].sum().max())`, a: ["20", "35", "30"], c: 2, why: "The sums are 30 for Oslo and 5 for Lima, and the largest is 30." },
  { lesson: "honest-models", q: "A model gets 99% right on the data it learned from, and 70% on new data. What is going on?", a: ["It needs more training", "It learned its examples by heart", "The new data is wrong"], c: 1, why: "That is called overfitting. Only the result on new data tells you how good it is." },
  { lesson: "asyncio", q: "About how long does this take?", code: R`import asyncio

async def fetch():
    await asyncio.sleep(1)

async def main():
    await asyncio.gather(fetch(), fetch(), fetch())

asyncio.run(main())`, a: ["3 seconds", "1 second", "No time at all"], c: 1, why: "They wait at the same time." },
  { lesson: "profiling", q: "Your program is too slow. What do you do first?", a: ["Measure where the time goes", "Rewrite it with threads", "Buy a faster computer"], c: 0, why: "It is nearly always somewhere else than you think." }
];
