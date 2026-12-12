// Run from songdiary. Each www directory must be a local export of this app.
// node tests/recorder-perf.cjs work/main/www work/initial/www www > work/results.jsonl
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const roots = process.argv.slice(2).map(p => path.resolve(p));
// BLOCKS=12 node tests/recorder-perf.cjs work/ota/www work/c288/www www > work/stop.jsonl
const blocks = Number(process.env.BLOCKS || 0);
if (require.main === module) {
  assert(Number.isInteger(blocks) && blocks>=0 && blocks%6===0);
  assert.equal(roots.length, 3);
}
const url = 'http://127.0.0.1:3199/';
const labels = blocks ? ['release', 'c288bcc', 'candidate'] : ['main', 'initial', 'candidate'];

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
  const listStart = now();
  await measure('library', () => q('[data-fk=seg-recs]').click(), () => q('.recs .rec'));
  // The first screen is usable before every offscreen player has been built.
  const complete = () => document.querySelectorAll('#view .recs .rec').length === 2881;
  const immediate = complete();
  if (immediate) m.allRows = m.library;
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
  if (!immediate) {
    await until(complete);
    m.allRows = Math.round(now()-listStart);
  }
  const end = now();
  await sleep(150);
  for (const [k,a,b] of [['boot',0,start],['flow',start,beforeList],['save',save,played],['list',beforeList,scroll],['scroll',scroll,prev],['fill',prev,end]]) {
    const durations = tasks.filter(([t])=>t>=a && t<b).map(([,d])=>d);
    m[k+'Tasks'] = durations.length;
    m[k+'Max'] = Math.max(0,...durations);
  }
  const ids = [...document.querySelectorAll('#view .recs .rec')].map(r=>r.dataset.rec);
  if (new Set(ids).size!==2881 || ids.at(-1)!=='sample-480-0') throw Error('missing or duplicate row');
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

// Keep the library fixed and exercise the real recorder repeatedly in the same page.
async function controls({main, split, benchmark}) {
  // Record the first paint of the button text separately from the historical
  // two-frame proxy. The observer can report asynchronously, even after discard.
  const paints = new Map();
  if (benchmark) {
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) if (e.identifier.startsWith('save-')) {
        paints.set(e.identifier,e.renderTime);
      }
    }).observe({type:'element'});
  }
  // In a separate diagnostic run, time the browser API within the click handler.
  const api = {};
  if (split) for (const key of ['resume','stop']) {
    const method = MediaRecorder.prototype[key];
    MediaRecorder.prototype[key] = function(...args) {
      const start = performance.now();
      if (key==='stop') {
        const onstop = this.onstop;
        this.onstop = function(event) {
          const begin = performance.now();
          api.delivery = begin-start;
          try { return onstop.call(this,event); }
          finally {
            api.review = performance.now()-begin;
            if (benchmark) btn('저장하기').setAttribute('elementtiming','save-'+results.length);
          }
        };
      }
      try { return method.apply(this,args); }
      finally { api[key] = performance.now()-start; }
    };
  }
  const frame = () => new Promise(resolve=>requestAnimationFrame(resolve));
  const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
  const btn = t => [...document.querySelectorAll('.sheet.open button')].find(b=>b.textContent===t);
  const results = [];
  async function until(fn) {
    const end = performance.now()+8000;
    while (!fn()) { if (performance.now()>end) throw Error(String(fn)); await frame(); }
  }
  await until(()=>document.querySelector('[data-fk=quick-record]'));
  document.querySelector('[data-fk=quick-record]').click();
  await until(()=>btn('녹음 시작'));
  await wait(350);
  for (let i=0;i<8;i++) {
    const row = {};
    const press = async (key, name, ready) => {
      const button = btn(name);
      const start = performance.now();
      button.click();
      row[key+'Handler'] = +(performance.now()-start).toFixed(2);
      if (split) row[key+'API'] = +api[key].toFixed(2);
      await until(ready);
      row[key+'DOM'] = +(performance.now()-start).toFixed(2);
      if (split && key==='stop') {
        if (benchmark) row.stopStart = start;
        row.delivery = +api.delivery.toFixed(2);
        row.review = +api.review.toFixed(2);
      }
      await frame(); await frame();
      row[key] = +(performance.now()-start).toFixed(2);
    };
    btn('녹음 시작').click();
    await wait(640+i*3);
    btn(main?'잠깐 멈춤':'일시정지').click();
    await wait(160);
    await press('resume',main?'이어서':'녹음 재개',()=>document.querySelector('.recorder.on:not(.paused)'));
    await wait(520+i*3);
    await press('stop',main?'끝내기':'녹음 중지',()=>btn('저장하기'));
    results.push(row);
    // Keep the rendered element connected through delivery of its timing entry.
    if (benchmark) await wait(100);
    btn('버리고 다시 녹음').click();
    await until(()=>btn('녹음 시작'));
  }
  if (benchmark) {
    await wait(250);
    results.forEach((row,i)=>{
      const painted = paints.get('save-'+i);
      row.paint = painted ? +(painted-row.stopStart).toFixed(2) : null;
      delete row.stopStart;
    });
  }
  return results;
}

// Measure the original 2,880 takes without inserting a new one. Include the cost of
// offscreen work and a jump to the oldest recording while the list is still filling.
async function historyScreen() {
  const q = s => document.querySelector(s);
  const frame = () => new Promise(resolve=>requestAnimationFrame(resolve));
  const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
  const now = () => performance.now();
  const until = async f => {
    const end = now()+15000;
    while (!f()) { if (now()>end) throw Error(String(f)); await frame(); }
  };
  await until(()=>q('[data-fk=quick-record]'));
  q('.tab[data-tab=songs]').click();
  await until(()=>q('[data-fk=seg-recs]'));
  await wait(350);
  const start=now();
  q('[data-fk=seg-recs]').click();
  await until(()=>q('#view .rec'));
  await frame(); await frame();
  const visible=now();
  const rows = ()=>document.querySelectorAll('#view .recs .rec');
  const immediate = rows().length===2880;
  const times=[];
  await wait(250);
  const scroll=now();
  let t=scroll;
  for (let i=0;i<60;i++) {
    window.scrollBy({top:120,behavior:'instant'});
    await frame();
    times.push(now()-t);
    t=now();
  }
  const end=now();
  if (scrollY<6000) throw Error('short scroll');
  window.scrollTo(0,document.documentElement.scrollHeight);
  const last='[data-rec="sample-480-0"]';
  await until(()=>q(last));
  const jump=now();
  await until(()=>rows().length===2880);
  const done=now();
  const ids=[...rows()].map(r=>r.dataset.rec);
  if (new Set(ids).size!==2880 || ids[0]!=='sample-1-5' || ids.at(-1)!=='sample-480-0') throw Error('row order/count');
  await wait(200);
  const stats=(a,b)=>tasks.filter(([t,d])=>t+d>a && t<b).map(([,d])=>d);
  // Repaint via a favorite toggle at the far end. The same control must retain focus.
  const star=q(last+' .star');
  star.focus();
  star.click();
  await until(()=>q(last+' .star')?.getAttribute('aria-pressed')==='true');
  if (document.activeElement.dataset.fk!==star.dataset.fk) throw Error('lost focus');
  const best = [...document.querySelectorAll('#view button')].find(b=>b.textContent==='베스트만');
  best.click();
  await frame();
  if (rows().length!==1 || !q(last)) throw Error('favorite filter');
  return {visible:Math.round(visible-start),scroll:Math.round(end-scroll),
    p95:+times.sort((a,b)=>a-b)[56].toFixed(1),jump:Math.round(jump-end),
    allRows:Math.round((immediate?visible:done)-start),
    renderTasks:stats(start,scroll),scrollTasks:stats(scroll,end),afterTasks:stats(end,done)};
}

async function main() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH, args:['--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
  try {
    const orders = [[0,1,2],[2,1,0],[1,2,0],[0,2,1],[2,0,1],[1,0,2]];
    const rounds = blocks || Number(process.env.ROUNDS || (process.env.STRESS || process.env.RECOVERY ? 1 : 6));
    for (let i=0;i<rounds;i++) for (const j of orders[i%orders.length]) {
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
      if (process.env.HISTORY) {
        const results = await page.evaluate(historyScreen);
        assert.deepEqual(errors,[]);
        console.log(JSON.stringify({version:labels[j],round:i+1,...results}));
        await page.close();
        continue;
      }
      if (blocks || process.env.CONTROLS) {
        const timings = await page.evaluate(controls, {main:opts.main, split:!!(blocks || process.env.SPLIT), benchmark:!!blocks});
        assert.deepEqual(errors,[]);
        console.log(JSON.stringify({version:labels[j], round:i+1, timings}));
        await page.close();
        continue;
      }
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
module.exports = { seed };
if (require.main === module) main().catch(e=>{console.error(e);process.exitCode=1;});
