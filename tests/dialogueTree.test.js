const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function setupTestEnvironment(t) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'helios-dialogue-'));
  process.env.HELIOS_TEST_STUBS = 'true';

  const playerManager = require('../playerManager');
  const dialogueTree = require('../dialogueTree');
  const originalDir = playerManager.dataDir;

  playerManager.dataDir = tempDir;
  playerManager.ensureDataDir();

  t.after(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
    playerManager.dataDir = originalDir;
    delete process.env.HELIOS_TEST_STUBS;
  });

  return { playerManager, dialogueTree, tempDir };
}

test('shop buttons reflect affordability and include leave option', (t) => {
  const { playerManager, dialogueTree } = setupTestEnvironment(t);
  const player = playerManager.createNewPlayer('4242', 'Button Tester');
  player.stats.credits = 150;
  playerManager.savePlayer(player);

  const node = dialogueTree.getNode('street_vendor');
  const rows = dialogueTree.createButtons(node, player);
  const buttons = rows.flatMap((row) => row.components);

  assert.equal(buttons.length, node.items.length + node.choices.length);
  assert.equal(buttons[0].data.custom_id, `${node.id}:item:0`);
  assert.equal(buttons[0].data.disabled, true, 'first item should be disabled when unaffordable');

  player.stats.credits = 1000;
  playerManager.savePlayer(player);
  const refreshedButtons = dialogueTree.createButtons(node, player).flatMap((row) => row.components);
  assert.equal(refreshedButtons[0].data.disabled, false, 'item should become available with enough credits');
  assert.equal(
    refreshedButtons[refreshedButtons.length - 1].data.custom_id,
    `${node.id}:choice:0`,
    'last button should be the leave option'
  );
});

test('handleShop applies augmentation effects and saves state', async (t) => {
  const { playerManager, dialogueTree, tempDir } = setupTestEnvironment(t);
  const player = playerManager.createNewPlayer('5000', 'Buyer');
  player.stats.credits = 500;
  playerManager.savePlayer(player);

  const node = dialogueTree.getNode('street_vendor');
  const result = await dialogueTree.handleShop(player, node, 0);
  assert.ok(result.success);
  assert.match(result.message, /Neural Booster/);
  assert.equal(player.stats.credits, 300);
  assert.equal(player.stats.techSkill, 7);
  assert.ok(player.inventory.augmentations.find((aug) => aug.name === 'Neural Booster'));

  const savedPath = path.join(tempDir, '5000.json');
  const savedData = JSON.parse(fs.readFileSync(savedPath, 'utf8'));
  assert.equal(savedData.stats.techSkill, 7);
});

test('handleChoice guards invalid selections', async (t) => {
  const { playerManager, dialogueTree } = setupTestEnvironment(t);
  const player = playerManager.createNewPlayer('8000', 'Selector');
  playerManager.savePlayer(player);
  const node = dialogueTree.getNode('job_offer');

  const result = await dialogueTree.handleChoice(player, node, 99);
  assert.ok(result.error);
  assert.match(result.message, /Invalid option/);
});
