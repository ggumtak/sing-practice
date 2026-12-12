// Offline replay. Extract assets/public from the verified v0.0.3 release APK first.
// node tests/release-replay.cjs work/ota/www work/ota/latest.json
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(process.argv[2]);
const feed = fs.readFileSync(process.argv[3]);
const channel = 'https://raw.githubusercontent.com/ggumtak/sing-practice/songdiary-ota/latest.json';
const digest = data => crypto.createHash('sha256').update(data).digest('hex');
const release = JSON.parse(fs.readFileSync(path.join(root,'release.json')));
const changed = new Set(['app.js','app.css']);
assert.equal(release.code, 203);
assert.equal(release.version, '0.0.3');
assert.equal(digest(feed), '8a87369152863999161c6e25a3ed9b0f055df82f213a9b7ab60ad77168d3da81');

// Native visibility and APK info only. No permissions, device, or filesystem writes.
function bridge(build) {
  window.Capacitor = {
    isNativePlatform: () => true,
    Plugins: { App: { getInfo: async () => ({version:'0.0.3',build:String(build)}), addListener() {} } },
    async nativePromise(plugin,method) {
      if (plugin==='WebView' && method==='getServerBasePath') return {path:'public'};
      if (plugin==='Filesystem' && method==='readdir') return {files:[]};
      throw Error('Unexpected bridge call: '+plugin+'.'+method);
    }
  };
  navigator.mediaDevices.getUserMedia = async () => {
    const ctx = new AudioContext(), osc = ctx.createOscillator(), dest = ctx.createMediaStreamDestination();
    osc.frequency.value = 440;
    osc.connect(dest); osc.start(); await ctx.resume();
    return dest.stream;
  };
}

async function snapshot() {
  const days = await SD.Store.all('days');
  const takes = days.flatMap(([,d])=>d.recs);
  if (takes.length!==1 || takes[0].src!=='mic') throw Error('Expected one synthetic recording');
  const {blob} = await SD.Store.get('audio',takes[0].aud);
  if (!blob.size || blob.size!==takes[0].size) throw Error('Missing audio');
  const sha = await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
  const settings = await SD.Store.get('meta','settings');
  if (!settings) throw Error('Missing synthetic profile settings');
  return {days, settings, audio:[...new Uint8Array(sha)], audioKeys:await SD.Store.keys('audio')};
}

async function run(browser, build) {
  const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors = [], served = new Set();
  page.setDefaultTimeout(8000);
  page.on('pageerror', e=>errors.push(e.message));
  await page.addInitScript(bridge,build);
  let tamper=false, overlay=false, checks=0;
  await page.route('**/*', route=>{
    const u = new URL(route.request().url());
    if (u.origin+u.pathname===channel) {
      checks++;
      const modified = JSON.parse(feed);
      modified.body += ' ';
      return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'}, contentType:'application/json',
        body:tamper ? JSON.stringify(modified) : feed});
    }
    if (u.origin!=='https://localhost') return route.abort();
    const file = u.pathname.slice(1) || 'index.html';
    // Only the two minimum-APK boundary tests simulate an older web version.
    if (file==='release.json' && build!==203) return route.fulfill({json:{...release,code:202}});
    if (overlay && changed.has(file)) served.add(file);
    const source = served.has(file) ? path.resolve(__dirname,'../www') : root;
    const asset = path.resolve(source,file);
    if (!asset.startsWith(source+path.sep)) return route.abort();
    return route.fulfill({path:asset});
  });
  await page.goto('https://localhost/');
  await page.locator('[data-fk=quick-record]').waitFor();
  await page.locator('#btn-settings').click();
  const update = page.locator('[data-fk=ota-check]');
  assert.equal(await update.innerText(),'업데이트 확인');
  assert.equal(await update.locator('xpath=ancestor::div[contains(@class,"set-block")]//h4').innerText(),'앱 정보');
  await update.click();
  if (build!==203) {
    const install = page.getByRole('button',{name:'지금 업데이트'});
    await install.waitFor();
    assert.equal(await install.isDisabled(),build<100);
    console.log('PASS simulated APK build',build,'install disabled:',build<100);
  } else {
    await page.getByText('최신 버전이에요 (0.0.3)',{exact:true}).waitFor();
    assert.ok(checks>0);
    const {published,latest} = await page.evaluate(()=>OTA.check());
    assert.equal(latest,null);
    assert.equal(published.minApk,100);
    assert.equal(published.code,release.code);
    assert.equal(published.version,release.version);
    assert.equal(published.releaseJson,digest(fs.readFileSync(path.join(root,'release.json'))));
    assert.deepEqual(published.files,release.files);
    for (const [file,hash] of Object.entries(published.files))
      assert.equal(digest(fs.readFileSync(path.join(root,file))),hash,file);
    tamper=true;
    await assert.rejects(page.evaluate(()=>OTA.check()),/bad-signature/);
    tamper=false;
    console.log('PASS release menu, signed feed,',Object.keys(published.files).length,'hashes, modified body rejected');

    await page.reload();
    await page.locator('[data-fk=quick-record]').click();
    const click = name=>page.locator('.sheet.open').getByRole('button',{name,exact:true}).click();
    await click('녹음 시작');
    await page.waitForTimeout(1600);
    await click('끝내기');
    await click('저장하기');
    await page.locator('#toast.show').filter({hasText:'녹음을 저장했어요'}).waitFor();
    const saved = await page.evaluate(snapshot);
    // Same origin, same IndexedDB. A browser asset swap is not an Android install.
    overlay=true;
    await page.reload();
    await page.locator('#tab-sing').click();
    assert.deepEqual(served,changed);
    assert.deepEqual(await page.evaluate(snapshot),saved);
    await page.evaluate(()=>{
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function(...args) {
        window.replayPlayer = this;
        return play.apply(this,args);
      };
    });
    await page.locator('#sec-recs .rec .play').click();
    await page.locator('#sec-recs .play[data-state=pause]').waitFor();
    await page.waitForFunction(()=>window.replayPlayer?.currentTime>0.1);
    console.log('PASS synthetic take, unchanged settings, day and audio SHA-256, playback after same-origin overlay');
  }
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
    args:['--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
  try {
    for (const build of [203,99,100]) await run(browser,build);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
