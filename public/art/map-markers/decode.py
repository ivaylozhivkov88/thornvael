import base64,pathlib
for p in pathlib.Path(__file__).parent.glob('b64/*.b64'):
    out=pathlib.Path(__file__).parent/p.name[:-4]
    out.write_bytes(base64.b64decode(p.read_text()))
    print(out)
