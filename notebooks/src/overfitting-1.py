# %% [markdown]
# # Learn, but not by heart
#
# This notebook belongs to the lesson **Learn, but not by heart**. A large network gets only 1,000 pictures. You stop it from learning them by heart.
#
# @howto

# %%
import matplotlib.pyplot as plt
import torch
from torch import nn
from torchvision.datasets import FashionMNIST

device = "cuda" if torch.cuda.is_available() else "cpu"
train_set, test_set = FashionMNIST("data", train=True, download=True), FashionMNIST("data", train=False, download=True)


def prepare(data, first, last):
    return data.data[first:last].float().flatten(1).to(device) / 255, data.targets[first:last].to(device)


X_train, y_train = prepare(train_set, 0, 1_000)
X_valid, y_valid = prepare(train_set, 50_000, 55_000)
X_test, y_test = prepare(test_set, 0, 10_000)
print(len(X_train), "pictures to learn from")

# %% [markdown]
# ## See the problem
#
# This network has more than a million weights for a thousand pictures. Look at what happens to the two lines.

# %%
def losses(model, X, y):
    model.eval()
    with torch.no_grad():
        scores = model(X)
        return nn.functional.cross_entropy(scores, y).item(), (scores.argmax(dim=1) == y).float().mean().item()


def train(model, optimizer, epochs=60, size=50, change=lambda X: X):
    history = []
    for _ in range(epochs):
        model.train()
        order = torch.randperm(len(X_train), device=device)
        for start in range(0, len(order), size):
            batch = order[start : start + size]
            loss = nn.functional.cross_entropy(model(change(X_train[batch])), y_train[batch])
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
        history.append((losses(model, X_train, y_train)[0], *losses(model, X_valid, y_valid)))
    return history


def show(title, history):
    known, new, right = zip(*history)
    plt.figure(figsize=(6, 3))
    plt.plot(known, label="known pictures")
    plt.plot(new, label="new pictures")
    plt.xlabel("round")
    plt.ylabel("loss")
    plt.title(f"{title}: {right[-1]:.1%} of new pictures right")
    plt.ylim(0, 2)
    plt.legend()
    plt.show()


torch.manual_seed(0)
model = nn.Sequential(nn.Linear(784, 1024), nn.ReLU(), nn.Linear(1024, 512), nn.ReLU(), nn.Linear(512, 10)).to(device)
before = train(model, torch.optim.Adam(model.parameters(), lr=0.001))
show("without any brake", before)

# %% [markdown]
# The loss on known pictures goes to 0. On new pictures it first falls, and then climbs: the network gets more and more sure of its mistakes. That is overfitting.
#
# ## Task 1: dropout
#
# Dropout switches off random numbers during training, each with a chance of `p`. No neuron can count on another one, so the network has to spread its knowledge.
#
# Finish `forward`.
#
# - During training (`self.training` is `True`): make each number 0 with a chance of `p`, and divide the others by `1 - p`, so that the average stays the same.
# - Otherwise return `x` as it is. When it counts, everybody plays.
#
# Useful: `torch.rand_like(x)` gives random numbers from 0 to 1 in the same shape. Do not use `nn.Dropout` here. After this you may.

# %%
class Dropout(nn.Module):
    def __init__(self, p=0.5):
        super().__init__()
        self.p = p

    def forward(self, x):
        #+ # your code
        #+ pass
        #<
        if not self.training:
            return x
        return x * (torch.rand_like(x) >= self.p) / (1 - self.p)
        #>

# %% check: Check task 1
torch.manual_seed(0)
_layer, _x = Dropout(0.3), torch.ones(200, 500, device=device)
_out = _layer(_x)
assert _out is not None, "forward returns nothing yet."
_zero = (_out == 0).float().mean().item()
assert abs(_zero - 0.3) < 0.02, f"With p = 0.3, {_zero:.0%} became 0. It should be about 30%."
assert abs(_out.mean().item() - 1) < 0.02, f"The average went from 1 to {_out.mean().item():.2f}. Divide what is left by 1 - p."
assert not torch.equal(_out, _layer(_x)), "Two calls switched off exactly the same numbers. Draw new ones each time."
assert ((_out == 0).float().mean(dim=0) < 1).all() and ((_out == 0).float().mean(dim=1) < 1).all(), "Whole rows or columns are 0. Draw a random number for each number in x."
_layer.eval()
assert torch.equal(_layer(_x), _x), "After model.eval() nothing may be switched off. Look at self.training."
print("Good! On to task 2.")

# %% [markdown]
# ## Task 2: keep the weights small
#
# Weight decay pulls each weight a little towards 0 in every step. A weight then only stays large if the examples keep asking for it. The biases do not need it: they only move the result up or down.
#
# Write `make_optimizer(model, rate, decay)`. It returns a `torch.optim.AdamW` with two groups of parameters: those with two or more dimensions get `weight_decay=decay`, and the others get `weight_decay=0`.
#
# Useful: `torch.optim.AdamW([{"params": [...], "weight_decay": ...}, {...}], lr=rate)`, `model.parameters()`, `p.dim()`.

# %%
def make_optimizer(model, rate, decay):
    #+ # your code
    #+ pass
    #<
    tables = [p for p in model.parameters() if p.dim() >= 2]
    others = [p for p in model.parameters() if p.dim() < 2]
    return torch.optim.AdamW([{"params": tables, "weight_decay": decay}, {"params": others, "weight_decay": 0}], lr=rate)
    #>

# %% check: Check task 2
_net = nn.Sequential(nn.Linear(4, 3), nn.LayerNorm(3), nn.Linear(3, 2))
_opt = make_optimizer(_net, 0.02, 0.3)
assert isinstance(_opt, torch.optim.AdamW), "make_optimizer should return a torch.optim.AdamW."
_found = {id(p): g for g in _opt.param_groups for p in g["params"]}
for _n, _p in _net.named_parameters():
    assert id(_p) in _found, f"The parameter {_n} is in no group, so it would never learn."
    _want = 0.3 if _p.dim() >= 2 else 0
    assert _found[id(_p)]["weight_decay"] == _want, f"{_n}, with the shape {tuple(_p.shape)}, has a weight decay of {_found[id(_p)]['weight_decay']}. It should be {_want}."
    assert _found[id(_p)]["lr"] == 0.02, "The learning rate should be the one that was given."
print("Good! On to task 3.")

# %% [markdown]
# ## Task 3: vary the pictures
#
# The best brake is more examples, and variation makes them out of nothing. Write `vary(X)`, for a batch of the shape (number, 784). Mirror about half of the pictures from left to right, a random half each time. A mirrored shirt is still a shirt.
#
# Useful: `X.reshape(-1, 28, 28)`, `.flip(2)` mirrors from left to right, `torch.where(which, a, b)` takes from `a` where `which` is true. `which` needs the shape (number, 1, 1), and `torch.rand(len(X), 1, 1, device=X.device) < 0.5` gives you that.

# %%
def vary(X):
    #+ # your code
    #+ pass
    #<
    pictures = X.reshape(-1, 28, 28)
    which = torch.rand(len(X), 1, 1, device=X.device) < 0.5
    return torch.where(which, pictures.flip(2), pictures).flatten(1)
    #>

# %% check: Check task 3
torch.manual_seed(0)
_x = X_valid[:400]
_v = vary(_x)
assert _v is not None, "vary returns nothing yet."
assert _v.shape == _x.shape, f"The shape changed from {tuple(_x.shape)} to {tuple(_v.shape)}. Flatten the pictures again at the end."
_same = (_v == _x).all(dim=1)
_mirror = (_v == _x.reshape(-1, 28, 28).flip(2).flatten(1)).all(dim=1)
assert (_same | _mirror).all(), "Some pictures are neither the original nor its mirror image. Is it left to right, and not upside down?"
assert 0.4 < _mirror.float().mean() < 0.6, f"{_mirror.float().mean():.0%} of the pictures are mirrored. It should be about half."
print("Good! Now put them together.")

# %% [markdown]
# ## All brakes together

# %%
torch.manual_seed(0)
model = nn.Sequential(
    Dropout(0.2), nn.Linear(784, 1024), nn.ReLU(), Dropout(0.5), nn.Linear(1024, 512), nn.ReLU(), Dropout(0.5), nn.Linear(512, 10)
).to(device)
after = train(model, make_optimizer(model, 0.001, 0.05), change=vary)
show("with three brakes", after)
print(f"loss on new pictures: {before[-1][1]:.2f} before, and {after[-1][1]:.2f} now")

# %% [markdown]
# The line of the known pictures now ends higher, and that is fine. What counts is the other one: it no longer climbs. The share of right answers hardly changes, but the network is far less sure of its mistakes. For many more right answers, you need more pictures. No brake can replace those.

# %% finish: overfitting-1
_loss, _right = losses(model, X_test, y_test)
_score = round(_right * 1000)
assert _score >= 780, f"The network gets {_score / 10}% of the test pictures right, and 78% is needed. Run the notebook again from the top."
assert _loss < 1, f"The loss on the test pictures is {_loss:.2f}, so it is still far too sure of its mistakes. Use all three brakes."

# %% [markdown]
# ## Want more?
#
# Take out one brake at a time, and see which one matters most. Then give the network 10,000 pictures without any brake. What does that tell you about the value of data?
