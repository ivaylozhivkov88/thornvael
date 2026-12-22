#!/usr/bin/env python3
import base64,glob,os
for f in glob.glob('**/*.b64',recursive=True):
 open(f[:-4],'wb').write(base64.b64decode(open(f,'rb').read())); print(f[:-4])
