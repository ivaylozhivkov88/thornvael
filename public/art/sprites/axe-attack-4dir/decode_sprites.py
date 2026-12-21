#!/usr/bin/env python3
import base64, os, sys
here=os.path.dirname(os.path.abspath(__file__))
b64dir=os.path.join(here,'b64')
count=0
for name in sorted(os.listdir(b64dir)):
    if not name.endswith('.b64'): continue
    data=base64.b64decode(open(os.path.join(b64dir,name)).read())
    out=os.path.join(here,name[:-4])
    open(out,'wb').write(data)
    if out.endswith('.png') and not data.startswith(b'\x89PNG\r\n\x1a\n'):
        sys.exit(f'Invalid PNG signature: {out}')
    count+=1
print(f'Decoded {count} files')
