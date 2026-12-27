# gpu
# %% [markdown]
# # Build a network that sees
#
# This notebook belongs to the lesson **Networks that see**. You build a convolutional network, and it beats everything you have made so far for the same clothes.
#
# @howto
# - This notebook asks for a graphics card. If Colab has none free, it also works without one, in about five minutes.

# %%
import matplotlib.pyplot as plt
import torch
from torch import nn
from torchvision.datasets import FashionMNIST

torch.manual_seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"
print("Running on", "a graphics card" if device == "cuda" else "the processor")

train_set, test_set = FashionMNIST("data", train=True, download=True), FashionMNIST("data", train=False, download=True)


def prepare(data):
    return data.data[:, None].float().to(device) / 255, data.targets.to(device)


X_train, y_train = prepare(train_set)
X_test, y_test = prepare(test_set)
print(X_train.shape, "is (number, channels, height, width)")

# %% [markdown]
# ## One filter, by hand
#
# A filter of 3 by 3 slides over the picture. This one lights up where the left is lighter than the right.

# %%
edge = torch.tensor([[1.0, 0, -1], [2, 0, -2], [1, 0, -1]], device=device).reshape(1, 1, 3, 3)
found = nn.functional.conv2d(X_train[:5], edge, padding=1)
fig, axes = plt.subplots(2, 5, figsize=(10, 4))
for i in range(5):
    axes[0, i].imshow(X_train[i, 0].cpu(), cmap="gray")
    axes[1, i].imshow(found[i, 0].cpu(), cmap="RdBu")
for ax in axes.flat:
    ax.axis("off")
plt.show()

# %% [markdown]
# ## Task 1: how large is the result?
#
# Most errors in such networks are about sizes. Write `size_after(size, kernel, stride=1, padding=0)`. It returns the width of the result, for a picture of the width `size`.
#
# The padding adds dots on both sides. The kernel starts at the left, and moves `stride` dots at a time, as long as it still fits completely. How many places is that?

# %%
def size_after(size, kernel, stride=1, padding=0):
    #+ # your code
    #+ pass
    #<
    return (size + 2 * padding - kernel) // stride + 1
    #>

# %% check: Check task 1
for _s, _k, _st, _p in ((28, 3, 1, 0), (28, 3, 1, 1), (28, 2, 2, 0), (28, 5, 2, 2), (7, 3, 2, 0), (224, 7, 2, 3)):
    _want = nn.functional.conv2d(torch.zeros(1, 1, _s, _s), torch.zeros(1, 1, _k, _k), stride=_st, padding=_p).shape[-1]
    _got = size_after(_s, _k, _st, _p)
    assert _got == _want, f"size {_s}, kernel {_k}, stride {_st} and padding {_p} gave {_got}. PyTorch makes {_want}."
print("Good! On to task 2.")

# %% [markdown]
# ## Task 2: a block
#
# Such networks are built from blocks that look alike. Write `block(channels_in, channels_out)`. It returns an `nn.Sequential` with four layers, in this order:
#
# 1. `nn.Conv2d` with a kernel of 3 and a padding of 1, so that the picture keeps its size. Give it `bias=False`, because the next layer has one of its own.
# 2. `nn.BatchNorm2d`
# 3. `nn.ReLU`
# 4. `nn.MaxPool2d(2)`, which halves the height and the width.

# %%
def block(channels_in, channels_out):
    #+ # your code
    #+ pass
    #<
    return nn.Sequential(
        nn.Conv2d(channels_in, channels_out, 3, padding=1, bias=False),
        nn.BatchNorm2d(channels_out),
        nn.ReLU(),
        nn.MaxPool2d(2),
    )
    #>

# %% check: Check task 2
_b = block(3, 8)
assert isinstance(_b, nn.Sequential), "block should return an nn.Sequential."
assert [type(l).__name__ for l in _b] == ["Conv2d", "BatchNorm2d", "ReLU", "MaxPool2d"], f"The layers are {[type(l).__name__ for l in _b]}. They should be Conv2d, BatchNorm2d, ReLU and MaxPool2d."
_o = _b(torch.randn(2, 3, 28, 28))
assert _o.shape == (2, 8, 14, 14), f"Pictures of 3 by 28 by 28 became {tuple(_o.shape[1:])}. It should be (8, 14, 14)."
assert _b[0].bias is None, "Give the Conv2d bias=False."
print("Good! On to task 3.")

# %% [markdown]
# ## Task 3: the network
#
# Finish the class. Use three blocks: from 1 to 32 channels, from 32 to 64, and from 64 to 128. The picture shrinks from 28 to 14, 7 and 3 dots. Then comes the average over height and width, so that 128 numbers are left for each picture. A last `nn.Linear` turns those into 10 scores.
#
# Useful: `x.mean(dim=(2, 3))`.

# %%
class Cnn(nn.Module):
    def __init__(self):
        super().__init__()
        #+ # your code
        #<
        self.blocks = nn.Sequential(block(1, 32), block(32, 64), block(64, 128))
        self.last = nn.Linear(128, 10)
        #>

    def forward(self, x):
        #+ # your code
        #+ pass
        #<
        return self.last(self.blocks(x).mean(dim=(2, 3)))
        #>

# %% check: Check task 3
_net = Cnn().to(device)
_count = sum(p.numel() for p in _net.parameters())
assert _count == 94_186, f"The network has {_count:,} weights. With three blocks and one Linear layer it should have 94,186."
_o = _net(X_train[:4])
assert _o is not None, "forward returns nothing yet."
assert _o.shape == (4, 10), f"Four pictures gave the shape {tuple(_o.shape)}. It should be (4, 10)."
print("Good! It has fewer weights than the network of your first PyTorch lesson. Now train it.")

# %%
def accuracy(model, X, y):
    model.eval()
    with torch.no_grad():
        right = sum((model(X[i : i + 500]).argmax(dim=1) == y[i : i + 500]).sum().item() for i in range(0, len(X), 500))
    return right / len(X)


torch.manual_seed(0)
model = Cnn().to(device)
epochs, size = (10, 128) if device == "cuda" else (4, 128)
optimizer = torch.optim.AdamW(model.parameters(), lr=0.003)
schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, 0.01, total_steps=epochs * (len(X_train) // size))
for epoch in range(epochs):
    model.train()
    order = torch.randperm(len(X_train), device=device)
    for start in range(0, len(order) - size + 1, size):
        batch = order[start : start + size]
        loss = nn.functional.cross_entropy(model(X_train[batch]), y_train[batch])
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        schedule.step()
    print(f"round {epoch + 1}: {accuracy(model, X_test, y_test):.1%} of new pictures right")

# %% [markdown]
# ## What do the filters see?
#
# Nobody told the network which filters to use. These are the answers of the first block to one shoe: some filters look for edges, others for surfaces.

# %%
with torch.no_grad():
    maps = model.blocks[0](X_test[:1])[0].cpu() if hasattr(model, "blocks") else None
if maps is not None:
    fig, axes = plt.subplots(2, 8, figsize=(12, 3.2))
    for ax, one in zip(axes.flat, maps):
        ax.imshow(one, cmap="gray")
        ax.axis("off")
    plt.show()

# %% finish: convolutions-1
_score = round(accuracy(model, X_test, y_test) * 1000)
assert _score >= 890, f"The network gets {_score / 10}% of the new pictures right, and 89% is needed. Train a few rounds more."

# %% [markdown]
# ## Want more?
#
# Add `vary` from the lesson about overfitting, and train longer. How close do you get to 94%?
