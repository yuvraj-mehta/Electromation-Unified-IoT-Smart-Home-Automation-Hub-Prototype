const fs = require('fs');
const zlib = require('zlib');
let data = fs.readFileSync('/tmp/raw_log.bin');
let text = '';
try { text = zlib.brotliDecompressSync(data).toString('utf8'); }
catch(e1) {
  try { text = zlib.gunzipSync(data).toString('utf8'); }
  catch(e2) { text = data.toString('utf8'); }
}

const lines = text.split('\n');
const msgs = [];
for (const l of lines) {
  if (!l) continue;
  try {
    const obj = JSON.parse(l);
    if (obj.msg) msgs.push(obj.msg);
  } catch(e) {}
}

const idx = msgs.findIndex(m => m.includes("Execution failed for task ':app:compileDebugKotlin'"));
if (idx > -1) {
  console.log(msgs.slice(Math.max(0, idx - 40), idx).join('\n'));
} else {
  console.log("Could not find compileDebugKotlin failure line in msgs.");
  const errs = msgs.filter(m => m.includes('e: '));
  console.log(errs.slice(-30).join('\n'));
}
