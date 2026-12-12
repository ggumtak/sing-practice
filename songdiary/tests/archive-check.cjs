// Offline zip compatibility, integrity, and bounded reads. Uses Python's standard ZIP writer.
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

// A re-zipped folder from a streaming writer has data descriptors after each file.
const deflated = execFileSync('python3', ['-c', `
from io import BytesIO, UnsupportedOperation
from zipfile import ZipFile, ZIP_DEFLATED
import sys
class Stream(BytesIO):
    def seek(self, *args): raise UnsupportedOperation()
out = Stream()
with ZipFile(out, 'w', ZIP_DEFLATED) as z:
    z.writestr('연습/songdiary.json', b'{"v":2}')
    z.writestr('연습/audio/sample', b'123456789' * 200000)
sys.stdout.buffer.write(out.getvalue())
`]).toString('base64');

async function checks(encoded) {
  const { blobCrc, makeZip, readZip, sameBlob } = window.SD;
  const check = (ok, message) => { if (!ok) throw new Error(message); };
  const rejects = async (fn, label) => {
    try { await fn(); } catch { return; }
    throw new Error('Accepted ' + label);
  };
  const block = 1024 * 1024;
  const original = Blob.prototype.arrayBuffer;
  let bytes = 0, largest = 0;
  Blob.prototype.arrayBuffer = function() {
    largest = Math.max(largest, this.size);
    bytes += this.size;
    return original.call(this);
  };
  const sample = new Uint8Array(block).fill(71);
  const large = new Blob([...Array(32).fill(sample), 'A']);
  const files = [{name:'songdiary.json', data:'{"v":2}'}, {name:'audio/sample', data:large}];
  const zip = await makeZip(files);
  bytes = 0;
  const index = await readZip(zip);
  check(await (await index.get('songdiary.json').read()).text() === '{"v":2}', 'metadata');
  check(bytes < 70000, 'preview read the entire recording');
  const audio = await index.get('audio/sample').read();
  check(await sameBlob(audio, large), 'large recording changed');
  check(!(await sameBlob(audio, new Blob([large.slice(0, -1), 'B']))), 'last byte not compared');
  check(largest <= block, 'unbounded recording read');
  check(await blobCrc(new Blob(['123456789'])) === 0xcbf43926, 'CRC32 reference');
  Blob.prototype.arrayBuffer = function() { return Promise.reject(new DOMException('interrupted', 'AbortError')); };
  await rejects(() => makeZip(files), 'interrupted export');
  Blob.prototype.arrayBuffer = original;
  check(await sameBlob(zip, zip.slice()), 'read failed after interruption');

  const tiny = await makeZip([{name:'a.wav', data:'123456789'}, {name:'b.wav', data:'x'}]);
  const modify = async (file, edit, name) => {
    const raw = new Uint8Array(await file.arrayBuffer());
    const v = new DataView(raw.buffer);
    const cd = v.getUint32(raw.length - 6, true);
    edit(v, cd);
    const map = await readZip(new Blob([raw]));
    if (name) await map.get(name).read();
  };
  await rejects(() => readZip(tiny.slice(0, -1)), 'truncated archive');
  await rejects(() => modify(tiny, (v, c) => v.setUint32(c, 0, true)), 'broken index');
  await rejects(() => modify(tiny, (v, c) => v.setUint8(c+51+46, 97)), 'duplicate name');
  await rejects(() => modify(tiny, (v, c) => v.setUint32(c+51+42, 0, true)), 'overlapping files');
  await rejects(() => modify(tiny, (v, c) => v.setUint16(c+8, 1, true)), 'encrypted entry');
  await rejects(() => modify(tiny, (v, c) => v.setUint8(c+46, 47)), 'absolute path');
  await rejects(() => modify(tiny, v => v.setUint8(30, 99), 'a.wav'), 'mismatched local name');
  await rejects(() => modify(tiny, v => v.setUint8(35, 48), 'a.wav'), 'damaged audio');
  await rejects(() => makeZip([{name:'audio/../a', data:'x'}]), 'unsafe name');
  await rejects(() => makeZip(Array(65535)), 'ZIP64 count');
  await rejects(() => makeZip([{name:'songdiary.json', data:large}]), 'oversized manifest');

  const packed = new Blob([Uint8Array.from(atob(encoded), c => c.charCodeAt(0))]);
  const name = '연습/audio/sample';
  const legacy = await readZip(packed);
  check(await sameBlob(await legacy.get(name).read(), new Blob(['123456789'.repeat(200000)])), 'deflate compatibility');
  await rejects(() => modify(packed, (v, cd) => v.setUint32(cd+24, 33*block, true)), 'oversized expansion');
  await rejects(() => modify(packed, (v, cd) => v.setUint8(cd-12, 0), name), 'bad descriptor');
  await rejects(() => modify(packed, (v, cd) => {
    // Keep the descriptor and index in agreement. Only actual inflation reveals the overrun.
    const second = cd + 46 + v.getUint16(cd+28, true);
    v.setUint32(second+24, 1, true);
    v.setUint32(cd-4, 1, true);
  }, name), 'falsely small compressed size');
  return { recordingBytes: large.size, largestRead: largest };
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_EXECUTABLE_PATH});
  try {
    const page = await browser.newPage({offline:true});
    await page.addScriptTag({path:path.resolve(__dirname, '../www/native.js')});
    console.log('PASS offline archive checks', await page.evaluate(checks, deflated));
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
