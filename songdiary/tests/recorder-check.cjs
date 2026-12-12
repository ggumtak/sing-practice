// Called by ux-smoke with Chromium's synthetic microphone and an isolated profile.
const assert = require('node:assert/strict');
const path = require('node:path');

module.exports = async function recorderCheck(browser, url, screenshots) {
  for (const width of [320, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 320 ? 568 : 844 },
      colorScheme: width === 320 ? 'dark' : 'light', permissions: ['microphone']
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => route.request().url().startsWith(url + '/') ? route.continue() : route.abort());
    await page.goto(url);
    const sheet = page.locator('.sheet.open');
    const open = () => page.locator('[data-fk="quick-record"]').click();
    const click = name => sheet.getByRole('button', { name, exact: true }).click();
    const capture = async name => {
      await page.waitForTimeout(350); // sheet transition
      assert(await sheet.locator('.sheet-body').evaluate(el => el.scrollWidth <= el.clientWidth), name);
      await page.screenshot({ path: path.join(screenshots, 'after-' + width + '-' + name + '.png') });
    };
    await page.evaluate(() => {
      const media = navigator.mediaDevices;
      const get = media.getUserMedia.bind(media);
      media.getUserMedia = async () => { throw new DOMException('test', 'NotAllowedError'); };
      window.allowMic = () => { media.getUserMedia = get; };
    });
    await open();
    await sheet.getByText('마이크 권한이 꺼져 있어요.').waitFor();
    await capture('denied');
    await click('닫기');
    await page.evaluate(() => window.allowMic());

    for (const second of [false, true]) {
      await open();
      await click('녹음 시작');
      await page.waitForTimeout(1300);
      assert.equal(await sheet.getByRole('status').textContent(), '녹음 중');
      await capture('active');
      await click('일시정지');
      assert.equal(await page.evaluate(() => document.activeElement.textContent), '녹음 재개');
      await capture('paused');
      if (second) await click('녹음 재개');
      await click('녹음 중지');
      await sheet.getByLabel('녹음 이름').waitFor();
      await capture('review');
      if (second) {
        await page.evaluate(() => {
          const store = SD.Store;
          for (const [method, key] of [['put', 'audio'], ['write', 'days']]) {
            const original = store[method];
            store[method] = function (...args) {
              if (args[0] !== key) return original.apply(this, args);
              store[method] = original;
              throw new DOMException('test', 'QuotaExceededError');
            };
          }
        });
      }
      await click('저장하기');
      if (second) {
        await sheet.getByRole('alert').filter({ hasText: '저장 공간' }).waitFor();
        await capture('failed');
        await click('다시 저장');
        await sheet.locator('button:disabled', { hasText: '버리고' }).waitFor();
        assert(await page.evaluate(async () => !!(await SD.Store.get('meta', 'recDraft')).blob.size));
        await click('다시 저장');
      }
      const rows = sheet.locator('.rc-saved .play');
      await rows.first().waitFor();
      assert.equal(await rows.count(), second ? 2 : 1);
      if (second) {
        if (width === 390) assert.equal(await sheet.locator('.rec-title').last().innerText(), '어제 연습');
        assert.equal(await page.locator('#toast.show').count(), 0);
        await capture('saved');
        for (const i of [0, 1]) {
          await rows.nth(i).click();
          await sheet.locator('.play[data-state=pause]').waitFor();
          await capture(i ? 'compare' : 'play');
          assert.equal(await rows.nth(i).getAttribute('data-state'), 'pause');
          assert.equal(await rows.nth(1 - i).getAttribute('data-state'), 'play');
        }
      }
      await click('연습으로 돌아가기');
      if (!second && width === 390) {
        // Yesterday's matching song should beat today's unrelated take.
        await page.evaluate(async () => {
          const [[date, day]] = await SD.Store.all('days');
          const yesterday = new Date(Date.parse(date) - 86400000).toISOString().slice(0, 10);
          const songs = [{ id: 'test', title: '봄날' }];
          const prior = { ...day.recs[0], id: 'prior', title: '어제 연습', song: '봄날', songTitle: '봄날' };
          await SD.Store.write('days', [[yesterday, { ...day, date: yesterday, songs, recs: [prior] }], [date, { ...day, songs }]]);
        });
        await page.reload();
      }
    }
    await page.reload();
    await page.locator('#tab-sing').click();
    assert.equal(await page.locator('#sec-recs .rec').count(), 2);
    await page.evaluate(() => {
      const start = MediaRecorder.prototype.start;
      MediaRecorder.prototype.start = function (...args) { window.testRecorder = this; return start.apply(this, args); };
    });
    await open();
    await click('녹음 시작');
    await page.locator('.recorder *').evaluateAll(els => {
      const sizes = els.map(el => parseFloat(getComputedStyle(el).fontSize));
      els.forEach((el, i) => { el.style.fontSize = sizes[i] * 1.5 + 'px'; });
    });
    await capture('large');
    await page.waitForTimeout(1200);
    await page.evaluate(() => window.testRecorder.stop());
    await sheet.getByRole('alert').filter({ hasText: '중단' }).waitFor();
    await capture('interrupted');
    assert.deepEqual(errors, []);
    await page.close();
    console.log('PASS recorder flow, storage retry, interruption and permission denial at ' + width);
  }
};
