# %% [markdown]
# # Feed a model your own files
#
# This notebook belongs to the lesson **Feeding a model**. You turn a folder of picture files into batches, and make more examples out of the ones you have.
#
# @howto

# %%
import random
import tarfile
import urllib.request
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import torch
from PIL import Image
from torch import nn
from torch.utils.data import DataLoader, Dataset

torch.manual_seed(0)
random.seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"

url = "https://s3.amazonaws.com/fast-ai-sample/mnist_sample.tgz"
if not Path("mnist_sample").exists():
    urllib.request.urlretrieve(url, "mnist_sample.tgz")
    with tarfile.open("mnist_sample.tgz") as archive:
        archive.extractall(filter="data")
for folder in ("train/3", "train/7", "valid/3", "valid/7"):
    files = sorted(Path("mnist_sample", folder).glob("*.png"))
    print(folder, len(files), "files, such as", files[0].name)

# %% [markdown]
# These are ordinary picture files: handwritten threes and sevens, sorted into folders. Your own photos would look just the same. The name of the folder is the label.

# %% [markdown]
# ## Task 1: a dataset
#
# A dataset answers two questions: how many examples are there, and what is number `i`? It does not load everything at once. It opens a file only when somebody asks for it, so a million photos are no problem.
#
# Finish the class `Digits(folder)`, for a folder such as `mnist_sample/train`.
#
# - `__init__` makes a sorted list of all png files in the subfolders `3` and `7`, without opening them.
# - `__len__` returns how many there are.
# - `__getitem__(i)` returns two things: a tensor of the shape (1, 28, 28) with decimals from 0 to 1, and the label, 0 for a three and 1 for a seven.
#
# Useful: `sorted(Path(folder).glob("*/*.png"))`, `path.parent.name`, `np.array(Image.open(path))`, `torch.tensor(...)`.

# %%
class Digits(Dataset):
    def __init__(self, folder):
        #+ self.paths = []    # your code
        #<
        self.paths = sorted(Path(folder).glob("*/*.png"))
        #>

    def __len__(self):
        #+ return 0    # your code
        #<
        return len(self.paths)
        #>

    def __getitem__(self, i):
        #+ # your code
        #+ pass
        #<
        path = self.paths[i]
        picture = torch.tensor(np.array(Image.open(path)), dtype=torch.float32) / 255
        return picture[None], int(path.parent.name == "7")
        #>

# %% check: Check task 1
_d = Digits("mnist_sample/train")
assert len(_d) == 12396, f"There are {len(_d)} examples in the dataset. There should be 12,396."
_item = _d[0]
assert isinstance(_item, tuple) and len(_item) == 2, "dataset[0] should give two things: the picture and the label."
_x, _y = _item
assert isinstance(_x, torch.Tensor) and _x.shape == (1, 28, 28), f"The picture has the shape {tuple(getattr(_x, 'shape', ()))}. It should be a tensor of (1, 28, 28). picture[None] adds a dimension."
assert _x.dtype == torch.float32, f"The picture has the type {_x.dtype}. It should be torch.float32."
assert 0.5 < _x.max() <= 1, f"The lightest dot is {_x.max():.2f}. Divide by 255."
assert (_d[0][1], _d[len(_d) - 1][1]) == (0, 1), "The first file is a three, so its label is 0. The last one is a seven, so its label is 1."
print("Good! On to task 2.")

# %% [markdown]
# ## From examples to batches
#
# A `DataLoader` takes a dataset, mixes the order, and stacks the examples into batches. With `num_workers`, other processes read the files while the model calculates.

# %%
train_set, valid_set = Digits("mnist_sample/train"), Digits("mnist_sample/valid")
loader = DataLoader(train_set, batch_size=8, shuffle=True)
pictures, labels = next(iter(loader))
print(pictures.shape, labels)

fig, axes = plt.subplots(1, 8, figsize=(12, 2))
for ax, picture, label in zip(axes, pictures, labels):
    ax.imshow(picture[0], cmap="gray")
    ax.set_title("a seven" if label else "a three")
    ax.axis("off")
plt.show()

# %% [markdown]
# ## Task 2: more examples for free
#
# All these digits sit neatly in the middle. In real life they do not. So we also show the model shifted copies, a different shift each time. This is called data augmentation.
#
# Write `shift(picture, down, right)`. It moves a picture of the shape (1, height, width) by that many dots, and fills the empty space with 0. Negative numbers move up and left. What falls off the edge is gone, and must not come back on the other side.
#
# Useful: `nn.functional.pad(picture, (left, right, top, bottom))` adds zeros at the sides, and negative numbers cut something off.

# %%
def shift(picture, down, right):
    #+ # your code
    #+ pass
    #<
    return nn.functional.pad(picture, (right, -right, down, -down))
    #>


class Shifted(Dataset):
    """The same examples, but each time in a different place."""

    def __init__(self, dataset, most=6):
        self.dataset, self.most = dataset, most

    def __len__(self):
        return len(self.dataset)

    def __getitem__(self, i):
        picture, label = self.dataset[i]
        return shift(picture, random.randint(-self.most, self.most), random.randint(-self.most, self.most)), label

# %% check: Check task 2
_p = torch.arange(1.0, 13).reshape(1, 3, 4)
_s = shift(_p, 1, 2)
assert _s is not None, "shift returns nothing yet."
assert _s.shape == _p.shape, f"The shape changed from {tuple(_p.shape)} to {tuple(_s.shape)}."
assert _s[0].tolist() == [[0, 0, 0, 0], [0, 0, 1, 2], [0, 0, 5, 6]], f"1 down and 2 to the right gave {_s[0].tolist()}. It should be [[0, 0, 0, 0], [0, 0, 1, 2], [0, 0, 5, 6]]."
_s = shift(_p, -1, -1)
assert _s[0].tolist() == [[6, 7, 8, 0], [10, 11, 12, 0], [0, 0, 0, 0]], f"1 up and 1 to the left gave {_s[0].tolist()}. It should be [[6, 7, 8, 0], [10, 11, 12, 0], [0, 0, 0, 0]]."
assert torch.equal(shift(_p, 0, 0), _p), "A shift of 0 and 0 should change nothing."
print("Good! On to task 3.")

# %% [markdown]
# ## Task 3: examples of different lengths
#
# Pictures of one size stack easily. Texts do not, because each has its own length. A `DataLoader` then needs a function that turns a list of examples into one batch.
#
# Write `collate(examples)`. Each example is a tuple `(numbers, label)`, where `numbers` is a tensor with one dimension. Return three tensors:
#
# - all numbers in one table, filled up with 0 at the end, as wide as the longest example of this batch
# - a table of the same shape with `True` where the numbers are real, and `False` where you filled up
# - the labels
#
# The second one is called a mask. Without it a model cannot tell your zeros from real ones.

# %%
def collate(examples):
    #+ # your code
    #+ pass
    #<
    longest = max(len(numbers) for numbers, _ in examples)
    table = torch.zeros(len(examples), longest, dtype=examples[0][0].dtype)
    mask = torch.zeros(len(examples), longest, dtype=torch.bool)
    for row, (numbers, _) in enumerate(examples):
        table[row, : len(numbers)] = numbers
        mask[row, : len(numbers)] = True
    return table, mask, torch.tensor([label for _, label in examples])
    #>

# %% check: Check task 3
_out = collate([(torch.tensor([5, 0, 7]), 1), (torch.tensor([4]), 0)])
assert isinstance(_out, tuple) and len(_out) == 3, "collate should return three tensors: the table, the mask and the labels."
assert _out[0].tolist() == [[5, 0, 7], [4, 0, 0]], f"The table is {_out[0].tolist()}. It should be [[5, 0, 7], [4, 0, 0]]."
assert _out[1].dtype == torch.bool and _out[1].tolist() == [[True, True, True], [True, False, False]], f"The mask is {_out[1].tolist()}. The 0 in the first example is a real one."
assert _out[2].tolist() == [1, 0], f"The labels are {_out[2].tolist()}. They should be [1, 0]."
_words = [(torch.tensor([ord(c) for c in w]), len(w)) for w in ("hi", "hello", "bye", "goodnight")]
assert [tuple(b[0].shape) for b in DataLoader(_words, batch_size=2, collate_fn=collate)] == [(2, 5), (2, 9)], "Each batch should be only as wide as its own longest example."
print("Good! Now see what the shifted digits are worth.")

# %% [markdown]
# ## Does it help?
#
# We train the same small network twice: once on the neat digits, and once on the shifted ones. Then both have to read digits that sit anywhere.

# %%
def train(dataset, rounds=3):
    torch.manual_seed(0)
    model = nn.Sequential(nn.Flatten(), nn.Linear(784, 100), nn.ReLU(), nn.Linear(100, 2)).to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=0.002)
    for _ in range(rounds):
        for pictures, labels in DataLoader(dataset, batch_size=64, shuffle=True):
            loss = nn.functional.cross_entropy(model(pictures.to(device)), labels.to(device))
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
    return model


def accuracy(model, dataset):
    right = 0
    with torch.no_grad():
        for pictures, labels in DataLoader(dataset, batch_size=256):
            right += (model(pictures.to(device)).argmax(dim=1).cpu() == labels).sum().item()
    return right / len(dataset)


random.seed(1)
hard = [Shifted(valid_set)[i] for i in range(len(valid_set))]    # new digits, anywhere in the picture
plain = train(train_set)
better = train(Shifted(train_set))
for name, model in (("trained on neat digits", plain), ("trained on shifted digits", better)):
    print(f"{name}: {accuracy(model, valid_set):.1%} of neat digits right, {accuracy(model, hard):.1%} of digits anywhere")

# %% [markdown]
# Only shift, turn or mirror when the label stays true. A mirrored cat is still a cat, but a mirrored three is no longer a three. And never augment the examples you test with, unless that is what you want to measure, as we did here.

# %% finish: data-1
_score = round(accuracy(better, hard) * 1000)
assert _score >= 900, f"{_score / 10}% of the digits anywhere are right, and 90% is needed. Run the notebook again from the top."

# %% [markdown]
# ## Want more?
#
# Use your own photos. Put them in folders with the name of the label, open them with `Image.open(path).convert("RGB").resize((64, 64))`, and change the class to fit.
