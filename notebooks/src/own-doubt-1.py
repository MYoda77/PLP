# %% [markdown]
# # A model that knows its own doubt
#
# This notebook belongs to the project **A model that knows its own doubt**. You make a model whose percentages are true, and that says "I do not know" when that is the best answer.
#
# @howto

# %%
import matplotlib.pyplot as plt
import torch
from torch import nn
from torchvision.datasets import MNIST, FashionMNIST

device = "cuda" if torch.cuda.is_available() else "cpu"
train_set, test_set = FashionMNIST("data", train=True, download=True), FashionMNIST("data", train=False, download=True)


def prepare(data, first, last):
    return data.data[first:last].float().flatten(1).to(device) / 255, data.targets[first:last].to(device)


X_train, y_train = prepare(train_set, 0, 10_000)
X_valid, y_valid = prepare(train_set, 50_000, 55_000)
X_test, y_test = prepare(test_set, 0, 10_000)


def train(seed, epochs=30):
    torch.manual_seed(seed)
    model = nn.Sequential(nn.Linear(784, 256), nn.ReLU(), nn.Linear(256, 10)).to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=0.001)
    for _ in range(epochs):
        for batch in torch.randperm(len(X_train), device=device).split(100):
            loss = nn.functional.cross_entropy(model(X_train[batch]), y_train[batch])
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
    return model


def scores_of(model, X):
    with torch.no_grad():
        return model(X)


models = [train(seed) for seed in range(5)]
for model in models:
    print(f"{(scores_of(model, X_test).argmax(dim=1) == y_test).float().mean():.1%} right")

# %% [markdown]
# Five networks with the same data, and only another start. We need all five later.
#
# ## Task 1: do the percentages tell the truth?
#
# When a model says 90% a hundred times, it should be right about ninety times. Write `calibration(chances, labels, bins=10)`, which measures how far off it is.
#
# - For each row, take the highest chance: how sure is it? And is that class the right one?
# - Divide the rows over `bins` groups of equal width, by how sure they are: from 0 to 0.1, from 0.1 to 0.2, and so on. A value on the border goes to the lower group.
# - For each group that is not empty: the distance between its average sureness and its share of right answers, times the share of all rows that are in this group.
# - Return the sum, as a plain number. It is called the expected calibration error.
#
# Useful: `sure, guess = chances.max(dim=1)`, and `(sure > low) & (sure <= high)`.

# %%
def calibration(chances, labels, bins=10):
    #+ # your code
    #+ pass
    #<
    sure, guess = chances.max(dim=1)
    right = (guess == labels).float()
    total = 0.0
    for n in range(bins):
        group = (sure > n / bins) & (sure <= (n + 1) / bins)
        if group.any():
            total += group.float().mean().item() * abs(sure[group].mean().item() - right[group].mean().item())
    return total
    #>

# %% check: Check task 1
_c = torch.tensor([[0.95, 0.05], [0.95, 0.05], [0.4, 0.6], [0.35, 0.65]])
_e = calibration(_c, torch.tensor([0, 1, 1, 1]))
assert _e is not None, "calibration returns nothing yet."
_want = 0.5 * 0.45 + 0.25 * 0.4 + 0.25 * 0.35
assert abs(_e - _want) < 1e-4, f"For my four rows I got {_e:.4f}. It should be {_want:.4f}."
_e = calibration(torch.full((10, 2), 0.5) + torch.tensor([0.2, -0.2]), torch.tensor([0] * 7 + [1] * 3))
assert abs(_e) < 1e-4, f"Ten times 70% sure and seven times right is perfect, so the error is 0. I got {_e:.4f}."
assert abs(calibration(torch.tensor([[1.0, 0.0]]), torch.tensor([1])) - 1) < 1e-4, "A row that is exactly 100% sure belongs in the highest group. It is missing."
print("Good! On to task 2.")

# %%
def chart(title, chances, labels):
    sure, guess = chances.max(dim=1)
    right = (guess == labels).float()
    groups = [(sure > n / 10) & (sure <= (n + 1) / 10) for n in range(10)]
    points = [(sure[g].mean().item(), right[g].mean().item()) for g in groups if g.sum() > 20]
    plt.figure(figsize=(4, 4))
    plt.plot([0, 1], [0, 1], color="gray", linestyle="--")
    plt.plot(*zip(*points), marker="o")
    plt.xlabel("how sure it says it is")
    plt.ylabel("how often it is right")
    plt.title(f"{title}: {calibration(chances, labels):.1%} off")
    plt.show()


chart("one network", scores_of(models[0], X_test).softmax(dim=1), y_test)

# %% [markdown]
# The line lies below the dashed one: the network promises too much. Most networks do.
#
# ## Task 2: turn down the confidence
#
# The simplest cure is a single number, the temperature. Divide all scores by it before the softmax. Above 1, the chances get closer to each other. The order stays the same, so the answers do not change, only how sure they are.
#
# Write `find_temperature(scores, labels)`. It returns the temperature, from 0.5 to 10 in steps of 0.05, that gives the lowest cross-entropy. Look for it on the validation pictures, never on the test pictures.

# %%
def find_temperature(scores, labels):
    #+ # your code
    #+ pass
    #<
    options = torch.arange(0.5, 10.01, 0.05).tolist()
    return min(options, key=lambda t: nn.functional.cross_entropy(scores / t, labels).item())
    #>

# %% check: Check task 2
torch.manual_seed(0)
_s = torch.randn(4000, 5) * 2
_l = torch.multinomial(_s.softmax(dim=1), 1).flatten()
for _f in (1, 3):
    _t = find_temperature(_s * _f, _l)
    assert _t is not None, "find_temperature returns nothing yet."
    assert abs(_t - _f) < 0.25 * _f, f"These scores were made {_f} times too large, so the temperature should be about {_f}. I got {_t:.2f}."
print("Good! On to task 3.")

# %%
temperature = find_temperature(scores_of(models[0], X_valid), y_valid)
print(f"temperature: {temperature:.2f}")
chart("cooled down", (scores_of(models[0], X_test) / temperature).softmax(dim=1), y_test)

# %% [markdown]
# ## Task 3: ask five
#
# Another cure is a second opinion. Write `together(models, X)`. It returns the average of the chances that the models give, so softmax first and then the average. Where they agree, the result stays sure. Where each says something else, it becomes careful.
#
# Useful: `scores_of(model, X)` and `torch.stack`.

# %%
def together(models, X):
    #+ # your code
    #+ pass
    #<
    return torch.stack([scores_of(model, X).softmax(dim=1) for model in models]).mean(dim=0)
    #>

# %% check: Check task 3
_c = together(models, X_test[:50])
assert _c is not None, "together returns nothing yet."
assert _c.shape == (50, 10), f"50 pictures gave the shape {tuple(_c.shape)}. It should be (50, 10)."
assert torch.allclose(_c.sum(dim=1), torch.ones(50, device=device), atol=1e-4), "The chances of a picture should add up to 1."
_want = sum(scores_of(m, X_test[:50]).softmax(dim=1) for m in models) / 5
assert torch.allclose(_c, _want, atol=1e-4), "First the softmax of each model, and then the average."
print("Good! On to task 4.")

# %%
five = together(models, X_test)
print(f"one network: {(scores_of(models[0], X_test).argmax(dim=1) == y_test).float().mean():.1%} right")
print(f"five together: {(five.argmax(dim=1) == y_test).float().mean():.1%} right, and {calibration(five, y_test):.1%} off")

# %% [markdown]
# ## Task 4: the right to say nothing
#
# A doctor who is not sure asks a colleague. Your model may do the same: below a certain sureness it does not answer.
#
# Write `find_border(chances, labels, wanted=0.95)`. It returns the lowest border from 0, 0.01, 0.02 and so on up to 0.99, for which the answers with a sureness of at least that border are right in at least `wanted` of the cases. When no border does it, return 1.0. Again, look for it on the validation pictures.

# %%
def find_border(chances, labels, wanted=0.95):
    #+ # your code
    #+ pass
    #<
    sure, guess = chances.max(dim=1)
    right = (guess == labels).float()
    for n in range(100):
        answered = sure >= n / 100
        if answered.any() and right[answered].mean() >= wanted:
            return n / 100
    return 1.0
    #>

# %% check: Check task 4
_c = torch.tensor([[0.905, 0.095], [0.805, 0.195], [0.705, 0.295], [0.605, 0.395]])
_b = find_border(_c, torch.tensor([0, 0, 1, 0]), 0.95)
assert _b is not None, "find_border returns nothing yet."
assert abs(_b - 0.71) < 1e-6, f"The answers with 90.5% and 80.5% are right, and the one with 70.5% is wrong. So the border is 0.71, and I got {_b}."
assert find_border(_c, torch.tensor([0, 0, 0, 0])) == 0, "When everything is right, the border is 0."
assert find_border(_c, torch.tensor([1, 1, 1, 1])) == 1, "When nothing is ever right, the border is 1.0."
print("Good! Now let it work.")

# %%
border = find_border(together(models, X_valid), y_valid)
sure, guess = five.max(dim=1)
answered = sure >= border
print(f"border: {border:.0%}")
print(f"it answers {answered.float().mean():.0%} of the questions, and {(guess == y_test)[answered].float().mean():.1%} of those answers are right")

# %% [markdown]
# ## And now something completely different
#
# What does it say about handwritten digits? It has never seen one, and no answer is right.

# %%
digits = MNIST("data", train=False, download=True)
X_digits, _ = prepare(digits, 0, 2_000)
for name, chances in (("one network", scores_of(models[0], X_digits).softmax(dim=1)), ("five together", together(models, X_digits))):
    print(f"{name} answers {(chances.max(dim=1).values >= border).float().mean():.0%} of the digits, and all of those answers are nonsense")

# %% [markdown]
# Five are more careful than one, but many digits still get an answer. That is an important lesson. Percentages are only true for the kind of pictures that a model learned from. Whoever builds a real system also checks whether a picture belongs there at all.

# %% finish: own-doubt-1
_c = together(models, X_test)
_sure, _guess = _c.max(dim=1)
_in = _sure >= find_border(together(models, X_valid), y_valid)
assert _in.float().mean() >= 0.6, f"It answers only {_in.float().mean():.0%} of the questions, and it should be 60% or more. Is the border the lowest one that works?"
_score = round((_guess == y_test)[_in].float().mean().item() * 1000)
assert _score >= 930, f"{_score / 10}% of its answers are right, and 93% is needed. Look for the border on the validation pictures."

# %% [markdown]
# ## Want more?
#
# Find a better way to spot the digits. One idea: compare the 256 numbers in the middle of a network with those of the training pictures, and look at the distance to the nearest one, as in the lesson about tensors.
