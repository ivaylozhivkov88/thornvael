import base64, pathlib
here = pathlib.Path(__file__).parent
for f in sorted((here / "b64").glob("*.mp3.b64")):
    out = here / f.name[:-4]
    out.write_bytes(base64.b64decode(f.read_text()))
    print(out.name)
