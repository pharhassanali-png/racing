// Phone check for mygame.html. Drives the real page in Chromium at seven screen sizes.
// Run: node verify/road.check.mjs [path to the html]     Needs Playwright with Chromium.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.resolve(process.argv[2] ?? path.join(here, '..', 'mygame.html'));
const SIZES = [[320, 568], [360, 640], [390, 844], [430, 932], [568, 320], [844, 390], [768, 1024]];
const problems = {};
const counts = {};
const check = (name, ok, detail) => {
  counts[name] = (counts[name] ?? 0) + 1;
  problems[name] ??= [];
  if (!ok) problems[name].push(detail);
};

const browser = await chromium.launch({ args: ['--mute-audio'] });

let fontsSeen = false;
async function open([width, height], fonts = false) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }); // no fade-in, so sizes are the final ones
  const page = await context.newPage();
  page.on('pageerror', (error) => check('no script errors', false, String(error)));
  if (!fonts) await page.route(/^https?:/, (route) => route.abort()); // a phone with no network
  await page.goto(pathToFileURL(file).href);
  // The web fonts are taller than the fallback, so sizes are measured with both.
  if (fonts) fontsSeen = await page.evaluate(async () => { await Promise.allSettled(['600 14px Cairo', '800 14px Cairo', '400 30px Lalezar'].map((f) => document.fonts.load(f, 'سباق 1'))); return document.fonts.check('800 14px Cairo', 'سباق') && [...document.fonts].some((f) => f.status === 'loaded'); });
  return { context, page };
}

// Stop the clock but keep the round in "playing", so the check moves time itself.
const freeze = () => { startBtn.click(); stopLoop(); obstacles = []; collectibles = []; };

async function sizeChecks(size, fonts) {
  const at = size.join('x') + (fonts ? ' web fonts' : '');
  const { context, page } = await open(size, fonts);

  // Menus: everything reachable, everything big enough to tap.
  const menus = await page.evaluate(() => {
    const out = [];
    const look = (name, overlay) => {
      overlay.scrollTop = 0;
      const edge = overlay.getBoundingClientRect();
      for (const el of overlay.querySelectorAll('h1, p, button, input')) {
        const r = el.getBoundingClientRect();
        if (!r.width) continue;
        const top = r.top - edge.top;
        out.push({ name: `${name} ${el.id || el.tagName}`, top, over: r.bottom - edge.top - overlay.scrollHeight, wide: r.left < -0.5 || r.right > innerWidth + 0.5, tap: /BUTTON|INPUT/.test(el.tagName), height: r.height });
      }
    };
    look('start', startOverlay);
    modeTwoBtn.click(); look('start two', startOverlay);
    player1NameInput.value = player2NameInput.value = 'م'.repeat(16);
    startBtn.click(); stopLoop(); distancePx = 20000; endGame(); look('turn', turnOverlay);
    nextTurnBtn.click(); stopLoop(); distancePx = 30000; endGame(); look('end two', endOverlay);
    backToMenuBtn.click(); modeSingleBtn.click(); leaderboard = [];
    startBtn.click(); stopLoop(); distancePx = 20000; endGame(); look('end', endOverlay);
    for (let i = 0; i < 10; i++) addLeaderboardEntry('لاعب ' + i, 1000 + i);
    backToMenuBtn.click(); showLeaderboardBtn.click(); look('board', leaderboardOverlay);
    leaderboard = []; closeLeaderboardBtn.click();
    const m = muteBtn.getBoundingClientRect();
    out.push({ name: 'mute', top: m.top, over: m.bottom - innerHeight, wide: false, tap: true, height: m.height });
    return out;
  });
  for (const m of menus) {
    check('menus reachable', m.top >= -0.5 && m.over <= 0.5 && !m.wide, `${at} ${m.name} top ${Math.round(m.top)}`);
    if (m.tap) check('tap targets 44px', m.height >= 43.9, `${at} ${m.name} ${Math.round(m.height)}px`);
  }

  // The car: whole on the screen and clear of the arrow buttons in each lane.
  await page.evaluate(freeze);
  const cars = await page.evaluate(() => [0, 1, 2].map((lane) => {
    const car = { l: laneCenterX(lane) - playerWidth / 2, r: laneCenterX(lane) + playerWidth / 2, t: playerY, b: playerY + playerHeight };
    const hit = [leftBtn, rightBtn].filter((b) => { const q = b.getBoundingClientRect(); return car.l < q.right && car.r > q.left && car.t < q.bottom && car.b > q.top; });
    return { lane, hidden: hit.map((b) => b.id).join(), inside: car.t >= 0 && car.b <= innerHeight && car.l >= 0 && car.r <= innerWidth };
  }));
  for (const c of cars) check('car never hidden', !c.hidden && c.inside, `${at} lane ${c.lane} ${c.hidden ? 'under ' + c.hidden : 'off the screen'}`);

  // Seconds between a rival entering the screen and reaching the car, at top speed.
  const view = await page.evaluate(() => {
    obstacles = []; elapsedTime = 1000; spawnAccumulator = 0;
    shuffledLaneIndexes = () => [0, 1, 2]; const random = Math.random; Math.random = () => 0.99;
    playerLaneIndex = 2; playerX = playerTargetX = laneCenterX(2);
    let seen = null, t = 0;
    while (t < 20 && !(seen !== null && obstacles[0].y + obstacles[0].height / 2 >= playerY)) { update(1 / 120); t += 1 / 120; if (seen === null && obstacles.length && obstacles[0].y + obstacles[0].height / 2 > 0) seen = t; }
    Math.random = random; return t - seen;
  });
  // A phone held sideways: the road must not be so wide that two rivals fill the whole view.
  const lengths = await page.evaluate(() => playerY / (laneWidth * 0.95));
  check('road ahead', lengths >= 2.5, `${at} ${lengths.toFixed(1)} rival lengths in view`);
  check('time to react', view >= 0.44, `${at} ${view.toFixed(2)}s at top speed`);

  // The worst traffic there is: the open lane swaps sides on every row. A player who waits until each row
  // is fully behind, and then takes 60 ms more, gets through 40 rows.
  for (const seconds of [0, 45, 1000]) {
    const run = await page.evaluate((seconds) => {
      startGame(); stopLoop();
      let row = 0; const random = Math.random;
      const lanes = shuffledLaneIndexes;
      shuffledLaneIndexes = () => (row++ % 2 ? [0, 1, 2] : [1, 2, 0]); Math.random = () => 0.99;
      const spawn = spawnRow; const rows = [];
      spawnRow = () => { const from = obstacles.length; spawn(); rows.push({ open: row % 2 ? 0 : 2, car: obstacles[from] }); };
      let passed = 0, wait = 0;
      setTargetLane(0);
      for (let i = 0; i < 60000 && passed < 40 && gameState === 'playing'; i++) {
        elapsedTime = seconds; update(1 / 120);
        if (!rows.length || gameState !== 'playing') continue;
        const shut = (rows[0].car.height + playerHeight) / 2 * (1 - HITBOX_SHRINK);
        const left = playerY + playerHeight / 2 + shut - rows[0].car.y;      // px until this row is behind the car
        if (left > 0) { wait = 0; continue; }
        wait += 1 / 120; if (wait < 0.06) continue;
        rows.shift(); passed++; wait = 0; if (rows.length) setTargetLane(rows[0].open); else setTargetLane(passed % 2 ? 2 : 0);
      }
      shuffledLaneIndexes = lanes; Math.random = random; spawnRow = spawn;
      const ok = gameState === 'playing'; if (ok) { gameState = 'gameover'; }
      showOnlyOverlay(startOverlay);
      return { passed, ok, speed: Math.round(currentSpeed) };
    }, seconds);
    check('every row passable', run.passed === 40, `${at} speed ${run.speed}: stopped after ${run.passed} rows`);
  }

  // Badges, with the longest name.
  const badges = await page.evaluate(() => {
    modeTwoBtn.click(); player1NameInput.value = 'م'.repeat(16); startBtn.click(); stopLoop();
    hasShield = true; slowMoTimer = 3; updateHud(12345);
    const list = [turnBadge, shieldBadge, slowmoBadge, muteBtn, ...document.querySelectorAll('.scoreRow')].map((e) => [e.id || e.textContent, e.getBoundingClientRect()]);
    const bad = [];
    list.forEach(([a, p], i) => { if (p.left < 0 || p.right > innerWidth) bad.push(a + ' off the screen'); for (const [b, q] of list.slice(i + 1)) if (p.left < q.right - 1 && p.right > q.left + 1 && p.top < q.bottom - 1 && p.bottom > q.top + 1) bad.push(`${a} over ${b}`); });
    return bad;
  });
  check('badges apart', !badges.length, `${at} ${badges.join(', ')}`);
  await context.close();
}

// Turn the phone during a round: rivals keep their lane and their distance, and the round goes on.
async function rotateCheck(size) {
  const [w, h] = size; const at = `${w}x${h} turned`;
  const { context, page } = await open(size);
  await page.evaluate(freeze);
  const place = () => {
    const mid = playerY + playerHeight / 2;
    return { lanes: obstacles.map((o) => Math.abs(o.x - laneCenterX(o.laneIndex))), items: collectibles.map((c) => Math.abs(c.x - laneCenterX(c.laneIndex))), gaps: obstacles.map((o) => Math.round(mid - o.y)), tall: obstacles.map((o) => Math.abs(o.height - laneWidth * 0.95)) };
  };
  await page.evaluate(() => {
    const mid = playerY + playerHeight / 2;
    for (const [lane, gap] of [[0, 180], [2, 180], [1, 180 + ROW_SPACING]]) { obstacles.push({ laneIndex: lane, x: laneCenterX(lane), y: mid - gap, width: laneWidth * 0.5, height: laneWidth * 0.95, color: '#ef5350' }); }
    collectibles.push({ laneIndex: 1, x: laneCenterX(1), y: mid - 180, radius: laneWidth * 0.16, type: 'coin' });
    hasShield = false;
  });
  await page.setViewportSize({ width: h, height: w });
  await page.waitForTimeout(150);
  const after = await page.evaluate(place);
  check('turning keeps the lanes', after.lanes.length > 0 && [...after.lanes, ...after.items, ...after.tall].every((d) => d < 1), `${at} cars off their lane by ${after.lanes.map(Math.round)} px`);
  check('turning keeps the distance', after.gaps.slice(0, 2).every((g) => Math.abs(g - 180) <= 1), `${at} cars at ${after.gaps} px, were at 180`);
  // The browser bar slides away on a phone held sideways: the cars grow a little, and one that was just clear must not hit.
  if (w > h) {
    await page.setViewportSize({ width: w, height: h - 60 });
    await page.waitForTimeout(100);
    await page.evaluate(() => {
      obstacles = [{ laneIndex: 1, x: laneCenterX(1), y: playerY + playerHeight / 2 + (laneWidth * 0.95 + playerHeight) / 2 * (1 - HITBOX_SHRINK) + 1, width: laneWidth * 0.5, height: laneWidth * 0.95, color: '#ef5350' }];
      invulnerableTimer = 0; playerLaneIndex = 1; playerX = playerTargetX = laneCenterX(1);
    });
  }
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(150);
  const state = await page.evaluate(() => { for (let i = 0; i < 6; i++) update(1 / 60); return gameState; });
  check('turning never ends the round', state === 'playing', `${at} and back: ${state}`);

  // The first row spawned after a turn keeps the usual distance to the last one before it.
  const gap = await page.evaluate(() => {
    const old = new Set(obstacles);
    for (let i = 0; i < 2400; i++) {
      invulnerableTimer = 1; update(1 / 120);
      const fresh = obstacles.find((o) => !old.has(o));
      if (fresh) { const before = obstacles.filter((o) => old.has(o)).map((o) => o.y); return before.length ? Math.min(...before) - fresh.y : 1e4; }
    }
    return -1;
  });
  check('rows keep their spacing after a turn', gap >= 255 && gap <= Math.max(280, 2 * await page.evaluate(() => laneWidth)), `${at} the next row came ${Math.round(gap)} px behind`);

  // A menu is up and the size changes, as when the keyboard opens: the road behind must be drawn again.
  const drawn = await page.evaluate(async () => {
    gameState = 'gameover'; stopLoop(); showOnlyOverlay(endOverlay); window.dispatchEvent(new Event('resize'));
    await new Promise((r) => setTimeout(r, 50));
    return ctx.getImageData(5, 5, 1, 1).data[3];
  });
  check('road drawn after a resize', drawn === 255, `${at} the canvas is blank`);
  await context.close();
}

// Two thumbs on the road: a still thumb and a second touch must not add up to a swipe. One real swipe moves one lane.
async function swipeCheck() {
  const { context, page } = await open([390, 844]);
  await page.evaluate(freeze);
  const lanes = await page.evaluate(() => {
    const send = (type, id, x) => canvas.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: 400, pointerType: 'touch', bubbles: true }));
    const seen = [];
    send('pointerdown', 1, 60); send('pointerdown', 2, 330); send('pointermove', 1, 62); seen.push(playerLaneIndex);
    send('pointerup', 1, 62); send('pointerup', 2, 330); setTargetLane(1);
    send('pointerdown', 3, 100); send('pointermove', 3, 145); send('pointerup', 3, 145); seen.push(playerLaneIndex);
    for (let i = 0; i < 5; i++) moveRight(); seen.push(playerLaneIndex);
    return seen;
  });
  check('swipes', lanes.join() === '1,2,2', `lanes after two thumbs, a swipe right, five taps right: ${lanes}, expected 1,2,2`);
  await context.close();
}

// The keyboard takes half of an upright phone: the name field stays wide, in view, and can be saved.
async function keyboardCheck([width, height], left) {
  const { context, page } = await open([width, height]);
  await page.evaluate(() => { startBtn.click(); stopLoop(); distancePx = 20000; endGame(); });
  await page.tap('#saveNameInput');
  await page.setViewportSize({ width, height: left });
  await page.waitForTimeout(100);
  const box = await page.locator('#saveNameInput').boundingBox();
  check('name field with the keyboard open', box.width >= 200 && box.y >= 0 && box.y + box.height <= left, `${width}x${height} field ${Math.round(box.width)} px wide at ${Math.round(box.y)} of ${left}`);
  await page.fill('#saveNameInput', 'حسن');
  await page.tap('#saveScoreBtn');
  check('name field with the keyboard open', await page.evaluate(() => leaderboard[0]?.name) === 'حسن', `${width}x${height} the name was not saved`);
  await context.close();
}

// The start of a portrait round is the round the owner tuned.
async function sameStart() {
  for (const [size, width] of [[[320, 568], 48], [[390, 844], 58.5], [[430, 932], 64.5]]) {
    const { context, page } = await open(size);
    const got = await page.evaluate(() => {
      document.getElementById('startBtn').click(); stopLoop(); obstacles = [];
      const rows = []; const spawn = spawnRow; let moved = 0; spawnRow = () => { spawn(); rows.push(moved); };
      for (let i = 0; i < 260 && rows.length < 2; i++) { obstacles = []; elapsedTime = 0; update(1 / 120); moved += currentSpeed / 120; }
      return { gap: rows[1] - rows[0], width: playerWidth };
    });
    check('portrait start unchanged', Math.abs(got.gap - 260) < 3 && Math.abs(got.width - width) < 0.2, `${size.join('x')} rows ${got.gap?.toFixed(0)} px apart, car ${got.width.toFixed(1)} px wide`);
    await context.close();
  }
}

await Promise.all([...SIZES.map((s) => sizeChecks(s, false)), ...SIZES.map((s) => sizeChecks(s, true)), ...[[390, 844], [320, 568], [844, 390], [768, 1024]].map(rotateCheck), swipeCheck(), sameStart(), keyboardCheck([320, 568], 300), keyboardCheck([390, 844], 480), keyboardCheck([568, 320], 150)]);
await browser.close();

console.log(fontsSeen ? 'web fonts loaded: sizes measured with and without them' : 'web fonts did NOT load: sizes measured with the fallback font only');
let failed = 0;
for (const name of Object.keys(counts).sort()) {
  const bad = problems[name];
  if (bad.length) failed += 1;
  console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name}: ${counts[name] - bad.length} of ${counts[name]}`);
  for (const line of bad.slice(0, 40)) console.log(`       ${line}`);
}
const total = Object.values(counts).reduce((a, b) => a + b, 0);
console.log(failed ? `FAILED ${failed} of ${Object.keys(counts).length} checks` : `all ${Object.keys(counts).length} checks passed, ${total} measurements at ${SIZES.length} sizes`);
process.exit(failed ? 1 : 0);
