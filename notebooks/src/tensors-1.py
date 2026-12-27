# %% [markdown]
# # Think in tensors
#
# This notebook belongs to the lesson **Think in tensors**. You write four small functions without a single loop over the data. At the end they recognise clothes, without any training.
#
# @howto

# %%
import time

import torch
from torchvision.datasets import FashionMNIST

torch.manual_seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"
print("PyTorch", torch.__version__, "runs on", "a graphics card" if device == "cuda" else "the processor")

# %% [markdown]
# ## Three questions for every tensor
#
# Which shape, which type, and on which device? Most errors in PyTorch are about one of these three. So print them whenever something is strange.

# %%
x = torch.arange(12).reshape(3, 4)
print(x)
print(x.shape, x.dtype, x.device)
print("sum of each column:", x.sum(dim=0))
print("sum of each row:   ", x.sum(dim=1))
print("average:", x.float().mean())

# %% [markdown]
# ## Shapes that stretch
#
# PyTorch compares two shapes from the right. Dimensions fit when they are equal, or when one of them is 1. The 1 is then stretched. That is called broadcasting.
#
# Run the cell, and make sure that you can explain each shape. `None` adds a dimension of 1.

# %%
table = torch.zeros(3, 4)
row = torch.tensor([1.0, 2.0, 3.0, 4.0])
column = torch.tensor([10.0, 20.0, 30.0])
print((table + row).shape)
print((table + column[:, None]).shape)
print((row[None, :] - column[:, None]).shape)
print(row[None, :] - column[:, None])

# %% [markdown]
# ## Task 1: the same scale for each colour
#
# Write `normalise(pictures)`. It gets colour pictures, with the shape (number, 3, height, width). For each of the three colours, subtract the average and divide by the spread, over all pictures and all dots together. Afterwards each colour has an average of 0 and a spread of 1.
#
# Useful: `.mean(dim=(0, 2, 3), keepdim=True)` averages over three dimensions, and leaves a 1 in their place. `.std` works the same way.

# %%
def normalise(pictures):
    #+ # your code
    #+ pass
    #<
    mean = pictures.mean(dim=(0, 2, 3), keepdim=True)
    spread = pictures.std(dim=(0, 2, 3), keepdim=True)
    return (pictures - mean) / spread
    #>

# %% check: Check task 1
_p = torch.rand(6, 3, 5, 4) * torch.tensor([1.0, 5.0, 30.0]).reshape(1, 3, 1, 1) + torch.tensor([0.0, 7.0, -4.0]).reshape(1, 3, 1, 1)
_n = normalise(_p)
assert _n is not None, "normalise returns nothing yet."
assert _n.shape == _p.shape, f"The shape changed from {tuple(_p.shape)} to {tuple(_n.shape)}."
_m, _s = _n.mean(dim=(0, 2, 3)), _n.std(dim=(0, 2, 3))
assert _m.abs().max() < 1e-4, f"The averages of the three colours are {[round(v, 3) for v in _m.tolist()]}. They should all be 0. Do you average over dimensions 0, 2 and 3?"
assert (_s - 1).abs().max() < 0.05, f"The spreads of the three colours are {[round(v, 3) for v in _s.tolist()]}. They should all be 1."
assert torch.allclose(_n[:, 0], (_p[:, 0] - _p[:, 0].mean()) / _p[:, 0].std(), atol=0.03), "Use one average for a colour over all pictures, and not one for each picture."
print("Good! On to task 2.")

# %% [markdown]
# ## Task 2: all distances at once
#
# Write `distances(a, b)`. `a` has the shape (n, d) and `b` has (m, d): `n` and `m` points with `d` numbers each. Return a tensor of the shape (n, m) with the straight distance between each point of `a` and each point of `b`: the root of the sum of the squared differences.
#
# You could stretch both to (n, m, d), but for 1,000 and 10,000 pictures that takes 30 gigabytes. This is the trick that everybody uses: `|a - b|² = |a|² + |b|² - 2 a·b`. The last part is one matrix product. Rounding can give a tiny negative number, so put `.clamp(min=0)` before the root.

# %%
def distances(a, b):
    #+ # your code
    #+ pass
    #<
    squares = (a**2).sum(dim=1)[:, None] + (b**2).sum(dim=1)[None, :] - 2 * a @ b.T
    return squares.clamp(min=0).sqrt()
    #>

# %% check: Check task 2
_a, _b = torch.randn(5, 3), torch.randn(7, 3)
_d = distances(_a, _b)
assert _d is not None, "distances returns nothing yet."
assert _d.shape == (5, 7), f"5 and 7 points gave the shape {tuple(_d.shape)}. It should be (5, 7)."
assert torch.allclose(_d, torch.cdist(_a, _b), atol=1e-3), f"The first distance is {_d[0, 0]:.3f}. It should be {(_a[0] - _b[0]).norm():.3f}."
assert not distances(_a * 100, _a * 100).isnan().any(), "The distance from a point to itself became nan. Use .clamp(min=0) before the root."
_start = time.time()
distances(torch.randn(500, 784), torch.randn(5000, 784))
assert time.time() - _start < 5, "That took more than 5 seconds. Is there a loop in it?"
print("Good! On to task 3.")

# %% [markdown]
# ## Task 3: pick one from each row
#
# `scores` has the shape (n, classes), and `labels` holds n whole numbers. Write `pick(scores, labels)`, which returns the score at the place of the label for each row, in the shape (n,). A loss function does exactly this.
#
# Useful: `scores[rows, columns]` takes two lists of places. `torch.arange(n)` makes the first one. Put it on the same device as the scores with `device=scores.device`.

# %%
def pick(scores, labels):
    #+ # your code
    #+ pass
    #<
    return scores[torch.arange(len(labels), device=scores.device), labels]
    #>

# %% check: Check task 3
_t = torch.arange(12.0).reshape(3, 4)
_v = pick(_t, torch.tensor([2, 0, 3]))
assert _v is not None, "pick returns nothing yet."
assert _v.shape == (3,), f"The shape is {tuple(_v.shape)}. It should be (3,)."
assert _v.tolist() == [2, 4, 11], f"For labels 2, 0 and 3 I got {_v.tolist()}. It should be [2, 4, 11]."
print("Good! On to task 4.")

# %% [markdown]
# ## Task 4: let PyTorch do the walking
#
# Write `lowest(function, start, rate=0.1, steps=200)`. It looks for the input that makes `function` as small as possible. `start` is a tensor. Make a copy that wants gradients, and then repeat: calculate, walk back, take a step against the gradient, and clear the gradient. Return the place without its history.
#
# Useful:
# - `x = start.detach().clone().requires_grad_()` makes the copy.
# - Change `x` inside `with torch.no_grad():`, and with `-=`, so that it stays the same tensor.
# - `x.grad = None` clears the gradient, and `x.detach()` leaves the history behind.

# %%
def lowest(function, start, rate=0.1, steps=200):
    #+ # your code
    #+ pass
    #<
    x = start.detach().clone().requires_grad_()
    for _ in range(steps):
        function(x).backward()
        with torch.no_grad():
            x -= rate * x.grad
        x.grad = None
    return x.detach()
    #>

# %% check: Check task 4
_from = torch.tensor([5.0, -5.0])
_low = lowest(lambda x: ((x - torch.tensor([1.0, 2.0])) ** 2).sum(), _from)
assert _low is not None, "lowest returns nothing yet."
assert torch.allclose(_low, torch.tensor([1.0, 2.0]), atol=1e-2), f"The lowest place is (1, 2), and I got {_low.tolist()}. Do you clear the gradient after each step?"
assert not _low.requires_grad, "The result still wants gradients. Return x.detach()."
assert _from.tolist() == [5, -5], "The start was changed. Work on a copy."
_one = lowest(lambda x: (x**2).sum(), torch.tensor([1.0]), rate=0.1, steps=2)
assert torch.allclose(_one, torch.tensor([0.64])), f"Two steps on x² from 1, with a rate of 0.1, should end at 0.64. I got {_one.item():.3f}."
print("Good! Now use them for something real.")

# %% [markdown]
# ## Recognise clothes without training
#
# To name a new picture, look for the most similar one among 10,000 known pictures, and give the same answer. This method is called nearest neighbour. It needs no training at all, only your `distances`.

# %%
known, new = FashionMNIST("data", train=True, download=True), FashionMNIST("data", train=False, download=True)


def rows(data, count):
    return data.data[:count].float().flatten(1).to(device) / 255, data.targets[:count].to(device)


X_known, y_known = rows(known, 10_000)
X_new, y_new = rows(new, 1_000)
start = time.time()
nearest = distances(X_new, X_known).argmin(dim=1)
guess = y_known[nearest]
print(f"{len(X_new) * len(X_known):,} distances in {time.time() - start:.2f} seconds")
print(f"{(guess == y_new).float().mean():.1%} right")

# %% [markdown]
# It is a strong start for so little work. But it must carry all 10,000 pictures with it, and it compares dot by dot: a shirt that sits two dots to the left looks different to it. Networks do better, as you will see.

# %% finish: tensors-1
_guess = y_known[distances(X_new, X_known).argmin(dim=1)]
_score = round((_guess == y_new).float().mean().item() * 1000)
assert _score > 700, f"Only {_score / 10}% is right, and it should be about 80%. Run the notebook again from the top."

# %% [markdown]
# ## Want more?
#
# Let the five nearest pictures vote, with `.topk(5, largest=False)` and `.mode()`. Or use the cosine similarity in place of the distance.
