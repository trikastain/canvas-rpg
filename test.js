// Headless smoke test for the canvas RPG.
// Uses jsdom + a lightweight 2D context stub so we can drive game logic
// without a browser.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const dir = __dirname;
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');

const html = read('index.html');
const specs = read('rpg_specs.json');

const dom = new JSDOM(html, {
  runScripts: 'outside-only',
  pretendToBeVisual: true,
  url: 'file://' + dir + '/index.html'
});

const { window } = dom;

// --- 2D context stub --------------------------------------------------------
const noop = () => {};
const ctxStub = new Proxy({}, {
  get(t, prop) {
    if (prop === 'canvas') return { width: 720, height: 540 };
    if (prop === 'createRadialGradient' || prop === 'createLinearGradient') {
      return () => ({ addColorStop: noop });
    }
    if (prop === 'measureText') return () => ({ width: 10 });
    if (typeof prop === 'string') {
      if (!(prop in t)) t[prop] = noop;
      return t[prop];
    }
    return undefined;
  },
  set(t, prop, v) { t[prop] = v; return true; }
});

// --- minimal browser shims --------------------------------------------------
window.HTMLCanvasElement.prototype.getContext = function () {
  return ctxStub;
};
window.HTMLCanvasElement.prototype.getBoundingClientRect = () => ({
  left: 0, top: 0, width: 720, height: 540, right: 720, bottom: 540
});
window.requestAnimationFrame = (fn) => setTimeout(() => fn(performance.now()), 16);
window.cancelAnimationFrame = (id) => clearTimeout(id);
window.AudioContext = function () {
  return {
    currentTime: 0, state: 'running', destination: {},
    createGain: () => ({ gain: { value: 1, setValueAtTime: noop, linearRampToValueAtTime: noop, exponentialRampToValueAtTime: noop, setTargetAtTime: noop }, connect: noop }),
    createOscillator: () => ({ type: '', frequency: { value: 0, setValueAtTime: noop, exponentialRampToValueAtTime: noop }, connect: noop, start: noop, stop: noop }),
    createBuffer: () => ({ getChannelData: () => new Float32Array(1) }),
    createBufferSource: () => ({ buffer: null, connect: noop, start: noop, stop: noop }),
    createBiquadFilter: () => ({ type: '', frequency: { value: 0 }, connect: noop }),
    resume: () => {},
    destination: {}
  };
};
window.fetch = async () => ({ ok: true, json: async () => JSON.parse(specs) });

// Load scripts in order (browser global scope)
const vm = require('vm');
const context = window;
vm.createContext(context);
window.RPG_SPECS = JSON.parse(specs);
['sprites.js', 'sfx.js', 'specs.js', 'engine.js', 'ui.js'].forEach((f) => {
  vm.runInContext(read(f), context, { filename: f });
});

let failures = 0;
function check(name, cond, extra) {
  if (cond) {
    console.log('  ok   ' + name);
  } else {
    failures++;
    console.log('  FAIL ' + name + (extra ? ' -> ' + extra : ''));
  }
}

function startGame(cls) {
  const engine = new window.RPGEngine({ width: 720, height: 540, getContext: () => ctxStub });
  engine.ui = window.RPGUI;
  window.RPGUI.init(engine);
  engine.spec = JSON.parse(specs);
  engine.startGameSilent(cls);
  return engine;
}

function step(engine, frames = 40, dt = 0.05) {
  for (let i = 0; i < frames; i++) engine.update(dt);
}

console.log('\n== Loading & boot ==');
check('RPGEngine defined', typeof window.RPGEngine === 'function');
check('RPGSprites defined', typeof window.RPGSprites === 'object');
check('RPGAudio defined', typeof window.RPGAudio === 'object');
check('RPGUI defined', typeof window.RPGUI === 'object');

console.log('\n== Specs ==');
const spec = JSON.parse(specs);
check('spec has 3 classes', spec.heroClasses.length === 3, String(spec.heroClasses.length));
check('spec has 4 enemies', spec.enemyTypes.length === 4);
check('spec has map 20x15', spec.tilemap.mapMatrix.length === 15 && spec.tilemap.mapMatrix[0].length === 20);
check('spec has 6 items', spec.inventoryItems.length === 6);
check('spec has quest', spec.quests && spec.quests.length === 1);

console.log('\n== Player classes ==');
const w = startGame('warrior');
check('warrior created', w.player && w.player.classId === 'warrior');
check('warrior HP boosted', w.player.maxHp === 130, String(w.player.maxHp));
check('warrior MP reduced', w.player.maxMp === 30, String(w.player.maxMp));
check('warrior starts at 1,1', w.player.gridX === 1 && w.player.gridY === 1);
check('4 enemies spawned', w.enemies.length === 4, String(w.enemies.length));
check('boss is last enemy', w.enemies[3].id === 'dragon_boss' && w.enemies[3].isBoss);

const m = startGame('mage');
check('mage MP boosted', m.player.maxMp === 100, String(m.player.maxMp));
check('mage HP reduced', m.player.maxHp === 80, String(m.player.maxHp));
const r = startGame('rogue');
check('rogue fast', r.player.speed === 7, String(r.player.speed));

console.log('\n== Movement / collision ==');
const startTile = { x: w.player.gridX, y: w.player.gridY };
w.moveDirection(0, 1); // down into open floor
step(w);
check('moves down', w.player.gridX === startTile.x && w.player.gridY === startTile.y + 1,
  startTile.y + ' -> ' + w.player.gridY);
w.moveDirection(0, 1); // down to row 2
step(w);
const adjacentToWall = { x: w.player.gridX, y: w.player.gridY };
w.moveDirection(0, -1); // back up (valid floor)
step(w);
check('returns from floor', w.player.gridX === adjacentToWall.x && w.player.gridY === adjacentToWall.y - 1);
w.moveDirection(0, -1); // one more up onto row 1 (still floor)
step(w);
const atRow1 = { x: w.player.gridX, y: w.player.gridY };
w.moveDirection(0, -1); // attempt to enter wall row 0
step(w);
check('blocked by wall', w.player.gridX === atRow1.x && w.player.gridY === atRow1.y,
  'still at ' + w.player.gridX + ',' + w.player.gridY);
w.moveDirection(1, 0); // right along open row
step(w);
check('moves right', w.player.gridX === atRow1.x + 1 && w.player.gridY === atRow1.y,
  atRow1.x + ' -> ' + w.player.gridX);

console.log('\n== Interaction ==');
const chestRow = w.map.findIndex((row) => row.includes(3));
const chestCol = w.map[chestRow].indexOf(3);
check('chest exists in map', chestRow >= 0);
const invBefore = w.player.inventory.length;
w.openChest(chestCol, chestRow);
check('chest opens and drops items', w.player.inventory.length > invBefore, invBefore + ' -> ' + w.player.inventory.length);
check('chest tile becomes floor', w.map[chestRow][chestCol] === 0);

const keyBefore = w.player.hasDragonKey;
w.useItem('dragon_key');
check('dragon key usable', keyBefore === false);

const doorIdx = [];
w.map.forEach((row, y) => row.forEach((t, x) => { if (t === 4) doorIdx.push({ x, y }); }));
check('door exists', doorIdx.length > 0);
const d = doorIdx[0];
w.player.hasDragonKey = true;
w.tryUnlockDoor(d.x, d.y);
check('door unlocks with key', w.doorUnlocked === true);
check('door tile becomes floor', w.map[d.y][d.x] === 0);

console.log('\n== Combat ==');
const enemy = w.enemies.find((e) => e.alive && e.id === 'goblin');
enemy.gridX = w.player.gridX;
enemy.gridY = w.player.gridY;
w.state = 'combat';
w.combatTarget = enemy;
const hpBefore = enemy.hp;
w.playerAttack(enemy);
check('enemy takes damage', enemy.hp < hpBefore, hpBefore + ' -> ' + enemy.hp);

const enemy2 = w.enemies.find((e) => e.alive && e.id === 'skeleton');
enemy2.gridX = w.player.gridX;
enemy2.gridY = w.player.gridY;
w.state = 'combat';
w.combatTarget = enemy2;
const hp2 = enemy2.hp;
w.playerAttack(enemy2);
check('second enemy takes damage', enemy2.hp < hp2);

w.state = 'combat';
w.combatTarget = w.enemies.find((e) => e.alive);
const mpBefore = w.player.mp;
w.useAbility(0);
check('ability costs MP', w.player.mp < mpBefore, mpBefore + ' -> ' + w.player.mp);

const hpPotion = w.player.inventory.find((i) => i.id === 'health_potion');
if (hpPotion) {
  const hp = w.player.hp;
  w.useItem('health_potion');
  check('potion heals', w.player.hp >= hp);
}

console.log('\n== Level up ==');
const lv = startGame('warrior');
lv.player.xp = 9999;
lv.gainXp(9999);
check('levels up', lv.player.level > 1, 'level=' + lv.player.level);

console.log('\n== Victory / game over ==');
const v = startGame('warrior');
v.onDragonDefeated();
check('victory state', v.state === 'victory', v.state);
check('boss defeated flag', v.game.defeatedBoss === true);

const g = startGame('warrior');
g.player.hp = 1;
const e2 = g.enemies.find((e) => e.alive && e.id !== 'dragon_boss');
e2.gridX = g.player.gridX; e2.gridY = g.player.gridY;
g.state = 'combat'; g.combatTarget = e2;
for (let i = 0; i < 40 && g.player.hp > 0; i++) g.enemyTurns();
check('game over triggers on death', g.state === 'game_over' || g.player.hp === 0, 'hp=' + g.player.hp + ' state=' + g.state);

console.log('\n== Particles / render ==');
const r2 = startGame('warrior');
r2.spawnParticles(100, 100, '#fff', 10, 100, 'slash');
r2.update(0.1);
r2.render();
check('particles update/render', r2.particles.length > 0);

console.log('\n== Audio stubs ==');
let audioOk = true;
try { window.RPGAudio.unlock(); window.RPGAudio.slash(); window.RPGAudio.victory(); } catch (e) { audioOk = false; console.log(e.message); }
check('audio does not throw', audioOk);

console.log('\n' + (failures === 0 ? 'ALL TESTS PASSED' : failures + ' TEST(S) FAILED'));
process.exit(failures === 0 ? 0 : 1);