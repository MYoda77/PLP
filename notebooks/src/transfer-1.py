# gpu
# %% [markdown]
# # Stand on the shoulders of others
#
# This notebook belongs to the lesson **Borrow a trained network**. You teach a network five kinds of flowers with only 100 photos of each. That works because it has seen a million other photos before.
#
# @howto
# - This notebook asks for a graphics card. If Colab has none free, it also works without one, in about ten minutes.

# %%
import tarfile
import urllib.request
from pathlib import Path

import matplotlib.pyplot as plt
import torch
from PIL import Image
from torch import nn
from torchvision import transforms
from torchvision.models import resnet18

torch.manual_seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"
print("Running on", "a graphics card" if device == "cuda" else "the processor")

url = "https://storage.googleapis.com/download.tensorflow.org/example_images/flower_photos.tgz"
if not Path("flower_photos").exists():
    urllib.request.urlretrieve(url, "flower_photos.tgz")
    with tarfile.open("flower_photos.tgz") as archive:
        archive.extractall(filter="data")
names = sorted(folder.name for folder in Path("flower_photos").iterdir() if folder.is_dir())
print(names)

# %% [markdown]
# The network wants photos of 224 by 224 dots, with the colours on the same scale as when it was trained. Those six numbers belong to the network. We take 100 photos of each flower to learn from, and 100 others to test with.

# %%
look = transforms.Compose([
    transforms.Resize(236),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])


def photos(first, last):
    pictures, labels = [], []
    for label, name in enumerate(names):
        for path in sorted(Path("flower_photos", name).glob("*.jpg"))[first:last]:
            pictures.append(look(Image.open(path).convert("RGB")))
            labels.append(label)
    return torch.stack(pictures), torch.tensor(labels)


X_train, y_train = photos(0, 100)
X_test, y_test = photos(100, 200)
print(X_train.shape, X_test.shape)

fig, axes = plt.subplots(1, 5, figsize=(12, 3))
for ax, i in zip(axes, range(0, 500, 100)):
    ax.imshow((X_train[i].permute(1, 2, 0) * 0.226 + 0.45).clamp(0, 1))
    ax.set_title(names[y_train[i]])
    ax.axis("off")
plt.show()

# %% [markdown]
# ## A network with experience
#
# ResNet-18 learned to tell 1,000 things apart, from 1.3 million photos. Its last layer, `fc`, gives the 1,000 scores. Everything before that turns a photo into 512 numbers that describe what is in it.

# %%
def experienced():
    model = resnet18()
    weights = "https://github.com/huggingface/pytorch-image-models/releases/download/v0.1-rsb-weights/resnet18_a1_0-d63eafa0.pth"
    model.load_state_dict(torch.hub.load_state_dict_from_url(weights, map_location="cpu"))
    return model


model = experienced()
print("last layer:", model.fc)
print(f"{sum(p.numel() for p in model.parameters()):,} weights")

# %% [markdown]
# ## Task 1: freeze it, and give it a new end
#
# Write `adapt(model, classes)`. It freezes all weights, with `requires_grad = False`, and then puts a new `nn.Linear` in the place of `model.fc`, from as many numbers as the old one took to `classes` scores. A new layer wants gradients by itself. Return the model.
#
# Useful: `model.parameters()`, `model.fc.in_features`.

# %%
def adapt(model, classes):
    #+ # your code
    #+ pass
    #<
    for parameter in model.parameters():
        parameter.requires_grad = False
    model.fc = nn.Linear(model.fc.in_features, classes)
    return model
    #>

# %% check: Check task 1
_m = adapt(resnet18(), 5)
assert _m is not None, "adapt returns nothing yet."
assert isinstance(_m.fc, nn.Linear) and (_m.fc.in_features, _m.fc.out_features) == (512, 5), f"The last layer is {_m.fc}. It should go from 512 to 5."
_free = [n for n, p in _m.named_parameters() if p.requires_grad]
assert _free == ["fc.weight", "fc.bias"], f"{len(_free)} tensors can still learn. It should be 2, those of the new layer. Freeze first, and then put the new layer in."
print("Good! On to task 2.")

# %% [markdown]
# ## Task 2: look only once
#
# The frozen part gives the same 512 numbers for a photo each time. So calculate them once, and train the last layer on those numbers. That turns minutes into a second.
#
# Write `describe(model, X, size=50)`. It sends the photos through the network in batches of `size`, without the last layer, and returns one tensor of the shape (number, 512) on `device`.
#
# - Use `model.eval()`, so that the BatchNorm layers use what they learned and not this batch.
# - Use `torch.no_grad()`, because nothing is learned here.
# - `nn.Identity()` is a layer that does nothing. Put it in the place of `model.fc` for a moment, and put the real one back afterwards.
# - Send each batch to `device`, and join the results with `torch.cat`.

# %%
def describe(model, X, size=50):
    #+ # your code
    #+ pass
    #<
    model.eval()
    last, model.fc = model.fc, nn.Identity()
    with torch.no_grad():
        parts = [model(X[i : i + size].to(device)) for i in range(0, len(X), size)]
    model.fc = last
    return torch.cat(parts)
    #>

# %% check: Check task 2
model = adapt(experienced(), 5).to(device)
_mean = model.bn1.running_mean.clone()
_f = describe(model, X_train[:7], size=3)
assert _f is not None, "describe returns nothing yet."
assert _f.shape == (7, 512), f"Seven photos gave the shape {tuple(_f.shape)}. It should be (7, 512)."
assert not _f.requires_grad, "The result still wants gradients. Use torch.no_grad()."
assert torch.equal(_mean, model.bn1.running_mean), "The network changed while it looked. Call model.eval() first."
assert isinstance(model.fc, nn.Linear), "The last layer is gone. Put it back at the end."
assert torch.allclose(_f[:2], describe(model, X_train[:2]), atol=1e-3), "The same photo gives other numbers in another batch. Call model.eval() first."
print("Good! Now teach it flowers.")

# %%
F_train, F_test = describe(model, X_train), describe(model, X_test)
y_train, y_test = y_train.to(device), y_test.to(device)

torch.manual_seed(0)
optimizer = torch.optim.AdamW(model.fc.parameters(), lr=0.003, weight_decay=0.05)
for step in range(300):
    loss = nn.functional.cross_entropy(model.fc(F_train), y_train)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()


def accuracy(model, X, y):
    model.eval()
    with torch.no_grad():
        guesses = torch.cat([model(X[i : i + 50].to(device)).argmax(dim=1) for i in range(0, len(X), 50)])
    return (guesses == y).float().mean().item()


only_last = accuracy(model, X_test, y_test)
print(f"only the last layer trained: {only_last:.1%} of new photos right")

# %% [markdown]
# ## Task 3: careful steps for the rest
#
# Now the last layer knows flowers, let the end of the network adjust a little too. The old weights are good already, so they take small steps. The new layer may take larger ones.
#
# Write `two_speeds(model, slow, fast)`. It lets the weights of `model.layer4` learn again, and returns a `torch.optim.AdamW` with two groups: those of `model.layer4` with the learning rate `slow`, and those of `model.fc` with `fast`.

# %%
def two_speeds(model, slow, fast):
    #+ # your code
    #+ pass
    #<
    for parameter in model.layer4.parameters():
        parameter.requires_grad = True
    return torch.optim.AdamW([
        {"params": model.layer4.parameters(), "lr": slow},
        {"params": model.fc.parameters(), "lr": fast},
    ])
    #>

# %% check: Check task 3
_m = adapt(resnet18(), 5)
_o = two_speeds(_m, 0.001, 0.02)
assert isinstance(_o, torch.optim.AdamW), "two_speeds should return a torch.optim.AdamW."
_rate = {id(p): g["lr"] for g in _o.param_groups for p in g["params"]}
assert all(p.requires_grad for p in _m.layer4.parameters()), "The weights of layer4 are still frozen."
assert not any(p.requires_grad for p in _m.layer3.parameters()), "layer3 should stay frozen."
assert all(_rate.get(id(p)) == 0.001 for p in _m.layer4.parameters()), "The weights of layer4 should have the slow learning rate."
assert all(_rate.get(id(p)) == 0.02 for p in _m.fc.parameters()), "The last layer should have the fast learning rate."
print("Good! Now adjust the network.")

# %%
torch.manual_seed(0)
optimizer = two_speeds(model, 0.0001, 0.0005)
for epoch in range(4):
    model.eval()    # the BatchNorm layers keep what they know
    order = torch.randperm(len(X_train))
    for start in range(0, len(order), 25):
        batch = order[start : start + 25]
        pictures = X_train[batch]
        if torch.rand(1) < 0.5:
            pictures = pictures.flip(3)    # mirrored flowers are flowers too
        loss = nn.functional.cross_entropy(model(pictures.to(device)), y_train[batch.to(device)])
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
    print(f"round {epoch + 1}: {accuracy(model, X_test, y_test):.1%} of new photos right")

# %% [markdown]
# Compare that with the number before task 3. With 500 test photos, a difference of one or two percent is only luck. So here the careful steps hardly matter: with 100 photos of each kind, the last layer does the work. With thousands of photos, or pictures that look very different, such as X-rays, they matter a lot. That is why you always write down the simple result first.
#
# ## Where does it go wrong?

# %%
with torch.no_grad():
    guesses = torch.cat([model(X_test[i : i + 50].to(device)).argmax(dim=1) for i in range(0, 500, 50)])
wrong = (guesses != y_test).nonzero().flatten().cpu()
wrong = wrong[torch.randperm(len(wrong))[:10]]
fig, axes = plt.subplots(2, 5, figsize=(12, 5.5))
for ax in axes.flat:
    ax.axis("off")
for ax, i in zip(axes.flat, wrong):
    ax.imshow((X_test[i].permute(1, 2, 0) * 0.226 + 0.45).clamp(0, 1))
    ax.set_title(f"says {names[guesses[i]]}\nis {names[y_test[i]]}", fontsize=9)
plt.show()

# %% finish: transfer-1
_score = round(accuracy(model, X_test, y_test) * 1000)
assert _score >= 800, f"The network gets {_score / 10}% of the new photos right, and 80% is needed. Run the notebook again from the top."

# %% [markdown]
# ## Want more?
#
# Use your own photos: a folder for each kind, with 50 photos or more. Change `names`, `photos` and the number of classes. The flower photos come from people who shared them under a Creative Commons licence, and their names are in `LICENSE.txt` in the folder.
