/* End-to-end browser & DSP verification for the vocal routine, weakness prescription,
 * 4-voice PDF starting pitches, and upgraded automatic grand piano scale trainer.
 * Run: node vocal-upgrade-check.cjs
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '../www');
const screenshots = process.env.SCREENSHOT_DIR || path.join(__dirname, 'screenshots');
fs.mkdirSync(screenshots, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.wav': 'audio/wav', '.flac': 'audio/flac' };
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0] === '/' ? '/index.html' : req.url.split('?')[0]));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
  try { res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream'); res.end(fs.readFileSync(file)); }
  catch { res.writeHead(404); res.end(); }
});

let browser;
const errors = [];
let checks = 0;
function check(ok, label) { assert.ok(ok, label); checks++; console.log('PASS ' + label); }
async function visible(page, selector) { await page.locator(selector).waitFor({ state: 'visible' }); }
async function noOverflow(page, label) {
  const res = await page.evaluate(() => {
    const doc = document.documentElement.scrollWidth <= innerWidth + 1;
    const sb = document.querySelector('.sheet.open .sheet-body');
    const sheet = !sb || sb.scrollWidth <= sb.clientWidth + 1;
    return { doc, sheet, dw: document.documentElement.scrollWidth, iw: innerWidth, sw: sb ? sb.scrollWidth : 0, cw: sb ? sb.clientWidth : 0 };
  });
  check(res.doc && res.sheet, `${label} (doc:${res.dw}/${res.iw} sheet:${res.sw}/${res.cw})`);
}
async function closeAllSheets(page) {
  for (let i = 0; i < 4; i++) {
    const open = await page.evaluate(() => !!document.querySelector('.sheet.open'));
    if (!open) break;
    await page.keyboard.press('Escape');
    await page.waitForTimeout(180);
  }
  await page.waitForFunction(() => !document.querySelector('.sheet.open'));
}

async function main() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  const custom = process.env.CHROMIUM_EXECUTABLE_PATH;
  browser = await chromium.launch({
    headless: true,
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', ...(custom ? ['--no-sandbox', '--no-zygote', '--single-process', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [])],
    ...(custom ? { executablePath: custom } : {})
  });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', permissions: ['microphone'] });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(url)) errors.push(`${r.status()} ${r.url()}`); });

  await page.goto(url);
  await visible(page, '[data-fk="quick-scale"]');
  await page.evaluate(() => document.fonts.ready);

  // ---------- 1. 4-voice PDF starting pitches & syllableAt ----------
  const voiceRes = await page.evaluate(() => {
    const SK = ScaleKit;
    return {
      count: SK.VOICES.length,
      protoSafe: SK.voiceOf('constructor').k === 'tenor' && SK.voiceOf('__proto__').k === 'tenor',
      sop1: SK.voiceStart(1, 'soprano'), sop12: SK.voiceStart(12, 'soprano'), sop25: SK.voiceStart(25, 'soprano'),
      alt1: SK.voiceStart(1, 'alto'), alt14: SK.voiceStart(14, 'alto'),
      ten1: SK.voiceStart(1, 'tenor'), ten12: SK.voiceStart(12, 'tenor'), ten25: SK.voiceStart(25, 'tenor'),
      bas1: SK.voiceStart(1, 'bass'), bas12: SK.voiceStart(12, 'bass'), bas25: SK.voiceStart(25, 'bass'),
      syl20a: SK.syllableAt(SK.BOOK[19], 0, 0),
      syl20b: SK.syllableAt(SK.BOOK[19], 0, 5),
      syl24_0: SK.syllableAt(SK.BOOK[23], 0, 0),
      syl24_1: SK.syllableAt(SK.BOOK[23], 0, 4),
      syl24_2: SK.syllableAt(SK.BOOK[23], 0, 5),
      syl25_0: SK.syllableAt(SK.BOOK[24], 0, 0),
      syl25_1: SK.syllableAt(SK.BOOK[24], 0, 1),
      sop25StartKept: __sdTest.normSettings({ scale: { voice: 'soprano', root: 79 } }).scale.root === 79
    };
  });
  check(voiceRes.count === 4 && voiceRes.protoSafe, '4 voice parts loaded and prototype-safe');
  check(voiceRes.sop1 === 55 && voiceRes.sop12 === 67 && voiceRes.sop25 === 79, 'Soprano PDF starting pitches exact (Ex1=G3, Ex12=G4, Ex25=G5)');
  check(voiceRes.alt1 === 52 && voiceRes.alt14 === 62 && voiceRes.ten1 === 48 && voiceRes.ten12 === 61 && voiceRes.ten25 === 67, 'Alto & Tenor PDF starting pitches exact');
  check(voiceRes.bas1 === 41 && voiceRes.bas12 === 56 && voiceRes.bas25 === 67, 'Bass PDF starting pitches exact (Ex1=F2, Ex12=G#3, Ex25=G4)');
  check(voiceRes.sop25StartKept, 'SCALE_HI supports Soprano Ex25 starting at G5 (MIDI 79)');
  check(voiceRes.syl20a.active === 0 && voiceRes.syl20b.active === 1 && voiceRes.syl20a.parts.length === 2, 'Ex20 syllableAt transitions from 음 to 우 on hold');
  check(voiceRes.syl24_0.active === 0 && voiceRes.syl24_1.active === 1 && voiceRes.syl24_2.active === 2 && voiceRes.syl24_0.parts.length === 3, 'Ex24 syllableAt highlights each vowel across 우→오→아');
  check(voiceRes.syl25_0.active === 0 && voiceRes.syl25_1.active === 1 && voiceRes.syl25_0.parts.length === 2, 'Ex25 syllableAt alternates 우→어 on tied steps');

  // ---------- 2. Diary auto-detection, WeaknessBar, AxisBalanceBar, ConditionTip ----------
  await page.evaluate(() => {
    const t = __sdTest;
    window.ymd = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    for (const k of Object.keys(t.S.days)) delete t.S.days[k];
    t.S.settings = t.normSettings(null);
    t.insertRoutine({});
    t.S.settings.book.cur = 20;
    t.S.settings.book.log = {
      5: { a: ymd(-40) }, 6: { a: ymd(-38) },
      14: { a: ymd(-30) }, 15: { a: ymd(-28) }, 16: { a: ymd(-25) }, 17: { a: ymd(-20) }, 18: { a: ymd(-16) }, 19: { a: ymd(-10) }, 20: { s: ymd(-3) }
    };
    t.S.settings.rounds = {
      17: { last: ymd(-2), n: 4 },
      19: { last: ymd(-5), n: 3 },
      20: { last: ymd(-1), n: 2 }
    };
    /* Diary notes showing 고음 뒤집힘·브레이크 + today throat caution */
    t.S.days[ymd(-1)] = t.normDay(ymd(-1), {
      drills: { rs_lip: { name: '립트릴', target: 2, done: 2 } },
      bad: [
        { id: 'b1', text: '후렴 고음에서 소리가 자꾸 뒤집힘', tag: '뒤집힘', resolved: false },
        { id: 'b2', text: '전환 구간에서 가성으로 꺾임', tag: '뒤집힘', resolved: false }
      ],
      good: [{ id: 'g1', text: '목이 조이지 않고 편했다', tag: '조임' }]
    });
    t.S.days[ymd(0)] = t.normDay(ymd(0), { throat: ['잠김', '코막힘'], cond: 3 });
    t.render();
  });

  await page.locator('#tab-practice').click();
  await visible(page, '.wk-bar');
  await visible(page, '.ax-box');
  await visible(page, '.cond-tip.caution');
  const practiceText = await page.locator('#sec-drills').innerText();
  check(practiceText.includes('뒤집힘') && practiceText.includes('맞춤 반영'), 'WeaknessBar surfaces diary-detected weakness with one-tap apply');
  check(practiceText.includes('최근 7일 골고루') && practiceText.includes('몸풀기') && practiceText.includes('모음전환'), 'AxisBalanceBar renders 5 vocal skill axes');
  check(practiceText.includes('코막힘') || practiceText.includes('잠김'), 'ConditionTip renders throat caution advice');
  await noOverflow(page, '390px practice tab with WeaknessBar, AxisBalanceBar, ConditionTip');

  // Capture light-mode Practice tab screenshot
  await page.locator('#sec-drills').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(screenshots, 'upgrade-practice-light.png') });

  // Apply detected weakness & verify plan.focus, bookPlan, and sync merge
  await page.locator('[data-fk="wk-apply-det"]').click();
  const focusState = await page.evaluate(() => {
    const t = __sdTest, d = ymd(0);
    const p = t.bookPlan(d);
    const m = t.mergeSettings(
      t.normSettings({ updatedAt: 100, plan: { level: 'base', focus: '', at: 10 } }),
      t.normSettings({ updatedAt: 90, plan: { level: 'base', focus: 'break', at: 50 } })
    );
    const keepSet = t.S.settings;
    const loc = t.normSettings({ updatedAt: 100, plan: { level: 'base', focus: 'tight', at: 80 } });
    const rem = t.normSettings({ updatedAt: 200, plan: { level: 'base', focus: 'break', at: 50 } });
    t.S.settings = loc;
    const m3 = t.mergeSet3(loc, rem, null);
    t.S.settings = keepSet;
    const parsed = JSON.parse('{"plan":{"__proto__":{"polluted":1},"level":"base"}}');
    const cleanPlan = t.normSettings(parsed).plan;
    const part2EntryNoFocus = Practice.reviewPicksDetailed(
      { 5: { a: ymd(-20) }, 6: { a: ymd(-15) }, 7: { a: ymd(-10) } },
      { 5: { last: ymd(-18) }, 6: { last: ymd(-14) }, 7: { last: ymd(-9) } },
      14, d, 2, { cur: 14 }
    );
    const part2EntryFocus = Practice.reviewPicksDetailed(
      { 5: { a: ymd(-20) }, 7: { a: ymd(-10) } },
      {}, 14, d, 2, { cur: 14, focus: 'break' }
    );
    /* Verify cond===1 without restDay renders .cond-tip.rest instead of silently hiding */
    const savedToday = t.S.days[d];
    t.S.days[d] = t.normDay(d, { cond: 1, throat: ['코막힘'] });
    t.render();
    const cond1Tip = !!document.querySelector('#sec-drills .cond-tip.rest');
    t.S.days[d] = savedToday;
    t.render();
    return {
      focus: t.activeFocus(d),
      reviews: p.reviews,
      detail: p.reviewDetails,
      mergedFocus: m.plan.focus,
      merged3Focus: m3.plan.focus,
      protoFocus: t.normSettings({ plan: { focus: 'constructor' } }).plan.focus,
      protoClean: Object.getPrototypeOf(cleanPlan) === Object.prototype && !('polluted' in cleanPlan),
      part2EntryNoFocus,
      part2EntryFocus,
      cond1Tip
    };
  });
  check(focusState.focus === 'break', 'applying detected weakness activates break focus');
  check(focusState.detail.length === 1 && focusState.detail[0].kind === 'weak' && [25, 14, 19, 17].includes(focusState.detail[0].no), '④ auxiliary review adapts to break weakness coreEx: ' + JSON.stringify(focusState.detail));
  check(focusState.mergedFocus === 'break' && focusState.merged3Focus === 'tight' && focusState.protoFocus === '' && focusState.protoClean, 'plan.focus syncs by timestamp in mergeSettings/mergeSet3 and blocks __proto__/constructor: ' + JSON.stringify(focusState));
  check(focusState.part2EntryNoFocus.length === 0 && focusState.part2EntryFocus.every(r => r.no >= 14), 'Part 2 entry (cur=14) never recycles temporary Ex 5~13 crutches: ' + JSON.stringify([focusState.part2EntryNoFocus, focusState.part2EntryFocus]));
  check(focusState.cond1Tip, 'ConditionTip surfaces rest warning on cond===1 without restDay');
  check((await page.locator('.wk-bar.on').innerText()).includes('약점 집중'), 'WeaknessBar switches to active focus state');

  // ---------- 3. Weakness Prescription Sheet ----------
  await page.locator('[data-fk="wk-guide"]').click();
  await visible(page, '.sheet.open .wk-sheet');
  const wkText = await page.locator('.sheet.open .wk-sheet').innerText();
  check(wkText.includes('최근 14일 일기에서 찾은 약점') && wkText.includes('핵심 스케일 (2부 스피치 레벨)') && wkText.includes('단기 교정'), 'Weakness Prescription Sheet shows detected summary, Part 2 core scales, and Part 1 temporary badges');
  await noOverflow(page, '390px Weakness Prescription Sheet');
  await page.screenshot({ path: path.join(screenshots, 'upgrade-weakness.png') });

  // Switch to another weakness chip ('vowel') & jump straight to a scale
  await page.locator('.sheet.open [data-fk="wk-chip-vowel"]').click();
  check((await page.locator('.sheet.open .wk-card').innerText()).includes('발음 찾기 열기'), 'Vowel weakness card offers direct 발음 찾기 shortcut');
  await page.locator('.sheet.open [data-fk="wk-play-24"]').click();
  await visible(page, '.sheet.open .sc-play');

  // ---------- 4. Upgraded Scale Trainer: Readability, Multi-vowel Cue, Voice Part, Pause/Replay ----------
  let sheet = page.locator('.sheet.open');
  check(await sheet.locator('.sc-cats button').count() === 4, 'Scale Trainer has 4 compact category tabs');
  check(await sheet.locator('.sc-cue').isVisible(), 'Live vocal cue banner is visible above keyboard');
  check((await sheet.locator('.sc-cue .sc-cue-seg').count()) === 3, 'Ex24 shows 3 live vowel segments (우→오→아)');
  check(await sheet.locator('.sc-seq > span').first().evaluate(el => el.style.getPropertyValue('--p') !== ''), 'Pitch-contour CSS variable --p is set on solfa steps');
  check(await sheet.locator('.sc-seq > span.hold').count() >= 1, 'Hold articulation styling applied on long notes');
  check(await sheet.locator('[data-fk="sc-nudge-dn"]').isVisible() && await sheet.locator('[data-fk="sc-nudge-up"]').isVisible(), 'Quick ±semitone transport buttons visible while idle');
  check(!(await sheet.locator('.sheet-body').innerText()).includes('[object '), 'No [object ...] serialization bug in Scale Trainer');
  await noOverflow(page, '390px upgraded Scale Trainer (Ex24 light)');

  // Capture light-mode Scale Trainer top view
  await page.screenshot({ path: path.join(screenshots, 'upgrade-scale-light.png') });

  // Switch category tab to 추천·약점 and confirm weakness scales appear
  await sheet.locator('[data-fk="sc-cat-rec"]').click();
  check((await sheet.locator('.sc-pats').innerText()).includes('약점'), '추천·약점 tab surfaces active weakness scales');
  await sheet.locator('[data-fk="sc-cat-p2"]').click();

  // Voice part change: switch to Soprano and verify start pitch changes to Soprano PDF pitch
  await sheet.locator('[data-fk="voice-soprano"]').click();
  const sopInfo = await page.evaluate(() => ({
    voice: __sdTest.S.settings.scale.voice,
    startText: document.querySelector('.sheet.open .sc-top-n').textContent,
    hasTopLink: !!document.querySelector('.sheet.open [data-fk="sc-voice-top"]')
  }));
  check(sopInfo.voice === 'soprano' && sopInfo.startText.includes('G4'), 'Selecting Soprano switches Ex24 to PDF Soprano pitch (G4): ' + JSON.stringify(sopInfo));
  check(sopInfo.hasTopLink, 'Voice hint offers one-tap recommended ceiling button');
  await page.locator('[data-fk="voice-tenor"]').click();

  // Playback: pause, resume, replay, live multi-vowel cue highlight (and .sc-vs DOM stability)
  await page.evaluate(() => { window.__vsRef = document.querySelector('.sheet.open .sc-vs'); });
  await sheet.locator('.sc-play').click();
  await page.waitForFunction(() => document.querySelector('.sheet.open .sc-seq > .cur'));
  check(await page.evaluate(() => document.querySelector('.sheet.open .sc-vs') === window.__vsRef), 'paintCue highlights active vowels without tearing down .sc-vs DOM');
  check(await sheet.locator('[data-fk="sc-pause"]').isVisible(), 'Pause button appears during auto playback');
  check((await sheet.locator('[data-fk="sc-nudge-dn"]').innerText()).includes('이 키 다시'), 'Left aux button switches to 이 키 다시 during playback');
  await sheet.locator('[data-fk="sc-pause"]').click();
  check((await sheet.locator('[data-fk="sc-pause"]').innerText()).includes('이어서'), 'Pause toggles to 이어서');
  check((await sheet.locator('.sc-now').innerText()).includes('일시정지'), 'Status bar shows 일시정지 while paused');
  await sheet.locator('[data-fk="sc-pause"]').click();
  check((await sheet.locator('[data-fk="sc-pause"]').innerText()).includes('잠깐'), 'Resume toggles back to 잠깐');
  await sheet.locator('[data-fk="sc-nudge-dn"]').click();
  await page.waitForFunction(() => document.querySelector('.sheet.open .sc-seq > .cur'));
  check(await sheet.locator('[data-fk="sc-pause"]').isVisible() && (await sheet.locator('.sc-now').innerText()).includes('1/'), '이 키 다시 replays current key while preserving the auto-run sequence');
  await sheet.locator('.sc-play').click();

  // Dark mode + 320px narrow viewport checks & screenshots
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  await page.waitForTimeout(80);
  await noOverflow(page, '390px upgraded Scale Trainer (dark)');
  await page.screenshot({ path: path.join(screenshots, 'upgrade-scale-dark.png') });

  await page.setViewportSize({ width: 320, height: 740 });
  await page.waitForTimeout(100);
  await noOverflow(page, '320px upgraded Scale Trainer (dark)');
  await page.screenshot({ path: path.join(screenshots, 'upgrade-scale-320.png') });

  await closeAllSheets(page);

  // Dark mode Practice tab at 320px & 390px
  await noOverflow(page, '320px practice tab (dark)');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#sec-drills').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(screenshots, 'upgrade-practice-dark.png') });
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });

  // ---------- 5. Guided Session & Guide integration ----------
  await page.locator('[data-fk="drills-guide"]').click();
  await visible(page, '.sheet.open .guide');
  const guideText = await page.locator('.sheet.open .guide').innerText();
  check(guideText.includes('약점별 맞춤 스케일 보기') && guideText.includes('최근 7일 골고루') && guideText.includes('단기 교정'), 'Guide sheet shows weakness button, 5-axis balance, and Part 1 temporary badges');
  await noOverflow(page, '390px Guide sheet');
  await closeAllSheets(page);

  await page.locator('[data-fk="ses-start"]').click();
  await visible(page, '.sheet.open .ses');
  await page.locator('.sheet.open .ses-dot').first().click();
  const sesIntro = await page.locator('.sheet.open .ses-card').innerText();
  check(sesIntro.includes('약점 집중') && sesIntro.includes('최근 7일 골고루') && (sesIntro.includes('코막힘') || sesIntro.includes('잠김')), 'Session intro integrates ConditionTip, WeaknessBar, and AxisBalanceBar');
  // Jump to step ⑤ (노래에 적용) and verify weakness recommendation badge
  const dotCount = await page.locator('.sheet.open .ses-dot').count();
  await page.locator('.sheet.open .ses-dot').nth(dotCount - 2).click();
  const sesSong = await page.locator('.sheet.open .ses-card').innerText();
  check(sesSong.includes('오늘 약점 추천'), 'Step ⑤ highlights Part 3 technique recommended for active weakness (27번 for break)');
  await closeAllSheets(page);

  // ---------- 6. Grand Piano DSP & Reverb OfflineAudioContext Verification ----------
  const dsp = await page.evaluate(async () => {
    const { Sound, Synth, Piano, S } = __sdTest;
    const origGet = Sound.get, origRev = S.settings.scale.reverb;
    async function renderSeq(reverbOn) {
      const rate = 48000, len = rate * 5;
      const ctx = new OfflineAudioContext(2, len, rate);
      Synth.stop(); Synth.master = null; Piano.clear();
      S.settings.scale.reverb = reverbOn;
      Sound.get = () => ctx;
      try {
        await Synth.play(60, [0, 4, 7, 12], { bpm: 90, chord: true });
        const buf = await ctx.startRendering();
        const L = buf.getChannelData(0), R = buf.getChannelData(1);
        let peak = 0, stereo = 0, tail = 0;
        for (let i = 0; i < L.length; i++) {
          const a = Math.abs(L[i]), b = Math.abs(R[i]);
          if (a > peak) peak = a;
          if (b > peak) peak = b;
          stereo += Math.abs(L[i] - R[i]);
          if (i >= Math.floor(rate * 4.7)) tail = Math.max(tail, a, b);
        }
        return { peak, stereo, tail, L };
      } finally {
        Synth.stop(); Synth.master = null; Sound.get = origGet; S.settings.scale.reverb = origRev; Piano.clear();
      }
    }
    const wet = await renderSeq(true);
    const dry = await renderSeq(false);
    let diff = 0;
    for (let i = 0; i < wet.L.length; i += 8) diff += Math.abs(wet.L[i] - dry.L[i]);

    /* Verify woodblock & glide helpers directly */
    const ctx2 = new OfflineAudioContext(2, 48000 * 2, 48000);
    const m = Piano.createMaster(ctx2, { reverb: true });
    Piano.scheduleWoodblock(ctx2, m.input, 0.05, true);
    Piano.scheduleWoodblock(ctx2, m.input, 0.25, false);
    const gMid = Piano.glideSampleMidi([60, 67, 60]);
    await Piano.load(ctx2, [gMid], 0.27);
    Piano.scheduleGlide(ctx2, m.input, [60, 67, 60], [0.5, 0.9, 1.3], 1.6, 0.27);
    const b2 = await ctx2.startRendering();
    Piano.clear();
    let p2 = 0, d2 = b2.getChannelData(0);
    for (let i = 0; i < d2.length; i++) if (Math.abs(d2[i]) > p2) p2 = Math.abs(d2[i]);

    return {
      wetPeak: wet.peak, wetStereo: wet.stereo, wetTail: wet.tail,
      dryPeak: dry.peak, dryTail: dry.tail, wetDryDiff: diff,
      auxPeak: p2, hasIR: !!Piano.createRoomIR(new OfflineAudioContext(2, 1024, 48000))
    };
  });
  check(dsp.wetPeak > 0.05 && dsp.wetPeak < 0.99 && dsp.dryPeak > 0.05 && dsp.dryPeak < 0.99, `Grand piano wet/dry render without clipping (wet=${dsp.wetPeak.toFixed(3)}, dry=${dsp.dryPeak.toFixed(3)})`);
  check(dsp.wetStereo > 10 && dsp.wetDryDiff > 10, `Room ambience convolution produces audible stereo warmth (diff=${dsp.wetDryDiff.toFixed(1)})`);
  check(dsp.wetTail < 0.001 && dsp.dryTail < 0.001, `Adaptive release & tapered IR decay cleanly (wetTail=${dsp.wetTail.toExponential(2)})`);
  check(dsp.auxPeak > 0.05 && dsp.auxPeak < 0.99 && dsp.hasIR, `Acoustic woodblock & glide DSP render cleanly (peak=${dsp.auxPeak.toFixed(3)})`);

  check(errors.length === 0, 'zero page, console, or local asset errors: ' + errors.join('; '));
  console.log(`\n${checks} checks passed. Screenshots: ${screenshots}`);
}

main().catch(e => { console.error(e); process.exitCode = 1; }).finally(async () => { if (browser) await browser.close(); server.close(); });
