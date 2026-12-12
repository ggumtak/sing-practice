// CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium node tests/large-transfer.cjs
// Each measurement starts a new app page with IndexedDB seeded before navigation.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '../www');
const errors = [];
let backupRequests = 0;

// Watch reads of stored audio from before the first application script. Key-only
// enumeration doesn't retrieve values and is counted separately. Track slices too.
function instrument() {
  const reads = window.reads = { keys:0, values:[], bytes:{}, largest:0 };
  const known = new WeakMap();
  for (const method of ['getAllKeys','get','getAll','openCursor']) {
    const original = IDBObjectStore.prototype[method];
    IDBObjectStore.prototype[method] = function(...args) {
      const req = original.apply(this,args);
      if (this.name !== 'audio') return req;
      if (method==='getAllKeys') reads.keys++;
      else {
        reads.values.push(method==='get' ? args[0] : method);
        req.addEventListener('success', () => {
          const value = method==='openCursor' ? req.result?.value : req.result;
          for (const v of Array.isArray(value) ? value : [value]) if (v?.blob) known.set(v.blob,v.name);
        });
      }
      return req;
    };
  }
  for (const method of ['slice','arrayBuffer','stream','text']) {
    const original = Blob.prototype[method];
    Blob.prototype[method] = function(...args) {
      const result = original.apply(this,args), name = known.get(this);
      if (name && method==='slice') known.set(result,name);
      else if (name) {
        reads.bytes[name] = (reads.bytes[name] || 0) + this.size;
        reads.largest = Math.max(reads.largest,this.size);
      }
      return result;
    };
  }
  navigator.mediaDevices.getUserMedia = async () => {
    const ctx = new AudioContext(), osc = ctx.createOscillator(), dest = ctx.createMediaStreamDestination();
    osc.frequency.value = 440;
    osc.connect(dest); osc.start(); await ctx.resume();
    return dest.stream;
  };
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function(...args) {
    window.player = this;
    return play.apply(this,args);
  };
}

async function device(browser, large) {
  const context = await browser.newContext({offline:true,serviceWorkers:'block',isMobile:true,
    hasTouch:true,viewport:{width:390,height:844},timezoneId:'Asia/Seoul'});
  await context.route('**/*', route=>{
    const u = new URL(route.request().url());
    const file = path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));
    if (u.origin!=='https://localhost' || !file.startsWith(root+path.sep)) return route.abort();
    if (u.pathname==='/seed') return route.fulfill({contentType:'text/html',body:'<script src="/native.js"></script>'});
    if (u.pathname==='/backup.js') backupRequests++;
    return route.fulfill({path:file});
  });
  if (large!==undefined) {
    const seed = await context.newPage();
    await seed.goto('https://localhost/seed');
    await seed.evaluate(async large=>{
      // 375 Hz at 48 kHz. Each 1 MiB piece contains an integer number of periods.
      const rate=48000, chunk = new Int16Array(512*1024);
      for (let i=0; i<chunk.length; i++) chunk[i]=Math.round(9000*Math.sin(2*Math.PI*i/128));
      const pcm = large ? Array(32).fill(chunk) : [chunk.subarray(0,rate)];
      const size = pcm.length*pcm[0].byteLength;
      const header = new DataView(new ArrayBuffer(44));
      for (const [p,str] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])
        [...str].forEach((c,i)=>header.setUint8(p+i,c.charCodeAt(0)));
      for (const [p,n] of [[4,size+36],[16,16],[24,rate],[28,2*rate],[40,size]]) header.setUint32(p,n,true);
      for (const [p,n] of [[20,1],[22,1],[32,2],[34,16]]) header.setUint16(p,n,true);
      const blob = new Blob([header,...pcm],{type:'audio/wav'});
      const date = '2020-01-02', at = Date.parse(date);
      const v = {blob,at,mime:blob.type,size:blob.size};
      const recs = [{id:'tone',aud:'used',title:'합성 375Hz',at,mime:blob.type,size:blob.size,dur:size/(2*rate)}];
      await SD.Store.writeAll({days:[[date,{date,recs,createdAt:at,updatedAt:at}]],
        audio:[['used',{...v,name:'used.wav'}],['unrelated',{...v,name:'unrelated.wav'}]]});
    },large);
    await seed.close();
    // Optionally let initial fixture writes settle before measuring a new page.
    if (process.env.SETTLE_MS) await new Promise(resolve=>setTimeout(resolve,Number(process.env.SETTLE_MS)));
  }
  await context.addInitScript(instrument);
  return context;
}

async function open(context) {
  const page = await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('https://localhost/',{waitUntil:'commit'});
  return page;
}

async function session() {
  const times = {};
  const button = name => [...document.querySelectorAll('.sheet.open button')].find(b=>b.textContent===name);
  const frame = () => new Promise(requestAnimationFrame);
  const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
  const measure = async (key,action,done) => {
    const t=action ? performance.now() : 0;
    action?.();
    while (!done()) {
      if (performance.now()-t>15000) throw Error(key);
      await frame();
    }
    await frame(); await frame();
    times[key]=+(performance.now()-t).toFixed(1);
  };
  await measure('boot',null,()=>document.querySelector('[data-fk=quick-record]'));
  if (navigator.onLine) throw Error('not offline');
  await wait(350);
  await measure('open',()=>document.querySelector('[data-fk=quick-record]').click(),()=>button('녹음 시작'));
  await wait(320);
  await measure('start',()=>button('녹음 시작').click(),()=>button('일시정지'));
  await wait(650);
  await measure('pause',()=>button('일시정지').click(),()=>button('녹음 재개'));
  await wait(160);
  await measure('resume',()=>button('녹음 재개').click(),()=>button('일시정지'));
  await wait(600);
  await measure('stop',()=>button('녹음 중지').click(),()=>button('저장하기'));
  return {times,reads};
}

const click = (page,name) => page.locator('.sheet.open').last().getByRole('button',{name,exact:true}).click();
async function audioHashes(key) {
  const {blob} = await SD.Store.get('audio',key);
  const chunks = [];
  for (let p=0; p<blob.size; p+=1024*1024) {
    const part = await blob.slice(p,p+1024*1024).arrayBuffer();
    chunks.push([...new Uint8Array(await crypto.subtle.digest('SHA-256',part))]);
  }
  return chunks;
}
async function manual(browser) {
  const source = await device(browser,true), page = await open(source);
  await page.locator('[data-fk=quick-record]').waitFor();
  await page.locator('#btn-settings').click();
  await page.getByRole('button',{name:'전체 백업 (녹음 포함)',exact:true}).waitFor();
  assert.deepEqual(await page.evaluate(()=>reads.bytes),{});
  const [download] = await Promise.all([page.waitForEvent('download'),click(page,'전체 백업 (녹음 포함)')]);
  const file = await download.path();
  assert.ok(backupRequests>0);
  const io = await page.evaluate(()=>reads);
  assert.ok(io.bytes['used.wav']>=33554476 && io.largest<=1024*1024);
  assert.equal(io.bytes['unrelated.wav'],undefined);
  assert.ok(io.values.length && io.values.every(key=>key==='used'));
  const dest = await device(browser);
  let to = await open(dest);
  await to.locator('[data-fk=quick-record]').waitFor();
  await to.locator('#btn-settings').click();
  const [chooser] = await Promise.all([to.waitForEvent('filechooser'),click(to,'백업 불러오기')]);
  await chooser.setFiles(file);
  await click(to,'불러오기');
  await to.waitForFunction(() => !document.querySelector('.sheet.open'));
  await to.close();
  // The destination must remain playable after the source file is gone.
  await download.delete();
  to = await open(dest);
  await to.locator('[data-fk=quick-record]').waitFor();
  assert.deepEqual(await to.evaluate(()=>reads.values),[]);
  await to.locator('#main-tab-songs').click();
  await to.locator('[data-fk=seg-recs]').click();
  await to.locator('#view .recs .rec .play').click();
  await to.waitForFunction(()=>window.player?.currentTime>0.1 && !window.player.paused);
  const keys = await to.evaluate(()=>SD.Store.keys('audio'));
  assert.equal(keys.length,1);
  const restored = await to.evaluate(audioHashes,keys[0]);
  assert.equal(restored.length,33);
  assert.deepEqual(restored,await page.evaluate(audioHashes,'used'));
  console.log(JSON.stringify({manual:{io,equalSHA256Chunks:restored.length,playing:true}}));
  await dest.close();
  await source.close();
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
    args:['--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
  try {
    const samples = {small:[],large:[]};
    for(let i=0;i<6;i++) for(const large of (i%2?[true,false]:[false,true])) {
      const context = await device(browser,large);
      const result = await (await open(context)).evaluate(session);
      const group = large?'large':'small';
      console.log(JSON.stringify({round:i+1,group,...result}));
      assert.ok(result.reads.keys>0);
      assert.deepEqual(result.reads.values,[]);
      assert.deepEqual(result.reads.bytes,{});
      assert.equal(backupRequests,0);
      samples[group].push(result.times);
      await context.close();
    }
    for (const [group,rows] of Object.entries(samples)) {
      const summary = {};
      for (const key of Object.keys(rows[0])) {
        const v = rows.map(row=>row[key]).sort((a,b)=>a-b);
        summary[key]=[+((v[2]+v[3])/2).toFixed(2),v[5]];
      }
      console.log(JSON.stringify({group,medianAndMaxMs:summary}));
    }
    await manual(browser);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(err=>{console.error(err); process.exitCode=1;});
