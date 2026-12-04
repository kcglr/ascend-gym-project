# The bosses' loops (motion/): each boss's painting, moving as a video model moved it.
#
# The model was given the painting as both the first and the last frame of a 5 s clip (art/motion-prompts.md). The clip
# is 560 x 752 and does not come back exactly to where it began, so it is not shown as it is. Each loop is made one of
# two ways (motion/motion.json says which):
#
#   added   For a boss whose clip only breathes (light, smoke, mist, motes): the sharp painting, plus each frame's change
#           from the clip's own first frame. The change is smoothed over three frames against the clip's compression
#           flicker, and kept only where the clip really moves, so the rest is the painting itself, sharp and still.
#   clip    For a boss whose clip moves shapes (pages that turn, claws, a hand of glass): the clip itself, tinted once to
#           the painting's colour. Adding a moving shape's change to the painting would draw it twice.
#
# Both: the place of the clip on the painting is found first (`find`); the last second is crossfaded into the first, so
# the loop has no seam (96 frames, 4 s at 24 fps); it is written as HEVC tagged hvc1 (what an iPhone plays), with no
# sound track, at the painting's 960 x 1280.
#
# Needs ffmpeg with libx265, Python 3 with numpy and Pillow. Inputs: src/<name>.mp4 (the clip), paint/<name>.webp.
#   python3 loops.py find boss-king                      the painting size and offset the clip matches best
#   python3 loops.py added boss-king 568 757 8 5         writes out/boss-king.mp4
#   python3 loops.py clip boss-engine 570 760 10 8       writes out/boss-engine.mp4
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter

CW, CH, FPS, FADE, OW, OH = 560, 752, 24, 24, 960, 1280


def clip(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'src/{name}.mp4', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         stdin=subprocess.DEVNULL, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, CH, CW, 3).astype(np.float32)[:120]


def find(name):
    """The painting resized to W x H with the clip cut from it at (dx, dy): the size and place that differ least."""
    g0 = clip(name)[0].mean(2)
    P = Image.open(f'paint/{name}.webp').convert('RGB')
    best = None
    for W in range(548, 581, 2):
        H = round(W * OH / OW)
        g = np.asarray(P.resize((W, H), Image.LANCZOS), np.float32).mean(2)
        for dx in range(W - CW + 1):
            for dy in range(H - CH + 1):
                d = float(np.abs(g[dy:dy + CH:4, dx:dx + CW:4] - g0[::4, ::4]).mean())
                if best is None or d < best[0]: best = (d, W, H, dx, dy)
    return best


def loop(frames):
    """96 frames from 120: from 1 s in, with the last second crossfaded into the first, so the end meets the start."""
    n = len(frames)
    return [frames[j + FADE] for j in range(n - 2 * FADE)] + [(1 - (k + 1) / FADE) * frames[n - FADE + k] + ((k + 1) / FADE) * frames[k] for k in range(FADE)]


def blur(a, r):
    return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32)


def make(how, name, W, H, dx, dy):
    F = clip(name)
    P = np.asarray(Image.open(f'paint/{name}.webp').convert('RGB').resize((OW, OH), Image.LANCZOS), np.float32)
    X0, Y0 = round(dx * 960 / W), round(dy * 1280 / H)
    VW, VH = min(OW - X0, round(CW * 960 / W)), min(OH - Y0, round(CH * 1280 / H))
    size = lambda a: np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((VW, VH), Image.BICUBIC), np.float32)
    if how == 'added':
        S = F.copy(); S[1:-1] = (F[:-2] + 2 * F[1:-1] + F[2:]) / 4
        L = loop(S - S[0])
        R = blur(np.stack(L).mean(3).std(0) * 10, 3) / 10                      # how much each point changes over the loop
        t = np.clip((R - 1.0) / (2.0 - 1.0), 0, 1); M = blur(t * t * (3 - 2 * t) * 255, 4) / 255
        frames = []
        for d in L:   # the change is carried at half a step of light per level, so it fits in eight bits around grey
            up = (size(d * M[..., None] * 2 + 128) - 128) / 2
            O = P.copy(); O[Y0:Y0 + VH, X0:X0 + VW] += up; frames.append(O)
    else:
        tint = (P[Y0:Y0 + VH, X0:X0 + VW] - size(F[0])).reshape(-1, 3).mean(0)  # one tint: a local one would carry the painting's shapes
        frames = []
        for f in loop(F):
            O = P.copy(); O[Y0:Y0 + VH, X0:X0 + VW] = size(f) + tint; frames.append(O)
    os.makedirs('out', exist_ok=True)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', str(FPS), '-i', '-',
                            '-an', '-c:v', 'libx265', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p', '-tag:v', 'hvc1',
                            '-x265-params', 'log-level=error:keyint=240:min-keyint=240', '-movflags', '+faststart', f'out/{name}.mp4'],
                           stdin=subprocess.PIPE)
    for O in frames: enc.stdin.write(np.clip(O, 0, 255).astype(np.uint8).tobytes())
    enc.stdin.close(); enc.wait()
    return os.path.getsize(f'out/{name}.mp4')


if __name__ == '__main__':
    if sys.argv[1] == 'find': print(sys.argv[2], find(sys.argv[2]))
    else: print(sys.argv[2], make(sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])))
