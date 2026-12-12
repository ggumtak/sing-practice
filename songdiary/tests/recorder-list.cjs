// CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium node tests/recorder-list.cjs
const {chromium} = require('playwright');
const {seed} = require('./recorder-perf.cjs');
const path = require('node:path');
const assert = require('node:assert/strict');

async function check(browser, width) {
  const page = await browser.newPage({viewport:{width,height:width===320?640:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const root = path.resolve(process.argv[2] || 'www');
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  await page.route('**/*', r=>{
    const u = new URL(r.request().url());
    const file = path.resolve(root, '.'+(u.pathname==='/'?'/index.html':u.pathname));
    if (u.origin!=='http://localhost' || !file.startsWith(root+path.sep)) return r.abort();
    return r.fulfill({path:file});
  });
  await page.goto('http://localhost');
  const ready = page.locator('[data-fk=quick-record]');
  await ready.waitFor();
  await page.evaluate(seed);
  await page.reload();
  await ready.waitFor();
  if (width===320) await page.addStyleTag({content:'body * {font-size:24px !important}'});
  const library = page.locator('.tab[data-tab=songs]');
  const last = page.locator('#view [data-rec=sample-480-0]');
  const visible = async()=>{
    await last.waitFor();
    const y = await last.evaluate(el=>el.getBoundingClientRect().top);
    assert.ok(y>0 && y<page.viewportSize().height-70, 'last row outside viewport at '+y);
  };
  await library.click();
  // Search before deferred controls exist. Changing tabs must stop work on the detached tree.
  const stopped = await page.evaluate(async()=>{
    document.querySelector('[data-fk=seg-recs]').click();
    const box = document.querySelector('#view .recs');
    const before = box.childElementCount && box.querySelectorAll('.rec').length;
    document.querySelector('.tab[data-tab=calendar]').click();
    for(let n=0;n<4;n++) await new Promise(requestAnimationFrame);
    return !box.isConnected && before>0 && before<2880 && before===box.querySelectorAll('.rec').length;
  });
  assert.ok(stopped);
  await page.locator('[data-fk=cal-q]').fill('sample-480-0');
  assert.equal(await page.locator('button.hit mark').textContent(),'sample-480-0');
  const found = await page.evaluate(()=>{
    document.querySelector('.tab[data-tab=songs]').click();
    return window.find('sample-480-0');
  });
  assert.ok(found, 'missing title during browser find');
  await visible();
  assert.equal(await page.evaluate(()=>getSelection().toString()),'sample-480-0');
  // The middle block is still a lightweight text placeholder when find runs.
  await page.locator('.tab[data-tab=calendar]').click();
  const middle = await page.evaluate(()=>{
    document.querySelector('.tab[data-tab=songs]').click();
    return !document.querySelector('#view [data-rec=sample-240-0]') && window.find('sample-240-0');
  });
  assert.ok(middle);
  await page.locator('#view [data-rec=sample-240-0]').waitFor();
  assert.equal(await page.evaluate(()=>getSelection().toString()),'sample-240-0');
  await page.locator('.tab[data-tab=calendar]').click();
  await library.click();
  await page.locator('[data-fk=seg-recs]').focus();
  await page.keyboard.press('End');
  await page.waitForTimeout(450);
  await visible();
  await page.waitForFunction(()=>document.querySelectorAll('#view .recs .rec').length===2880);
  await visible();
  await last.locator('.star').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.activeElement.dataset.fk==='rec-star-sample-480-0');
  assert.equal(await last.locator('.star').getAttribute('aria-pressed'),'true');
  await last.locator('.more').focus();
  await page.keyboard.press('Enter');
  await page.locator('.sheet.open').getByText('삭제',{exact:true}).click();
  // Wait for the detail sheet to finish closing before cancelling the confirmation.
  await page.waitForFunction(()=>document.querySelectorAll('.sheet').length===1);
  await page.locator('.sheet.open').getByText('취소',{exact:true}).click();
  await page.waitForFunction(()=>document.activeElement.dataset.fk==='rec-more-sample-480-0');
  await visible();
  await page.waitForFunction(()=>document.querySelectorAll('#view .recs .rec').length===2880);
  await visible();
  assert.equal(await last.count(),1);
  assert.equal(await last.locator('.rec-title').textContent(),'sample-480-0');
  assert.deepEqual(errors,[]);
  console.log('PASS',width,'cancel deferred render, calendar and browser find, End, favorite, delete cancel and focus');
  await page.close();
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH});
  try { for (const width of [320,390]) await check(browser,width); }
  finally { await browser.close(); }
})().catch(e=>{console.error(e); process.exitCode=1});
