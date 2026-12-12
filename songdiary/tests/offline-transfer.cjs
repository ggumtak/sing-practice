// CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium node tests/offline-transfer.cjs
// Optional first argument: an older www directory to export from.
// Fresh contexts only. All requests except local packaged files are blocked.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const {chromium} = require('playwright');

const current = path.resolve(__dirname,'../www');
const sourceRoot = path.resolve(process.argv[2] || current);
const sentinel = 'synthetic-device-only-field';
const errors = [];
const sheet = page => page.locator('.sheet.open').last();
const click = (page,name) => sheet(page).getByRole('button',{name,exact:true}).click();

function synthetic() {
  navigator.mediaDevices.getUserMedia = async () => {
    const ctx = new AudioContext(), osc = ctx.createOscillator(), out = ctx.createMediaStreamDestination();
    osc.frequency.value = 440;
    osc.connect(out); osc.start(); await ctx.resume();
    return out.stream;
  };
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function(...args) {
    window.player = this;
    return play.apply(this,args);
  };
}

async function device(browser,root=current) {
  const context = await browser.newContext({offline:true,serviceWorkers:'block',
    viewport:{width:390,height:844},hasTouch:true,isMobile:true,timezoneId:'Asia/Seoul'});
  await context.route('**/*', route => {
    const u = new URL(route.request().url());
    const file = path.resolve(root, '.' + (u.pathname==='/' ? '/index.html' : u.pathname));
    if (u.origin!=='https://localhost' || !file.startsWith(root+path.sep)) return route.abort();
    return route.fulfill({path:file});
  });
  await context.addInitScript(synthetic);
  return context;
}

async function start(context) {
  // Recreate the app's JS realm. Only persisted browser data survives.
  for (const previous of context.pages()) await previous.close();
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('https://localhost/');
  await page.locator('[data-fk=quick-record]').waitFor();
  assert.equal(await page.evaluate(()=>navigator.onLine),false);
  return page;
}

async function snapshot() {
  const days = await SD.Store.all('days');
  const records = days.flatMap(([,d]) => d.recs);
  const keys = await SD.Store.keys('audio');
  if (records.length!==1 || records[0].src!=='mic' || keys.length!==1 || records[0].aud!==keys[0])
    throw Error('Expected exactly one synthetic recording and one referenced audio key');
  const {blob} = await SD.Store.get('audio',keys[0]);
  if (!blob.size || blob.size!==records[0].size) throw Error('Missing or truncated audio');
  const digest = [...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))];
  const {title,tags,theme,songSearch} = await SD.Store.get('meta','settings');
  return {days:days.map(([date,d]) => ({date,memo:d.memo,fb:d.fb,recs:d.recs})),
    keys,digest,mime:blob.type,settings:{title,tags,theme,songSearch}};
}

async function persisted(page, check) {
  const deadline = Date.now() + 8000;
  while (!(await page.evaluate(check))) {
    if (Date.now() >= deadline) throw Error('IndexedDB write did not finish');
    await page.waitForTimeout(50);
  }
}

async function makeSource(page) {
  await page.locator('#btn-settings').click();
  await sheet(page).getByLabel('일기 이름').fill('합성 연습장');
  await click(page,'어둡게');
  await sheet(page).getByRole('switch',{name:'실제 노래 검색'}).click();
  const tag = sheet(page).getByLabel('새 주제');
  await tag.fill('합성 주제'); await tag.press('Enter');
  await persisted(page,async()=> (await SD.Store.get('meta','settings'))?.title==='합성 연습장');
  await click(page,'닫기');
  await page.locator('[data-fk=quick-note]').click();
  await page.locator('#ta-memo').fill('오프라인 일기 메모');
  await page.locator('#ta-memo').blur();
  await page.locator('[data-fk=rec-heard]').click();
  const fb = page.locator('[data-fk=c-fb]');
  await fb.fill('다음 구절에서 숨 쉬기');
  await page.locator('.k-fb').getByRole('button',{name:'합성 주제',exact:true}).click();
  await fb.press('Enter');
  await page.locator('[data-fk=quick-record]').click();
  await click(page,'녹음 시작');
  await page.waitForTimeout(800);
  await click(page,'여기 표시');
  await page.waitForTimeout(900);
  await click(page,'녹음 중지');
  await page.locator('.rc-review input').fill('합성 440Hz');
  await click(page,'저장하기');
  await page.locator('.rc-saved .star').click();
  await click(page,'연습으로 돌아가기');
  await page.locator('#tab-sing').click();
  await page.locator('#sec-recs .more').click();
  await sheet(page).locator('.mark input').fill('구간 메모');
  await click(page,'닫기');
  await persisted(page,async()=> (await SD.Store.all('days'))[0]?.[1].recs[0]?.marks[0]?.text==='구간 메모');
  const source = await page.evaluate(snapshot);
  assert.equal(source.settings.title,'합성 연습장');
  assert.equal(source.settings.theme,'dark');
  assert.equal(source.settings.songSearch,false);
  assert.ok(source.settings.tags.includes('합성 주제'));
  const day = source.days[0];
  assert.equal(day.memo,'오프라인 일기 메모');
  assert.equal(day.fb[0].tag,'합성 주제');
  assert.equal(day.recs[0].fav,true);
  assert.equal(day.recs[0].title,'합성 440Hz');
  assert.equal(day.recs[0].marks[0].text,'구간 메모');
  return source;
}

async function download(page) {
  await page.locator('#btn-settings').click();
  const [file] = await Promise.all([page.waitForEvent('download'),click(page,'전체 백업 (녹음 포함)')]);
  assert.match(file.suggestedFilename(),/\.zip$/i);
  const archive = {name:file.suggestedFilename(),mimeType:'application/zip',buffer:await fs.readFile(await file.path())};
  return {file:archive, download:file};
}

async function restore(page,file,duplicate=false) {
  await page.locator('#btn-settings').click();
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'),click(page,'백업 불러오기')]);
  await chooser.setFiles(file);
  await sheet(page).getByRole('button',{name:'불러오기',exact:true}).waitFor();
  const preview = await sheet(page).innerText();
  assert.match(preview,/백업 미리보기/);
  assert.match(preview,/ZIP v2 · 1일치 기록 · 소리 파일 1개/);
  assert.match(preview,duplicate ? /추가할 녹음 0개 · 이미 있는 녹음 1개/ : /추가할 녹음 1개 · 이미 있는 녹음 0개/);
  await click(page,'불러오기');
  await page.locator('.sheet.open').first().waitFor({state:'hidden'});
}

async function play(page,title) {
  await page.locator('#main-tab-songs').click();
  await page.locator('[data-fk=seg-recs]').click();
  const row = page.locator('#view .recs .rec');
  assert.equal(await row.locator('.rec-title').innerText(),title);
  assert.equal(await row.locator('.star').getAttribute('aria-pressed'),'true');
  await row.locator('.play').click();
  await page.waitForFunction(()=>window.player && !player.paused && player.currentTime > 0.1);
  await row.locator('.play').click();
}

// Use the app's single-recording picker on a real temporary file too.
// Removing the download simulates disconnecting the external storage.
async function importSound(browser, from, expected) {
  const [sound] = await Promise.all([from.waitForEvent('download'), from.evaluate(async()=>{
    const [key] = await SD.Store.keys('audio');
    SD.Files.download('synthetic.webm',(await SD.Store.get('audio',key)).blob);
  })]);
  const ctx = await device(browser);
  let page = await start(ctx);
  await page.locator('#tab-sing').click();
  const [picker] = await Promise.all([page.waitForEvent('filechooser'),
    page.getByRole('button',{name:'파일 불러오기'}).click()]);
  const path = await sound.path();
  await picker.setFiles(path);
  await sheet(page).getByLabel('1번째 녹음 이름').fill('파일 합성음');
  await click(page,'넣기');
  await persisted(page,async()=> (await SD.Store.keys('days')).length===1);
  await sound.delete();
  await assert.rejects(fs.access(path),{code:'ENOENT'});
  page = await start(ctx);
  await page.locator('#main-tab-songs').click();
  await page.locator('[data-fk=seg-recs]').click();
  await page.locator('#view .recs .rec .play').click();
  await page.waitForFunction(()=>window.player && !player.paused && player.currentTime>0.1);
  assert.deepEqual(await page.evaluate(async()=>{
    const [key] = await SD.Store.keys('audio');
    const {blob} = await SD.Store.get('audio',key);
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))];
  }),expected);
  await ctx.close();
  console.log('PASS direct file import, source removed, restart, first playback and SHA-256');
}

async function journey(browser) {
  const src = await device(browser,sourceRoot), from = await start(src);
  const source = await makeSource(from);
  if (sourceRoot===current) await importSound(browser,from,source.digest);
  // Mimic extra fields retained for forward compatibility. No real credentials or permissions.
  await from.evaluate(value=>{
    const {settings,days} = __sdTest.S;
    const day = Object.values(days).find(d=>d.recs.length);
    settings.session = {token:value};
    settings.drills[0].privateKey = value;
    settings.plan.token = value;
    settings.reminder = {on:true,h:17,m:23};
    day.session = value;
    day.fb[0].token = value;
    day.recs[0].drm = value;
    day.recs[0].marks[0].token = value;
  },sentinel);
  const {file,download:original} = await download(from);
  if (sourceRoot===current) {
    const manifest = await from.evaluate(async bytes=>{
      const zip = await SD.readZip(new Blob([Uint8Array.from(bytes)]));
      return JSON.parse(await (await zip.get('songdiary.json').read()).text());
    },Array.from(file.buffer));
    assert.equal(JSON.stringify(manifest).includes(sentinel),false);
    assert.deepEqual(manifest.settings.reminder,{h:17,m:23});
    assert.equal(manifest.v,2);
  }
  console.log('PASS synthetic recording, diary, custom feedback tag, bookmark, favorite, settings and ZIP download');

  const dst = await device(browser);
  let page = await start(dst);
  assert.deepEqual(await page.evaluate(()=>SD.Store.keys('days')),[]);
  // An in-memory setFiles buffer hides File.slice() references to removable media.
  const path = await original.path();
  await restore(page,path);
  await original.delete();
  await assert.rejects(fs.access(path),{code:'ENOENT'});
  await src.close();
  page = await start(dst);
  const privacy = await page.evaluate(async value=>{
    const settings = await SD.Store.get('meta','settings');
    const days = await SD.Store.all('days');
    return {leak:JSON.stringify({days,settings}).includes(value), reminder:settings.reminder};
  },sentinel);
  assert.deepEqual(privacy,{leak:false,reminder:{on:false,h:17,m:23}});
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  assert.equal(await page.locator('#tb-subtitle').innerText(),'합성 연습장');
  await page.locator('#tab-after').click();
  assert.equal(await page.locator('#ta-memo').inputValue(),'오프라인 일기 메모');
  assert.equal(await page.locator('.k-fb .item-btn .tag').innerText(),'합성 주제');
  // First playback must succeed without any earlier blob access by this test.
  await play(page,'합성 440Hz');
  assert.deepEqual(await page.evaluate(snapshot),source);
  console.log('PASS offline fresh import, source removed, restart, first playback, audio SHA-256 and metadata');

  await page.locator('#view .recs .more').click();
  assert.equal(await sheet(page).getByLabel('녹음한 날짜').inputValue(),source.days[0].date);
  assert.equal(await sheet(page).locator('.mark input').inputValue(),'구간 메모');
  await sheet(page).getByLabel('녹음 이름').fill('옮긴 연습');
  await sheet(page).locator('.mark input').fill('옮긴 구간 메모');
  await sheet(page).getByLabel('녹음한 날짜').fill('2020-03-01');
  await click(page,'닫기');
  await persisted(page,async()=>{
    const r=(await SD.Store.get('days','2020-03-01'))?.recs[0];
    return r?.title==='옮긴 연습' && r.marks[0]?.text==='옮긴 구간 메모';
  });
  page = await start(dst);
  await play(page,'옮긴 연습');
  const edited = await page.evaluate(snapshot);
  assert.deepEqual(edited.digest,source.digest);
  await restore(page,file,true);
  page = await start(dst);
  await play(page,'옮긴 연습');
  assert.deepEqual(await page.evaluate(snapshot),edited);
  console.log('PASS move, rename, marker edit, restart, same-file reimport without duplicate or lost edit');
  await dst.close();
  return file;
}

// Simulate only Capacitor's cache and document picker. No real Android I/O.
function mockAndroid() {
  const paths = new Map();
  const test = window.transferTest = {paths, mode:'cancel', calls:0, appends:0};
  const fs = {
    async readdir() { return {files:[]}; },
    async deleteFile({path}) { paths.delete(path); },
    async writeFile({directory,path,data}) {
      if (directory!=='CACHE' || !/^backup-transfer\/[a-f0-9]{32}\.part$/.test(path))
        throw Error('Manual backup left private staging area');
      paths.set(path,[data]);
    },
    async appendFile({path,data}) { paths.get(path).push(data); test.appends++; },
    async rename({from,to}) { paths.set(to,paths.get(from)); paths.delete(from); },
    async getUri({path}) { return {uri:'file:///cache/'+path}; }
  };
  const plugin = {
    addListener(){}, async takeSharedFiles(){return {files:[]};}, async keepAwake(){},
    async saveBackup({token,name,size}) {
      const parts = paths.get('backup-transfer/'+token);
      const blob = new Blob(parts.map(b => Uint8Array.from(atob(b),c=>c.charCodeAt(0))));
      if (blob.size!==size || !name.endsWith('.zip')) throw Error('Staged size or extension mismatch');
      test.calls++;
      if (test.mode==='cancel') return {cancelled:true};
      if (test.mode==='unplugged') throw new Error('Synthetic USB disconnect');
      test.document = blob;
      return {cancelled:false};
    }
  };
  window.Capacitor = {
    isNativePlatform:()=>true,
    Plugins:{Filesystem:fs,SongDiary:plugin},
    async nativePromise(p,m) {
      if (p==='WebView' && m==='getServerBasePath') return {path:'public'};
      if (p==='Filesystem' && m==='readdir') return {files:[]};
      throw Error('Unexpected bridge call: '+p+'.'+m);
    }
  };
}

async function checkAndroid(browser,file) {
  const ctx = await device(browser);
  await ctx.addInitScript(mockAndroid);
  const page = await start(ctx);
  await restore(page,file);
  await play(page,'합성 440Hz');
  const source = await page.evaluate(snapshot);
  await page.locator('#btn-settings').click();
  const exportZip = () => click(page,'전체 백업 (녹음 포함)');
  await exportZip();
  await page.waitForFunction(()=> transferTest.calls===1 && transferTest.paths.size===0);
  assert.equal(await page.evaluate(()=>!!transferTest.document), false);
  await page.evaluate(()=>{transferTest.mode='unplugged';});
  await exportZip();
  await page.waitForFunction(()=> transferTest.calls===2 && transferTest.paths.size===0);
  await page.locator('#toast.show').filter({hasText:'백업을 완료하지 못했어요'}).waitFor();
  assert.deepEqual(await page.evaluate(snapshot),source);
  await page.evaluate(()=>{transferTest.mode='success';});
  await exportZip();
  await page.waitForFunction(()=> transferTest.calls===3 && transferTest.paths.size===0);
  const digest = await page.evaluate(async()=>{
    const zip = await SD.readZip(transferTest.document);
    const json = JSON.parse(await (await zip.get('songdiary.json').read()).text());
    const take = Object.values(json.days).flatMap(d=>d.recs)[0];
    const audio = await zip.get(json.audio[take.aud].file).read();
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await audio.arrayBuffer()))];
  });
  assert.deepEqual(digest,source.digest);
  const status = await page.evaluate(async()=>{
    const blob = new Blob([new Uint8Array(3*1024*1024), 'end']);
    await SD.Files.saveBackup('sample.zip',blob);
    const tail = await transferTest.document.slice(-3).text();
    delete Capacitor.Plugins.SongDiary.saveBackup;
    return {tail,appends:transferTest.appends,staged:transferTest.paths.size};
  });
  assert.deepEqual(status,{tail:'end',appends:1,staged:0});
  await exportZip();
  await page.locator('#toast').filter({hasText:'백업 보내기'}).waitFor();
  assert.equal(await page.evaluate(()=>transferTest.paths.size),0);
  console.log('PASS mocked Android cache, picker cancel, simulated disconnect and retry, audio SHA-256, chunking and older bridge refusal');
  await ctx.close();
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
    args:['--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
  try {
    const file = await journey(browser);
    await checkAndroid(browser,file);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
