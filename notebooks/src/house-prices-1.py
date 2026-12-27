# %% [markdown]
# # What is a house worth?
#
# This notebook belongs to the project **House prices with a network**. You predict the price of houses in 20,640 neighbourhoods in California, from the census of 1990.
#
# @howto

# %%
import copy
import urllib.request
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import torch
from torch import nn

device = "cuda" if torch.cuda.is_available() else "cpu"
url = "https://storage.googleapis.com/tensorflow/tf-keras-datasets/california_housing.npz"
if not Path("houses.npz").exists():
    urllib.request.urlretrieve(url, "houses.npz")
with np.load("houses.npz") as data:
    table, price = torch.tensor(data["x"]), torch.tensor(data["y"])
columns = ["longitude", "latitude", "age", "rooms", "bedrooms", "people", "households", "income"]
print(table.shape, price.shape)
for name, value in zip(columns, table[0]):
    print(f"  {name}: {value:g}")
print(f"  price: {price[0]:,.0f} dollars")

# %% [markdown]
# Each row is a neighbourhood. `rooms` is the number of rooms in all its houses together, and `income` is in tens of thousands of dollars. Look at the map: the sea and the cities matter.

# %%
plt.figure(figsize=(7, 6))
plt.scatter(table[:, 0], table[:, 1], c=price / 1000, s=3, cmap="viridis")
plt.colorbar(label="price in thousands of dollars")
plt.xlabel("longitude")
plt.ylabel("latitude")
plt.show()

# %% [markdown]
# ## Task 1: better numbers
#
# The number of rooms in a whole neighbourhood says more about its size than about its houses. Write `improve(table)`. It returns a new table with the shape (number, 8), with these columns:
#
# longitude, latitude, age, rooms per household, bedrooms per room, people per household, the natural logarithm of the number of people, and income.
#
# Useful: `table.unbind(dim=1)` gives you the eight columns, and `torch.stack([...], dim=1)` makes a table of columns.

# %%
def improve(table):
    #+ # your code
    #+ pass
    #<
    longitude, latitude, age, rooms, bedrooms, people, households, income = table.unbind(dim=1)
    return torch.stack(
        [longitude, latitude, age, rooms / households, bedrooms / rooms, people / households, people.log(), income], dim=1
    )
    #>

# %% check: Check task 1
_t = torch.tensor([[-120.0, 35, 20, 600, 150, 300, 100, 4]])
_i = improve(_t)
assert _i is not None, "improve returns nothing yet."
assert _i.shape == (1, 8), f"One row gave the shape {tuple(_i.shape)}. It should be (1, 8)."
_want = torch.tensor([[-120, 35, 20, 6, 0.25, 3, 5.7038, 4]])
assert torch.allclose(_i, _want, atol=1e-3), f"600 rooms, 150 bedrooms, 300 people and 100 households gave {[round(v, 3) for v in _i[0].tolist()]}. It should be {[round(v, 3) for v in _want[0].tolist()]}."
print("Good! On to task 2.")

# %% [markdown]
# ## Task 2: split first, scale after
#
# Write `make_sets(X, y)`. Mix the rows with `torch.randperm(len(X), generator=torch.Generator().manual_seed(0))`. The first 2,000 are for testing, the next 2,000 for validation, and the rest for training.
#
# Then bring each column to an average of 0 and a spread of 1. The average and the spread come from the **training rows only**. The test rows stand for houses that you have not seen yet, so you cannot use them to prepare anything.
#
# Return three tuples: `(X_train, y_train), (X_valid, y_valid), (X_test, y_test)`. Leave the prices as they are.

# %%
def make_sets(X, y):
    #+ # your code
    #+ pass
    #<
    order = torch.randperm(len(X), generator=torch.Generator().manual_seed(0))
    test, valid, train = order[:2000], order[2000:4000], order[4000:]
    mean, spread = X[train].mean(dim=0), X[train].std(dim=0)
    X = (X - mean) / spread
    return (X[train], y[train]), (X[valid], y[valid]), (X[test], y[test])
    #>

# %% check: Check task 2
_sets = make_sets(improve(table), price)
assert isinstance(_sets, tuple) and len(_sets) == 3, "make_sets should return three tuples: train, validation and test."
assert [len(s[0]) for s in _sets] == [16_640, 2_000, 2_000], f"The sets have {[len(s[0]) for s in _sets]} rows. They should have 16,640, 2,000 and 2,000."
assert _sets[0][0].mean(dim=0).abs().max() < 1e-2 and (_sets[0][0].std(dim=0) - 1).abs().max() < 1e-2, "In the training rows, each column should have an average of 0 and a spread of 1."
_order = torch.randperm(len(price), generator=torch.Generator().manual_seed(0))
assert torch.equal(_sets[2][1], price[_order[:2000]]), "The test set should be the first 2,000 rows of the mixed order, and each row should keep its own price."
_raw = improve(table)[_order]
_want = (_raw[:2000] - _raw[4000:].mean(dim=0)) / _raw[4000:].std(dim=0)
assert torch.allclose(_sets[2][0], _want, atol=1e-2), "The test rows are not on the scale of the training rows. Use the average and the spread of the training rows for all three sets."
print("Good! On to task 3.")

# %%
(X_train, y_train), (X_valid, y_valid), (X_test, y_test) = [(X.to(device), y.to(device)) for X, y in make_sets(improve(table), price)]

# %% [markdown]
# ## Task 3: the network
#
# Write `make_net(inputs, width, layers)`. It returns an `nn.Module` with `layers` hidden layers of `width` numbers, each a `nn.Linear` followed by `nn.ReLU`, and one last `nn.Linear` to a single number. For 16 rows, the result must have the shape (16,), and not (16, 1).
#
# That last part matters. Subtract a tensor of the shape (16,) from one of (16, 1), and broadcasting quietly gives you a table of 16 by 16. The network then learns to predict the same average price for everybody.
#
# Useful: a list of layers can become a model with `nn.Sequential(*layers)`, and `nn.Flatten(0)` as the last layer makes one row of numbers out of anything.

# %%
def make_net(inputs, width, layers):
    #+ # your code
    #+ pass
    #<
    parts = []
    for size in [inputs] + [width] * (layers - 1):
        parts += [nn.Linear(size, width), nn.ReLU()]
    return nn.Sequential(*parts, nn.Linear(width, 1), nn.Flatten(0))
    #>

# %% check: Check task 3
_net = make_net(8, 32, 3)
assert isinstance(_net, nn.Module), "make_net should return a model."
_o = _net(torch.randn(16, 8))
assert _o.shape == (16,), f"16 rows gave the shape {tuple(_o.shape)}. It should be (16,)."
_count = sum(p.numel() for p in _net.parameters())
assert _count == 8 * 32 + 32 + 2 * (32 * 32 + 32) + 33, f"make_net(8, 32, 3) has {_count:,} weights. With three hidden layers it should have 2,433."
assert sum(p.numel() for p in make_net(8, 16, 1).parameters()) == 161, "With one hidden layer of 16 there should be 161 weights."
print("Good! On to task 4.")

# %% [markdown]
# ## Task 4: train it well
#
# Prices are large numbers, and a mistake of 50,000 dollars matters more for a cheap house. So let the network predict the logarithm of the price: `target = y.log() - 12`, which lies close to 0.
#
# Write `fit(model, epochs)`. In each round, go through the training rows in random batches of 128. Use `torch.optim.AdamW` with a learning rate of 0.002, and the mean squared error. After each round, measure the error on the validation rows. At the end, put the weights of the best round back into the model, as in the lesson about saving. Return a list with the validation error of each round.

# %%
def target(y):
    return y.log() - 12


def dollars(output):
    return (output + 12).exp()


def fit(model, epochs):
    #+ # your code
    #+ pass
    #<
    optimizer = torch.optim.AdamW(model.parameters(), lr=0.002)
    history, best = [], None
    for _ in range(epochs):
        model.train()
        for batch in torch.randperm(len(X_train), device=device).split(128):
            loss = nn.functional.mse_loss(model(X_train[batch]), target(y_train[batch]))
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
        model.eval()
        with torch.no_grad():
            error = nn.functional.mse_loss(model(X_valid), target(y_valid)).item()
        if not history or error < min(history):
            best = copy.deepcopy(model.state_dict())
        history.append(error)
    model.load_state_dict(best)
    return history
    #>

# %% check: Check task 4
torch.manual_seed(0)
model = make_net(8, 128, 3).to(device)
history = fit(model, 40)
assert isinstance(history, list) and len(history) == 40, "fit should return a list with one error for each round."
model.eval()
with torch.no_grad():
    _now = nn.functional.mse_loss(model(X_valid), target(y_valid)).item()
assert abs(_now - min(history)) < 1e-4, f"The model now has an error of {_now:.4f}, and the best round had {min(history):.4f}. Put the best weights back at the end."
assert _now < 0.07, f"The best error is {_now:.3f}. It should get below 0.07. Do you go through all rows, in random batches?"
print(f"Good! The best round was number {history.index(min(history)) + 1}, with an error of {min(history):.4f}.")

# %% [markdown]
# ## What does that mean in dollars?

# %%
with torch.no_grad():
    guess = dollars(model(X_test))
off = (guess - y_test).abs()
print(f"half of all guesses are less than {off.median():,.0f} dollars wrong, or {(off / y_test).median():.0%} of the price")
print(f"always saying the average would be {(y_train.mean() - y_test).abs().median():,.0f} dollars wrong")

fig, axes = plt.subplots(1, 2, figsize=(12, 5))
axes[0].scatter(y_test.cpu() / 1000, guess.cpu() / 1000, s=4, alpha=0.4)
axes[0].plot([0, 500], [0, 500], color="black", linewidth=1)
axes[0].set_xlabel("real price in thousands")
axes[0].set_ylabel("predicted price in thousands")
place = table[torch.randperm(len(table), generator=torch.Generator().manual_seed(0))[:2000]]
dots = axes[1].scatter(place[:, 0], place[:, 1], c=((guess - y_test) / 1000).cpu(), cmap="RdBu", vmin=-150, vmax=150, s=6)
fig.colorbar(dots, label="predicted too high (blue) or too low (red)")
plt.show()

# %% [markdown]
# Do you see the straight line of dots on the right side of the first chart? In this census, every price above 500,000 dollars was written down as 500,001. So the most expensive houses were worth more than the data says. A model can never be better than what it learns from.
#
# The score of this project is the share of all differences in price that your model explains. It is called R².

# %% finish: house-prices-1
_order = torch.randperm(len(price), generator=torch.Generator().manual_seed(0))
assert torch.equal(y_test.cpu(), price[_order[:2000]]), "The test set has changed. Run the notebook again from the top."
with torch.no_grad():
    _guess = dollars(model(X_test))
_score = round(1000 * (1 - ((_guess - y_test) ** 2).sum() / ((y_test - y_test.mean()) ** 2).sum()).item())
assert _score >= 740, f"The model explains {_score / 10}% of the differences, and 74% is needed. Run the notebook again from the top."

# %% [markdown]
# ## Want more?
#
# Trees are strong on tables like this one. Try `HistGradientBoostingRegressor` from scikit-learn with the same three sets. Who wins, and which one would you have to explain to a buyer?
