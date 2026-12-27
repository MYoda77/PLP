// The AI foundations level. A first trial of three lessons.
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
}
];
LEVEL6.forEach(l => COURSE.push({ level: 6, ...l }));
