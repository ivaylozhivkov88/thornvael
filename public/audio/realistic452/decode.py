import base64,pathlib,json,hashlib
root=pathlib.Path(__file__).parent
man=json.loads((root/'manifest.json').read_text())
for f in man['files']:
    data=base64.b64decode((root/f['b64']).read_text())
    assert len(data)==f['bytes'] and hashlib.sha256(data).hexdigest()==f['sha256'], f['file']
    (root/f['file']).write_bytes(data)
print('decoded',len(man['files']))
