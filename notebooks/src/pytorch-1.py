# %% [markdown]
# # Teach a network to see clothes
#
# This notebook belongs to the lesson **Your first model in PyTorch**. You write three small pieces of code, and train a real network with them.
#
# - Run a cell with **Shift + Enter**. Go from top to bottom, and leave none out.
# - Colab may warn that Google did not write this notebook. That is right: choose **Run anyway**.
# - Want to keep your work? Choose **File, Save a copy in Drive**.
# - This network is small, so it needs no graphics card. Curious? Choose **Runtime, Change runtime type** and a GPU. If Colab has none free, go back to CPU.
#
# You write code where it says `# your code`, and run the check below it.

# %%
import matplotlib.pyplot as plt
import torch
from torch import nn
from torchvision.datasets import FashionMNIST

torch.manual_seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"
print("PyTorch", torch.__version__, "runs on", "a graphics card" if device == "cuda" else "the processor")

train_set = FashionMNIST("data", train=True, download=True)
test_set = FashionMNIST("data", train=False, download=True)
names = train_set.classes
print(len(train_set), "pictures to learn from, and", len(test_set), "to test with")

# %% [markdown]
# Each picture is 28 by 28 dots, with a number from 0 (black) to 255 (white).

# %%
fig, axes = plt.subplots(2, 6, figsize=(10, 4))
for ax, picture, label in zip(axes.flat, train_set.data, train_set.targets):
    ax.imshow(picture, cmap="gray")
    ax.set_title(names[label])
    ax.axis("off")
plt.show()

# %% [markdown]
# ## A tensor remembers
#
# In the Expert level you built the class `Value`, which finds gradients by walking back. A tensor with `requires_grad=True` does the same. Work out the answers yourself before you run the cell: what are the gradients of `a * b + a * a`?

# %%
a = torch.tensor(3.0, requires_grad=True)
b = torch.tensor(2.0, requires_grad=True)
f = a * b + a * a
f.backward()
print(a.grad, b.grad)

# %% [markdown]
# ## Task 1: prepare the pictures
#
# A network learns best from small numbers, and our first layer wants one long row for each picture. Write `prepare(pictures)`. It gets a tensor of the shape (number, 28, 28) with whole numbers, and returns one of the shape (number, 784) with decimals from 0 to 1, on `device`.
#
# Useful: `.float()`, `.flatten(1)`, which leaves the first dimension alone, and `.to(device)`.

# %%
def prepare(pictures):
    #+ # your code
    #+ pass
    #<
    return pictures.float().flatten(1).to(device) / 255
    #>

# %% check: Check task 1
_made = prepare(train_set.data[:5])
assert _made is not None, "prepare returns nothing yet."
assert _made.shape == (5, 784), f"Five pictures gave the shape {tuple(_made.shape)}. It should be (5, 784)."
assert _made.dtype == torch.float32, f"The numbers have the type {_made.dtype}. Use .float()."
assert 0.5 < _made.max() <= 1, f"The largest number is {_made.max():.2f}. Divide by 255."
assert _made.device.type == device, f"The result is on {_made.device.type}, but the model will be on {device}."
print("Good! On to task 2.")

# %%
X_train, y_train = prepare(train_set.data), train_set.targets.to(device)
X_test, y_test = prepare(test_set.data), test_set.targets.to(device)

# %% [markdown]
# ## Task 2: the network
#
# Finish the class. It needs two layers: from 784 to 128 numbers, and from 128 to 10, one for each kind of clothes. Between them goes `torch.relu`. Return the scores of the last layer as they are. The softmax is already inside the loss.
#
# Useful: `nn.Linear(from, to)`.

# %%
class Net(nn.Module):
    def __init__(self):
        super().__init__()
        #+ # your code
        #<
        self.first = nn.Linear(784, 128)
        self.last = nn.Linear(128, 10)
        #>

    def forward(self, x):
        #+ # your code
        #+ pass
        #<
        return self.last(torch.relu(self.first(x)))
        #>

# %% check: Check task 2
_net = Net().to(device)
_count = sum(p.numel() for p in _net.parameters())
assert _count == 101_770, f"The network has {_count:,} weights. With layers from 784 to 128 and from 128 to 10, it should have 101,770."
_scores = _net(X_train[:7])
assert _scores is not None, "forward returns nothing yet."
assert _scores.shape == (7, 10), f"Seven pictures gave the shape {tuple(_scores.shape)}. It should be (7, 10)."
assert not torch.allclose(_scores.sum(1), torch.ones(7, device=device), atol=1e-3), "The scores add up to 1. Leave out the softmax."
_hook = _net(X_train[:50]) + _net(-X_train[:50]) - 2 * _net(torch.zeros(50, 784, device=device))
assert _hook.abs().max() > 1e-3, "The network is just one straight line. Put torch.relu between the layers."
print("Good! On to task 3.")

# %% [markdown]
# ## Task 3: the five lines
#
# Write one round of training. `X[order[start : start + size]]` gives you a random batch of pictures, and `y` works the same way. For each batch, do the five steps of the lesson: predict, loss, clear, walk back, step.
#
# Useful: `nn.functional.cross_entropy(scores, labels)`.

# %%
def train_epoch(model, optimizer, X, y, size=128):
    """Go through all pictures once, and return the average loss."""
    order = torch.randperm(len(X), device=X.device)
    total = 0.0
    for start in range(0, len(X), size):
        batch = order[start : start + size]
        #+ # your code: the five lines. Call the loss `loss`
        #<
        scores = model(X[batch])
        loss = nn.functional.cross_entropy(scores, y[batch])
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        #>
        total += loss.item() * len(batch)
    return total / len(X)

# %% check: Check task 3
_net = Net().to(device)
_before = [p.detach().clone() for p in _net.parameters()]
for _p in _net.parameters():
    _p.grad = torch.full_like(_p, 1000.0)
try:
    train_epoch(_net, torch.optim.SGD(_net.parameters(), lr=1e-4), X_train[:100], y_train[:100])
except UnboundLocalError:
    raise AssertionError("There is no loss yet. Write the five lines first.") from None
_moved = max((p - q).abs().max().item() for p, q in zip(_net.parameters(), _before))
assert _moved < 0.05, "Old gradients are still counted. Clear them with optimizer.zero_grad() before loss.backward()."
torch.manual_seed(1)
_net = Net().to(device)
_optimizer = torch.optim.Adam(_net.parameters(), lr=0.001)
_losses = [train_epoch(_net, _optimizer, X_train[:2000], y_train[:2000]) for _ in range(5)]
assert _losses[-1] < _losses[0] * 0.6, f"The loss went from {_losses[0]:.2f} to {_losses[-1]:.2f}. It should fall much faster. Are all five steps there, in the right order?"
print("Good! Now train the real one.")

# %% [markdown]
# ## Train it
#
# Now all 60,000 pictures, ten times. After each round, the network is tested on pictures that it has never seen. Look at the last column: that is the honest number.

# %%
def accuracy(model, X, y):
    with torch.no_grad():
        return (model(X).argmax(dim=1) == y).float().mean().item()


torch.manual_seed(0)
model = Net().to(device)
optimizer = torch.optim.Adam(model.parameters(), lr=0.001)
for epoch in range(1, 11):
    loss = train_epoch(model, optimizer, X_train, y_train)
    print(f"round {epoch}: loss {loss:.3f}, known pictures {accuracy(model, X_train, y_train):.1%}, new pictures {accuracy(model, X_test, y_test):.1%}")

# %% [markdown]
# ## Look at its mistakes
#
# Never stop at the number. Which mistakes does it make, and would you have made them too?

# %%
with torch.no_grad():
    chances = model(X_test).softmax(dim=1)
sure, guess = chances.max(dim=1)
wrong = (guess != y_test).nonzero().flatten()
worst = wrong[sure[wrong].argsort(descending=True)][:12].cpu()

fig, axes = plt.subplots(2, 6, figsize=(12, 5))
for ax, i in zip(axes.flat, worst):
    ax.imshow(test_set.data[i], cmap="gray")
    ax.set_title(f"says {names[guess[i]]}\nis {names[y_test[i]]}", fontsize=9)
    ax.axis("off")
plt.show()

# %% check: Get your code for the app
_score = round(accuracy(model, X_test, y_test) * 1000)
assert len(X_test) == 10_000 and torch.equal(X_test, prepare(FashionMNIST("data", train=False).data)), "The test pictures have changed. Run the notebook again from the top."
assert _score >= 850, f"Your network gets {_score / 10}% right, and 85% is needed. Train a few rounds more."
_sum = 7
for _letter in f"pytorch-1:{_score}":
    _sum = (_sum * 31 + ord(_letter)) % 46656
print(f"Well done! {_score / 10}% right on new pictures.")
print(f"Type this code in the lesson:  {_score}-{_sum:04x}")

# %% [markdown]
# ## Want more?
#
# Change one thing at a time, and write down what happens: 512 instead of 128 numbers in the middle, a third layer, `lr=0.01`, or 30 rounds. At which point do the known pictures still get better, but the new ones do not?
