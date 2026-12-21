#!/usr/bin/env python3
"""Decode base64 sprite files in b64/ back to PNG/GIF/JPG next to this script."""
import base64, os, sys
HERE=os.path.dirname(os.path.abspath(__file__))
B64=os.path.join(HERE,'b64')
count=0
for name in sorted(os.listdir(B64)):
    if not name.endswith('.b64'):
        continue
    data=base64.b64decode(open(os.path.join(B64,name)).read())
    out=os.path.join(HERE,name[:-4])
    open(out,'wb').write(data)
    if out.endswith('.png') and not data.startswith(b'\x89PNG'):
        sys.exit(f'bad PNG signature: {out}')
    count+=1
print(f'decoded {count} files')
