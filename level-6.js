// The AI foundations level. Lessons with `colab` open a notebook from notebooks/, and take a code from it.
const LEVEL6 = [
{
  id: "vectors", title: "Vectors that carry meaning", short: "Lists of numbers you can compare", badge: "Pathfinder of meaning",
  text: [
    "To an AI, everything is a list of numbers: a word, a photo, a song. Such a list is called a vector. Picture it as an arrow from zero to a point. With two numbers you can draw it on paper. A language model uses thousands, which nobody can draw, but the calculations stay the same.",
    "The most important one is the dot product. Multiply the numbers in the same places, and add everything up. When two arrows point the same way, the result is large. When they stand at a right angle, it is zero, and when they point in opposite directions, it is negative. So the dot product measures how much two things agree. Divide it by both lengths, and only the direction counts. That is the cosine similarity, from -1 to 1.",
    "A matrix is a table that turns one vector into another. `x @ M` takes the dot product of `x` with each column of `M`. It can turn, stretch or squash space, and it can go from 784 numbers to 10. A layer of a neural network is little more than that. Learning means finding the right numbers for the table."
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np

# Made by hand: how big is it, and how dangerous?
animals = {
    "mouse": [1, 0.1], "cat": [2, 3], "cow": [8, 2],
    "tiger": [7, 9], "wolf": [5, 7], "horse": [8, 3],
}

fig, ax = plt.subplots(figsize=(5.5, 4.5))
for name, (big, dangerous) in animals.items():
    ax.annotate("", xy=(big, dangerous), xytext=(0, 0), arrowprops={"arrowstyle": "->", "color": "#1f5fa8"})
    ax.text(big + 0.15, dangerous + 0.15, name)
ax.set_xlim(0, 10)
ax.set_ylim(0, 10.5)
ax.set_xlabel("how big")
ax.set_ylabel("how dangerous")
plt.show()


def cosine(a, b):
    a, b = np.array(a), np.array(b)
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))


for other in ("wolf", "horse", "mouse"):
    print(f"tiger and {other}: {cosine(animals['tiger'], animals[other]):.3f}")`,
  note: "The arrows of tiger and wolf point almost the same way, so their cosine is close to 1. A real model finds such numbers by itself, from the company that words keep.",
  exercises: [
    { id: "vectors-1", title: "Find what is alike",
      task: "Write `closest(query, table, n=3)`. `query` is a vector, and `table` is a dictionary from name to vector. It returns the `n` names whose vectors have the highest cosine similarity with the query, best first. A vector of only zeros has no direction, so its similarity counts as 0. Do the calculation for the whole table at once, with one matrix: with a hundred thousand names, a loop in Python is too slow.",
      starter: R`import numpy as np


def closest(query, table, n=3):
    pass


if __name__ == "__main__":
    # sweet, crunchy, warm
    food = {
        "apple": [6, 8, 0], "soup": [1, 0, 9], "carrot": [4, 9, 0],
        "cake": [9, 2, 2], "tea": [2, 0, 9], "ice cream": [9, 1, 0],
    }
    print(closest(food["apple"], food))
    print(closest([0, 0, 1], food, 2))
`,
      solution: R`import numpy as np


def closest(query, table, n=3):
    names = list(table)
    matrix = np.array([table[name] for name in names], dtype=float)
    query = np.array(query, dtype=float)
    lengths = np.linalg.norm(matrix, axis=1) * np.linalg.norm(query)
    lengths[lengths == 0] = 1
    scores = matrix @ query / lengths
    order = np.argsort(-scores, kind="stable")[:n]
    return [names[place] for place in order]


if __name__ == "__main__":
    # sweet, crunchy, warm
    food = {
        "apple": [6, 8, 0], "soup": [1, 0, 9], "carrot": [4, 9, 0],
        "cake": [9, 2, 2], "tea": [2, 0, 9], "ice cream": [9, 1, 0],
    }
    print(closest(food["apple"], food))
    print(closest([0, 0, 1], food, 2))`,
      hint: "Put all vectors in one matrix, a row for each name. `matrix @ query` then gives all dot products at once, and `np.linalg.norm(matrix, axis=1)` all lengths. `np.argsort(-scores)` gives the places from high to low.",
      checks: [
        ["Finds the most alike", R`r = run(main=False); t = {"a": [1, 0], "b": [10, 1], "c": [0, 5], "d": [-3, 0], "e": [1, 1]}
got = r.call("closest", [2, 0], t, 3).value; assert got == ["a", "b", "e"], f"For [2, 0] I got {got}. It should be ['a', 'b', 'e'], because only the direction counts and not the length."
got = r.call("closest", [2, 0], t, 9).value; assert got == ["a", "b", "e", "c", "d"], f"With n=9 there are only five names to give. I got {got}."
assert len(r.call("closest", [2, 0], t).value) == 3, "Without n, it should give three names."`],
        ["Copes with zeros", R`r = run(main=False); got = r.call("closest", [1, 1], {"zero": [0, 0], "no": [-1, -1], "yes": [2, 2]}, 3).value
assert got == ["yes", "zero", "no"], f"A vector of zeros should count as 0, between alike and opposite. I got {got}."`],
        ["Is quick with many names", R`import numpy as np
r = run(main=False); m = np.random.default_rng(0).normal(size=(20000, 32)); t = {f"n{i}": m[i] for i in range(20000)}
c = r.call("closest", m[77], t, 1); assert c.value == ["n77"], f"A vector is most like itself. I got {c.value}."
assert c.took < 1, f"20,000 names took {c.took:.1f} seconds. Use one matrix, and no loop for the similarities."`]
      ] },
    { id: "vectors-2", title: "A matrix moves space",
      task: "Points are the rows of an array with two columns. Write `turn(degrees)`, which returns the 2 by 2 matrix `M` for which `points @ M` turns all points around zero, against the clock. Write `stretch(x, y)`, the matrix that makes everything `x` times as wide and `y` times as high. And write `chain(*matrices)`, which returns one matrix that does the same as all of them after each other, the first one first.",
      starter: R`import numpy as np


def turn(degrees):
    pass


def stretch(x, y):
    pass


def chain(*matrices):
    pass


if __name__ == "__main__":
    points = np.array([[1, 0], [0, 1], [1, 1]])
    print((points @ turn(90)).round(2))
    print((points @ chain(stretch(2, 1), turn(90))).round(2))
`,
      solution: R`import numpy as np


def turn(degrees):
    angle = np.radians(degrees)
    return np.array([[np.cos(angle), np.sin(angle)], [-np.sin(angle), np.cos(angle)]])


def stretch(x, y):
    return np.array([[x, 0], [0, y]])


def chain(*matrices):
    result = np.eye(2)
    for matrix in matrices:
        result = result @ matrix
    return result


if __name__ == "__main__":
    points = np.array([[1, 0], [0, 1], [1, 1]])
    print((points @ turn(90)).round(2))
    print((points @ chain(stretch(2, 1), turn(90))).round(2))`,
      hint: "The rows of the matrix say where the points (1, 0) and (0, 1) end up. After a turn, (1, 0) lies at (cos, sin), and (0, 1) at (-sin, cos). `np.eye(2)` is the matrix that changes nothing, so it is a good place to begin a chain.",
      checks: [
        ["Turns", R`import numpy as np
r = run(main=False); p = np.array([[1., 0], [0, 2]])
for d, w in ((90, [[0, 1], [-2, 0]]), (180, [[-1, 0], [0, -2]]), (45, [[.70711, .70711], [-1.41421, 1.41421]]), (0, p)):
    got = p @ r.call("turn", d).value; assert np.allclose(got, w, atol=1e-4), f"The points (1, 0) and (0, 2) turned by {d} degrees gave {got.round(2).tolist()}. It should be {np.round(w, 2).tolist()}."`],
        ["Stretches", R`import numpy as np
got = np.array([[1., 1], [2, -1]]) @ run(main=False).call("stretch", 3, .5).value; assert np.allclose(got, [[3, .5], [6, -.5]]), f"The points (1, 1) and (2, -1) with stretch(3, 0.5) gave {got.tolist()}."`],
        ["Chains in the right order", R`import numpy as np
r = run(main=False); t, s = r.call("turn", 90).value, r.call("stretch", 2, 1).value; p = np.array([[1., 0], [0, 1]])
got = p @ r.call("chain", s, t).value; assert np.allclose(got, [[0, 2], [-1, 0]]), f"First twice as wide, then turned by 90 degrees: (1, 0) should end at (0, 2). I got {got.round(2).tolist()}. Is the first matrix really used first?"
got = r.call("chain", t, t, t, t).value; assert np.allclose(got, np.eye(2)), "Four turns of 90 degrees should change nothing."
assert np.allclose(r.call("chain").value, np.eye(2)), "Without any matrix, chain should return the matrix that changes nothing."`]
      ] }
  ],
  quiz: [
    { q: "What is the dot product of [1, 2, 0] and [3, 1, 5]?", a: ["5", "8", "11"], c: 0, why: "1 times 3, plus 2 times 1, plus 0 times 5." },
    { q: "Two vectors have a cosine similarity of 0. What does that mean?", a: ["They are the same", "They are opposites", "They have nothing to do with each other"], c: 2, why: "They stand at a right angle. Opposites give -1." },
    { q: "A layer turns 784 numbers into 10, with `x @ M`. What shape is `M`?", a: ["10 by 784", "784 by 10", "784 by 784"], c: 1, why: "A row for each number that goes in, and a column for each that comes out." }
  ]
},
{
  id: "gradients", title: "Slopes in every direction", short: "How a model knows which way is down", badge: "Downhill walker",
  text: [
    "Stand on a hill in thick fog. You cannot see the valley, but you can feel with your foot which way the ground goes down. Take a small step that way, and feel again. That is how nearly every AI learns. The hill is the loss, and your place on it is the list of all weights.",
    "The slope in one direction is called a derivative. Move one number a tiny bit, `h`, and see how much the result changes: `(f(x + h) - f(x - h)) / (2 * h)`. Do that for each number, and you have the gradient, a list with as many numbers as there are weights. It points straight up, so you step the other way: `x = x - rate * gradient`.",
    "Trying each weight apart is far too slow for a million weights. So real programs use rules, like those that you built into `Value` in the Expert level. The most important one is the chain rule: when `y` changes 3 times as fast as `x`, and the loss changes 2 times as fast as `y`, then the loss changes 6 times as fast as `x`. But the slow way is perfect for one thing: checking that the quick one is right."
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np


def height(x, y):
    return 0.5 * x**2 + 4 * y**2


def gradient(x, y):
    return np.array([x, 8 * y])


fig, axes = plt.subplots(1, 3, figsize=(10, 3.4), sharey=True)
x, y = np.meshgrid(np.linspace(-6, 6, 100), np.linspace(-2.5, 2.5, 100))
for ax, rate in zip(axes, (0.02, 0.2, 0.251)):
    place = np.array([-5.0, 2.0])
    path = [place]
    for _ in range(25):
        place = place - rate * gradient(*place)
        path.append(place)
    path = np.array(path)
    ax.contour(x, y, height(x, y), levels=12, colors="#b9c3d3", linewidths=0.8)
    ax.plot(path[:, 0], path[:, 1], "o-", color="#1f5fa8", markersize=3, linewidth=1)
    ax.set_title(f"rate {rate}: ends at height {height(*place):.2f}", fontsize=10)
fig.tight_layout()
plt.show()`,
  note: "The valley is long and narrow. With a small rate you creep. With 0.2 you get there. Just above 0.25 each step jumps over the valley and lands higher on the other side.",
  exercises: [
    { id: "gradients-1", title: "Feel the slope",
      task: "Write `slope(f, x, h=1e-5)`. `f` is a function that turns an array of any shape into one number. Return an array of the same shape as `x` with the slope for each number in it: change only that number by `h` up and down, and calculate `(f(up) - f(down)) / (2 * h)`. Leave `x` as you found it. Then write `check(f, gradient, x)`, which returns `True` when `gradient(x)` is close to `slope(f, x)` everywhere. Close means: a difference of at most 0.0001.",
      starter: R`import numpy as np


def slope(f, x, h=1e-5):
    pass


def check(f, gradient, x):
    pass


if __name__ == "__main__":
    def loss(w):
        return (w**2).sum() + w[0, 0] * w[1, 1]

    w = np.array([[1.0, 2.0], [3.0, 4.0]])
    print(slope(loss, w))
    print(check(loss, lambda w: 2 * w, w))
`,
      solution: R`import numpy as np


def slope(f, x, h=1e-5):
    x = np.array(x, dtype=float)
    result = np.zeros_like(x)
    for place in np.ndindex(x.shape):
        old = x[place]
        x[place] = old + h
        up = f(x)
        x[place] = old - h
        down = f(x)
        x[place] = old
        result[place] = (up - down) / (2 * h)
    return result


def check(f, gradient, x):
    return bool(np.abs(gradient(x) - slope(f, x)).max() <= 1e-4)


if __name__ == "__main__":
    def loss(w):
        return (w**2).sum() + w[0, 0] * w[1, 1]

    w = np.array([[1.0, 2.0], [3.0, 4.0]])
    print(slope(loss, w))
    print(check(loss, lambda w: 2 * w, w))`,
      hint: "`np.ndindex(x.shape)` goes through all places of an array, whatever its shape. Work on a copy with decimals: `np.array(x, dtype=float)`. Remember the old value of a place, and put it back before you go on.",
      checks: [
        ["Finds the slopes", R`import numpy as np
r = run(main=False); a = np.array([2., -1, .5]); got = r.call("slope", lambda x: float((x ** 3).sum()), a).value
assert got is not None and np.shape(got) == (3,), f"For an array of three numbers I got {got}."
assert np.allclose(got, 3 * a ** 2, atol=1e-4), f"The slopes of the sum of x³ at [2, -1, 0.5] are [12, 3, 0.75]. I got {np.round(got, 3).tolist()}."
assert a.tolist() == [2, -1, .5], "x was changed. Put each number back, or work on a copy."`],
        ["Works for tables and whole numbers", R`import numpy as np
r = run(main=False); m = np.random.default_rng(0).normal(size=(2, 3)); w = np.ones((3, 2)); f = lambda x: float(((m @ x) ** 2).sum())
got = r.call("slope", f, w).value; assert np.shape(got) == (3, 2) and np.allclose(got, 2 * m.T @ m @ w, atol=1e-4), f"For a table of 3 by 2 the slopes are wrong: {np.round(got, 3).tolist()}. Change one number at a time."
got = r.call("slope", lambda x: float((x * x).sum()), np.array([1, 2, 3])).value; assert np.allclose(got, [2, 4, 6], atol=1e-3), f"With whole numbers in x I got {got}. A tiny step disappears in an array of whole numbers, so make it float first."`],
        ["Checks a gradient", R`import numpy as np
r = run(main=False); f = lambda x: float((x ** 2).sum()); x = np.array([1., -2, 3])
assert r.call("check", f, lambda x: 2 * x, x).value is True, "2 * x is the right gradient of x², so check should return True."
assert r.call("check", f, lambda x: 2 * x + np.array([0, 0, .01]), x).value is False, "One of three slopes is wrong by 0.01, so check should return False."
assert r.call("check", f, lambda x: 2 * x - np.array([0, .01, 0]), x).value is False, "A slope that is too low by 0.01 is wrong too. Use the absolute difference."`]
      ] },
    { id: "gradients-2", title: "The chain rule, by hand",
      task: "A model with one straight line: `guess = X @ w + b`, and the loss is the average of `(guess - y)²`. Write `gradients(X, y, w, b)`, which returns the gradient for `w`, an array, and for `b`, one number. Do not try out changes here. Use the chain rule: the loss changes `2 * (guess - y) / n` times as fast as each guess, and a guess changes `X` times as fast as `w`. Then write `fit(X, y, rate=0.1, steps=500)`. It starts with zeros, walks downhill, and returns `w` and `b`.",
      starter: R`import numpy as np


def gradients(X, y, w, b):
    pass


def fit(X, y, rate=0.1, steps=500):
    pass


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    X = rng.normal(size=(200, 3))
    y = X @ np.array([2.0, -1.0, 0.5]) + 4 + rng.normal(0, 0.1, 200)
    w, b = fit(X, y)
    print(w.round(2), round(b, 2))
`,
      solution: R`import numpy as np


def gradients(X, y, w, b):
    back = 2 * (X @ w + b - y) / len(y)
    return X.T @ back, float(back.sum())


def fit(X, y, rate=0.1, steps=500):
    w, b = np.zeros(X.shape[1]), 0.0
    for _ in range(steps):
        for_w, for_b = gradients(X, y, w, b)
        w = w - rate * for_w
        b = b - rate * for_b
    return w, b


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    X = rng.normal(size=(200, 3))
    y = X @ np.array([2.0, -1.0, 0.5]) + 4 + rng.normal(0, 0.1, 200)
    w, b = fit(X, y)
    print(w.round(2), round(b, 2))`,
      hint: "First calculate `back = 2 * (guess - y) / len(y)`, one number for each row. Each weight touches all rows, so add up over the rows: `X.T @ back` does that for all weights at once. For `b`, each guess changes just as fast as `b` itself, so it is `back.sum()`.",
      checks: [
        ["Finds both gradients", R`import numpy as np
r = run(main=False); g = np.random.default_rng(1); X, y, w = g.normal(size=(7, 3)), g.normal(size=7), g.normal(size=3); b = .7
f = lambda w, b: ((X @ w + b - y) ** 2).mean(); h = 1e-6; e = np.eye(3) * h
got = r.call("gradients", X, y, w, b).value; assert isinstance(got, tuple) and len(got) == 2, "gradients should return two things: for w and for b."
want = [(f(w + d, b) - f(w - d, b)) / (2 * h) for d in e]; assert np.allclose(got[0], want, atol=1e-4), f"For w I got {np.round(got[0], 4).tolist()}. Trying small changes gives {np.round(want, 4).tolist()}."
want = (f(w, b + h) - f(w, b - h)) / (2 * h); assert np.allclose(got[1], want, atol=1e-4), f"For b I got {got[1]}. Trying a small change gives {want:.4f}."`],
        ["Walks to the answer", R`import numpy as np
r = run(main=False); g = np.random.default_rng(2); X = g.normal(size=(300, 2)); y = X @ np.array([3., -2]) - 1
w, b = r.call("fit", X, y).value; assert np.allclose(w, [3, -2], atol=.01) and abs(b + 1) < .01, f"The line was made with w = [3, -2] and b = -1. fit found {np.round(w, 2).tolist()} and {b:.2f}."
w, b = r.call("fit", X, y, .1, 0).value; assert np.allclose(w, 0) and b == 0, "With 0 steps, w and b should still be zero."`]
      ] }
  ],
  quiz: [
    { q: "The gradient for a weight is -3. What makes the loss smaller?", a: ["A slightly larger weight", "A slightly smaller weight", "Making the weight zero"], c: 0, why: "A negative slope goes down to the right. That is why you subtract the gradient: minus times minus is plus." },
    { q: "The loss changes 4 times as fast as `a`, and `a` changes half as fast as `w`. How does the loss change with `w`?", a: ["4.5 times as fast", "2 times as fast", "8 times as fast"], c: 1, why: "The chain rule multiplies: 4 times 0.5." },
    { q: "Why do you not train a large network with `slope`?", a: ["It is not exact enough", "It has to run the whole model twice for every single weight", "It only works for straight lines"], c: 1, why: "With a million weights that is two million runs for one step. Walking back finds all slopes in about the time of two runs." }
  ]
},
{
  id: "probability", title: "Learning is changing your mind", short: "Chances, Bayes and the most likely answer", badge: "Open mind",
  text: [
    "A test for a rare illness is right in 99% of cases. You test positive. Are you ill? Probably not. Of 10,000 people, 10 have the illness, and nearly all of those test positive. But of the 9,990 healthy ones, 1% gets a false alarm, and that is 100 people. So only 1 in 11 of the positive tests is real. What you knew before matters as much as what you see now.",
    "Bayes' rule says how to change your mind. Take what you believed about each possibility, multiply it by how well that possibility explains what you saw, and divide by the total, so that everything adds up to 1. The outcome is your new belief, ready for the next piece of evidence.",
    "Training a model is close to that. You look for the weights that make the examples you saw most likely. Multiplying a million small chances gives a number too small for any computer, so people add up their logarithms. That is called the log-likelihood. And there is a surprise: when mistakes follow the well-known bell curve, the most likely line is exactly the one with the smallest squared error. The losses you know are not arbitrary."
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np

# How often does this bent coin land on heads? Every bias from 0 to 1 is possible.
bias = np.linspace(0, 1, 201)
belief = np.ones(201) / 201
rng = np.random.default_rng(3)

fig, ax = plt.subplots(figsize=(7, 3.6))
for toss in range(1, 201):
    heads = rng.random() < 0.7
    belief = belief * (bias if heads else 1 - bias)
    belief = belief / belief.sum()
    if toss in (1, 5, 20, 200):
        ax.plot(bias, belief / belief.max(), label=f"after {toss}", linewidth=2)
ax.axvline(0.7, color="gray", linestyle=":")
ax.set_xlabel("chance of heads")
ax.set_ylabel("belief, highest = 1")
ax.legend()
plt.show()
print(f"most likely now: {bias[belief.argmax()]:.2f}, and the truth is 0.70")`,
  note: "The belief gets narrower with each toss. After one toss nearly everything is possible, and after 200 the coin has hardly any secrets left.",
  exercises: [
    { id: "probability-1", title: "Change your mind",
      task: "Write `update(belief, chances)`. `belief` is a dictionary from possibility to chance. `chances` says for each possibility how likely it makes what you just saw. Return a new dictionary with the new beliefs, which add up to 1, and leave the old one alone. When no possibility can explain what you saw, raise a `ValueError`. Then write `ill(rare, sensitive, false_alarm, tests)`. It returns the chance that somebody is ill, after a list of tests that came back `True` (positive) or `False`. `rare` is the share of ill people, `sensitive` the chance of a positive test for an ill person, and `false_alarm` that for a healthy one.",
      starter: R`def update(belief, chances):
    pass


def ill(rare, sensitive, false_alarm, tests):
    pass


if __name__ == "__main__":
    # Which bag did this red marble come from?
    print(update({"bag A": 0.5, "bag B": 0.5}, {"bag A": 0.8, "bag B": 0.2}))
    print(ill(0.001, 0.99, 0.01, [True]))
    print(ill(0.001, 0.99, 0.01, [True, True]))
`,
      solution: R`def update(belief, chances):
    new = {name: belief[name] * chances[name] for name in belief}
    total = sum(new.values())
    if total == 0:
        raise ValueError("no possibility explains this")
    return {name: value / total for name, value in new.items()}


def ill(rare, sensitive, false_alarm, tests):
    belief = {"ill": rare, "healthy": 1 - rare}
    for positive in tests:
        if positive:
            chances = {"ill": sensitive, "healthy": false_alarm}
        else:
            chances = {"ill": 1 - sensitive, "healthy": 1 - false_alarm}
        belief = update(belief, chances)
    return belief["ill"]


if __name__ == "__main__":
    # Which bag did this red marble come from?
    print(update({"bag A": 0.5, "bag B": 0.5}, {"bag A": 0.8, "bag B": 0.2}))
    print(ill(0.001, 0.99, 0.01, [True]))
    print(ill(0.001, 0.99, 0.01, [True, True]))`,
      hint: "First multiply, then divide by the sum. For `ill`, start with two possibilities, and call `update` once for each test. A negative test has the chance `1 - sensitive` for ill people and `1 - false_alarm` for healthy ones.",
      checks: [
        ["Updates a belief", R`r = run(main=False); b = {"a": .5, "b": .3, "c": .2}
got = r.call("update", b, {"a": .1, "b": .5, "c": 0}).value; assert got is not None, "update returns nothing yet."
assert {k: round(v, 4) for k, v in got.items()} == {"a": .25, "b": .75, "c": 0}, f"Beliefs of 0.5, 0.3 and 0.2, with chances of 0.1, 0.5 and 0, gave {got}. It should be 0.25, 0.75 and 0."
assert b == {"a": .5, "b": .3, "c": .2}, "The old dictionary was changed."`],
        ["Refuses the impossible", R`f = run(main=False).vars["update"]
try: f({"a": 1, "b": 0}, {"a": 0, "b": 1})
except ValueError: pass
except ZeroDivisionError: raise AssertionError("When nothing explains what you saw, raise a ValueError and do not divide by 0.")
else: raise AssertionError("When nothing explains what you saw, raise a ValueError.")`],
        ["Judges the tests", R`r = run(main=False)
for t, w in (([], .001), ([True], .0902), ([True, True], .9075), ([False], .00001), ([True, False], .001)):
    got = r.call("ill", .001, .99, .01, t).value; assert got is not None and abs(got - w) < 6e-5, f"After the tests {t} the chance is {got}. It should be about {w}."
got = r.call("ill", .1, .8, .3, [False, True]).value; assert abs(got - .0781) < 1e-3, f"With 10% ill, 80% sensitive and 30% false alarms, a negative and then a positive test should give about 0.078. I got {got}."`]
      ] },
    { id: "probability-2", title: "The most likely story",
      task: "Write `log_likelihood(data, center, spread)`: how likely is an array of measurements under a bell curve? For one number it is `-ln(spread) - 0.5 * ln(2π) - (x - center)² / (2 * spread²)`, and for many you add these up. Write `best_bell(data)`, which returns the center and the spread that make the data most likely: the average, and the root of the average squared distance to it. Then write `odd_ones(data, limit)`. It returns the places of the numbers that `best_bell` finds very unlikely: those whose own log-likelihood is below `limit`.",
      starter: R`import numpy as np


def log_likelihood(data, center, spread):
    pass


def best_bell(data):
    pass


def odd_ones(data, limit):
    pass


if __name__ == "__main__":
    data = np.array([20.1, 19.8, 20.3, 20.0, 27.5, 19.9, 20.2, 19.7, 20.1, 20.0])
    center, spread = best_bell(data)
    print(f"center {center:.2f}, spread {spread:.2f}")
    print(log_likelihood(data, center, spread), log_likelihood(data, 20, spread))
    print(odd_ones(data, -5))
`,
      solution: R`import numpy as np


def each(data, center, spread):
    return -np.log(spread) - 0.5 * np.log(2 * np.pi) - (data - center) ** 2 / (2 * spread**2)


def log_likelihood(data, center, spread):
    return float(each(data, center, spread).sum())


def best_bell(data):
    center = data.mean()
    return float(center), float(np.sqrt(((data - center) ** 2).mean()))


def odd_ones(data, limit):
    return np.flatnonzero(each(data, *best_bell(data)) < limit).tolist()


if __name__ == "__main__":
    data = np.array([20.1, 19.8, 20.3, 20.0, 27.5, 19.9, 20.2, 19.7, 20.1, 20.0])
    center, spread = best_bell(data)
    print(f"center {center:.2f}, spread {spread:.2f}")
    print(log_likelihood(data, center, spread), log_likelihood(data, 20, spread))
    print(odd_ones(data, -5))`,
      hint: "Make a helper function that returns the value for each number, without adding up. Both other functions can use it. `np.flatnonzero(array < limit)` gives the places where something is true.",
      checks: [
        ["Measures how likely", R`import numpy as np
r = run(main=False); got = r.call("log_likelihood", np.array([0.]), 0, 1).value; assert got is not None and abs(got + .918939) < 1e-5, f"For the single number 0, with center 0 and spread 1, I got {got}. It should be -0.9189."
got = r.call("log_likelihood", np.array([1., 5, 3]), 2, 2).value; assert abs(got + 6.21126) < 1e-4, f"For [1, 5, 3], with center 2 and spread 2, I got {got}. It should be -6.2113."
got = r.call("log_likelihood", np.zeros(5000), 40, 1).value; assert np.isfinite(got), "For very unlikely data the result is endless. Add up logarithms, and never multiply the chances."`],
        ["Finds the best curve", R`import numpy as np
r = run(main=False); d = np.random.default_rng(0).normal(7, 3, 400); c, s = r.call("best_bell", d).value
assert abs(c - d.mean()) < 1e-9 and abs(s - d.std()) < 1e-9, f"I got center {c} and spread {s}. It should be {d.mean():.4f} and {d.std():.4f}. Divide by the count, not by the count minus 1."
f = lambda c, s: r.call("log_likelihood", d, c, s).value
assert all(f(c, s) > f(c + a, s + b) for a, b in ((.1, 0), (-.1, 0), (0, .1), (0, -.1))), "Another center or spread makes the data more likely than yours."`],
        ["Spots the odd ones", R`import numpy as np
r = run(main=False); d = np.random.default_rng(0).normal(0, 1, 200); d[17], d[120] = 9, -8
got = r.call("odd_ones", d, -8).value; assert list(got) == [17, 120], f"The numbers 9 and -8 stand at the places 17 and 120. I got {got}."
assert list(r.call("odd_ones", d, -1000).value) == [], "With a limit of -1000 nothing is odd enough."`]
      ] }
  ],
  quiz: [
    { q: "An alarm for burglars rings for 95% of burglars, and also on 1% of quiet nights. There is a burglar once in 1,000 nights. It rings. What do you think?", a: ["Most likely a burglar", "Most likely a false alarm", "It is 95% certain"], c: 1, why: "In 1,000 nights there are about 10 false alarms, and one burglar." },
    { q: "Why do people add up logarithms, and not multiply the chances?", a: ["The product becomes too small for a computer", "It gives another best answer", "It is a tradition"], c: 0, why: "The best answer stays the same, because the logarithm only grows when the number grows." },
    { q: "Which loss belongs to mistakes that follow a bell curve?", a: ["Cross-entropy", "The squared error", "The share of wrong answers"], c: 1, why: "In the logarithm of the bell curve, only the squared distance depends on your guess." }
  ]
},
{
  id: "surprise", title: "Measure a mistake by its surprise", short: "The loss behind nearly every AI", badge: "Hard to surprise",
  text: [
    "A forecaster says there is a 90% chance of sun, and it is sunny. You are hardly surprised. When it rains, you are. Information theory puts a number on that: the surprise of something with chance `p` is `-log2(p)`, measured in bits. A chance of a half gives 1 bit, a quarter gives 2, and a certain thing gives 0. When something happens that you called impossible, the surprise is endless.",
    "This makes an excellent loss. Let the model give a chance to each possible answer, and look only at the chance it gave to the right one. The average surprise over all examples is the cross-entropy. It is cruel to a model that is sure and wrong, and mild to one that admits doubt. Digits, translations, chatbots: nearly all of them are trained by making this one number smaller.",
    "Entropy is the surprise that you expect on average, even when you know all chances exactly. A fair coin has 1 bit, and a coin that nearly always lands on heads has hardly any. No model can get below the entropy of what it predicts. In code you will mostly see the natural logarithm in place of `log2`. That only changes the unit."
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np

chance = np.linspace(0.005, 1, 200)
fig, ax = plt.subplots(figsize=(6, 3.4))
ax.plot(chance, -np.log2(chance), color="#1f5fa8", linewidth=2.5)
for p in (0.05, 0.5, 0.9):
    ax.plot(p, -np.log2(p), "o", color="#c8321c")
    ax.annotate(f"{p:.0%}: {-np.log2(p):.2f} bits", (p, -np.log2(p)), xytext=(8, 8), textcoords="offset points")
ax.set_xlim(0, 1.12)
ax.set_xlabel("Chance that you gave to what really happened")
ax.set_ylabel("Surprise in bits")
fig.tight_layout()
plt.show()

for name, chances in (("fair coin", [0.5, 0.5]), ("bent coin", [0.95, 0.05]), ("fair die", [1 / 6] * 6)):
    p = np.array(chances)
    print(f"{name}: {-(p * np.log2(p)).sum():.2f} bits on average")`,
  note: "Look how steep the line gets on the left. Being sure and wrong is expensive, and that is what teaches a model to be honest about its doubts.",
  exercises: [
    { id: "surprise-1", title: "The loss of a classifier",
      task: "Write `entropy(chances)`, the average surprise in bits of an array of chances. A chance of 0 adds nothing. Then write `cross_entropy(scores, right)`, as PyTorch does it. `scores` has a row for each example and a column for each class, with any numbers. `right` holds the number of the right class for each row. Turn each row into chances with softmax, and return the average of `-ln(chance of the right class)`, with the natural logarithm. It must also work for scores in the thousands.",
      starter: R`import numpy as np


def entropy(chances):
    pass


def cross_entropy(scores, right):
    pass


if __name__ == "__main__":
    print(entropy(np.array([0.5, 0.25, 0.25])))
    scores = np.array([[2.0, 0.0, 0.0], [0.0, 0.0, 5.0]])
    print("mostly right:", cross_entropy(scores, np.array([0, 2])))
    print("sure and wrong:", cross_entropy(scores, np.array([1, 0])))
`,
      solution: R`import numpy as np


def entropy(chances):
    chances = np.asarray(chances, dtype=float)
    chances = chances[chances > 0]
    return float(-(chances * np.log2(chances)).sum())


def cross_entropy(scores, right):
    scores = scores - scores.max(axis=1, keepdims=True)
    logs = scores - np.log(np.exp(scores).sum(axis=1, keepdims=True))
    return float(-logs[np.arange(len(right)), right].mean())


if __name__ == "__main__":
    print(entropy(np.array([0.5, 0.25, 0.25])))
    scores = np.array([[2.0, 0.0, 0.0], [0.0, 0.0, 5.0]])
    print("mostly right:", cross_entropy(scores, np.array([0, 2])))
    print("sure and wrong:", cross_entropy(scores, np.array([1, 0])))`,
      hint: "The logarithm of a softmax is `score - log(sum of exp(scores))`. Work with that directly, and never take the logarithm of a chance that became 0. Subtract the highest score of each row first. `logs[np.arange(len(right)), right]` picks one number from each row.",
      checks: [
        ["Calculates the entropy", R`import numpy as np
r = run(main=False)
for p, w in (([.5, .5], 1), ([.25] * 4, 2), ([1, 0, 0], 0), ([.5, .25, .25, 0], 1.5)):
    got = r.call("entropy", np.array(p, float)).value; assert got is not None and abs(got - w) < 1e-9, f"The entropy of {p} is {got}. It should be {w} bits."`],
        ["Calculates the loss", R`import numpy as np
r = run(main=False); s = np.random.default_rng(0).normal(size=(6, 4)); y = np.array([0, 3, 1, 1, 2, 0])
e = np.exp(s); want = -np.log((e / e.sum(1, keepdims=True))[range(6), y]).mean(); got = r.call("cross_entropy", s, y).value
assert got is not None and abs(got - want) < 1e-9, f"For random scores the loss is {got}. It should be {want:.4f}."
got = r.call("cross_entropy", np.zeros((3, 10)), np.array([1, 2, 3])).value; assert abs(got - np.log(10)) < 1e-9, f"With equal scores for 10 classes the loss should be ln(10), so 2.303. I got {got}."`],
        ["Survives large scores", R`import numpy as np
r = run(main=False); got = r.call("cross_entropy", np.array([[5000., 0], [0, 5000]]), np.array([0, 1])).value; assert abs(got) < 1e-6, f"Two sure and right answers should have a loss of 0. I got {got}."
got = r.call("cross_entropy", np.array([[5000., 0]]), np.array([1])).value; assert abs(got - 5000) < 1e-6, f"One very sure and wrong answer, with scores of 5000 and 0, should have a loss of 5000. I got {got}."`]
      ] },
    { id: "surprise-2", title: "Who is the best forecaster?",
      task: "Write `judge(forecasts, rained)`. `forecasts` is a dictionary from name to a list of chances of rain, one for each day, and `rained` is a list of `True` and `False`. It returns a list of tuples `(name, average surprise in bits)`, the best forecaster first, with the surprise rounded to 3 decimals. On a dry day, the chance that counts is 1 minus the chance of rain. Nobody may be surprised without end, so treat chances below 0.001 as 0.001, and those above 0.999 as 0.999.",
      starter: R`from math import log2


def judge(forecasts, rained):
    pass


if __name__ == "__main__":
    rained = [True, False, False, True, False, False, False, True]
    forecasts = {
        "Always half": [0.5] * 8,
        "Careful Kim": [0.7, 0.2, 0.3, 0.8, 0.1, 0.3, 0.2, 0.6],
        "Certain Sam": [1, 0, 0, 1, 0, 0, 0, 0],
    }
    for name, bits in judge(forecasts, rained):
        print(f"{name}: {bits} bits a day")
`,
      solution: R`from math import log2


def judge(forecasts, rained):
    results = []
    for name, chances in forecasts.items():
        total = 0
        for chance, wet in zip(chances, rained):
            chance = min(max(chance, 0.001), 0.999)
            total -= log2(chance if wet else 1 - chance)
        results.append((name, round(total / len(rained), 3)))
    return sorted(results, key=lambda result: result[1])


if __name__ == "__main__":
    rained = [True, False, False, True, False, False, False, True]
    forecasts = {
        "Always half": [0.5] * 8,
        "Careful Kim": [0.7, 0.2, 0.3, 0.8, 0.1, 0.3, 0.2, 0.6],
        "Certain Sam": [1, 0, 0, 1, 0, 0, 0, 0],
    }
    for name, bits in judge(forecasts, rained):
        print(f"{name}: {bits} bits a day")`,
      hint: "`min(max(chance, 0.001), 0.999)` keeps a chance between the two borders. Sort by the second part of each tuple, and the lowest surprise wins.",
      checks: [
        ["Measures the surprise", R`r = run(main=False)
got = r.call("judge", {"a": [.5, .25]}, [True, False]).value; assert got == [("a", .708)], f"Chances of 0.5 and 0.25, first rain and then dry, gave {got}. It should be [('a', 0.708)]."
got = r.call("judge", {"b": [1, 1]}, [True, False]).value; assert got == [("b", 4.984)], f"Someone who is certain, and right once and wrong once, gave {got}. It should be [('b', 4.984)]."`],
        ["Puts the best first", R`r = run(main=False); got = r.call("judge", {"bad": [.1, .1], "good": [.9, .9], "meh": [.5, .5]}, [True, True]).value
assert got == [("good", .152), ("meh", 1.0), ("bad", 3.322)], f"I got {got}."`]
      ] }
  ],
  quiz: [
    { q: "A model gives the right answer a chance of 1 in 8. How many bits of surprise is that?", a: ["1", "3", "8"], c: 1, why: "2 to the power 3 is 8, so it is 3 bits." },
    { q: "Two models both get 90% right. One is always 100% sure of itself, also when it is wrong. Which has the lower cross-entropy?", a: ["The one that shows doubt", "The one that is always sure", "They are equal"], c: 0, why: "Being sure and wrong costs a fortune. Counting right answers does not show that difference." },
    { q: "A new model with 10 classes has not learned anything yet. Which loss do you expect, with natural logarithms?", a: ["0", "About 2.3", "About 10"], c: 1, why: "It gives each class a chance of 0.1, and `-ln(0.1)` is 2.3. If you see something else at the start, look for a bug." }
  ]
},
{
  id: "compressing", title: "The shape of the data", short: "A thousand numbers in ten", badge: "Essence finder",
  text: [
    "A photo has a million numbers, but not a million surprises. Dots next to each other look alike. A table of film ratings has a column for each film, but people who like one space film mostly like the next. Data nearly always has fewer real directions than columns, and finding those directions is one of the oldest and best tricks in the field.",
    "The tool is called the singular value decomposition, or SVD. It writes any matrix as `U @ diag(S) @ Vt`. The rows of `Vt` are directions, at right angles to each other. `S` says how important each one is, from large to small. And `U` says how much of each direction every row has. Keep the first ten, throw the rest away, and you have the best possible copy with only ten directions.",
    "Subtract the average first, and the same calculation is called principal component analysis, or PCA. People use it to draw data with hundreds of columns on paper, to remove noise, and to look inside language models. The idea comes back in LoRA, a cheap way to teach a large model something new: change the weights in only a few directions."
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np
from sklearn.datasets import load_digits

X, y = load_digits(return_X_y=True)
mean = X.mean(axis=0)
U, S, Vt = np.linalg.svd(X - mean, full_matrices=False)

fig, axes = plt.subplots(1, 6, figsize=(9, 1.9))
for ax, k in zip(axes, (0, 2, 5, 10, 20, 64)):
    copy = mean + (U[4, :k] * S[:k]) @ Vt[:k]
    ax.imshow(copy.reshape(8, 8), cmap="gray_r")
    ax.set_title(f"{k} numbers", fontsize=10)
    ax.axis("off")
plt.show()

fig, ax = plt.subplots(figsize=(6, 4))
dots = ax.scatter(U[:, 0] * S[0], U[:, 1] * S[1], c=y, cmap="tab10", s=8)
fig.colorbar(dots, label="digit")
ax.set_title("1,797 pictures of 64 dots, in two numbers each")
plt.show()`,
  note: "Nobody told the program which digit is which. Still the sixes, fours and zeros end up in their own corners.",
  exercises: [
    { id: "compressing-1", title: "Keep what matters",
      task: "Write `shrink(matrix, k)`. It returns two matrices, `left` and `right`, so that `left @ right` is the best copy of the matrix with only `k` directions. For a matrix of n by m, `left` is n by k and `right` is k by m. Write `kept(matrix, k)`, the share of the matrix that such a copy holds: the sum of the first `k` squared singular values, divided by the sum of all. And write `enough(matrix, share)`, which returns the smallest `k` that keeps at least that share.",
      starter: R`import numpy as np


def shrink(matrix, k):
    pass


def kept(matrix, k):
    pass


def enough(matrix, share):
    pass


if __name__ == "__main__":
    x, y = np.meshgrid(np.linspace(-3, 3, 120), np.linspace(-3, 3, 100))
    picture = np.sin(x * 2) * np.cos(y) + np.exp(-(x**2) - y**2)
    left, right = shrink(picture, 2)
    print(picture.size, "numbers became", left.size + right.size)
    print("largest mistake:", np.abs(picture - left @ right).max())
    print(kept(picture, 1), enough(picture, 0.99))
`,
      solution: R`import numpy as np


def shrink(matrix, k):
    U, S, Vt = np.linalg.svd(matrix, full_matrices=False)
    return U[:, :k] * S[:k], Vt[:k]


def kept(matrix, k):
    squares = np.linalg.svd(matrix, compute_uv=False) ** 2
    return float(squares[:k].sum() / squares.sum())


def enough(matrix, share):
    squares = np.linalg.svd(matrix, compute_uv=False) ** 2
    shares = squares.cumsum() / squares.sum()
    return int((shares < share - 1e-12).sum()) + 1


if __name__ == "__main__":
    x, y = np.meshgrid(np.linspace(-3, 3, 120), np.linspace(-3, 3, 100))
    picture = np.sin(x * 2) * np.cos(y) + np.exp(-(x**2) - y**2)
    left, right = shrink(picture, 2)
    print(picture.size, "numbers became", left.size + right.size)
    print("largest mistake:", np.abs(picture - left @ right).max())
    print(kept(picture, 1), enough(picture, 0.99))`,
      hint: "`np.linalg.svd(matrix, full_matrices=False)` returns `U`, `S` and `Vt`. Multiplying the columns of `U` by `S` is simply `U[:, :k] * S[:k]`. For `enough`, `np.cumsum` adds up as it goes.",
      checks: [
        ["Makes the best copy", R`import numpy as np
r = run(main=False); m = np.random.default_rng(0).normal(size=(9, 6)); got = r.call("shrink", m, 2).value
assert isinstance(got, tuple) and len(got) == 2, "shrink should return two matrices."
a, b = got; assert a.shape == (9, 2) and b.shape == (2, 6), f"For 9 by 6 with k = 2 the shapes are {a.shape} and {b.shape}. They should be (9, 2) and (2, 6)."
u, s, v = np.linalg.svd(m, full_matrices=False); best = np.sqrt((s[2:] ** 2).sum()); mine = np.linalg.norm(m - a @ b)
assert mine < best + 1e-6, f"Your copy is {mine:.3f} away from the matrix. The best one is {best:.3f} away. Did the singular values get lost, or used twice?"
a, b = r.call("shrink", m, 6).value; assert np.allclose(a @ b, m), "With all six directions, the copy should be perfect."`],
        ["Knows how much is kept", R`import numpy as np
r = run(main=False); m = np.diag([3., 2, 1, 0]); w = [9 / 14, 13 / 14, 1, 1]
for k in (1, 2, 3, 4):
    got = r.call("kept", m, k).value; assert got is not None and abs(got - w[k - 1]) < 1e-9, f"A matrix with the singular values 3, 2, 1 and 0 keeps {w[k - 1]:.3f} with k = {k}. I got {got}."`],
        ["Finds the smallest k", R`import numpy as np
r = run(main=False); m = np.diag([3., 2, 1, 0])
for s, w in ((.5, 1), (.7, 2), (.95, 3), (1, 3)):
    got = r.call("enough", m, s).value; assert got == w, f"With the singular values 3, 2, 1 and 0, a share of {s} needs k = {w}. I got {got}."`]
      ] },
    { id: "compressing-2", title: "Main directions",
      task: "Write the class `PCA(k)`. `fit(X)` finds the average of each column, `mean`, and the `k` most important directions, `directions`, a matrix of k by the number of columns. It returns the object itself. `transform(X)` returns `k` numbers for each row: how far it lies along each direction, seen from the average. `restore(Z)` turns those back into rows of the original size. New rows must use the average and the directions that were learned before.",
      starter: R`import numpy as np
from sklearn.datasets import load_digits


class PCA:
    def __init__(self, k):
        self.k = k

    def fit(self, X):
        return self

    def transform(self, X):
        pass

    def restore(self, Z):
        pass


if __name__ == "__main__":
    X, y = load_digits(return_X_y=True)
    pca = PCA(10).fit(X[:1500])
    new = X[1500:]
    small = pca.transform(new)
    print(new.shape, "became", small.shape)
    print("average mistake per dot:", np.abs(pca.restore(small) - new).mean())
`,
      solution: R`import numpy as np
from sklearn.datasets import load_digits


class PCA:
    def __init__(self, k):
        self.k = k

    def fit(self, X):
        self.mean = X.mean(axis=0)
        self.directions = np.linalg.svd(X - self.mean, full_matrices=False)[2][: self.k]
        return self

    def transform(self, X):
        return (X - self.mean) @ self.directions.T

    def restore(self, Z):
        return Z @ self.directions + self.mean


if __name__ == "__main__":
    X, y = load_digits(return_X_y=True)
    pca = PCA(10).fit(X[:1500])
    new = X[1500:]
    small = pca.transform(new)
    print(new.shape, "became", small.shape)
    print("average mistake per dot:", np.abs(pca.restore(small) - new).mean())`,
      hint: "The directions are the first `k` rows of `Vt`, for the data minus its average. How far a row lies along a direction is their dot product, so for all rows at once: `(X - self.mean) @ self.directions.T`.",
      checks: [
        ["Learns the directions", R`import numpy as np
P = run(main=False).vars["PCA"]; g = np.random.default_rng(0); X = g.normal(size=(300, 1)) @ np.array([[3., 4, 0]]) + g.normal(0, .01, (300, 3)) + [5, 0, -5]
p = P(2).fit(X); assert p is not None, "fit should return self."
assert np.allclose(p.mean, X.mean(0)), "mean should hold the average of each column."
assert np.shape(p.directions) == (2, 3), f"directions has the shape {np.shape(p.directions)}. For k = 2 and three columns it should be (2, 3)."
assert np.allclose(np.abs(p.directions[0]), [.6, .8, 0], atol=.01), f"These points lie along the arrow (3, 4, 0), so the first direction is (0.6, 0.8, 0) or its opposite. I got {np.round(p.directions[0], 2).tolist()}. Did you subtract the average?"
assert np.allclose(p.directions @ p.directions.T, np.eye(2), atol=1e-8), "The directions should have length 1, and stand at right angles."`],
        ["Shrinks and restores", R`import numpy as np
P = run(main=False).vars["PCA"]; g = np.random.default_rng(1); X = g.normal(size=(50, 5)) @ g.normal(size=(5, 5)) + 3; p = P(5).fit(X)
z = p.transform(X); assert z is not None and z.shape == (50, 5), "transform should return k numbers for each row."
assert np.allclose(z.mean(0), 0, atol=1e-8), "Seen from the average, the numbers should be 0 on average."
assert np.allclose(p.restore(z), X), "With as many directions as columns, restore should give back exactly the same rows."
q = P(2).fit(X); s = np.linalg.svd(X - X.mean(0), compute_uv=False); e = np.linalg.norm(X - q.restore(q.transform(X)))
assert abs(e - np.sqrt((s[2:] ** 2).sum())) < 1e-6, f"With 2 directions the copy is {e:.3f} away. The best one is {np.sqrt((s[2:] ** 2).sum()):.3f} away."`],
        ["Treats new rows the same way", R`import numpy as np
P = run(main=False).vars["PCA"]; g = np.random.default_rng(2); p = P(2).fit(g.normal(size=(40, 4)) + 2); m = np.array(p.mean); new = np.full((1, 4), 9.)
z = p.transform(new); assert np.allclose(z, (new - m) @ p.directions.T), "A new row should be compared with the average that was learned in fit, not with its own."
assert np.allclose(p.mean, m), "transform changed the average."`]
      ] }
  ],
  quiz: [
    { q: "The singular values of a table are 90, 40, 1, 0.8 and 0.5. What does that tell you?", a: ["The table has mistakes", "Two directions say nearly everything", "You need all five"], c: 1, why: "After the second one, the rest is tiny. It is often just noise." },
    { q: "One column is in millimetres and the others in kilometres. What happens in PCA?", a: ["Nothing", "The millimetres seem most important, because their numbers are large", "The kilometres win"], c: 1, why: "PCA looks for where the numbers vary most. So bring the columns to the same scale first." },
    { q: "You replace a layer of 1000 by 1000 weights by two of 1000 by 8 and 8 by 1000. How many weights are left?", a: ["8,000", "16,000", "64,000"], c: 1, why: "Two times 8,000, in place of a million. LoRA works this way." }
  ]
},
{
  id: "word-vectors", project: true, title: "Word vectors from nothing", short: "Project: meaning from company", badge: "Word whisperer",
  text: [
    "Tell me who your friends are, and I will tell you who you are. It works for words too. Words with the same kind of neighbours have a similar meaning. In this project you turn plain text into vectors in which `king` lies close to `queen`, and nobody explains a single word to the program. It uses all four lessons before this one."
  ],
  steps: [
    "`words(text)` returns a list of the words in small letters. Only the letters a to z count, and everything else separates.",
    "`count_pairs(texts, reach=2)` returns two things: a sorted list of all different words, and a square table. Row `i`, column `j` holds how often word `j` stands at most `reach` places before or after word `i`, in the same text.",
    "`surprise_table(counts)` says how much more often two words meet than by chance. For each pair: `log2(pair * total / (row * column))`, where `total` is the sum of the table, and `row` and `column` are the sums of that row and that column. Pairs that never meet, and those that meet less than by chance, become 0.",
    "`Words(texts, size=20, reach=2)` puts it together. It has `names`, the list of words, and `vectors`, a matrix with `size` numbers for each word: the first columns of `U`, each multiplied by the root of its singular value.",
    "`near(word, n=5)` returns the `n` words with the highest cosine similarity, best first, without the word itself. An unknown word raises a `KeyError`."
  ],
  exercises: [
    { id: "word-vectors-1", title: "Build the vectors", points: 60,
      task: "Write the three functions and the class. The program at the bottom makes 3,000 short sentences to learn from. After that, try a text of your own: a whole book works best.",
      starter: R`import random
import re

import numpy as np


def words(text):
    pass


def count_pairs(texts, reach=2):
    pass


def surprise_table(counts):
    pass


class Words:
    def __init__(self, texts, size=20, reach=2):
        pass

    def near(self, word, n=5):
        pass


def sentences(count, seed=0):
    """Small stories about royals, animals and food."""
    dice = random.Random(seed)
    royal, animal, food = ["king", "queen", "prince"], ["dog", "cat", "horse"], ["bread", "cheese", "soup"]
    shapes = [
        lambda: f"The {dice.choice(royal)} rules the {dice.choice(['castle', 'country'])}.",
        lambda: f"A {dice.choice(royal)} wears a {dice.choice(['crown', 'robe'])}.",
        lambda: f"The {dice.choice(animal)} runs through the {dice.choice(['garden', 'field'])}.",
        lambda: f"My {dice.choice(animal)} sleeps in the {dice.choice(['barn', 'garden'])}.",
        lambda: f"We eat {dice.choice(food)} with {dice.choice(['salt', 'butter'])}.",
        lambda: f"The {dice.choice(royal + animal)} eats {dice.choice(food)}.",
    ]
    return [dice.choice(shapes)() for _ in range(count)]


if __name__ == "__main__":
    model = Words(sentences(3000), size=10)
    for word in ("king", "dog", "bread", "crown"):
        print(word, "is near", model.near(word, 3))
`,
      solution: R`import random
import re

import numpy as np


def words(text):
    return re.findall(r"[a-z]+", text.lower())


def count_pairs(texts, reach=2):
    lists = [words(text) for text in texts]
    names = sorted({word for line in lists for word in line})
    place = {word: number for number, word in enumerate(names)}
    counts = np.zeros((len(names), len(names)))
    for line in lists:
        for i, word in enumerate(line):
            for other in line[max(0, i - reach) : i] + line[i + 1 : i + 1 + reach]:
                counts[place[word], place[other]] += 1
    return names, counts


def surprise_table(counts):
    expected = counts.sum(axis=1, keepdims=True) * counts.sum(axis=0, keepdims=True)
    result = np.zeros_like(counts, dtype=float)
    met = counts > 0
    result[met] = np.log2(counts[met] * counts.sum() / expected[met])
    return np.maximum(result, 0)


class Words:
    def __init__(self, texts, size=20, reach=2):
        self.names, counts = count_pairs(texts, reach)
        U, S, _ = np.linalg.svd(surprise_table(counts))
        self.vectors = U[:, :size] * np.sqrt(S[:size])

    def near(self, word, n=5):
        if word not in self.names:
            raise KeyError(word)
        lengths = np.linalg.norm(self.vectors, axis=1)
        lengths[lengths == 0] = 1
        table = self.vectors / lengths[:, None]
        scores = table @ table[self.names.index(word)]
        order = np.argsort(-scores, kind="stable")
        return [self.names[i] for i in order if self.names[i] != word][:n]


def sentences(count, seed=0):
    """Small stories about royals, animals and food."""
    dice = random.Random(seed)
    royal, animal, food = ["king", "queen", "prince"], ["dog", "cat", "horse"], ["bread", "cheese", "soup"]
    shapes = [
        lambda: f"The {dice.choice(royal)} rules the {dice.choice(['castle', 'country'])}.",
        lambda: f"A {dice.choice(royal)} wears a {dice.choice(['crown', 'robe'])}.",
        lambda: f"The {dice.choice(animal)} runs through the {dice.choice(['garden', 'field'])}.",
        lambda: f"My {dice.choice(animal)} sleeps in the {dice.choice(['barn', 'garden'])}.",
        lambda: f"We eat {dice.choice(food)} with {dice.choice(['salt', 'butter'])}.",
        lambda: f"The {dice.choice(royal + animal)} eats {dice.choice(food)}.",
    ]
    return [dice.choice(shapes)() for _ in range(count)]


if __name__ == "__main__":
    model = Words(sentences(3000), size=10)
    for word in ("king", "dog", "bread", "crown"):
        print(word, "is near", model.near(word, 3))`,
      hint: "Give each word a number with a dictionary, because `names.index(...)` is slow in a loop. The neighbours of place `i` are `line[max(0, i - reach) : i]` and `line[i + 1 : i + 1 + reach]`. In the table of surprise, calculate only where `counts > 0`, so that you never take the logarithm of 0.",
      checks: [
        ["Splits the text", R`got = run(main=False).call("words", "It's 5 o'clock: WAKE up, Anna-Maria!").value
assert got == ["it", "s", "o", "clock", "wake", "up", "anna", "maria"], f"I got {got}."`],
        ["Counts the neighbours", R`import numpy as np
r = run(main=False); n, c = r.call("count_pairs", ["a b c a", "b"], 1).value; assert list(n) == ["a", "b", "c"], f"The words are {n}. They should be a, b and c, sorted."
assert np.array(c).tolist() == [[0, 1, 1], [1, 0, 1], [1, 1, 0]], f"For 'a b c a' with a reach of 1, the table is {np.array(c).tolist()}. It should be [[0, 1, 1], [1, 0, 1], [1, 1, 0]]."
n, c = r.call("count_pairs", ["a b c a", "b"], 3).value; assert np.array(c).tolist() == [[2, 2, 2], [2, 0, 1], [2, 1, 0]], f"With a reach of 3, the table is {np.array(c).tolist()}. It should be [[2, 2, 2], [2, 0, 1], [2, 1, 0]]. A word at the start has no neighbours before it, and the same word can be its own neighbour."`],
        ["Measures the surprise", R`import numpy as np
got = run(main=False).call("surprise_table", np.array([[0., 4, 0], [4, 0, 1], [0, 1, 6]])).value
want = [[0, np.log2(16 / 5), 0], [np.log2(16 / 5), 0, 0], [0, 0, np.log2(6 * 16 / 49)]]
assert got is not None and np.allclose(got, want), f"I got {np.round(got, 3).tolist()}. It should be {np.round(want, 3).tolist()}. Negative numbers become 0."`],
        ["Makes the vectors", R`import numpy as np
r = run(main=False); t = r.call("sentences", 400).value; m = r.vars["Words"](t, size=6); n = len(m.names)
assert np.shape(m.vectors) == (n, 6), f"vectors has the shape {np.shape(m.vectors)}. It should be ({n}, 6)."
u, s, _ = np.linalg.svd(r.call("surprise_table", r.call("count_pairs", t).value[1]).value)
assert np.allclose(np.linalg.norm(m.vectors, axis=0) ** 2, s[:6], atol=1e-6), "Multiply each column of U by the root of its singular value."`],
        ["Finds what belongs together", R`r = run(main=False); m = r.vars["Words"](r.call("sentences", 3000, 5).value, size=10)
for g in (["king", "queen", "prince"], ["dog", "cat", "horse"], ["bread", "cheese", "soup"]):
    for w in g:
        got = m.near(w, 2); assert sorted(got) == sorted(x for x in g if x != w), f"Near {w} I expected the other two of {', '.join(g)}. I got {got}."
assert len(m.near("king")) == 5, "Without n, near should give five words."
try: m.near("spaceship")
except KeyError: pass
else: raise AssertionError("A word that it has never seen should raise a KeyError.")`]
      ] }
  ],
  quiz: [
    { q: "`hot` and `cold` often end up close to each other. Why?", a: ["A mistake in the code", "They stand between the same kind of words", "They have the same number of letters"], c: 1, why: "Hot soup, cold soup. This method sees who keeps the same company, and opposites do." },
    { q: "Why not simply use the counts, without the surprise?", a: ["Words such as `the` meet everybody, and would drown out the rest", "Counting takes too long", "Counts cannot go into a matrix"], c: 0, why: "Meeting `the` says nothing about a word. Meeting `crown` does." }
  ]
},
{
  id: "pytorch", title: "Your first model in PyTorch", short: "Train a real network, in Google Colab", badge: "Torch bearer",
  text: [
    "You have built automatic gradients, a network and an optimizer by hand. PyTorch gives you all of that, tested and quick, and it can use a graphics card. It is what most AI research is written in. An array is called a tensor there, and it works nearly like in NumPy. The difference is that it can remember how it was made, and that `.to(\"cuda\")` moves it to the graphics card.",
    "A model is a class that inherits from `nn.Module`. In `__init__` you name the layers, and in `forward` you say how the data flows through them. A training step is always the same: predict, calculate the loss, clear the old gradients, walk back, take a step. You will write those five lines hundreds of times.",
    "PyTorch cannot run inside this page. So this lesson continues in Google Colab, a free notebook in your browser, on a computer of Google. You need a Google account. The notebook tells you what to do, checks your work, and gives you a code at the end. Type that code here, and the lesson is done."
  ],
  samples: [
    { title: "The five lines", python: true, text: "This is the heart of nearly every training program. Compare it with your own network from the Expert level.", code: R`for images, labels in batches:
    scores = model(images)                                # 1. predict
    loss = nn.functional.cross_entropy(scores, labels)    # 2. how surprised are we?
    optimizer.zero_grad()                                 # 3. clear the old gradients
    loss.backward()                                       # 4. find the new ones
    optimizer.step()                                      # 5. take a small step` }
  ],
  exercises: [
    { id: "pytorch-1", title: "Teach a network to see clothes", points: 30, colab: "pytorch-1", unit: "right on new pictures",
      task: "In the notebook you prepare 70,000 small pictures of clothes, write a network, and train it until it recognises at least 85% of the pictures that it has never seen. It takes about half an hour, and the training itself only about a minute.",
      hint: "Each task in the notebook has a check below it that tells you what is still wrong. The three tasks follow the text of this lesson. When you are really stuck, open the notebook with the solution." }
  ],
  quiz: [
    { q: "What happens when you forget `optimizer.zero_grad()`?", a: ["PyTorch stops with an error", "The gradients of all earlier steps pile up", "Nothing"], c: 1, why: "There is no error, and the training goes strangely wrong. That makes it a famous bug." },
    { q: "The model is on the graphics card, and the pictures are not. What happens?", a: ["PyTorch moves them by itself", "It gets slower", "You get an error about devices"], c: 2, why: "Both have to be on the same device. Move the data with `.to(device)`." },
    { q: "Why do you test inside `with torch.no_grad():`?", a: ["Because then PyTorch does not remember the calculation, which saves time and memory", "Because otherwise the test changes the weights", "Because the results are better"], c: 0, why: "Weights only change with `optimizer.step()`. But remembering every calculation costs a lot for nothing." }
  ]
},
{
  id: "tensors", title: "Think in tensors", short: "Shapes, broadcasting and no loops", badge: "Shape shifter",
  text: [
    "Everything in PyTorch is a tensor: a block of numbers with a shape. A colour photo is (3, height, width), a batch of them (32, 3, height, width), and a text (words, numbers for each word). Half of the work in AI is knowing which dimension means what. So write the shapes in your comments, and print them when you are lost.",
    "A graphics card has thousands of small calculators that all do the same thing at the same moment. A loop in Python feeds them one number at a time, and then they are bored. One operation on a whole tensor keeps them all busy. That is why people go to such lengths to write things without a loop. Broadcasting helps: a dimension of 1 stretches to fit the other tensor.",
    "This lesson runs in Colab. You write four small functions, and with them you recognise clothes without training anything."
  ],
  samples: [
    { title: "A small phrase book", python: true, text: "The operations that you will meet every day, with the shapes that come out.", code: R`x = torch.randn(32, 3, 28, 28)    # a batch of 32 colour pictures

x.shape                  # (32, 3, 28, 28)
x.mean(dim=0)            # (3, 28, 28): the average picture
x.mean(dim=(2, 3))       # (32, 3): the average of each colour
x.flatten(1)             # (32, 2352): one row for each picture
x[:, 0]                  # (32, 28, 28): only red
x[:, :, None]            # (32, 3, 1, 28, 28): a new dimension
x.permute(0, 2, 3, 1)    # (32, 28, 28, 3): colours last, as Matplotlib wants
torch.stack([a, b])      # a new dimension in front
torch.cat([a, b])        # longer in the first dimension
x.item()                 # one number for Python, only when x holds just one` }
  ],
  exercises: [
    { id: "tensors-1", title: "Four functions without a loop", points: 30, colab: "tensors-1", unit: "right without any training",
      task: "In the notebook you bring colours to the same scale, calculate all distances between two groups of points at once, pick numbers from a table, and let PyTorch walk downhill. Together they recognise clothes. It takes about 40 minutes.",
      hint: "Write down the shape of each step on paper first. When two shapes do not fit, add a dimension of 1 with `None`, or keep one with `keepdim=True`." }
  ],
  quiz: [
    { q: "What is the shape of `torch.zeros(5, 1) + torch.zeros(1, 7)`?", a: ["(5, 7)", "(6, 8)", "It gives an error"], c: 0, why: "Each dimension of 1 stretches to fit the other one." },
    { q: "You have scores of the shape (16, 1) and answers of the shape (16,). What does `scores - answers` give?", a: ["(16,)", "(16, 1)", "(16, 16)"], c: 2, why: "PyTorch compares from the right: 1 stretches to 16, and a new dimension appears on the left. There is no error, only nonsense. This is a classic." },
    { q: "Why is one operation on a million numbers quicker than a million small ones?", a: ["PyTorch skips the zeros", "The hardware does them side by side, and Python only has to ask once", "Python has a limit on loops"], c: 1, why: "Each request from Python costs time. One request can keep thousands of calculators busy." }
  ]
},
{
  id: "data", title: "Feeding a model", short: "From a folder of files to batches", badge: "Good cook",
  text: [
    "In exercises the data lies ready in one tensor. In real life it is a folder with 200,000 photos, which do not fit in memory. PyTorch splits the job in two. A `Dataset` knows how many examples there are, and how to fetch number `i`. A `DataLoader` picks numbers at random, fetches them with several workers at once, and stacks them into batches.",
    "Fetching is also the moment to vary. Shift a photo a little, mirror it, make it darker, and the model never sees exactly the same one twice. That is data augmentation. It costs nothing, and it often helps more than a larger network. One rule: the label must stay true.",
    "Most mistakes in AI are not in the network but in the data. Labels that shifted by one row, photos lying on their side, the same picture in training and test. So always look at one batch with your own eyes before you train."
  ],
  samples: [
    { title: "The pattern", python: true, text: "Any kind of data fits in this: photos, sounds, texts, rows of a database.", code: R`from torch.utils.data import DataLoader, Dataset


class Photos(Dataset):
    def __init__(self, paths, labels):
        self.paths, self.labels = paths, labels

    def __len__(self):
        return len(self.paths)

    def __getitem__(self, i):
        return load_photo(self.paths[i]), self.labels[i]


loader = DataLoader(Photos(paths, labels), batch_size=32, shuffle=True, num_workers=2)
for pictures, labels in loader:
    ...` }
  ],
  exercises: [
    { id: "data-1", title: "Feed it your own files", points: 30, colab: "data-1", unit: "of the shifted digits right",
      task: "In the notebook you write a dataset for a folder with 14,000 picture files, a function that shifts pictures, and one that puts texts of different lengths in one batch. Then you see how a model learns to read digits anywhere in the picture. It takes about 40 minutes.",
      hint: "Each function is short. For the dataset, collect the paths in `__init__` and open the file in `__getitem__`. For texts of different lengths, first find the longest one of the batch." }
  ],
  quiz: [
    { q: "Where should a dataset open the photo files?", a: ["In `__init__`, all at once", "In `__getitem__`, one at a time", "In `__len__`"], c: 1, why: "Then only the photos that are needed now are in memory." },
    { q: "You teach a model to tell left shoes from right shoes. Which change ruins it?", a: ["Making photos darker", "Shifting them a little", "Mirroring them"], c: 2, why: "A mirrored left shoe is a right shoe, but it keeps the label of a left one." },
    { q: "A batch holds texts of 5 and 9 words, filled up with zeros. What is the mask for?", a: ["It tells which places are real words", "It hides the labels", "It makes the batch smaller"], c: 0, why: "Without it, the model would treat the filling as if it were text." }
  ]
},
{
  id: "saving", title: "Save it, and go on tomorrow", short: "Checkpoints, and using a graphics card", badge: "Safe keeper",
  text: [
    "Training can take minutes, days or months, and something always goes wrong: the power, a full disk, Colab that closes after some hours. So people save a checkpoint after each round. It holds everything that is needed to go on as if nothing happened: the weights, the memory of the optimizer, and the number of the round. Forget the optimizer, and the loss jumps up when you go on.",
    "Save the best round as well as the last. After a while a network starts to learn by heart, and the best moment has passed. The validation loss tells you when that was.",
    "Be careful with files from others. The old way of saving in Python, pickle, can run any code when you open such a file. `torch.load(path, weights_only=True)` refuses that, and it is the standard in newer versions of PyTorch. For sharing, many people use the `safetensors` format, which holds numbers and nothing else."
  ],
  samples: [
    { title: "A graphics card in three habits", python: true, text: "The same program runs with and without one.", code: R`device = "cuda" if torch.cuda.is_available() else "cpu"

model = Net().to(device)                     # 1. the model moves once
for images, labels in loader:
    images = images.to(device)               # 2. each batch moves too
    labels = labels.to(device)
    ...

weights = torch.load("net.pt", map_location=device, weights_only=True)    # 3. files go where you are` }
  ],
  exercises: [
    { id: "saving-1", title: "A run that can stop at any time", points: 30, colab: "saving-1", unit: "right on new pictures",
      task: "In the notebook you save and load a complete training run, and make one that goes on after a break with exactly the same result. Then you keep the weights of the best round. It takes about 40 minutes.",
      hint: "Save one dictionary with three things: `model.state_dict()`, `optimizer.state_dict()` and the round. For the best weights, make a real copy with `copy.deepcopy`, because `state_dict` points at the live ones." }
  ],
  quiz: [
    { q: "What is in a `state_dict`?", a: ["The code of the class", "A name and a tensor for each set of weights", "The training examples"], c: 1, why: "So you need the class as well to use it." },
    { q: "You kept `best = model.state_dict()` in round 5, and trained until round 20. What is in `best`?", a: ["The weights of round 5", "The weights of round 20", "Nothing"], c: 1, why: "It points at the same tensors that training goes on changing. Make a copy." },
    { q: "Somebody sends you a model as a pickle file. Why be careful?", a: ["It may be too large", "Opening it can run code on your computer", "It only works on their computer"], c: 1, why: "Use `weights_only=True`, or ask for a safetensors file." }
  ]
},
{
  id: "house-prices", project: true, title: "House prices with a network", short: "Project: from a census to a price", badge: "Estate agent",
  text: [
    "In the Advanced level you predicted a price with scikit-learn. Now you do it with a network of your own, on 20,640 real neighbourhoods in California. The network is the easy part. Good columns, an honest split and the right scale make the difference."
  ],
  steps: [
    "Turn raw counts into numbers that say something, such as rooms per household.",
    "Split into training, validation and test rows, and bring all columns to one scale, with numbers from the training rows only.",
    "Build a network with as many hidden layers as you ask for.",
    "Train on the logarithm of the price, and keep the weights of the best round.",
    "Look at the mistakes on a map, and find out what is strange about the most expensive houses."
  ],
  exercises: [
    { id: "house-prices-1", title: "Build it in Colab", points: 60, colab: "house-prices-1", unit: "of the differences in price explained",
      task: "The notebook has the data and four tasks, each with a check. Your model has to explain at least 74% of the differences in price, for houses that it has never seen. It takes about an hour, and the training itself less than a minute.",
      hint: "The check of each task tells you what is wrong. Watch the shape of what the network returns: (16,), and not (16, 1)." }
  ],
  quiz: [
    { q: "You bring all columns to one scale with the average of all rows, and then split off the test rows. What is wrong?", a: ["Nothing", "The test rows had a say in the scale, so the test is not quite honest", "The training gets slower"], c: 1, why: "Here it hardly matters, but with little data it can. Split first, always." },
    { q: "Why predict the logarithm of the price?", a: ["Then a mistake of 10% counts the same for a cheap and an expensive house", "Because prices cannot be negative in PyTorch", "It makes the network smaller"], c: 0, why: "A fixed difference in the logarithm is a fixed percentage of the price." }
  ]
},
{
  id: "starting-weights", title: "A good start", short: "Why the first random numbers matter", badge: "Early bird",
  text: [
    "Before training, the weights are random. But how large should they be? Every layer multiplies its input. If a layer makes the numbers 1.5 times as large, then after 30 layers they are 200,000 times as large. If it makes them half as large, nothing is left. The gradients on the way back have the same problem. This kept deep networks from working for many years.",
    "The cure is simple. A sum of `n` random numbers grows with the root of `n`. So divide by that root: give the weights a spread of `1 / sqrt(inputs)`, and the numbers keep their size. ReLU throws away half of them, the negative ones, so there you need `sqrt(2 / inputs)`. That is called He initialisation, after Kaiming He. For `tanh`, people use Xavier initialisation, `sqrt(2 / (inputs + outputs))`, which also looks at the way back.",
    "Never start with zeros. All neurons of a layer would then calculate the same thing and get the same gradient, and stay copies of each other for ever. Only the biases may begin at zero. PyTorch picks a decent start for you, but as soon as you build something of your own, you should check the size of the numbers in each layer."
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(0)
start = rng.normal(size=(200, 256))

fig, ax = plt.subplots(figsize=(7, 3.8))
for name, spread in (("0.05", 0.05), ("sqrt(2 / 256)", np.sqrt(2 / 256)), ("0.15", 0.15)):
    x, sizes = start, []
    for _ in range(30):
        x = np.maximum(0, x @ rng.normal(0, spread, (256, 256)))
        sizes.append(np.sqrt((x**2).mean()))
    ax.semilogy(range(1, 31), sizes, label=f"spread {name}", linewidth=2)
ax.set_xlabel("layer")
ax.set_ylabel("size of the numbers")
ax.legend()
plt.show()`,
  note: "Each line on the vertical axis is a hundred or more times the one below it. Between 0.05 and 0.15 there is one value that keeps the numbers alive.",
  exercises: [
    { id: "starting-weights-1", title: "The right spread",
      task: "Write `start(inputs, outputs, kind, rng)`. It returns a matrix of inputs by outputs with random numbers from `rng.normal`, with an average of 0. The spread depends on `kind`: `he` gives `sqrt(2 / inputs)`, `xavier` gives `sqrt(2 / (inputs + outputs))`, and any other name raises a `ValueError`. Then write `network(sizes, kind, rng)`, for a list such as `[784, 100, 10]`. It returns a list of pairs `(weights, biases)`, one for each layer. The biases start at 0.",
      starter: R`import numpy as np


def start(inputs, outputs, kind, rng):
    pass


def network(sizes, kind, rng):
    pass


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    for weights, biases in network([784, 100, 10], "he", rng):
        print(weights.shape, biases.shape, weights.std().round(4))
`,
      solution: R`import numpy as np


def start(inputs, outputs, kind, rng):
    if kind == "he":
        spread = np.sqrt(2 / inputs)
    elif kind == "xavier":
        spread = np.sqrt(2 / (inputs + outputs))
    else:
        raise ValueError(f"unknown kind: {kind}")
    return rng.normal(0, spread, (inputs, outputs))


def network(sizes, kind, rng):
    return [(start(a, b, kind, rng), np.zeros(b)) for a, b in zip(sizes, sizes[1:])]


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    for weights, biases in network([784, 100, 10], "he", rng):
        print(weights.shape, biases.shape, weights.std().round(4))`,
      hint: "`rng.normal(0, spread, (inputs, outputs))` draws the whole matrix at once. `zip(sizes, sizes[1:])` gives the pairs of sizes: 784 and 100, then 100 and 10.",
      checks: [
        ["Has the right spread", R`import numpy as np
r = run(main=False)
for k, i, o, w in (("he", 500, 300, np.sqrt(2 / 500)), ("he", 100, 900, np.sqrt(2 / 100)), ("xavier", 500, 300, np.sqrt(2 / 800)), ("xavier", 100, 900, np.sqrt(2 / 1000))):
    m = r.call("start", i, o, k, np.random.default_rng(0)).value; assert m is not None and m.shape == (i, o), f"start({i}, {o}) should give a matrix of {i} by {o}."
    assert abs(m.std() / w - 1) < .02 and abs(m.mean()) < .05 * w, f"{k} for {i} to {o} has a spread of {m.std():.4f}. It should be {w:.4f}, with an average of 0."`],
        ["Refuses unknown names", R`import numpy as np
f = run(main=False).vars["start"]
try: f(3, 3, "magic", np.random.default_rng(0))
except ValueError: pass
else: raise AssertionError("An unknown kind should raise a ValueError.")`],
        ["Builds all layers", R`import numpy as np
n = run(main=False).call("network", [784, 100, 100, 10], "he", np.random.default_rng(1)).value
assert [(w.shape, b.shape) for w, b in n] == [((784, 100), (100,)), ((100, 100), (100,)), ((100, 10), (10,))], f"The shapes are {[(w.shape, np.shape(b)) for w, b in n]}."
assert all((b == 0).all() for _, b in n), "The biases should start at 0."
assert abs(n[0][0].std() - np.sqrt(2 / 784)) < .002 and abs(n[1][0].std() - np.sqrt(2 / 100)) < .01, "Each layer needs the spread for its own number of inputs."
x = np.random.default_rng(2).normal(size=(50, 784)); assert not np.allclose(n[1][0][:10, :10], n[2][0][:10, :10]), "Two layers have the same random numbers. Use the same rng for all, and do not make a new one."`]
      ] },
    { id: "starting-weights-2", title: "A health check",
      task: "Write `checkup(X, layers)`. `layers` is a list of pairs `(weights, biases)`. Send `X` through all of them, with ReLU after each layer: `max(0, x @ weights + biases)`. Return a list with a dictionary for each layer. `size` is the root of the average square of the numbers after the ReLU. `dead` is the share of neurons (columns) that are 0 for every single row. Then write `verdict(report)`. It returns `vanishing` when the last size is less than a hundredth of the first, `exploding` when it is more than a hundred times the first, `dying` when any layer has more than half of its neurons dead, and otherwise `healthy`. Check them in that order.",
      starter: R`import numpy as np


def checkup(X, layers):
    pass


def verdict(report):
    pass


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    X = rng.normal(size=(100, 64))
    for spread in (0.05, np.sqrt(2 / 64), 0.4):
        layers = [(rng.normal(0, spread, (64, 64)), np.zeros(64)) for _ in range(15)]
        report = checkup(X, layers)
        print(f"spread {spread:.3f}: last size {report[-1]['size']:.2g}, {verdict(report)}")
`,
      solution: R`import numpy as np


def checkup(X, layers):
    report = []
    for weights, biases in layers:
        X = np.maximum(0, X @ weights + biases)
        report.append({
            "size": float(np.sqrt((X**2).mean())),
            "dead": float((X == 0).all(axis=0).mean()),
        })
    return report


def verdict(report):
    first, last = report[0]["size"], report[-1]["size"]
    if last < first / 100:
        return "vanishing"
    if last > first * 100:
        return "exploding"
    if any(layer["dead"] > 0.5 for layer in report):
        return "dying"
    return "healthy"


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    X = rng.normal(size=(100, 64))
    for spread in (0.05, np.sqrt(2 / 64), 0.4):
        layers = [(rng.normal(0, spread, (64, 64)), np.zeros(64)) for _ in range(15)]
        report = checkup(X, layers)
        print(f"spread {spread:.3f}: last size {report[-1]['size']:.2g}, {verdict(report)}")`,
      hint: "`(X == 0).all(axis=0)` gives one `True` or `False` for each neuron, and the average of those is a share. Use the result of a layer as the input of the next.",
      checks: [
        ["Measures each layer", R`import numpy as np
X = np.array([[1., 2], [3, -1]]); L = [(np.array([[1., -1, 0], [0, -1, 1]]), np.array([0., 0, 0])), (np.eye(3) * 2, np.array([1., 0, -10]))]
got = run(main=False).call("checkup", X, L).value; assert got is not None and len(got) == 2, "checkup should return a dictionary for each layer."
w = [np.sqrt((1 + 9 + 4) / 6), np.sqrt((9 + 49) / 6)]
assert abs(got[0]["size"] - w[0]) < 1e-9 and abs(got[0]["dead"] - 1 / 3) < 1e-9, f"For my first small layer I got {got[0]}. It should be a size of {w[0]:.4f} and a dead share of 0.3333. One of its three neurons is always 0."
assert abs(got[1]["size"] - w[1]) < 1e-9 and abs(got[1]["dead"] - 2 / 3) < 1e-9, f"For the second layer I got {got[1]}. It should be a size of {w[1]:.4f} and a dead share of 0.6667. Do you pass on the numbers after the ReLU, and add the biases?"`],
        ["Gives a verdict", R`r = run(main=False); L = lambda *p: [{"size": s, "dead": d} for s, d in p]
for p, w in ((L((1, 0), (.5, .1)), "healthy"), (L((1, 0), (.009, .9)), "vanishing"), (L((.1, 0), (11, 0)), "exploding"), (L((1, .6), (1, 0)), "dying"), (L((1, .5), (100, .5)), "healthy")):
    got = r.call("verdict", p).value; assert got == w, f"For {p} I got {got!r}. It should be {w!r}."`]
      ] }
  ],
  quiz: [
    { q: "All weights start at 0. What happens?", a: ["It learns, but slowly", "All neurons of a layer stay the same", "It learns faster, because nothing is wrong yet"], c: 1, why: "The same numbers in, the same gradient back. A layer of a hundred neurons then works like one." },
    { q: "A layer has 200 inputs and is followed by ReLU. Which spread do you take?", a: ["0.1", "1", "0.01"], c: 0, why: "The root of 2 / 200 is 0.1." },
    { q: "The numbers in your network become 1.1 times as large in each layer. Is that a problem?", a: ["Never", "Not with 3 layers, but with 100 layers it is", "Always"], c: 1, why: "1.1 to the power 3 is 1.3, and to the power 100 it is almost 14,000." }
  ]
},
{
  id: "normalising", title: "Keep the numbers calm", short: "Batch norm, layer norm and RMS norm", badge: "Peacemaker",
  text: [
    "A good start keeps the numbers at a healthy size, but training moves the weights, and after a while the balance is gone. So modern networks repair it all the time. A normalisation layer takes the numbers that pass by, subtracts their average, and divides by their spread. Then each next layer always gets numbers of the same size, and you can train faster with larger steps.",
    "The question is: the average of what? Batch norm takes each column, over all examples of a batch. It works very well for pictures. But during a test there may be only one example, so it remembers a running average from the training. That makes it behave differently in `train()` and `eval()`, and it causes many bugs.",
    "Layer norm takes each row: all numbers of one example. It does not care about the rest of the batch, and it has no memory. Language models use it, or a simpler one, RMS norm, which only divides by the size and does not subtract anything. All of them end with a gain, and mostly a shift, that the network learns. So if it really needs large numbers somewhere, it can have them."
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(0)
# 8 examples with 12 numbers each. Some examples are loud, some columns are high.
x = rng.normal(size=(8, 12)) * rng.uniform(0.3, 2, (8, 1)) + rng.normal(0, 2, 12)

by_column = (x - x.mean(axis=0)) / x.std(axis=0)
by_row = (x - x.mean(axis=1, keepdims=True)) / x.std(axis=1, keepdims=True)

fig, axes = plt.subplots(1, 3, figsize=(10, 3), sharey=True)
for ax, table, title in zip(axes, (x, by_column, by_row), ("before", "batch norm: each column", "layer norm: each row")):
    ax.imshow(table, cmap="RdBu", vmin=-4, vmax=4, aspect="auto")
    ax.set_title(title, fontsize=10)
    ax.set_xlabel("numbers of an example")
axes[0].set_ylabel("examples")
fig.tight_layout()
plt.show()
print("columns after batch norm:", by_column.mean(axis=0).round(6)[:3], by_column.std(axis=0).round(6)[:3])
print("rows after layer norm:   ", by_row.mean(axis=1).round(6)[:3], by_row.std(axis=1).round(6)[:3])`,
  note: "On the left you see the columns as stripes. Batch norm removes them. Layer norm keeps the stripes, because it only looks along a row.",
  exercises: [
    { id: "normalising-1", title: "Batch norm, with its memory",
      task: "Write the class `BatchNorm(size)`. It has `gain` (all ones) and `shift` (all zeros), and the running averages `mean` (zeros) and `var` (ones), each with `size` numbers. Calling it with `x` of the shape (batch, size) and `training=True` takes the average and the variance of each column, and calculates `(x - average) / sqrt(variance + 0.00001)`. It also updates its memory: `mean = 0.9 * mean + 0.1 * average`, and the same for `var`. With `training=False` it uses the memory in place of the batch, and changes nothing. Either way, the result is multiplied by `gain`, and `shift` is added.",
      starter: R`import numpy as np


class BatchNorm:
    def __init__(self, size):
        pass

    def __call__(self, x, training):
        pass


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    layer = BatchNorm(3)
    for _ in range(100):
        out = layer(rng.normal([5, -2, 0], [1, 3, 0.1], (32, 3)), training=True)
    print("after training:", out.mean(axis=0).round(3), out.std(axis=0).round(3))
    print("memory:", layer.mean.round(2), np.sqrt(layer.var).round(2))
    print("one new row:", layer(np.array([[6.0, -2, 0]]), training=False).round(2))
`,
      solution: R`import numpy as np


class BatchNorm:
    def __init__(self, size):
        self.gain, self.shift = np.ones(size), np.zeros(size)
        self.mean, self.var = np.zeros(size), np.ones(size)

    def __call__(self, x, training):
        mean, var = self.mean, self.var
        if training:
            mean, var = x.mean(axis=0), x.var(axis=0)
            self.mean = 0.9 * self.mean + 0.1 * mean
            self.var = 0.9 * self.var + 0.1 * var
        return (x - mean) / np.sqrt(var + 1e-5) * self.gain + self.shift


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    layer = BatchNorm(3)
    for _ in range(100):
        out = layer(rng.normal([5, -2, 0], [1, 3, 0.1], (32, 3)), training=True)
    print("after training:", out.mean(axis=0).round(3), out.std(axis=0).round(3))
    print("memory:", layer.mean.round(2), np.sqrt(layer.var).round(2))
    print("one new row:", layer(np.array([[6.0, -2, 0]]), training=False).round(2))`,
      hint: "`x.mean(axis=0)` and `x.var(axis=0)` give one number for each column. During training you use the numbers of the batch, and only store the memory. Otherwise you use the memory.",
      checks: [
        ["Calms the columns", R`import numpy as np
B = run(main=False).vars["BatchNorm"]; x = np.random.default_rng(0).normal([5, -3], [2, 9], (64, 2)); o = B(2)(x, True)
assert o is not None and o.shape == x.shape, "The result should have the same shape as x."
assert np.allclose(o, (x - x.mean(0)) / np.sqrt(x.var(0) + 1e-5)), f"The columns now have the averages {o.mean(0).round(3)} and spreads {o.std(0).round(3)}. They should be 0 and 1."
o = B(2)(np.full((4, 2), 7.), True); assert np.allclose(o, 0), "A column with equal numbers should become 0. Add 0.00001 under the root."`],
        ["Remembers", R`import numpy as np
b = run(main=False).vars["BatchNorm"](2); x = np.array([[1., 10], [3, 30]]); b(x, True)
assert np.allclose(b.mean, [.2, 2]) and np.allclose(b.var, [1, 10.9]), f"After one batch the memory is {b.mean} and {b.var}. It should be [0.2, 2] and [1, 10.9]."
b(x, True); assert np.allclose(b.mean, [.38, 3.8]), f"After two batches, mean is {b.mean}. It should be [0.38, 3.8]."
m, v = b.mean.copy(), b.var.copy(); o = b(np.array([[5., 5]]), False)
assert np.allclose(o, (np.array([[5., 5]]) - m) / np.sqrt(v + 1e-5)), f"With training=False it should use the memory. I got {o}."
assert np.allclose(b.mean, m) and np.allclose(b.var, v), "With training=False, the memory should not change."`],
        ["Uses gain and shift", R`import numpy as np
b = run(main=False).vars["BatchNorm"](2); b.gain, b.shift = np.array([2., 3]), np.array([10., -10]); x = np.random.default_rng(1).normal(size=(50, 2))
o = b(x, True); assert np.allclose(o.mean(0), [10, -10]) and np.allclose(o.std(0), [2, 3], atol=1e-3), f"With a gain of 2 and 3 and a shift of 10 and -10, the averages are {o.mean(0).round(2)} and the spreads {o.std(0).round(2)}."`]
      ] },
    { id: "normalising-2", title: "What language models use",
      task: "Write `layer_norm(x, gain, shift)`. It brings the last dimension of `x` to an average of 0 and a spread of 1, for each example apart, with `0.00001` added to the variance. Then multiply by `gain`, and add `shift`. It must work for any number of dimensions, such as (batch, words, numbers). Write `rms_norm(x, gain)`, which divides the last dimension by the root of its average square plus `0.00001`, and multiplies by `gain`. Finally write `residual(x, blocks)`. For each function in `blocks` it does `x = x + block(rms_norm(x, 1))`, as in most language models of today.",
      starter: R`import numpy as np


def layer_norm(x, gain, shift):
    pass


def rms_norm(x, gain):
    pass


def residual(x, blocks):
    pass


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    x = rng.normal(3, 50, (2, 4, 8))    # two texts, four words each, eight numbers per word
    out = layer_norm(x, 1, 0)
    print(out.mean(axis=-1).round(3))
    print(np.sqrt((rms_norm(x, 1) ** 2).mean(axis=-1)))
    matrices = [rng.normal(0, 0.4, (8, 8)) for _ in range(50)]
    deep = residual(x, [lambda v, m=m: np.maximum(0, v @ m) for m in matrices])
    print("after 50 layers:", np.abs(deep).max().round(1))
`,
      solution: R`import numpy as np


def layer_norm(x, gain, shift):
    mean = x.mean(axis=-1, keepdims=True)
    var = x.var(axis=-1, keepdims=True)
    return (x - mean) / np.sqrt(var + 1e-5) * gain + shift


def rms_norm(x, gain):
    return x / np.sqrt((x**2).mean(axis=-1, keepdims=True) + 1e-5) * gain


def residual(x, blocks):
    for block in blocks:
        x = x + block(rms_norm(x, 1))
    return x


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    x = rng.normal(3, 50, (2, 4, 8))    # two texts, four words each, eight numbers per word
    out = layer_norm(x, 1, 0)
    print(out.mean(axis=-1).round(3))
    print(np.sqrt((rms_norm(x, 1) ** 2).mean(axis=-1)))
    matrices = [rng.normal(0, 0.4, (8, 8)) for _ in range(50)]
    deep = residual(x, [lambda v, m=m: np.maximum(0, v @ m) for m in matrices])
    print("after 50 layers:", np.abs(deep).max().round(1))`,
      hint: "`axis=-1` is the last dimension, whatever the shape. `keepdims=True` leaves a 1 in its place, so that the result can be divided by it.",
      checks: [
        ["Layer norm for each example", R`import numpy as np
r = run(main=False); g = np.random.default_rng(0)
for s in ((5, 6), (2, 3, 6), (6,)):
    x = g.normal(4, 7, s); o = r.call("layer_norm", x, 1, 0).value; assert o is not None and o.shape == s, f"The shape {s} should stay the same."
    assert np.allclose(o, (x - x.mean(-1, keepdims=True)) / np.sqrt(x.var(-1, keepdims=True) + 1e-5)), f"For the shape {s} the last dimension should have an average of 0 and a spread of 1."
o = r.call("layer_norm", g.normal(size=(4, 3)), np.array([1., 2, 3]), np.array([5., 5, 5])).value; assert np.allclose((o - 5) / [1, 2, 3], ((o - 5) / [1, 2, 3])) and np.allclose(((o - 5) / [1, 2, 3]).mean(-1), 0), "Multiply by the gain first, and then add the shift."`],
        ["RMS norm", R`import numpy as np
r = run(main=False); o = r.call("rms_norm", np.array([[3., 4], [30, 40], [0, 0]]), 1).value
w = np.array([[3, 4], [3, 4], [0, 0]]) / np.sqrt(12.5); assert o is not None and np.allclose(o, w, atol=1e-5), f"[3, 4], [30, 40] and [0, 0] gave {np.round(o, 3).tolist()}. It should be {np.round(w, 3).tolist()}. Nothing is subtracted here."
assert np.allclose(r.call("rms_norm", np.array([3., 4]), np.array([2., 0])).value, [2 * w[0, 0], 0], atol=1e-5), "The gain is not used."`],
        ["Adds each block to what came in", R`import numpy as np
r = run(main=False); x = np.array([[3., 4]]); f = r.vars["rms_norm"]; seen = []
def b(v): seen.append(v); return v * 2
got = r.call("residual", x, [b, b]).value; y = x + 2 * f(x, 1); w = y + 2 * f(y, 1)
assert len(seen) == 2 and np.allclose(seen[0], f(x, 1)), "Each block should get the normalised numbers."
assert np.allclose(got, w), f"Two blocks gave {got}. It should be {w}. Add the answer of the block to x itself, not to the normalised x."
assert np.allclose(r.call("residual", x, []).value, x) and x.tolist() == [[3, 4]], "Without blocks, x should come out unchanged."`]
      ] }
  ],
  quiz: [
    { q: "You test a model with batch norm on one picture at a time, and forget `model.eval()`. What goes wrong?", a: ["Nothing", "The average comes from that one picture, and the results are poor", "PyTorch loads the wrong weights"], c: 1, why: "In `train()` it uses the batch. In `eval()` it uses its memory." },
    { q: "Which one gives the same result for a text, whatever else is in the batch?", a: ["Batch norm", "Layer norm", "Neither"], c: 1, why: "It only looks at the numbers of that one example." },
    { q: "Why does a normalisation layer have a gain that it can learn?", a: ["So that the network can still choose another size when that helps", "To save memory", "Because the average is never exactly 0"], c: 0, why: "Otherwise the layer would take away a freedom that the network may need." }
  ]
},
{
  id: "learning-rates", title: "The size of a step", short: "Warm up, go fast, slow down", badge: "Pace maker",
  text: [
    "If you may tune only one number, tune the learning rate. Too low, and training takes for ever, or gets stuck. Too high, and the loss jumps around or shoots away. And the best value is not the same all the time. At the start the weights are random, and large steps are dangerous. In the middle you want speed. At the end you want small steps, to settle down in the valley.",
    "So people use a schedule. During the warmup, the rate climbs from almost nothing to its peak in a few hundred steps. After that it comes down slowly along half a wave of a cosine. Most large language models were trained with something like this.",
    "And how do you find the peak? Do a short test. Start with a tiny rate, and multiply it a little after each step, until the loss explodes. Then draw the loss against the rate. Somewhere the line falls fastest, and that is a good choice: well before the lowest point, because there it is already on the edge."
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(1)
X = rng.normal(size=(400, 20)) * np.linspace(0.2, 2, 20)
y = X @ rng.normal(size=20) + rng.normal(0, 3, 400)
lowest = ((X @ np.linalg.lstsq(X, y)[0] - y) ** 2).mean()    # nothing can do better


def train(rate_at, steps=300):
    dice, w, losses = np.random.default_rng(0), np.zeros(20), []
    for step in range(steps):
        batch = dice.integers(0, 400, 8)
        error = X[batch] @ w - y[batch]
        w = w - rate_at(step) * X[batch].T @ error / 8
        losses.append(((X @ w - y) ** 2).mean() - lowest)
    return losses


fig, ax = plt.subplots(figsize=(7, 3.8))
plans = {
    "always 0.003": lambda step: 0.003,
    "always 0.05": lambda step: 0.05,
    "0.05, then slower": lambda step: 0.05 * 0.5 * (1 + np.cos(np.pi * step / 300)),
}
for name, plan in plans.items():
    losses = train(plan)
    ax.semilogy(losses, label=f"{name}: ends at {losses[-1]:.2f}")
ax.set_xlabel("step")
ax.set_ylabel("loss above the best possible")
ax.legend()
plt.show()`,
  note: "The large steps are quick, but keep jumping around the best place. Slowing down at the end gives you the best of both.",
  exercises: [
    { id: "learning-rates-1", title: "Warmup and cosine",
      task: "Write `rate(step, total, peak, warmup, lowest=0.0)`, the learning rate for a step, counted from 0. During the first `warmup` steps it climbs in a straight line: step 0 gives `peak / warmup`, and step `warmup - 1` gives `peak`. After that it follows a cosine from `peak` down to `lowest`: with `part = (step - warmup) / (total - warmup)`, it is `lowest + (peak - lowest) * 0.5 * (1 + cos(π * part))`. From step `total` on it stays at `lowest`. A `warmup` of 0 must work too.",
      starter: R`from math import cos, pi

import matplotlib.pyplot as plt


def rate(step, total, peak, warmup, lowest=0.0):
    pass


if __name__ == "__main__":
    plt.plot([rate(step, 1000, 0.003, 100, 0.0003) for step in range(1100)])
    plt.xlabel("step")
    plt.ylabel("learning rate")
    plt.show()
`,
      solution: R`from math import cos, pi

import matplotlib.pyplot as plt


def rate(step, total, peak, warmup, lowest=0.0):
    if step < warmup:
        return peak * (step + 1) / warmup
    if step >= total:
        return lowest
    part = (step - warmup) / (total - warmup)
    return lowest + (peak - lowest) * 0.5 * (1 + cos(pi * part))


if __name__ == "__main__":
    plt.plot([rate(step, 1000, 0.003, 100, 0.0003) for step in range(1100)])
    plt.xlabel("step")
    plt.ylabel("learning rate")
    plt.show()`,
      hint: "Three cases, one after another: still warming up, finished, and everything between. Check the first two with `if`, and you never divide by 0.",
      checks: [
        ["Warms up", R`r = run(main=False)
for s, w in ((0, .1), (4, .5), (9, 1.0)):
    got = r.call("rate", s, 110, 1.0, 10).value; assert got is not None and abs(got - w) < 1e-9, f"With a peak of 1 and a warmup of 10, step {s} gave {got}. It should be {w}."`],
        ["Comes down along the cosine", R`from math import cos, pi
r = run(main=False)
for s, w in ((10, 1), (60, .55), (110, .1), (500, .1), (35, .1 + .9 * .5 * (1 + cos(pi / 4)))):
    got = r.call("rate", s, 110, 1.0, 10, .1).value; assert abs(got - w) < 1e-9, f"With 110 steps, a peak of 1, a warmup of 10 and a lowest rate of 0.1, step {s} gave {got}. It should be {w:.4f}."`],
        ["Works without a warmup", R`r = run(main=False); got = r.call("rate", 0, 50, 2.0, 0).value; assert got == 2, f"Without a warmup, step 0 should give the peak, 2. I got {got}."
assert abs(r.call("rate", 25, 50, 2.0, 0).value - 1) < 1e-9, "Halfway, the cosine should be at half of the peak."
assert r.call("rate", 10, 10, 1.0, 10).value == 0, "When the warmup takes all steps, the rate after it should be the lowest one."`]
      ] },
    { id: "learning-rates-2", title: "Find the peak",
      task: "Write `sweep(step, low, high, count)`. It tries `count` rates from `low` to `high`, each the same number of times larger than the one before. For each it calls `step(rate)`, which does one training step and returns the loss. When a loss is `nan`, endless, or more than 4 times the lowest loss so far, it stops, and leaves that one out. Return the list of rates and the list of losses. Then write `best_rate(rates, losses)`: the rate where the loss falls fastest. Smooth the losses first: each becomes the average of itself and its direct neighbours, and the first and last have only one. Then find the place `i` with the largest drop from smoothed loss `i` to `i + 1`, and return `rates[i]`.",
      starter: R`import numpy as np


def sweep(step, low, high, count):
    pass


def best_rate(rates, losses):
    pass


def example():
    """A training step on a small problem that remembers its weights."""
    rng = np.random.default_rng(0)
    X = rng.normal(size=(256, 10))
    y = X @ rng.normal(size=10) * 3
    state = {"w": np.zeros(10)}

    def step(rate):
        error = X @ state["w"] - y
        state["w"] = state["w"] - rate * 2 * X.T @ error / len(y)
        return (error**2).mean()

    return step


if __name__ == "__main__":
    rates, losses = sweep(example(), 0.0001, 10, 60)
    print(len(rates), "rates tried, the last one was", round(rates[-1], 3))
    print("good choice:", round(best_rate(rates, losses), 3))
`,
      solution: R`import numpy as np


def sweep(step, low, high, count):
    rates, losses = [], []
    for rate in np.geomspace(low, high, count).tolist():
        loss = float(step(rate))
        if not np.isfinite(loss) or (losses and loss > 4 * min(losses)):
            break
        rates.append(rate)
        losses.append(loss)
    return rates, losses


def best_rate(rates, losses):
    smooth = [np.mean(losses[max(0, i - 1) : i + 2]) for i in range(len(losses))]
    drops = [a - b for a, b in zip(smooth, smooth[1:])]
    return rates[int(np.argmax(drops))]


def example():
    """A training step on a small problem that remembers its weights."""
    rng = np.random.default_rng(0)
    X = rng.normal(size=(256, 10))
    y = X @ rng.normal(size=10) * 3
    state = {"w": np.zeros(10)}

    def step(rate):
        error = X @ state["w"] - y
        state["w"] = state["w"] - rate * 2 * X.T @ error / len(y)
        return (error**2).mean()

    return step


if __name__ == "__main__":
    rates, losses = sweep(example(), 0.0001, 10, 60)
    print(len(rates), "rates tried, the last one was", round(rates[-1], 3))
    print("good choice:", round(best_rate(rates, losses), 3))`,
      hint: "`np.geomspace(low, high, count)` makes the rates. `np.isfinite(loss)` is false for `nan` and for endless numbers. For the smoothing, `losses[max(0, i - 1) : i + 2]` holds a loss and its neighbours, also at both ends.",
      checks: [
        ["Tries growing rates", R`import numpy as np
r = run(main=False); seen = []
def s(x): seen.append(x); return 1.0
got = r.call("sweep", s, .001, 1, 4).value; assert got is not None and len(got) == 2, "sweep should return two lists."
assert np.allclose(seen, [.001, .01, .1, 1]) and np.allclose(got[0], seen) and list(got[1]) == [1] * 4, f"From 0.001 to 1 in 4 steps, I saw the rates {seen}. It should be 0.001, 0.01, 0.1 and 1."`],
        ["Stops in time", R`import math
r = run(main=False)
for bad in (4.1, math.nan, math.inf):
    it = iter([3, 1, 4, 2, bad, 1, 1]); n = []
    def s(x): n.append(x); return next(it)
    got = r.call("sweep", s, 1, 64, 7).value; assert list(got[1]) == [3, 1, 4, 2] and len(got[0]) == 4, f"The losses were 3, 1, 4, 2 and then {bad}. I got {list(got[1])}. It should stop there, and leave that one out."
    assert len(n) == 5, "After a loss like that, do not call step again."`],
        ["Picks the steepest place", R`r = run(main=False); x = [1, 2, 3, 4, 5, 6]
for l, w in (([10, 10, 9, 3, 2, 2], 3), ([10, 4, 4, 4, 4, 4], 2), ([5, 5, 5, 5, 4, 1], 4)):
    got = r.call("best_rate", x, l).value; assert got == w, f"For the losses {l} at the rates 1 to 6, I got {got}. After smoothing, the largest drop begins at {w}."`]
      ] }
  ],
  quiz: [
    { q: "Your loss falls quickly, and then keeps jumping up and down at the same height. What do you try first?", a: ["A larger network", "A lower learning rate towards the end", "More epochs with the same rate"], c: 1, why: "The steps are too large to settle down in the valley." },
    { q: "Why warm up?", a: ["Because the graphics card is cold", "Because large steps with random weights can wreck the network before it knows anything", "To save time"], c: 1, why: "The first gradients are large and point in all directions. Adam also needs some steps to get its averages right." },
    { q: "You make the batches 8 times as large. What often has to change too?", a: ["The learning rate goes up", "The learning rate goes down", "The number of layers"], c: 0, why: "A larger batch gives a more exact gradient, so you can take larger steps. You also take fewer of them." }
  ]
},
{
  id: "overfitting", title: "Learn, but not by heart", short: "Dropout, weight decay and variation", badge: "True student",
  text: [
    "A network with a million weights can learn a thousand pictures by heart, labels and all, without understanding anything. You see it in two lines: the loss on known pictures goes to zero, while the loss on new ones turns and climbs. This is called overfitting, and the more freedom a model has for each example, the sooner it happens.",
    "The best cure is more data, and the second best is to vary what you have. After that come the brakes, together called regularisation. Dropout switches off random neurons in each step, so that no neuron can count on another. Weight decay pulls all weights a little towards zero, so that only what is really needed stays large. And early stopping simply ends the training at the best moment.",
    "Too many brakes are a mistake as well. When even the known pictures go badly, the model is too small, or held back too much. So first get a model that can overfit, and then slow it down."
  ],
  samples: [
    { title: "Which problem do you have?", text: "Two numbers tell you what to do next.", code: R`known loss    new loss     what it means          what helps
high          high         it learns too little   a larger model, longer training, a better learning rate
low           high         it learns by heart     more data, variation, dropout, weight decay
low           low          it works               stop, and test it once on the test set
high          low          suspicious             look for a mistake, or dropout that is on in only one of them` }
  ],
  exercises: [
    { id: "overfitting-1", title: "Three brakes", points: 30, colab: "overfitting-1", unit: "right on new pictures",
      task: "In the notebook a large network gets only 1,000 pictures. You write dropout, give weight decay to the right weights, and vary the pictures. Then you compare the lines of before and after. It takes about 40 minutes.",
      hint: "`self.training` tells a layer whether it is being trained. For the optimizer, sort the parameters by `p.dim()`: tables have two or more dimensions, and biases have one." }
  ],
  quiz: [
    { q: "The loss on known pictures is high, and on new ones as well. What helps?", a: ["More dropout", "A larger model or longer training", "Fewer examples"], c: 1, why: "It has not even learned the known ones. More brakes would make that worse." },
    { q: "Dropout with p = 0.5 is on during training only. Why are the remaining numbers doubled?", a: ["So that the next layer gets the same total, on average, as in the test", "To train twice as fast", "To make up for the lost examples"], c: 0, why: "Otherwise the next layer would suddenly see numbers twice as large when all neurons take part." },
    { q: "You choose the amount of dropout by looking at the test set. What is the problem?", a: ["It takes too long", "The test set is no longer new, so its result is too good", "There is none"], c: 1, why: "Choices belong to the validation set. The test set is for once, at the end." }
  ]
},
{
  id: "network-bugs", title: "Find the bug in a network", short: "It runs, but it does not learn", badge: "Network doctor",
  text: [
    "An ordinary bug stops your program. A bug in a network mostly does not. There is no error, the loss goes down a bit, and the result is simply poor. People have trained for days with labels that did not belong to the pictures. So you need a fixed routine, like a pilot before a flight.",
    "Begin with the first loss. With 10 classes it should be about 2.3, the surprise of a pure guess. Then take 20 examples, and let the network learn those by heart. If it cannot do that, there is a bug, and more data or more layers will not help. Next, look at the gradients: is there a layer without any, or one with enormous ones?",
    "Then change one thing at a time. Start from something simple that works, and add your ideas one by one. It feels slow, but it is much faster than searching for one mistake among ten changes."
  ],
  samples: [
    { title: "The usual suspects", text: "Nearly every broken training has one of these. Keep the list close.", code: R`what you see                                    look here first
loss stays at 2.3                               learning rate, gradients that are cut off, labels mixed up
loss becomes nan                                learning rate too high, a logarithm of 0, a division by 0
loss falls slowly, never gets low               softmax twice, learning rate too low
loss falls, then goes wild                      zero_grad forgotten, learning rate too high
good on known, bad on new pictures              overfitting, or new pictures prepared in another way
other results each time                         model.eval() forgotten
too good to be true                             test examples among the training examples` }
  ],
  exercises: [
    { id: "network-bugs-1", title: "Cure five patients", points: 40, colab: "network-bugs-1", unit: "right on new pictures, after your repairs",
      task: "In the notebook you meet five networks that run without an error and still learn badly. Each has one mistake. You get a small tool that measures the first loss, the last loss and the gradients. It takes about 40 minutes.",
      hint: "Compare each patient with the healthy network at the top. All five mistakes have to do with something that you read in the lessons before this one." }
  ],
  quiz: [
    { q: "A new network with 100 classes starts with a loss of 4.6. Is that good?", a: ["No, far too high", "Yes, that is what a pure guess gives", "Impossible to say"], c: 1, why: "`-ln(1 / 100)` is 4.6. Much more would mean that it is sure of nonsense." },
    { q: "Your network cannot learn 20 examples by heart. What do you do?", a: ["Collect more data", "Look for a bug", "Add dropout"], c: 1, why: "Twenty examples are easy for any healthy network. More data hides the bug, and does not cure it." },
    { q: "Your first model gets 99.8% on a hard problem. What is the wisest reaction?", a: ["Publish it", "Look for test examples that also sit in the training set", "Train longer"], c: 1, why: "Be most suspicious when it goes better than you hoped." }
  ]
},
{
  id: "convolutions", title: "Networks that see", short: "Build a CNN in PyTorch", badge: "Clear sight",
  text: [
    "In the Expert level you slid a filter over a picture by hand. A convolutional layer has many such filters, and learns their numbers itself. `nn.Conv2d(1, 32, 3)` has 32 filters of 3 by 3, and gives 32 new pictures: one with the edges, one with the corners, and so on. They are called channels. The next layer looks at all 32 at once, and finds shapes in them.",
    "It has two great advantages. The same filter is used everywhere, so a shoe on the left and a shoe on the right cost only one set of weights. And neighbouring dots are treated as neighbours, while a plain layer would not notice if you shuffled all dots. That is why a CNN with 94,000 weights beats a plain network with more.",
    "The usual pattern: the picture gets smaller, and the number of channels grows. From 28 by 28 with 1 channel to 3 by 3 with 128. At the end you take the average of each channel, and one plain layer turns those into scores. Always calculate the sizes: with a picture of width `w`, a kernel `k`, padding `p` and stride `s`, the result is `(w + 2p - k) // s + 1` wide."
  ],
  samples: [
    { title: "Follow the shape", text: "Three blocks, each a convolution, batch norm, ReLU and pooling.", code: R`(batch,   1, 28, 28)    one grey picture
(batch,  32, 14, 14)    after block 1: edges
(batch,  64,  7,  7)    after block 2: corners and textures
(batch, 128,  3,  3)    after block 3: parts, such as a sleeve or a heel
(batch, 128)            the average of each channel
(batch,  10)            a score for each kind of clothes` }
  ],
  exercises: [
    { id: "convolutions-1", title: "Beat your first network", points: 40, colab: "convolutions-1", unit: "right on new pictures",
      task: "In the notebook you calculate sizes, write a block, and build a network of three blocks for the clothes of your first PyTorch lesson. It should get at least 89% right, with fewer weights than before. It takes about 40 minutes, and the training a few minutes. The notebook asks for a graphics card, but also works without one.",
      hint: "`block(1, 32)`, `block(32, 64)`, `block(64, 128)`, and then `x.mean(dim=(2, 3))` before the last layer." }
  ],
  quiz: [
    { q: "How many weights does `nn.Conv2d(3, 16, 3, bias=False)` have?", a: ["432", "144", "48"], c: 0, why: "16 filters, each of 3 by 3 for 3 channels: 16 times 27. The size of the picture does not matter." },
    { q: "A picture is 32 dots wide. The kernel is 3, the padding 1 and the stride 2. How wide is the result?", a: ["16", "15", "32"], c: 0, why: "(32 + 2 - 3) // 2 + 1 = 15 + 1." },
    { q: "Somebody shuffles the dots of all pictures, each in the same way. Which network suffers?", a: ["The plain one", "The CNN", "Both equally"], c: 1, why: "A plain layer connects every dot with everything, so the order does not matter to it. A CNN counts on neighbours." }
  ]
},
{
  id: "transfer", title: "Borrow a trained network", short: "Five flowers, 100 photos each", badge: "On giant shoulders",
  text: [
    "Hardly anybody starts from nothing. Somebody has already trained a network on more than a million photos, and given it away. It knows edges, fur, petals and wheels. Your flowers are new to it, but what they are made of is not. So you keep the network, and only replace the last layer, the one that names things. This is called transfer learning.",
    "First freeze everything and train the new layer. With `requires_grad = False`, the old weights stay as they are. Then, if you have enough examples, let the last blocks adjust too, with a much smaller learning rate, so that you do not wreck what is there. That second step is called fine-tuning. Language models are taught new manners in just the same way.",
    "One thing people forget: feed the network what it is used to. The same size, and the same scale for the colours as when it was trained. Otherwise it still gives answers, only worse ones."
  ],
  exercises: [
    { id: "transfer-1", title: "Teach it flowers", points: 40, colab: "transfer-1", unit: "right on new photos",
      task: "In the notebook you take a network with 11.7 million weights, and teach it daisies, dandelions, roses, sunflowers and tulips. You freeze it, give it a new end, and try careful steps for the last block. It takes about 40 minutes, and the download is 230 MB, straight to Colab. It asks for a graphics card, but also works without one.",
      hint: "Freeze first, and put the new layer in after that, because a new layer can always learn. While the network only looks and does not learn, use `model.eval()` and `torch.no_grad()`." }
  ],
  quiz: [
    { q: "You have 200 X-rays with labels. What is a good start?", a: ["A large network from nothing", "A network that was trained on millions of pictures, with a new last layer", "Wait until you have a million"], c: 1, why: "With 200 examples a network from nothing learns by heart. X-rays look different from photos, so test well, but edges and shapes are still useful." },
    { q: "Why does the old part get a smaller learning rate than the new layer?", a: ["It is already good, and large steps would destroy that", "It has fewer weights", "It is not used in the test"], c: 0, why: "The new layer starts at random and has to go far. The old part only has to move a little." },
    { q: "You froze the weights, but the network still changes when it sees your photos. What is the cause?", a: ["Dropout", "Batch norm that updates its running averages", "The optimizer"], c: 1, why: "Those averages are no weights, so freezing does not stop them. `model.eval()` does." }
  ]
},
{
  id: "fair-tests", title: "Which one is really better?", short: "Fair comparisons between models", badge: "Fair judge",
  text: [
    "You change something, and the score goes from 87.2% to 87.9%. Better? Perhaps. Start the old program again with another random seed, and you may get 87.8% as well. The first weights, the order of the batches, and the dropout are all chance. So one run says little. Train each version with several seeds, and compare the averages and how much they vary.",
    "Compare like with like. Give both versions the same data, the same time, and the same care: if you tune your own idea for a week, and the old one not at all, then you have measured your patience. Use the same seeds for both, and look at the difference for each seed. That is a paired comparison, and it sees small effects that would otherwise drown in noise.",
    "Change one thing at a time, and begin with a baseline, the simplest thing that could work. To find out why a complicated model is good, take out one part and measure again. That is called an ablation. You will find it in nearly every serious paper, and very often the exciting part turns out to do very little."
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(4)
seeds = 12
luck = rng.normal(0, 0.8, seeds)                       # some seeds are lucky for both versions
old = 87.0 + luck + rng.normal(0, 0.15, seeds)
new = 87.4 + luck + rng.normal(0, 0.15, seeds)

fig, axes = plt.subplots(1, 2, figsize=(9, 3.4))
axes[0].plot(old, np.zeros(seeds), "o", label="old", alpha=0.6)
axes[0].plot(new, np.ones(seeds), "o", label="new", alpha=0.6)
axes[0].set_yticks([0, 1], ["old", "new"])
axes[0].set_ylim(-0.5, 1.5)
axes[0].set_title("all scores: who can tell?")
axes[1].bar(range(seeds), new - old, color="#1f5fa8")
axes[1].axhline(0, color="black", linewidth=1)
axes[1].set_title("new minus old, for each seed")
axes[1].set_xlabel("seed")
fig.tight_layout()
plt.show()
print(f"old {old.mean():.2f}, new {new.mean():.2f}, better in {(new > old).sum()} of {seeds} seeds")`,
  note: "On the left the dots overlap. On the right you see the same numbers in pairs, and the difference is clear.",
  exercises: [
    { id: "fair-tests-1", title: "Better, or lucky?",
      task: "Write `compare(old, new)`, for two lists with the scores of the same seeds in the same order. It returns the average difference, new minus old, and the chance that luck alone gives a difference at least as large. Find that chance like this. If both versions were equally good, each difference could just as well have the other sign. So go through all combinations of plus and minus for the differences, and count the share whose average is at least as far from 0 as the real one, up or down. Allow for rounding with `1e-12`. Then write `judge(old, new)`. It returns `better` or `worse` when that chance is below 0.05, and otherwise `not sure`.",
      starter: R`from itertools import product


def compare(old, new):
    pass


def judge(old, new):
    pass


if __name__ == "__main__":
    old = [87.1, 86.4, 88.0, 86.9, 87.5, 86.2]
    new = [87.6, 86.9, 88.2, 87.5, 87.9, 86.8]
    difference, chance = compare(old, new)
    print(f"{difference:+.2f}, and luck alone does that in {chance:.1%} of cases")
    print(judge(old, new), "with six seeds, and", judge(old[:4], new[:4]), "with four")
`,
      solution: R`from itertools import product


def compare(old, new):
    differences = [b - a for a, b in zip(old, new)]
    real = sum(differences) / len(differences)
    as_large = 0
    for signs in product((1, -1), repeat=len(differences)):
        average = sum(s * d for s, d in zip(signs, differences)) / len(differences)
        as_large += abs(average) >= abs(real) - 1e-12
    return real, as_large / 2 ** len(differences)


def judge(old, new):
    difference, chance = compare(old, new)
    if chance >= 0.05:
        return "not sure"
    return "better" if difference > 0 else "worse"


if __name__ == "__main__":
    old = [87.1, 86.4, 88.0, 86.9, 87.5, 86.2]
    new = [87.6, 86.9, 88.2, 87.5, 87.9, 86.8]
    difference, chance = compare(old, new)
    print(f"{difference:+.2f}, and luck alone does that in {chance:.1%} of cases")
    print(judge(old, new), "with six seeds, and", judge(old[:4], new[:4]), "with four")`,
      hint: "`product((1, -1), repeat=n)` gives all combinations of `n` signs. There are `2 ** n` of them. The real signs are one of those, so the chance is never 0.",
      checks: [
        ["Finds the difference and the chance", R`r = run(main=False)
for o, n, d, p in (([1, 2, 3], [2, 3, 4], 1, .25), ([1, 1, 1, 1], [2, 2, 2, 0], .5, .625), ([0, 0], [0, 0], 0, 1), ([5] * 6, [4] * 6, -1, .03125)):
    got = r.call("compare", o, n).value; assert isinstance(got, tuple) and len(got) == 2, "compare should return two numbers."
    assert abs(got[0] - d) < 1e-9, f"For {o} and {n} the average difference is {got[0]}. It should be {d}, new minus old."
    assert abs(got[1] - p) < 1e-9, f"For {o} and {n} the chance is {got[1]}. It should be {p}. Count differences in both directions, and the real one as well."`],
        ["Looks at the pairs", R`r = run(main=False); o = [80.1, 85.7, 90.2, 70.3, 88.8, 79.9]; n = [x + .3 for x in o]; got = r.call("compare", o, n).value
assert abs(got[1] - .03125) < 1e-9, f"Each new score is 0.3 higher than the old one of the same seed, so the chance should be 0.03125, however different the seeds are. I got {got[1]}."`],
        ["Judges carefully", R`r = run(main=False)
for o, n, w in (([1] * 6, [2] * 6, "better"), ([2] * 6, [1] * 6, "worse"), ([1] * 4, [2] * 4, "not sure"), ([1] * 8, [2, 0] * 4, "not sure")):
    got = r.call("judge", o, n).value; assert got == w, f"For {o} and {n} I got {got!r}. It should be {w!r}. With four seeds, luck alone gives this in 1 of 8 cases."`]
      ] },
    { id: "fair-tests-2", title: "What does each part do?",
      task: "Write `ablation(train, parts, seeds)`. `train(using, seed)` trains a model with a set of parts, and returns its score. Measure the full model, and then the model without each part in turn, each with all seeds. Return a list of tuples `(name, average, loss)`. The first is `(\"everything\", average, 0.0)`. Then follow the parts, named `without ...`, and `loss` is how much lower the average is than that of the full model. Sort the parts by that loss, the most important first. Do not call `train` twice with the same set and seed.",
      starter: R`import random


def ablation(train, parts, seeds):
    pass


def pretend(using, seed):
    """A stand-in for hours of training."""
    luck = random.Random(f"{sorted(using)} {seed}").gauss(0, 0.2)
    worth = {"more pictures": 4.1, "dropout": 0.9, "fancy new layer": 0.05}
    return 85 + sum(worth[part] for part in using) + luck


if __name__ == "__main__":
    for name, average, loss in ablation(pretend, ["dropout", "fancy new layer", "more pictures"], range(5)):
        print(f"{name:25} {average:.2f}  {-loss:+.2f}")
`,
      solution: R`import random


def ablation(train, parts, seeds):
    def average(using):
        scores = [train(using, seed) for seed in seeds]
        return sum(scores) / len(scores)

    full = average(set(parts))
    rows = []
    for part in parts:
        score = average(set(parts) - {part})
        rows.append((f"without {part}", score, full - score))
    rows.sort(key=lambda row: -row[2])
    return [("everything", full, 0.0)] + rows


def pretend(using, seed):
    """A stand-in for hours of training."""
    luck = random.Random(f"{sorted(using)} {seed}").gauss(0, 0.2)
    worth = {"more pictures": 4.1, "dropout": 0.9, "fancy new layer": 0.05}
    return 85 + sum(worth[part] for part in using) + luck


if __name__ == "__main__":
    for name, average, loss in ablation(pretend, ["dropout", "fancy new layer", "more pictures"], range(5)):
        print(f"{name:25} {average:.2f}  {-loss:+.2f}")`,
      hint: "Write a small function inside that trains with all seeds and returns the average. `set(parts) - {part}` is everything but one part.",
      checks: [
        ["Takes out one part at a time", R`seen = []
def t(using, seed): seen.append((frozenset(using), seed)); return sum({"a": 1, "b": 10, "c": -2}[p] for p in using) + seed
got = run(main=False).call("ablation", t, ["a", "b", "c"], [0, 2]).value
assert got is not None and [g[0] for g in got] == ["everything", "without b", "without a", "without c"], f"I got the rows {got and [g[0] for g in got]}. After 'everything', the most important part should come first."
F = frozenset; assert {s[0] for s in seen} == {F("abc"), F("ab"), F("bc"), F("ac")}, "Train with everything, and then without each single part."
assert len(seen) == 8 and len(set(seen)) == 8, f"With 3 parts and 2 seeds there are 8 trainings. I counted {len(seen)}, of which {len(set(seen))} different ones."`],
        ["Calculates the averages", R`t = lambda using, seed: sum({"a": 1, "b": 10, "c": -2}[p] for p in using) + seed
got = [(n, round(a, 6), round(l, 6)) for n, a, l in run(main=False).call("ablation", t, ["a", "b", "c"], [0, 2]).value]
want = [("everything", 10, 0), ("without b", 0, 10), ("without a", 9, 1), ("without c", 12, -2)]; assert got == want, f"I got {got}. It should be {want}. A part that only does harm has a negative loss."`]
      ] }
  ],
  quiz: [
    { q: "A paper reports one run of its new method and one of the old, with a difference of 0.3%. What do you miss?", a: ["More decimals", "Several seeds, and how much the scores vary", "A larger network"], c: 1, why: "Perhaps the seeds alone make a difference of 1%." },
    { q: "You try 40 settings on the validation set, and take the best one. What about its score there?", a: ["It is a fair estimate", "It is a bit too good, because some of it is luck", "It is too low"], c: 1, why: "The best of 40 was good and lucky. Measure it once on the test set." },
    { q: "Your new method was tuned for days, and the old one runs with its standard settings. What did you measure?", a: ["That the new one is better", "Perhaps only that tuning helps", "Nothing changes by tuning"], c: 1, why: "Give both the same attention. Many famous gains disappeared that way." }
  ]
},
{
  id: "doubt", title: "How sure are you?", short: "Honest numbers, and honest percentages", badge: "Honest doubter",
  text: [
    "Your model gets 18 of 20 right. So 90%? With only 20 examples the truth could well be 70% or 97%. Whenever you give a number, say how sure you are of it. For a share, the Wilson interval gives you two borders between which the truth most likely lies. With 2,000 examples they stand close together, and with 20 they do not.",
    "The model has its own doubts too. It says: 92% sure that this is a cat. Is that true? Take all answers with about 92%, and count how many are right. If it is 92% of them, the model is well calibrated. Large networks tend to promise too much, because training rewards them for being ever more sure of examples that they already know.",
    "The simplest repair is a temperature. Divide all scores by one number before the softmax, and choose that number on the validation examples. The answers stay the same, only the percentages become honest. Then you can use them: let a person look at everything below 80%. An honest `I do not know` is worth more than a confident mistake."
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np
from sklearn.datasets import load_digits
from sklearn.neural_network import MLPClassifier

X, y = load_digits(return_X_y=True)
X = X + np.random.default_rng(0).normal(0, 6, X.shape)      # a bad camera makes it hard
model = MLPClassifier(64, max_iter=400, random_state=0).fit(X[:700], y[:700])
chances = model.predict_proba(X[700:])
sure, right = chances.max(axis=1), chances.argmax(axis=1) == y[700:]

middles, shares = [], []
for low in np.arange(0.3, 1, 0.1):
    group = (sure > low) & (sure <= low + 0.1)
    if group.sum() > 5:
        middles.append(sure[group].mean())
        shares.append(right[group].mean())

fig, ax = plt.subplots(figsize=(4.6, 4.2))
ax.plot([0.2, 1], [0.2, 1], "--", color="gray", label="honest")
ax.plot(middles, shares, "o-", color="#c8321c", label="this network")
ax.set_xlabel("how sure it says it is")
ax.set_ylabel("how often it is right")
ax.legend()
plt.show()
print(f"{right.mean():.0%} right, but on average {sure.mean():.0%} sure")`,
  note: "Below the dashed line, the network promises more than it can keep.",
  exercises: [
    { id: "doubt-1", title: "Two honest borders",
      task: "Write `interval(right, total, z=1.96)`, the Wilson interval for a share. With `p = right / total`, the middle is `(p + z² / (2 * total)) / (1 + z² / total)`, and the margin on both sides is `z / (1 + z² / total) * sqrt(p * (1 - p) / total + z² / (4 * total²))`. Return the lower and the upper border. Then write `report(right, total)`, which returns a text such as `90.0% (69.9% to 97.2%)`. And write `needed(share, margin)`: how many examples you need, so that the upper and lower border for that share lie at most `2 * margin` apart. Take the smallest number for which `interval(share * total, total)` does it.",
      starter: R`from math import sqrt


def interval(right, total, z=1.96):
    pass


def report(right, total):
    pass


def needed(share, margin):
    pass


if __name__ == "__main__":
    print(report(18, 20))
    print(report(1800, 2000))
    print("for 90%, give or take 1%:", needed(0.9, 0.01), "examples")
`,
      solution: R`from math import sqrt


def interval(right, total, z=1.96):
    p = right / total
    divide = 1 + z**2 / total
    middle = (p + z**2 / (2 * total)) / divide
    margin = z / divide * sqrt(p * (1 - p) / total + z**2 / (4 * total**2))
    return middle - margin, middle + margin


def report(right, total):
    low, high = interval(right, total)
    return f"{right / total:.1%} ({low:.1%} to {high:.1%})"


def needed(share, margin):
    def fits(total):
        low, high = interval(share * total, total)
        return high - low <= 2 * margin

    high = 1
    while not fits(high):
        high *= 2
    low = high // 2
    while high - low > 1:
        middle = (low + high) // 2
        if fits(middle):
            high = middle
        else:
            low = middle
    return high


if __name__ == "__main__":
    print(report(18, 20))
    print(report(1800, 2000))
    print("for 90%, give or take 1%:", needed(0.9, 0.01), "examples")`,
      hint: "`f\"{0.9:.1%}\"` gives `90.0%`. For `needed`, simply trying 1, 2, 3 and so on works. It is quicker to double until it fits, and then to search between the last two.",
      checks: [
        ["Finds the borders", R`r = run(main=False)
for a, n, w in ((18, 20, (.69897, .97213)), (0, 10, (0, .27754)), (10, 10, (.72246, 1)), (500, 1000, (.46907, .53093))):
    got = r.call("interval", a, n).value; assert got is not None and len(got) == 2, "interval should return two numbers."
    assert abs(got[0] - w[0]) < 1e-4 and abs(got[1] - w[1]) < 1e-4, f"For {a} of {n} I got {got[0]:.4f} to {got[1]:.4f}. It should be {w[0]:.4f} to {w[1]:.4f}."
got = r.call("interval", 18, 20, 1).value; assert abs(got[0] - .8118) < 1e-3, f"With z = 1 the borders should be closer together: 0.812 to 0.950. I got {got}."`],
        ["Writes it down", R`r = run(main=False)
for a, n, w in ((18, 20, "90.0% (69.9% to 97.2%)"), (1800, 2000, "90.0% (88.6% to 91.2%)")):
    got = r.call("report", a, n).value; assert got == w, f"For {a} of {n} I got {got!r}. It should be {w!r}."`],
        ["Says how many you need", R`r = run(main=False)
f = lambda s, n: (lambda b: b[1] - b[0])(r.call("interval", s * n, n).value)
for s, m in ((.5, .1), (.9, .05), (.8, .03)):
    got = r.call("needed", s, m).value; assert isinstance(got, int) and got > 1, f"needed({s}, {m}) gave {got}."
    assert f(s, got) <= 2 * m + 1e-12 and f(s, got - 1) > 2 * m, f"needed({s}, {m}) gave {got}, but that is not the smallest number that is enough. With it, the borders lie {f(s, got):.4f} apart, and {2 * m} is allowed."`]
      ] },
    { id: "doubt-2", title: "Honest percentages",
      task: "Write `softmax(scores)`, for a table with a row for each example. Write `off(chances, right, bins=10)`, the calibration error. For each row, take the highest chance and whether that class is the right one. Divide the rows into `bins` groups of equal width by that chance: above the lower border, up to and including the upper one. For each group that is not empty, take the distance between the average chance and the share of right answers, times the share of all rows in that group. Return the sum. Then write `cool(scores, right)`. It returns the temperature from 0.5 to 5.0, in steps of 0.1, for which the scores divided by it give the lowest cross-entropy.",
      starter: R`import numpy as np


def softmax(scores):
    pass


def off(chances, right, bins=10):
    pass


def cool(scores, right):
    pass


def example(rows, seed):
    """Scores of a model that is 3 times too sure of itself."""
    rng = np.random.default_rng(seed)
    scores = rng.normal(0, 1.2, (rows, 4))
    noise = rng.gumbel(size=scores.shape)
    return scores * 3, (scores + noise).argmax(axis=1)


if __name__ == "__main__":
    temperature = cool(*example(2000, 0))
    scores, right = example(2000, 1)
    print("temperature:", temperature)
    print("off before:", round(off(softmax(scores), right), 3))
    print("off after: ", round(off(softmax(scores / temperature), right), 3))
`,
      solution: R`import numpy as np


def softmax(scores):
    powers = np.exp(scores - scores.max(axis=1, keepdims=True))
    return powers / powers.sum(axis=1, keepdims=True)


def off(chances, right, bins=10):
    sure = chances.max(axis=1)
    good = chances.argmax(axis=1) == right
    total = 0.0
    for n in range(bins):
        group = (sure > n / bins) & (sure <= (n + 1) / bins)
        if group.any():
            total += group.mean() * abs(sure[group].mean() - good[group].mean())
    return float(total)


def cool(scores, right):
    def loss(temperature):
        chances = softmax(scores / temperature)[np.arange(len(right)), right]
        return -np.log(chances + 1e-300).mean()

    return min((round(n / 10, 1) for n in range(5, 51)), key=loss)


def example(rows, seed):
    """Scores of a model that is 3 times too sure of itself."""
    rng = np.random.default_rng(seed)
    scores = rng.normal(0, 1.2, (rows, 4))
    noise = rng.gumbel(size=scores.shape)
    return scores * 3, (scores + noise).argmax(axis=1)


if __name__ == "__main__":
    temperature = cool(*example(2000, 0))
    scores, right = example(2000, 1)
    print("temperature:", temperature)
    print("off before:", round(off(softmax(scores), right), 3))
    print("off after: ", round(off(softmax(scores / temperature), right), 3))`,
      hint: "For `off`, `(sure > low) & (sure <= high)` picks a group. For `cool`, write a small function that returns the loss for one temperature, and give it to `min(..., key=loss)`.",
      checks: [
        ["Calculates the chances", R`import numpy as np
r = run(main=False); got = r.call("softmax", np.array([[0., 0], [1000, 1000], [0, np.log(3)]])).value
assert got is not None and np.allclose(got, [[.5, .5], [.5, .5], [.25, .75]]), f"I got {got}. Subtract the highest score of each row first, so that large scores work too."`],
        ["Measures how far off", R`import numpy as np
r = run(main=False); c = np.array([[.95, .05], [.95, .05], [.4, .6], [.35, .65]]); w = .5 * .45 + .25 * .4 + .25 * .35
got = r.call("off", c, np.array([0, 1, 1, 1])).value; assert got is not None and abs(got - w) < 1e-9, f"For four rows that are 95%, 95%, 60% and 65% sure, of which the second is wrong, I got {got}. It should be {w:.4f}. 60% belongs to the group up to 60%, and 65% to the next one."
got = r.call("off", c, np.array([0, 1, 1, 1]), 1).value; assert abs(got - abs(c.max(1).mean() - .75)) < 1e-9, f"With one group it should be the average chance minus the share that is right: 0.0375. I got {got}."
assert abs(r.call("off", np.full((10, 2), .5) + [.2, -.2], np.array([0] * 7 + [1] * 3)).value) < 1e-9, "Ten times 70% sure and seven times right is perfect."`],
        ["Finds the temperature", R`import numpy as np
r = run(main=False); s, y = r.call("example", 4000, 7).value; t = r.call("cool", s, y).value
assert t is not None and abs(t - 3) <= .3, f"These scores are 3 times too large, so the temperature should be close to 3. I got {t}."
t = r.call("cool", s / 3, y).value; assert abs(t - 1) <= .1001, f"These scores are honest already, so the temperature should be close to 1. I got {t}."
assert abs(round(t * 10) - t * 10) < 1e-6, "Go in steps of 0.1."`]
      ] }
  ],
  quiz: [
    { q: "Model A gets 45 of 50 right, and model B gets 43 of 50. What do you say?", a: ["A is better", "With so few examples you cannot tell", "B is better"], c: 1, why: "The borders for both are about 10% to each side. Two answers are nothing." },
    { q: "You want borders that are twice as narrow. How many more examples do you need?", a: ["Twice as many", "Four times as many", "Ten times as many"], c: 1, why: "The margin shrinks with the root of the number of examples." },
    { q: "Does a temperature change which class wins?", a: ["Yes, often", "No, only how sure the model sounds", "Only above 2"], c: 1, why: "All scores are divided by the same number, so their order stays the same." }
  ]
},
{
  id: "image-recogniser", project: true, title: "An image recogniser that explains itself", short: "Project: the last one of this level", badge: "Seeing is believing",
  text: [
    "The big one. You train a network on 50,000 colour photos of planes, cats, ships and seven other things, with nearly everything from this level: data that varies, blocks with a shortcut, a learning rate that warms up, and honest tests. And then comes the part that many people skip. You find out where it looks, and why it goes wrong."
  ],
  steps: [
    "Vary the photos: mirror them and shift them.",
    "Build a residual block, `x + correction(x)`, the idea that made very deep networks possible.",
    "Write the whole training yourself, from a recipe.",
    "Cover parts of a photo, and see which parts matter to the answer.",
    "Look at the worst mistakes, and write three sentences about them. Put your notebook on GitHub, because this is something to show."
  ],
  exercises: [
    { id: "image-recogniser-1", title: "Train it in Colab", points: 100, colab: "image-recogniser-1", unit: "right on photos it has never seen",
      task: "The notebook has four tasks, each with a check. The network has to get at least 84% of the test photos right. Take an evening for it. The training takes a few minutes on a graphics card, and an hour or more without one, so choose a GPU in Colab.",
      hint: "You have written most of the pieces before. When the training does not reach 85% on the validation photos, compare it with the recipe line by line, and use the routine of the lesson about bugs." }
  ],
  quiz: [
    { q: "Your recogniser finds ships very well. Covering the ship changes nothing, but covering the water does. What did it learn?", a: ["Ships", "Water", "Nothing"], c: 1, why: "In its photos, water and ships came together. A ship on a trailer will confuse it." },
    { q: "Why does `x + correction(x)` help a deep network?", a: ["It needs fewer weights", "The gradient can flow straight back through the plus sign", "It makes the pictures sharper"], c: 1, why: "And a block that has nothing to add can simply give zero, and do no harm." }
  ]
},
{
  id: "level-6-test", test: true, title: "Level test", short: "Sixteen questions on this level", badge: "AI foundations passed", pass: 13,
  text: [
    "Sixteen questions on everything in this level. You need 13 to pass, and you can take it as often as you like.",
    "After this you know how a network learns, how to train one, and how to tell whether it is any good. Everything larger is built from these parts."
  ],
  exercises: [],
  quiz: [
    { q: "Two arrows have a dot product of 0. How do they stand?", a: ["In the same direction", "At a right angle", "In opposite directions"], c: 1, why: "They have nothing in common." },
    { q: "`loss` grows by 6 when `w` grows by 2. In which direction do you change `w`?", a: ["Down", "Up", "Not at all"], c: 0, why: "The slope is 3, so it goes up to the right. You want to go down." },
    { q: "One mail in 100 is dangerous. Your filter finds all of them, and also stops 2 in 100 good ones. A mail is stopped. How likely is it dangerous?", a: ["About a third", "About 98%", "100%"], c: 0, why: "Of 100 mails it stops 1 dangerous one and about 2 good ones." },
    { q: "The model gave the right answer a chance of 0.25. How many bits of surprise?", a: ["0.25", "2", "4"], c: 1, why: "Two times a half gives a quarter, so 2 bits." },
    { q: "The first of 50 singular values holds 97% of the table. What can you do?", a: ["Store one direction in place of the whole table", "Nothing, you need all 50", "Delete the first one"], c: 0, why: "One column and one row then give nearly everything back." },
    { q: "What is the shape of `x.mean(dim=(2, 3))`, for `x` of (8, 3, 32, 32)?", a: ["(8, 3)", "(32, 32)", "(8, 3, 1, 1)"], c: 0, why: "Those two dimensions disappear. With `keepdim=True` they would stay as 1." },
    { q: "Which three things belong in a checkpoint?", a: ["The weights, the optimizer and the round", "The weights, the photos and the code", "The loss, the date and the name"], c: 0, why: "Without the memory of the optimizer, training goes on with a bump." },
    { q: "A layer with ReLU has 50 inputs. Which spread for the weights at the start?", a: ["0.02", "0.2", "2"], c: 1, why: "The root of 2 / 50 is 0.2." },
    { q: "Why do language models use layer norm and not batch norm?", a: ["It does not depend on the other texts in the batch", "It has more weights", "It is older"], c: 0, why: "Texts have different lengths, and often there is only one at a time." },
    { q: "What does this learning rate do: 100 steps up, and then down along a cosine?", a: ["Warm up carefully, go fast, and settle down at the end", "Keep the loss the same", "Prevent overfitting"], c: 0, why: "Random weights cannot stand large steps, and the end of the valley needs small ones." },
    { q: "Known pictures: 99% right. New ones: 71%. What is the first thing to try?", a: ["A larger network", "More data, or more variation in it", "A higher learning rate"], c: 1, why: "It learns by heart. Then a larger network makes things worse." },
    { q: "The loss of your network starts at 2.3 for 10 classes, and stays there. What do you check first?", a: ["Whether the gradients reach all layers, and whether the learning rate is right", "Whether the test set is large enough", "Whether the pictures are pretty"], c: 0, why: "2.3 is a pure guess. Nothing has been learned at all." },
    { q: "How many weights does `nn.Conv2d(16, 32, 3, bias=False)` have?", a: ["4,608", "288", "512"], c: 0, why: "32 filters of 3 by 3 by 16." },
    { q: "You have 300 photos of mushrooms. How do you begin?", a: ["Train a large network from nothing", "Take a trained network, freeze it, and train a new last layer", "Collect a million photos first"], c: 1, why: "It already knows edges, shapes and textures." },
    { q: "Your new idea wins with 1 of 1 seeds. What next?", a: ["Write the paper", "Run both versions with several seeds", "Try another idea"], c: 1, why: "One win can be pure luck." },
    { q: "A model says 99% on a thousand photos, and 850 of those are right. What does it need?", a: ["A temperature above 1", "A temperature below 1", "More layers"], c: 0, why: "It is too sure of itself. A higher temperature brings the chances closer together." }
  ]
}
];
LEVEL6.forEach(l => COURSE.push({ level: 6, ...l }));
