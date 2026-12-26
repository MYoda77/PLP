// The other projects of the Advanced level.
project({
  level: 4, id: "moods", title: "Mood of the reviews", short: "Teach a model to feel the tone", badge: "Mind reader", needs: ["classifiers", "clusters"],
  text: ["A shop gets more reviews than anyone can read. Which ones are angry? You could make a list of bad words, but a model can find those words by itself, as long as it has examples with the right answer. This is called sentiment analysis."],
  steps: ["`train(texts, moods)` returns a trained pipeline of a `TfidfVectorizer` and a `LogisticRegression`. A mood is 1 for happy and 0 for unhappy. Let the vectorizer count pairs of words as well, with `ngram_range=(1, 2)`, so that `not good` is something of its own.", "`mood(model, text)` returns `happy` when the chance of happy is at least 0.6, `unhappy` when it is at most 0.4, and `not sure` in between.", "`strongest(model, n)` returns two lists: the `n` words or pairs that speak most for unhappy, and the `n` that speak most for happy, the strongest first in each."],
  extra: "Keep going: try `Great, broken again.` Why does the model fall for it? Twenty-four examples are very few. Real models learn from thousands, and still struggle with irony.",
  ex: {
    files: { "reviews.csv": "mood,text\n1,I love this lamp\n1,Great quality and fast delivery\n1,Works great every day\n1,Very happy with it\n1,My kids love it\n1,\"Beautiful colour, great price\"\n1,Good value and good service\n1,Really good and easy to use\n1,Excellent and I would buy it again\n1,Love the design\n1,Happy to recommend this shop\n1,Easy to clean and very good\n0,It broke after two days\n0,Terrible quality\n0,Not good at all\n0,Arrived broken and late\n0,I want my money back\n0,Not happy with the service\n0,Bad smell and terrible sound\n0,Waste of money\n0,Late delivery and bad service\n0,The worst lamp I ever had\n0,Not good and not cheap\n0,Broken again so never again\n" },
    task: "Write the three functions. The words are in `vectorizer.get_feature_names_out()`, and how much each one counts is in `classifier.coef_[0]`.",
    starter: R`import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline


def train(texts, moods):
    pass


def mood(model, text):
    pass


def strongest(model, n):
    pass


if __name__ == "__main__":
    reviews = pd.read_csv("reviews.csv")
    model = train(reviews["text"], reviews["mood"])
    for text in ["What a great lamp, love it", "Broken, bad, terrible", "It came in a box"]:
        print(text, "->", mood(model, text))
    print(strongest(model, 5))
`,
    solution: R`import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline


def train(texts, moods):
    model = make_pipeline(TfidfVectorizer(ngram_range=(1, 2)), LogisticRegression(C=10))
    return model.fit(texts, moods)


def mood(model, text):
    chance = model.predict_proba([text])[0, 1]
    if chance >= 0.6:
        return "happy"
    return "unhappy" if chance <= 0.4 else "not sure"


def strongest(model, n):
    vectorizer, classifier = (step for _, step in model.steps)
    pairs = sorted(zip(classifier.coef_[0], vectorizer.get_feature_names_out()))
    words = [word for _, word in pairs]
    return words[:n], words[::-1][:n]


if __name__ == "__main__":
    reviews = pd.read_csv("reviews.csv")
    model = train(reviews["text"], reviews["mood"])
    for text in ["What a great lamp, love it", "Broken, bad, terrible", "It came in a box"]:
        print(text, "->", mood(model, text))
    print(strongest(model, 5))`,
    hint: "`model.predict_proba([text])[0, 1]` is the chance of happy. Mind the list around the text. For the strongest words, `sorted(zip(weights, words))` puts the most unhappy ones first and the happiest last. `model.steps` is a list of pairs of a name and a step.",
    checks: [
      ["Trains a pipeline", R`import pandas as pd
d = pd.read_csv(folder + "/reviews.csv"); m = run(main=False).call("train", d["text"], d["mood"]).value
assert m is not None and [type(s).__name__ for _, s in m.steps] == ["TfidfVectorizer", "LogisticRegression"], "It should return a pipeline with both steps."
assert m.score(d["text"], d["mood"]) > .95, f"It gets only {m.score(d['text'], d['mood']):.0%} of its own examples right."
assert "not good" in m.steps[0][1].get_feature_names_out(), "The pair not good is not among the words. Set ngram_range=(1, 2)."`],
      ["Feels the mood of new texts", R`import pandas as pd
d = pd.read_csv(folder + "/reviews.csv"); r = run(main=False); m = r.call("train", d["text"], d["mood"]).value
for t, w in (("What a great lamp, love it", "happy"), ("Broken, bad, terrible", "unhappy"), ("not good", "unhappy")):
    got = r.call("mood", m, t).value
    assert got == w, f"For {t!r} I got {got!r}."`],
      ["Says when it is not sure", R`import numpy as np
class M:
    def __init__(s, p): s.p = p
    def predict_proba(s, t): assert not isinstance(t, str), "Give predict_proba a list with the text in it."; return np.array([[1 - s.p, s.p]])
r = run(main=False)
for p, w in ((.6, "happy"), (.59, "not sure"), (.41, "not sure"), (.4, "unhappy"), (.99, "happy"), (0, "unhappy")):
    got = r.call("mood", M(p), "x").value
    assert got == w, f"With a chance of {p} for happy, I got {got!r}."`],
      ["Finds the strongest words", R`r = run(main=False); m = r.call("train", ["bad day", "bad thing", "bad", "nice day", "nice thing", "nice"], [0, 0, 0, 1, 1, 1]).value
bad, good = r.call("strongest", m, 1).value
assert (list(bad), list(good)) == (["bad"], ["nice"]), f"For texts with only bad and nice, I got {bad} and {good}."`]
    ]
  }
});
project({
  level: 4, id: "trading", title: "Trading bot, on paper", short: "Test a strategy before you believe in it", badge: "Paper trader", needs: ["dataframes", "chance"],
  text: ["A trading bot follows rules: buy here, sell there. Before anyone risks a cent, the rules are tried on old prices, which is called a backtest. This one uses made-up prices and no real money, and that is on purpose. Most simple bots lose against just buying and waiting, and a backtest is the place to find that out.", "The classic mistake is looking into the future. At the end of today you know today's price, so your decision only earns from tomorrow on. Forget that, and every strategy looks brilliant."],
  steps: ["`signals(prices, short, long)` returns a Series with 1 where the average of the last `short` prices is above that of the last `long` prices, and 0 elsewhere, also while there are not enough prices yet.", "`backtest(prices, signal, fee)` returns the value of 1 euro after every day, as a Series. On a day with a position, it grows by that day's change. The position of today is the signal of yesterday. Each time the position changes, you pay the fee, as a part of the total: `value * (1 - fee)`. On the first day the position is 0.", "`worst_drop(value)` returns the deepest fall from an earlier top, as a part. From 2 down to 1.5 is 0.25."],
  extra: "Keep going: search for the best `short` and `long` on the first half of the prices, and then try them on the second half. What is left of the profit? This is a lesson in statistics, and no advice about money.",
  ex: {
    task: "Write the three functions. pandas has all you need: `rolling`, `shift`, `pct_change`, `cumprod` and `cummax`.",
    starter: R`import matplotlib.pyplot as plt
import numpy as np
import pandas as pd


def signals(prices, short, long):
    pass


def backtest(prices, signal, fee=0.001):
    pass


def worst_drop(value):
    pass


if __name__ == "__main__":
    rng = np.random.default_rng(8)
    prices = pd.Series(100 * np.exp(np.cumsum(rng.normal(0.0004, 0.015, 750))))
    bot = backtest(prices, signals(prices, 20, 60))
    wait = prices / prices.iloc[0]
    print(f"Bot:          {bot.iloc[-1]:.2f}, worst drop {worst_drop(bot):.0%}")
    print(f"Buy and wait: {wait.iloc[-1]:.2f}, worst drop {worst_drop(wait):.0%}")
    fig, ax = plt.subplots(figsize=(8, 3.5))
    ax.plot(bot, label="bot")
    ax.plot(wait, label="buy and wait")
    ax.set_title("What became of 1 euro")
    ax.legend()
    plt.show()
`,
    solution: R`import matplotlib.pyplot as plt
import numpy as np
import pandas as pd


def signals(prices, short, long):
    return (prices.rolling(short).mean() > prices.rolling(long).mean()).astype(int)


def backtest(prices, signal, fee=0.001):
    position = signal.shift(1, fill_value=0)
    growth = 1 + prices.pct_change().fillna(0) * position
    changed = position.diff().fillna(0) != 0
    return (growth * np.where(changed, 1 - fee, 1)).cumprod()


def worst_drop(value):
    return (1 - value / value.cummax()).max()


if __name__ == "__main__":
    rng = np.random.default_rng(8)
    prices = pd.Series(100 * np.exp(np.cumsum(rng.normal(0.0004, 0.015, 750))))
    bot = backtest(prices, signals(prices, 20, 60))
    wait = prices / prices.iloc[0]
    print(f"Bot:          {bot.iloc[-1]:.2f}, worst drop {worst_drop(bot):.0%}")
    print(f"Buy and wait: {wait.iloc[-1]:.2f}, worst drop {worst_drop(wait):.0%}")
    fig, ax = plt.subplots(figsize=(8, 3.5))
    ax.plot(bot, label="bot")
    ax.plot(wait, label="buy and wait")
    ax.set_title("What became of 1 euro")
    ax.legend()
    plt.show()`,
    hint: "`prices.rolling(20).mean()` is the moving average, with gaps at the start. Comparing with a gap gives false, which is right here. `signal.shift(1, fill_value=0)` is yesterday's signal. Multiply all daily growth factors with `cumprod()`. `value.cummax()` is the highest value so far.",
    checks: [
      ["Gives the right signals", R`import pandas as pd
got = run(main=False).call("signals", pd.Series([1., 1, 1, 4, 5, 1, 1]), 1, 3).value
assert got is not None and got.astype(int).tolist() == [0, 0, 0, 1, 1, 0, 0], f"I got {None if got is None else got.tolist()}."`],
      ["Does not look into the future", R`import pandas as pd
got = run(main=False).call("backtest", pd.Series([10., 20, 40, 40]), pd.Series([0, 1, 0, 0]), 0).value
assert got.round(6).tolist() == [1, 1, 2, 2], f"The signal comes at the end of day 2, so only the rise on day 3 counts: 1, 1, 2, 2. I got {got.round(3).tolist()}."
got = run(main=False).call("backtest", pd.Series([10., 20, 10, 5]), pd.Series([1, 1, 1, 1]), 0).value
assert got.round(6).tolist() == [1, 2, 1, .5], f"Always in, from 10 to 20 to 10 to 5. I got {got.round(3).tolist()}."`],
      ["Pays the fee", R`import pandas as pd
got = run(main=False).call("backtest", pd.Series([10., 10, 10, 10]), pd.Series([1, 1, 0, 0]), .1).value
assert got.round(6).tolist() == [1, .9, .9, .81], f"Prices stay equal, the fee is 10%: buying on day 2 and selling on day 4 gives 1, 0.9, 0.9, 0.81. I got {got.round(3).tolist()}."`],
      ["Measures the worst drop", R`import pandas as pd
r = run(main=False)
for v, w in (([1, 2, 1.5, 3, 2.7], .25), ([1, 2, 3], 0), ([4, 1, 5, 4], .75)):
    got = r.call("worst_drop", pd.Series(v, dtype=float)).value
    assert abs(got - w) < 1e-9, f"For {v} I got {got}. It should be {w}."`]
    ]
  }
});
project({
  level: 4, id: "blockchain", title: "Blockchain", short: "A list that nobody can secretly change", badge: "Chain smith", needs: ["binary", "profiling"],
  text: ["Forget the coins for a moment. A blockchain is a list in which every item holds a fingerprint of the one before. Change something at the start, and all fingerprints after it are wrong. To make rewriting expensive, a block only counts when its fingerprint begins with some zeros, and the only way to get there is trying."],
  steps: ["`digest(block)` returns the SHA-256 of the block as hexadecimal text. Leave the key `hash` out, and turn the rest into text with `json.dumps(..., sort_keys=True)`.", "`mine(index, data, previous, zeros)` returns a block: a dictionary with `index`, `data`, `previous`, `nonce` and `hash`. Try `nonce` from 0 upwards, until the hash begins with enough zeros.", "`add(chain, data, zeros)` mines a block and appends it. The first block has index 0 and `\"0\"` as `previous`.", "`problem(chain, zeros)` returns the index of the first block that is wrong, or `None`. A block is wrong when its hash does not fit its content, does not begin with the zeros, its index is not its place, or `previous` is not the hash of the block before."],
  extra: "Keep going: measure how long it takes with 2, 3 and 4 zeros. Each one makes it about 16 times slower. And who decides which chain is the true one when two people both add a block?",
  ex: {
    task: "Write the four functions. The program at the end adds three payments, and then somebody cheats.",
    starter: R`import hashlib
import json


def digest(block):
    pass


def mine(index, data, previous, zeros=2):
    pass


def add(chain, data, zeros=2):
    pass


def problem(chain, zeros=2):
    pass


if __name__ == "__main__":
    chain = []
    for payment in ["Ann pays Bob 5", "Bob pays Cas 3", "Cas pays Ann 1"]:
        add(chain, payment)
    for block in chain:
        print(block)
    print("Problem:", problem(chain))
    chain[1]["data"] = "Bob pays Cas 300"
    print("Problem:", problem(chain))
`,
    solution: R`import hashlib
import json
from itertools import count


def digest(block):
    content = {key: value for key, value in block.items() if key != "hash"}
    return hashlib.sha256(json.dumps(content, sort_keys=True).encode()).hexdigest()


def mine(index, data, previous, zeros=2):
    for nonce in count():
        block = {"index": index, "data": data, "previous": previous, "nonce": nonce}
        block["hash"] = digest(block)
        if block["hash"].startswith("0" * zeros):
            return block


def add(chain, data, zeros=2):
    previous = chain[-1]["hash"] if chain else "0"
    chain.append(mine(len(chain), data, previous, zeros))


def problem(chain, zeros=2):
    previous = "0"
    for place, block in enumerate(chain):
        good = (
            block["index"] == place
            and block["previous"] == previous
            and block["hash"] == digest(block)
            and block["hash"].startswith("0" * zeros)
        )
        if not good:
            return place
        previous = block["hash"]
    return None


if __name__ == "__main__":
    chain = []
    for payment in ["Ann pays Bob 5", "Bob pays Cas 3", "Cas pays Ann 1"]:
        add(chain, payment)
    for block in chain:
        print(block)
    print("Problem:", problem(chain))
    chain[1]["data"] = "Bob pays Cas 300"
    print("Problem:", problem(chain))`,
    hint: "`hashlib.sha256(text.encode()).hexdigest()` gives the fingerprint. In `mine`, make the block without a hash, work out its digest, and then add it. In `problem`, remember the hash of the block before, starting with `\"0\"`.",
    checks: [
      ["Makes the right fingerprint", R`import hashlib, json
b = {"nonce": 4, "index": 0, "data": "x", "previous": "0"}
want = hashlib.sha256(json.dumps(b, sort_keys=True).encode()).hexdigest(); r = run(main=False)
assert r.call("digest", dict(b)).value == want, "The fingerprint is not the SHA-256 of json.dumps(block, sort_keys=True)."
assert r.call("digest", b | {"hash": "abc"}).value == want, "The key hash should be left out."`],
      ["Mines a block", R`r = run(main=False); b = r.call("mine", 3, "hi", "00ab", 2).value
assert b and sorted(b) == ["data", "hash", "index", "nonce", "previous"], f"I got {b}."
assert b["hash"].startswith("00") and b["hash"] == r.call("digest", b).value, f"The hash is {b['hash']!r}."
assert all(not r.call("digest", b | {"nonce": n}).value.startswith("00") for n in range(b["nonce"])), "A smaller nonce works too. Count up from 0."`],
      ["Builds a chain", R`r = run(main=False); c = []
for d in "abc": r.call("add", c, d, 1)
assert [b["index"] for b in c] == [0, 1, 2] and c[0]["previous"] == "0", f"I got {c}."
assert c[2]["previous"] == c[1]["hash"], "previous should be the hash of the block before."
assert r.call("problem", c, 1).value is None, "This chain is fine."
assert r.call("problem", [], 1).value is None, "An empty chain is fine as well."`],
      ["Catches the cheater", R`import copy
r = run(main=False); c = []
for d in "abcd": r.call("add", c, d, 1)
x = copy.deepcopy(c); x[1]["data"] = "z"
assert r.call("problem", x, 1).value == 1, "Somebody changed the data of block 1."
x[1] = r.call("mine", 1, "z", x[0]["hash"], 1).value
assert r.call("problem", x, 1).value == 2, "Block 1 was mined again. Now block 2 points to a hash that is gone."
assert r.call("problem", c[1:], 1).value == 0, "The first block was removed, so the index and previous of the new first one are wrong."
assert r.call("problem", c, 30).value == 0, "With 30 zeros asked for, block 0 is not good enough."`]
    ]
  }
});
project({
  level: 4, id: "four", title: "Connect four online", short: "A game server for two players", badge: "Game host", needs: ["rest", "flask-pro"],
  text: ["In an online game, the server is the referee. It keeps the board, says whose turn it is, and trusts nobody: a player could send anything. Here you build the server for connect four. Two players each get a secret token when they join, and drop discs into seven columns. Four in a row wins."],
  steps: ["`winner(board)` gets a list of 6 rows of 7, with 0 for empty and 1 or 2 for the players, and the top row first. It returns 1 or 2 for four in a row, across, down or diagonal, and otherwise 0.", "`POST /join` returns `{\"player\": 1, \"token\": ...}` for the first and 2 for the second, with status 201. A third one gets 409.", "`POST /move` with JSON `{\"token\": ..., \"column\": 0}` drops a disc to the lowest free place in the column, 0 to 6, and returns the same as `GET /state`. An unknown token gets 403. Not your turn, a second player still missing, or the game over: 409. A column that is full or does not exist: 400.", "`GET /state` returns `{\"board\": ..., \"turn\": 1, \"winner\": 0}`. Player 1 begins. Never show the tokens."],
  extra: "Keep going: a page that asks for `/state` every second makes this playable on two phones. For faster games, look up WebSockets, where the server can speak first.",
  ex: {
    task: "Write `winner` and the three views in `create_app()`. Each error answers with JSON, `{\"error\": ...}`, in words of your own.",
    starter: R`import secrets

from flask import Flask, request


def winner(board):
    return 0


def create_app():
    app = Flask(__name__)
    board = [[0] * 7 for _ in range(6)]
    tokens = []
    game = {"turn": 1}

    @app.get("/state")
    def state():
        return {"board": board, "turn": game["turn"], "winner": winner(board)}

    return app


app = create_app()

if __name__ == "__main__":
    visitor = app.test_client()
    one = visitor.post("/join").json
    two = visitor.post("/join").json
    for player, column in [(one, 3), (two, 4), (one, 3), (two, 4), (one, 3), (two, 4), (one, 3)]:
        answer = visitor.post("/move", json={"token": player["token"], "column": column})
    for row in answer.json["board"]:
        print(*(".XO"[disc] for disc in row))
    print("Winner:", answer.json["winner"])
`,
    solution: R`import secrets

from flask import Flask, request


def winner(board):
    for row in range(6):
        for column in range(7):
            for down, right in [(0, 1), (1, 0), (1, 1), (1, -1)]:
                line = [(row + down * i, column + right * i) for i in range(4)]
                if all(r < 6 and 0 <= c < 7 for r, c in line):
                    discs = {board[r][c] for r, c in line}
                    if len(discs) == 1 and discs != {0}:
                        return discs.pop()
    return 0


def create_app():
    app = Flask(__name__)
    board = [[0] * 7 for _ in range(6)]
    tokens = []
    game = {"turn": 1}

    @app.get("/state")
    def state():
        return {"board": board, "turn": game["turn"], "winner": winner(board)}

    @app.post("/join")
    def join():
        if len(tokens) == 2:
            return {"error": "the game is full"}, 409
        tokens.append(secrets.token_hex(16))
        return {"player": len(tokens), "token": tokens[-1]}, 201

    @app.post("/move")
    def move():
        data = request.get_json()
        if data.get("token") not in tokens:
            return {"error": "who are you?"}, 403
        player, column = tokens.index(data["token"]) + 1, data.get("column")
        if len(tokens) < 2 or player != game["turn"] or winner(board):
            return {"error": "you cannot move now"}, 409
        if type(column) is not int or not 0 <= column < 7 or board[0][column]:
            return {"error": "you cannot drop a disc there"}, 400
        row = max(r for r in range(6) if not board[r][column])
        board[row][column] = player
        game["turn"] = 3 - player
        return state()

    return app


app = create_app()

if __name__ == "__main__":
    visitor = app.test_client()
    one = visitor.post("/join").json
    two = visitor.post("/join").json
    for player, column in [(one, 3), (two, 4), (one, 3), (two, 4), (one, 3), (two, 4), (one, 3)]:
        answer = visitor.post("/move", json={"token": player["token"], "column": column})
    for row in answer.json["board"]:
        print(*(".XO"[disc] for disc in row))
    print("Winner:", answer.json["winner"])`,
    hint: "For `winner`, start from each cell and look in four directions: right, down, and both diagonals down. Skip lines that leave the board. A player's number is `tokens.index(token) + 1`, and the other one is `3 - player`.",
    checks: [
      ["Sees four in a row", R`r = run(main=False)
def board(*cells, p=1):
    b = [[0] * 7 for _ in range(6)]
    for y, x in cells: b[y][x] = p
    return b
for name, cells in (("across at the right edge", [(5, 3), (5, 4), (5, 5), (5, 6)]), ("down", [(2, 0), (3, 0), (4, 0), (5, 0)]), ("diagonal down", [(2, 3), (3, 4), (4, 5), (5, 6)]), ("diagonal up", [(5, 0), (4, 1), (3, 2), (2, 3)])):
    got = r.call("winner", board(*cells, p=2)).value
    assert got == 2, f"Player 2 has four {name}, but I got {got}."
for cells in ([(5, 0), (5, 1), (5, 2)], [(5, 5), (5, 6), (4, 0), (4, 1)], [(5, 0), (5, 1), (5, 2), (5, 4)]):
    got = r.call("winner", board(*cells)).value
    assert not got, f"With discs at {cells} (row, column) nobody has won, but I got {got}."`],
      ["Two players can join", R`v = run(main=False).call("create_app").value.test_client()
a, b, c = (v.post("/join") for _ in "abc")
assert (a.status_code, b.status_code, c.status_code) == (201, 201, 409), f"Three times /join answered {a.status_code}, {b.status_code} and {c.status_code}."
assert (a.json["player"], b.json["player"]) == (1, 2) and a.json["token"] != b.json["token"], "They should be players 1 and 2, each with their own token."
s = v.get("/state").get_data(as_text=True)
assert a.json["token"] not in s, "The state shows a token."`],
      ["The referee is strict", R`v = run(main=False).call("create_app").value.test_client()
a = v.post("/join").json["token"]; go = lambda t, c: v.post("/move", json={"token": t, "column": c}).status_code
def want(got, code, what): assert got == code, f"{what}: it answered {got}, and should answer {code}."
want(go(a, 0), 409, "The second player is still missing")
b = v.post("/join").json["token"]
want(go("fake", 0), 403, "An unknown token"); want(go(b, 0), 409, "Player 2 wants to begin")
want(go(a, 7), 400, "Column 7"); want(go(a, -1), 400, "Column -1"); want(go(a, 0), 200, "A good move"); want(go(a, 1), 409, "Twice in a row")
for t in (b, a, b, a, b): want(go(t, 0), 200, "Filling column 0")
want(go(a, 0), 400, "A full column"); want(go(a, 1), 200, "After a refused move, it is still your turn")`],
      ["Plays a whole game", R`v = run(main=False).call("create_app").value.test_client()
t = [v.post("/join").json["token"] for _ in "ab"]
for i, c in enumerate([3, 4, 3, 4, 3, 4, 3]): s = v.post("/move", json={"token": t[i % 2], "column": c})
assert s.json["winner"] == 1 and s.json["board"][5][3] == 1 and s.json["board"][5][4] == 2, f"After four discs in column 3, /move answered {s.json}."
assert v.post("/move", json={"token": t[1], "column": 0}).status_code == 409, "The game is over, but player 2 can still move."
assert v.get("/state").json["winner"] == 1, "GET /state should show the winner as well."`]
    ]
  }
});
project({
  level: 4, id: "thermostat", title: "Smart thermostat", short: "Sensors, noise and a calm switch", badge: "Climate keeper", needs: ["asyncio"],
  text: ["Smart homes are full of small programs that measure, think and switch. The hard part is that the world is messy: one sensor is broken, another one wobbles, and a heater that goes on and off every second does not live long. Here the house is simulated, so nothing can freeze."],
  steps: ["`reading(values)` gets what the sensors say. Leave out `None` and everything below -30 or above 50. Return the median of the rest, or `None` when nothing is left. The median does not care about one wild sensor.", "`Thermostat(target, margin=0.5)` has a method `decide(temperature)` that returns whether the heater is on. It turns on below `target - margin`, off above `target + margin`, and in between it stays as it was. It starts off. Without a temperature, `None`, it goes off, to be safe.", "The coroutine `control(thermostat, sensors, heater, rounds, pause=60)` repeats this `rounds` times: ask all sensors at the same time, decide, and call `heater(on)`, but only when that changed since the last call, and in the first round. Wait `pause` seconds after each round. A sensor is a coroutine function without arguments. One that raises an `OSError`, or takes longer than 2 seconds, counts as `None`."],
  extra: "Keep going: a real device would publish its readings over MQTT, a protocol for small machines. On a Raspberry Pi, only the functions for the sensors and the heater would change. That is why they are passed in.",
  ex: {
    task: "Write the function, the class and the coroutine. The simulated house below lets you see it at work.",
    starter: R`import asyncio
import random
from statistics import median


def reading(values):
    pass


class Thermostat:
    def __init__(self, target, margin=0.5):
        pass

    def decide(self, temperature):
        pass


async def control(thermostat, sensors, heater, rounds, pause=60):
    pass


if __name__ == "__main__":
    house = {"temperature": 17.0, "on": False}

    async def good():
        await asyncio.sleep(0.1)
        house["temperature"] += 0.15 if house["on"] else -0.1
        return house["temperature"] + random.uniform(-0.2, 0.2)

    async def wild():
        return random.choice([999, -273, None])

    async def broken():
        raise OSError("no connection")

    def heater(on):
        house["on"] = on
        print(f"{house['temperature']:.1f} degrees, heater", "on" if on else "off")

    asyncio.run(control(Thermostat(20), [good, wild, broken], heater, 120))
`,
    solution: R`import asyncio
import random
from statistics import median


def reading(values):
    good = [value for value in values if value is not None and -30 <= value <= 50]
    return median(good) if good else None


class Thermostat:
    def __init__(self, target, margin=0.5):
        self.target = target
        self.margin = margin
        self.on = False

    def decide(self, temperature):
        if temperature is None or temperature > self.target + self.margin:
            self.on = False
        elif temperature < self.target - self.margin:
            self.on = True
        return self.on


async def ask(sensor):
    try:
        return await asyncio.wait_for(sensor(), 2)
    except (OSError, TimeoutError):
        return None


async def control(thermostat, sensors, heater, rounds, pause=60):
    last = None
    for _ in range(rounds):
        values = await asyncio.gather(*(ask(sensor) for sensor in sensors))
        on = thermostat.decide(reading(values))
        if on != last:
            heater(on)
            last = on
        await asyncio.sleep(pause)


if __name__ == "__main__":
    house = {"temperature": 17.0, "on": False}

    async def good():
        await asyncio.sleep(0.1)
        house["temperature"] += 0.15 if house["on"] else -0.1
        return house["temperature"] + random.uniform(-0.2, 0.2)

    async def wild():
        return random.choice([999, -273, None])

    async def broken():
        raise OSError("no connection")

    def heater(on):
        house["on"] = on
        print(f"{house['temperature']:.1f} degrees, heater", "on" if on else "off")

    asyncio.run(control(Thermostat(20), [good, wild, broken], heater, 120))`,
    hint: "Put one sensor in a small coroutine of its own, with `await asyncio.wait_for(sensor(), 2)` in a `try`. Then `gather` them. For the heater, remember the last thing you told it, starting with `None`.",
    checks: [
      ["Trusts the middle", R`r = run(main=False)
for v, w in (([20, 21, 999], 20.5), ([20, 21, 35], 21), ([None, 19], 19), ([None, -273], None), ([], None), ([-30, 50], 10), ([0], 0)):
    got = r.call("reading", v).value
    assert got == w, f"For {v} I got {got}. It should be {w}."`],
      ["Switches calmly", R`t = run(main=False).vars["Thermostat"](20, 1)
got = [t.decide(x) for x in (20, 18.9, 19.5, 21, 21.1, 20, 19, 18, None, 20)]
assert got == [False, True, True, True, False, False, False, True, False, False], f"For 20, 18.9, 19.5, 21, 21.1, 20, 19, 18, None and 20 I got {got}."`],
      ["Controls the heater", R`import asyncio, time
r = run(main=False); temps = iter([18, 18, 20, 22, 22, 18]); told = []
async def s(): return next(temps)
t = time.perf_counter(); asyncio.run(r.vars["control"](r.vars["Thermostat"](20), [s], told.append, 6, pause=10)); t = time.perf_counter() - t
assert told == [True, False, True], f"For 18, 18, 20, 22, 22, 18 the heater was told {told}. Only tell it when something changes."
assert 49 < t < 62, f"Six rounds with a pause of 10 seconds took {t:.0f} seconds."
told.clear(); temps = iter([25])
asyncio.run(r.vars["control"](r.vars["Thermostat"](20), [s], told.append, 1))
assert told == [False], "In the first round the heater should always be told, so that you know its state."`],
      ["Survives bad sensors", R`import asyncio, time
r = run(main=False); told = []
async def ok(): await asyncio.sleep(1); return 15
async def dead(): raise OSError("gone")
async def slow(): await asyncio.sleep(500); return 40
t = time.perf_counter(); asyncio.run(r.vars["control"](r.vars["Thermostat"](20), [dead, slow, ok, ok], told.append, 1, pause=0)); t = time.perf_counter() - t
assert told == [True], f"Two sensors say 15, one is dead and one is slow. The heater was told {told}."
assert t < 2.5, f"The round took {t:.0f} seconds. Ask all sensors at the same time, for at most 2 seconds."`]
    ]
  }
});
project({
  level: 4, id: "evolution", title: "Evolution in a backpack", short: "Let good answers have children", badge: "Breeder", needs: ["arrays", "profiling"],
  text: ["Which things do you take on a trip, when the bag holds only so much? With 30 things there are a billion choices. A genetic algorithm copies nature: start with random bags, let the best ones have children, change a little by chance, and repeat. It does not promise the best answer, but it finds a good one fast."],
  steps: ["A bag is a list of 0 and 1, one for each thing. `value(bag, things, limit)` returns the total worth of what is in it, or 0 when it is heavier than the limit. A thing is a tuple of name, weight and worth.", "`child(mother, father, rng)` picks a random place to cut, from 1 to `len(mother) - 1`, and returns the mother's part before it and the father's part from there on.", "`mutate(bag, chance, rng)` returns a new bag, in which each 0 or 1 is flipped with that chance.", "`evolve(things, limit, rng, rounds=60, size=60)` returns the best bag it has ever seen. Keep the best few of each round unchanged, so that nothing good gets lost."],
  extra: "Keep going: compare with a simple rule, such as always taking what is worth most per kilo. When does evolution win? The same idea has designed antennas for NASA.",
  ex: {
    task: "Write the four functions. Use only `rng`, a `random.Random`, for chance. With the same seed you then get the same evolution, and you can repeat it.",
    starter: R`import random

THINGS = [
    ("tent", 9, 150), ("water", 15, 200), ("map", 1, 90), ("camera", 4, 60),
    ("apple", 4, 40), ("stove", 6, 80), ("jacket", 5, 75), ("book", 3, 10),
    ("rope", 7, 35), ("torch", 2, 70), ("cheese", 3, 80), ("umbrella", 7, 40),
]


def value(bag, things, limit):
    pass


def child(mother, father, rng):
    pass


def mutate(bag, chance, rng):
    pass


def evolve(things, limit, rng, rounds=60, size=60):
    pass


if __name__ == "__main__":
    best = evolve(THINGS, 30, random.Random(1))
    print([name for (name, _, _), taken in zip(THINGS, best) if taken])
    print("Worth", value(best, THINGS, 30))
`,
    solution: R`import random

THINGS = [
    ("tent", 9, 150), ("water", 15, 200), ("map", 1, 90), ("camera", 4, 60),
    ("apple", 4, 40), ("stove", 6, 80), ("jacket", 5, 75), ("book", 3, 10),
    ("rope", 7, 35), ("torch", 2, 70), ("cheese", 3, 80), ("umbrella", 7, 40),
]


def value(bag, things, limit):
    taken = [thing for thing, inside in zip(things, bag) if inside]
    if sum(weight for _, weight, _ in taken) > limit:
        return 0
    return sum(worth for _, _, worth in taken)


def child(mother, father, rng):
    cut = rng.randint(1, len(mother) - 1)
    return mother[:cut] + father[cut:]


def mutate(bag, chance, rng):
    return [1 - gene if rng.random() < chance else gene for gene in bag]


def evolve(things, limit, rng, rounds=60, size=60):
    def score(bag):
        return value(bag, things, limit)

    bags = [[int(rng.random() < 0.3) for _ in things] for _ in range(size)]
    for _ in range(rounds):
        bags.sort(key=score, reverse=True)
        parents = bags[: size // 4]
        children = [
            mutate(child(*rng.sample(parents, 2), rng), 1 / len(things), rng)
            for _ in range(size - 4)
        ]
        bags = bags[:4] + children
    return max(bags, key=score)


if __name__ == "__main__":
    best = evolve(THINGS, 30, random.Random(1))
    print([name for (name, _, _), taken in zip(THINGS, best) if taken])
    print("Worth", value(best, THINGS, 30))`,
    hint: "In each round: sort the bags by value, take the best quarter as parents, and fill the next round with the best four and with mutated children of two random parents: `rng.sample(parents, 2)`. A chance of `1 / len(things)` flips about one thing in each child. If all bags are too heavy at the start, begin with fewer ones in them.",
    checks: [
      ["Weighs a bag", R`r = run(main=False); t = [("a", 2, 10), ("b", 3, 20), ("c", 4, 30)]
for b, w in (([1, 1, 0], 30), ([1, 1, 1], 0), ([0, 0, 0], 0), ([0, 0, 1], 30)):
    got = r.call("value", b, t, 5).value
    assert got == w, f"For the bag {b} with limit 5 I got {got}. It should be {w}."`],
      ["Makes children", R`import random
r = run(main=False); rng = random.Random(0)
kids = {tuple(r.call("child", [0] * 5, [1] * 5, rng).value) for _ in range(200)}
want = {tuple([0] * c + [1] * (5 - c)) for c in range(1, 5)}
assert kids == want, f"With a mother of only 0 and a father of only 1, these children came out: {sorted(kids)}. They should be {sorted(want)}."`],
      ["Mutates now and then", R`import random
r = run(main=False); rng = random.Random(0); b = [0, 1] * 500
assert r.call("mutate", b, 0, rng).value == b and r.call("mutate", b, 1, rng).value == [1, 0] * 500, "With a chance of 0 nothing changes, and with 1 everything is flipped."
n = sum(x != y for x, y in zip(b, r.call("mutate", b, .1, rng).value))
assert 60 < n < 145, f"With a chance of 0.1, {n} of 1000 were flipped."
assert b == [0, 1] * 500, "The bag that was passed in has changed. Return a new one."`],
      ["Finds a very good bag", R`import random
r = run(main=False); g = random.Random(5); t = [(str(i), g.randint(1, 20), g.randint(5, 100)) for i in range(24)]; limit = 70
best = [0] * (limit + 1)
for _, w, v in t: best = [max(b, best[k - w] + v) if k >= w else b for k, b in enumerate(best)]
got = [r.call("value", r.call("evolve", t, limit, random.Random(s)).value, t, limit).value for s in (1, 2, 3)]
assert max(got) >= .95 * best[-1], f"The best possible is {best[-1]}. Three evolutions reached {got}."`],
      ["Is repeatable", R`import random
r = run(main=False); t = r.vars["THINGS"]; a, b = (r.call("evolve", t, 30, random.Random(9), 5, 20).value for _ in "ab")
assert a == b, "The same seed gave two different results. Use only rng, and never the module random."`]
    ]
  }
});
project({
  level: 4, id: "chat", title: "Chat server", short: "Many people in one room, with asyncio", badge: "Room keeper", needs: ["asyncio"],
  text: ["A chat server does little work but a lot of waiting, for hundreds of people at once. That is what asyncio is made for. Here you write the heart of it: the room. Everyone has a queue with messages that still have to be delivered. One person with a slow phone must never hold up the others."],
  samples: [{ title: "The room on a real network", python: true, text: "This part needs your own computer. Save it next to your room as `server.py`, start it, and connect from two terminals with `nc localhost 8888`.", code: R`import asyncio

from room import Room

room = Room()


async def serve(reader, writer):
    writer.write(b"Your name? ")
    name = (await reader.readline()).decode().strip()
    queue = room.join(name)

    async def deliver():
        while (message := await queue.get()) is not None:
            writer.write((message + "\n").encode())
            await writer.drain()

    task = asyncio.create_task(deliver())
    while line := await reader.readline():
        room.say(name, line.decode().strip())
    room.leave(name)
    await task
    writer.close()


async def main():
    server = await asyncio.start_server(serve, "localhost", 8888)
    async with server:
        await server.serve_forever()


asyncio.run(main())` }],
  steps: ["`Room(size=10)` makes a room. `join(name)` returns a new `asyncio.Queue` with room for `size` messages. Everyone, also the new one, gets `* Ann joined`. A name that is taken raises a `ValueError`.", "`say(name, text)` puts `Ann: hello` in the queue of everyone else. A text that begins with `/to Bob ` is a private message: only Bob gets `Ann (private): hello`. When Bob is not there, only Ann gets `* Bob is not here`.", "`leave(name)` removes somebody. Their queue gets `None` as the last item, and the others get `* Ann left`. Leaving twice does no harm.", "When a queue is full, that person is too slow. Remove them, as if they left. To make room for the `None`, take the oldest message out."],
  extra: "Keep going: let newcomers see the last ten messages. A `deque(maxlen=10)` remembers just enough.",
  ex: {
    task: "Write the class `Room`. None of the methods needs `await`: with `put_nowait`, nobody has to wait for anybody.",
    starter: R`import asyncio


class Room:
    def __init__(self, size=10):
        self.size = size
        self.queues = {}

    def join(self, name):
        pass

    def say(self, name, text):
        pass

    def leave(self, name):
        pass


async def listen(name, queue):
    while (message := await queue.get()) is not None:
        print(f"[{name}'s screen] {message}")


async def main():
    room = Room()
    async with asyncio.TaskGroup() as group:
        for name in ["Ann", "Bob"]:
            group.create_task(listen(name, room.join(name)))
        await asyncio.sleep(1)
        room.say("Ann", "Hello everyone")
        room.say("Bob", "/to Ann Nice to see you")
        await asyncio.sleep(1)
        room.leave("Ann")
        room.leave("Bob")


if __name__ == "__main__":
    asyncio.run(main())
`,
    solution: R`import asyncio


class Room:
    def __init__(self, size=10):
        self.size = size
        self.queues = {}

    def join(self, name):
        if name in self.queues:
            raise ValueError(f"{name} is already here")
        self.queues[name] = queue = asyncio.Queue(self.size)
        self.send(f"* {name} joined", self.queues)
        return queue

    def say(self, name, text):
        if text.startswith("/to "):
            _, other, message = (text + "  ").split(" ", 2)
            if other in self.queues:
                self.send(f"{name} (private): {message.strip()}", [other])
            else:
                self.send(f"* {other} is not here", [name])
        else:
            self.send(f"{name}: {text}", [n for n in self.queues if n != name])

    def leave(self, name):
        queue = self.queues.pop(name, None)
        if queue is None:
            return
        if queue.full():
            queue.get_nowait()
        queue.put_nowait(None)
        self.send(f"* {name} left", self.queues)

    def send(self, message, names):
        slow = []
        for name in list(names):
            if self.queues[name].full():
                slow.append(name)
            else:
                self.queues[name].put_nowait(message)
        for name in slow:
            self.leave(name)


async def listen(name, queue):
    while (message := await queue.get()) is not None:
        print(f"[{name}'s screen] {message}")


async def main():
    room = Room()
    async with asyncio.TaskGroup() as group:
        for name in ["Ann", "Bob"]:
            group.create_task(listen(name, room.join(name)))
        await asyncio.sleep(1)
        room.say("Ann", "Hello everyone")
        room.say("Bob", "/to Ann Nice to see you")
        await asyncio.sleep(1)
        room.leave("Ann")
        room.leave("Bob")


if __name__ == "__main__":
    asyncio.run(main())`,
    hint: "Write one helper that sends a message to a list of names, and use it everywhere. In it, collect the names whose queue is `full()`, and let them leave after the loop. You cannot change a dictionary while you walk through it.",
    checks: [
      ["Joining and leaving", R`r = run(main=False); room = r.vars["Room"]()
def all_of(q):
    out = []
    while not q.empty(): out.append(q.get_nowait())
    return out
a = room.join("Ann"); b = room.join("Bob"); assert a is not None, "join should return the queue."
got = all_of(a), all_of(b)
assert got == (["* Ann joined", "* Bob joined"], ["* Bob joined"]), f"Ann got {got[0]}, and Bob got {got[1]}."
try: room.join("Ann")
except ValueError: pass
else: raise AssertionError("A second Ann should raise a ValueError.")
room.leave("Ann"); room.leave("Ann"); got = all_of(a), all_of(b)
assert got == ([None], ["* Ann left"]), f"After Ann left, Ann got {got[0]} and Bob got {got[1]}."`],
      ["Talking to everyone", R`r = run(main=False); room = r.vars["Room"]()
q = {n: room.join(n) for n in ("Ann", "Bob", "Cas")}
for x in q.values():
    while not x.empty(): x.get_nowait()
room.say("Ann", "hello there")
assert q["Ann"].empty(), "Ann should not get their own message back."
got = [q[n].get_nowait() if not q[n].empty() else None for n in ("Bob", "Cas")]
assert got == ["Ann: hello there"] * 2, f"Bob and Cas got {got}."`],
      ["Private messages", R`r = run(main=False); room = r.vars["Room"]()
q = {n: room.join(n) for n in ("Ann", "Bob", "Cas")}
for x in q.values():
    while not x.empty(): x.get_nowait()
room.say("Ann", "/to Bob see you at 8"); room.say("Ann", "/to Zoe hi")
got = {n: [x.get_nowait() for _ in range(x.qsize())] for n, x in q.items()}
want = {"Ann": ["* Zoe is not here"], "Bob": ["Ann (private): see you at 8"], "Cas": []}
assert got == want, f"The queues held {got}. They should hold {want}."`],
      ["Slow people do not block the room", R`r = run(main=False); room = r.vars["Room"](3)
s = room.join("Slow"); b = room.join("Bob"); b.get_nowait()
room.say("Bob", "1"); room.say("Bob", "2")
got = [s.get_nowait() for _ in range(s.qsize())]
assert got and got[-1] is None and len(got) <= 3, f"The queue of Slow, with room for 3, held {got}. The last item should be None."
got = [b.get_nowait() for _ in range(b.qsize())]
assert got == ["* Slow left"], f"Bob got {got}."
room.join("Slow")`]
    ]
  }
});
project({
  level: 4, id: "ar", title: "Augmented reality cube", short: "Put a 3D thing into a photo", badge: "Reality bender", needs: ["arrays", "plots"],
  text: ["When a game puts a dragon on your table, it solves a puzzle in geometry: where on the picture does a point in the room end up? You do the same with a cube, and all it takes is matrices. The camera sits at zero and looks along z. What is far away gets closer to the middle, so you divide by z."],
  steps: ["`turn(points, angle)` rotates points around the vertical axis, y, by an angle in degrees. Points are an array of n by 3. The new x is `x·cos + z·sin`, y stays, and the new z is `-x·sin + z·cos`.", "`project(points, focal, center)` returns an array of n by 2, the places on the picture: `focal * x / z + center x`, and the same for y. A point with z of 0 or less is behind the camera, and gives `nan` for both.", "`place(points, angle, position)` turns the points first, and then moves them by `position`.", "`draw(ax, spots, edges)` draws a line on `ax` for each pair of numbers in `edges`, between those two spots. Lines with a `nan` are left out."],
  extra: "Keep going: draw a cube for every 10 degrees, and you have an animation. A real AR app finds the position of the camera by itself, for example from a printed marker, with the library OpenCV.",
  ex: {
    task: "Write the four functions. The table in the picture is drawn by the program, so that you need no photo.",
    starter: R`import matplotlib.pyplot as plt
import numpy as np

CUBE = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], dtype=float)
EDGES = [(a, b) for a in range(8) for b in range(a) if np.abs(CUBE[a] - CUBE[b]).sum() == 2]


def turn(points, angle):
    pass


def place(points, angle, position):
    pass


def project(points, focal, center):
    pass


def draw(ax, spots, edges):
    pass


if __name__ == "__main__":
    fig, ax = plt.subplots(figsize=(6, 4))
    ax.set(xlim=(0, 640), ylim=(480, 0), title="A cube on the table")
    ax.axhspan(0, 200, color="#dfe8ee")
    ax.axhspan(200, 480, color="#b08a5b")
    spots = project(place(CUBE, 30, [0, 0.6, 7]), 500, (320, 240))
    draw(ax, spots, EDGES)
    plt.show()
`,
    solution: R`import matplotlib.pyplot as plt
import numpy as np

CUBE = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], dtype=float)
EDGES = [(a, b) for a in range(8) for b in range(a) if np.abs(CUBE[a] - CUBE[b]).sum() == 2]


def turn(points, angle):
    cos, sin = np.cos(np.radians(angle)), np.sin(np.radians(angle))
    matrix = np.array([[cos, 0, sin], [0, 1, 0], [-sin, 0, cos]])
    return points @ matrix.T


def place(points, angle, position):
    return turn(points, angle) + np.array(position)


def project(points, focal, center):
    z = np.where(points[:, 2:] > 0, points[:, 2:], np.nan)
    return focal * points[:, :2] / z + np.array(center)


def draw(ax, spots, edges):
    for a, b in edges:
        line = spots[[a, b]]
        if not np.isnan(line).any():
            ax.plot(line[:, 0], line[:, 1], color="#c2412d", linewidth=2)


if __name__ == "__main__":
    fig, ax = plt.subplots(figsize=(6, 4))
    ax.set(xlim=(0, 640), ylim=(480, 0), title="A cube on the table")
    ax.axhspan(0, 200, color="#dfe8ee")
    ax.axhspan(200, 480, color="#b08a5b")
    spots = project(place(CUBE, 30, [0, 0.6, 7]), 500, (320, 240))
    draw(ax, spots, EDGES)
    plt.show()`,
    hint: "A rotation is a matrix of 3 by 3. For points in rows, multiply with its transpose: `points @ matrix.T`. In `project`, `points[:, 2:]` keeps z as a column of n by 1, so that dividing works by broadcasting. `np.where(z > 0, z, np.nan)` takes care of what is behind you.",
    checks: [
      ["Turns points", R`import numpy as np
r = run(main=False); p = np.array([[1., 5, 0], [0, 0, 2]])
got = r.call("turn", p, 90).value
assert got is not None and np.allclose(got, [[0, 5, -1], [2, 0, 0]]), f"Turning (1, 5, 0) and (0, 0, 2) by 90 degrees gave {np.round(got, 2).tolist()}. It should be (0, 5, -1) and (2, 0, 0)."
assert np.allclose(r.call("turn", r.call("turn", p, 33).value, -33).value, p), "Turning 33 degrees and back should give the same points."`],
      ["Turns first, then moves", R`import numpy as np
got = run(main=False).call("place", np.array([[1., 0, 0]]), 90, [10, 20, 30]).value
assert np.allclose(got, [[10, 20, 29]]), f"I got {np.round(got, 2).tolist()}. It should be (10, 20, 29)."`],
      ["Projects onto the picture", R`import numpy as np
r = run(main=False)
got = r.call("project", np.array([[1., 2, 4], [1, 2, 8], [0, 0, 1]]), 100, (320, 240)).value
assert np.allclose(got, [[345, 290], [332.5, 265], [320, 240]]), f"I got {np.round(got, 2).tolist()}."
got = r.call("project", np.array([[1., 1, 0], [1, 1, -3], [1, 1, 1]]), 100, (0, 0)).value
assert np.isnan(got[:2]).all() and np.allclose(got[2], 100), f"Two points behind the camera gave {got[:2].tolist()}. They should be nan."`],
      ["Draws the lines", R`import numpy as np, matplotlib.pyplot as plt
r = run(main=False); ax = plt.subplots()[1]
r.call("draw", ax, np.array([[0., 0], [10, 5], [np.nan, np.nan]]), [(0, 1), (1, 2)])
got = [np.array(l.get_xydata()).tolist() for l in ax.get_lines()]
assert got in ([[[0, 0], [10, 5]]], [[[10, 5], [0, 0]]]), f"I expected one line, from (0, 0) to (10, 5). I got {got}."
assert len(run().axes[0].get_lines()) == 12, "A cube has 12 edges."`]
    ]
  }
});
project({
  level: 4, id: "tones", title: "Hearing with maths", short: "Recognise a phone number by its sound", badge: "Sharp ear", needs: ["arrays"],
  text: ["Every key on an old phone plays two tones at once. Computers at the other end hear which ones, and so know the number. Speech recognition starts the same way: cut the sound into short pieces, and see which frequencies are in each. The tool for that is the Fourier transform, `np.fft.rfft`.", "Understanding whole sentences needs a neural network and thousands of hours of speech. But the first step is this one."],
  steps: ["`strength(sound, rate, frequency)` says how strong a frequency is in a piece of sound. Use `np.abs(np.fft.rfft(sound))`, and take the value at the place in `np.fft.rfftfreq(len(sound), 1 / rate)` that is nearest to the frequency.", "`key(sound, rate)` finds the strongest of the four `ROWS`, and the strongest of the three `COLUMNS`, and returns the key where they meet in `KEYS`. When the sound is almost silent, with an average of `np.abs(sound)` below 0.05, return `None`.", "`listen(sound, rate, piece=0.05)` cuts the sound into pieces of that many seconds, and returns the number as text. Each press counts once, however long it lasts. The same key twice counts twice when there is silence between."],
  extra: "Keep going: how much noise can it take? Draw `np.abs(np.fft.rfft(sound))` with Matplotlib, and you can see the two peaks. Do that for each piece, side by side, and you have a spectrogram, the picture that speech models look at.",
  ex: {
    task: "Write the three functions. `dial` makes the sound, with some noise in it, because phone lines crackle.",
    starter: R`import numpy as np

ROWS = [697, 770, 852, 941]
COLUMNS = [1209, 1336, 1477]
KEYS = ["123", "456", "789", "*0#"]


def dial(number, rate=8000, length=0.2, noise=0.02, seed=0):
    t = np.arange(int(rate * length)) / rate
    parts = []
    for digit in number:
        row = next(i for i, keys in enumerate(KEYS) if digit in keys)
        column = KEYS[row].index(digit)
        tone = np.sin(2 * np.pi * ROWS[row] * t) + np.sin(2 * np.pi * COLUMNS[column] * t)
        parts += [tone / 2, np.zeros(len(t))]
    sound = np.concatenate(parts)
    return sound + np.random.default_rng(seed).normal(0, noise, len(sound))


def strength(sound, rate, frequency):
    pass


def key(sound, rate):
    pass


def listen(sound, rate, piece=0.05):
    pass


if __name__ == "__main__":
    print(listen(dial("0612#"), 8000))
    print(listen(dial("5577", noise=0.03), 8000))
`,
    solution: R`import numpy as np

ROWS = [697, 770, 852, 941]
COLUMNS = [1209, 1336, 1477]
KEYS = ["123", "456", "789", "*0#"]


def dial(number, rate=8000, length=0.2, noise=0.02, seed=0):
    t = np.arange(int(rate * length)) / rate
    parts = []
    for digit in number:
        row = next(i for i, keys in enumerate(KEYS) if digit in keys)
        column = KEYS[row].index(digit)
        tone = np.sin(2 * np.pi * ROWS[row] * t) + np.sin(2 * np.pi * COLUMNS[column] * t)
        parts += [tone / 2, np.zeros(len(t))]
    sound = np.concatenate(parts)
    return sound + np.random.default_rng(seed).normal(0, noise, len(sound))


def strength(sound, rate, frequency):
    places = np.fft.rfftfreq(len(sound), 1 / rate)
    return np.abs(np.fft.rfft(sound))[np.abs(places - frequency).argmin()]


def key(sound, rate):
    if np.abs(sound).mean() < 0.05:
        return None
    row = max(range(4), key=lambda i: strength(sound, rate, ROWS[i]))
    column = max(range(3), key=lambda i: strength(sound, rate, COLUMNS[i]))
    return KEYS[row][column]


def listen(sound, rate, piece=0.05):
    size = int(rate * piece)
    number, last = "", None
    for start in range(0, len(sound) - size + 1, size):
        now = key(sound[start : start + size], rate)
        if now and now != last:
            number += now
        last = now
    return number


if __name__ == "__main__":
    print(listen(dial("0612#"), 8000))
    print(listen(dial("5577", noise=0.03), 8000))`,
    hint: "`np.abs(places - frequency).argmin()` is the index of the nearest frequency. In `listen`, remember the key of the piece before. Add a key only when it differs from that. Silence, `None`, resets it.",
    checks: [
      ["Measures one frequency", R`import numpy as np
r = run(main=False); t = np.arange(800) / 8000; s = np.sin(2 * np.pi * 440 * t)
a, b = r.call("strength", s, 8000, 440).value, r.call("strength", s, 8000, 1000).value
assert a is not None and abs(a - 400) < 5 and b < 5, f"In a pure tone of 440, the strength at 440 is {a} and at 1000 it is {b}. They should be about 400 and 0."
a = r.call("strength", s, 8000, 443).value
assert abs(a - 400) < 5, "For 443, the nearest place is 440, so it should be just as strong."`],
      ["Recognises each key", R`import numpy as np
r = run(main=False); d = r.vars["dial"]
for k in "1234567890*#":
    got = r.call("key", d(k)[:400], 8000).value
    assert got == k, f"For the key {k} I got {got!r}."
assert r.call("key", np.full(400, .01), 8000).value is None, "Near silence should give None."`],
      ["Hears a whole number", R`r = run(main=False); d = r.vars["dial"]
for n, k in (("0612#", {}), ("5577", {"noise": .03}), ("9", {}), ("1123", {"length": .1})):
    got = r.call("listen", d(n, **k), 8000).value
    assert got == n, f"For {n} I heard {got!r}."
import numpy as np
assert r.call("listen", np.zeros(4000), 8000).value == "", "Silence should give an empty text."`]
    ]
  }
});
project({
  level: 4, id: "robot", title: "Robot route finder", short: "The cheapest way through a warehouse", badge: "Pathfinder", needs: ["profiling"],
  text: ["A robot in a warehouse has to get from the door to a shelf. Some places are walls, and others are slow to cross. Navigation apps have the same problem with streets. The A* method, say A star, always goes on from the most promising place: what it has cost so far, plus a guess of what is left. As long as the guess is never too high, the first route it finishes is the cheapest."],
  steps: ["The map is text, with `#` for a wall, `.` for a free place, `~` for mud, `S` for the start and `G` for the goal. `read_map(text)` returns three things: a dictionary from `(row, column)` to the cost of stepping there, 1 or for mud 5, without the walls, then the start and the goal.", "`route(costs, start, goal)` returns the list of places from start to goal, both included, with the lowest total cost, or `None` when there is no way. The robot goes up, down, left and right. The cost of the start does not count.", "`moves(path)` returns the commands as text, such as `RRDD`, with `U`, `D`, `L` and `R`.", "Use a `heapq`, a list that always has the smallest item at the front. As the guess, take the rows plus the columns to the goal."],
  extra: "Keep going: count how many places you visit with the guess, and how many when the guess is always 0. That is Dijkstra's method. It finds the same route, but looks around in all directions.",
  ex: {
    task: "Write the three functions. `show` draws the route on the map.",
    starter: R`import heapq

MAP = """
S..~...
.#.###.
.#...#.
.#~#...
...#.#G
"""


def read_map(text):
    pass


def route(costs, start, goal):
    pass


def moves(path):
    pass


def show(text, path):
    for r, line in enumerate(text.strip().splitlines()):
        print("".join("o" if (r, c) in path and sign in ".~" else sign for c, sign in enumerate(line)))


if __name__ == "__main__":
    costs, start, goal = read_map(MAP)
    path = route(costs, start, goal)
    show(MAP, path)
    print(moves(path))
`,
    solution: R`import heapq

MAP = """
S..~...
.#.###.
.#...#.
.#~#...
...#.#G
"""


def read_map(text):
    costs, marks = {}, {}
    for r, line in enumerate(text.strip().splitlines()):
        for c, sign in enumerate(line):
            if sign != "#":
                costs[r, c] = 5 if sign == "~" else 1
                marks[sign] = (r, c)
    return costs, marks["S"], marks["G"]


def route(costs, start, goal):
    def guess(place):
        return abs(place[0] - goal[0]) + abs(place[1] - goal[1])

    spent, before = {start: 0}, {start: None}
    waiting = [(guess(start), start)]
    done = set()
    while waiting:
        _, place = heapq.heappop(waiting)
        if place == goal:
            path = []
            while place:
                path.append(place)
                place = before[place]
            return path[::-1]
        if place in done:
            continue
        done.add(place)
        r, c = place
        for near in [(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)]:
            if near in costs:
                total = spent[place] + costs[near]
                if total < spent.get(near, float("inf")):
                    spent[near], before[near] = total, place
                    heapq.heappush(waiting, (total + guess(near), near))
    return None


def moves(path):
    names = {(-1, 0): "U", (1, 0): "D", (0, -1): "L", (0, 1): "R"}
    return "".join(names[b[0] - a[0], b[1] - a[1]] for a, b in zip(path, path[1:]))


def show(text, path):
    for r, line in enumerate(text.strip().splitlines()):
        print("".join("o" if (r, c) in path and sign in ".~" else sign for c, sign in enumerate(line)))


if __name__ == "__main__":
    costs, start, goal = read_map(MAP)
    path = route(costs, start, goal)
    show(MAP, path)
    print(moves(path))`,
    hint: "Keep two dictionaries: `spent`, the lowest cost to reach a place so far, and `before`, where you came from. Take the smallest item from the heap, look at its neighbours, and when you find a cheaper way to one, write it down and push it. At the goal, walk back through `before`, and turn the list around.",
    checks: [
      ["Reads the map", R`got = run(main=False).call("read_map", "\nS~\n#G\n").value
assert got is not None and tuple(got) == ({(0, 0): 1, (0, 1): 5, (1, 1): 1}, (0, 0), (1, 1)), f"I got {got}."`],
      ["Finds the cheapest way", R`r = run(main=False)
def cost(text):
    c, s, g = r.call("read_map", text).value; p = r.call("route", c, s, g).value
    assert p and p[0] == s and p[-1] == g, f"The route is {p}. It should begin at the start and end at the goal."
    assert all(b in c and abs(a[0] - b[0]) + abs(a[1] - b[1]) == 1 for a, b in zip(p, p[1:])), "The route jumps, or goes through a wall."
    return sum(c[x] for x in p[1:])
for text, want in (("S.G", 2), ("S~G\n...", 4), ("S~G\n.#.\n.#.\n...", 6), ("S~~G\n....", 5), ("S#G\n.#.\n...", 6)):
    got = cost(text)
    assert got == want, f"On this map your route costs {got}, and {want} is possible:\n{text}"`],
      ["The cheapest on a hundred random maps", R`import random, heapq
r = run(main=False); g = random.Random(3)
for _ in range(100):
    c = {(y, x): g.choice([1, 1, 5]) for y in range(7) for x in range(7) if g.random() > .25 or (y, x) in ((0, 0), (6, 6))}
    d, h = {(0, 0): 0}, [(0, (0, 0))]
    while h:
        n, (y, x) = heapq.heappop(h)
        for q in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if q in c and n + c[q] < d.get(q, 999): d[q] = n + c[q]; heapq.heappush(h, (d[q], q))
    p = r.call("route", dict(c), (0, 0), (6, 6)).value
    if (6, 6) not in d: assert p is None, "There is no way to the goal, so it should be None."
    else:
        got = p and sum(c[x] for x in p[1:])
        assert got == d[6, 6], f"On one of the maps your route costs {got}, and {d[6, 6]} is possible."`],
      ["Turns it into commands", R`r = run(main=False)
got = r.call("moves", [(0, 0), (0, 1), (1, 1), (1, 0), (0, 0)]).value
assert got == "RDLU", f"I got {got!r}. It should be 'RDLU'."
assert r.call("moves", [(2, 2)]).value == "", "Without a step, there are no commands."`]
    ]
  }
});
