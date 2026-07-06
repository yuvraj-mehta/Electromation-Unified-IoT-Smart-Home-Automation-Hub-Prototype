import json
import urllib.request

with open('build.json', 'r') as f:
    b = json.load(f)

url = b['logFiles'][0]
req = urllib.request.Request(url)

with urllib.request.urlopen(req) as response:
    data = response.read()
    with open('/tmp/raw_log.bin', 'wb') as out:
        out.write(data)
