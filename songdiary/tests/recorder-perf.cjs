// Run from songdiary. Each www directory must be a local export of this app.
// node tests/recorder-perf.cjs work/main/www work/initial/www www > work/results.jsonl
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const roots = process.argv.slice(2).map(p => path.resolve(p));
assert.equal(roots.length, 3);
const url = 'http://127.0.0.1:3199/';
const labels = ['main', 'initial', 'candidate'];

async function seed() {
  const days = [], audio = [];
  // 100 ms, 8 kHz, mono PCM. Every take has its own IndexedDB audio key.
  const bytes = new ArrayBuffer(1644), v = new DataView(bytes);
  for (const [pos, s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])
    [...s].forEach((c,i) => v.setUint8(pos+i, c.charCodeAt(0)));
  for (const [pos,n] of [[4,1636],[16,16],[24,8000],[28,16000],[40,1600]]) v.setUint32(pos,n,true);
  for (const [pos,n] of [[20,1],[22,1],[32,2],[34,16]]) v.setUint16(pos,n,true);
  for (let i=0;i<800;i++) v.setInt16(44+2*i, 9000*Math.sin(2*Math.PI*440*i/8000),true);
  const today = Date.parse(new Date().toLocaleDateString('sv-SE'));
  for (let d=480;d>0;d--) {
    const at = today - d*86400000, date = new Date(at).toISOString().slice(0,10);
    const recs = [];
    for (let i=0;i<6;i++) {
      const id = 'sample-'+d+'-'+i;
      const song = d===480 && i<2 ? '오래된 곡' : i===5 ? null : '연습 '+(d%80);
      const blob = new Blob([bytes], {type:'audio/wav'});
      recs.push({id, aud:id, song, songTitle:song || '', title:id, mime:blob.type, size:blob.size, dur:0.1, at:at+i, marks:[]});
      audio.push([id,{blob, mime:blob.type, size:blob.size, at:at+i}]);
    }
    days.push([date, {date,recs,updatedAt:at,createdAt:at}]);
  }
  await SD.Store.write('audio',audio);
  await SD.Store.write('days',days);
}

function instrument() {
  window.tasks = [];
  new PerformanceObserver(list => list.getEntries().forEach(e => tasks.push([e.startTime,e.duration])))
    .observe({type:'longtask', buffered:true});
  window.chunks = [];
  const start = MediaRecorder.prototype.start;
  MediaRecorder.prototype.start = function(...args) {
    this.addEventListener('dataavailable', e => { if (e.data.size) chunks.push(e.data.size); });
    return start.apply(this,args);
  };
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function(...args) {
    this.addEventListener('playing', () => { window.played = performance.now(); }, {once:true});
    return play.apply(this,args);
  };
  navigator.mediaDevices.getUserMedia = async () => {
    if (window.deny) throw new DOMException('test','NotAllowedError');
    const ctx = new AudioContext(), osc = ctx.createOscillator(), out = ctx.createMediaStreamDestination();
    window.toneContext = ctx;
    osc.frequency.value = 440;
    osc.connect(out); osc.start(); await ctx.resume();
    return out.stream;
  };
}

async function run({main, old, long}) {
  const q = s => document.querySelector(s);
  const now = () => performance.now();
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  async function until(f) {
    const t = now();
    while (!f()) {
      if (now()-t > 15000) throw Error(String(f));
      await frame();
    }
  }
  const button = name => [...document.querySelectorAll('.sheet.open button')].find(b => b.textContent === name);
  const m = {};
  async function measure(key, act, done) {
    const t = now();
    act();
    await until(done);
    if (key==='save') m.confirm = Math.round(now()-t);
    await frame(); await frame();
    m[key] = Math.round(now()-t);
  }
  await until(() => q('[data-fk=quick-record]'));
  await frame(); await frame();
  m.boot = Math.round(now());
  await sleep(350);
  await measure('open', () => q('[data-fk=quick-record]').click(), () => button('녹음 시작'));
  await sleep(320);
  const start = now(), audioStart = toneContext.currentTime;
  await measure('start', () => button('녹음 시작').click(), () => q('.recorder.on'));
  await sleep(long ? 36000 : 650);
  if (long) m.partial = !!(await SD.Store.get('meta','recDraft'))?.partial;
  const pause = now(), audioPause = toneContext.currentTime;
  await measure('pause', () => button(main?'잠깐 멈춤':'일시정지').click(), () => q('.recorder.paused'));
  await sleep(180);
  const resume = now(), audioResume = toneContext.currentTime;
  await measure('resume', () => button(main?'이어서':'녹음 재개').click(), () => q('.recorder.on:not(.paused)'));
  if (long) {
    m.draftBytes = [];
    for (let i=0;i<4;i++) {
      await sleep(36000);
      const draft = await SD.Store.get('meta','recDraft');
      if (!draft?.partial || !(draft.blob.size > (m.draftBytes.at(-1) || 0))) throw Error('partial draft did not grow');
      m.draftBytes.push(draft.blob.size);
    }
  } else await sleep(600);
  const stop = now(), audioStop = toneContext.currentTime;
  await measure('stop', () => button(main?'끝내기':'녹음 중지').click(), () => button('저장하기'));
  const sel = q('.rc-review select');
  const pick = now();
  sel.value = old ? '오래된 곡' : '';
  sel.dispatchEvent(new Event('change'));
  m.selectMs = +(now()-pick).toFixed(2);
  const title = q('.rc-review input').value;
  await frame();
  const save = now();
  await measure('save', () => button('저장하기').click(), () => main ?
    q('#toast.show')?.textContent.includes('저장했어요') : q('.sheet.open .rc-saved'));
  // Wait for sheet transitions before targeting the fresh take.
  await Promise.all(document.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished.catch(()=>{})));
  m.settled = Math.round(now()-save);
  if (main) q('#tab-sing').click();
  const row = main ? '#sec-recs .rec' : '.sheet.open .rc-saved .rec';
  await until(() => q(row));
  if (q(row+' .rec-title').textContent !== title) throw Error('wrong take');
  if (!main && q('.rc-saved [role=group]:last-child .rec-title').textContent !== (old?'sample-480-1':'sample-1-5')) throw Error('wrong comparison');
  q(row+' .play').scrollIntoView({block:'center'});
  await frame(); await frame();
  const click = now();
  q(row+' .play').click();
  await until(() => window.played > click);
  m.play = Math.round(played-click);
  m.saveToPlay = Math.round(played-save);
  await sleep(120);
  q(row+' .play').click();
  const beforeList = now();
  if (!main) button('연습으로 돌아가기').click();
  await sleep(330);
  q('.tab[data-tab=songs]').click();
  await until(() => q('[data-fk=seg-recs]'));
  await measure('library', () => q('[data-fk=seg-recs]').click(), () => q('.recs .rec'));
  if (document.querySelectorAll('#view .recs .rec').length !== 2881) throw Error('missing rows');
  await sleep(250);
  const intervals = [], scroll = now();
  let prev = scroll;
  for (let i=0;i<60;i++) {
    window.scrollBy({top:120,behavior:'instant'});
    await frame();
    const t = now(); intervals.push(t-prev); prev = t;
  }
  if (scrollY < 6000) throw Error('scroll did not move');
  m.scroll = Math.round(prev-scroll);
  m.frame95 = +intervals.sort((a,b)=>a-b)[56].toFixed(1);
  m.slowFrames = intervals.filter(t=>t>33.4).length;
  await sleep(150);
  for (const [k,a,b] of [['boot',0,start],['flow',start,beforeList],['save',save,played],['list',beforeList,scroll],['scroll',scroll,prev]]) {
    const durations = tasks.filter(([t])=>t>=a && t<b).map(([,d])=>d);
    m[k+'Tasks'] = durations.length;
    m[k+'Max'] = Math.max(0,...durations);
  }
  const days = await SD.Store.all('days');
  const takes = days.flatMap(([,d])=>d.recs).filter(r=>r.src==='mic');
  if (takes.length!==1 || takes[0].song !== (old?'오래된 곡':null) || await SD.Store.get('meta','recDraft')) throw Error('persistence');
  const {blob} = await SD.Store.get('audio',takes[0].aud);
  m.bytes = blob.size; m.chunks = chunks.length; m.mime = blob.type;
  m.lostBytes = chunks.reduce((s,v)=>s+v,0)-blob.size;
  m.activeMs = Math.round(pause-start+stop-resume);
  m.savedMs = Math.round(takes[0].dur*1000);
  if (long) {
    const decoded = await new AudioContext().decodeAudioData(await blob.arrayBuffer());
    m.sourceMs = Math.round(1000*(audioPause-audioStart+audioStop-audioResume));
    m.decodedMs = Math.round(decoded.duration*1000);
    const signal = decoded.getChannelData(0), step = Math.round(decoded.sampleRate/10);
    m.silent100ms = 0;
    for(let i=0; i+step<=signal.length; i+=step)
      if (!signal.subarray(i,i+step).some(x=>Math.abs(x)>0.01)) m.silent100ms++;
  }
  return m;
}

// Exercise the same dialog back path both during an outstanding retry and just after it.
async function recovery(page, main) {
  const open = () => page.locator('[data-fk=quick-record]').click();
  const click = name => page.locator('.sheet.open').getByRole('button',{name,exact:true}).click();
  await page.waitForSelector('[data-fk=quick-record]');
  await page.evaluate(()=>{window.deny=true;});
  await open();
  await page.getByText('마이크 권한이 꺼져 있어요.').waitFor();
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{window.deny=false;});
  await open();
  await click('녹음 시작');
  await page.waitForTimeout(1200);
  await click(main?'끝내기':'녹음 중지');
  await page.locator('.rc-review select').selectOption('오래된 곡');
  await page.evaluate(()=>{
    const store = SD.Store, put = store.put;
    let first = true;
    store.put = async function(...args) {
      if (args[0]==='audio') {
        if (first) { first=false; throw new DOMException('test','QuotaExceededError'); }
        await new Promise(resolve=>{window.finishRetry=resolve;});
      }
      return put.apply(this,args);
    };
  });
  await click('저장하기');
  await page.waitForSelector('.rc-acts .ink:enabled');
  assert(await page.evaluate(async()=>!!(await SD.Store.get('meta','recDraft'))?.blob.size));
  await click(main?'저장하기':'다시 저장');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.sheet.open .recorder').count(),1);
  await page.waitForFunction(() => typeof window.finishRetry === "function");
  await page.evaluate(()=>window.finishRetry());
  if (!main) {
    await page.waitForSelector('.rc-saved',{state:'attached'});
    await page.keyboard.press('Escape');
  }
  await page.waitForSelector('.sheet',{state:'detached'});
  await page.reload();
  await page.waitForSelector('[data-fk=quick-record]');
  const check = await page.evaluate(async()=>{
    const recordings = (await SD.Store.all('days')).flatMap(([,d])=>d.recs).filter(r=>r.src==='mic');
    return [recordings.length, recordings[0]?.songTitle, (await SD.Store.keys('audio')).length,
      !!(await SD.Store.get('meta','recDraft')), document.querySelector('#view').inert];
  });
  assert.deepEqual(check,[1,'오래된 곡',2881,false,false]);
}

async function main() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH, args:['--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
  try {
    const orders = [[0,1,2],[2,1,0],[1,2,0],[0,2,1],[2,0,1],[1,0,2]];
    for (let i=0;i<Number(process.env.ROUNDS || (process.env.STRESS || process.env.RECOVERY ? 1 : 6));i++) for (const j of orders[i%6]) {
      if (process.env.STRESS && process.env.STRESS!==labels[j]) continue;
      const page = await browser.newPage({viewport:{width:390,height:844},timezoneId:'Asia/Seoul',isMobile:true,hasTouch:true});
      const errors = [];
      page.on('pageerror', e=>errors.push(e.message));
      await page.route('**/*',route=>{
        const u = new URL(route.request().url());
        const file = path.resolve(roots[j], '.'+(u.pathname==='/'?'/index.html':u.pathname));
        if (u.origin!==new URL(url).origin || !file.startsWith(roots[j]+path.sep)) return route.abort();
        return route.fulfill({path:file});
      });
      await page.addInitScript(instrument);
      await page.goto(url);
      await page.waitForSelector('[data-fk=quick-record]');
      await page.evaluate(seed);
      await page.reload({waitUntil:'commit'});
      const opts = {main:j===0,old:i%2===0,long:!!process.env.STRESS};
      if (process.env.RECOVERY) {
        await recovery(page, opts.main);
        assert.deepEqual(errors,[]);
        console.log(labels[j], 'PASS denial, retry + immediate back, single saved recording after reload');
        await page.close();
        continue;
      }
      const m = await page.evaluate(run,opts);
      assert.deepEqual(errors,[]);
      console.log(JSON.stringify({version:labels[j],round:i+1,old:opts.old,long:opts.long,...m}));
      assert.equal(m.lostBytes,0);
      if(opts.long) assert(m.partial && !m.silent100ms && Math.abs(m.activeMs-m.decodedMs)<500);
      await page.close();
    }
  } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
