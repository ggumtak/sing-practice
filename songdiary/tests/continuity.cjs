// node tests/continuity.cjs work/main/www work/prev/www www
// Only local, freshly seeded profiles and synthesized AudioBuffer input.
const {chromium} = require('playwright');
const {Worker} = require('node:worker_threads');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {seed} = require('./recorder-perf.cjs');
const roots = process.argv.slice(2).map(p=>path.resolve(p));
const labels = ['main','c288bcc','candidate'];
const base = 'http://127.0.0.1:3199/';
const out = process.env.OUT || 'work/continuity';
const seconds = Number(process.env.SECONDS_AUDIO || 183);
fs.mkdirSync(out,{recursive:true});

// A continuous deterministic noise watermark under a different tone every 100 ms.
// Write the exact input samples for matching against the decoded file.
const rate = 48000, samples = new Float32Array((seconds+30)*rate);
let state = 421;
for (let i=0;i<samples.length;i++) {
  state = (Math.imul(state,1664525)+1013904223)>>>0;
  const tone = 400+100*(Math.floor(i/4800)*13%23);
  samples[i] = 0.35*Math.sin(2*Math.PI*tone*i/rate) + 0.4*(state/2147483648-1);
}
fs.writeFileSync(out+'/source.f32',Buffer.from(samples.buffer));

async function prepare(page,root) {
  await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    const file=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));
    if (u.origin!==new URL(base).origin || !file.startsWith(root+path.sep)) return r.abort();
    return r.fulfill({path:u.pathname==='/source.f32'?out+'/source.f32':file});
  });
  await page.goto(base);
  await page.waitForSelector('[data-fk=quick-record]');
  await page.evaluate(seed);
  await page.reload();
  await page.waitForSelector('[data-fk=quick-record]');
  await page.evaluate(async()=>{
    const raw = new Float32Array(await (await fetch('/source.f32')).arrayBuffer());
    const ctx = new AudioContext({sampleRate:48000});
    const src = ctx.createBufferSource(), dest = ctx.createMediaStreamDestination();
    src.buffer = ctx.createBuffer(1,raw.length,48000);
    src.buffer.copyToChannel(raw,0);
    src.connect(dest);
    navigator.mediaDevices.getUserMedia=async()=>dest.stream;
    window.probe={events:[],chunks:[],ctx,src};
    for (const kind of ['start','pause','resume','stop']) {
      const fn=MediaRecorder.prototype[kind];
      MediaRecorder.prototype[kind]=function(...args) {
        if (kind==='start') this.addEventListener('dataavailable',e=>{
          if(e.data.size) probe.chunks.push([performance.now(),e.timecode,e.data.size]);
        });
        probe.events.push({kind,wall:performance.now(),source:ctx.currentTime,ui:document.querySelector('.rc-time').textContent});
        return fn.apply(this,args);
      };
    }
  });
  await page.locator('[data-fk=quick-record]').click();
  await page.getByRole('button',{name:'녹음 시작',exact:true}).waitFor();
}

async function record({main,seconds}) {
  const {ctx,src,events,chunks}=probe;
  const click=name=>[...document.querySelectorAll('.sheet.open button')].find(b=>b.textContent===name).click();
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const until=async(fn,max=20000)=>{
    const end=performance.now()+max;
    while (!fn()) { if(performance.now()>end) throw Error(String(fn)); await wait(15); }
  };
  await ctx.resume();
  const origin=ctx.currentTime+0.1;
  src.start(origin);
  await wait(500);
  click('녹음 시작');
  // Count source seconds, not wall seconds. Exclude exactly one deliberate pause.
  await until(()=>ctx.currentTime-events[0].source>=seconds/2,seconds*1800);
  click(main?'잠깐 멈춤':'일시정지');
  await wait(1000);
  click(main?'이어서':'녹음 재개');
  await until(()=>ctx.currentTime-events[2].source>=seconds/2,seconds*1800);
  click(main?'끝내기':'녹음 중지');
  await until(()=>document.querySelector('.rc-review input'));
  const ui=document.querySelector('.rc-time').textContent;
  const draft=await SD.Store.get('meta','recDraft');
  click('저장하기');
  await until(()=>main?document.querySelector('#toast.show'):document.querySelector('.rc-saved'));
  const takes=(await SD.Store.all('days')).flatMap(([,d])=>d.recs).filter(r=>r.src==='mic');
  if(takes.length!==1) throw Error('take count');
  const {blob}=await SD.Store.get('audio',takes[0].aud);
  const bytes=chunks.reduce((s,c)=>s+c[2],0);
  if(bytes!==blob.size || !draft || draft.blob.size!==bytes) throw Error('byte mismatch');
  const b64=await new Promise(resolve=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(blob);
  });
  return {origin,events,ui,saved:takes[0].dur,bytes,mime:blob.type,chunks,b64};
}

async function period(condition,order) {
  const clients=[],workers=[];
  const count=condition==='busy'?4:0;
  try {
    for (const i of order) {
      const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
        args:['--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
      const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,timezoneId:'Asia/Seoul'});
      clients.push({browser,page,i});
      await prepare(page,roots[i]);
    }
    // Equal, bounded synthetic CPU competition. No APK build or network work.
    for(let i=0;i<count;i++) workers.push(new Worker(`
      const end=Date.now()+${seconds*4000+30000};
      let n=1;
      while(Date.now()<end) for(let j=0;j<100000;j++) n=Math.imul(n,1664525)+1013904223;
      require('node:worker_threads').parentPort.postMessage(n);
    `,{eval:true}));
    await new Promise(r=>setTimeout(r,500));
    const loadStart=process.cpuUsage(), wallStart=performance.now();
    console.log(condition,order,'start');
    await Promise.all(clients.map(async({i,page})=>{
      const {b64,...result}=await page.evaluate(record,{main:i===0,seconds});
      const file=out+'/'+condition+'-'+labels[i];
      fs.writeFileSync(file+'.mp4',Buffer.from(b64,'base64'));
      fs.writeFileSync(file+'.json',JSON.stringify(result));
      console.log(file,result.events,result.ui,result.bytes);
    }));
    const cpu=process.cpuUsage(loadStart);
    fs.writeFileSync(out+'/'+condition+'-cpu.json',JSON.stringify({order,count,elapsedMs:performance.now()-wallStart,cpu}));
  } finally {
    await Promise.all(workers.map(w=>w.terminate()));
    await Promise.all(clients.map(c=>c.browser.close()));
  }
}
(async()=>{
  assert.equal(roots.length,3);
  const conditions = ['idle','busy'];
  if (process.env.BUSY_FIRST) conditions.reverse();
  await period(conditions[0],[0,1,2]);
  await period(conditions[1],[2,1,0]);
})().catch(e=>{ console.error(e); process.exitCode=1; });
