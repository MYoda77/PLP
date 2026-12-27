# %% [markdown]
# # Five broken networks
#
# This notebook belongs to the lesson **Find the bug in a network**. None of these five programs stops with an error. They just learn badly, and you find out why.
#
# @howto
# - Each task has code with one mistake in it. Find it, repair it, and run the check.

# %%
import torch
from torch import nn
from torchvision.datasets import FashionMNIST

device = "cuda" if torch.cuda.is_available() else "cpu"
train_set, test_set = FashionMNIST("data", train=True, download=True), FashionMNIST("data", train=False, download=True)
X_train, y_train = train_set.data[:10_000].float().flatten(1).to(device) / 255, train_set.targets[:10_000].to(device)
X_test, y_test = test_set.data.float().flatten(1).to(device) / 255, test_set.targets.to(device)


def fresh(drop=0.0):
    torch.manual_seed(0)
    return nn.Sequential(nn.Linear(784, 128), nn.ReLU(), nn.Dropout(drop), nn.Linear(128, 10)).to(device)


def accuracy(model, X, y):
    model.eval()
    with torch.no_grad():
        return (model(X).argmax(dim=1) == y).float().mean().item()

# %% [markdown]
# ## The three questions of a doctor
#
# Before you change anything, ask these:
#
# 1. **Is the first loss right?** With 10 classes and no knowledge it should be about 2.3.
# 2. **Can it learn 20 examples by heart?** If not, there is a bug, and more data will not help.
# 3. **Do all layers get gradients?** Look at the size of each one, compared with its weights.
#
# This function answers all three. It gets a model, and a function that does one training step on a batch and returns the loss.

# %%
def doctor(model, step):
    X, y = X_train[:20], y_train[:20]
    losses = [step(model, X, y) for _ in range(200)]
    print(f"first loss {losses[0]:.2f} (healthy: about 2.3), after 200 steps on 20 examples {losses[-1]:.4f} (healthy: near 0)")
    for name, p in model.named_parameters():
        size = "no gradient at all" if p.grad is None else f"{(p.grad.norm() / p.norm()).item():.1e} of the weights"
        print(f"  {name}: {size}")


def make_step(model, rate=0.1):
    optimizer = torch.optim.SGD(model.parameters(), lr=rate)

    def step(model, X, y):
        loss = nn.functional.cross_entropy(model(X), y)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        return loss.item()

    return step


model = fresh()
doctor(model, make_step(model))

# %% [markdown]
# That is a healthy network. Remember what it looks like.
#
# ## Patient 1: it learns slowly, and is never sure
#
# After 200 steps on only 20 examples, the loss is still above 1. Repair `make_model`.

# %%
def make_model():
    torch.manual_seed(0)
    #+ return nn.Sequential(
    #+     nn.Linear(784, 128),
    #+     nn.ReLU(),
    #+     nn.Linear(128, 10),
    #+     nn.Softmax(dim=1),
    #+ ).to(device)
    #<
    return nn.Sequential(
        nn.Linear(784, 128),
        nn.ReLU(),
        nn.Linear(128, 10),
    ).to(device)
    #>


model = make_model()
doctor(model, make_step(model))

# %% check: Check patient 1
_m = make_model()
_s = make_step(_m)
_l = [_s(_m, X_train[:20], y_train[:20]) for _ in range(200)]
assert _l[-1] < 0.1, f"After 200 steps on 20 examples the loss is still {_l[-1]:.2f}. What does cross_entropy do with the scores by itself?"
print("Cured! cross_entropy has a softmax inside, so this network had two.")

# %% [markdown]
# ## Patient 2: it learns, and then goes wild
#
# The loss jumps up and down, and gets worse again. Repair `train_wild`.

# %%
def train_wild(model, X, y, rounds=5):
    optimizer = torch.optim.SGD(model.parameters(), lr=0.1)
    history = []
    for _ in range(rounds):
        for start in range(0, len(X), 100):
            loss = nn.functional.cross_entropy(model(X[start : start + 100]), y[start : start + 100])
            #<
            optimizer.zero_grad()
            #>
            loss.backward()
            optimizer.step()
            history.append(loss.item())
    return history


history = train_wild(fresh(), X_train, y_train)
print("average loss of each round:", [round(sum(history[i : i + 100]) / 100, 2) for i in range(0, 500, 100)])

# %% check: Check patient 2
_h = train_wild(fresh(), X_train, y_train)
assert len(_h) == 500, "Keep the 5 rounds of 100 batches."
_a, _b = sum(_h[:100]) / 100, sum(_h[-100:]) / 100
assert _b < 0.6, f"The average loss of the last round is {_b:.2f}. It should be below 0.6. What is still in .grad from the step before?"
print("Cured! The gradients of all earlier steps were still there.")

# %% [markdown]
# ## Patient 3: it learns 20 examples, but nothing about clothes
#
# The loss falls a little, and the result is no better than a guess. Look closely at how the batches are made in `train_blind`.

# %%
def train_blind(model, X, y, rounds=5):
    optimizer = torch.optim.Adam(model.parameters(), lr=0.001)
    for _ in range(rounds):
        #+ X = X[torch.randperm(len(X), device=X.device)]
        #+ y = y[torch.randperm(len(y), device=y.device)]
        #<
        order = torch.randperm(len(X), device=X.device)
        X, y = X[order], y[order]
        #>
        for start in range(0, len(X), 100):
            loss = nn.functional.cross_entropy(model(X[start : start + 100]), y[start : start + 100])
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
    return model


print(f"{accuracy(train_blind(fresh(), X_train, y_train), X_test, y_test):.1%} right")

# %% check: Check patient 3
_r = accuracy(train_blind(fresh(), X_train, y_train), X_test, y_test)
assert _r > 0.75, f"It gets {_r:.1%} right, and it should be more than 75%. Does each picture still have its own label after mixing?"
print("Cured! The pictures and the labels were mixed in two different orders.")

# %% [markdown]
# ## Patient 4: another answer each time
#
# This model is trained well. But `predict` gives other answers each time you ask, and they are worse than they should be. Repair it.

# %%
def predict(model, X):
    #+ model.train()
    #<
    model.eval()
    #>
    with torch.no_grad():
        return model(X).argmax(dim=1)


trained = train_blind(fresh(drop=0.8), X_train, y_train, rounds=8)
for _ in range(3):
    print(f"{(predict(trained, X_test) == y_test).float().mean():.1%} right")

# %% check: Check patient 4
_p = [predict(trained, X_test) for _ in range(2)]
assert torch.equal(*_p), "Two calls still give different answers. Which layer of the network throws dice?"
print("Cured! Dropout was still switching off neurons. model.eval() stops that.")

# %% [markdown]
# ## Patient 5: a layer that never learns
#
# This network has a layer in the middle that stays as it was. The doctor shows which one, so look at the names with "no gradient at all". Repair the class.

# %%
class Deep(nn.Module):
    def __init__(self):
        super().__init__()
        self.first = nn.Linear(784, 128)
        self.middle = nn.Linear(128, 128)
        self.last = nn.Linear(128, 10)

    def forward(self, x):
        x = torch.relu(self.first(x))
        #+ with torch.no_grad():
        #+     extra = torch.relu(self.middle(x))
        #<
        extra = torch.relu(self.middle(x))
        #>
        return self.last(x + extra)


torch.manual_seed(0)
model = Deep().to(device)
doctor(model, make_step(model, rate=0.05))

# %% check: Check patient 5
_m = Deep().to(device)
nn.functional.cross_entropy(_m(X_train[:50]), y_train[:50]).backward()
_none = [n for n, p in _m.named_parameters() if p.grad is None or p.grad.abs().max() == 0]
assert not _none, f"These get no gradient: {', '.join(_none)}. What does no_grad do?"
with torch.no_grad():
    _x = torch.relu(_m.first(X_train[:5]))
    assert torch.allclose(_m(X_train[:5]), _m.last(_x + torch.relu(_m.middle(_x))), atol=1e-4), "The calculation itself was right. Only let the gradients through."
print("Cured! Inside no_grad, PyTorch does not remember the calculation, so nothing can flow back.")

# %% [markdown]
# ## All cured
#
# In the last cell, a network with all your repairs learns from 10,000 pictures.

# %% finish: network-bugs-1
_m = train_blind(make_model(), X_train, y_train, rounds=10)
_score = round((predict(_m, X_test) == y_test).float().mean().item() * 1000)
assert torch.equal(predict(trained, X_test), predict(trained, X_test)) and "middle.weight" in dict(Deep().named_parameters()), "Repair all five patients first."
_d = Deep().to(device)
_d(X_train[:50]).sum().backward()
assert _d.middle.weight.grad is not None, "Patient 5 is still ill."
_h = train_wild(fresh(), X_train, y_train)
assert sum(_h[-100:]) / 100 < 0.6, "Patient 2 is still ill."
assert _score >= 820, f"The network gets {_score / 10}% right, and 82% is needed. Are all five patients cured?"

# %% [markdown]
# ## Want more?
#
# Keep `doctor` for your own projects, and run it before each long training. It takes a second, and it can save you a night.
