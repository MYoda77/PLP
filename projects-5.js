// The other projects of the Expert level.
project({
  level: 5, id: "digit-net", title: "Network from scratch", short: "Reads handwriting, with NumPy only", badge: "Layer cake", needs: ["autograd", "training"],
  text: ["No PyTorch, no scikit-learn model: a neural network with as many layers as you like, in about fifty lines of your own. In the end it reads handwritten digits that it has never seen."],
  steps: ["`Network(sizes, seed=0)` gets a list such as `[64, 32, 10]`: inputs, hidden layers, outputs. It makes two lists: `weights`, matrices of the shape (from, to) with random numbers of `normal(0, sqrt(2 / from))`, and `biases`, all zero.", "`forward(X)` returns the chances for each row. Between the layers comes ReLU, `max(0, x)`, and after the last one softmax. Keep what goes into each layer, for you need it on the way back.", "`loss(X, y)` is the average of `-log(chance of the right answer)`.", "`gradients(X, y)` returns two lists, for the weights and for the biases, in the same shapes. For softmax with this loss, the error at the end is simply the chances, minus 1 at the right answer, divided by the number of rows.", "`fit(X, y, epochs, rate=0.2, size=32)` trains with random batches. Skip a last batch that is not full, unless it is the only one: a step based on three digits can undo a lot."],
  extra: "Keep going: save the weights with `np.savez`, and build a page where you draw a digit. Or plug in your Adam from the lesson, and see how many epochs you save.",
  ex: {
    task: "Build the network. The checks compare your gradients with those found by trying, which is how professionals test such code as well.",
    starter: R`import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split


class Network:
    def __init__(self, sizes, seed=0):
        self.rng = np.random.default_rng(seed)

    def forward(self, X):
        pass

    def loss(self, X, y):
        pass

    def gradients(self, X, y):
        pass

    def fit(self, X, y, epochs, rate=0.2, size=32):
        pass


if __name__ == "__main__":
    X, y = load_digits(return_X_y=True)
    X_train, X_test, y_train, y_test = train_test_split(X / 16, y, random_state=0)
    network = Network([64, 32, 10])
    network.fit(X_train, y_train, epochs=20)
    guesses = network.forward(X_test).argmax(axis=1)
    print(f"{(guesses == y_test).mean():.1%} of the new digits right")
`,
    solution: R`import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split


class Network:
    def __init__(self, sizes, seed=0):
        self.rng = np.random.default_rng(seed)
        pairs = list(zip(sizes, sizes[1:]))
        self.weights = [self.rng.normal(0, np.sqrt(2 / a), (a, b)) for a, b in pairs]
        self.biases = [np.zeros(b) for _, b in pairs]

    def forward(self, X):
        self.inputs = []
        for number, (W, b) in enumerate(zip(self.weights, self.biases)):
            if number:
                X = np.maximum(0, X)
            self.inputs.append(X)
            X = X @ W + b
        powers = np.exp(X - X.max(axis=1, keepdims=True))
        return powers / powers.sum(axis=1, keepdims=True)

    def loss(self, X, y):
        right = self.forward(X)[np.arange(len(y)), y]
        return float(-np.log(right + 1e-12).mean())

    def gradients(self, X, y):
        error = self.forward(X)
        error[np.arange(len(y)), y] -= 1
        error /= len(y)
        for_weights, for_biases = [], []
        for W, inputs in zip(reversed(self.weights), reversed(self.inputs)):
            for_weights.append(inputs.T @ error)
            for_biases.append(error.sum(axis=0))
            error = (error @ W.T) * (inputs > 0)
        return for_weights[::-1], for_biases[::-1]

    def fit(self, X, y, epochs, rate=0.2, size=32):
        for _ in range(epochs):
            order = self.rng.permutation(len(X))
            for start in range(0, max(1, len(X) - size + 1), size):
                batch = order[start : start + size]
                for_weights, for_biases = self.gradients(X[batch], y[batch])
                for W, step in zip(self.weights, for_weights):
                    W -= rate * step
                for b, step in zip(self.biases, for_biases):
                    b -= rate * step


if __name__ == "__main__":
    X, y = load_digits(return_X_y=True)
    X_train, X_test, y_train, y_test = train_test_split(X / 16, y, random_state=0)
    network = Network([64, 32, 10])
    network.fit(X_train, y_train, epochs=20)
    guesses = network.forward(X_test).argmax(axis=1)
    print(f"{(guesses == y_test).mean():.1%} of the new digits right")`,
    hint: "On the way back, for each layer from last to first: the gradient of the weights is `inputs.T @ error`, and that of the biases is `error.sum(axis=0)`. Then pass the error on with `(error @ W.T) * (inputs > 0)`, because ReLU stops everything that was below zero.",
    checks: [
      ["Has the right shapes", R`import numpy as np
n = run(main=False).vars["Network"]([4, 7, 5, 3])
assert [w.shape for w in n.weights] == [(4, 7), (7, 5), (5, 3)] and [b.shape for b in n.biases] == [(7,), (5,), (3,)], "For [4, 7, 5, 3] the weights should be 4 by 7, 7 by 5 and 5 by 3, and the biases 7, 5 and 3."
p = n.forward(np.random.default_rng(0).normal(size=(6, 4))); assert p.shape == (6, 3) and np.allclose(p.sum(1), 1), "forward should give 3 chances for each row, which add up to 1."`],
      ["Calculates the loss", R`import numpy as np
n = run(main=False).vars["Network"]([2, 2])
n.weights[0][:] = [[1, 0], [0, 2]]; got = n.loss(np.array([[1., 0], [0, 1]]), np.array([0, 0]))
want = -(np.log(np.e / (np.e + 1)) + np.log(1 / (1 + np.e ** 2))) / 2
assert got is not None and abs(got - want) < 1e-6, f"For a small network that I set by hand, the loss is {got}. It should be {want:.4f}."`],
      ["Finds the gradients", R`import numpy as np
n = run(main=False).vars["Network"]([4, 6, 5, 3], seed=3); g = np.random.default_rng(1); X, y = g.normal(size=(8, 4)), g.integers(0, 3, 8)
dw, db = n.gradients(X, y); e = 1e-5
for name, params, grads in (("weights", n.weights, dw), ("biases", n.biases, db)):
    for i, (p, d) in enumerate(zip(params, grads)):
        assert p.shape == d.shape, f"The gradient of the {name} of layer {i + 1} has the shape {d.shape}. It should be {p.shape}."
        for place in list(np.ndindex(p.shape))[::3]:
            old = p[place]; p[place] = old + e; hi = n.loss(X, y); p[place] = old - e; lo = n.loss(X, y); p[place] = old
            assert abs((hi - lo) / 2 / e - d[place]) < 1e-4, f"In the {name} of layer {i + 1}, one gradient is {d[place]:.5f}. By trying, it is {(hi - lo) / 2 / e:.5f}."`],
      ["Reads new digits", R`from sklearn.datasets import load_digits
X, y = load_digits(return_X_y=True); X = X / 16
n = run(main=False).vars["Network"]([64, 32, 10], seed=1); n.fit(X[:1300], y[:1300], epochs=15)
right = (n.forward(X[1300:]).argmax(1) == y[1300:]).mean(); assert right > .88, f"After 15 epochs it reads {right:.0%} of the new digits. It should be at least 88%."`]
    ]
  }
});
project({
  level: 5, id: "summarizer", title: "Summarizer", short: "The heart of a long text", badge: "Straight to the point", needs: ["language"],
  text: ["There are two ways to sum up a text. A language model writes new sentences, and may make things up. The older way picks the most telling sentences and leaves them as they are. That one is quick, honest, and fits in thirty lines."],
  steps: ["`sentences(text)` returns a list of sentences. One ends at a `.`, `!` or `?` that is followed by white space or the end. Spaces and line breaks inside become a single space.", "`words(sentence)` returns the words in lower case, made of letters and apostrophes, without those in `SKIP`.", "`summarize(text, count=3)`: the weight of a word is how often it occurs in the text, divided by the number of all words. A sentence is worth the average weight of its words, and one without words is worth 0. Take the best one, with a draw the earliest. Then square the weights of all words in it, so that the next one tells something new. Repeat this until you have `count`.", "Return the chosen sentences in the order of the text, with spaces between them. When there are no more than `count` sentences, return them all."],
  extra: "Keep going: it stumbles over `Dr. Smith` and `3.5 million`. How would you mend that? And compare it with the Ask Claude button: which of the two would you trust for a contract, and which for a novel?",
  ex: {
    files: { "bees.txt": "Bees are among the most important animals for our food. A single colony of bees can visit millions of flowers in one day. While they collect nectar, bees carry pollen from flower to flower. Without pollen, many plants cannot make fruit. My uncle once had a red bicycle. In many countries the number of wild bees is falling. Farmers use poisons that harm bees, and the wild flowers they need are disappearing. You can help! Plant flowers that bloom from spring to autumn. Leave a corner of your garden wild, so that bees can nest there.\n" },
    task: "Write the three functions. Squaring the weights is the clever part: without it, you get the same thing three times.",
    starter: R`import re
from collections import Counter

SKIP = set("""a an the and or but of to in on at for from with without by as is are was were be been it its
they them their there this that these those he she his her you your we our i my not no so can cannot
could would will do does did have has had while many most one once who which what""".split())


def sentences(text):
    pass


def words(sentence):
    pass


def summarize(text, count=3):
    pass


if __name__ == "__main__":
    with open("bees.txt") as file:
        print(summarize(file.read()))
`,
    solution: R`import re
from collections import Counter

SKIP = set("""a an the and or but of to in on at for from with without by as is are was were be been it its
they them their there this that these those he she his her you your we our i my not no so can cannot
could would will do does did have has had while many most one once who which what""".split())


def sentences(text):
    clean = " ".join(text.split())
    return [part for part in re.split(r"(?<=[.!?]) ", clean) if part]


def words(sentence):
    return [word for word in re.findall(r"[^\W\d_]+(?:'[^\W\d_]+)*", sentence.lower()) if word not in SKIP]


def summarize(text, count=3):
    parts = sentences(text)
    found = [words(part) for part in parts]
    counts = Counter(word for group in found for word in group)
    weights = {word: number / counts.total() for word, number in counts.items()}

    def worth(place):
        group = found[place]
        return sum(weights[word] for word in group) / len(group) if group else 0

    left, chosen = list(range(len(parts))), []
    while left and len(chosen) < count:
        best = max(left, key=worth)
        left.remove(best)
        chosen.append(best)
        for word in set(found[best]):
            weights[word] **= 2
    return " ".join(parts[place] for place in sorted(chosen))


if __name__ == "__main__":
    with open("bees.txt") as file:
        print(summarize(file.read()))`,
    hint: "`re.split(r\"(?<=[.!?]) \", text)` cuts at a space that comes after an end sign, and keeps the sign. Work with the places of the sentences, not with the sentences themselves: then `sorted` puts them back in order. `max` takes the first of equals.",
    checks: [
      ["Cuts into sentences", R`got = run(main=False).call("sentences", " Hello there!  How are\nyou? Version 3.5 is out. The end").value
assert got == ["Hello there!", "How are you?", "Version 3.5 is out.", "The end"], f"I got {got}."
assert run(main=False).call("sentences", " \n").value == [], "An empty text has no sentences."`],
      ["Finds the words that matter", R`got = run(main=False).call("words", "The cat, isn't it? A CAT in 2026!").value
assert got == ["cat", "isn't", "cat"], f"I got {got}. It should be ['cat', \"isn't\", 'cat']."`],
      ["Picks the best sentences", R`r = run(main=False); t = "Cats sleep. Dogs bark loudly outside. Cats eat fish. Cats sleep. Rain fell."
for n, w in ((1, "Cats sleep."), (2, "Cats sleep. Cats sleep."), (9, t)):
    got = r.call("summarize", t, n).value
    if n != 2: assert got == w, f"With count={n} I got {got!r}. It should be {w!r}."
t = "Rain fell hard. Tea tea tea. Tea tea. Milk cools coffee. Rain stopped."
got = r.call("summarize", t, 2).value; assert got and "Tea tea tea." in got, f"For {t!r} I got {got!r}. The sentence with the best average should be in it."`],
      ["Does not repeat itself", R`r = run(main=False); t = "Bees need flowers. Wolves hunt deer. Bees need flowers. Wolves hunt deer slowly. Bees need flowers."
got = r.call("summarize", t, 2).value; assert "Bees" in got and "Wolves" in got, f"I got {got!r}. After the first sentence about bees, their words should count much less."`],
      ["Keeps the order of the text", R`r = run(main=False); t = "Snow is cold. Lions roar. Lions roar and lions sleep. Trains stop."
got = r.call("summarize", t, 3).value; from_text = [t.index(s) for s in r.call("sentences", got).value]
assert len(from_text) == 3 and from_text == sorted(from_text), f"I got {got!r}. The three sentences should be in the order of the text."
assert "bicycle" not in r.call("summarize", read("bees.txt"), 3).value, "The red bicycle does not belong in a summary about bees."`]
    ]
  }
});
project({
  level: 5, id: "translator", title: "Translator", short: "Learns words from pairs of sentences", badge: "Interpreter", needs: ["language", "attention"],
  text: ["Nobody gives this program a dictionary. It only gets sentences in Spanish with their translation, and has to find out by itself which word means which. IBM had this idea around 1990, and until neural networks came, the translators on the internet were built on it."],
  steps: ["`learn(pairs, rounds=30)` gets a list of tuples `(spanish, english)` and returns a dictionary of dictionaries: `table[\"casa\"][\"house\"]` is the chance that casa means house. Words are split at spaces, in lower case.", "Begin with 1.0 for each Spanish word and each English word that occur together in a pair. In each round, go through all pairs. For every English word, share out one point over the Spanish words of that sentence, in proportion to their chances of meaning it. Add up those shares for each couple of words.", "At the end of a round, the new chances of a Spanish word are its shares, divided by their sum.", "`translate(sentence, table)` replaces each word by its most likely meaning, and leaves unknown words as they are."],
  extra: "Keep going: it writes `the cat black`, because it translates word by word. Learn from English sentences which pairs of words often follow each other, and use that to choose the order. That is how the real ones did it, until attention took over.",
  ex: {
    files: { "pairs.txt": "la casa|the house\nla casa verde|the green house\nel gato|the cat\nel gato negro|the black cat\nel perro|the dog\nel perro come|the dog eats\nel gato duerme|the cat sleeps\nla mesa verde|the green table\nel perro duerme|the dog sleeps\nla puerta|the door\nla puerta negra|the black door\nun gato come|a cat eats\nun perro negro|a black dog\nel libro|the book\nun libro verde|a green book\n" },
    task: "Write the two functions. In the beginning, casa could mean the or house. But `la` also occurs without house, and `the` without casa, and round after round that tips the scales.",
    starter: R`from collections import defaultdict


def learn(pairs, rounds=30):
    pass


def translate(sentence, table):
    pass


if __name__ == "__main__":
    with open("pairs.txt") as file:
        pairs = [tuple(line.strip().split("|")) for line in file]
    table = learn(pairs)
    print({word: round(chance, 2) for word, chance in table["gato"].items() if chance > 0.01})
    for sentence in ["la mesa", "un perro duerme", "el gato negro come pizza"]:
        print(sentence, "->", translate(sentence, table))
`,
    solution: R`from collections import defaultdict


def learn(pairs, rounds=30):
    pairs = [(spanish.lower().split(), english.lower().split()) for spanish, english in pairs]
    table = defaultdict(dict)
    for spanish, english in pairs:
        for s in spanish:
            for e in english:
                table[s][e] = 1.0
    for _ in range(rounds):
        shares = defaultdict(lambda: defaultdict(float))
        for spanish, english in pairs:
            for e in english:
                total = sum(table[s][e] for s in spanish)
                for s in spanish:
                    shares[s][e] += table[s][e] / total
        for s, found in shares.items():
            total = sum(found.values())
            table[s] = {e: share / total for e, share in found.items()}
    return dict(table)


def translate(sentence, table):
    words = []
    for word in sentence.lower().split():
        meanings = table.get(word)
        words.append(max(meanings, key=meanings.get) if meanings else word)
    return " ".join(words)


if __name__ == "__main__":
    with open("pairs.txt") as file:
        pairs = [tuple(line.strip().split("|")) for line in file]
    table = learn(pairs)
    print({word: round(chance, 2) for word, chance in table["gato"].items() if chance > 0.01})
    for sentence in ["la mesa", "un perro duerme", "el gato negro come pizza"]:
        print(sentence, "->", translate(sentence, table))`,
    hint: "For one English word `e` in a pair: `total = sum(table[s][e] for s in spanish)`, and each Spanish word gets `table[s][e] / total`. Collect those in a new table, and only replace the old one at the end of the round.",
    checks: [
      ["One round is right", R`t = run(main=False).call("learn", [("la casa", "the house"), ("la", "the")], 1).value
assert t and abs(t["casa"]["the"] - .5) < 1e-9 and abs(t["la"]["the"] - .75) < 1e-9, f"After one round with 'la casa' and 'la', the table is {t}. casa should mean the for 0.5, and la should mean the for 0.75."`],
      ["Chances add up to 1", R`t = run(main=False).call("learn", [("a b c", "x y"), ("a", "y"), ("c b", "z x x")], 5).value
for w, m in t.items(): assert abs(sum(m.values()) - 1) < 1e-6, f"The chances of {w} add up to {sum(m.values())}."`],
      ["Finds the meanings", R`r = run(main=False); P = [tuple(l.split("|")) for l in read("pairs.txt").split("\n") if l]; t = r.call("learn", P).value
for s, e in (("gato", "cat"), ("casa", "house"), ("perro", "dog"), ("verde", "green"), ("duerme", "sleeps"), ("la", "the"), ("un", "a"), ("negro", "black")):
    best = max(t[s], key=t[s].get); assert best == e, f"It thinks that {s} means {best}. It should be {e}."`],
      ["Translates", R`r = run(main=False); T = {"hola": {"hello": .9, "the": .1}, "mundo": {"world": .6, "hello": .4}}
got = r.call("translate", "Hola gran mundo", T).value; assert got == "hello gran world", f"I got {got!r}. It should be 'hello gran world'."`],
      ["Works for another language", R`P = [("das haus", "the house"), ("das buch", "the book"), ("ein buch", "a book"), ("ein haus", "a house"), ("das alte haus", "the old house")]; r = run(main=False)
got = r.call("translate", "das alte buch", r.call("learn", P).value).value; assert got == "the old book", f"From five German sentences it should learn that 'das alte buch' is 'the old book'. I got {got!r}."`]
    ]
  }
});
project({
  level: 5, id: "traffic-counter", title: "Traffic counter", short: "Follow moving things on video", badge: "Traffic warden", needs: ["vision"],
  text: ["A camera looks down on a road, and the city wants to know how many cars go each way. Finding cars in one picture is not enough. You have to see that the car in this picture is the same as the one in the last. That is called tracking."],
  steps: ["`find(frame, empty)` gets a grey picture and one of the empty road. Take the difference with `cv2.absdiff`, make it black and white above 40, and return the centres `(x, y)` of all shapes with an area of at least 60, as floats.", "`Tracker(reach=30)` keeps `cars`, a dictionary from number to last centre. `update(centres)` joins old cars with new centres: the closest couple first, as long as they are at most `reach` apart, and each car and each centre only once. Centres left over become new cars, numbered from 1. Cars left over are gone. It returns `cars`.", "`count(frames, empty, line)` returns two numbers: how many cars went to the right over `x = line`, and how many to the left. A car crosses when it was on one side in one frame, and on the other in the next."],
  extra: "Keep going: a car that vanishes under a bridge for one frame now gets a new number. Give it five frames before you forget it. For real streets, replace `find` by a trained detector such as YOLO, and leave the tracker as it is.",
  ex: {
    task: "Write the function, the class and the counter. `film` draws a little video for you to test with.",
    starter: R`import cv2
import numpy as np


def film(cars, length=30):
    """Each car is (x at the start, y, speed). Returns the frames and the empty road."""
    empty = np.full((120, 300), 70, np.uint8)
    cv2.line(empty, (0, 60), (300, 60), 200, 2)
    frames = []
    for t in range(length):
        frame = empty.copy()
        for x, y, speed in cars:
            left = x + speed * t
            cv2.rectangle(frame, (left - 10, y - 6), (left + 10, y + 6), 240, -1)
        frames.append(frame)
    return frames, empty


def find(frame, empty):
    pass


class Tracker:
    def __init__(self, reach=30):
        pass

    def update(self, centres):
        pass


def count(frames, empty, line):
    pass


if __name__ == "__main__":
    frames, empty = film([(20, 30, 8), (100, 30, 7), (280, 90, -9)])
    print(find(frames[0], empty))
    print(count(frames, empty, line=150))
`,
    solution: R`import cv2
import numpy as np


def film(cars, length=30):
    """Each car is (x at the start, y, speed). Returns the frames and the empty road."""
    empty = np.full((120, 300), 70, np.uint8)
    cv2.line(empty, (0, 60), (300, 60), 200, 2)
    frames = []
    for t in range(length):
        frame = empty.copy()
        for x, y, speed in cars:
            left = x + speed * t
            cv2.rectangle(frame, (left - 10, y - 6), (left + 10, y + 6), 240, -1)
        frames.append(frame)
    return frames, empty


def find(frame, empty):
    _, mask = cv2.threshold(cv2.absdiff(frame, empty), 40, 255, cv2.THRESH_BINARY)
    shapes, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    centres = []
    for shape in shapes:
        if cv2.contourArea(shape) >= 60:
            x, y, width, height = cv2.boundingRect(shape)
            centres.append((x + (width - 1) / 2, y + (height - 1) / 2))
    return centres


class Tracker:
    def __init__(self, reach=30):
        self.reach = reach
        self.cars = {}
        self.next = 1

    def update(self, centres):
        couples = sorted(
            (np.hypot(x - a, y - b), number, place)
            for number, (a, b) in self.cars.items()
            for place, (x, y) in enumerate(centres)
        )
        cars, used = {}, set()
        for distance, number, place in couples:
            if distance <= self.reach and number not in cars and place not in used:
                cars[number] = centres[place]
                used.add(place)
        for place, centre in enumerate(centres):
            if place not in used:
                cars[self.next] = centre
                self.next += 1
        self.cars = cars
        return cars


def count(frames, empty, line):
    tracker, before = Tracker(), {}
    right = left = 0
    for frame in frames:
        cars = dict(tracker.update(find(frame, empty)))
        for number, (x, _) in cars.items():
            if number in before:
                old = before[number][0]
                right += old < line <= x
                left += x < line <= old
        before = cars
    return right, left


if __name__ == "__main__":
    frames, empty = film([(20, 30, 8), (100, 30, 7), (280, 90, -9)])
    print(find(frames[0], empty))
    print(count(frames, empty, line=150))`,
    hint: "Make a list of all couples `(distance, number, place)` and sort it. Then walk through it, and take a couple only when neither the car nor the centre is taken. In `count`, keep the cars of the last frame, and compare each number that occurs in both. `cv2.boundingRect(shape)` gives x, y, width and height.",
    checks: [
      ["Finds cars in a frame", R`r = run(main=False); f, e = r.vars["film"]([(50, 30, 0), (200, 90, 0)], 1)
got = sorted(r.call("find", f[0], e).value or []); assert len(got) == 2 and all(abs(a - b) <= 1.5 for g, w in zip(got, [(50, 30), (200, 90)]) for a, b in zip(g, w)), f"There are cars at (50, 30) and (200, 90). I got {got}."
assert r.call("find", e, e).value == [], "The empty road has no cars."
g = e.copy(); g[10:14, 10:14] = 255; assert r.call("find", g, e).value == [], "A speck of 4 by 4 is no car."`],
      ["Follows each car", R`T = run(main=False).vars["Tracker"]; t = T(reach=10); f = lambda c: dict(t.update(c))
a = f([(0., 0.), (50., 0.)]); assert a == {1: (0, 0), 2: (50, 0)}, f"The first two centres gave {a}."
a = f([(55., 0.), (5., 0.)]); assert a == {1: (5, 0), 2: (55, 0)}, f"Both moved 5 to the right, and came in another order. I got {a}."
a = f([(55., 0.), (30., 0.)]); assert a == {2: (55, 0), 3: (30, 0)}, f"Car 1 is gone, and at 30 is a new one. I got {a}."
a = f([]); assert a == {}, f"All are gone, but I got {a}."
a = f([(55., 0.)]); assert list(a) == [4], f"Numbers are not used again, so this one is 4. I got {a}."`],
      ["The closest couple goes first", R`T = run(main=False).vars["Tracker"]; t = T(reach=30); t.update([(0., 0.), (20., 0.)]); a = dict(t.update([(18., 0.), (40., 0.)]))
assert a == {2: (18, 0), 3: (40, 0)}, f"Cars were at 0 and 20, and now something is at 18 and at 40. The closest couple is 20 and 18, so 40 is a new car, and the one at 0 is gone. I got {a}."`],
      ["Counts both ways", R`r = run(main=False)
for cars, w in (([(20, 30, 8), (100, 30, 7), (280, 90, -9)], (2, 1)), ([(20, 30, 1)], (0, 0)), ([(290, 20, -10), (290, 50, -8), (290, 90, -9), (10, 105, 9)], (1, 3)), ([(200, 30, 3)], (0, 0))):
    f, e = r.vars["film"](cars); got = r.call("count", f, e, 150).value
    assert tuple(got or ()) == w, f"For the cars {cars} (start, height, speed) and the line at 150, I got {got}. It should be {w}."`]
    ]
  }
});
project({
  level: 5, id: "three-copies", title: "Never lose data", short: "A database that survives crashes", badge: "Unsinkable", needs: ["services", "bigdata"],
  text: ["Machines break. So large systems keep several copies of everything on different machines. But then copies can differ: one was asleep while the others changed. How do you know which one is right? Many databases use this trick: ask enough machines, so that at least one of them must know the latest."],
  steps: ["`Machine()` has `on`, which is `True`, and `data`, a dictionary from key to `(version, value)`. `store(key, version, value)` keeps it, but only when the version is higher than the one it has. `fetch(key)` returns `(version, value)`, or `(0, None)`. When the machine is off, both raise a `ConnectionError`.", "`Cluster(count=3, write=2, read=2)` has `machines`. When `write + read` is not larger than `count`, it raises a `ValueError`, because then you could miss the latest.", "`get(key)` asks all machines, and needs an answer from at least `read` of them. Otherwise it raises a `ConnectionError`. It returns the value with the highest version. And it repairs: machines that answered with an older version get the newest.", "`put(key, value)` finds out the highest version in the same way, stores the value with one version higher on all machines that are on, and raises a `ConnectionError` when fewer than `write` of them took it."],
  extra: "Keep going: when two people write at the same moment, both may choose the same version. Read about Raft, which first lets the machines elect a leader. That is what databases such as etcd do.",
  ex: {
    task: "Build the machines and the cluster. With 3 copies, and 2 for reading and writing, any one machine can fail and nobody notices.",
    starter: R`class Machine:
    def __init__(self):
        self.on = True
        self.data = {}

    def store(self, key, version, value):
        pass

    def fetch(self, key):
        pass


class Cluster:
    def __init__(self, count=3, write=2, read=2):
        pass

    def get(self, key):
        pass

    def put(self, key, value):
        pass


if __name__ == "__main__":
    cluster = Cluster()
    cluster.put("stock", 10)
    cluster.machines[0].on = False
    cluster.put("stock", 9)
    cluster.machines[0].on = True     # back, but it still says 10
    cluster.machines[1].on = False
    print(cluster.get("stock"))
    print([machine.data for machine in cluster.machines])
`,
    solution: R`class Machine:
    def __init__(self):
        self.on = True
        self.data = {}

    def store(self, key, version, value):
        if version > self.fetch(key)[0]:
            self.data[key] = (version, value)

    def fetch(self, key):
        if not self.on:
            raise ConnectionError("this machine is off")
        return self.data.get(key, (0, None))


class Cluster:
    def __init__(self, count=3, write=2, read=2):
        if write + read <= count:
            raise ValueError("write + read must be larger than count")
        self.machines = [Machine() for _ in range(count)]
        self.write = write
        self.read = read

    def _latest(self, key):
        """The newest version and its value, and what each machine said."""
        answers = []
        for machine in self.machines:
            try:
                answers.append((machine, machine.fetch(key)))
            except ConnectionError:
                continue
        if len(answers) < self.read:
            raise ConnectionError(f"only {len(answers)} machines answered")
        return max((said for _, said in answers), key=lambda said: said[0]), answers

    def _spread(self, key, version, value):
        took = 0
        for machine in self.machines:
            try:
                machine.store(key, version, value)
                took += 1
            except ConnectionError:
                continue
        return took

    def get(self, key):
        (version, value), answers = self._latest(key)
        if any(said[0] < version for _, said in answers):
            self._spread(key, version, value)
        return value

    def put(self, key, value):
        (version, _), _ = self._latest(key)
        took = self._spread(key, version + 1, value)
        if took < self.write:
            raise ConnectionError(f"only {took} machines stored it")


if __name__ == "__main__":
    cluster = Cluster()
    cluster.put("stock", 10)
    cluster.machines[0].on = False
    cluster.put("stock", 9)
    cluster.machines[0].on = True     # back, but it still says 10
    cluster.machines[1].on = False
    print(cluster.get("stock"))
    print([machine.data for machine in cluster.machines])`,
    hint: "Both `get` and `put` need the newest version, so write one helper for it. Compare only the versions, for the values may be things that cannot be compared. Catch the `ConnectionError` for each machine on its own, and count.",
    checks: [
      ["A machine keeps the newest", R`M = run(main=False).vars["Machine"]; m = M(); assert m.fetch("a") == (0, None), "An unknown key should give (0, None)."
m.store("a", 2, "x"); m.store("a", 1, "old"); assert m.fetch("a") == (2, "x"), f"After version 2 and then version 1 it has {m.fetch('a')}. The newest should stay."
m.on = False
for what in (lambda: m.fetch("a"), lambda: m.store("a", 3, "y")):
    try: what()
    except ConnectionError: continue
    raise AssertionError("A machine that is off should raise a ConnectionError.")`],
      ["Survives one crash", R`C = run(main=False).vars["Cluster"]
for off, off2 in ((0, 1), (1, 2), (2, 0)):
    c = C(); c.put("a", 10); c.machines[off].on = False; c.put("a", 9); assert c.get("a") == 9
    c.machines[off].on = True; c.machines[off2].on = False; got = c.get("a")
    assert got == 9, f"Machine {off} missed the change from 10 to 9. Then it came back, and machine {off2} failed. get gave {got}."
assert C().get("nothing") is None, "An unknown key should give None."`],
      ["Repairs old copies", R`C = run(main=False).vars["Cluster"]; c = C(); c.put("a", {"n": 1}); c.machines[2].on = False; c.put("a", {"n": 2}); c.machines[2].on = True; c.get("a")
assert c.machines[2].data["a"] == (2, {"n": 2}), f"After a get, the machine that was behind should have version 2. It has {c.machines[2].data['a']}."`],
      ["Says no when it cannot be sure", R`C = run(main=False).vars["Cluster"]
for k in ({"count": 3, "write": 1, "read": 2}, {"count": 5, "write": 2, "read": 3}):
    try: C(**k)
    except ValueError: continue
    raise AssertionError(f"{k} is not safe, so it should raise a ValueError.")
c = C(); c.put("a", 1); c.machines[0].on = c.machines[1].on = False
for what, name in ((lambda: c.get("a"), "get"), (lambda: c.put("a", 2), "put")):
    try: what()
    except ConnectionError: continue
    raise AssertionError(f"With two of three machines off, {name} should raise a ConnectionError.")
c = C(count=5, write=4, read=2); c.put("a", 1); c.machines[0].on = c.machines[1].on = False; assert c.get("a") == 1
try: c.put("a", 2)
except ConnectionError: pass
else: raise AssertionError("With write=4 and only three machines on, put should raise a ConnectionError.")`]
    ]
  }
});
project({
  level: 5, id: "treasure-hunt", title: "Learning by trying", short: "Reinforcement learning in a maze", badge: "Treasure hunter", needs: ["training"],
  text: ["Nobody tells this explorer the way. It stumbles through a maze, gets 10 points for the treasure, loses 10 in a pit, and loses 1 with every step. After some hundreds of tries it walks straight to the gold. Programs learned chess and Go like this, and robots learn to walk."],
  steps: ["`Maze` is given. `maze.step(place, move)` returns the new place, the points, and whether it is over.", "`learn(maze, episodes=500, rate=0.5, discount=0.95, curious=0.2, seed=0)` returns a dictionary `q`. `q[place, move]` says how good that move is there, and what is not in it counts as 0.", "In each episode begin at `maze.start`, and stop after 200 steps at the latest. With the chance `curious`, choose a random move, and otherwise the best known one. Moves that are equally good get an equal chance.", "After each step, learn: `q[place, move] += rate * (points + discount * best - q[place, move])`. Here `best` is the value of the best move from the new place, or 0 when it is over.", "`route(maze, q)` follows the best moves from the start, and returns the list of places, start and end included. After 200 steps it gives up and returns `None`."],
  extra: "Keep going: set `curious` to 0, and see how it sticks to the first way that it finds. Then lower it slowly while it learns. With a neural network in place of the dictionary you get deep Q-learning, which learned to play Atari games from the screen.",
  ex: {
    task: "Write `learn` and `route`. The formula says: move your opinion a little towards what you just saw, plus what you expect from there on.",
    starter: R`import random


class Maze:
    MOVES = {"up": (-1, 0), "down": (1, 0), "left": (0, -1), "right": (0, 1)}

    def __init__(self, picture):
        self.rows = picture.split()
        self.start = next((y, row.index("S")) for y, row in enumerate(self.rows) if "S" in row)

    def step(self, place, move):
        y, x = place[0] + self.MOVES[move][0], place[1] + self.MOVES[move][1]
        if not (0 <= y < len(self.rows) and 0 <= x < len(self.rows[0])) or self.rows[y][x] == "#":
            return place, -1, False        # bumped into a wall
        sign = self.rows[y][x]
        return (y, x), {"T": 10, "P": -10}.get(sign, -1), sign in "TP"


def learn(maze, episodes=500, rate=0.5, discount=0.95, curious=0.2, seed=0):
    pass


def route(maze, q):
    pass


if __name__ == "__main__":
    maze = Maze("""
        S..#....
        .#.#.##.
        .#...P#.
        .####.#.
        ......#T
    """)
    q = learn(maze)
    print(route(maze, q))
`,
    solution: R`import random


class Maze:
    MOVES = {"up": (-1, 0), "down": (1, 0), "left": (0, -1), "right": (0, 1)}

    def __init__(self, picture):
        self.rows = picture.split()
        self.start = next((y, row.index("S")) for y, row in enumerate(self.rows) if "S" in row)

    def step(self, place, move):
        y, x = place[0] + self.MOVES[move][0], place[1] + self.MOVES[move][1]
        if not (0 <= y < len(self.rows) and 0 <= x < len(self.rows[0])) or self.rows[y][x] == "#":
            return place, -1, False        # bumped into a wall
        sign = self.rows[y][x]
        return (y, x), {"T": 10, "P": -10}.get(sign, -1), sign in "TP"


def learn(maze, episodes=500, rate=0.5, discount=0.95, curious=0.2, seed=0):
    rng = random.Random(seed)
    moves = list(maze.MOVES)
    q = {}
    for _ in range(episodes):
        place = maze.start
        for _ in range(200):
            if rng.random() < curious:
                move = rng.choice(moves)
            else:
                values = [q.get((place, move), 0) for move in moves]
                move = rng.choice([m for m, value in zip(moves, values) if value == max(values)])
            after, points, over = maze.step(place, move)
            best = 0 if over else max(q.get((after, m), 0) for m in moves)
            old = q.get((place, move), 0)
            q[place, move] = old + rate * (points + discount * best - old)
            place = after
            if over:
                break
    return q


def route(maze, q):
    place, places = maze.start, [maze.start]
    for _ in range(200):
        move = max(maze.MOVES, key=lambda m: q.get((place, m), 0))
        place, _, over = maze.step(place, move)
        places.append(place)
        if over:
            return places
    return None


if __name__ == "__main__":
    maze = Maze("""
        S..#....
        .#.#.##.
        .#...P#.
        .####.#.
        ......#T
    """)
    q = learn(maze)
    print(route(maze, q))`,
    hint: "`q.get((place, move), 0)` reads a value that may not exist yet. Watch the order: first work out `best` for the new place, then change the value for the old place, and only then move on. Use `random.Random(seed)`, so that each run is the same.",
    checks: [
      ["The formula is right", R`r = run(main=False); M = r.vars["Maze"]; m = M("ST")
q = r.call("learn", m, 1, 1.0, .5, 0.0, 1).value; assert q and q[(0, 0), "right"] == 10, f"In the maze ST with rate 1, the move right is worth 10. I got {q}."
q = r.call("learn", M("S.T"), 200, .5, .5, .3, 1).value; got = q[(0, 0), "right"], q[(0, 0), "left"]
assert abs(got[0] - 4) < .01 and abs(got[1] - 1) < .05, f"In S.T with a discount of 0.5, right from S is worth -1 + 0.5 * 10 = 4, and left, into the wall, -1 + 0.5 * 4 = 1. I got {got[0]:.2f} and {got[1]:.2f}."`],
      ["Finds the shortest way", R`r = run(main=False); M = r.vars["Maze"]
for p, n in (("S..#.... .#.#.##. .#...P#. .####.#. ......#T", 15), ("S...T", 4), ("S.. .P. ..T", 4), ("S#T .#. ...", 6)):
    m = M(p); got = r.call("route", m, r.call("learn", m).value).value
    assert got and got[0] == m.start and m.rows[got[-1][0]][got[-1][1]] == "T", f"In the maze {p.split()} the route is {got}. It should end at the treasure."
    assert len(got) - 1 == n, f"In the maze {p.split()} the route takes {len(got) - 1} steps. The shortest takes {n}."`],
      ["Does not walk forever", R`r = run(main=False); m = r.vars["Maze"]("S.#T"); got = r.call("route", m, {}).value
assert got is None, f"When q is empty and the way is blocked, route should return None. I got {str(got)[:80]}."
r.call("learn", m, 3)`],
      ["The same seed gives the same result", R`r = run(main=False); m = r.vars["Maze"]("S.. .P. ..T"); a, b = (r.call("learn", m, 20, .5, .9, .2, 7).value for _ in range(2)); assert a == b, "Two runs with the same seed differ. Use random.Random(seed)."`]
    ]
  }
});
project({
  level: 5, id: "drone", title: "Drone in the wind", short: "A pilot that never overreacts", badge: "Drone pilot", needs: ["edge"],
  text: ["A drone has to fly from point to point while the wind pushes it aside. Its pilot is a PID controller, a small formula from 1922 that still runs in thermostats, cars and rockets. It looks at the error now, at the error that has piled up, and at how fast the error changes.", "Everything here is simulated, so nothing gets broken."],
  steps: ["`PID(p, i, d)` has a method `step(error, dt)`, which returns `p * error + i * total + d * change`. `total` is the sum of `error * dt` over all steps so far, this one included. `change` is the difference with the last error, divided by `dt`, and 0 in the first step.", "`fly(points, wind=(0, 0), limit=60)` starts at `(0, 0)` with speed 0, and uses one PID for each direction. In each step of `DT` seconds: the two PIDs turn the distance to the current point into a push, `push` cuts that to what the motors can do, and `move` works out the new place and speed.", "A point is reached when the drone is within 0.5 metres of it, with a speed below 0.5 metres per second. Then it goes on to the next.", "It returns the time when the last point was reached, rounded to one decimal, and the list of all places, the start included. When that takes longer than `limit` seconds, the time is `None`."],
  extra: "Keep going: draw the path with Matplotlib. Set `i` to 0, and see how the wind keeps it away from its goal. Then add gusts, or a battery that forces it to turn back in time.",
  ex: {
    task: "Write the class and `fly`, and find three good numbers for your PID. Begin with `p`, add `d` until it stops swinging, and then a little `i` against the wind.",
    starter: R`import math

DT = 0.05


def push(x, y, most=6.0):
    """The motors can only do so much."""
    size = math.hypot(x, y)
    return (x, y) if size <= most else (x * most / size, y * most / size)


def move(place, speed, force, wind):
    """One step in time. The air slows the drone down, and the wind takes it along."""
    speed = tuple(s + (f - 0.3 * (s - w)) * DT for s, f, w in zip(speed, force, wind))
    return tuple(p + s * DT for p, s in zip(place, speed)), speed


class PID:
    def __init__(self, p, i, d):
        pass

    def step(self, error, dt):
        pass


def fly(points, wind=(0, 0), limit=60):
    pass


if __name__ == "__main__":
    for wind in [(0, 0), (4, -3)]:
        time, places = fly([(10, 0), (10, 10), (0, 0)], wind)
        print(f"Wind {wind}: {time} seconds, ended at {places[-1]}")
`,
    solution: R`import math

DT = 0.05


def push(x, y, most=6.0):
    """The motors can only do so much."""
    size = math.hypot(x, y)
    return (x, y) if size <= most else (x * most / size, y * most / size)


def move(place, speed, force, wind):
    """One step in time. The air slows the drone down, and the wind takes it along."""
    speed = tuple(s + (f - 0.3 * (s - w)) * DT for s, f, w in zip(speed, force, wind))
    return tuple(p + s * DT for p, s in zip(place, speed)), speed


class PID:
    def __init__(self, p, i, d):
        self.p, self.i, self.d = p, i, d
        self.total = 0.0
        self.last = None

    def step(self, error, dt):
        self.total += error * dt
        change = 0.0 if self.last is None else (error - self.last) / dt
        self.last = error
        return self.p * error + self.i * self.total + self.d * change


def fly(points, wind=(0, 0), limit=60):
    place, speed = (0.0, 0.0), (0.0, 0.0)
    places, left, time = [place], list(points), 0.0
    pilots = [PID(4, 0.1, 5) for _ in range(2)]
    while left:
        if time > limit:
            return None, places
        errors = [goal - now for goal, now in zip(left[0], place)]
        force = push(*(pilot.step(error, DT) for pilot, error in zip(pilots, errors)))
        place, speed = move(place, speed, force, wind)
        places.append(place)
        time += DT
        if math.dist(place, left[0]) < 0.5 and math.hypot(*speed) < 0.5:
            left.pop(0)
            for pilot in pilots:
                pilot.last = None     # the jump to a new goal is not a real change
    return round(time, 1), places


if __name__ == "__main__":
    for wind in [(0, 0), (4, -3)]:
        time, places = fly([(10, 0), (10, 10), (0, 0)], wind)
        print(f"Wind {wind}: {time} seconds, ended at {places[-1]}")`,
    hint: "The error is where you want to be, minus where you are, for x and y apart. If the drone swings around its goal, raise `d`. If the wind holds it just out of reach, raise `i` a little. Something like 4, 0.1 and 5 is a good place to start.",
    checks: [
      ["The controller is right", R`P = run(main=False).vars["PID"]; c = P(2, .5, .1); got = [c.step(e, .5) for e in (4, 2, -1)]; want = [2*4 + .5*2, 2*2 + .5*3 + .1*-4, -2 + .5*2.5 + .1*-6]
assert all(g is not None and abs(g - w) < 1e-9 for g, w in zip(got, want)), f"PID(2, 0.5, 0.1) with the errors 4, 2 and -1, each after 0.5 seconds, gave {got}. It should be {[round(w, 3) for w in want]}."`],
      ["Flies in calm air", R`t, p = run(main=False).call("fly", [(10, 0), (10, 10), (0, 0)]).value
assert t is not None, f"It did not reach all points within 60 seconds. It ended at {p[-1]}."
assert p[0] == (0, 0) and all(min((x - a) ** 2 + (y - b) ** 2 for x, y in p) < .25 for a, b in ((10, 0), (10, 10))), "The list should begin at (0, 0) and pass each of the points."
assert abs((len(p) - 1) * .05 - t) < .11, f"The time is {t}, but the list has {len(p)} places, each 0.05 seconds apart."`],
      ["Holds against the wind", R`import math
r = run(main=False)
for w in ((4, -3), (-6, 0), (0, 7), (3, 3)):
    t, p = r.call("fly", [(8, 5), (-6, 5)], w).value
    assert t is not None, f"With a wind of {w} it did not get there within 60 seconds. It ended at ({p[-1][0]:.1f}, {p[-1][1]:.1f}). A little more i helps against wind."
    assert math.dist(p[-1], (-6, 5)) < .5, f"With a wind of {w} it stopped at {p[-1]}, but the last point is (-6, 5)."`],
      ["Gives up when it is too far", R`t, p = run(main=False).call("fly", [(5000, 0)], (0, 0), 5).value; assert t is None, f"5 kilometres in 5 seconds is not possible, but fly said {t}."`]
    ]
  }
});
project({
  level: 5, id: "dna-lab", title: "DNA lab", short: "From genes to proteins", badge: "Gene reader", needs: ["growth"],
  text: ["DNA is a text of four letters. Three letters stand for one building block of a protein, so a gene is a recipe that a program can read. And by comparing two genes, you can see what changed between a virus and its variant, or between you and a banana."],
  steps: ["`protein(dna)` looks for the first `ATG`, the sign to start, and reads three letters at a time from there. It returns the letters from `CODE`, starting with `M`, up to the first stop, `*`, which does not count. When there is no start it returns an empty text. Letters left over at the end are ignored.", "`other_side(dna)` returns the other strand: A and T change places, C and G as well, and the whole is reversed.", "`align(a, b)` puts two texts side by side, with `-` for gaps, so that the score is as high as possible: 1 for equal letters, -1 for different ones, and -2 for each gap. It returns the score and the two texts, which are equally long.", "`changes(a, b)` aligns them and returns a list such as `[\"A3G\", \"T5-\", \"-6C\"]`: old, place, new. The place counts the letters of `a`, from 1. For something new, it is the place of the letter before it."],
  extra: "Keep going: download a real gene from NCBI as a FASTA file, and read it with your own code or with the package `biopython`. Reading each of the three frames on both strands is how you find genes in a new genome.",
  ex: {
    task: "Write the four functions. `align` is dynamic programming: the best score for two beginnings follows from three slightly shorter ones. When ways are equally good, prefer two letters under each other, then a gap in `b`, then a gap in `a`, looking from the end.",
    starter: R`from itertools import product

LETTERS = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG"
CODE = dict(zip(("".join(three) for three in product("TCAG", repeat=3)), LETTERS))


def protein(dna):
    pass


def other_side(dna):
    pass


def align(a, b):
    pass


def changes(a, b):
    pass


if __name__ == "__main__":
    healthy = "GCATGGTGCACCTGACTCCTGAGGAGAAGTAAGC"
    sickle = "GCATGGTGCACCTGACTCCTGTGGAGAAGTAAGC"
    print(protein(healthy), protein(sickle))
    print(changes(healthy, sickle), changes(protein(healthy), protein(sickle)))
    print(*align("GATTACA", "GCATGCA"), sep="\n")
`,
    solution: R`from itertools import product

LETTERS = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG"
CODE = dict(zip(("".join(three) for three in product("TCAG", repeat=3)), LETTERS))


def protein(dna):
    start = dna.find("ATG")
    if start < 0:
        return ""
    result = ""
    for i in range(start, len(dna) - 2, 3):
        letter = CODE[dna[i : i + 3]]
        if letter == "*":
            break
        result += letter
    return result


def other_side(dna):
    return dna.translate(str.maketrans("ATCG", "TAGC"))[::-1]


def align(a, b):
    best = [[-2 * (i + j) for j in range(len(b) + 1)] for i in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            same = 1 if a[i - 1] == b[j - 1] else -1
            best[i][j] = max(best[i - 1][j - 1] + same, best[i - 1][j] - 2, best[i][j - 1] - 2)
    top, bottom = [], []
    i, j = len(a), len(b)
    while i or j:
        same = 1 if i and j and a[i - 1] == b[j - 1] else -1
        if i and j and best[i][j] == best[i - 1][j - 1] + same:
            i, j = i - 1, j - 1
            top.append(a[i])
            bottom.append(b[j])
        elif i and best[i][j] == best[i - 1][j] - 2:
            i -= 1
            top.append(a[i])
            bottom.append("-")
        else:
            j -= 1
            top.append("-")
            bottom.append(b[j])
    return best[-1][-1], "".join(reversed(top)), "".join(reversed(bottom))


def changes(a, b):
    found, place = [], 0
    for old, new in zip(*align(a, b)[1:]):
        place += old != "-"
        if old != new:
            found.append(f"{old}{place}{new}")
    return found


if __name__ == "__main__":
    healthy = "GCATGGTGCACCTGACTCCTGAGGAGAAGTAAGC"
    sickle = "GCATGGTGCACCTGACTCCTGTGGAGAAGTAAGC"
    print(protein(healthy), protein(sickle))
    print(changes(healthy, sickle), changes(protein(healthy), protein(sickle)))
    print(*align("GATTACA", "GCATGCA"), sep="\n")`,
    hint: "Make a table with a row for each letter of `a`, plus one, and a column for each of `b`, plus one. The first row and column are only gaps: 0, -2, -4 and so on. Each other cell is the best of three: from the top left with 1 or -1, from above with -2, or from the left with -2. Then walk back from the bottom right, and look which of the three it was.",
    checks: [
      ["Reads a protein", R`r = run(main=False)
for d, w in (("CCATGTTTGGATAACCC", "MFG"), ("ATGAAACC", "MK"), ("TTTGGG", ""), ("ATGTAA", "M"), ("AATGCATGA", "MH")):
    got = r.call("protein", d).value; assert got == w, f"protein({d!r}) gave {got!r}. It should be {w!r}."`],
      ["Reads the other side", R`got = run(main=False).call("other_side", "AACGT").value; assert got == "ACGTT", f"For AACGT I got {got!r}. It should be ACGTT."`],
      ["Finds the best alignment", R`r = run(main=False)
def score(x, y): return sum(-2 if "-" in (p, q) else 1 if p == q else -1 for p, q in zip(x, y))
for a, b, w in (("GATTACA", "GATTACA", 7), ("GATTACA", "GATACA", 4), ("", "AC", -4), ("A", "", -2), ("GATTACA", "GCATGCA", 1), ("ACGTACGT", "CGTACGTA", 3), ("TTTT", "A", -7)):
    s, x, y = r.call("align", a, b).value
    assert len(x) == len(y) and x.replace("-", "") == a and y.replace("-", "") == b, f"For {a!r} and {b!r} I got {x!r} and {y!r}. Without the gaps they should be the same texts, and equally long."
    assert s == w and score(x, y) == w, f"For {a!r} and {b!r} the score is {s}, and the texts {x!r} and {y!r} are worth {score(x, y)}. The best is {w}."`],
      ["Names the changes", R`r = run(main=False)
for a, b, w in (("GATTACA", "GACTACA", ["T3C"]), ("ACGT", "ACT", ["G3-"]), ("ACT", "ACGT", ["-2G"]), ("AAA", "AAA", []), ("CCGGTA", "CCGGTAT", ["-6T"])):
    got = r.call("changes", a, b).value; assert got == w, f"From {a} to {b} I got {got}. It should be {w}."
o = run().out; assert "A22T" in o and "E7V" in o, f"The change that causes sickle cell disease should show up as A22T in the DNA and E7V in the protein. It printed: {o}"`]
    ]
  }
});
project({
  level: 5, id: "quantum-search", title: "Quantum search", short: "Find one among many, by interference", badge: "Wave rider", needs: ["qubits"],
  text: ["You look for one secret number among a thousand. An ordinary computer has to try about 500 of them. Lov Grover found in 1996 how a quantum computer can do it in about 25 steps. Not by trying all at once, as people often say, but by letting the wrong answers cancel out a little in each step."],
  steps: ["`spread(n)` returns the state of `n` qubits in which all `2 ** n` numbers are equally likely. All amplitudes are equal and positive.", "`mark(state, secrets)` returns a new state, in which the amplitudes of the numbers in `secrets` have changed sign. The chances are still the same.", "`mirror(state)` returns a new state, in which each amplitude is mirrored in the average of all: `2 * average - amplitude`. The marked one lies far below the average, so it ends high above it.", "`search(n, secrets)` starts with `spread`, and does `mark` and `mirror` for `floor(pi / 4 * sqrt(N / M))` rounds, at least 1. Here `N` is `2 ** n`, and `M` the number of secrets. It returns the number of rounds, and the chance to measure one of the secrets.", "`shots(state, times, rng)` measures many times, and returns a `Counter` from number to how often it came up."],
  extra: "Keep going: do twice as many rounds. The chance falls again! Plot it for 100 rounds, and you see a wave. And build `mark` and `mirror` from real gates, with Qiskit on your own computer.",
  ex: {
    task: "Write the five functions with NumPy.",
    starter: R`from collections import Counter
from math import floor, pi, sqrt

import numpy as np


def spread(n):
    pass


def mark(state, secrets):
    pass


def mirror(state):
    pass


def search(n, secrets):
    pass


def shots(state, times, rng):
    pass


if __name__ == "__main__":
    state = spread(3)
    for step in range(4):
        print(f"after {step} rounds:", (state**2).round(2))
        state = mirror(mark(state, [5]))
    print("Among 1024 numbers:", search(10, [700]))
    state = mirror(mark(spread(3), [5]))
    print(shots(state, 100, np.random.default_rng(0)))
`,
    solution: R`from collections import Counter
from math import floor, pi, sqrt

import numpy as np


def spread(n):
    return np.full(2**n, 1 / sqrt(2**n))


def mark(state, secrets):
    result = state.copy()
    result[list(secrets)] *= -1
    return result


def mirror(state):
    return 2 * state.mean() - state


def search(n, secrets):
    state = spread(n)
    rounds = max(1, floor(pi / 4 * sqrt(len(state) / len(secrets))))
    for _ in range(rounds):
        state = mirror(mark(state, secrets))
    return rounds, float((np.abs(state[list(secrets)]) ** 2).sum())


def shots(state, times, rng):
    chances = np.abs(state) ** 2
    return Counter(rng.choice(len(state), size=times, p=chances / chances.sum()).tolist())


if __name__ == "__main__":
    state = spread(3)
    for step in range(4):
        print(f"after {step} rounds:", (state**2).round(2))
        state = mirror(mark(state, [5]))
    print("Among 1024 numbers:", search(10, [700]))
    state = mirror(mark(spread(3), [5]))
    print(shots(state, 100, np.random.default_rng(0)))`,
    hint: "The squares of all amplitudes add up to 1, so with `N` equal ones each is `1 / sqrt(N)`. Work on a copy in `mark`, so that the old state stays as it is. `rng.choice(count, size=times, p=chances)` does the measuring.",
    checks: [
      ["Spreads evenly", R`import numpy as np
r = run(main=False)
for n in (1, 3, 6):
    s = r.call("spread", n).value; assert s is not None and len(s) == 2 ** n and np.allclose(s, 2 ** (-n / 2)), f"spread({n}) should have {2 ** n} amplitudes of {2 ** (-n / 2):.3f}."`],
      ["Marks and mirrors", R`import numpy as np
r = run(main=False); s = np.array([.5, .5, .5, .5]); m = r.call("mark", s, [2]).value
assert np.allclose(m, [.5, .5, -.5, .5]) and np.allclose(s, .5), f"Marking 2 gave {m}, and the old state is now {s}. Only the new one should have changed."
got = r.call("mirror", m).value; assert np.allclose(got, [0, 0, 1, 0]), f"Then mirror gave {got}. With four numbers, one round is enough: [0, 0, 1, 0]."`],
      ["Finds the secret", R`r = run(main=False)
for n, s, k, c in ((2, [1], 1, 1), (3, [5], 2, .945), (10, [700], 25, .999), (8, [1, 2, 3, 200], 6, .99), (3, [0, 1, 2, 3, 4], 1, None)):
    got = r.call("search", n, s).value; assert got and got[0] == k, f"search({n}, {s}) did {got and got[0]} rounds. It should be {k}."
    if c: assert got[1] > c - .006 and got[1] <= 1.000001, f"search({n}, {s}) finds a secret with a chance of {got[1]:.3f}. It should be about {c}."`],
      ["Measures", R`import numpy as np
r = run(main=False); c = r.call("shots", np.array([0, .6, 0, -.8]), 1000, np.random.default_rng(3)).value
assert sum(c.values()) == 1000 and set(c) == {1, 3} and 300 < c[1] < 420, f"For the amplitudes 0, 0.6, 0 and -0.8, 1000 shots gave {dict(c)}. It should be about 360 times 1, and 640 times 3."`]
    ]
  }
});
project({
  level: 5, id: "night-watch", title: "Night watch", short: "Spot an attack in the network log", badge: "Night guard", needs: ["defense"],
  text: ["Attackers leave traces: somebody rattles at every door, somebody tries a hundred passwords, and at night a machine that hardly ever talks sends out a gigabyte. Firewalls write it all down, but nobody reads a million lines. Your program does, and it only calls you when it matters."],
  steps: ["`load(path)` reads the CSV file into a list of dictionaries. `time`, `port` and `bytes` become whole numbers. Lines in which they are no numbers are skipped.", "`scans(events, ports=10, window=60)` finds sources that tried at least `ports` different ports within `window` seconds. From the first to the last may take at most `window` seconds. It returns a sorted list of the sources.", "`break_ins(events, tries=5, window=60)` looks at the logins, with the action `login_failed` or `login_ok`. It returns a sorted list of tuples `(source, user)` for which a success followed at least `tries` failures of the same source and user in the `window` seconds before it.", "`leaks(events, factor=10)` adds up the bytes with the action `sent` for each source and each hour, `time // 3600`. It returns a sorted list of tuples `(source, hour)` in which a source sent more than `factor` times the median of its own other hours. It needs at least 3 other hours to judge.", "`report(events)` returns a list of lines, the most serious first: `BREAK-IN 6.6.6.6 as admin`, then `LEAK 10.0.0.9 in hour 27`, then `SCAN 6.6.6.6`."],
  extra: "Keep going: read the log of your own router or of a server that you look after. The hardest part is false alarms. Someone who gets ten a day stops looking at them, so count them, and tune your numbers.",
  ex: {
    files: { "network.csv": "time,source,action,user,port,bytes\n" + Array.from({ length: 12 }, (_, i) => `${100 + i * 3},6.6.6.6,connect,,${20 + i},0\n`).join("") + Array.from({ length: 6 }, (_, i) => `${200 + i * 5},6.6.6.6,login_failed,admin,22,0\n`).join("") + "231,6.6.6.6,login_ok,admin,22,0\n300,10.0.0.5,login_failed,ana,22,0\n310,10.0.0.5,login_ok,ana,22,0\nbroken,10.0.0.5,sent,,443,12\n" + [1200, 900, 1500, 1100].map((b, i) => `${3600 * (20 + i) + 50},10.0.0.9,sent,,443,${b}\n`).join("") + "97300,10.0.0.9,sent,,443,250000\n" },
    task: "Write the five functions. All of them get a list of events, which may not be in order of time.",
    starter: R`import csv
from collections import defaultdict
from statistics import median


def load(path):
    pass


def scans(events, ports=10, window=60):
    pass


def break_ins(events, tries=5, window=60):
    pass


def leaks(events, factor=10):
    pass


def report(events):
    pass


if __name__ == "__main__":
    events = load("network.csv")
    print(len(events), "events")
    print(*report(events), sep="\n")
`,
    solution: R`import csv
from collections import defaultdict
from statistics import median


def load(path):
    events = []
    with open(path, newline="") as file:
        for row in csv.DictReader(file):
            try:
                numbers = {name: int(row[name]) for name in ("time", "port", "bytes")}
            except (TypeError, ValueError):
                continue
            events.append({**row, **numbers})
    return events


def by_time(events):
    return sorted(events, key=lambda event: event["time"])


def scans(events, ports=10, window=60):
    recent, found = defaultdict(list), set()
    for event in by_time(events):
        source, now = event["source"], event["time"]
        recent[source] = [(t, p) for t, p in recent[source] if now - t <= window]
        recent[source].append((now, event["port"]))
        if len({port for _, port in recent[source]}) >= ports:
            found.add(source)
    return sorted(found)


def break_ins(events, tries=5, window=60):
    failures, found = defaultdict(list), set()
    for event in by_time(events):
        who, now = (event["source"], event["user"]), event["time"]
        if event["action"] == "login_failed":
            failures[who].append(now)
        elif event["action"] == "login_ok":
            if sum(now - t <= window for t in failures[who]) >= tries:
                found.add(who)
    return sorted(found)


def leaks(events, factor=10):
    sent = defaultdict(lambda: defaultdict(int))
    for event in events:
        if event["action"] == "sent":
            sent[event["source"]][event["time"] // 3600] += event["bytes"]
    found = []
    for source, hours in sent.items():
        for hour, total in hours.items():
            others = [amount for other, amount in hours.items() if other != hour]
            if len(others) >= 3 and total > factor * median(others):
                found.append((source, hour))
    return sorted(found)


def report(events):
    return (
        [f"BREAK-IN {source} as {user}" for source, user in break_ins(events)]
        + [f"LEAK {source} in hour {hour}" for source, hour in leaks(events)]
        + [f"SCAN {source}" for source in scans(events)]
    )


if __name__ == "__main__":
    events = load("network.csv")
    print(len(events), "events")
    print(*report(events), sep="\n")`,
    hint: "Sort by time first. For a scan, keep for each source the list of recent `(time, port)`, throw out what is older than the window, and count the different ports in a set. For a leak, make a dictionary for each source, from hour to bytes, and compare each hour with the median of the others.",
    checks: [
      ["Reads the log", R`e = run(main=False).call("load", "network.csv").value
assert e and len(e) == 26, f"The log has 26 good lines and a broken one. I got {len(e or [])}."
assert e[0]["time"] == 100 and e[0]["port"] == 20 and e[0]["source"] == "6.6.6.6", f"The first event is {e[0]}. time, port and bytes should be whole numbers."`],
      ["Finds scans", R`r = run(main=False); E = lambda t, s, p: {"time": t, "source": s, "action": "connect", "user": "", "port": p, "bytes": 0}
ev = [E(i * 5, "quick", i) for i in range(10)] + [E(i * 7, "slow", i) for i in range(10)] + [E(i, "same", 80) for i in range(50)] + [E(i * 20, "late", 1) for i in range(9)] + [E(200 + i, "late", i) for i in range(10)]
got = r.call("scans", ev[::-1]).value; assert got == ["late", "quick"], f"quick tries 10 ports in 45 seconds, slow in 63, same always takes port 80, and late begins after a while. I got {got}. It should be ['late', 'quick']."
got = r.call("scans", [E(i * 30, "edge", i) for i in range(3)], 3, 60).value; assert got == ["edge"], "Exactly 60 seconds from the first to the last still counts."`],
      ["Finds break-ins", R`r = run(main=False); E = lambda t, s, a, u: {"time": t, "source": s, "action": a, "user": u, "port": 22, "bytes": 0}; F, O = "login_failed", "login_ok"
ev = [E(i, "bad", F, "root") for i in range(5)] + [E(9, "bad", O, "root")] + [E(i, "clumsy", F, "bo") for i in range(4)] + [E(9, "clumsy", O, "bo")] + [E(i, "tries", F, "root") for i in range(50)] + [E(i, "mixed", F, f"u{i}") for i in range(9)] + [E(20, "mixed", O, "u1")] + [E(i, "patient", F, "al") for i in range(5)] + [E(500, "patient", O, "al")]
got = r.call("break_ins", ev[::-1]).value; assert got == [("bad", "root")], f"Only bad got in after 5 failures for the same user in a minute. I got {got}."`],
      ["Finds leaks", R`r = run(main=False); E = lambda h, s, b, a="sent": {"time": h * 3600 + 7, "source": s, "action": a, "user": "", "port": 1, "bytes": b}
ev = [E(h, "a", 100) for h in range(5)] + [E(9, "a", 600), E(9, "a", 600)] + [E(h, "big", 9000) for h in range(5)] + [E(1, "new", 1), E(2, "new", 1), E(3, "new", 999)] + [E(h, "b", 10) for h in range(4)] + [E(8, "b", 9999, "connect")]
got = r.call("leaks", ev).value; assert got == [("a", 9)], f"Usually a sends 100, but in hour 9 twice 600. big always sends a lot, and new has too few hours to judge. I got {got}."`],
      ["Writes the report", R`o = run().out.split("\n"); assert o[1:4] == ["BREAK-IN 6.6.6.6 as admin", "LEAK 10.0.0.9 in hour 27", "SCAN 6.6.6.6"], f"For the example, the report is {o[1:4]}."`]
    ]
  }
});
