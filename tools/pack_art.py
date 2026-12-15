"""Pack or unpack the samurai sprite sheets.

The game loads assets/samurai.pak instead of loose pictures, so the ByteBox art
is not sitting in the repo as files anyone can download on their own.

  python3 tools/pack_art.py pack FOLDER    pack FOLDER/*.webp into assets/samurai.pak
  python3 tools/pack_art.py unpack FOLDER  write the pictures out to FOLDER (for editing)
  python3 tools/pack_art.py godot          write them into godot-src/art/painted for Godot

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
    for name in sorted(os.listdir(folder)):
        if not name.endswith('.webp'):
            continue
        raw = open(os.path.join(folder, name), 'rb').read()
        files['assets/samurai/' + name] = [len(blob), len(raw)]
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
        yield os.path.basename(key), scramble(d[base + o:base + o + n], o)


def unpack(folder, godot=False):
    os.makedirs(folder, exist_ok=True)
    for name, data in read():
        if godot:
            name = name.replace('-groups.webp', '_g.webp')
        open(os.path.join(folder, name), 'wb').write(data)
    print('wrote the pictures to', folder)


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'pack' and len(sys.argv) > 2:
        pack(sys.argv[2])
    elif cmd == 'unpack' and len(sys.argv) > 2:
        unpack(sys.argv[2])
    elif cmd == 'godot':
        unpack(os.path.join(ROOT, 'godot-src', 'art', 'painted'), godot=True)
    else:
        print(__doc__)
