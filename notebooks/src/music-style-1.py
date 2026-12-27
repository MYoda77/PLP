# %% [markdown]
# # Name that style
#
# This notebook belongs to the project **What music is this?** You turn sound into pictures, and a network learns to hear the difference between techno, rock, a waltz and a lullaby.
#
# @howto
# - Turn on your speakers. The music is made by a small program below, so there is no licence to worry about, and we can make as much as we like.

# %%
import math

import matplotlib.pyplot as plt
import torch
from IPython.display import Audio, display
from torch import nn

device = "cuda" if torch.cuda.is_available() else "cpu"
RATE = 8000     # measurements of the sound in a second
SECONDS = 3
styles = ["techno", "rock", "waltz", "lullaby"]

# %% [markdown]
# ## A small band
#
# You do not have to read this cell. It plays a drum, a guitar and a music box, and puts them together in four styles. Each piece gets its own speed, key, tune and noise.

# %%
def note(pitch, length, dice, kind="soft"):
    """One tone. A pitch of 0 is an A of 220 Hz, and each step is a semitone."""
    t = torch.arange(int(length * RATE)) / RATE
    wave = 2 * math.pi * 220 * 2 ** (pitch / 12) * t
    if kind == "soft":
        return (wave.sin() + 0.3 * (2 * wave).sin()) * (-3 * t).exp()
    if kind == "bass":
        return sum((n * wave / 4).sin() / n for n in range(1, 8)) * (-6 * t).exp()
    fifth = (wave * 1.498 / 2).sin()
    return (4 * ((wave / 2).sin() + fifth)).tanh() * (-1.5 * t).exp()    # an electric guitar


def drum(kind, dice):
    t = torch.arange(int(0.2 * RATE)) / RATE
    noise = torch.randn(len(t), generator=dice)
    if kind == "kick":
        return (2 * math.pi * (50 * t - 6 * (-25 * t).exp())).sin() * (-14 * t).exp() * 1.6
    return noise * (-(60 if kind == "hat" else 18) * t).exp() * (0.4 if kind == "hat" else 0.9)


def play(style, seed):
    dice = torch.Generator().manual_seed(seed)

    def pick(low, high):
        return low + (high - low) * torch.rand(1, generator=dice).item()

    def choose(options):
        return options[torch.randint(len(options), (1,), generator=dice).item()]

    sound = torch.zeros((SECONDS + 3) * RATE)

    def add(at, wave, loud=1.0):
        start = int(at * RATE)
        if start < len(sound):
            piece = wave[: len(sound) - start]
            sound[start : start + len(piece)] += loud * piece

    beat = 60 / {"techno": pick(115, 145), "rock": pick(100, 150), "waltz": pick(110, 180), "lullaby": pick(60, 100)}[style]
    key, scale = choose(range(-5, 7)), [0, 2, 4, 5, 7, 9, 11, 12]
    for n in range(int((SECONDS + 2) / beat)):
        at = n * beat
        if style == "techno":
            add(at, drum("kick", dice))
            add(at + beat / 2, drum("hat", dice))
            for part in range(4):
                add(at + part * beat / 4, note(key + choose([0, 0, 3, 7, 10]), beat / 4, dice, "bass"), 0.5)
        elif style == "rock":
            add(at, drum("snare" if n % 2 else "kick", dice))
            for part in range(2):
                add(at + part * beat / 2, drum("hat", dice))
                add(at + part * beat / 2, note(key + (n // 4 % 3) * 5, beat / 2, dice, "guitar"), 0.4)
        elif style == "waltz":
            add(at, note(key - 12 if n % 3 == 0 else key + choose([4, 7]), beat, dice), 0.9 if n % 3 == 0 else 0.4)
            add(at, note(key + 12 + choose(scale), beat, dice), 0.5)
        else:
            add(at, note(key + 12 + choose(scale[:6]), 2 * beat, dice), 0.6)
            if n % 4 == 0:
                add(at, note(key, 4 * beat, dice), 0.5)
    start = int(pick(0, 2) * RATE)
    sound = sound[start : start + SECONDS * RATE]
    sound = sound / sound.abs().max() * pick(0.3, 1)
    return sound + torch.randn(len(sound), generator=dice) * pick(0.005, 0.05)


for style in styles:
    print(style)
    display(Audio(play(style, 1), rate=RATE))

# %% [markdown]
# ## Task 1: from sound to picture
#
# A sound is a long row of numbers, and hard to learn from. Musicians do not write it down like that either: they write which tones sound at which moment. We can do the same. Cut the sound into short pieces, and measure for each piece how strong each tone is. That gives a picture, called a spectrogram, with time from left to right and the pitch from bottom to top.
#
# Write `picture(sounds)`. It gets a tensor of the shape (number, measurements), and returns one of (number, 1, tones, moments).
#
# 1. `torch.stft(sounds, n_fft=256, hop_length=128, window=torch.hann_window(256, device=sounds.device), return_complex=True)` gives complex numbers.
# 2. `.abs()` makes them strengths.
# 3. Ears hear in steps of times and not of plus, so take the logarithm: `(strength + 0.001).log()`.
# 4. Bring each picture to an average of 0 and a spread of 1, with its own average and spread. Then loud and soft music look alike.
# 5. Add the dimension for the channel.

# %%
def picture(sounds):
    #+ # your code
    #+ pass
    #<
    window = torch.hann_window(256, device=sounds.device)
    strength = torch.stft(sounds, n_fft=256, hop_length=128, window=window, return_complex=True).abs()
    logs = (strength + 0.001).log()
    logs = (logs - logs.mean(dim=(1, 2), keepdim=True)) / logs.std(dim=(1, 2), keepdim=True)
    return logs[:, None]
    #>

# %% check: Check task 1
_t = torch.arange(SECONDS * RATE) / RATE
_s = torch.stack([(2 * math.pi * 1000 * _t).sin(), 0.1 * (2 * math.pi * 2000 * _t).sin()])
_p = picture(_s)
assert _p is not None, "picture returns nothing yet."
assert not _p.is_complex(), "The result still has complex numbers. Use .abs()."
assert _p.shape == (2, 1, 129, 188), f"Two sounds of 3 seconds gave the shape {tuple(_p.shape)}. It should be (2, 1, 129, 188)."
assert _p.mean(dim=(1, 2, 3)).abs().max() < 1e-3 and (_p.std(dim=(1, 2, 3)) - 1).abs().max() < 1e-2, "Each picture should have an average of 0 and a spread of 1, its own."
_top = _p[:, 0, :, 90].argmax(dim=1).tolist()
assert _top == [32, 64], f"Tones of 1000 and 2000 Hz are strongest in rows {_top}. They should be in rows 32 and 64."
_raw = torch.stft(_s, 256, 128, window=torch.hann_window(256), return_complex=True).abs()
_log = (_raw + 0.001).log()
_log = (_log - _log.mean(dim=(1, 2), keepdim=True)) / _log.std(dim=(1, 2), keepdim=True)
assert torch.allclose(_p[:, 0], _log, atol=1e-3), "The numbers are different from mine. Did you take the logarithm of strength + 0.001?"
print("Good! On to task 2.")

# %%
fig, axes = plt.subplots(1, 4, figsize=(15, 3.5))
for ax, style in zip(axes, styles):
    ax.imshow(picture(play(style, 1)[None])[0, 0], origin="lower", aspect="auto", extent=[0, SECONDS, 0, RATE / 2])
    ax.set_title(style)
    ax.set_xlabel("seconds")
axes[0].set_ylabel("Hz")
plt.show()

# %% [markdown]
# You can see the drums as standing stripes, and the tones as lying ones. Now 1,600 pieces to learn from, and 400 new ones to test with. This takes about a minute.

# %%
def concert(first, last):
    pieces = [(play(style, seed), label) for seed in range(first, last) for label, style in enumerate(styles)]
    return torch.stack([sound for sound, _ in pieces]).to(device), torch.tensor([label for _, label in pieces], device=device)


S_train, y_train = concert(1000, 1400)
S_test, y_test = concert(5000, 5100)
print(S_train.shape, S_test.shape)

# %% [markdown]
# ## Task 2: a network that listens
#
# Now it is a picture, you can use what you know about pictures. Write `make_listener()`. It returns a convolutional network that turns (number, 1, 129, 188) into (number, 4). It is up to you how. It must have fewer than 200,000 weights, and a good start is three or four blocks of `Conv2d`, `BatchNorm2d`, `ReLU` and `MaxPool2d(2)`, then the average over height and width, and a `Linear`.
#
# Useful: `nn.AdaptiveAvgPool2d(1)` followed by `nn.Flatten()` takes that average inside an `nn.Sequential`.

# %%
def make_listener():
    #+ # your code
    #+ pass
    #<
    layers, sizes = [], [1, 16, 32, 64, 64]
    for a, b in zip(sizes, sizes[1:]):
        layers += [nn.Conv2d(a, b, 3, padding=1, bias=False), nn.BatchNorm2d(b), nn.ReLU(), nn.MaxPool2d(2)]
    return nn.Sequential(*layers, nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(64, 4))
    #>

# %% check: Check task 2
_net = make_listener()
assert isinstance(_net, nn.Module), "make_listener should return a model."
_o = _net(torch.randn(3, 1, 129, 188))
assert _o.shape == (3, 4), f"Three pictures gave the shape {tuple(_o.shape)}. It should be (3, 4)."
_count = sum(p.numel() for p in _net.parameters())
assert _count < 200_000, f"The network has {_count:,} weights. Stay below 200,000."
print("Good! On to task 3.")

# %% [markdown]
# ## Task 3: train it
#
# Write `train(model, S, y, epochs)`: random batches of 32, `picture(...)` for each batch, and the five steps. Use the optimizer and the learning rate you like. Return the model.
#
# To make it strong, you may vary the sounds: other loudness, more noise, or a small part made silent.

# %%
def train(model, S, y, epochs):
    #+ # your code
    #+ pass
    #<
    optimizer = torch.optim.AdamW(model.parameters(), lr=0.002)
    model.train()
    for epoch in range(epochs):
        total = 0
        for batch in torch.randperm(len(S), device=S.device).split(32):
            loss = nn.functional.cross_entropy(model(picture(S[batch])), y[batch])
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
            total += loss.item() * len(batch)
        print(f"round {epoch + 1}: loss {total / len(S):.3f}")
    return model
    #>


def listen(model, S):
    model.eval()
    with torch.no_grad():
        return torch.cat([model(picture(part)) for part in S.split(50)])


torch.manual_seed(0)
model = train(make_listener().to(device), S_train, y_train, 4)

# %% check: Check task 3
assert isinstance(model, nn.Module), "train should return the model."
_right = (listen(model, S_test).argmax(dim=1) == y_test).float().mean().item()
assert _right >= 0.9, f"{_right:.1%} of the new pieces are right. It should be at least 90%. Do all five steps happen for each batch?"
print(f"Good! {_right:.1%} of the new pieces are right.")

# %% [markdown]
# ## Now something it does not know
#
# How does it do with a piece that is half a waltz and half techno? A model always gives an answer, also when no answer is right. Look at the chances.

# %%
mix = play("waltz", 9001) + 0.7 * play("techno", 9002)
display(Audio(mix, rate=RATE))
for style, chance in zip(styles, listen(model, mix[None].to(device)).softmax(dim=1)[0].tolist()):
    print(f"{style}: {chance:.1%}")

# %% finish: music-style-1
_S, _y = concert(7000, 7050)    # pieces that nobody has heard yet
_score = round((listen(model, _S).argmax(dim=1) == _y).float().mean().item() * 1000)
assert _score >= 900, f"{_score / 10}% of 200 brand new pieces are right, and 90% is needed. Train a few rounds more."

# %% [markdown]
# ## Want more?
#
# This band is neat, and real music is not. Take your own recordings, cut them into pieces of 3 seconds with `torchaudio` or `librosa`, and train again. Keep all pieces of one song together, in the training set or in the test set. Otherwise the network recognises the song, and not the style.
