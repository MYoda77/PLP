// The other projects of the AI foundations level.
project({
  level: 6, id: "which-language", title: "Which language is this?", short: "Naive Bayes, in forty lines", badge: "Polyglot", needs: ["probability"],
  text: ["Your browser offers to translate a page. How does it know the language? A simple way is to look at pairs of letters: `th` is common in English, `ij` in Dutch, `sz` in Hungarian. Each pair is a small piece of evidence, and Bayes' rule adds them all up."],
  steps: ["`pairs(text)` returns a list of all pairs of neighbouring signs. First make the text lower case, replace everything that is not a letter by a space, make one space of several, and put one space at the start and one at the end. So `Hi, you` becomes ` hi you `, and the first pair is a space and `h`.", "`Guesser(texts)` gets a dictionary from language to a text to learn from. It counts the pairs of each language.", "`scores(text)` returns a dictionary from language to a number: the sum of the logarithms of the chances of all pairs in the text. The chance of a pair is `(count + 1) / (all pairs of that language + different)`, where `different` is the number of different pairs in all languages together. The plus 1 makes sure that an unknown pair does not kill a language.", "`chances(text)` turns the scores into chances that add up to 1. All languages are equally likely at the start.", "`guess(text)` returns the most likely language, and `clues(text, n=3)` the `n` different pairs in the text that speak most strongly for the winner: those with the largest difference between its logarithm and that of the second-best language, largest first."],
  extra: "Keep going: feed it whole Wikipedia pages in ten languages, use three signs in place of two, or teach it to tell writers apart.",
  ex: {
    task: "Write `pairs` and the class. Work with logarithms all the time: for a long text, the product of the chances is far too small for a computer.",
    starter: R`import math
import re
from collections import Counter

TEXTS = {
    "English": "The weather is nice today and we want to go to the beach with the children. What do you think about that? "
    "There is nothing better than a walk through the woods in the morning, when the birds are singing.",
    "Dutch": "Het weer is mooi vandaag en we willen met de kinderen naar het strand gaan. Wat vind jij daarvan? "
    "Er is niets beters dan een wandeling door het bos in de ochtend, als de vogels zingen.",
    "German": "Das Wetter ist heute schön und wir wollen mit den Kindern an den Strand gehen. Was denkst du darüber? "
    "Es gibt nichts Besseres als einen Spaziergang durch den Wald am Morgen, wenn die Vögel singen.",
    "Hungarian": "Szép idő van ma, és a gyerekekkel a strandra szeretnénk menni. Mit gondolsz erről? "
    "Nincs jobb egy reggeli sétánál az erdőben, amikor énekelnek a madarak.",
}


def pairs(text):
    pass


class Guesser:
    def __init__(self, texts):
        pass

    def scores(self, text):
        pass

    def chances(self, text):
        pass

    def guess(self, text):
        pass

    def clues(self, text, n=3):
        pass


if __name__ == "__main__":
    guesser = Guesser(TEXTS)
    for text in ("Where is the station?", "Waar is het station?", "Wo ist der Bahnhof?", "Hol van az állomás?"):
        print(text, "is", guesser.guess(text), guesser.clues(text))
`,
    solution: R`import math
import re
from collections import Counter

TEXTS = {
    "English": "The weather is nice today and we want to go to the beach with the children. What do you think about that? "
    "There is nothing better than a walk through the woods in the morning, when the birds are singing.",
    "Dutch": "Het weer is mooi vandaag en we willen met de kinderen naar het strand gaan. Wat vind jij daarvan? "
    "Er is niets beters dan een wandeling door het bos in de ochtend, als de vogels zingen.",
    "German": "Das Wetter ist heute schön und wir wollen mit den Kindern an den Strand gehen. Was denkst du darüber? "
    "Es gibt nichts Besseres als einen Spaziergang durch den Wald am Morgen, wenn die Vögel singen.",
    "Hungarian": "Szép idő van ma, és a gyerekekkel a strandra szeretnénk menni. Mit gondolsz erről? "
    "Nincs jobb egy reggeli sétánál az erdőben, amikor énekelnek a madarak.",
}


def pairs(text):
    letters = "".join(sign if sign.isalpha() else " " for sign in text.lower())
    clean = f" {' '.join(letters.split())} "
    return [clean[i : i + 2] for i in range(len(clean) - 1)]


class Guesser:
    def __init__(self, texts):
        self.counts = {name: Counter(pairs(text)) for name, text in texts.items()}
        self.totals = {name: sum(count.values()) for name, count in self.counts.items()}
        self.different = len(set().union(*self.counts.values()))

    def log(self, name, pair):
        return math.log((self.counts[name][pair] + 1) / (self.totals[name] + self.different))

    def scores(self, text):
        found = pairs(text)
        return {name: sum(self.log(name, pair) for pair in found) for name in self.counts}

    def chances(self, text):
        scores = self.scores(text)
        top = max(scores.values())
        powers = {name: math.exp(score - top) for name, score in scores.items()}
        total = sum(powers.values())
        return {name: power / total for name, power in powers.items()}

    def guess(self, text):
        scores = self.scores(text)
        return max(scores, key=scores.get)

    def clues(self, text, n=3):
        scores = self.scores(text)
        first, second = sorted(scores, key=scores.get, reverse=True)[:2]
        found = dict.fromkeys(pairs(text))
        return sorted(found, key=lambda pair: self.log(second, pair) - self.log(first, pair))[:n]


if __name__ == "__main__":
    guesser = Guesser(TEXTS)
    for text in ("Where is the station?", "Waar is het station?", "Wo ist der Bahnhof?", "Hol van az állomás?"):
        print(text, "is", guesser.guess(text), guesser.clues(text))`,
    hint: "`sign.isalpha()` is true for letters with accents too. `Counter` gives 0 for a pair it has never seen. For the chances, subtract the highest score from all before you use `math.exp`, as with softmax.",
    checks: [
      ["Cuts the text into pairs", R`r = run(main=False)
for t, w in (("Hi, you", [" h", "hi", "i ", " y", "yo", "ou", "u "]), ("É  2x!", [" é", "é ", " x", "x "])):
    got = r.call("pairs", t).value; assert got == w, f"For {t!r} I got {got}. It should be {w}."`],
      ["Adds up the evidence", R`import math
G = run(main=False).vars["Guesser"]; g = G({"x": "aa", "y": "ab"}); s = g.scores("a")
# x: ' a','aa','a '  y: ' a','ab','b '  five different pairs
w = {"x": math.log(2 / 8) + math.log(2 / 8), "y": math.log(2 / 8) + math.log(1 / 8)}
assert s is not None and set(s) == {"x", "y"} and all(abs(s[k] - w[k]) < 1e-9 for k in w), f"I taught it 'aa' as x and 'ab' as y. For 'a' the scores are {s}. They should be {w}: there are 5 different pairs, and each language has 3."
c = g.chances("a"); assert abs(c["x"] - 2 / 3) < 1e-9 and abs(sum(c.values()) - 1) < 1e-9, f"The chances for 'a' are {c}. They should be 2/3 for x and 1/3 for y."`],
      ["Guesses new sentences", R`r = run(main=False); g = r.vars["Guesser"](r.vars["TEXTS"])
for t, w in (("I would like another cup of tea with the others", "English"), ("Ik zou graag nog een kopje thee willen", "Dutch"), ("Ich möchte noch eine Tasse Tee und ein Stück Kuchen", "German"), ("Szeretnék még egy csésze teát kérni", "Hungarian")):
    got = g.guess(t); assert got == w, f"{t!r} is {w}, and you guessed {got}."
c = g.chances("the children and the birds " * 200); assert abs(sum(c.values()) - 1) < 1e-9 and c["English"] > .999, f"For a very long text the chances are {c}. Subtract the highest score before you use math.exp."`],
      ["Explains itself", R`g = run(main=False).vars["Guesser"]({"x": "aaaa aaaa", "y": "bbbb", "z": "q"}); got = g.clues("aa bb aa aa", 2)
assert g.guess("aa bb aa aa") == "x", "In this small test, x should win."
assert len(got) == 2 and got[0] == "aa", f"For 'aa bb aa aa', the strongest clue for x is 'aa'. I got {got}."
assert len(set(g.clues("aa aa aa", 5))) == len(g.clues("aa aa aa", 5)), "Name each pair only once."`]
    ]
  }
});
project({
  level: 6, id: "clean-pictures", title: "Remove the noise", short: "Sharp digits from a bad camera", badge: "Picture restorer", needs: ["compressing"],
  text: ["A bad camera adds noise to every dot. Noise goes in all directions at once, but real digits live in only a few. So keep the main directions, throw away the rest, and most of the noise goes with it. The interesting question is how many directions to keep, and you cannot see the clean pictures to find out."],
  steps: ["`Cleaner(k).fit(X)` learns the average and the `k` main directions from noisy pictures, one per row, and returns itself. `clean(X)` returns the pictures with only those directions left.", "`noise_level(X)` estimates the spread of the noise. Most directions hold hardly anything but noise. So take the singular values of the pictures minus their average, and return their median, divided by the root of the number of rows.", "`choose(X)` returns a good `k`: the number of singular values that are larger than noise alone could make them. That border is `1.1 * noise * (sqrt(rows) + sqrt(columns))`. At least 1.", "`improvement(clean, noisy, fixed)` tells how much it helped: 1 minus the average squared mistake of the fixed pictures, divided by that of the noisy ones."],
  extra: "Keep going: do the same with patches of 8 by 8 dots from a noisy photo of your own. The cameras in phones use a cousin of this trick.",
  ex: {
    task: "Write the class and the three functions. The program at the bottom puts noise on 1,797 digits, and shows six of them before and after.",
    starter: R`import matplotlib.pyplot as plt
import numpy as np
from sklearn.datasets import load_digits


class Cleaner:
    def __init__(self, k):
        self.k = k

    def fit(self, X):
        return self

    def clean(self, X):
        pass


def noise_level(X):
    pass


def choose(X):
    pass


def improvement(clean, noisy, fixed):
    pass


if __name__ == "__main__":
    clean = load_digits().data
    noisy = clean + np.random.default_rng(0).normal(0, 4, clean.shape)
    k = choose(noisy)
    fixed = Cleaner(k).fit(noisy).clean(noisy)
    print(f"noise {noise_level(noisy):.1f}, {k} directions, {improvement(clean, noisy, fixed):.0%} of the noise gone")
    fig, axes = plt.subplots(3, 6, figsize=(7, 3.6))
    for row, pictures in zip(axes, (noisy, fixed, clean)):
        for ax, picture in zip(row, pictures):
            ax.imshow(picture.reshape(8, 8), cmap="gray_r", vmin=0, vmax=16)
            ax.axis("off")
    plt.show()
`,
    solution: R`import matplotlib.pyplot as plt
import numpy as np
from sklearn.datasets import load_digits


class Cleaner:
    def __init__(self, k):
        self.k = k

    def fit(self, X):
        self.mean = X.mean(axis=0)
        self.directions = np.linalg.svd(X - self.mean, full_matrices=False)[2][: self.k]
        return self

    def clean(self, X):
        return self.mean + (X - self.mean) @ self.directions.T @ self.directions


def sizes(X):
    return np.linalg.svd(X - X.mean(axis=0), compute_uv=False)


def noise_level(X):
    return float(np.median(sizes(X)) / np.sqrt(len(X)))


def choose(X):
    rows, columns = X.shape
    border = 1.1 * noise_level(X) * (np.sqrt(rows) + np.sqrt(columns))
    return max(1, int((sizes(X) > border).sum()))


def improvement(clean, noisy, fixed):
    return float(1 - ((fixed - clean) ** 2).mean() / ((noisy - clean) ** 2).mean())


if __name__ == "__main__":
    clean = load_digits().data
    noisy = clean + np.random.default_rng(0).normal(0, 4, clean.shape)
    k = choose(noisy)
    fixed = Cleaner(k).fit(noisy).clean(noisy)
    print(f"noise {noise_level(noisy):.1f}, {k} directions, {improvement(clean, noisy, fixed):.0%} of the noise gone")
    fig, axes = plt.subplots(3, 6, figsize=(7, 3.6))
    for row, pictures in zip(axes, (noisy, fixed, clean)):
        for ax, picture in zip(row, pictures):
            ax.imshow(picture.reshape(8, 8), cmap="gray_r", vmin=0, vmax=16)
            ax.axis("off")
    plt.show()`,
    hint: "Your `PCA` from the lesson does nearly everything: cleaning is `transform` followed by `restore`. `np.linalg.svd(..., compute_uv=False)` gives only the singular values, without the directions.",
    checks: [
      ["Keeps only the main directions", R`import numpy as np
C = run(main=False).vars["Cleaner"]; g = np.random.default_rng(0); X = g.normal(size=(60, 2)) @ g.normal(size=(2, 10)) + 5; N = X + g.normal(0, .1, X.shape)
c = C(2).fit(N); assert c is not None, "fit should return self."
o = c.clean(N); m = N.mean(0); u, s, v = np.linalg.svd(N - m, full_matrices=False); w = m + (N - m) @ v[:2].T @ v[:2]
assert o is not None and np.allclose(o, w), "With k = 2, clean should return the average plus what lies along the two main directions."
new = np.full((1, 10), 3.); assert np.allclose(c.clean(new), m + (new - m) @ v[:2].T @ v[:2]), "New pictures should be cleaned with the average and the directions from fit."`],
      ["Estimates the noise", R`import numpy as np
r = run(main=False); g = np.random.default_rng(1)
X = g.normal(size=(100, 6)); s = np.linalg.svd(X - X.mean(0), compute_uv=False); w = np.median(s) / 10
got = r.call("noise_level", X).value; assert got is not None and abs(got - w) < 1e-9, f"For 100 rows and 6 columns I got {got}. The median of the six singular values, divided by the root of 100, is {w:.4f}."`],
      ["Chooses the number of directions", R`import numpy as np
r = run(main=False); g = np.random.default_rng(2)
for k in (1, 4):
    X = g.normal(size=(500, k)) @ g.normal(size=(k, 30)) * 3 + g.normal(0, 1, (500, 30)); got = r.call("choose", X).value
    assert got == k, f"I made pictures with {k} real direction{'s' if k > 1 else ''} and noise. choose gave {got}."
assert r.call("choose", g.normal(size=(300, 20))).value >= 1, "For pure noise it should still give at least 1."`],
      ["Really cleans", R`import numpy as np
from sklearn.datasets import load_digits
r = run(main=False); X = load_digits().data; N = X + np.random.default_rng(3).normal(0, 4, X.shape)
f = r.vars["Cleaner"](r.call("choose", N).value).fit(N).clean(N); i = r.call("improvement", X, N, f).value
w = 1 - ((f - X) ** 2).mean() / ((N - X) ** 2).mean(); assert i is not None and abs(i - w) < 1e-9, f"improvement gave {i}. It should be {w:.3f}."
assert i > .45, f"Only {i:.0%} of the noise in the digits is gone. It should be more than 45%."`]
    ]
  }
});
project({
  level: 6, id: "lab-diary", title: "A diary for experiments", short: "What did I try last Tuesday?", badge: "Lab keeper", needs: ["fair-tests"],
  text: ["After thirty trainings nobody remembers which settings gave the 91.3%. Professional teams use tools such as Weights & Biases or MLflow for that. The heart of such a tool is small, and building it yourself shows what you should write down: the settings, the seed, and every result."],
  steps: ["`Diary(path)` opens a file with one experiment on each line, as JSON. When the file does not exist yet, it is made with the first experiment.", "`add(settings, seed, score)` writes one line at the end, with the keys `settings`, `seed` and `score`. The same settings and seed may be there only once, so a second time raises a `ValueError`. The order of the settings does not matter: `{\"a\": 1, \"b\": 2}` and `{\"b\": 2, \"a\": 1}` are the same.", "`summary()` returns a list of tuples `(settings, runs, average, spread)`, best average first. The spread is the largest score minus the smallest.", "`run(train, options, seeds)` tries all combinations. `options` is a dictionary from setting to a list of values. For each combination and seed that is not in the diary yet, it calls `train(settings, seed)` and adds the score at once. It returns how many trainings it did. So a run that was stopped simply goes on.", "`effect(name)` says what one setting does: a dictionary from each value of that setting to the average score of all experiments with it. Experiments without that setting do not count."],
  extra: "Keep going: add the time and the version of your code to each line, and make a web page with Flask that draws the results.",
  ex: {
    task: "Write the class. A diary has to survive crashes, so write each line at once, and read an existing file when you open it.",
    starter: R`import json
import random
from itertools import product
from pathlib import Path


class Diary:
    def __init__(self, path):
        pass

    def add(self, settings, seed, score):
        pass

    def summary(self):
        pass

    def run(self, train, options, seeds):
        pass

    def effect(self, name):
        pass


def pretend(settings, seed):
    """A stand-in for a real training."""
    luck = random.Random(f"{sorted(settings.items())} {seed}").gauss(0, 0.4)
    return round(88 + {0.1: 0, 0.01: 2.5, 0.001: 1}[settings["rate"]] + settings["width"] / 128 + luck, 2)


if __name__ == "__main__":
    diary = Diary("diary.jsonl")
    print(diary.run(pretend, {"rate": [0.1, 0.01, 0.001], "width": [64, 256]}, seeds=[0, 1, 2]), "trainings")
    for settings, runs, average, spread in diary.summary():
        print(f"{average:.2f} (spread {spread:.2f}, {runs} runs) {settings}")
    print("effect of the width:", diary.effect("width"))
`,
    solution: R`import json
import random
from itertools import product
from pathlib import Path


def key(settings):
    return json.dumps(settings, sort_keys=True)


class Diary:
    def __init__(self, path):
        self.path = Path(path)
        self.lines = []
        if self.path.exists():
            self.lines = [json.loads(line) for line in self.path.read_text().splitlines() if line.strip()]

    def has(self, settings, seed):
        return any(key(line["settings"]) == key(settings) and line["seed"] == seed for line in self.lines)

    def add(self, settings, seed, score):
        if self.has(settings, seed):
            raise ValueError(f"{settings} with seed {seed} is in the diary already")
        line = {"settings": dict(settings), "seed": seed, "score": score}
        with self.path.open("a") as file:
            file.write(json.dumps(line) + "\n")
        self.lines.append(line)

    def summary(self):
        groups = {}
        for line in self.lines:
            groups.setdefault(key(line["settings"]), []).append(line)
        rows = []
        for lines in groups.values():
            scores = [line["score"] for line in lines]
            rows.append((lines[0]["settings"], len(scores), sum(scores) / len(scores), max(scores) - min(scores)))
        return sorted(rows, key=lambda row: -row[2])

    def run(self, train, options, seeds):
        done = 0
        for values in product(*options.values()):
            settings = dict(zip(options, values))
            for seed in seeds:
                if not self.has(settings, seed):
                    self.add(settings, seed, train(settings, seed))
                    done += 1
        return done

    def effect(self, name):
        scores = {}
        for line in self.lines:
            if name in line["settings"]:
                scores.setdefault(line["settings"][name], []).append(line["score"])
        return {value: sum(found) / len(found) for value, found in scores.items()}


def pretend(settings, seed):
    """A stand-in for a real training."""
    luck = random.Random(f"{sorted(settings.items())} {seed}").gauss(0, 0.4)
    return round(88 + {0.1: 0, 0.01: 2.5, 0.001: 1}[settings["rate"]] + settings["width"] / 128 + luck, 2)


if __name__ == "__main__":
    diary = Diary("diary.jsonl")
    print(diary.run(pretend, {"rate": [0.1, 0.01, 0.001], "width": [64, 256]}, seeds=[0, 1, 2]), "trainings")
    for settings, runs, average, spread in diary.summary():
        print(f"{average:.2f} (spread {spread:.2f}, {runs} runs) {settings}")
    print("effect of the width:", diary.effect("width"))`,
    hint: "`json.dumps(settings, sort_keys=True)` gives the same text for the same settings, whatever their order, so you can use it as a key. `product(*options.values())` makes all combinations, and `dict(zip(options, values))` puts the names back.",
    checks: [
      ["Writes and reads the file", R`import json
r = run(main=False); D = r.vars["Diary"]; d = D("a.jsonl"); d.add({"rate": .1}, 0, 80.5); d.add({"rate": .1}, 1, 81.5)
t = open("a.jsonl").read().splitlines(); assert [json.loads(x) for x in t] == [{"settings": {"rate": .1}, "seed": 0, "score": 80.5}, {"settings": {"rate": .1}, "seed": 1, "score": 81.5}], f"The file holds {t}. It should have one line of JSON for each experiment."
got = D("a.jsonl").summary(); assert got == [({"rate": .1}, 2, 81, 1)], f"A new Diary on the same file gives the summary {got}. It should know the two experiments from before."`],
      ["Refuses doubles", R`D = run(main=False).vars["Diary"]; d = D("b.jsonl"); d.add({"a": 1, "b": 2}, 0, 5); d.add({"a": 1, "b": 2}, 1, 5); d.add({"a": 1, "b": 3}, 0, 5)
for who in (d, D("b.jsonl")):
    try: who.add({"b": 2, "a": 1}, 0, 9)
    except ValueError: continue
    raise AssertionError("The same settings and seed a second time should raise a ValueError, also in another order, and also after opening the file again.")
assert len(open("b.jsonl").read().splitlines()) == 3, "A refused experiment should not be written."`],
      ["Sums up, best first", R`d = run(main=False).vars["Diary"]("c.jsonl")
for s, e, x in (({"m": "a"}, 0, 1.), ({"m": "b"}, 0, 5.), ({"m": "a"}, 1, 4.), ({"m": "b"}, 1, 3.), ({"k": 1}, 0, 2.)): d.add(s, e, x)
got = [tuple(g) for g in d.summary()]; w = [({"m": "b"}, 2, 4, 2), ({"m": "a"}, 2, 2.5, 3), ({"k": 1}, 1, 2, 0)]; assert got == w, f"I got {got}. It should be {w}."
got = d.effect("m"); assert got == {"a": 2.5, "b": 4}, f"The effect of m is {got}. It should be 2.5 for a and 4 for b, and the experiment without m should not count."`],
      ["Runs all combinations, and goes on", R`D = run(main=False).vars["Diary"]; seen = []
def t(s, seed):
    if len(seen) == 5 and not bang[0]: bang[0] = 1; raise RuntimeError("power cut")
    seen.append((s["a"], s["b"], seed)); return s["a"] + s["b"] + seed
bang = [0]; o = {"a": [1, 2], "b": [10, 20]}
try: D("d.jsonl").run(t, o, [0, 1])
except RuntimeError: pass
assert len(seen) == 5 and len(open("d.jsonl").read().splitlines()) == 5, "I stopped the run after five trainings. All five should be in the file. Write each one at once."
n = D("d.jsonl").run(t, o, [0, 1]); assert n == 3, f"After the break, 3 of the 8 trainings were left. run returned {n}."
assert sorted(seen) == [(a, b, s) for a in (1, 2) for b in (10, 20) for s in (0, 1)], "Each combination should be trained exactly once."
assert D("d.jsonl").run(t, o, [0, 1]) == 0, "When all is done, run should do nothing, and return 0."`]
    ]
  }
});
project({
  level: 6, id: "music-style", title: "What music is this?", short: "Sound becomes a picture, in Colab", badge: "Good ears", needs: ["convolutions"],
  text: ["A song is a long row of numbers. Turn it into a picture of tones over time, and everything you know about pictures works for music too. This is how apps recognise songs, birds and engines that are about to break."],
  steps: ["Turn sound into a spectrogram: which tones are there at each moment, and how strong?", "Build a convolutional network that listens.", "Train it to hear the difference between techno, rock, a waltz and a lullaby.", "Play it something that is half a waltz and half techno, and see what it says."],
  extra: "Keep going: use your own recordings. The end of the notebook says what to watch out for.",
  make: "Teach it to listen",
  ex: {
    colab: "music-style-1", unit: "of brand new pieces right",
    task: "The notebook plays small pieces of music, made by a program, so you can listen while you work. There are three tasks with checks, and your network must name at least 90% of new pieces correctly. It takes about 45 minutes.",
    hint: "For the picture: `torch.stft`, then `.abs()`, then the logarithm, then its own average and spread. For the network, take the blocks from the lesson about networks that see, with 1 channel in and 4 scores out."
  }
});
project({
  level: 6, id: "own-doubt", title: "A model that knows its own doubt", short: "I do not know is an answer too, in Colab", badge: "Wise machine", needs: ["doubt"],
  text: ["A model for a hospital or a bank should not guess. It should answer when it is sure, and pass the rest to a person. For that, its percentages must be true. In this project you measure how honest they are, repair them, and ask five networks for their opinion."],
  steps: ["Measure how far the promises of a network are from the truth.", "Turn down its confidence with a temperature.", "Let five networks vote.", "Find the border below which the model had better say nothing.", "Show it something it has never seen, and be surprised."],
  extra: "Keep going: the last part of the notebook shows a weakness that people still work on. Can you find a better way to spot what does not belong?",
  make: "Teach it to doubt",
  ex: {
    colab: "own-doubt-1", unit: "of its answers right",
    task: "The notebook has four tasks with checks. In the end your model answers at least 60% of the questions, and at least 93% of those answers are right. It takes about 45 minutes.",
    hint: "The first two tasks are the PyTorch version of the exercise `Honest percentages`. Make every choice with the validation pictures, and look at the test pictures only at the end."
  }
});
