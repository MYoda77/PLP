# %% [markdown]
# # Stop, save and go on
#
# This notebook belongs to the lesson **Save it, and go on tomorrow**. Colab can stop at any moment. You make a training run that does not mind.
#
# @howto

# %%
import copy
import time
from pathlib import Path

import torch
from torch import nn
from torchvision.datasets import FashionMNIST

device = "cuda" if torch.cuda.is_available() else "cpu"
print("Running on", "a graphics card" if device == "cuda" else "the processor")

train_set, test_set = FashionMNIST("data", train=True, download=True), FashionMNIST("data", train=False, download=True)


def prepare(data, first, last):
    return data.data[first:last].float().flatten(1).to(device) / 255, data.targets[first:last].to(device)


X_train, y_train = prepare(train_set, 0, 12_000)
X_valid, y_valid = prepare(train_set, 50_000, 55_000)
X_test, y_test = prepare(test_set, 0, 10_000)


def new_model():
    model = nn.Sequential(nn.Linear(784, 256), nn.ReLU(), nn.Linear(256, 10)).to(device)
    return model, torch.optim.Adam(model.parameters(), lr=0.001)


def train_epoch(model, optimizer, epoch, size=128):
    order = torch.randperm(len(X_train), generator=torch.Generator().manual_seed(epoch)).to(device)
    for start in range(0, len(order), size):
        batch = order[start : start + size]
        loss = nn.functional.cross_entropy(model(X_train[batch]), y_train[batch])
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()


def test(model, X, y):
    with torch.no_grad():
        scores = model(X)
        return nn.functional.cross_entropy(scores, y).item(), (scores.argmax(dim=1) == y).float().mean().item()

# %% [markdown]
# ## What is in a model?
#
# The class is only the plan. What it has learned is in the `state_dict`: a dictionary from name to tensor. That is what you save. An optimizer has one too, because Adam remembers a direction and a step size for each weight.

# %%
model, optimizer = new_model()
for name, tensor in model.state_dict().items():
    print(name, tuple(tensor.shape))
print("weights in total:", sum(tensor.numel() for tensor in model.state_dict().values()))
print("the optimizer keeps:", list(optimizer.state_dict()))

# %% [markdown]
# ## Task 1: save everything you need
#
# Write `save(path, model, optimizer, epoch)`. It saves one dictionary with the keys `model`, `optimizer` and `epoch`: the two state dicts and the number.
#
# Write `load(path, model, optimizer)`. It puts everything back into the model and the optimizer, and returns the epoch. The file may have been made on a graphics card, and be opened on a computer without one. So load it to `device`.
#
# Useful: `torch.save(thing, path)`, `torch.load(path, map_location=device, weights_only=True)`, `.load_state_dict(...)`. The last option matters for safety: an ordinary file of this kind can run code when you open it, and with `weights_only=True` it cannot.

# %%
def save(path, model, optimizer, epoch):
    #+ # your code
    #+ pass
    #<
    torch.save({"model": model.state_dict(), "optimizer": optimizer.state_dict(), "epoch": epoch}, path)
    #>


def load(path, model, optimizer):
    #+ # your code
    #+ pass
    #<
    state = torch.load(path, map_location=device, weights_only=True)
    model.load_state_dict(state["model"])
    optimizer.load_state_dict(state["optimizer"])
    return state["epoch"]
    #>

# %% check: Check task 1
Path("check.pt").unlink(missing_ok=True)
torch.manual_seed(0)
_m, _o = new_model()
train_epoch(_m, _o, 0)
save("check.pt", _m, _o, 3)
assert Path("check.pt").exists(), "save has not made a file yet."
_file = torch.load("check.pt", map_location=device, weights_only=True)
assert isinstance(_file, dict) and set(_file) == {"model", "optimizer", "epoch"}, "The file should hold a dictionary with the keys model, optimizer and epoch."
_m2, _o2 = new_model()
_e = load("check.pt", _m2, _o2)
assert _e == 3, f"load returned {_e}. It should return the epoch that was saved, 3."
assert all(torch.equal(a, b) for a, b in zip(_m.state_dict().values(), _m2.state_dict().values())), "The weights are not back in the model."
assert _o2.state_dict()["state"], "The memory of the optimizer is not back. Save and load its state dict as well."
print("Good! On to task 2.")

# %% [markdown]
# ## Task 2: a run that can be stopped
#
# Write `train(path, epochs)`. It trains until `epochs` rounds are done, and saves after each round. When the file `path` exists already, it goes on from there, and does not start again. The rounds are numbered from 0. Return the model.
#
# - `model, optimizer = new_model()` makes fresh ones.
# - `train_epoch(model, optimizer, epoch)` trains round number `epoch`.
# - Think about what you save: the number of the last round that is done, or that of the next one? Either works, as long as you are consistent.

# %%
def train(path, epochs):
    torch.manual_seed(0)
    #+ # your code
    #+ pass
    #<
    model, optimizer = new_model()
    first = load(path, model, optimizer) if Path(path).exists() else 0
    for epoch in range(first, epochs):
        train_epoch(model, optimizer, epoch)
        save(path, model, optimizer, epoch + 1)
    return model
    #>

# %% check: Check task 2
_real, _seen = train_epoch, []


def train_epoch(model, optimizer, epoch, size=128):
    _seen.append(epoch)
    _real(model, optimizer, epoch, size)


try:
    for _n in ("whole.pt", "parts.pt"):
        Path(_n).unlink(missing_ok=True)
    _whole = train("whole.pt", 4)
    assert _whole is not None, "train returns nothing yet."
    assert _seen == [0, 1, 2, 3], f"For 4 rounds, train_epoch got the numbers {_seen}. It should be [0, 1, 2, 3]."
    _seen.clear()
    train("parts.pt", 2)
    _parts = train("parts.pt", 4)
    assert _seen == [0, 1, 2, 3], f"First until 2 rounds and then until 4 did the rounds {_seen}. It should be [0, 1, 2, 3]: nothing twice, and nothing left out."
    _seen.clear()
    train("parts.pt", 4)
    assert _seen == [], f"All 4 rounds were done already, and still it trained {_seen}."
finally:
    train_epoch = _real
_gap = max((a - b).abs().max().item() for a, b in zip(_whole.state_dict().values(), _parts.state_dict().values()))
assert _gap < 1e-3, "A run in two parts gives different weights than one without a break. Is the optimizer loaded too?"
print("Good! With a break or without: the same weights. On to task 3.")

# %% [markdown]
# ## Task 3: keep the best one
#
# The last round is often not the best. Write `keep_best(model, optimizer, epochs)`. It trains `epochs` rounds, measures the loss on the validation examples after each one with `test(model, X_valid, y_valid)`, and at the end puts the weights of the best round back into the model. Return the lowest loss.
#
# Watch out: `model.state_dict()` gives you the real tensors, and training goes on changing them. So make a copy with `copy.deepcopy(...)`.

# %%
def keep_best(model, optimizer, epochs):
    #+ # your code
    #+ pass
    #<
    lowest, best = float("inf"), None
    for epoch in range(epochs):
        train_epoch(model, optimizer, epoch)
        loss, right = test(model, X_valid, y_valid)
        print(f"round {epoch + 1}: loss {loss:.3f}, {right:.1%} right")
        if loss < lowest:
            lowest, best = loss, copy.deepcopy(model.state_dict())
    model.load_state_dict(best)
    return lowest
    #>

# %% check: Check task 3
torch.manual_seed(0)
model, optimizer = new_model()
_losses, _test = [], test


def test(model, X, y):
    _losses.append(_test(model, X, y))
    return _losses[-1]


try:
    _low = keep_best(model, optimizer, 25)
finally:
    test = _test
assert _low is not None, "keep_best returns nothing yet."
assert len(_losses) == 25, f"test was called {len(_losses)} times for 25 rounds. Measure once after each round."
assert abs(_low - min(_losses)[0]) < 1e-6, f"It returned {_low:.4f}, but the lowest loss was {min(_losses)[0]:.4f}."
_now = test(model, X_valid, y_valid)[0]
assert abs(_now - _low) < 1e-3, f"The model now has a loss of {_now:.4f}, and the best round had {_low:.4f}. Did you copy the weights with copy.deepcopy, and load them back at the end?"
print("Good! The best weights are back in the model.")

# %% [markdown]
# ## Keep it for tomorrow
#
# The files of Colab disappear when the session ends. Your Google Drive stays. To use it, run these two lines in a new cell, allow the access, and save to that folder:
#
# ```
# from google.colab import drive
# drive.mount("/content/drive")
# ```
#
# Then a path such as `/content/drive/MyDrive/clothes.pt` survives.
#
# ## Is a graphics card worth it?
#
# Compare. A graphics card gets its work in a queue, so wait with `torch.cuda.synchronize()` before you look at the clock.

# %%
for place in ["cpu"] + (["cuda"] if torch.cuda.is_available() else []):
    big = torch.randn(2000, 2000, device=place)
    big @ big    # the first time is always slow
    start = time.time()
    for _ in range(5):
        big @ big
    if place == "cuda":
        torch.cuda.synchronize()
    print(f"{place}: {(time.time() - start) / 5 * 1000:.1f} milliseconds for 2000 by 2000")

# %% finish: saving-1
_score = round(test(model, X_test, y_test)[1] * 1000)
assert _score >= 840, f"The model gets {_score / 10}% of the test pictures right, and it should be at least 84%. Run the notebook again from the top."

# %% [markdown]
# ## Want more?
#
# Save the weights only, with `torch.save(model.state_dict(), "clothes.pt")`, download the file from the folder on the left, and load it in a small web app like the one from the Expert level.
