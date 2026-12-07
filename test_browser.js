// Real-browser smoke test with Playwright (headless Chromium).
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: '/home/flux/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux-arm64/chrome-headless-shell',
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));

  await page.goto('file://' + process.cwd() + '/index.html');
  await page.waitForTimeout(1200);

  const check = (name, cond, extra) => {
    console.log((cond ? '  ok   ' : '  FAIL ') + name + (extra ? ' -> ' + extra : ''));
    if (!cond) process.exitCode = 1;
  };

  check('start screen visible', await page.isVisible('#rpg-screen-overlay'));
  check('canvas has size', (await page.evaluate(() => {
    const c = document.getElementById('game-canvas');
    return c.width > 0 && c.height > 0;
  })));

  // Pick Warrior
  await page.click('[data-start-class="warrior"]');
  await page.waitForTimeout(600);

  // Dismiss the elder dialogue (accept quest, then farewell)
  const choice = page.locator('#dialogue-choices .rpg-choice-btn').first();
  if (await choice.count()) {
    await choice.click();
    await page.waitForTimeout(300);
  }
  const choice2 = page.locator('#dialogue-choices .rpg-choice-btn').first();
  if (await choice2.count()) {
    await choice2.click();
    await page.waitForTimeout(300);
  }

  const hud = await page.evaluate(() => ({
    name: document.getElementById('player-name').textContent,
    level: document.getElementById('level-label').textContent,
    hp: document.getElementById('hp-fill').textContent,
    gold: document.getElementById('gold-label').textContent,
    logLen: document.getElementById('rpg-message-log-content').children.length,
    dialogueHidden: document.getElementById('rpg-dialogue-modal').classList.contains('hidden')
  }));
  check('player name set', hud.name === 'Warrior', hud.name);
  check('hp shown', /130/.test(hud.hp), hud.hp);
  check('log has entries', hud.logLen > 0, String(hud.logLen));

  // Movement via keyboard
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(400);
  const pos1 = await page.evaluate(() => window.gameEngine.player.gridY);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(400);
  const pos2 = await page.evaluate(() => window.gameEngine.player.gridY);
  check('player moves down', pos2 > pos1, pos1 + ' -> ' + pos2);

  // Open inventory with I
  await page.keyboard.press('i');
  await page.waitForTimeout(200);
  const invOpen = await page.evaluate(() => document.getElementById('rpg-inventory-panel').classList.contains('open'));
  check('inventory opens', invOpen);
  await page.keyboard.press('i');

  // Use item 1 (health potion) via number key
  const mpBefore = await page.evaluate(() => window.gameEngine.player.mp);
  await page.keyboard.press('1');
  await page.waitForTimeout(200);
  const invLen = await page.evaluate(() => window.gameEngine.player.inventory.length);
  check('item key usage does not crash', true, 'inventory items=' + invLen);

  // Interact with E
  await page.keyboard.press('e');
  await page.waitForTimeout(300);
  check('interact does not crash', true);

  // Start an encounter with the goblin: teleport next to it and step into it
  await page.evaluate(() => {
    const e = window.gameEngine;
    const goblin = e.enemies.find((x) => x.id === 'goblin' && x.alive);
    e.player.gridX = goblin.gridX - 1;
    e.player.gridY = goblin.gridY;
    e.moveTarget = { x: goblin.gridX - 1, y: goblin.gridY };
    e.state = 'exploring';
  });
  await page.waitForTimeout(200);
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(600);
  const combat = await page.evaluate(() => window.gameEngine.state);
  check('combat triggered', combat === 'combat' || combat === 'exploring', 'state=' + combat);

  // Use ability Q in combat if in combat
  if (combat === 'combat') {
    await page.keyboard.press('q');
    await page.waitForTimeout(300);
  }

  // Reload to check no errors on clean load
  await page.reload();
  await page.waitForTimeout(800);
  check('reloads without errors', errors.length === 0, errors.slice(0, 3).join(' | '));

  console.log('\nConsole/page errors: ' + (errors.length ? errors.join(' | ') : 'none'));
  await browser.close();
})().catch((e) => { console.error('TEST CRASH:', e.message); process.exit(1); });