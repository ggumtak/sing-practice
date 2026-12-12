// CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium node tests/transfer-conflicts.cjs
// A clean offline browser and generated PCM only. No user files or microphone.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '../www');

async function fixture() {
  const { Store, makeZip } = SD;
  const { normDay, normSettings, flushWrites } = __sdTest;
  await flushWrites();
  // Every file has the same length, MIME type and filename as its counterpart.
  function tone(hz) {
    const bytes = new Uint8Array(4044), v = new DataView(bytes.buffer);
    for (const [p, s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])
      bytes.set(new TextEncoder().encode(s), p);
    for (const [p,n] of [[4,4036],[16,16],[24,8000],[28,16000],[40,4000]]) v.setUint32(p,n,true);
    for (const [p,n] of [[20,1],[22,1],[32,2],[34,16]]) v.setUint16(p,n,true);
    for (let i=0;i<2000;i++) v.setInt16(44+2*i, 9000*Math.sin(2*Math.PI*hz*i/8000), true);
    return new Blob([bytes], {type:'audio/wav'});
  }
  const track = (id,aud,title) => ({id,aud,title,mime:'audio/wav',size:4044,dur:0.25,at:1000,
    fav:true,marks:[{id:'m1',t:0.1,text:title+' 메모'}]});
  const day = (date,recs,updatedAt) => normDay(date, {date,recs,createdAt:900,updatedAt});
  const a='2025-02-10', b='2025-02-11', c='2025-02-12';
  const settings = normSettings({title:'이 기기의 설정',theme:'dark',updatedAt:1000});
  const data = {app:'songdiary',v:2,exportedAt:'2025-03-01T00:00:00Z',
    settings:normSettings({title:'다른 기기 설정',theme:'light',tags:['합성 추가 주제'],updatedAt:3000}),audio:{},
    days:{
      [a]:day(a,[track('r1','a1','가져온 녹음')],3000),
      [b]:day(b,[track('r2','a2','가져온 다른 날짜'),track('r3','a1','같은 소리의 다른 기록')],3000)
    }};
  const entries = [], audio = [];
  for (const [id, hz] of [['a1',440],['a2',330]]) {
    const file = 'audio/'+id+'.wav', name = id+'.wav', mime='audio/wav', size=4044;
    audio.push([id,{name,mime,size,at:1000,blob:tone(hz)}]);
    data.audio[id]={file,name,mime,size};
    entries.push({name:file,data:tone(2*hz)});
  }
  await Store.writeAll({
    meta:[['settings',settings]],audio,
    days:[[a,day(a,[track('r1','a1','기존 녹음')],1000)],
          [c,day(c,[track('r2','a2','날짜를 옮긴 기존 녹음')],1000)]]
  });
  // Rebuild CRCs for malformed manifests so only manifest validation can reject them.
  async function zipBytes(edit) {
    const doc = structuredClone(data);
    if (edit) edit(doc);
    const manifest = {name:'songdiary.json',data:JSON.stringify(doc)};
    const zip = await makeZip([manifest,...entries]);
    return Array.from(new Uint8Array(await zip.arrayBuffer()));
  }
  // Legacy JSON may precede or follow a ZIP from a different device using
  // the same sound key. Only a matching recording may repair a missing file.
  const d='2025-02-13';
  const record = n => track('r'+n,'a'+({4:3,5:3,6:4,7:4,8:5}[n]),'글 기록 '+n);
  async function version(ids, hz) {
    const recs = ids.map(record);
    const doc = {app:'songdiary',v:hz?2:1,days:{[d]:day(d,recs,4000)}};
    if (!hz) return JSON.stringify(doc);
    doc.audio={};
    const sounds = recs.map(({aud,size,mime})=>{
      const file='audio/'+aud+'.wav';
      doc.audio[aud]={file,size,mime};
      return {name:file,data:tone(hz)};
    });
    const archive=await makeZip([{name:'songdiary.json',data:JSON.stringify(doc)},...sounds]);
    return Array.from(new Uint8Array(await archive.arrayBuffer()));
  }
  const sha = async blob => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())));
  return {bytes:await zipBytes(),
    reused:await zipBytes(doc=>{doc.audio.a2.file=doc.audio.a1.file}),
    missing:await zipBytes(doc=>{delete doc.days[b].recs[1].aud}),
    first:await sha(tone(880)),second:await sha(tone(660)),
    legacy:{text:await version([4,8]), unrelated:await version([5,6],660),
      repeat:await version([5,6]), reverse:await version([7]), matching:await version([4,7,8],880)}};
}

async function snapshot() {
  const audio = {};
  for (const [key, value] of await SD.Store.all('audio')) {
    const digest = await crypto.subtle.digest('SHA-256',await value.blob.arrayBuffer());
    audio[key]=Array.from(new Uint8Array(digest));
  }
  const days = await SD.Store.all('days');
  const settings = await SD.Store.get('meta','settings');
  const records = days.flatMap(([date,d])=>d.recs.map(r=>({date,...r})));
  return {audio, records, settings};
}

async function test(browser) {
  const page = await browser.newPage({offline:true,serviceWorkers:'block',viewport:{width:390,height:844}});
  page.setDefaultTimeout(10000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const u = new URL(route.request().url());
    const file = path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));
    if (u.origin!=='https://localhost' || !file.startsWith(root+path.sep)) return route.abort();
    return route.fulfill({path:file});
  });
  const ready = () => page.locator('[data-fk=quick-record]').waitFor();
  const restart = async () => { await page.reload(); await ready(); };
  await page.goto('https://localhost/');
  await ready();
  assert.equal(await page.evaluate(()=>navigator.onLine),false);
  const {bytes,first,second,legacy,reused,missing:missingAud} = await page.evaluate(fixture);
  const backup = {name:'test.zip',mimeType:'application/zip',buffer:Buffer.from(bytes)};
  await restart();
  const before = await page.evaluate(snapshot);
  const button = name => page.getByRole('button',{name,exact:true});
  async function choose(file) {
    await page.locator('#btn-settings').click();
    const [picker] = await Promise.all([page.waitForEvent('filechooser'),button('백업 불러오기').click()]);
    await picker.setFiles(file);
  }
  async function preview(file=backup) {
    await choose(file);
    await page.getByRole('heading',{name:'백업 미리보기'}).waitFor();
  }
  async function confirm() {
    await button('불러오기').click();
    await page.waitForFunction(()=>!__sdTest.S.importing);
  }
  // The two same-length payloads must not be mistaken for existing sounds.
  await preview();
  await page.getByText(/ID가 겹치는 녹음/).waitFor();
  assert.deepEqual(await page.evaluate(snapshot),before);
  await button('취소').click();
  await restart();
  assert.deepEqual(await page.evaluate(snapshot),before);
  console.log('PASS preview and cancellation leave both local recordings intact');

  // Simulate a second tab writing a day after the preview was prepared.
  await preview();
  const day=await page.evaluate(async()=>{
    const key='2025-02-10', current=await SD.Store.get('days',key);
    await SD.Store.put('days',key,{...current,memo:'다른 창에서 쓴 메모',updatedAt:5000});
    return current;
  });
  await confirm();
  await page.locator('#toast.show').filter({hasText:'저장된 기록이 바뀌었어요'}).waitFor();
  await restart();
  assert.deepEqual(await page.evaluate(snapshot),before);
  assert.equal(await page.evaluate(async()=>(await SD.Store.get('days','2025-02-10')).memo),'다른 창에서 쓴 메모');
  await page.evaluate(day=>SD.Store.put('days',day.date,day),day);
  await restart();
  console.log('PASS a stale preview cannot overwrite a concurrent day edit');

  // Abort after a real audio add succeeds, before the transaction commits.
  await preview();
  await page.evaluate(()=>{
    const proto = IDBObjectStore.prototype, add = proto.add;
    proto.add = function(...args) {
      const request = add.apply(this,args);
      if (this.name==='audio') {
        proto.add = add;
        request.addEventListener('success',()=>{
          this.transaction.abort();
          window.interrupted=true;
        }, {once:true});
      }
      return request;
    };
  });
  await confirm();
  await page.locator('#toast.show').filter({hasText:'불러오지 못했어요'}).waitFor();
  assert.ok(await page.evaluate(()=>window.interrupted));
  assert.deepEqual(await page.evaluate(snapshot),before);
  await restart();
  assert.deepEqual(await page.evaluate(snapshot),before);
  console.log('PASS an interrupted transaction commits no partial day, setting or sound');

  await preview();
  await confirm();
  await restart();
  const after = await page.evaluate(snapshot);
  assert.equal(after.records.length,5);
  assert.equal(new Set(after.records.map(r=>r.id)).size,5);
  assert.equal(Object.keys(after.audio).length,4);
  assert.equal(after.settings.title,before.settings.title);
  assert.equal(after.settings.theme,before.settings.theme);
  assert.deepEqual(after.settings.tags,[...before.settings.tags,'합성 추가 주제']);
  for (const r of before.records) {
    assert.deepEqual(after.records.find(x=>x.id===r.id),r);
    assert.deepEqual(after.audio[r.aud],before.audio[r.aud]);
  }
  for (const [title,day,hash] of [['가져온 녹음','2025-02-10',first],
       ['가져온 다른 날짜','2025-02-11',second],['같은 소리의 다른 기록','2025-02-11',first]]) {
    const r = after.records.find(r=>r.title===title);
    assert.equal(r.date,day);
    assert.ok(r.fav);
    assert.equal(r.marks[0].text,title+' 메모');
    assert.deepEqual(after.audio[r.aud],hash);
  }
  console.log('PASS retry preserves local edits and remaps same-day and moved ID collisions with shared audio');
  await preview();
  await confirm();
  await restart();
  assert.deepEqual(await page.evaluate(snapshot),after);
  console.log('PASS re-import creates neither copies nor dangling references');

  // Corrupt only the final WAV. The directory and the first audio entry remain valid.
  const corrupt = Buffer.from(bytes);
  const wav = corrupt.lastIndexOf('RIFF');
  assert.ok(wav>0);
  corrupt[wav+128] ^= 1;
  const json = text=>({name:'broken.json',mimeType:'application/json',buffer:Buffer.from(text)});
  const invalidRow = fields=>{
    const doc=JSON.parse(legacy.text);
    Object.assign(doc.days['2025-02-13'].recs[0],fields);
    return json(JSON.stringify(doc));
  };
  const invalid = {
    truncated:{...backup,buffer:backup.buffer.subarray(0,-32)},
    changedAudio:{...backup,buffer:corrupt},
    reusedFilename:{...backup,buffer:Buffer.from(reused)},
    missingAudioId:{...backup,buffer:Buffer.from(missingAud)},
    malformed:json('{"app":"songdiary",'),
    unknownVersion:json('{"app":"songdiary","v":999,"days":{}}'),
    objectNote:invalidRow({note:{text:'invalid'}}),
    objectTag:invalidRow({tags:[{text:'invalid'}]})
  };
  for (const [name,broken] of Object.entries(invalid)) {
    await choose(broken);
    await page.locator('#toast.show').filter({hasText:'백업 파일을 확인'}).waitFor()
      .catch(cause=>{throw new Error(name+' should have been rejected',{cause})});
    assert.equal(await button('불러오기').count(),0,name);
    await restart();
    assert.deepEqual(await page.evaluate(snapshot),after,name);
  }
  console.log('PASS invalid archives, audio references, JSON fields and versions rejected without data changes');

  async function restore(payload) {
    const text = typeof payload==='string';
    await preview(text ? {...json(payload), name:'legacy.json'} : {...backup,buffer:Buffer.from(payload)});
    await page.locator('.sheet.open').last().getByText(text ? /JSON v1/ : /ZIP v2/).waitFor();
    await confirm();
    await restart();
    const state = await page.evaluate(snapshot);
    return state.records.filter(r=>r.date==='2025-02-13').map(r=>({
      id:r.id, title:r.title, hash:state.audio[r.aud] || null
    })).sort((a,b)=>a.id.localeCompare(b.id));
  }
  const row = (n,hash=null)=>({id:'r'+n,title:'글 기록 '+n,hash});
  assert.deepEqual(await restore(legacy.text),[row(4),row(8)]);
  const mixed=[row(4),row(5,second),row(6,second),row(8)];
  assert.deepEqual(await restore(legacy.unrelated),mixed);
  assert.deepEqual(await restore(legacy.repeat),mixed);
  const missing=[row(4),row(5,second),row(6,second),row(7),row(8)];
  assert.deepEqual(await restore(legacy.reverse),missing);
  assert.deepEqual(await restore(legacy.reverse),missing);
  console.log('PASS v1 text and unrelated v2 sounds never bind to each other, in either order');
  const repaired=[row(4,first),row(5,second),row(6,second),row(7,first),row(8,first)];
  assert.deepEqual(await restore(legacy.matching),repaired);
  assert.deepEqual(await restore(legacy.matching),repaired);
  assert.deepEqual(await restore(legacy.unrelated),repaired);
  console.log('PASS matching ZIP restores missing sounds without duplicate records across repeated imports');
  // Reproduce a v0.0.4 File-backed Blob that has lost its removable source.
  const [download]=await Promise.all([page.waitForEvent('download'),page.evaluate(async()=>{
    SD.Files.download('synthetic.wav',(await SD.Store.get('audio','a1')).blob);
  })]);
  await page.locator('#file-audio').setInputFiles(await download.path());
  await page.evaluate(async()=>{
    const file = document.querySelector('#file-audio').files[0];
    const old = await SD.Store.get('audio','a1');
    await SD.Store.put('audio','a1',{...old,blob:new Blob([file],{type:'audio/wav'})});
  });
  await download.delete();
  await restart();
  const readLegacy = () => page.evaluate(async()=>{
    try { await (await SD.Store.get('audio','a1')).blob.arrayBuffer(); return 'copied'; }
    catch (e) { return e.name; }
  });
  const originalState = await readLegacy();
  assert.ok(['NotFoundError','copied'].includes(originalState));
  await preview();
  await confirm();
  await restart();
  assert.equal(await readLegacy(),originalState);
  assert.equal(await page.evaluate(async()=> (await SD.Store.get('days','2025-02-10')).recs.length),2);
  console.log('PASS re-import with a legacy external file preserves both local and imported IDs',originalState);
  assert.deepEqual(errors,[]);
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH});
  try { await test(browser); } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
