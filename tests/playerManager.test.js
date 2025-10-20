const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { PlayerManager } = require('../playerManager');

test('PlayerManager persists players and handles leveling/health correctly', async (t) => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'helios-pm-'));
  const manager = new PlayerManager({ dataDir: tempDir });

  t.after(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  const player = manager.getOrCreatePlayer('123456', 'Unit Tester');
  const playerPath = path.join(tempDir, '123456.json');
  assert.ok(fs.existsSync(playerPath), 'player file should be created');

  const levelsGained = manager.addExperience(player, 350);
  assert.equal(levelsGained, 2);
  assert.equal(player.stats.level, 3);
  assert.equal(player.stats.experience, 50);
  assert.equal(player.stats.health, player.stats.maxHealth);

  player.stats.health = 10;
  manager.modifyHealth(player, -50);
  assert.equal(player.stats.health, 0, 'health should not drop below zero');

  manager.modifyHealth(player, 25);
  assert.equal(player.stats.health, 25, 'health should increase within bounds');

  manager.addItem(player, { name: 'Test Chip', type: 'info' });
  const saved = manager.loadPlayer('123456');
  assert.ok(saved.inventory.items.find((item) => item.name === 'Test Chip'));

  const unsafePlayer = manager.getOrCreatePlayer('../bad*id', 'Weird');
  const unsafePath = path.join(tempDir, 'badid.json');
  assert.ok(fs.existsSync(unsafePath), 'unsafe ids should be sanitised');
  assert.equal(unsafePlayer.userId, '../bad*id');
});
