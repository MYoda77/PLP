# gpu
# %% [markdown]
# # Your own image recogniser
#
# This notebook belongs to the last project of the level, **An image recogniser that explains itself**. You train a network on 50,000 colour photos, and then you find out why it makes its mistakes.
#
# @howto
# - This one really needs a graphics card. Look at the first line that the next cell prints. If it says "the processor", choose **Runtime, Change runtime type** and a GPU. When Colab has none free, try again in a few hours. Without one, the training takes an hour or more.

# %%
import matplotlib.pyplot as plt
import torch
from torch import nn
from torchvision.datasets import CIFAR10

device = "cuda" if torch.cuda.is_available() else "cpu"
print("Running on", "a graphics card" if device == "cuda" else "the processor")

# the same file as on the site of its makers, from a faster place. PyTorch compares its checksum
CIFAR10.url = "https://storage.googleapis.com/tensorflow/tf-keras-datasets/cifar-10-python.tar.gz"
train_set, test_set = CIFAR10("data", train=True, download=True), CIFAR10("data", train=False, download=True)
names = train_set.classes


def prepare(data):
    X = torch.tensor(data.data).permute(0, 3, 1, 2).float().to(device) / 255
    return X, torch.tensor(data.targets).to(device)


X_all, y_all = prepare(train_set)
X_test, y_test = prepare(test_set)
mean, spread = X_all.mean(dim=(0, 2, 3), keepdim=True), X_all.std(dim=(0, 2, 3), keepdim=True)
X_all, X_test = (X_all - mean) / spread, (X_test - mean) / spread
X_train, y_train, X_valid, y_valid = X_all[:45_000], y_all[:45_000], X_all[45_000:], y_all[45_000:]


def show(ax, picture, title=""):
    ax.imshow((picture * spread[0] + mean[0]).clamp(0, 1).permute(1, 2, 0).cpu())
    ax.set_title(title, fontsize=9)
    ax.axis("off")


fig, axes = plt.subplots(2, 8, figsize=(13, 3.8))
for ax, picture, label in zip(axes.flat, X_train, y_train):
    show(ax, picture, names[label])
plt.show()

# %% [markdown]
# The photos are only 32 by 32 dots. You have 45,000 to learn from, 5,000 to make choices with, and 10,000 for the very end.
#
# ## Task 1: vary the photos
#
# Write `vary(X, most=4)` for a batch of the shape (number, 3, 32, 32). It returns a batch in which:
#
# - about half of the photos are mirrored from left to right, chosen by chance
# - the whole batch is shifted by a random number of dots, from `-most` to `most`, both down and to the right, with zeros in the empty space. One shift for the whole batch is good enough, because each batch gets another one.
#
# You have written both parts before: `shift` in the lesson about data, and `vary` in the one about overfitting.

# %%
def vary(X, most=4):
    #+ # your code
    #+ pass
    #<
    which = torch.rand(len(X), 1, 1, 1, device=X.device) < 0.5
    X = torch.where(which, X.flip(3), X)
    down, right = torch.randint(-most, most + 1, (2,)).tolist()
    return nn.functional.pad(X, (right, -right, down, -down))
    #>

# %% check: Check task 1
torch.manual_seed(0)
_x = X_train[:200]
_v = vary(_x)
assert _v is not None, "vary returns nothing yet."
assert _v.shape == _x.shape, f"The shape changed from {tuple(_x.shape)} to {tuple(_v.shape)}."
_n = vary(_x, most=0)
_same, _mirror = (_n == _x).flatten(1).all(dim=1), (_n == _x.flip(3)).flatten(1).all(dim=1)
assert (_same | _mirror).all(), "With most=0, each photo should be itself or its mirror image."
assert 0.35 < _mirror.float().mean() < 0.65, f"{_mirror.float().mean():.0%} of the photos are mirrored. It should be about half."
_places = set()
for _ in range(60):
    _one = torch.zeros(1, 3, 32, 32, device=device)
    _one[:, :, 16, 15:17] = 1    # looks the same in a mirror
    _where = vary(_one)[0, 0].nonzero()
    assert len(_where) == 2, "Dots disappeared or came back on the other side, though the shift was small."
    _places.add((_where[0, 0].item() - 16, _where[0, 1].item() - 15))
assert all(abs(a) <= 4 and abs(b) <= 4 for a, b in _places), "Some shifts are larger than 4 dots."
assert min(a for a, _ in _places) < 0 < max(a for a, _ in _places) and min(b for _, b in _places) < 0 < max(b for _, b in _places), "In 60 tries it should shift up and down, and left and right."
print("Good! On to task 2.")

# %% [markdown]
# ## Task 2: a shortcut
#
# Deep networks were hard to train, until people gave the numbers a shortcut: a block calculates a correction, and adds it to what came in. `x + correction(x)`. The gradient can then flow straight through the plus sign, all the way to the first layer. This is a residual block, the heart of a ResNet, and of every language model too.
#
# Finish the class `Residual(channels)`. Its correction is twice: `Conv2d` with a kernel of 3, a padding of 1 and `bias=False`, `BatchNorm2d`, `ReLU`. The number of channels stays the same.

# %%
def layer(channels_in, channels_out):
    return nn.Sequential(nn.Conv2d(channels_in, channels_out, 3, padding=1, bias=False), nn.BatchNorm2d(channels_out), nn.ReLU())


class Residual(nn.Module):
    def __init__(self, channels):
        super().__init__()
        #+ # your code. You may use layer(channels_in, channels_out)
        #<
        self.correction = nn.Sequential(layer(channels, channels), layer(channels, channels))
        #>

    def forward(self, x):
        #+ # your code
        #+ pass
        #<
        return x + self.correction(x)
        #>

# %% check: Check task 2
_r = Residual(8)
_x = torch.randn(2, 8, 10, 10)
_o = _r(_x)
assert _o is not None, "forward returns nothing yet."
assert _o.shape == _x.shape, f"The shape changed from {tuple(_x.shape)} to {tuple(_o.shape)}."
_count = sum(p.numel() for p in _r.parameters())
assert _count == 1_184, f"Residual(8) has {_count:,} weights. With two layers it should have 1,184."
with torch.no_grad():
    for _p in _r.parameters():
        _p.zero_()
assert torch.allclose(_r(_x), _x), "When all weights are 0, the correction is 0, and what comes out should be exactly what went in."
print("Good! On to task 3.")

# %%
class Recogniser(nn.Module):
    def __init__(self):
        super().__init__()
        self.body = nn.Sequential(
            layer(3, 32),
            layer(32, 64), nn.MaxPool2d(2), Residual(64),
            layer(64, 128), nn.MaxPool2d(2),
            layer(128, 256), nn.MaxPool2d(2), Residual(256),
        )
        self.last = nn.Linear(256, 10)

    def forward(self, x):
        return self.last(self.body(x).amax(dim=(2, 3))) * 0.125    # a softer start


def scores_of(model, X):
    model.eval()
    with torch.no_grad():
        return torch.cat([model(part) for part in X.split(500)])


def accuracy(model, X, y):
    return (scores_of(model, X).argmax(dim=1) == y).float().mean().item()

# %% [markdown]
# ## Task 3: the training
#
# Write `train(model, epochs)`, with all you have learned. After each round, print the number of the round and `accuracy(model, X_valid, y_valid)`. Return the model.
#
# This recipe works well:
#
# - random batches of 256 photos, and leave out a last batch that is not full
# - `vary` for each batch, during training only
# - `torch.optim.SGD(model.parameters(), lr=0.1, momentum=0.9, weight_decay=5e-4, nesterov=True)`
# - `torch.optim.lr_scheduler.OneCycleLR(optimizer, max_lr=0.4, total_steps=...)`, with `schedule.step()` after each batch: it starts slowly, goes fast, and ends with tiny steps
# - `cross_entropy(..., label_smoothing=0.1)`, so that the network does not get too sure of itself
# - `model.train()` at the start of each round, because `accuracy` calls `model.eval()`

# %%
def train(model, epochs):
    #+ # your code
    #+ pass
    #<
    size = 256
    optimizer = torch.optim.SGD(model.parameters(), lr=0.1, momentum=0.9, weight_decay=5e-4, nesterov=True)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, max_lr=0.4, total_steps=epochs * (len(X_train) // size))
    for epoch in range(epochs):
        model.train()
        order = torch.randperm(len(X_train), device=device)
        for start in range(0, len(order) - size + 1, size):
            batch = order[start : start + size]
            loss = nn.functional.cross_entropy(model(vary(X_train[batch])), y_train[batch], label_smoothing=0.1)
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
            schedule.step()
        print(f"round {epoch + 1}: {accuracy(model, X_valid, y_valid):.1%} of the validation photos right")
    return model
    #>


torch.manual_seed(0)
model = train(Recogniser().to(device), 12)

# %% check: Check task 3
assert isinstance(model, nn.Module), "train should return the model."
_right = accuracy(model, X_valid, y_valid)
assert _right >= 0.85, f"{_right:.1%} of the validation photos are right. It should be at least 85%. Compare your training with the recipe, line by line."
print(f"Good! {_right:.1%} of the validation photos are right.")

# %% [markdown]
# ## Which things does it mix up?
#
# A row for each real thing, and a column for what the network says. Everything beside the diagonal is a mistake.

# %%
guess = scores_of(model, X_valid).argmax(dim=1)
mixed = torch.zeros(10, 10, dtype=torch.int64)
for real, said in zip(y_valid.tolist(), guess.tolist()):
    mixed[real, said] += 1

plt.figure(figsize=(7, 6))
plt.imshow(mixed.float().fill_diagonal_(0), cmap="Reds")
for row in range(10):
    for column in range(10):
        plt.text(column, row, mixed[row, column].item(), ha="center", va="center", fontsize=8)
plt.xticks(range(10), names, rotation=45, ha="right")
plt.yticks(range(10), names)
plt.xlabel("what the network says")
plt.ylabel("what it is")
plt.show()

# %% [markdown]
# ## Task 4: what is it looking at?
#
# Cover a part of the photo, and ask again. If the network suddenly doubts, that part was important.
#
# Write `important(model, picture, label, patch=8, step=4)`, for one photo of the shape (3, 32, 32). Put a grey square of `patch` by `patch` dots (just zeros, for that is the average colour) at each place, `step` dots further each time, as long as it fits. Return a table on the CPU with one number for each place of the square: the chance of `label` without a square, minus the chance with it. The rows go down, and the columns go right. For the standard sizes, that is 7 by 7.
#
# Useful: make all covered photos first, with `picture.clone()`, stack them, and send them through `scores_of` in one go.

# %%
def important(model, picture, label, patch=8, step=4):
    #+ # your code
    #+ pass
    #<
    places = range(0, picture.shape[-1] - patch + 1, step)
    covered = [picture]
    for top in places:
        for left in places:
            copy = picture.clone()
            copy[:, top : top + patch, left : left + patch] = 0
            covered.append(copy)
    chances = scores_of(model, torch.stack(covered)).softmax(dim=1)[:, label]
    return (chances[0] - chances[1:]).reshape(len(places), len(places)).cpu()
    #>

# %% check: Check task 4
class _Corner(nn.Module):
    def forward(self, x):
        light = x[:, :, 4:8, 24:28].mean(dim=(1, 2, 3))    # looks only at one small place
        return torch.stack([light, torch.zeros_like(light)], dim=1)


_p = torch.ones(3, 32, 32, device=device) * 3
_m = important(_Corner(), _p, 0)
assert _m is not None, "important returns nothing yet."
assert _m.shape == (7, 7), f"The table has the shape {tuple(_m.shape)}. It should be (7, 7)."
assert _m.device.type == "cpu", "Return the table on the CPU, with .cpu()."
assert (_p == 3).all(), "The photo itself was changed. Work on copies."
_hot = (_m > 0.4).nonzero().tolist()
assert _hot == [[0, 5], [0, 6], [1, 5], [1, 6]], f"This test model only looks near the top right corner, at rows 4 to 8 and columns 24 to 28. Your table says that these places matter: {_hot}."
assert abs(_m[1, 6].item() - 0.4526) < 0.01, f"Covering that corner should lower the chance by 0.45, and I got {_m[1, 6]:.2f}. Subtract the chance with the square from the one without it."
print("Good! Now look at its mistakes.")

# %%
chances = scores_of(model, X_valid).softmax(dim=1)
sure, guess = chances.max(dim=1)
wrong = (guess != y_valid).nonzero().flatten()
worst = wrong[sure[wrong].argsort(descending=True)][:8].tolist()

fig, axes = plt.subplots(2, 8, figsize=(15, 4.4))
for column, i in enumerate(worst):
    show(axes[0, column], X_valid[i], f"says {names[guess[i]]}\nis {names[y_valid[i]]}")
    show(axes[1, column], X_valid[i])
    heat = important(model, X_valid[i], guess[i].item())
    axes[1, column].imshow(heat, cmap="hot", alpha=0.55, extent=(0, 32, 32, 0), interpolation="bilinear", vmin=0)
plt.show()

# %% [markdown]
# In the second row, the light places are what the network used for its answer. Is it looking at the animal, or at the grass around it? Some of these photos may even have a wrong label.
#
# ## Your report
#
# A number without an explanation is half a result. Write three sentences for yourself, or for the README on your GitHub page. How good is it? What does it mix up most, and why? What would you try next?

# %% finish: image-recogniser-1
_score = round(accuracy(model, X_test, y_test) * 1000)
assert len(X_test) == 10_000, "The test photos have changed. Run the notebook again from the top."
assert _score >= 840, f"The network gets {_score / 10}% of the test photos right, and 84% is needed. Train a few rounds more."

# %% [markdown]
# ## Want more?
#
# Save the model, and let it look at your own photos: make them 32 by 32 dots, and subtract the same average. Or train for 30 rounds, and see how close you get to 94%.
