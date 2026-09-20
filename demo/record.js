// Records a walkthrough of the app as an MP4.
// Needs: the dev server on :3000, Google Chrome, and `npm i -D puppeteer-core`.
// Then: node demo/record.js && ffmpeg -y -f concat -safe 0 -i demo/frames/list.txt \
//         -vf "fps=25,scale=1280:-2" -c:v libx264 -pix_fmt yuv420p -crf 21 demo/hotel-booking-demo.mp4
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL = 'http://localhost:3000';
const FRAMES = path.join(__dirname, 'frames');
const ACK_MS = 70;   // ~13fps ceiling

// A fake cursor: screencast frames never include the real pointer, so a demo
// without one looks like things click themselves.
const CURSOR = `
  const d = document.createElement('div');
  d.id = '__cur';
  d.style.cssText = 'position:fixed;z-index:2147483647;width:22px;height:22px;margin:-11px 0 0 -11px;' +
    'border-radius:50%;background:rgba(147,51,234,.35);border:2px solid #9333ea;' +
    'pointer-events:none;transition:transform .12s ease-out;left:0;top:0';
  document.body.appendChild(d);
  window.__moveCur = (x, y) => { d.style.transform = 'translate(' + x + 'px,' + y + 'px)'; };
  window.__pingCur = () => {
    d.animate([{transform: d.style.transform + ' scale(1)'},
               {transform: d.style.transform + ' scale(1.9)'},
               {transform: d.style.transform + ' scale(1)'}], {duration: 320});
  };
`;

const t0 = Date.now();
const step = m => console.log(`  [${((Date.now()-t0)/1000).toFixed(1)}s] ${m} (frames=${frames.length})`);
const hold = ms => new Promise(r => setTimeout(r, ms));
const frames = [];   // { file, t }

async function moveTo(page, sel) {
  const el = await page.waitForSelector(sel, { visible: true, timeout: 10000 });
  const b = await el.boundingBox();
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.evaluate((x, y) => window.__moveCur(x, y), x, y);
  await hold(400);
  return { x, y };
}

async function click(page, sel) {
  await moveTo(page, sel);
  await page.evaluate(() => window.__pingCur());
  await hold(200);
  await page.evaluate(s => document.querySelector(s).click(), sel);
}

(async () => {
  fs.rmSync(FRAMES, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    protocolTimeout: 180000,
    args: ['--hide-scrollbars', '--force-device-scale-factor=1'],
    defaultViewport: { width: 1280, height: 800 },
  });
  const page = await browser.newPage();
  page.on('dialog', d => d.dismiss().catch(() => {}));
  await page.goto(URL, { waitUntil: 'networkidle2' });
  await page.evaluate(CURSOR);
  await hold(800);

  // Screencast pushes frames as the page changes, so it never competes with
  // input dispatch the way a screenshot poll does.
  const client = await page.target().createCDPSession();
  let n = 0;
  const writes = [];
  client.on('Page.screencastFrame', ({ data, sessionId }) => {
    const file = String(n++).padStart(5, '0') + '.jpg';
    frames.push({ file, t: Date.now() });
    writes.push(fs.promises.writeFile(path.join(FRAMES, file), Buffer.from(data, 'base64')));
    // Chrome withholds the next frame until this ack, so delaying it caps the
    // rate. Acking immediately lets a CSS spinner emit 60fps forever and
    // starve every other CDP call on the connection.
    setTimeout(() => client.send('Page.screencastFrameAck', { sessionId }).catch(() => {}), ACK_MS);
  });
  await client.send('Page.startScreencast',
    { format: 'jpeg', quality: 85, maxWidth: 1280, maxHeight: 800, everyNthFrame: 1 });

  const scene = m => console.log(`  [${((Date.now()-t0)/1000).toFixed(0)}s] ${m}`);
  const revealAnswer = async () => {
    // the log pins itself to the newest card; back up to show the answer's top
    await page.evaluate(() => {
      const turns = document.querySelectorAll('#assistantLog .turn.me');
      const last = turns[turns.length - 1];
      if (last) last.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
    await hold(3200);
  };
  const setField = async (sel, value) => {
    // date/number inputs need the change event so calculatePrice() re-runs
    await moveTo(page, sel);
    await page.evaluate((s, v) => {
      const el = document.querySelector(s);
      el.value = v;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, sel, value);
    await hold(600);
  };

  scene('hero');
  await hold(1800);
  await page.evaluate(() => window.scrollTo({ top: 430, behavior: 'smooth' }));
  await hold(2200);

  scene('search by location alone');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await hold(1000);
  await click(page, '#searchLocation');
  await page.type('#searchLocation', 'Bali', { delay: 130 });
  await hold(1000);
  await click(page, '#searchBtn');                     // price fields left empty
  await hold(1800);
  await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'smooth' }));
  await hold(2600);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await hold(900);
  await click(page, '#resetBtn');
  await hold(1300);

  scene('assistant, Indonesian');
  await click(page, '#assistantToggle');
  await hold(1500);
  await click(page, '#chatInput');
  await page.type('#chatInput', 'Rekomendasikan hotel untuk liburan di bawah 1 juta', { delay: 80 });
  await hold(700);
  await click(page, '#sendBtn');
  await hold(9500);
  await revealAnswer();

  scene('assistant, English');
  await click(page, '#langToggle');
  await hold(1400);
  await click(page, '#chatInput');
  await page.type('#chatInput', 'Which hotel has the best rating?', { delay: 80 });
  await hold(700);
  await click(page, '#sendBtn');
  await hold(9500);
  await revealAnswer();
  await hold(1200);

  scene('book straight from the recommendation');
  await page.evaluate(() => {
    const bots = document.querySelectorAll('#assistantLog .turn.bot');
    const btn = bots[bots.length - 1].querySelector('.hcard-book');
    if (btn) btn.id = '__bookTarget';
  });
  await click(page, '#__bookTarget');
  await page.waitForNavigation({ waitUntil: 'networkidle2' });
  await page.evaluate(CURSOR);                         // new document, new cursor
  await page.waitForSelector('#hotelName', { timeout: 15000 });
  await hold(2000);

  await click(page, '#guestName');
  await page.type('#guestName', 'Budi Santoso', { delay: 85 });
  await click(page, '#guestEmail');
  await page.type('#guestEmail', 'budi.santoso@example.com', { delay: 55 });
  await click(page, '#guestPhone');
  await page.type('#guestPhone', '081234567890', { delay: 65 });
  await hold(700);

  const iso = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
  await setField('#checkInDate', iso(7));
  await setField('#checkOutDate', iso(10));            // 3 nights
  await setField('#numGuests', '2');
  await setField('#numRooms', '2');
  await hold(800);

  scene('live price summary');
  await page.evaluate(() => {
    const s = document.querySelector('#priceSummary');
    if (s) s.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
  await hold(3000);

  await click(page, '#submitBtn');
  await page.waitForFunction(
    () => !document.querySelector('#successModal').classList.contains('hidden'),
    { timeout: 20000 });
  await hold(4000);

  try { await client.send('Page.stopScreencast'); } catch {}
  await hold(500);
  await Promise.all(writes);
  await browser.close();

  // Screencast only emits on change, so hold each frame until the next one
  // arrived. That keeps playback at real speed instead of a constant rate.
  const list = [];
  for (let i = 0; i < frames.length; i++) {
    const dur = (i + 1 < frames.length ? frames[i + 1].t - frames[i].t : 500) / 1000;
    list.push(`file '${frames[i].file}'`, `duration ${Math.max(dur, 0.016).toFixed(3)}`);
  }
  if (frames.length) list.push(`file '${frames[frames.length - 1].file}'`);
  fs.writeFileSync(path.join(FRAMES, 'list.txt'), list.join('\n') + '\n');

  const secs = frames.length ? (frames[frames.length - 1].t - frames[0].t) / 1000 : 0;
  console.log(`captured ${frames.length} frames over ${secs.toFixed(1)}s`);
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
