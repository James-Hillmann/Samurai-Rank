"""Pack or unpack the character art.

The game loads assets/samurai.pak instead of loose pictures, so the ByteBox and
CraftPix art is not sitting in the repo as files anyone can download on their own.
Inside the pack each picture keeps the path the game asks for, such as
assets/samurai/idle.webp or assets/fighters/kit/attack1.png.

  python3 tools/pack_art.py unpack FOLDER  write the pictures to FOLDER (samurai/, fighters/...)
  python3 tools/pack_art.py pack FOLDER    pack everything under FOLDER into assets/samurai.pak
  python3 tools/pack_art.py godot          write the art into godot-src/art (painted/ and fighters/)

To change the art: unpack to a folder outside the repo, edit, pack, delete the folder.
Keep unpacked copies out of git. The pack is lightly scrambled, not encrypted.
"""
import json, os, struct, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAK = os.path.join(ROOT, 'assets', 'samurai.pak')
MAGIC = b'SRPK1\n'


def scramble(data, start):
    return bytes(b ^ (((start + i) * 131 + 7) & 255) ^ 0x5A for i, b in enumerate(data))


def pack(folder):
    files, blob = {}, bytearray()
    for dirpath, _, names in sorted(os.walk(folder)):
        for name in sorted(names):
            if not name.endswith(('.webp', '.png')):
                continue
            path = os.path.join(dirpath, name)
            rel = os.path.relpath(path, folder).replace(os.sep, '/')
            raw = open(path, 'rb').read()
            files['assets/' + rel] = [len(blob), len(raw)]
            blob += scramble(raw, len(blob))
    head = json.dumps({'files': files}).encode()
    with open(PAK, 'wb') as f:
        f.write(MAGIC + struct.pack('>I', len(head)) + head + bytes(blob))
    print('packed', len(files), 'pictures into', PAK)


def read():
    d = open(PAK, 'rb').read()
    assert d[:6] == MAGIC, 'not a Samurai Rank pack'
    hl = struct.unpack('>I', d[6:10])[0]
    files = json.loads(d[10:10 + hl])['files']
    base = 10 + hl
    for key, (o, n) in files.items():
        yield key[len('assets/'):], scramble(d[base + o:base + o + n], o)


def unpack(folder):
    for rel, data in read():
        path = os.path.join(folder, *rel.split('/'))
        os.makedirs(os.path.dirname(path), exist_ok=True)
        open(path, 'wb').write(data)
    print('wrote the pictures to', folder)


def godot():
    art = os.path.join(ROOT, 'godot-src', 'art')
    out = os.path.join(art, 'painted')
    os.makedirs(out, exist_ok=True)
    for rel, data in read():
        if rel.startswith('samurai/'):
            name = rel.split('/')[-1].replace('-groups.webp', '_g.webp')
            open(os.path.join(out, name), 'wb').write(data)
        elif rel.startswith('fighters/'):
            path = os.path.join(art, *rel.split('/'))
            os.makedirs(os.path.dirname(path), exist_ok=True)
            open(path, 'wb').write(data)
    print('wrote the samurai and rival frames to', art)


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'pack' and len(sys.argv) > 2:
        pack(sys.argv[2])
    elif cmd == 'unpack' and len(sys.argv) > 2:
        unpack(sys.argv[2])
    elif cmd == 'godot':
        godot()
    else:
        print(__doc__)
